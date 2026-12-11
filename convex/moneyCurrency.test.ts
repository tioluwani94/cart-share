/* eslint-disable @typescript-eslint/no-explicit-any */
import { ConvexError } from "convex/values";
import { setMonthlyBudget } from "./households";
import { add as addItem, update as updateItem } from "./items";
import { create as createList, update as updateList } from "./lists";
import { CURRENCY_MISMATCH_MESSAGE } from "./moneyCurrency";
import { create as createSession } from "./sessions";

const handler = (fn: unknown): ((ctx: any, args: any) => Promise<any>) =>
  (fn as any)._handler;

const UNITED_STATES = {
  marketCountryCode: "US",
  currencyCode: "USD",
  locale: "en-US",
  planningTimeZone: "America/Chicago",
};
/** A household row from before markets: no market fields, so GB. */
const LEGACY_UK = {};

type Row = { _id: string; [field: string]: unknown };

/** One household with one member, one list and the given items, in memory. */
function fakeConvex(market: Record<string, string>, items: Row[] = []) {
  const tables: Record<string, Row[]> = {
    users: [{ _id: "user_1", clerkId: "clerk_1" }],
    households: [
      { _id: "household_1", name: "Home", monthlyBudgetPence: 30_000, ...market },
    ],
    householdMembers: [
      { _id: "member_1", householdId: "household_1", userId: "user_1" },
    ],
    lists: [
      {
        _id: "list_1",
        householdId: "household_1",
        name: "Weekly shop",
        isArchived: false,
        tripBudgetPence: 5_000,
      },
    ],
    items: items.map((row) => ({ ...row })),
    shoppingSessions: [],
  };
  let created = 0;
  const rows = () => Object.values(tables).flat();
  const insert = jest.fn(async (table: string, doc: Record<string, unknown>) => {
    created += 1;
    const _id = `${table}_${created}`;
    (tables[table] ??= []).push({ _id, ...doc });
    return _id;
  });
  const patch = jest.fn(async (id: string, changes: Record<string, unknown>) => {
    Object.assign(rows().find((row) => row._id === id)!, changes);
  });
  const query = (table: string) => {
    const equals: [string, unknown][] = [];
    const range = {
      eq(field: string, value: unknown) {
        equals.push([field, value]);
        return range;
      },
    };
    const matching = () =>
      (tables[table] ?? []).filter((row) =>
        equals.every(([field, value]) => row[field] === value),
      );
    const chain = {
      withIndex: (_index: string, build?: (q: typeof range) => unknown) => {
        build?.(range);
        return chain;
      },
      unique: async () => matching()[0] ?? null,
      first: async () => matching()[0] ?? null,
      collect: async () => matching(),
      take: async (count: number) => matching().slice(0, count),
    };
    return chain;
  };
  const ctx = {
    auth: { getUserIdentity: async () => ({ subject: "clerk_1" }) },
    db: {
      get: async (id: string) => rows().find((row) => row._id === id) ?? null,
      query,
      insert,
      patch,
    },
  };
  return { ctx, tables, insert, patch };
}

async function refusal(write: Promise<unknown>): Promise<unknown> {
  return write.then(
    () => {
      throw new Error("The write was saved, not refused");
    },
    (error: unknown) => error,
  );
}

function expectCurrencyRefusal(error: unknown) {
  expect(error).toBeInstanceOf(ConvexError);
  expect((error as ConvexError<string>).data).toBe(CURRENCY_MISMATCH_MESSAGE);
}

const MILK: Row = {
  _id: "item_1",
  listId: "list_1",
  clientId: "client_1",
  name: "Milk",
  estimatedPricePence: 349,
  isCompleted: false,
};

describe("adding an item with a price", () => {
  it("saves a pound price from a UK screen or an older build", async () => {
    const { ctx, tables } = fakeConvex(LEGACY_UK);

    const result = await handler(addItem)(ctx, {
      listId: "list_1",
      clientId: "client_1",
      name: "Milk",
      estimatedPricePence: 349,
    });

    expect(result).toEqual({ itemId: "items_1" });
    expect(tables.items[0]).toMatchObject({ name: "Milk", estimatedPricePence: 349 });
  });

  it("saves a dollar price in a U.S. household", async () => {
    const { ctx, tables } = fakeConvex(UNITED_STATES);

    const result = await handler(addItem)(ctx, {
      listId: "list_1",
      clientId: "client_1",
      name: "Milk",
      estimatedPricePence: 349,
      expectedCurrencyCode: "USD",
    });

    expect(result).toEqual({ itemId: "items_1" });
    expect(tables.items[0]).toMatchObject({ name: "Milk", estimatedPricePence: 349 });
  });

  it("saves a U.S. item without a price typed in pounds, and says so", async () => {
    const { ctx, tables } = fakeConvex(UNITED_STATES);

    const result = await handler(addItem)(ctx, {
      listId: "list_1",
      clientId: "client_1",
      name: "Milk",
      quantity: 2,
      estimatedPricePence: 349,
    });

    expect(result).toEqual({ itemId: "items_1", priceDropped: true });
    expect(tables.items).toHaveLength(1);
    expect(tables.items[0]).toMatchObject({ name: "Milk", quantity: 2 });
    expect(tables.items[0].estimatedPricePence).toBeUndefined();
  });

  it("saves a UK item without a price typed in dollars", async () => {
    const { ctx, tables } = fakeConvex(LEGACY_UK);

    const result = await handler(addItem)(ctx, {
      listId: "list_1",
      clientId: "client_1",
      name: "Milk",
      estimatedPricePence: 349,
      expectedCurrencyCode: "USD",
    });

    expect(result).toEqual({ itemId: "items_1", priceDropped: true });
    expect(tables.items[0].estimatedPricePence).toBeUndefined();
  });

  it("reports the dropped price again when the same offline add is replayed", async () => {
    const { ctx, insert } = fakeConvex(UNITED_STATES, [
      { ...MILK, estimatedPricePence: undefined },
    ]);

    const result = await handler(addItem)(ctx, {
      listId: "list_1",
      clientId: "client_1",
      name: "Milk",
      estimatedPricePence: 349,
    });

    expect(result).toEqual({ itemId: "item_1", priceDropped: true });
    expect(insert).not.toHaveBeenCalled();
  });

  it("needs no currency for an item without a price", async () => {
    const { ctx, tables } = fakeConvex(UNITED_STATES);

    const result = await handler(addItem)(ctx, {
      listId: "list_1",
      clientId: "client_1",
      name: "Milk",
    });

    expect(result).toEqual({ itemId: "items_1" });
    expect(tables.items[0]).toMatchObject({ name: "Milk" });
  });
});

describe("editing an item's price", () => {
  it("saves a pound price from a UK screen or an older build", async () => {
    const { ctx, tables } = fakeConvex(LEGACY_UK, [MILK]);

    const result = await handler(updateItem)(ctx, {
      itemId: "item_1",
      estimatedPricePence: 449,
    });

    expect(result).toEqual({ success: true });
    expect(tables.items[0].estimatedPricePence).toBe(449);
  });

  it("saves a dollar price in a U.S. household", async () => {
    const { ctx, tables } = fakeConvex(UNITED_STATES, [MILK]);

    const result = await handler(updateItem)(ctx, {
      listId: "list_1",
      clientId: "client_1",
      estimatedPricePence: 449,
      expectedCurrencyCode: "USD",
    });

    expect(result).toEqual({ success: true });
    expect(tables.items[0].estimatedPricePence).toBe(449);
  });

  it("saves the other changes but keeps the old price when the new one is in pounds", async () => {
    const { ctx, tables } = fakeConvex(UNITED_STATES, [MILK]);

    const result = await handler(updateItem)(ctx, {
      itemId: "item_1",
      name: "Oat milk",
      estimatedPricePence: 449,
    });

    expect(result).toEqual({ success: true, priceDropped: true });
    expect(tables.items[0]).toMatchObject({
      name: "Oat milk",
      estimatedPricePence: 349,
    });
  });

  it("writes nothing when only a price in another currency was sent", async () => {
    const { ctx, patch } = fakeConvex(UNITED_STATES, [MILK]);

    const result = await handler(updateItem)(ctx, {
      itemId: "item_1",
      estimatedPricePence: 449,
      expectedCurrencyCode: "EUR",
    });

    expect(result).toEqual({ success: true, priceDropped: true });
    expect(patch).not.toHaveBeenCalled();
  });

  it("clears a price without asking which currency it was in", async () => {
    const { ctx, tables } = fakeConvex(UNITED_STATES, [MILK]);

    const result = await handler(updateItem)(ctx, {
      itemId: "item_1",
      estimatedPricePence: null,
    });

    expect(result).toEqual({ success: true });
    expect(tables.items[0].estimatedPricePence).toBeUndefined();
  });
});

describe("the monthly budget", () => {
  it("saves a pound budget from a UK screen or an older build", async () => {
    const { ctx, tables } = fakeConvex(LEGACY_UK);

    await handler(setMonthlyBudget)(ctx, { monthlyBudgetPence: 40_000 });

    expect(tables.households[0].monthlyBudgetPence).toBe(40_000);
  });

  it("saves a dollar budget in a U.S. household", async () => {
    const { ctx, tables } = fakeConvex(UNITED_STATES);

    await handler(setMonthlyBudget)(ctx, {
      monthlyBudgetPence: 40_000,
      expectedCurrencyCode: "USD",
    });

    expect(tables.households[0].monthlyBudgetPence).toBe(40_000);
  });

  it("refuses a U.S. budget typed in pounds and writes nothing", async () => {
    const { ctx, tables, patch } = fakeConvex(UNITED_STATES);

    expectCurrencyRefusal(
      await refusal(
        handler(setMonthlyBudget)(ctx, { monthlyBudgetPence: 40_000 }),
      ),
    );
    expect(patch).not.toHaveBeenCalled();
    expect(tables.households[0].monthlyBudgetPence).toBe(30_000);
  });

  it("refuses a UK budget typed in dollars", async () => {
    const { ctx, patch } = fakeConvex(LEGACY_UK);

    expectCurrencyRefusal(
      await refusal(
        handler(setMonthlyBudget)(ctx, {
          monthlyBudgetPence: 40_000,
          expectedCurrencyCode: "USD",
        }),
      ),
    );
    expect(patch).not.toHaveBeenCalled();
  });

  it("removes a budget without asking which currency it was in", async () => {
    const { ctx, tables } = fakeConvex(UNITED_STATES);

    await handler(setMonthlyBudget)(ctx, {});

    expect(tables.households[0].monthlyBudgetPence).toBeUndefined();
  });
});

describe("a new list's trip budget", () => {
  it("saves a dollar trip budget in a U.S. household", async () => {
    const { ctx, tables } = fakeConvex(UNITED_STATES);

    await handler(createList)(ctx, {
      householdId: "household_1",
      name: "Big shop",
      tripBudgetPence: 6_000,
      expectedCurrencyCode: "USD",
    });

    expect(tables.lists[1]).toMatchObject({ name: "Big shop", tripBudgetPence: 6_000 });
  });

  it("refuses a U.S. trip budget typed in pounds and creates no list", async () => {
    const { ctx, tables, insert } = fakeConvex(UNITED_STATES);

    expectCurrencyRefusal(
      await refusal(
        handler(createList)(ctx, {
          householdId: "household_1",
          name: "Big shop",
          tripBudgetPence: 6_000,
        }),
      ),
    );
    expect(insert).not.toHaveBeenCalled();
    expect(tables.lists).toHaveLength(1);
  });

  it("creates a list without a budget whatever the screen showed", async () => {
    const { ctx, tables } = fakeConvex(UNITED_STATES);

    await handler(createList)(ctx, { householdId: "household_1", name: "Big shop" });

    expect(tables.lists[1]).toMatchObject({ name: "Big shop" });
  });
});

describe("changing a list's trip budget", () => {
  it("saves a dollar trip budget in a U.S. household", async () => {
    const { ctx, tables } = fakeConvex(UNITED_STATES);

    await handler(updateList)(ctx, {
      listId: "list_1",
      tripBudgetPence: 6_000,
      expectedCurrencyCode: "USD",
    });

    expect(tables.lists[0].tripBudgetPence).toBe(6_000);
  });

  it("refuses a U.S. trip budget typed in pounds and writes nothing", async () => {
    const { ctx, tables, patch } = fakeConvex(UNITED_STATES);

    expectCurrencyRefusal(
      await refusal(
        handler(updateList)(ctx, {
          listId: "list_1",
          name: "Big shop",
          tripBudgetPence: 6_000,
        }),
      ),
    );
    expect(patch).not.toHaveBeenCalled();
    expect(tables.lists[0]).toMatchObject({ name: "Weekly shop", tripBudgetPence: 5_000 });
  });

  it("removes a trip budget without asking which currency it was in", async () => {
    const { ctx, tables } = fakeConvex(UNITED_STATES);

    await handler(updateList)(ctx, { listId: "list_1", tripBudgetPence: null });

    expect(tables.lists[0].tripBudgetPence).toBeUndefined();
  });
});

describe("a trip's total", () => {
  it("saves a pound total from a UK screen or an older build", async () => {
    const { ctx, tables } = fakeConvex(LEGACY_UK);

    await handler(createSession)(ctx, {
      householdId: "household_1",
      totalAmount: 4_567,
    });

    expect(tables.shoppingSessions[0]).toMatchObject({ totalAmount: 4_567 });
  });

  it("saves a dollar total in a U.S. household", async () => {
    const { ctx, tables } = fakeConvex(UNITED_STATES);

    await handler(createSession)(ctx, {
      householdId: "household_1",
      totalAmount: 4_567,
      expectedCurrencyCode: "USD",
    });

    expect(tables.shoppingSessions[0]).toMatchObject({ totalAmount: 4_567 });
  });

  it("refuses a U.S. total typed in pounds and saves no trip", async () => {
    const { ctx, tables } = fakeConvex(UNITED_STATES);

    expectCurrencyRefusal(
      await refusal(
        handler(createSession)(ctx, {
          householdId: "household_1",
          totalAmount: 4_567,
        }),
      ),
    );
    expect(tables.shoppingSessions).toHaveLength(0);
  });

  it("refuses a UK total typed in dollars", async () => {
    const { ctx, tables } = fakeConvex(LEGACY_UK);

    expectCurrencyRefusal(
      await refusal(
        handler(createSession)(ctx, {
          householdId: "household_1",
          totalAmount: 4_567,
          expectedCurrencyCode: "USD",
        }),
      ),
    );
    expect(tables.shoppingSessions).toHaveLength(0);
  });

  it("saves a trip without a total whatever the screen showed", async () => {
    const { ctx, tables } = fakeConvex(UNITED_STATES);

    await handler(createSession)(ctx, { householdId: "household_1" });

    expect(tables.shoppingSessions).toHaveLength(1);
  });
});
