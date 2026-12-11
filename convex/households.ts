import { ConvexError, v } from "convex/values";
import { internalQuery, mutation, query } from "./_generated/server";
import {
  DEFAULT_MARKET_CODE,
  HOUSEHOLD_MARKET_FIELDS,
  MARKETS,
  isMarketCode,
  isMarketEnabled,
  isValidTimeZone,
  missingMarketFields,
  resolveHouseholdMarket,
} from "../lib/markets";
import { requireHouseholdCurrency } from "./moneyCurrency";

/**
 * Generate a unique 6-character alphanumeric invite code.
 * Uses uppercase letters and numbers for easy sharing.
 */
function generateInviteCode(): string {
  const characters = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // Excluded I, O, 0, 1 for clarity
  let code = "";
  for (let i = 0; i < 6; i++) {
    code += characters.charAt(Math.floor(Math.random() * characters.length));
  }
  return code;
}

/**
 * Create a new household.
 * The authenticated user becomes the owner and first member.
 *
 * Builds that know about markets send the iPhone's market and zone. Build 15
 * and earlier send only a name, which creates a GB household whose zone is
 * saved at activation. Currency and locale always come from the market.
 *
 * A zone this server doesn't recognise is left out rather than refused, so
 * the household is still created; activation then saves the market's default.
 */
export const create = mutation({
  args: {
    name: v.string(),
    marketCountryCode: v.optional(v.string()),
    planningTimeZone: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    // Validate authentication
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Not authenticated");

    const marketCountryCode = args.marketCountryCode ?? DEFAULT_MARKET_CODE;
    if (
      !isMarketCode(marketCountryCode) ||
      !isMarketEnabled(marketCountryCode)
    ) {
      throw new Error("Households can't be created in that country yet");
    }
    const planningTimeZone = args.planningTimeZone?.trim();
    const market = MARKETS[marketCountryCode];

    const clerkId = identity.subject;
    const now = Date.now();

    // Get the current user from database
    const user = await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", clerkId))
      .unique();

    if (!user) throw new Error("User not found in database");

    // Check if user already belongs to a household
    const existingMembership = await ctx.db
      .query("householdMembers")
      .withIndex("by_user", (q) => q.eq("userId", user._id))
      .first();

    if (existingMembership) {
      throw new Error("You already belong to a household");
    }

    // Generate a unique invite code
    let inviteCode = generateInviteCode();
    let existingHousehold = await ctx.db
      .query("households")
      .withIndex("by_invite_code", (q) => q.eq("inviteCode", inviteCode))
      .unique();

    // Regenerate if code already exists (very unlikely but possible)
    while (existingHousehold) {
      inviteCode = generateInviteCode();
      existingHousehold = await ctx.db
        .query("households")
        .withIndex("by_invite_code", (q) => q.eq("inviteCode", inviteCode))
        .unique();
    }

    // Create the household
    const householdId = await ctx.db.insert("households", {
      name: args.name,
      inviteCode,
      ownerId: user._id,
      marketCountryCode,
      currencyCode: market.currencyCode,
      locale: market.locale,
      ...(isValidTimeZone(planningTimeZone) ? { planningTimeZone } : {}),
      createdAt: now,
      updatedAt: now,
    });

    // Add the creator as an owner member
    await ctx.db.insert("householdMembers", {
      householdId,
      userId: user._id,
      role: "owner",
      joinedAt: now,
    });

    return { householdId, inviteCode };
  },
});

/**
 * Get the current user's household.
 * Returns null if user doesn't belong to a household.
 */
export const getCurrentHousehold = query({
  args: {},
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) return null;

    const clerkId = identity.subject;

    // Get the current user
    const user = await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", clerkId))
      .unique();

    if (!user) return null;

    // Find user's household membership
    const membership = await ctx.db
      .query("householdMembers")
      .withIndex("by_user", (q) => q.eq("userId", user._id))
      .first();

    if (!membership) return null;

    // Get the household details
    const household = await ctx.db.get(membership.householdId);
    if (!household) return null;

    // Get all members of the household
    const memberships = await ctx.db
      .query("householdMembers")
      .withIndex("by_household", (q) => q.eq("householdId", household._id))
      .collect();

    const members = await Promise.all(
      memberships.map(async (m) => {
        const memberUser = await ctx.db.get(m.userId);
        return {
          ...m,
          user: memberUser,
        };
      })
    );

    return {
      ...household,
      members,
      userRole: membership.role,
      market: resolveHouseholdMarket(household),
    };
  },
});

/** Set or clear the shared monthly grocery budget in pence. */
export const setMonthlyBudget = mutation({
  args: {
    monthlyBudgetPence: v.optional(v.number()),
    // The currency the budget was typed in; none means pounds.
    expectedCurrencyCode: v.optional(v.string()),
  },
  handler: async (ctx, { monthlyBudgetPence, expectedCurrencyCode }) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Not authenticated");

    const user = await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q) =>
        q.eq("clerkId", identity.subject),
      )
      .unique();
    if (!user) throw new Error("User not found in database");

    const membership = await ctx.db
      .query("householdMembers")
      .withIndex("by_user", (q) => q.eq("userId", user._id))
      .first();
    if (!membership) throw new Error("You do not belong to a household");

    // Removing a budget needs no currency.
    if (monthlyBudgetPence !== undefined) {
      requireHouseholdCurrency(
        await ctx.db.get(membership.householdId),
        expectedCurrencyCode,
      );
    }

    await ctx.db.patch(membership.householdId, {
      monthlyBudgetPence:
        monthlyBudgetPence === undefined
          ? undefined
          : Math.max(0, Math.round(monthlyBudgetPence)),
      updatedAt: Date.now(),
    });
    return { success: true };
  },
});

/**
 * Read-only count of households that still rely on a default for at least one
 * market field, because it is missing or unusable. Pages with a cursor; it
 * writes nothing. Run it against a deployment only with the owner's approval.
 *
 * No user identity is checked: as an internal query, the app can't call it.
 * Only the server, the Convex dashboard or `npx convex run`, all of which
 * need deployment access, can run it, like the other internal functions.
 */
export const countMissingMarketFields = internalQuery({
  args: {
    cursor: v.optional(v.union(v.string(), v.null())),
    batchSize: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const numItems = Math.min(
      500,
      Math.max(1, Math.round(args.batchSize ?? 100)),
    );
    const page = await ctx.db
      .query("households")
      .paginate({ cursor: args.cursor ?? null, numItems });

    const missing = Object.fromEntries(
      HOUSEHOLD_MARKET_FIELDS.map((field) => [field, 0]),
    ) as Record<(typeof HOUSEHOLD_MARKET_FIELDS)[number], number>;
    let missingAny = 0;
    for (const household of page.page) {
      const fields = missingMarketFields(household);
      if (fields.length > 0) missingAny += 1;
      for (const field of fields) missing[field] += 1;
    }

    return {
      scanned: page.page.length,
      missingAny,
      missing,
      isDone: page.isDone,
      continueCursor: page.continueCursor,
    };
  },
});

/**
 * Get a household by invite code.
 * Used when joining a household.
 */
export const getByInviteCode = query({
  args: { inviteCode: v.string() },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) return null;

    return await ctx.db
      .query("households")
      .withIndex("by_invite_code", (q) => q.eq("inviteCode", args.inviteCode))
      .unique();
  },
});

/**
 * Shown by builds that can't display a non-GB household. A ConvexError keeps
 * its data in production, where a plain Error's message is redacted.
 */
export const MARKET_UPDATE_REQUIRED_MESSAGE =
  "Update OurPantry to join this household.";

/**
 * Join an existing household using an invite code.
 * Enforces max 2 members per household.
 *
 * Builds that can show every market's money and dates send
 * `supportsMarkets: true`. Older builds may join only GB households, because
 * they always show pounds.
 */
export const join = mutation({
  args: {
    inviteCode: v.string(),
    supportsMarkets: v.optional(v.boolean()),
  },
  handler: async (ctx, args) => {
    // Validate authentication
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Not authenticated");

    const clerkId = identity.subject;
    const now = Date.now();

    // Get the current user from database
    const user = await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", clerkId))
      .unique();

    if (!user) throw new Error("User not found in database");

    // Check if user already belongs to a household
    const existingMembership = await ctx.db
      .query("householdMembers")
      .withIndex("by_user", (q) => q.eq("userId", user._id))
      .first();

    if (existingMembership) {
      throw new Error("You already belong to a household");
    }

    // Normalize invite code (uppercase, trim)
    const normalizedCode = args.inviteCode.toUpperCase().trim();

    // Find household by invite code
    const household = await ctx.db
      .query("households")
      .withIndex("by_invite_code", (q) => q.eq("inviteCode", normalizedCode))
      .unique();

    if (!household) {
      throw new Error("Hmm, that code doesn't look right");
    }

    // Check current member count (max 2 members per household)
    const members = await ctx.db
      .query("householdMembers")
      .withIndex("by_household", (q) => q.eq("householdId", household._id))
      .collect();

    if (members.length >= 2) {
      throw new Error("This household is already full!");
    }

    if (
      resolveHouseholdMarket(household).marketCountryCode !== "GB" &&
      args.supportsMarkets !== true
    ) {
      throw new ConvexError(MARKET_UPDATE_REQUIRED_MESSAGE);
    }

    // Add user as a member
    await ctx.db.insert("householdMembers", {
      householdId: household._id,
      userId: user._id,
      role: "member",
      joinedAt: now,
    });

    return {
      householdId: household._id,
      householdName: household.name,
    };
  },
});
