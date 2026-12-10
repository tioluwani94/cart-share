import { ConvexError } from "convex/values";
import {
  MARKET_UPDATE_REQUIRED_MESSAGE,
  countMissingMarketFields,
  create,
  getCurrentHousehold,
  join,
} from "./households";

// Only GB is enabled in the registry; tests enable other markets explicitly.
const mockEnabledMarkets = new Set<string>(["GB"]);
jest.mock("../lib/markets", () => {
  const actual = jest.requireActual("../lib/markets");
  return {
    ...actual,
    isMarketEnabled: (code: string) => mockEnabledMarkets.has(code),
  };
});

type Row = Record<string, unknown> & { _id: string };
type Handler<Args, Result> = (ctx: unknown, args: Args) => Promise<Result>;

function handlerOf<Args, Result>(fn: unknown): Handler<Args, Result> {
  return (fn as { _handler: Handler<Args, Result> })._handler;
}

const createHousehold = handlerOf<
  {
    name: string;
    marketCountryCode?: string;
    planningTimeZone?: string;
  },
  { householdId: string; inviteCode: string }
>(create);

const readCurrentHousehold = handlerOf<
  Record<string, never>,
  Record<string, unknown> | null
>(getCurrentHousehold);

const joinHousehold = handlerOf<
  { inviteCode: string; supportsMarkets?: boolean },
  { householdId: string; householdName: string }
>(join);

const countMissing = handlerOf<
  { cursor?: string | null; batchSize?: number },
  {
    scanned: number;
    missingAny: number;
    missing: Record<string, number>;
    isDone: boolean;
    continueCursor: string;
  }
>(countMissingMarketFields);

const ownerMembership: Row = {
  _id: "member_owner",
  householdId: "household_1",
  userId: "user_owner",
  role: "owner",
  joinedAt: 1,
};

function fixture(seed: Record<string, Row[]> = {}, subject = "clerk_owner") {
  const tables: Record<string, Row[]> = {
    users: [{ _id: "user_owner", clerkId: "clerk_owner" }],
    households: [],
    householdMembers: [],
    ...seed,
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
        };
      },
    }),
  };
  const ctx = {
    auth: { getUserIdentity: async () => (subject ? { subject } : null) },
    db,
  };
  return { ctx, db, tables };
}

afterEach(() => {
  mockEnabledMarkets.clear();
  mockEnabledMarkets.add("GB");
});

describe("households.create", () => {
  it("creates a GB household and leaves the zone for activation when an old build sends only a name", async () => {
    const { ctx, tables } = fixture();

    await createHousehold(ctx, { name: "The Smiths" });

    expect(tables.households).toHaveLength(1);
    expect(tables.households[0]).toMatchObject({
      name: "The Smiths",
      ownerId: "user_owner",
      marketCountryCode: "GB",
      currencyCode: "GBP",
      locale: "en-GB",
    });
    expect(tables.households[0]).not.toHaveProperty("planningTimeZone");
    expect(tables.householdMembers).toEqual([
      expect.objectContaining({ userId: "user_owner", role: "owner" }),
    ]);
  });

  it("stores the creating iPhone's zone with a GB household", async () => {
    const { ctx, tables } = fixture();

    await createHousehold(ctx, {
      name: "The Smiths",
      marketCountryCode: "GB",
      planningTimeZone: "Europe/London",
    });

    expect(tables.households[0]).toMatchObject({
      marketCountryCode: "GB",
      currencyCode: "GBP",
      locale: "en-GB",
      planningTimeZone: "Europe/London",
    });
  });

  it("derives currency and locale on the server, ignoring any the client sends", async () => {
    mockEnabledMarkets.add("US");
    const { ctx, tables } = fixture();

    await createHousehold(ctx, {
      name: "The Garcias",
      marketCountryCode: "US",
      planningTimeZone: "America/Phoenix",
      currencyCode: "EUR",
      locale: "en-GB",
    } as Parameters<typeof createHousehold>[1]);

    expect(tables.households[0]).toMatchObject({
      marketCountryCode: "US",
      currencyCode: "USD",
      locale: "en-US",
      planningTimeZone: "America/Phoenix",
    });
  });

  it("refuses a market that isn't enabled and writes nothing", async () => {
    const { ctx, db } = fixture();

    await expect(
      createHousehold(ctx, {
        name: "The Garcias",
        marketCountryCode: "US",
        planningTimeZone: "America/Phoenix",
      }),
    ).rejects.toThrow("Households can't be created in that country yet");
    expect(db.insert).not.toHaveBeenCalled();
  });

  it("refuses a country outside the registry", async () => {
    const { ctx, db } = fixture();

    await expect(
      createHousehold(ctx, { name: "Die Müllers", marketCountryCode: "DE" }),
    ).rejects.toThrow("Households can't be created in that country yet");
    expect(db.insert).not.toHaveBeenCalled();
  });

  it("still creates the household when the server doesn't recognise the zone, leaving the zone for activation", async () => {
    const { ctx, tables } = fixture();

    await createHousehold(ctx, {
      name: "The Smiths",
      marketCountryCode: "GB",
      planningTimeZone: "Europe/Londn",
    });

    expect(tables.households).toHaveLength(1);
    expect(tables.households[0]).toMatchObject({
      marketCountryCode: "GB",
      currencyCode: "GBP",
      locale: "en-GB",
    });
    expect(tables.households[0]).not.toHaveProperty("planningTimeZone");
  });

  it("trims the creating iPhone's zone before storing it", async () => {
    const { ctx, tables } = fixture();

    await createHousehold(ctx, {
      name: "The Smiths",
      planningTimeZone: " Europe/London ",
    });

    expect(tables.households[0]).toMatchObject({
      planningTimeZone: "Europe/London",
    });
  });
});

describe("households.getCurrentHousehold", () => {
  it("adds a flagged GB market to a legacy household and leaves its other fields alone", async () => {
    const { ctx } = fixture({
      households: [
        {
          _id: "household_1",
          name: "The Smiths",
          inviteCode: "ABC234",
          ownerId: "user_owner",
          monthlyBudgetPence: 40000,
        },
      ],
      householdMembers: [ownerMembership],
    });

    await expect(readCurrentHousehold(ctx, {})).resolves.toEqual({
      _id: "household_1",
      name: "The Smiths",
      inviteCode: "ABC234",
      ownerId: "user_owner",
      monthlyBudgetPence: 40000,
      members: [
        expect.objectContaining({
          userId: "user_owner",
          user: expect.objectContaining({ clerkId: "clerk_owner" }),
        }),
      ],
      userRole: "owner",
      market: {
        marketCountryCode: "GB",
        currencyCode: "GBP",
        locale: "en-GB",
        planningTimeZone: "Europe/London",
        isLegacyDefault: true,
      },
    });
  });

  it("returns a U.S. household's own market", async () => {
    const { ctx } = fixture({
      households: [
        {
          _id: "household_1",
          name: "The Garcias",
          inviteCode: "ABC234",
          ownerId: "user_owner",
          marketCountryCode: "US",
          currencyCode: "USD",
          locale: "en-US",
          planningTimeZone: "America/Phoenix",
        },
      ],
      householdMembers: [ownerMembership],
    });

    const household = await readCurrentHousehold(ctx, {});

    expect(household?.market).toEqual({
      marketCountryCode: "US",
      currencyCode: "USD",
      locale: "en-US",
      planningTimeZone: "America/Phoenix",
      isLegacyDefault: false,
    });
  });
});

describe("households.join", () => {
  const partner: Row = { _id: "user_partner", clerkId: "clerk_partner" };
  const usHousehold: Row = {
    _id: "household_1",
    name: "The Garcias",
    inviteCode: "ABC234",
    ownerId: "user_owner",
    marketCountryCode: "US",
    currencyCode: "USD",
    locale: "en-US",
    planningTimeZone: "America/Phoenix",
  };

  function joinFixture(household: Row, members: Row[] = [ownerMembership]) {
    return fixture(
      {
        users: [{ _id: "user_owner", clerkId: "clerk_owner" }, partner],
        households: [household],
        householdMembers: members,
      },
      "clerk_partner",
    );
  }

  it("asks a build without market support to update before joining a U.S. household", async () => {
    const { ctx, db } = joinFixture(usHousehold);

    const error = await joinHousehold(ctx, { inviteCode: "abc234" }).catch(
      (caught: unknown) => caught,
    );

    expect(error).toBeInstanceOf(ConvexError);
    expect((error as ConvexError<string>).data).toBe(
      MARKET_UPDATE_REQUIRED_MESSAGE,
    );
    expect(db.insert).not.toHaveBeenCalled();
  });

  it("lets a build with market support join a U.S. household", async () => {
    const { ctx, tables } = joinFixture(usHousehold);

    await expect(
      joinHousehold(ctx, { inviteCode: "ABC234", supportsMarkets: true }),
    ).resolves.toEqual({
      householdId: "household_1",
      householdName: "The Garcias",
    });
    expect(tables.householdMembers).toContainEqual(
      expect.objectContaining({ userId: "user_partner", role: "member" }),
    );
  });

  it("lets any build join a GB or legacy household", async () => {
    const gbHousehold: Row = {
      ...usHousehold,
      name: "The Smiths",
      marketCountryCode: "GB",
      currencyCode: "GBP",
      locale: "en-GB",
      planningTimeZone: "Europe/London",
    };
    const legacyHousehold: Row = {
      _id: "household_1",
      name: "The Smiths",
      inviteCode: "ABC234",
      ownerId: "user_owner",
    };

    for (const household of [gbHousehold, legacyHousehold]) {
      for (const supportsMarkets of [undefined, true]) {
        const { ctx, tables } = joinFixture(household);
        await joinHousehold(ctx, { inviteCode: "ABC234", supportsMarkets });
        expect(tables.householdMembers).toHaveLength(2);
      }
    }
  });

  it("still reports a full household before asking for an update", async () => {
    const { ctx } = joinFixture(usHousehold, [
      ownerMembership,
      { ...ownerMembership, _id: "member_2", userId: "user_other" },
    ]);

    await expect(joinHousehold(ctx, { inviteCode: "ABC234" })).rejects.toThrow(
      "This household is already full!",
    );
  });
});

describe("households.countMissingMarketFields", () => {
  function pagedHouseholds(page: Row[], isDone = false) {
    const paginate = jest.fn(async () => ({
      page,
      isDone,
      continueCursor: "cursor_2",
    }));
    // No insert, patch or delete: a write attempt would throw.
    const ctx = {
      db: {
        query: (table: string) => {
          expect(table).toBe("households");
          return { paginate };
        },
      },
    };
    return { ctx, paginate };
  }

  it("counts households missing each market field and writes nothing", async () => {
    const { ctx } = pagedHouseholds([
      { _id: "legacy" },
      {
        _id: "unactivated",
        marketCountryCode: "GB",
        currencyCode: "GBP",
        locale: "en-GB",
      },
      {
        _id: "activated",
        marketCountryCode: "GB",
        currencyCode: "GBP",
        locale: "en-GB",
        planningTimeZone: "Europe/London",
      },
      {
        _id: "blank_zone",
        marketCountryCode: "US",
        currencyCode: "USD",
        locale: "en-US",
        planningTimeZone: " ",
      },
      {
        _id: "misspelt_zone",
        marketCountryCode: "GB",
        currencyCode: "GBP",
        locale: "en-GB",
        planningTimeZone: "Europe/Londn",
      },
    ]);

    await expect(countMissing(ctx, {})).resolves.toEqual({
      scanned: 5,
      missingAny: 4,
      missing: {
        marketCountryCode: 1,
        currencyCode: 1,
        locale: 1,
        planningTimeZone: 4,
      },
      isDone: false,
      continueCursor: "cursor_2",
    });
  });

  it("pages from the caller's cursor with a bounded batch size", async () => {
    const { ctx, paginate } = pagedHouseholds([], true);

    await countMissing(ctx, {});
    await countMissing(ctx, { cursor: "cursor_1", batchSize: 5000 });
    await countMissing(ctx, { batchSize: 0 });

    expect(paginate.mock.calls).toEqual([
      [{ cursor: null, numItems: 100 }],
      [{ cursor: "cursor_1", numItems: 500 }],
      [{ cursor: null, numItems: 1 }],
    ]);
  });
});
