import { ConvexError } from "convex/values";
import React from "react";
import TestRenderer, { act, type ReactTestRenderer } from "react-test-renderer";

import ReceiptConfirmScreen from "@/app/receipt-confirm";
import { CURRENCY_MISMATCH_MESSAGE } from "@/lib/currencyRefusal";
import {
  buildHouseholdMarketValue,
  HouseholdMarketContext,
  type HouseholdMarketValue,
} from "@/lib/useHouseholdMarket";

const UNITED_STATES = buildHouseholdMarketValue({
  marketCountryCode: "US",
  currencyCode: "USD",
  locale: "en-US",
  planningTimeZone: "America/New_York",
});

const mockProcessReceipt = jest.fn();
const mockCreateSession = jest.fn();
const mockGenerateUploadUrl = jest.fn(async () => ({
  uploadUrl: "https://upload.test/receipt",
  receiptUploadId: "receipt_1",
}));
const mockCompleteUpload = jest.fn(async () => undefined);
const mockDeleteReceipt = jest.fn(async () => undefined);

jest.mock("@/convex/_generated/api", () => ({
  api: {
    households: { getCurrentHousehold: "currentHousehold" },
    items: { getByList: "itemsByList" },
    sessions: { create: "createSession" },
    storage: {
      completeUpload: "completeUpload",
      deleteFile: "deleteReceipt",
      generateUploadUrl: "generateUploadUrl",
    },
    vision: { processReceipt: "processReceipt" },
  },
}));

jest.mock("convex/react", () => ({
  useAction: () => mockProcessReceipt,
  useMutation: (mutation: string) => {
    if (mutation === "createSession") return mockCreateSession;
    if (mutation === "generateUploadUrl") return mockGenerateUploadUrl;
    if (mutation === "completeUpload") return mockCompleteUpload;
    if (mutation === "deleteReceipt") return mockDeleteReceipt;
    return jest.fn();
  },
  useQuery: (query: string) => {
    if (query === "currentHousehold") return { _id: "household_1", members: [] };
    if (query === "itemsByList") return [{ _id: "item_1" }];
    return undefined;
  },
}));

jest.mock("@/lib/AnalyticsContext", () => ({
  useAnalytics: () => ({ track: jest.fn() }),
}));

jest.mock("expo-router", () => ({
  router: { back: jest.fn(), replace: jest.fn() },
  useLocalSearchParams: () => ({
    photoUri: "file:///receipt.jpg",
    listId: "list_1",
  }),
}));

jest.mock("expo-haptics", () => ({
  NotificationFeedbackType: {
    Error: "error",
    Success: "success",
    Warning: "warning",
  },
  notificationAsync: jest.fn(),
}));

jest.mock("@/components/ui", () => {
  const { Pressable, Text, View } =
    jest.requireActual<typeof import("react-native")>("react-native");
  return {
    Button: ({
      children,
      onPress,
    }: React.PropsWithChildren<{ onPress?: () => void }>) => (
      <Pressable onPress={onPress}>
        <Text>{children}</Text>
      </Pressable>
    ),
    PageHeader: ({ title }: { title: string }) => (
      <View>
        <Text testID="page-title">{title}</Text>
      </View>
    ),
    usePageHeaderHeight: () => 103,
    useToast: () => ({ showToast: jest.fn() }),
  };
});

jest.mock("@/components/receipt-confirm/ManualEntry", () => {
  const { Pressable, Text, TextInput, View } =
    jest.requireActual<typeof import("react-native")>("react-native");
  return {
    ManualEntry: ({
      handleManualSubmit,
      manualAmount,
      notice,
      setManualAmount,
    }: {
      handleManualSubmit: () => void;
      manualAmount: string;
      notice?: string;
      setManualAmount: (value: string) => void;
    }) => (
      <View testID="manual-entry">
        {notice ? <Text testID="entry-notice">{notice}</Text> : null}
        <TextInput
          accessibilityLabel="Manual amount"
          value={manualAmount}
          onChangeText={setManualAmount}
        />
        <Pressable accessibilityLabel="Continue" onPress={handleManualSubmit} />
      </View>
    ),
  };
});

jest.mock("@/components/receipt-confirm/ScanSuccess", () => {
  const { Pressable, Text, View } =
    jest.requireActual<typeof import("react-native")>("react-native");
  return {
    ScanSuccess: ({
      check,
      extractedTotal,
      handleConfirm,
      handleNotQuite,
      totalSource,
    }: {
      check?: string;
      extractedTotal: number | null;
      handleConfirm: () => void | Promise<void>;
      handleNotQuite: () => void;
      totalSource?: string;
    }) => (
      <View testID="scan-success">
        <Text testID="scan-total">{String(extractedTotal)}</Text>
        <Text testID="scan-check">{check ?? "none"}</Text>
        <Text testID="scan-source">{totalSource ?? "none"}</Text>
        <Pressable accessibilityLabel="Save trip" onPress={handleConfirm} />
        <Pressable accessibilityLabel="Edit total" onPress={handleNotQuite} />
      </View>
    ),
  };
});

jest.mock("@/components/receipt-confirm/OcrError", () => {
  const { View } =
    jest.requireActual<typeof import("react-native")>("react-native");
  return { OcrError: () => <View testID="ocr-error" /> };
});
jest.mock("@/components/receipt-confirm/ProcessingReceipt", () => {
  const { View } =
    jest.requireActual<typeof import("react-native")>("react-native");
  return { ProcessingReceipt: () => <View /> };
});
jest.mock("@/components/receipt-confirm/SavingSession", () => {
  const { View } =
    jest.requireActual<typeof import("react-native")>("react-native");
  return { SavingSession: () => <View /> };
});
jest.mock("@/components/receipt-confirm/ScanningOverlay", () => {
  const { View } =
    jest.requireActual<typeof import("react-native")>("react-native");
  return { ScanningOverlay: () => <View /> };
});
jest.mock("@/components/receipt-confirm/UploadError", () => {
  const { View } =
    jest.requireActual<typeof import("react-native")>("react-native");
  return { UploadError: () => <View /> };
});
jest.mock("@/components/receipt-confirm/UploadingReceipt", () => {
  const { View } =
    jest.requireActual<typeof import("react-native")>("react-native");
  return { UploadingReceipt: () => <View /> };
});

const originalFetch = global.fetch;
let renderer: ReactTestRenderer | undefined;

beforeEach(() => {
  jest.useFakeTimers();
  mockProcessReceipt.mockReset();
  mockCreateSession.mockReset().mockResolvedValue({ sessionId: "session_1" });
  global.fetch = jest.fn(async (url: string) =>
    url === "file:///receipt.jpg"
      ? { blob: async () => ({ type: "image/jpeg" }) }
      : { ok: true, json: async () => ({ storageId: "storage_1" }) },
  ) as unknown as typeof fetch;
});

afterEach(() => {
  act(() => renderer?.unmount());
  renderer = undefined;
  global.fetch = originalFetch;
  jest.clearAllTimers();
  jest.useRealTimers();
});

async function settle() {
  await act(async () => {
    for (let step = 0; step < 20; step += 1) await Promise.resolve();
  });
}

/** Without a market the screen keeps the legacy GB household's. */
async function scanReceipt(market?: HouseholdMarketValue) {
  act(() => {
    renderer = TestRenderer.create(
      market ? (
        <HouseholdMarketContext.Provider value={market}>
          <ReceiptConfirmScreen />
        </HouseholdMarketContext.Provider>
      ) : (
        <ReceiptConfirmScreen />
      ),
    );
  });
  await settle();
  return renderer!;
}

const shown = (tree: ReactTestRenderer, testID: string) =>
  tree.root.findAllByProps({ testID }).length > 0;
const textOf = (tree: ReactTestRenderer, testID: string) =>
  tree.root.findByProps({ testID }).props.children as string;
const handlerOf = (tree: ReactTestRenderer, accessibilityLabel: string, name: string) =>
  tree.root.findByProps({ accessibilityLabel }).props[name] as (
    ...args: unknown[]
  ) => unknown;

describe("a receipt from a country without receipt reading", () => {
  it("opens total entry with a note and keeps the photo with the trip", async () => {
    mockProcessReceipt.mockResolvedValue({
      success: false,
      extractedTotal: null,
      unsupportedMarket: true,
      currencyCode: "CAD",
      error: "Receipt reading isn't available in your country yet.",
    });

    const tree = await scanReceipt();

    expect(shown(tree, "ocr-error")).toBe(false);
    expect(textOf(tree, "page-title")).toBe("Enter total");
    expect(textOf(tree, "entry-notice")).toBe(
      "Receipt reading isn't available in your country yet.",
    );

    act(() => {
      handlerOf(tree, "Manual amount", "onChangeText")("12.34");
    });
    act(() => {
      handlerOf(tree, "Continue", "onPress")();
    });
    expect(textOf(tree, "scan-total")).toBe("1234");
    expect(textOf(tree, "scan-check")).toBe("normal");

    await act(async () => {
      await handlerOf(tree, "Save trip", "onPress")();
    });
    expect(mockCreateSession).toHaveBeenCalledWith(
      expect.objectContaining({ totalAmount: 1234, receiptUploadId: "receipt_1" }),
    );
  });
});

describe("a read receipt total", () => {
  it("passes on how the total was found", async () => {
    mockProcessReceipt.mockResolvedValue({
      success: true,
      extractedTotal: 4849,
      currencyCode: "USD",
      check: "careful",
    });

    const tree = await scanReceipt(UNITED_STATES);

    expect(textOf(tree, "scan-total")).toBe("4849");
    expect(textOf(tree, "scan-check")).toBe("careful");
  });

  it("shows a total read in the household's currency", async () => {
    mockProcessReceipt.mockResolvedValue({
      success: true,
      extractedTotal: 4567,
      currencyCode: "GBP",
      check: "normal",
    });

    const tree = await scanReceipt();

    expect(textOf(tree, "scan-total")).toBe("4567");
  });

  it("asks for the total instead of showing one read in another currency", async () => {
    mockProcessReceipt.mockResolvedValue({
      success: true,
      extractedTotal: 4849,
      currencyCode: "GBP",
      check: "normal",
    });

    const tree = await scanReceipt(UNITED_STATES);

    expect(shown(tree, "scan-success")).toBe(false);
    expect(shown(tree, "ocr-error")).toBe(true);
  });

  it("treats a total from an older server as normal", async () => {
    mockProcessReceipt.mockResolvedValue({ success: true, extractedTotal: 4567 });

    const tree = await scanReceipt();

    expect(textOf(tree, "scan-check")).toBe("normal");
  });
});

describe("where the confirmed total came from", () => {
  const readTotal = {
    success: true,
    extractedTotal: 4567,
    currencyCode: "GBP",
    check: "normal",
  };

  it("says a total read from the receipt was read", async () => {
    mockProcessReceipt.mockResolvedValue(readTotal);

    const tree = await scanReceipt();

    expect(textOf(tree, "scan-source")).toBe("receipt");
  });

  it("says a total typed over the read one was typed", async () => {
    mockProcessReceipt.mockResolvedValue(readTotal);
    const tree = await scanReceipt();

    act(() => {
      handlerOf(tree, "Edit total", "onPress")();
    });
    act(() => {
      handlerOf(tree, "Manual amount", "onChangeText")("45.60");
    });
    act(() => {
      handlerOf(tree, "Continue", "onPress")();
    });

    expect(textOf(tree, "scan-total")).toBe("4560");
    expect(textOf(tree, "scan-source")).toBe("manual");
  });
});

describe("saving a trip's total", () => {
  const readTotal = {
    success: true,
    extractedTotal: 4849,
    currencyCode: "USD",
    check: "normal",
  };

  it("names dollars with a U.S. household's total", async () => {
    mockProcessReceipt.mockResolvedValue(readTotal);
    const tree = await scanReceipt(UNITED_STATES);

    await act(async () => {
      await handlerOf(tree, "Save trip", "onPress")();
    });

    expect(mockCreateSession).toHaveBeenCalledWith(
      expect.objectContaining({ totalAmount: 4849, expectedCurrencyCode: "USD" }),
    );
  });

  it("sends a UK household's total exactly as before", async () => {
    mockProcessReceipt.mockResolvedValue({ ...readTotal, currencyCode: "GBP" });
    const tree = await scanReceipt();

    await act(async () => {
      await handlerOf(tree, "Save trip", "onPress")();
    });

    expect(mockCreateSession).toHaveBeenCalledWith(
      expect.objectContaining({ totalAmount: 4849 }),
    );
    expect(mockCreateSession.mock.calls[0][0]).not.toHaveProperty(
      "expectedCurrencyCode",
    );
  });

  it("shows the server's reason when it refuses a total in another currency", async () => {
    jest.spyOn(console, "error").mockImplementation(() => undefined);
    mockProcessReceipt.mockResolvedValue(readTotal);
    mockCreateSession.mockRejectedValue(new ConvexError(CURRENCY_MISMATCH_MESSAGE));
    const tree = await scanReceipt(UNITED_STATES);

    await act(async () => {
      await handlerOf(tree, "Save trip", "onPress")();
    });

    expect(
      tree.root.findAllByProps({ errorMessage: CURRENCY_MISMATCH_MESSAGE }),
    ).not.toHaveLength(0);
    expect(shown(tree, "scan-success")).toBe(true);
  });
});
