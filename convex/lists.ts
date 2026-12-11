import { v } from "convex/values";
import { shouldRejectNextShopClaim } from "../lib/shoppingList";
import { mutation, query } from "./_generated/server";
import { requireHouseholdCurrency } from "./moneyCurrency";

/**
 * Get all non-archived lists for a household with item counts.
 * Validates that the user is a member of the household.
 */
export const getByHousehold = query({
  args: {
    householdId: v.id("households"),
  },
  handler: async (ctx, args) => {
    // Validate authentication
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Not authenticated");

    const clerkId = identity.subject;

    // Get the current user
    const user = await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", clerkId))
      .unique();

    if (!user) throw new Error("User not found in database");

    // Validate user is a member of the household
    const membership = await ctx.db
      .query("householdMembers")
      .withIndex("by_household_and_user", (q) =>
        q.eq("householdId", args.householdId).eq("userId", user._id)
      )
      .unique();

    if (!membership) {
      throw new Error("You are not a member of this household");
    }

    // Get all non-archived lists for the household
    const lists = await ctx.db
      .query("lists")
      .withIndex("by_household_and_archived", (q) =>
        q.eq("householdId", args.householdId).eq("isArchived", false)
      )
      .collect();

    // Get item counts for each list
    const listsWithCounts = await Promise.all(
      lists.map(async (list) => {
        const items = await ctx.db
          .query("items")
          .withIndex("by_list", (q) => q.eq("listId", list._id))
          .collect();

        const totalItems = items.length;
        const completedItems = items.filter((item) => item.isCompleted).length;

        return {
          ...list,
          totalItems,
          completedItems,
        };
      })
    );

    return listsWithCounts;
  },
});

/**
 * Get a single list by ID.
 * Validates that the user has access to the list via household membership.
 */
export const getById = query({
  args: {
    listId: v.id("lists"),
  },
  handler: async (ctx, args) => {
    // Validate authentication
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Not authenticated");

    const clerkId = identity.subject;

    // Get the current user
    const user = await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", clerkId))
      .unique();

    if (!user) throw new Error("User not found in database");

    // Get the list
    const list = await ctx.db.get(args.listId);
    if (!list) return null;

    // Validate user is a member of the list's household
    const membership = await ctx.db
      .query("householdMembers")
      .withIndex("by_household_and_user", (q) =>
        q.eq("householdId", list.householdId).eq("userId", user._id)
      )
      .unique();

    if (!membership) {
      throw new Error("You do not have access to this list");
    }

    return list;
  },
});

/**
 * Create a new list in a household.
 * Validates that the user is a member of the household.
 */
export const create = mutation({
  args: {
    householdId: v.id("households"),
    name: v.string(),
    category: v.optional(v.string()),
    tripBudgetPence: v.optional(v.number()),
    // The currency the trip budget was typed in; none means pounds.
    expectedCurrencyCode: v.optional(v.string()),
    setAsNextShop: v.optional(v.boolean()),
    onlyIfNoActiveList: v.optional(v.boolean()),
  },
  handler: async (ctx, args) => {
    // Validate authentication
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Not authenticated");

    const clerkId = identity.subject;
    const now = Date.now();

    // Get the current user
    const user = await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", clerkId))
      .unique();

    if (!user) throw new Error("User not found in database");

    // Validate user is a member of the household
    const membership = await ctx.db
      .query("householdMembers")
      .withIndex("by_household_and_user", (q) =>
        q.eq("householdId", args.householdId).eq("userId", user._id)
      )
      .unique();

    if (!membership) {
      throw new Error("You are not a member of this household");
    }

    if (args.tripBudgetPence !== undefined) {
      requireHouseholdCurrency(
        await ctx.db.get(args.householdId),
        args.expectedCurrencyCode,
      );
    }

    if (args.setAsNextShop && args.onlyIfNoActiveList) {
      const household = await ctx.db.get(args.householdId);
      if (!household) throw new Error("Household not found");
      const currentActiveList = household.activeListId
        ? await ctx.db.get(household.activeListId)
        : null;
      if (
        shouldRejectNextShopClaim({
          currentActiveList,
          onlyIfNoActiveList: true,
        })
      ) {
        throw new Error("Another household member already chose a Next shop");
      }
    }

    // Create the list
    const listId = await ctx.db.insert("lists", {
      householdId: args.householdId,
      name: args.name.trim(),
      category: args.category,
      tripBudgetPence:
        args.tripBudgetPence === undefined
          ? undefined
          : Math.max(0, Math.round(args.tripBudgetPence)),
      isArchived: false,
      createdBy: user._id,
      createdAt: now,
      updatedAt: now,
    });

    if (args.setAsNextShop) {
      await ctx.db.patch(args.householdId, {
        activeListId: listId,
        updatedAt: now,
      });
    }

    return { listId };
  },
});

/**
 * Archive a list.
 * Validates that the user has access to the list via household membership.
 */
export const archive = mutation({
  args: {
    listId: v.id("lists"),
  },
  handler: async (ctx, args) => {
    // Validate authentication
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Not authenticated");

    const clerkId = identity.subject;
    const now = Date.now();

    // Get the current user
    const user = await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", clerkId))
      .unique();

    if (!user) throw new Error("User not found in database");

    // Get the list
    const list = await ctx.db.get(args.listId);
    if (!list) throw new Error("List not found");

    // Validate user is a member of the list's household
    const membership = await ctx.db
      .query("householdMembers")
      .withIndex("by_household_and_user", (q) =>
        q.eq("householdId", list.householdId).eq("userId", user._id)
      )
      .unique();

    if (!membership) {
      throw new Error("You do not have access to this list");
    }

    // Archive the list
    await ctx.db.patch(args.listId, {
      isArchived: true,
      updatedAt: now,
    });

    return { success: true };
  },
});

/**
 * Get all archived lists for a household with item counts.
 * Validates that the user is a member of the household.
 */
export const getArchivedByHousehold = query({
  args: {
    householdId: v.id("households"),
  },
  handler: async (ctx, args) => {
    // Validate authentication
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Not authenticated");

    const clerkId = identity.subject;

    // Get the current user
    const user = await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", clerkId))
      .unique();

    if (!user) throw new Error("User not found in database");

    // Validate user is a member of the household
    const membership = await ctx.db
      .query("householdMembers")
      .withIndex("by_household_and_user", (q) =>
        q.eq("householdId", args.householdId).eq("userId", user._id)
      )
      .unique();

    if (!membership) {
      throw new Error("You are not a member of this household");
    }

    // Get all archived lists for the household
    const lists = await ctx.db
      .query("lists")
      .withIndex("by_household_and_archived", (q) =>
        q.eq("householdId", args.householdId).eq("isArchived", true)
      )
      .collect();

    // Get item counts for each list
    const listsWithCounts = await Promise.all(
      lists.map(async (list) => {
        const items = await ctx.db
          .query("items")
          .withIndex("by_list", (q) => q.eq("listId", list._id))
          .collect();

        const totalItems = items.length;
        const completedItems = items.filter((item) => item.isCompleted).length;

        return {
          ...list,
          totalItems,
          completedItems,
        };
      })
    );

    return listsWithCounts;
  },
});

/**
 * Unarchive a list.
 * Validates that the user has access to the list via household membership.
 */
export const unarchive = mutation({
  args: {
    listId: v.id("lists"),
  },
  handler: async (ctx, args) => {
    // Validate authentication
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Not authenticated");

    const clerkId = identity.subject;
    const now = Date.now();

    // Get the current user
    const user = await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", clerkId))
      .unique();

    if (!user) throw new Error("User not found in database");

    // Get the list
    const list = await ctx.db.get(args.listId);
    if (!list) throw new Error("List not found");

    // Validate user is a member of the list's household
    const membership = await ctx.db
      .query("householdMembers")
      .withIndex("by_household_and_user", (q) =>
        q.eq("householdId", list.householdId).eq("userId", user._id)
      )
      .unique();

    if (!membership) {
      throw new Error("You do not have access to this list");
    }

    // Unarchive the list
    await ctx.db.patch(args.listId, {
      isArchived: false,
      updatedAt: now,
    });

    return { success: true };
  },
});

/**
 * Update a list (rename or change category).
 * Validates that the user has access to the list via household membership.
 */
export const update = mutation({
  args: {
    listId: v.id("lists"),
    name: v.optional(v.string()),
    category: v.optional(v.string()),
    tripBudgetPence: v.optional(v.union(v.number(), v.null())),
    // The currency the trip budget was typed in; none means pounds.
    expectedCurrencyCode: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    // Validate authentication
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Not authenticated");

    const clerkId = identity.subject;
    const now = Date.now();

    // Get the current user
    const user = await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", clerkId))
      .unique();

    if (!user) throw new Error("User not found in database");

    // Get the list
    const list = await ctx.db.get(args.listId);
    if (!list) throw new Error("List not found");

    // Validate user is a member of the list's household
    const membership = await ctx.db
      .query("householdMembers")
      .withIndex("by_household_and_user", (q) =>
        q.eq("householdId", list.householdId).eq("userId", user._id)
      )
      .unique();

    if (!membership) {
      throw new Error("You do not have access to this list");
    }

    // Removing a trip budget needs no currency.
    if (typeof args.tripBudgetPence === "number") {
      requireHouseholdCurrency(
        await ctx.db.get(list.householdId),
        args.expectedCurrencyCode,
      );
    }

    // Build update object
    const updates: {
      name?: string;
      category?: string;
      tripBudgetPence?: number;
      updatedAt: number;
    } = {
      updatedAt: now,
    };

    if (args.name !== undefined) {
      updates.name = args.name.trim();
    }

    if (args.category !== undefined) {
      updates.category = args.category;
    }

    if (args.tripBudgetPence !== undefined) {
      updates.tripBudgetPence =
        args.tripBudgetPence === null
          ? undefined
          : Math.max(0, Math.round(args.tripBudgetPence));
    }

    // Update the list
    await ctx.db.patch(args.listId, updates);

    return { success: true };
  },
});
