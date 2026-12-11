import { queueListActivity } from "./collaborationNotifications";
import { v } from "convex/values";
import {
  calculateMonthlyRemaining,
  calculatePlannedTotal,
} from "../lib/budget";
import { formatMonthLabel } from "../lib/formatters";
import {
  getMonthRangeInTimeZone,
  getRecentMonthsInTimeZone,
  getYearMonthInTimeZone,
  type YearMonth,
} from "../lib/householdCalendar";
import { resolveHouseholdMarket } from "../lib/markets";
import { requireHouseholdCurrency } from "./moneyCurrency";
import { recordCompletedShop } from "./restocks";
import type { Doc, Id } from "./_generated/dataModel";
import type { MutationCtx, QueryCtx } from "./_generated/server";
import { mutation, query } from "./_generated/server";

async function finishList(
  ctx: MutationCtx,
  args: {
    householdId: Id<"households">;
    listId: Id<"lists">;
    sessionId: Id<"shoppingSessions">;
    updatedAt: number;
  },
) {
  await recordCompletedShop(ctx, { sessionId: args.sessionId });
  const session = await ctx.db.get(args.sessionId);
  if (session?.shopperId) {
    await queueListActivity(ctx, args.listId, session.shopperId, args.sessionId);
  }

  await ctx.db.patch(args.listId, {
    isArchived: true,
    updatedAt: args.updatedAt,
  });
  const household = await ctx.db.get(args.householdId);
  if (household?.activeListId === args.listId) {
    await ctx.db.patch(args.householdId, {
      activeListId: undefined,
      updatedAt: args.updatedAt,
    });
  }
}

/**
 * Create a new shopping session.
 * Records a completed shopping trip with receipt information.
 * totalAmount is stored in pence (integer) when the household records it.
 */
export const create = mutation({
  args: {
    householdId: v.id("households"),
    totalAmount: v.optional(v.number()), // in pence (integer)
    // The currency the total was typed in; none means pounds.
    expectedCurrencyCode: v.optional(v.string()),
    storeName: v.optional(v.string()),
    listId: v.optional(v.id("lists")),
    receiptUploadId: v.optional(v.id("receiptUploads")),
    paidBy: v.optional(v.union(v.literal("joint"), v.id("users"))),
    sessionDate: v.optional(v.number()), // defaults to now if not provided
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

    if (args.totalAmount !== undefined) {
      requireHouseholdCurrency(
        await ctx.db.get(args.householdId),
        args.expectedCurrencyCode,
      );
    }

    // If listId is provided, validate it belongs to the household
    if (args.listId) {
      const list = await ctx.db.get(args.listId);
      if (!list) throw new Error("List not found");
      if (list.householdId !== args.householdId) {
        throw new Error("List does not belong to this household");
      }
      if (list.isArchived) {
        throw new Error("List has already been completed");
      }
    }

    if (args.paidBy && args.paidBy !== "joint") {
      const payerMembership = await ctx.db
        .query("householdMembers")
        .withIndex("by_household_and_user", (q) =>
          q
            .eq("householdId", args.householdId)
            .eq("userId", args.paidBy as typeof user._id),
        )
        .unique();
      if (!payerMembership) {
        throw new Error("Payment source is not a household member");
      }
    }

    let receiptImageId;
    if (args.receiptUploadId) {
      const receiptUpload = await ctx.db.get(args.receiptUploadId);
      if (!receiptUpload?.storageId) {
        throw new Error("Receipt upload is not complete");
      }
      if (receiptUpload.householdId !== args.householdId) {
        throw new Error("Receipt does not belong to this household");
      }
      receiptImageId = receiptUpload.storageId;
    }

    // Create the shopping session
    const sessionId = await ctx.db.insert("shoppingSessions", {
      householdId: args.householdId,
      listId: args.listId,
      totalAmount:
        args.totalAmount === undefined
          ? undefined
          : Math.round(args.totalAmount),
      storeName: args.storeName?.trim(),
      shopperId: user._id,
      paidBy: args.paidBy,
      receiptImageId,
      sessionDate: args.sessionDate ?? now,
      createdAt: now,
    });

    // Keep session creation and list completion in the same Convex transaction.
    // If either write fails, Convex rolls back both and the list stays usable.
    if (args.listId) {
      await finishList(ctx, {
        householdId: args.householdId,
        listId: args.listId,
        sessionId,
        updatedAt: now,
      });
    }

    return { sessionId };
  },
});

/**
 * Replay an offline Finish shop command.
 *
 * The captured item states are applied before session creation so learning,
 * archival, and Next shop clearing observe the same snapshot. Convex runs the
 * entire mutation transactionally. Retries are keyed by list and operation ID.
 * A different operation may complete a list only while that list is active.
 */
export const completeOffline = mutation({
  args: {
    householdId: v.id("households"),
    listId: v.id("lists"),
    operationId: v.string(),
    sessionDate: v.number(),
    items: v.array(
      v.object({
        itemId: v.optional(v.id("items")),
        clientId: v.optional(v.string()),
        isCompleted: v.boolean(),
      }),
    ),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Not authenticated");
    if (!args.operationId.trim()) {
      throw new Error("Completion operation ID is required");
    }

    const user = await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (query) =>
        query.eq("clerkId", identity.subject),
      )
      .unique();
    if (!user) throw new Error("User not found in database");

    const membership = await ctx.db
      .query("householdMembers")
      .withIndex("by_household_and_user", (query) =>
        query
          .eq("householdId", args.householdId)
          .eq("userId", user._id),
      )
      .unique();
    if (!membership) {
      throw new Error("You are not a member of this household");
    }

    const list = await ctx.db.get(args.listId);
    if (!list) throw new Error("List not found");
    if (list.householdId !== args.householdId) {
      throw new Error("List does not belong to this household");
    }

    const existingSession = await ctx.db
      .query("shoppingSessions")
      .withIndex("by_list_and_completion_operation", (query) =>
        query
          .eq("listId", args.listId)
          .eq("completionOperationId", args.operationId),
      )
      .unique();
    if (existingSession) {
      return {
        sessionId: existingSession._id,
        alreadyCompleted: true as const,
      };
    }
    if (list.isArchived) {
      throw new Error("List has already been completed");
    }

    const now = Date.now();
    const resolvedSnapshotItems = new Map<Id<"items">, {
      item: Doc<"items">;
      isCompleted: boolean;
    }>();
    for (const snapshot of args.items) {
      if (!snapshot.itemId && !snapshot.clientId) {
        throw new Error("Completion item reference is required");
      }
      const item = snapshot.itemId
        ? await ctx.db.get(snapshot.itemId)
        : await ctx.db
            .query("items")
            .withIndex("by_list_and_client_id", (query) =>
              query
                .eq("listId", args.listId)
                .eq("clientId", snapshot.clientId!),
            )
            .unique();
      // A household member may delete an item while this device is offline.
      // Its absence is already the authoritative server state, so it should
      // not permanently block the queued completion command.
      if (!item) continue;
      if (item.listId !== args.listId) {
        throw new Error("Completion item does not belong to this list");
      }
      if (resolvedSnapshotItems.has(item._id)) {
        throw new Error("Duplicate completion item reference");
      }
      resolvedSnapshotItems.set(item._id, {
        item,
        isCompleted: snapshot.isCompleted,
      });
    }

    const serverCompletedItems = await ctx.db
      .query("items")
      .withIndex("by_list_and_completed", (query) =>
        query.eq("listId", args.listId).eq("isCompleted", true),
      )
      .collect();
    for (const item of serverCompletedItems) {
      if (!resolvedSnapshotItems.has(item._id)) {
        await ctx.db.patch(item._id, {
          isCompleted: false,
          completedBy: undefined,
          completedAt: undefined,
          updatedAt: now,
        });
      }
    }
    for (const { item, isCompleted } of resolvedSnapshotItems.values()) {
      if (item.isCompleted !== isCompleted) {
        await ctx.db.patch(item._id, {
          isCompleted,
          completedBy: isCompleted ? user._id : undefined,
          completedAt: isCompleted ? args.sessionDate : undefined,
          updatedAt: now,
        });
      }
    }

    const sessionId = await ctx.db.insert("shoppingSessions", {
      householdId: args.householdId,
      listId: args.listId,
      completionOperationId: args.operationId,
      shopperId: user._id,
      sessionDate: args.sessionDate,
      createdAt: now,
    });
    await finishList(ctx, {
      householdId: args.householdId,
      listId: args.listId,
      sessionId,
      updatedAt: now,
    });

    return { sessionId, alreadyCompleted: false as const };
  },
});

/**
 * Get all shopping sessions for a household, ordered by date (newest first).
 * Validates that the user is a member of the household.
 */
export const getByHousehold = query({
  args: {
    householdId: v.id("households"),
    limit: v.optional(v.number()), // optional limit for pagination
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

    // Get sessions ordered by sessionDate (descending - newest first)
    const sessionsQuery = ctx.db
      .query("shoppingSessions")
      .withIndex("by_household", (q) => q.eq("householdId", args.householdId))
      .order("desc");

    const sessions = args.limit
      ? await sessionsQuery.take(args.limit)
      : await sessionsQuery.collect();

    // Enrich sessions with shopper info and receipt URLs
    const sessionsWithInfo = await Promise.all(
      sessions.map(async (session) => {
        const { receiptImageId, ...publicSession } = session;
        const shopper = session.shopperId
          ? await ctx.db.get(session.shopperId)
          : null;
        // Get receipt URL if image exists
        let receiptUrl: string | null = null;
        if (receiptImageId) {
          receiptUrl = await ctx.storage.getUrl(receiptImageId);
        }
        let plannedTotalPence = 0;
        let tripBudgetPence: number | undefined;
        if (session.listId) {
          const list = await ctx.db.get(session.listId);
          tripBudgetPence = list?.tripBudgetPence;
          const items = await ctx.db
            .query("items")
            .withIndex("by_list", (q) => q.eq("listId", session.listId!))
            .collect();
          plannedTotalPence = calculatePlannedTotal(items);
        }
        const paidByName =
          session.paidBy === "joint"
            ? "Joint account"
            : session.paidBy
              ? (await ctx.db.get(session.paidBy))?.name ??
                "Former household member"
              : session.paidByFormerMember
                ? "Former household member"
                : undefined;
        return {
          ...publicSession,
          shopperName: shopper?.name ?? "Former household member",
          shopperImageUrl: shopper?.imageUrl,
          receiptUrl,
          plannedTotalPence,
          tripBudgetPence,
          paidByName,
        };
      })
    );

    // Sort by sessionDate descending (since index order may not match)
    return sessionsWithInfo.sort((a, b) => b.sessionDate - a.sessionDate);
  },
});

/**
 * Get shopping sessions within a date range for analytics.
 * Returns sessions between startDate and endDate (inclusive).
 * Validates that the user is a member of the household.
 */
export const getByDateRange = query({
  args: {
    householdId: v.id("households"),
    startDate: v.number(), // timestamp in milliseconds
    endDate: v.number(), // timestamp in milliseconds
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

    // Get all sessions for the household
    const allSessions = await ctx.db
      .query("shoppingSessions")
      .withIndex("by_household", (q) => q.eq("householdId", args.householdId))
      .collect();

    // Filter by date range
    const sessionsInRange = allSessions.filter(
      (session) =>
        session.sessionDate >= args.startDate &&
        session.sessionDate <= args.endDate
    );

    // Enrich sessions with shopper info
    const sessionsWithShopperInfo = await Promise.all(
      sessionsInRange.map(async (session) => {
        const { receiptImageId: _receiptImageId, ...publicSession } = session;
        const shopper = session.shopperId
          ? await ctx.db.get(session.shopperId)
          : null;
        return {
          ...publicSession,
          shopperName: shopper?.name ?? "Former household member",
          shopperImageUrl: shopper?.imageUrl,
        };
      })
    );

    // Sort by sessionDate descending (newest first)
    return sessionsWithShopperInfo.sort((a, b) => b.sessionDate - a.sessionDate);
  },
});

/**
 * The month a query reports on: the one the app sent, or, for builds that
 * send none, the household's current month by the server's clock.
 */
function requestedOrCurrentMonth(
  args: { year?: number; month?: number },
  timeZone: string,
): { month: YearMonth; fromServerClock: boolean } {
  if (args.year === undefined && args.month === undefined) {
    return {
      month: getYearMonthInTimeZone(Date.now(), timeZone),
      fromServerClock: true,
    };
  }
  if (args.year === undefined || args.month === undefined) {
    throw new Error("Send the year and month together");
  }
  return { month: { year: args.year, month: args.month }, fromServerClock: false };
}

/**
 * The household's trips from `start` until `endExclusive`, by the date index.
 * For a month from the server's clock, it reads on to the newest trip: Convex
 * re-runs a query when what it read changes, not when time passes, so a trip
 * in a new month must still re-run the query and move it on.
 */
async function tripsBetween(
  ctx: QueryCtx,
  householdId: Id<"households">,
  start: number,
  endExclusive: number,
  readOn: boolean,
): Promise<Doc<"shoppingSessions">[]> {
  const trips = await ctx.db
    .query("shoppingSessions")
    .withIndex("by_household_and_date", (q) => {
      const fromStart = q
        .eq("householdId", householdId)
        .gte("sessionDate", start);
      return readOn ? fromStart : fromStart.lt("sessionDate", endExclusive);
    })
    .collect();
  return trips.filter((trip) => trip.sessionDate < endExclusive);
}

/**
 * Total spending for a household in one month of its own calendar.
 * Amounts are minor units of the household currency.
 */
export const getMonthlyTotal = query({
  args: {
    householdId: v.id("households"),
    year: v.number(),
    month: v.number(), // 0-indexed (0 = January, 11 = December)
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

    // Months start at midnight in the household's zone, clock changes included.
    const household = await ctx.db.get(args.householdId);
    const { planningTimeZone } = resolveHouseholdMarket(household);
    const { start, endExclusive } = getMonthRangeInTimeZone(
      args.year,
      args.month,
      planningTimeZone,
    );

    const monthSessions = await tripsBetween(
      ctx,
      args.householdId,
      start,
      endExclusive,
      false,
    );

    const totalPence = monthSessions.reduce(
      (sum, session) => sum + (session.totalAmount ?? 0),
      0,
    );
    const monthlyBudgetPence = household?.monthlyBudgetPence;

    return {
      totalPence,
      // Deprecated: major units, kept for builds that still read it.
      totalPounds: totalPence / 100,
      monthlyBudgetPence,
      remainingPence:
        monthlyBudgetPence === undefined
          ? undefined
          : calculateMonthlyRemaining(monthlyBudgetPence, totalPence),
      sessionCount: monthSessions.length,
    };
  },
});

/**
 * The number of trips in one month of the household's calendar: the month
 * sent, or the household's current month for builds that send none.
 */
export const getMonthlySessionCount = query({
  args: {
    householdId: v.id("households"),
    // Optional so older builds can still call without them. 0 = January.
    year: v.optional(v.number()),
    month: v.optional(v.number()),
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

    const household = await ctx.db.get(args.householdId);
    const { planningTimeZone } = resolveHouseholdMarket(household);
    const { month: shown, fromServerClock } = requestedOrCurrentMonth(
      args,
      planningTimeZone,
    );
    const { start, endExclusive } = getMonthRangeInTimeZone(
      shown.year,
      shown.month,
      planningTimeZone,
    );

    const monthSessions = await tripsBetween(
      ctx,
      args.householdId,
      start,
      endExclusive,
      fromServerClock,
    );

    return { count: monthSessions.length };
  },
});

/**
 * Spending for the six months ending with the month sent, or with the
 * household's current month for builds that send none. Oldest first, each
 * month in the household's own calendar.
 */
export const getMonthlySpendingHistory = query({
  args: {
    householdId: v.id("households"),
    // Optional so older builds can still call without them. 0 = January.
    year: v.optional(v.number()),
    month: v.optional(v.number()),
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

    const household = await ctx.db.get(args.householdId);
    const { locale, planningTimeZone } = resolveHouseholdMarket(household);
    const { month: latest, fromServerClock } = requestedOrCurrentMonth(
      args,
      planningTimeZone,
    );
    const months = getRecentMonthsInTimeZone(latest, 6, planningTimeZone);

    // One read for the six months, then each trip goes in its month.
    const sessions = await tripsBetween(
      ctx,
      args.householdId,
      months[0].start,
      months[months.length - 1].endExclusive,
      fromServerClock,
    );

    const monthlyData = months.map(({ month, year, start, endExclusive }) => {
      const monthSessions = sessions.filter(
        (session) =>
          session.sessionDate >= start && session.sessionDate < endExclusive,
      );

      const totalPence = monthSessions.reduce(
        (sum, session) => sum + (session.totalAmount ?? 0),
        0,
      );

      return {
        month,
        year,
        // Builds before phase 3 show this; newer ones name months themselves.
        label: formatMonthLabel(year, month, { locale, style: "short" }),
        totalPence,
        // Deprecated: major units, kept for builds that still read it.
        totalPounds: totalPence / 100,
        sessionCount: monthSessions.length,
      };
    });

    return monthlyData;
  },
});

/**
 * Get a single session by ID.
 * Validates that the user has access via household membership.
 */
export const getById = query({
  args: {
    sessionId: v.id("shoppingSessions"),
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

    // Get the session
    const session = await ctx.db.get(args.sessionId);
    if (!session) return null;

    // Validate user is a member of the session's household
    const membership = await ctx.db
      .query("householdMembers")
      .withIndex("by_household_and_user", (q) =>
        q.eq("householdId", session.householdId).eq("userId", user._id)
      )
      .unique();

    if (!membership) {
      throw new Error("You do not have access to this session");
    }

    // Get shopper info
    const shopper = session.shopperId
      ? await ctx.db.get(session.shopperId)
      : null;
    const { receiptImageId: _receiptImageId, ...publicSession } = session;

    return {
      ...publicSession,
      shopperName: shopper?.name ?? "Former household member",
      shopperImageUrl: shopper?.imageUrl,
    };
  },
});
