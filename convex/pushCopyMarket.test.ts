/* eslint-disable @typescript-eslint/no-explicit-any */
import { authorizeDeliveryRetry, getDueDeliveries } from "./notifications";
import { setNextShop } from "./restocks";

const handler = (fn: unknown): ((ctx: any, args: any) => Promise<any>) =>
  (fn as any)._handler;

const NOW = Date.UTC(2026, 8, 20, 12);
const HOUR = 60 * 60 * 1000;
// 17:30 UTC on Sunday 20 September 2026: 1:30 PM in New York, 18:30 in London.
const PLANNED_FOR = Date.UTC(2026, 8, 20, 17, 30);

/** A two-member household with one list, both members opted in on one device each. */
function fixture(household: Record<string, unknown>, timeZone: string) {
  const preference = (id: string, userId: string) => ({
    _id: id,
    userId,
    restockNotificationsEnabled: true,
    householdActivityEnabled: true,
    notificationTimeZone: timeZone,
    notificationTimeMinutesLocal: 1080,
  });
  const tables: Record<string, any[]> = {
    users: [
      { _id: "u1", clerkId: "c1" },
      { _id: "u2", clerkId: "c2" },
    ],
    households: [{ _id: "h1", activeListId: "l1", ...household }],
    householdMembers: [
      { _id: "m1", userId: "u1", householdId: "h1" },
      { _id: "m2", userId: "u2", householdId: "h1" },
    ],
    lists: [{ _id: "l1", householdId: "h1", isArchived: false }],
    userPreferences: [preference("p1", "u1"), preference("p2", "u2")],
    pushTokens: [
      { _id: "t1", userId: "u1", token: "ExpoPushToken[owner]", deviceId: "d1" },
      { _id: "t2", userId: "u2", token: "ExpoPushToken[partner]", deviceId: "d2" },
    ],
    items: [],
    notificationReminders: [],
    shoppingSessions: [],
    householdProducts: [],
  };
  let sequence = 0;
  const db = {
    get: async (id: string) =>
      Object.values(tables)
        .flat()
        .find((row) => row._id === id) ?? null,
    insert: async (table: string, row: any) => {
      const _id = `new_${++sequence}`;
      (tables[table] ??= []).push({ ...row, _id });
      return _id;
    },
    patch: async (id: string, patch: any) => {
      const row = await db.get(id);
      if (!row) throw new Error("Missing row");
      Object.assign(row, patch);
    },
    delete: async (id: string) => {
      for (const table of Object.keys(tables))
        tables[table] = tables[table].filter((row) => row._id !== id);
    },
    query: (table: string) => {
      const predicates: ((row: any) => boolean)[] = [];
      const index: any = {
        eq: (key: string, value: any) => {
          predicates.push((row) => row[key] === value);
          return index;
        },
        lte: (key: string, value: any) => {
          predicates.push((row) => row[key] <= value);
          return index;
        },
      };
      const rows = () =>
        (tables[table] ?? []).filter((row) => predicates.every((predicate) => predicate(row)));
      const query: any = {
        withIndex: (_name: string, build: any) => {
          build?.(index);
          return query;
        },
        unique: async () => {
          const result = rows();
          if (result.length > 1) throw new Error("Not unique");
          return result[0] ?? null;
        },
        first: async () => rows()[0] ?? null,
        collect: async () => rows(),
        take: async (n: number) => rows().slice(0, n),
      };
      return query;
    },
  };
  const ctx: any = {
    db,
    auth: { getUserIdentity: async () => ({ subject: "c1" }) },
    scheduler: { runAfter: async () => "scheduled" },
  };
  return { ctx, tables };
}

/** The planned day each push and each retry would show for a shop reminder. */
async function shopReminderDays(household: Record<string, unknown>, timeZone: string) {
  const { ctx, tables } = fixture(household, timeZone);
  await handler(setNextShop)(ctx, { listId: "l1", plannedFor: PLANNED_FOR });
  const now = PLANNED_FOR - HOUR;
  const due = await handler(getDueDeliveries)(ctx, { now });
  const partnerReminder = tables.notificationReminders.find(
    (row) => row.userId === "u2" && row.status === "pending",
  );
  const retry = await handler(authorizeDeliveryRetry)(ctx, {
    reminderId: partnerReminder._id,
    token: "ExpoPushToken[partner]",
    now,
  });
  return {
    sent: due.map((delivery: any) => delivery.plannedDay),
    retried: retry?.plannedDay,
  };
}

beforeEach(() => {
  jest.spyOn(Date, "now").mockReturnValue(NOW);
});

afterEach(() => {
  jest.restoreAllMocks();
});

describe("shop reminder copy", () => {
  it("tells a U.S. household the time on a 12-hour clock", async () => {
    await expect(
      shopReminderDays(
        {
          marketCountryCode: "US",
          currencyCode: "USD",
          locale: "en-US",
          planningTimeZone: "America/New_York",
        },
        "America/New_York",
      ),
    ).resolves.toEqual({
      sent: ["Sunday 1:30 PM", "Sunday 1:30 PM"],
      retried: "Sunday 1:30 PM",
    });
  });

  it("keeps a UK household on the 24-hour clock", async () => {
    await expect(
      shopReminderDays(
        {
          marketCountryCode: "GB",
          currencyCode: "GBP",
          locale: "en-GB",
          planningTimeZone: "Europe/London",
        },
        "Europe/London",
      ),
    ).resolves.toEqual({
      sent: ["Sunday 18:30", "Sunday 18:30"],
      retried: "Sunday 18:30",
    });
  });

  it("treats a household created before markets as a UK household", async () => {
    await expect(shopReminderDays({}, "Europe/London")).resolves.toEqual({
      sent: ["Sunday 18:30", "Sunday 18:30"],
      retried: "Sunday 18:30",
    });
  });
});
