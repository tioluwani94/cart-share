/* eslint-disable @typescript-eslint/no-explicit-any */
import {
  getMonthlySessionCount,
  getMonthlySpendingHistory,
  getMonthlyTotal,
} from "./sessions";

const handler = (fn: unknown): ((ctx: any, args: any) => Promise<any>) =>
  (fn as any)._handler;

const PHOENIX = {
  marketCountryCode: "US",
  currencyCode: "USD",
  locale: "en-US",
  planningTimeZone: "America/Phoenix",
};
const SYDNEY = {
  marketCountryCode: "AU",
  currencyCode: "AUD",
  locale: "en-AU",
  planningTimeZone: "Australia/Sydney",
};
const NEW_YORK = {
  marketCountryCode: "US",
  currencyCode: "USD",
  locale: "en-US",
  planningTimeZone: "America/New_York",
};

/** A household with one member, its trips as [ISO time, amount in minor units]. */
function fixture(household: Record<string, unknown>, trips: [string, number][]) {
  const tables: Record<string, any[]> = {
    // u2 has an account but isn't a member of this household.
    users: [
      { _id: "u1", clerkId: "c1" },
      { _id: "u2", clerkId: "c2" },
    ],
    households: [{ _id: "h1", ...household }],
    householdMembers: [{ _id: "m1", userId: "u1", householdId: "h1" }],
    shoppingSessions: trips.map(([at, totalAmount], index) => ({
      _id: `s${index}`,
      householdId: "h1",
      sessionDate: Date.parse(at),
      totalAmount,
    })),
  };
  const reads: { table: string; index: string; ops: [string, string, unknown][] }[] = [];
  const db = {
    get: async (id: string) =>
      Object.values(tables)
        .flat()
        .find((row) => row._id === id) ?? null,
    query: (table: string) => {
      const ops: [string, string, unknown][] = [];
      const range: any = {};
      for (const op of ["eq", "gte", "gt", "lte", "lt"] as const) {
        range[op] = (key: string, value: unknown) => {
          ops.push([op, key, value]);
          return range;
        };
      }
      const matches = (row: any) =>
        ops.every(([op, key, value]: [string, string, any]) => {
          const field = row[key];
          if (op === "eq") return field === value;
          if (op === "gte") return field >= value;
          if (op === "gt") return field > value;
          if (op === "lte") return field <= value;
          return field < value;
        });
      const rows = () => (tables[table] ?? []).filter(matches);
      const query: any = {
        withIndex: (index: string, build: any) => {
          build?.(range);
          reads.push({ table, index, ops });
          return query;
        },
        unique: async () => rows()[0] ?? null,
        first: async () => rows()[0] ?? null,
        collect: async () => rows(),
      };
      return query;
    },
  };
  const ctx = {
    auth: { getUserIdentity: async () => ({ subject: "c1" }) },
    db,
  };
  const sessionReads = () => reads.filter((read) => read.table === "shoppingSessions");
  return { ctx, sessionReads };
}

afterEach(() => jest.restoreAllMocks());

describe("monthly totals in the household's zone", () => {
  it("counts an early-morning UTC trip in February for a Phoenix household", async () => {
    const { ctx } = fixture(PHOENIX, [["2027-03-01T06:30:00Z", 1234]]);
    const total = handler(getMonthlyTotal);

    const february = await total(ctx, { householdId: "h1", year: 2027, month: 1 });
    const march = await total(ctx, { householdId: "h1", year: 2027, month: 2 });

    expect(february).toMatchObject({ totalPence: 1234, sessionCount: 1 });
    expect(march).toMatchObject({ totalPence: 0, sessionCount: 0 });
  });

  it("counts a late-evening UTC trip in March for a Sydney household", async () => {
    const { ctx } = fixture(SYDNEY, [["2027-02-28T22:00:00Z", 500]]);
    const total = handler(getMonthlyTotal);

    expect(await total(ctx, { householdId: "h1", year: 2027, month: 2 })).toMatchObject({
      totalPence: 500,
    });
    expect(await total(ctx, { householdId: "h1", year: 2027, month: 1 })).toMatchObject({
      totalPence: 0,
    });
  });

  it("keeps London months for a household saved before markets existed", async () => {
    // 23:30 UTC on 31 March 2026 is 00:30 on 1 April in London (BST).
    const { ctx } = fixture({ monthlyBudgetPence: 40000 }, [["2026-03-31T23:30:00Z", 2500]]);
    const total = handler(getMonthlyTotal);

    expect(await total(ctx, { householdId: "h1", year: 2026, month: 3 })).toEqual({
      totalPence: 2500,
      totalPounds: 25,
      monthlyBudgetPence: 40000,
      remainingPence: 37500,
      sessionCount: 1,
    });
    expect(await total(ctx, { householdId: "h1", year: 2026, month: 2 })).toMatchObject({
      totalPence: 0,
    });
  });

  it("reads only the month's trips from the date index", async () => {
    const { ctx, sessionReads } = fixture(PHOENIX, []);
    await handler(getMonthlyTotal)(ctx, { householdId: "h1", year: 2027, month: 1 });

    expect(sessionReads()).toEqual([
      {
        table: "shoppingSessions",
        index: "by_household_and_date",
        ops: [
          ["eq", "householdId", "h1"],
          ["gte", "sessionDate", Date.parse("2027-02-01T07:00:00Z")],
          ["lt", "sessionDate", Date.parse("2027-03-01T07:00:00Z")],
        ],
      },
    ]);
  });
});

describe("who can read a household's months", () => {
  it.each([
    ["the monthly total", getMonthlyTotal, { year: 2027, month: 1 }],
    ["the trip count", getMonthlySessionCount, {}],
    ["the spending history", getMonthlySpendingHistory, {}],
  ])("refuses %s to someone outside the household", async (_name, query, args) => {
    const { ctx } = fixture(PHOENIX, []);
    ctx.auth.getUserIdentity = async () => ({ subject: "c2" });
    await expect(handler(query)(ctx, { householdId: "h1", ...args })).rejects.toThrow(
      "You are not a member of this household",
    );
  });
});

describe("the six-month spending history", () => {
  it("names a New York household's months in en-US and keeps empty months", async () => {
    const { ctx, sessionReads } = fixture(NEW_YORK, [
      // 23:59 on 28 February and 00:00 on 1 March, in EST.
      ["2027-03-01T04:59:00Z", 100],
      ["2027-03-01T05:00:00Z", 200],
      // 23:59 on 31 March and 00:00 on 1 April, in EDT after the 14 March change.
      ["2027-04-01T03:59:00Z", 300],
      ["2027-04-01T04:00:00Z", 400],
    ]);

    const history = await handler(getMonthlySpendingHistory)(ctx, {
      householdId: "h1",
      year: 2027,
      month: 4,
    });

    expect(
      history.map((entry: any) => [entry.year, entry.month, entry.label, entry.totalPence]),
    ).toEqual([
      [2026, 11, "Dec", 0],
      [2027, 0, "Jan", 0],
      [2027, 1, "Feb", 100],
      [2027, 2, "Mar", 500],
      [2027, 3, "Apr", 400],
      [2027, 4, "May", 0],
    ]);
    expect(history[3]).toMatchObject({ totalPounds: 5, sessionCount: 2 });
    expect(sessionReads()).toEqual([
      {
        table: "shoppingSessions",
        index: "by_household_and_date",
        ops: [
          ["eq", "householdId", "h1"],
          ["gte", "sessionDate", Date.parse("2026-12-01T05:00:00Z")],
          ["lt", "sessionDate", Date.parse("2027-06-01T04:00:00Z")],
        ],
      },
    ]);
  });

  it("puts trips either side of the November clock change in the right months", async () => {
    const { ctx } = fixture(NEW_YORK, [
      // 23:59 on 31 October and 00:00 on 1 November, in EDT.
      ["2027-11-01T03:59:00Z", 10],
      ["2027-11-01T04:00:00Z", 20],
      // 23:59 on 30 November and 00:00 on 1 December, in EST after 7 November.
      ["2027-12-01T04:59:00Z", 30],
      ["2027-12-01T05:00:00Z", 40],
    ]);

    const history = await handler(getMonthlySpendingHistory)(ctx, {
      householdId: "h1",
      year: 2027,
      month: 11,
    });

    expect(history.map((entry: any) => [entry.label, entry.totalPence])).toEqual([
      ["Jul", 0],
      ["Aug", 0],
      ["Sep", 0],
      ["Oct", 10],
      ["Nov", 50],
      ["Dec", 40],
    ]);
  });

  it("uses the household's current month for builds that don't send one", async () => {
    jest.spyOn(Date, "now").mockReturnValue(Date.parse("2027-03-01T06:30:00Z"));
    const { ctx } = fixture(PHOENIX, [["2027-03-01T06:30:00Z", 700]]);

    const history = await handler(getMonthlySpendingHistory)(ctx, { householdId: "h1" });

    expect(history.map((entry: any) => [entry.year, entry.month])).toEqual([
      [2026, 8],
      [2026, 9],
      [2026, 10],
      [2026, 11],
      [2027, 0],
      [2027, 1],
    ]);
    expect(history[5].totalPence).toBe(700);
  });

  it("reads on from the window's start when the month comes from the server's clock", async () => {
    // Convex re-runs a query when what it read changes, not when time
    // passes. A trip after the window must still re-run it, so the window
    // moves on to the new month.
    jest.spyOn(Date, "now").mockReturnValue(Date.parse("2027-03-01T06:30:00Z"));
    const { ctx, sessionReads } = fixture(PHOENIX, [
      ["2027-03-01T06:30:00Z", 700],
      // 01:00 on 1 March in Phoenix, after the window.
      ["2027-03-01T08:00:00Z", 900],
    ]);

    const history = await handler(getMonthlySpendingHistory)(ctx, { householdId: "h1" });

    expect(sessionReads()).toEqual([
      {
        table: "shoppingSessions",
        index: "by_household_and_date",
        ops: [
          ["eq", "householdId", "h1"],
          ["gte", "sessionDate", Date.parse("2026-09-01T07:00:00Z")],
        ],
      },
    ]);
    expect(history.map((entry: any) => entry.totalPence)).toEqual([0, 0, 0, 0, 0, 700]);
  });

  it("refuses a year sent without a month", async () => {
    const { ctx } = fixture(PHOENIX, []);
    await expect(
      handler(getMonthlySpendingHistory)(ctx, { householdId: "h1", year: 2027 }),
    ).rejects.toThrow("Send the year and month together");
  });

  it("keeps a UK household's labels", async () => {
    const { ctx } = fixture({}, []);
    const history = await handler(getMonthlySpendingHistory)(ctx, {
      householdId: "h1",
      year: 2026,
      month: 5,
    });
    expect(history.map((entry: any) => entry.label)).toEqual(["Jan", "Feb", "Mar", "Apr", "May", "Jun"]);
  });
});

describe("the monthly trip count", () => {
  it("counts trips in the requested month of the household's zone", async () => {
    const { ctx } = fixture(PHOENIX, [
      ["2027-03-01T06:30:00Z", 100],
      ["2027-03-01T07:30:00Z", 100],
    ]);
    const count = handler(getMonthlySessionCount);

    expect(await count(ctx, { householdId: "h1", year: 2027, month: 1 })).toEqual({ count: 1 });
    expect(await count(ctx, { householdId: "h1", year: 2027, month: 2 })).toEqual({ count: 1 });
  });

  it("uses the household's current month when none is sent", async () => {
    jest.spyOn(Date, "now").mockReturnValue(Date.parse("2027-03-01T06:45:00Z"));
    const { ctx } = fixture(PHOENIX, [
      ["2027-03-01T06:30:00Z", 100],
      ["2027-03-01T07:30:00Z", 100],
    ]);
    expect(await handler(getMonthlySessionCount)(ctx, { householdId: "h1" })).toEqual({
      count: 1,
    });
  });

  it("reads on from the month's start when the month comes from the server's clock", async () => {
    jest.spyOn(Date, "now").mockReturnValue(Date.parse("2027-03-01T06:45:00Z"));
    const { ctx, sessionReads } = fixture(PHOENIX, []);

    await handler(getMonthlySessionCount)(ctx, { householdId: "h1" });

    expect(sessionReads()).toEqual([
      {
        table: "shoppingSessions",
        index: "by_household_and_date",
        ops: [
          ["eq", "householdId", "h1"],
          ["gte", "sessionDate", Date.parse("2027-02-01T07:00:00Z")],
        ],
      },
    ]);
  });
});
