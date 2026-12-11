import React from "react";
import TestRenderer, { act, type ReactTestRenderer } from "react-test-renderer";
import type { Id } from "@/convex/_generated/dataModel";
import { useShoppingList } from "./useShoppingList";
import { OfflineQueueProvider } from "./useScopedOfflineQueue";
import { setItem, storage } from "./storage";
import type { ItemWithUser } from "./useCachedQuery";
import { formatMoney } from "./formatters";
import { getOfflineQueueStorageKey } from "./offlineQueue";
import {
  buildHouseholdMarketValue,
  HouseholdMarketContext,
  useHouseholdMarket,
  type HouseholdMarketValue,
} from "./useHouseholdMarket";

let mockOnline = true;
let mockSyncStatus = "idle";
let mockServerItems: ItemWithUser[] = [];
const mockComplete = jest.fn(async () => ({}));
const mockDirectToggle = jest.fn();
const mockAdd = jest.fn();
const mockSetCompleted = jest.fn();
const mockUpdate = jest.fn();
const mockRemove = jest.fn();
const mockStartSyncing = jest.fn();
const mockFinishSyncing = jest.fn();
const mockNoop = jest.fn(async () => ({}));
jest.mock("@clerk/expo", () => ({ useAuth: () => ({ userId: "clerk_1" }) }));
jest.mock("@/convex/_generated/api", () => ({
  api: {
    items: {
      getByList: "items",
      add: "add",
      setCompleted: "setCompleted",
      toggleComplete: "toggle",
      remove: "remove",
      update: "update",
    },
    sessions: { create: "create", completeOffline: "complete" },
    restocks: { decide: "decide" },
    notifications: { recalculateForHousehold: "recalculate" },
  },
}));
jest.mock("convex/react", () => ({
  useQuery: (_query: string, args: unknown) =>
    args === "skip" ? undefined : mockServerItems,
  useMutation: (name: string) =>
    ({
      add: mockAdd,
      setCompleted: mockSetCompleted,
      update: mockUpdate,
      remove: mockRemove,
      toggle: mockDirectToggle,
      complete: mockComplete,
    })[name] ?? mockNoop,
}));
jest.mock("./useNetworkStatus", () => ({
  useIsOnline: () => mockOnline,
  useNetworkStatus: () => ({ isConnected: mockOnline }),
}));
jest.mock("./SyncStatusContext", () => ({
  useSyncStatusSafe: () => ({
    status: mockSyncStatus,
    startSyncing: mockStartSyncing,
    finishSyncing: mockFinishSyncing,
  }),
}));
jest.mock("react-native-mmkv", () => ({
  createMMKV: () => {
    const values = new Map<string, string>();
    const listeners = new Set<(mockKey: string) => void>();
    return {
      getString: (key: string) => values.get(key),
      set: (key: string, value: string) => {
        values.set(key, value);
        listeners.forEach((fn) => fn(key));
      },
      remove: (key: string) => {
        values.delete(key);
        listeners.forEach((fn) => fn(key));
      },
      clearAll: () => {
        const keys = [...values.keys()];
        values.clear();
        keys.forEach((key) => listeners.forEach((fn) => fn(key)));
      },
      getAllKeys: () => [...values.keys()],
      addOnValueChangedListener: (fn: (mockKey: string) => void) => {
        listeners.add(fn);
        return { remove: () => listeners.delete(fn) };
      },
    };
  },
}));

const listId = "list_1" as Id<"lists">;
const householdId = "household_1" as Id<"households">;
const scope = { clerkUserId: "clerk_1", householdId };
function item(id: string, name: string, isCompleted = false): ItemWithUser {
  return {
    _id: id as Id<"items">,
    listId,
    name,
    isCompleted,
    _creationTime: 1,
    createdAt: 1,
    updatedAt: 1,
  };
}
let current!: ReturnType<typeof useShoppingList>;
function Consumer() {
  current = useShoppingList(listId, householdId);
  return null;
}
function Screen() {
  return (
    <OfflineQueueProvider scope={scope}>
      <Consumer />
    </OfflineQueueProvider>
  );
}
let tree: ReactTestRenderer;
async function network(online: boolean) {
  await act(async () => {
    mockOnline = online;
    tree.update(<Screen />);
  });
}
beforeEach(() => {
  storage.clearAll();
  jest.clearAllMocks();
  mockAdd.mockReset();
  mockSetCompleted.mockReset();
  mockDirectToggle.mockReset();
  mockUpdate.mockReset();
  mockRemove.mockReset();
  mockSyncStatus = "idle";
  mockStartSyncing.mockImplementation(() => { mockSyncStatus = "syncing"; });
  mockFinishSyncing.mockImplementation(({ failed }) => {
    mockSyncStatus = failed > 0 ? "error" : "synced";
  });
  mockOnline = true;
  mockServerItems = [item("rice", "Rice"), item("fish", "Fish", true)];
  mockAdd.mockImplementation(async (args) => {
    mockServerItems = [
      ...mockServerItems,
      { ...item(`server_${args.clientId}`, args.name), ...args },
    ];
  });
  mockSetCompleted.mockImplementation(async (args) => {
    mockServerItems = mockServerItems.map((item) =>
      item._id === args.itemId ||
      (args.clientId && args.clientId === item.clientId)
        ? { ...item, isCompleted: args.isCompleted }
        : item,
    );
  });
  mockUpdate.mockImplementation(async (args) => {
    mockServerItems = mockServerItems.map((item) =>
      item._id === args.itemId ? { ...item, ...args } : item,
    );
  });
  mockRemove.mockImplementation(async (args) => {
    mockServerItems = mockServerItems.filter((item) => item._id !== args.itemId);
  });
  act(() => {
    tree = TestRenderer.create(<Screen />);
  });
});
afterEach(() => {
  act(() => tree.unmount());
  jest.useRealTimers();
});

it("recovers locally saved work after reopening while connectivity was misreported as online", async () => {
  mockAdd.mockImplementationOnce(() => new Promise(() => {}));
  await act(async () => current.addItem("Apples"));
  await act(async () => current.toggleComplete(current.items![2]._id));
  const clientId = current.items![2].clientId;
  act(() => tree.unmount());
  mockOnline = false;
  act(() => { tree = TestRenderer.create(<Screen />); });
  expect(current.items?.[2]).toMatchObject({ name: "Apples", isCompleted: true, clientId });
  expect(current.queueLength).toBe(2);
  await network(true);
  expect(current.items).toHaveLength(3);
  expect(current.items?.[2]).toMatchObject({ clientId, isCompleted: true, isPendingSync: false });
  expect(current.queueLength).toBe(0);
});

it("keeps quick online saves quiet, but announces a stalled delivery", async () => {
  jest.useFakeTimers();
  await act(async () => current.toggleComplete("rice" as Id<"items">));
  expect(current.queueLength).toBe(0);
  expect(mockStartSyncing).not.toHaveBeenCalled();
  expect(mockFinishSyncing).not.toHaveBeenCalled();

  let resume!: () => void;
  const addOnServer = mockAdd.getMockImplementation()!;
  mockAdd.mockImplementationOnce(async (args) => {
    await new Promise<void>((resolve) => { resume = resolve; });
    return addOnServer(args);
  });
  await act(async () => current.addItem("Milk"));
  act(() => { jest.advanceTimersByTime(1000); });
  expect(mockStartSyncing).toHaveBeenCalledWith(1);
  await act(async () => resume());
  expect(mockFinishSyncing).toHaveBeenCalledWith({ success: 1, failed: 0 });
});

it("keeps edits and removal responsive behind a stalled save", async () => {
  let resume!: () => void;
  const updateOnServer = mockUpdate.getMockImplementation()!;
  mockUpdate.mockImplementationOnce(async (args) => {
    await new Promise<void>((resolve) => { resume = resolve; });
    return updateOnServer(args);
  });
  await act(async () => current.updateItem("rice" as Id<"items">, { name: "Brown rice" }));
  expect(current.items?.[0].name).toBe("Brown rice");
  await act(async () => current.removeItem("fish" as Id<"items">));
  expect(current.items?.map((item) => item.name)).toEqual(["Brown rice"]);
  await act(async () => resume());
  expect(current.items?.map((item) => item.name)).toEqual(["Brown rice"]);
  expect(current.queueLength).toBe(0);
});

it("shows and persists additions while the phone reports online but the server cannot respond", async () => {
  let resume!: () => void;
  const addOnServer = mockAdd.getMockImplementation()!;
  mockAdd.mockImplementationOnce(async (args) => {
    await new Promise<void>((resolve) => { resume = resolve; });
    return addOnServer(args);
  });
  let inputReleased = false;
  await act(async () => {
    void current.addItem("Milk").then(() => { inputReleased = true; });
  });
  expect(inputReleased).toBe(true);
  expect(current.items?.map((item) => item.name)).toEqual(["Rice", "Fish", "Milk"]);
  expect(current.items?.[2].isPendingSync).toBe(true);
  expect(current.queueLength).toBe(1);

  // A second tap must work while the first request is still waiting for Wi-Fi.
  await act(async () => current.toggleComplete(current.items![2]._id));
  expect(current.items?.[2].isCompleted).toBe(true);
  await act(async () => current.toggleComplete("fish" as Id<"items">));
  expect(current.items?.[1].isCompleted).toBe(false);
  await act(async () => resume());
  expect(mockAdd).toHaveBeenCalledTimes(1);
  expect(current.items).toHaveLength(3);
  expect(current.items?.map((item) => item.isCompleted)).toEqual([false, false, true]);
  expect(current.queueLength).toBe(0);
});

it("shows check and uncheck immediately with an empty queue and an unresponsive online connection", async () => {
  let resume!: () => void;
  const setOnServer = mockSetCompleted.getMockImplementation()!;
  mockDirectToggle.mockImplementationOnce(() => new Promise(() => {}));
  mockSetCompleted.mockImplementationOnce(async (args) => {
    await new Promise<void>((resolve) => { resume = resolve; });
    return setOnServer(args);
  });
  await act(async () => { void current.toggleComplete("rice" as Id<"items">); });
  expect(current.items?.[0].isCompleted).toBe(true);
  await act(async () => current.toggleComplete("rice" as Id<"items">));
  expect(current.items?.[0].isCompleted).toBe(false);
  await act(async () => resume());
  expect(mockDirectToggle).not.toHaveBeenCalled();
  expect(mockSetCompleted.mock.calls.map(([args]) => args.isCompleted)).toEqual([true, false]);
  expect(current.queueLength).toBe(0);
  expect(current.items?.[0].isCompleted).toBe(false);
});

it("shows offline additions immediately and preserves the last check/uncheck through checkout replay", async () => {
  await network(false);
  await act(async () => current.addItem("Milk", { estimatedPricePence: 125 }));
  expect(current.items?.map((item) => item.name)).toEqual([
    "Rice",
    "Fish",
    "Milk",
  ]);
  expect(current.items?.[2].isPendingSync).toBe(true);
  expect(current.plannedTotalPence).toBe(125);
  await act(async () => {
    await current.toggleComplete("rice" as Id<"items">);
    await current.toggleComplete("fish" as Id<"items">);
  });
  const milkId = current.items![2]._id;
  await act(async () => current.toggleComplete(milkId));
  expect(current.items?.map((item) => item.isCompleted)).toEqual([
    true,
    false,
    true,
  ]);
  await act(async () => {
    await current.completeShop(current.items!);
  });
  expect(current.hasQueuedCompletion).toBe(true);
  await network(true);
  expect(mockComplete).toHaveBeenCalledWith(
    expect.objectContaining({
      listId,
      items: [
        { itemId: "rice", isCompleted: true },
        { itemId: "fish", isCompleted: false },
        { clientId: expect.any(String), isCompleted: true },
      ],
    }),
  );
  expect(mockServerItems.map((item) => item.isCompleted)).toEqual([
    true,
    false,
    true,
  ]);
  expect(current.items?.map((item) => item.isCompleted)).toEqual([
    true,
    false,
    true,
  ]);
  expect(current.items).toHaveLength(3);
  expect(current.queueLength).toBe(0);
  expect(current.items?.every((item) => !item.isPendingSync)).toBe(true);
});

it("keeps local intent over stale reconnect results and queues new edits behind an in-flight replay", async () => {
  await network(false);
  await act(async () => current.toggleComplete("rice" as Id<"items">));
  let resolveReplay!: () => void;
  mockSetCompleted.mockImplementationOnce(async (args) => {
    await new Promise<void>((resolve) => {
      resolveReplay = resolve;
    });
    mockServerItems = mockServerItems.map((item) =>
      item._id === args.itemId
        ? { ...item, isCompleted: args.isCompleted }
        : item,
    );
  });
  await network(true);
  expect(current.items?.[0].isCompleted).toBe(true);
  await act(async () => current.toggleComplete("rice" as Id<"items">));
  expect(current.items?.[0].isCompleted).toBe(false);
  expect(mockDirectToggle).not.toHaveBeenCalled();
  await act(async () => resolveReplay());
  expect(mockSetCompleted.mock.calls.map(([args]) => args.isCompleted)).toEqual(
    [true, false],
  );
  expect(current.items?.[0].isCompleted).toBe(false);
  expect(current.queueLength).toBe(0);
});

it("retains added items and edits when the list is reopened offline", async () => {
  await network(false);
  await act(async () => current.addItem("Apples"));
  await act(async () => current.toggleComplete(current.items![2]._id));
  act(() => tree.unmount());
  act(() => {
    tree = TestRenderer.create(<Screen />);
  });
  expect(current.items?.[2].name).toBe("Apples");
  expect(current.items?.[2].isCompleted).toBe(true);
  expect(current.items?.[2].isPendingSync).toBe(true);
  await network(true);
  expect(current.items).toHaveLength(3);
  expect(current.items?.[2].isCompleted).toBe(true);
});

it("keeps checked state visible after a replay failure and retries it without losing intent", async () => {
  await network(false);
  await act(async () => current.toggleComplete("rice" as Id<"items">));
  mockSetCompleted.mockRejectedValueOnce(
    new Error("Temporary connection failure"),
  );
  await network(true);
  expect(current.hasSyncError).toBe(true);
  expect(current.items?.[0].isCompleted).toBe(true);
  expect(current.queueLength).toBe(1);
  expect(mockSyncStatus).toBe("error");
  await act(async () => {
    await current.retrySync();
  });
  expect(current.queueLength).toBe(0);
  expect(mockSyncStatus).toBe("synced");
  expect(current.items?.[0].isCompleted).toBe(true);
});

it("delays online pending feedback, shows it immediately offline, and clears it when saved", async () => {
  jest.useFakeTimers();
  let resume!: () => void;
  const setOnServer = mockSetCompleted.getMockImplementation()!;
  mockSetCompleted.mockImplementationOnce(async (args) => {
    await new Promise<void>((resolve) => { resume = resolve; });
    return setOnServer(args);
  });
  await act(async () => current.toggleComplete("rice" as Id<"items">));
  expect(current.showSyncStatus).toBe(false);
  expect(current.items?.[0].isCompleted).toBe(true);
  act(() => jest.advanceTimersByTime(999));
  expect(current.showSyncStatus).toBe(false);
  act(() => jest.advanceTimersByTime(1));
  expect(current.showSyncStatus).toBe(true);
  await act(async () => resume());
  expect(current.showSyncStatus).toBe(false);
  await network(false);
  await act(async () => current.toggleComplete("rice" as Id<"items">));
  expect(current.showSyncStatus).toBe(true);
});

it("retires acknowledged edits while the next request stalls, without masking partner changes or newer local intent", async () => {
  await network(false);
  await act(async () => current.toggleComplete("rice" as Id<"items">));
  await act(async () => current.toggleComplete("fish" as Id<"items">));
  const setOnServer = mockSetCompleted.getMockImplementation()!;
  let resume!: () => void;
  mockSetCompleted.mockImplementationOnce(setOnServer).mockImplementationOnce(async (args) => {
    await new Promise<void>((resolve) => { resume = resolve; });
    return setOnServer(args);
  });
  await network(true);
  expect(current.queueLength).toBe(1);
  expect(current.items?.[0].isPendingSync).toBe(false);
  expect(current.items?.[1].isPendingSync).toBe(true);
  // Partner unchecks the already-acknowledged item while our second request waits.
  mockServerItems = mockServerItems.map((entry) => ({ ...entry, isCompleted: false }));
  await network(true);
  expect(current.items?.[0].isCompleted).toBe(false);
  await act(async () => current.toggleComplete("rice" as Id<"items">));
  expect(current.items?.[0].isCompleted).toBe(true);
  await act(async () => resume());
  expect(current.queueLength).toBe(0);
  expect(current.items?.map((entry) => entry.isCompleted)).toEqual([true, false]);
});

it("never announces all synced between batches when more edits arrived during replay", async () => {
  jest.useFakeTimers();
  let resumeAdd!: () => void;
  let resumeCheck!: () => void;
  const addOnServer = mockAdd.getMockImplementation()!;
  const setOnServer = mockSetCompleted.getMockImplementation()!;
  mockAdd.mockImplementationOnce(async (args) => {
    await new Promise<void>((resolve) => { resumeAdd = resolve; });
    return addOnServer(args);
  });
  mockSetCompleted.mockImplementationOnce(async (args) => {
    await new Promise<void>((resolve) => { resumeCheck = resolve; });
    return setOnServer(args);
  });
  await act(async () => current.addItem("Milk"));
  act(() => jest.advanceTimersByTime(1000));
  await act(async () => current.toggleComplete("rice" as Id<"items">));
  await act(async () => resumeAdd());
  expect(current.queueLength).toBe(1);
  expect(mockFinishSyncing).not.toHaveBeenCalled();
  await act(async () => resumeCheck());
  expect(current.queueLength).toBe(0);
  expect(mockFinishSyncing).toHaveBeenCalledTimes(1);
});

it("retries a failed request automatically at a bounded interval, preserving the last intended value", async () => {
  jest.useFakeTimers();
  mockSetCompleted.mockRejectedValueOnce(new Error("Temporary failure"));
  await act(async () => current.toggleComplete("rice" as Id<"items">));
  expect(current.hasSyncError).toBe(true);
  expect(current.items?.[0].isCompleted).toBe(true);
  await act(async () => jest.advanceTimersByTime(14999));
  expect(mockSetCompleted).toHaveBeenCalledTimes(1);
  await act(async () => jest.advanceTimersByTime(1));
  expect(mockSetCompleted).toHaveBeenCalledTimes(2);
  expect(current.queueLength).toBe(0);
  expect(current.items?.[0].isCompleted).toBe(true);
});

describe("prices and the household's currency", () => {
  const NEW_YORK = buildHouseholdMarketValue({
    marketCountryCode: "US",
    currencyCode: "USD",
    locale: "en-US",
    planningTimeZone: "America/New_York",
  });
  const LOS_ANGELES = buildHouseholdMarketValue({
    marketCountryCode: "US",
    currencyCode: "USD",
    locale: "en-US",
    planningTimeZone: "America/Los_Angeles",
  });
  let market: HouseholdMarketValue | null = null;
  let shownPrice!: (minorUnits: number | undefined) => string | null;

  function MarketConsumer() {
    current = useShoppingList(listId, householdId);
    const householdMarket = useHouseholdMarket();
    shownPrice = (minorUnits) =>
      minorUnits === undefined ? null : formatMoney(minorUnits, householdMarket);
    return null;
  }
  function MarketScreen() {
    const queue = (
      <OfflineQueueProvider scope={scope}>
        <MarketConsumer />
      </OfflineQueueProvider>
    );
    return market ? (
      <HouseholdMarketContext.Provider value={market}>
        {queue}
      </HouseholdMarketContext.Provider>
    ) : (
      queue
    );
  }
  async function show(online: boolean) {
    await act(async () => {
      mockOnline = online;
      tree.update(<MarketScreen />);
    });
  }
  const milk = () => current.items!.find((entry) => entry.name === "Milk")!;
  /** The server saves the next item it is sent, but not its price. */
  function serverDropsNextPrice() {
    mockAdd.mockImplementationOnce(async (args) => {
      const { estimatedPricePence: _dropped, ...saved } = args;
      mockServerItems = [
        ...mockServerItems,
        { ...item(`server_${args.clientId}`, args.name), ...saved },
      ];
      return { itemId: `server_${args.clientId}`, priceDropped: true };
    });
  }

  beforeEach(() => {
    market = null;
  });

  it("sends dollars with a price added or changed in a U.S. household", async () => {
    market = NEW_YORK;
    await show(false);

    await act(async () => current.addItem("Milk", { estimatedPricePence: 349 }));
    await act(async () =>
      current.updateItem("rice" as Id<"items">, { estimatedPricePence: 199 }),
    );
    await act(async () =>
      current.updateItem("fish" as Id<"items">, { estimatedPricePence: null }),
    );
    await act(async () => current.addItem("Tea"));

    expect(current.queue.map((operation) => operation.args)).toEqual([
      expect.objectContaining({
        name: "Milk",
        estimatedPricePence: 349,
        expectedCurrencyCode: "USD",
      }),
      expect.objectContaining({
        itemId: "rice",
        estimatedPricePence: 199,
        expectedCurrencyCode: "USD",
      }),
      expect.not.objectContaining({ expectedCurrencyCode: expect.anything() }),
      expect.not.objectContaining({ expectedCurrencyCode: expect.anything() }),
    ]);
  });

  it("queues a UK price exactly as older builds did", async () => {
    await show(false);

    await act(async () => current.addItem("Milk", { estimatedPricePence: 125 }));
    await act(async () =>
      current.updateItem("rice" as Id<"items">, { estimatedPricePence: 199 }),
    );

    expect(current.queue.map((operation) => operation.args)).toEqual([
      {
        listId,
        clientId: expect.any(String),
        name: "Milk",
        estimatedPricePence: 125,
      },
      { listId, itemId: "rice", estimatedPricePence: 199 },
    ]);
  });

  it("shows a price added offline in a U.S. household in dollars while pending and after replay", async () => {
    market = NEW_YORK;
    await show(false);

    await act(async () => current.addItem("Milk", { estimatedPricePence: 349 }));
    expect(current.isPendingSync(milk()._id)).toBe(true);
    expect(shownPrice(milk().estimatedPricePence)).toBe("$3.49");

    await show(true);
    expect(mockAdd).toHaveBeenCalledWith(
      expect.objectContaining({
        name: "Milk",
        estimatedPricePence: 349,
        expectedCurrencyCode: "USD",
      }),
    );
    expect(current.queueLength).toBe(0);
    expect(shownPrice(milk().estimatedPricePence)).toBe("$3.49");
    expect(current.priceNotice).toBeNull();
  });

  it("replays a price queued by an older build as it was stored", async () => {
    setItem(getOfflineQueueStorageKey(scope), [
      {
        id: "operation_legacy",
        scope,
        queuedAt: 1,
        retryCount: 0,
        type: "items.add",
        args: {
          listId,
          clientId: "client_legacy",
          name: "Bread",
          estimatedPricePence: 120,
        },
      },
    ]);

    await show(true);

    expect(mockAdd).toHaveBeenCalledWith({
      listId,
      clientId: "client_legacy",
      name: "Bread",
      estimatedPricePence: 120,
    });
    expect(current.queueLength).toBe(0);
  });

  it("saves an item without a price typed in another currency, names it, and carries on", async () => {
    serverDropsNextPrice();
    await show(false);
    await act(async () => current.addItem("Milk", { estimatedPricePence: 349 }));
    await act(async () => current.addItem("Tea"));

    await show(true);

    expect(mockAdd).toHaveBeenCalledTimes(2);
    expect(current.queueLength).toBe(0);
    expect(milk().estimatedPricePence).toBeUndefined();
    expect(current.priceNotice).toBe(
      "Milk was saved without its price, which was entered in a different currency. Add the price again.",
    );
    expect(current.hasSyncError).toBe(false);
    expect(mockFinishSyncing).not.toHaveBeenCalled();
  });

  it("names every item saved without its price", async () => {
    serverDropsNextPrice();
    serverDropsNextPrice();
    await show(false);
    await act(async () => current.addItem("Milk", { estimatedPricePence: 349 }));
    await act(async () => current.addItem("Eggs", { estimatedPricePence: 299 }));

    await show(true);

    expect(current.priceNotice).toBe(
      "Some prices were entered in a different currency, so these items were saved without them: Milk, Eggs. Add the prices again.",
    );
  });

  it("clears the notice once that item is edited", async () => {
    serverDropsNextPrice();
    await show(false);
    await act(async () => current.addItem("Milk", { estimatedPricePence: 349 }));
    await show(true);
    expect(current.priceNotices).toHaveLength(1);

    await act(async () => current.updateItem(milk()._id, { notes: "Semi-skimmed" }));

    expect(current.priceNotices).toEqual([]);
    expect(current.priceNotice).toBeNull();
  });

  it("clears the notice once that item is removed", async () => {
    serverDropsNextPrice();
    await show(false);
    await act(async () => current.addItem("Milk", { estimatedPricePence: 349 }));
    await show(true);
    expect(current.priceNotices).toHaveLength(1);

    await act(async () => current.removeItem(milk()._id));

    expect(current.priceNotices).toEqual([]);
  });

  it("stops showing the notice once the item has a price again", async () => {
    serverDropsNextPrice();
    await show(false);
    await act(async () => current.addItem("Milk", { estimatedPricePence: 349 }));
    await show(true);
    expect(current.priceNotice).toEqual(expect.any(String));

    // A partner adds the price on their phone.
    mockServerItems = mockServerItems.map((entry) =>
      entry.name === "Milk" ? { ...entry, estimatedPricePence: 299 } : entry,
    );
    await show(true);

    expect(current.priceNotice).toBeNull();
  });

  it("keeps queued work when the household's zone changes", async () => {
    market = NEW_YORK;
    await show(false);
    await act(async () => current.addItem("Milk", { estimatedPricePence: 349 }));

    market = LOS_ANGELES;
    await show(false);
    expect(current.queueLength).toBe(1);

    await show(true);
    expect(mockAdd).toHaveBeenCalledWith(
      expect.objectContaining({ name: "Milk", expectedCurrencyCode: "USD" }),
    );
    expect(current.queueLength).toBe(0);
  });
});
