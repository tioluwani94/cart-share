import { getPreferences, updatePreferences } from "./notifications";

type Row = Record<string, unknown> & { _id: string };
type Handler<Args, Result> = (ctx: unknown, args: Args) => Promise<Result>;

function handlerOf<Args, Result>(fn: unknown): Handler<Args, Result> {
  return (fn as { _handler: Handler<Args, Result> })._handler;
}

const savePreferences = handlerOf<
  {
    restockNotificationsEnabled?: boolean;
    notificationTimeZone?: string;
  },
  { success: true }
>(updatePreferences);

const readPreferences = handlerOf<
  Record<string, never>,
  { notificationTimeZone: string }
>(getPreferences);

function fixture(household: Record<string, unknown>) {
  const tables: Record<string, Row[]> = {
    users: [{ _id: "user_1", clerkId: "clerk_1" }],
    householdMembers: [
      { _id: "member_1", householdId: "household_1", userId: "user_1" },
    ],
    households: [{ _id: "household_1", ...household }],
    userPreferences: [],
    householdProducts: [],
    notificationReminders: [],
    items: [],
  };
  let sequence = 0;
  const db = {
    get: jest.fn(
      async (id: string) =>
        Object.values(tables)
          .flat()
          .find((row) => row._id === id) ?? null,
    ),
    insert: jest.fn(async (table: string, row: Record<string, unknown>) => {
      const _id = `${table}_${++sequence}`;
      (tables[table] ??= []).push({ ...row, _id });
      return _id;
    }),
    patch: jest.fn(async (id: string, changes: Record<string, unknown>) => {
      const row = await db.get(id);
      if (!row) throw new Error(`Missing ${id}`);
      Object.assign(row, changes);
    }),
    query: (table: string) => ({
      withIndex: (
        _index: string,
        build?: (query: {
          eq: (field: string, value: unknown) => unknown;
        }) => unknown,
      ) => {
        const filters: Record<string, unknown> = {};
        const query = {
          eq: (field: string, value: unknown) => {
            filters[field] = value;
            return query;
          },
        };
        build?.(query);
        const rows = () =>
          (tables[table] ?? []).filter((row) =>
            Object.entries(filters).every(
              ([field, value]) => row[field] === value,
            ),
          );
        return {
          unique: async () => rows()[0] ?? null,
          first: async () => rows()[0] ?? null,
          collect: async () => rows(),
          take: async (count: number) => rows().slice(0, count),
        };
      },
    }),
  };
  const ctx = {
    auth: { getUserIdentity: async () => ({ subject: "clerk_1" }) },
    db,
  };
  return { ctx, db, tables };
}

const US = { marketCountryCode: "US", currencyCode: "USD", locale: "en-US" };

function savedPreferences(notificationTimeZone: string): Row {
  return {
    _id: "preferences_saved",
    userId: "user_1",
    restockNotificationsEnabled: false,
    householdActivityEnabled: false,
    notificationTimeMinutesLocal: 18 * 60,
    notificationTimeZone,
    createdAt: 1,
    updatedAt: 1,
  };
}

describe("notifications.updatePreferences time zones", () => {
  it("starts a new member in the household's zone when the server doesn't recognise the iPhone's", async () => {
    const { ctx, tables } = fixture({
      ...US,
      planningTimeZone: "America/Phoenix",
    });

    await expect(
      savePreferences(ctx, { notificationTimeZone: "Europe/Londn" }),
    ).resolves.toEqual({ success: true });

    expect(tables.userPreferences).toEqual([
      expect.objectContaining({ notificationTimeZone: "America/Phoenix" }),
    ]);
  });

  it("keeps a member's saved zone when the server doesn't recognise the iPhone's", async () => {
    const { ctx, tables } = fixture({
      ...US,
      planningTimeZone: "America/Phoenix",
    });
    tables.userPreferences.push(savedPreferences("America/Denver"));

    await expect(
      savePreferences(ctx, { notificationTimeZone: "Europe/Londn" }),
    ).resolves.toEqual({ success: true });

    expect(tables.userPreferences).toEqual([
      expect.objectContaining({ notificationTimeZone: "America/Denver" }),
    ]);
  });

  it("saves a recognised zone over a member's saved one, trimmed", async () => {
    const { ctx, tables } = fixture({
      ...US,
      planningTimeZone: "America/Phoenix",
    });
    tables.userPreferences.push(savedPreferences("America/Denver"));

    await savePreferences(ctx, { notificationTimeZone: " America/Chicago " });

    expect(tables.userPreferences).toEqual([
      expect.objectContaining({ notificationTimeZone: "America/Chicago" }),
    ]);
  });

  it("starts a new member's reminders in the household's zone", async () => {
    const { ctx, tables } = fixture({
      ...US,
      planningTimeZone: "America/Phoenix",
    });

    await savePreferences(ctx, { restockNotificationsEnabled: false });

    expect(tables.userPreferences).toEqual([
      expect.objectContaining({ notificationTimeZone: "America/Phoenix" }),
    ]);
  });

  it("starts reminders in the market's default zone when the household's is unusable", async () => {
    const { ctx, tables } = fixture({ ...US, planningTimeZone: "Mars/Base" });

    await savePreferences(ctx, { restockNotificationsEnabled: false });

    expect(tables.userPreferences).toEqual([
      expect.objectContaining({ notificationTimeZone: "America/New_York" }),
    ]);
  });
});

describe("notifications.getPreferences time zones", () => {
  it("defaults an unsaved member to the household's resolved zone", async () => {
    await expect(
      readPreferences(
        fixture({ ...US, planningTimeZone: "America/Phoenix" }).ctx,
        {},
      ),
    ).resolves.toMatchObject({ notificationTimeZone: "America/Phoenix" });
    await expect(
      readPreferences(
        fixture({ ...US, planningTimeZone: "Mars/Base" }).ctx,
        {},
      ),
    ).resolves.toMatchObject({ notificationTimeZone: "America/New_York" });
    await expect(readPreferences(fixture({}).ctx, {})).resolves.toMatchObject({
      notificationTimeZone: "Europe/London",
    });
  });
});
