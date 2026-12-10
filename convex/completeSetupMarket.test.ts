import { completeSetup, getReview } from "./restocks";

type Row = Record<string, unknown> & { _id: string };
type Handler<Args, Result> = (ctx: unknown, args: Args) => Promise<Result>;

function handlerOf<Args, Result>(fn: unknown): Handler<Args, Result> {
  return (fn as { _handler: Handler<Args, Result> })._handler;
}

const finishSetup = handlerOf<
  {
    activeListId: string;
    peopleServed: number;
    shoppingCadenceDays?: number;
    preferredShoppingMode: "in_store" | "online" | "both";
    planningTimeZone: string;
    products: never[];
  },
  { success: true }
>(completeSetup);

const readReview = handlerOf<
  Record<string, never>,
  { household: Record<string, unknown> }
>(getReview);

const US_PHOENIX = {
  marketCountryCode: "US",
  currencyCode: "USD",
  locale: "en-US",
  planningTimeZone: "America/Phoenix",
};

function fixture(household: Record<string, unknown>) {
  const tables: Record<string, Row[]> = {
    users: [{ _id: "user_1", clerkId: "clerk_1" }],
    householdMembers: [
      { _id: "member_1", householdId: "household_1", userId: "user_1" },
    ],
    households: [{ _id: "household_1", ...household }],
    lists: [{ _id: "list_1", householdId: "household_1", isArchived: false }],
    householdProducts: [],
    items: [],
  };
  const db = {
    get: jest.fn(
      async (id: string) =>
        Object.values(tables)
          .flat()
          .find((row) => row._id === id) ?? null,
    ),
    insert: jest.fn(),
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
        };
      },
    }),
  };
  const ctx = {
    auth: { getUserIdentity: async () => ({ subject: "clerk_1" }) },
    db,
  };
  return { ctx, db, household: tables.households[0] };
}

const setupArgs = (planningTimeZone: string) => ({
  activeListId: "list_1",
  peopleServed: 2,
  shoppingCadenceDays: 7,
  preferredShoppingMode: "in_store" as const,
  planningTimeZone,
  products: [],
});

describe("restocks.completeSetup market fields", () => {
  it("keeps a U.S. household's market and zone when an iPhone elsewhere activates it", async () => {
    const { ctx, db, household } = fixture({ ...US_PHOENIX });

    await finishSetup(ctx, setupArgs("Europe/London"));

    expect(household).toMatchObject(US_PHOENIX);
    const householdPatch = db.patch.mock.calls.find(
      ([id]) => id === "household_1",
    )?.[1];
    expect(householdPatch).toEqual(
      expect.objectContaining({ restockSetupCompletedAt: expect.any(Number) }),
    );
    for (const field of Object.keys(US_PHOENIX)) {
      expect(householdPatch).not.toHaveProperty(field);
    }
  });

  it("gives a legacy household GB and the activating iPhone's zone", async () => {
    const { ctx, household } = fixture({});

    await finishSetup(ctx, setupArgs("America/New_York"));

    expect(household).toMatchObject({
      marketCountryCode: "GB",
      currencyCode: "GBP",
      locale: "en-GB",
      planningTimeZone: "America/New_York",
    });
  });

  it("fills a missing zone from a GB household created by a build that sent none", async () => {
    const { ctx, household } = fixture({
      marketCountryCode: "GB",
      currencyCode: "GBP",
      locale: "en-GB",
    });

    await finishSetup(ctx, setupArgs("Europe/London"));

    expect(household).toMatchObject({ planningTimeZone: "Europe/London" });
  });

  it("uses the market's default zone when the iPhone reports an unknown one", async () => {
    const { ctx, household } = fixture({});

    await finishSetup(ctx, setupArgs("Mars/Base"));

    expect(household).toMatchObject({ planningTimeZone: "Europe/London" });
  });

  it("still requires a zone from the app", async () => {
    const { ctx } = fixture({});

    await expect(finishSetup(ctx, setupArgs(" "))).rejects.toThrow(
      "Planning time zone is required",
    );
  });
});

describe("restocks.getReview market fields", () => {
  it("returns a U.S. household's own market", async () => {
    const { ctx } = fixture({ ...US_PHOENIX });

    const review = await readReview(ctx, {});

    expect(review.household).toMatchObject(US_PHOENIX);
  });

  it("replaces an unusable stored zone with the market's default", async () => {
    const { ctx } = fixture({ ...US_PHOENIX, planningTimeZone: "Mars/Base" });

    const review = await readReview(ctx, {});

    expect(review.household).toMatchObject({
      ...US_PHOENIX,
      planningTimeZone: "America/New_York",
    });
  });
});
