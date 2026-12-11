import { ConvexError } from "convex/values";
import fs from "node:fs";
import path from "node:path";
import React, { createRef } from "react";
import { Text, TextInput } from "react-native";
import TestRenderer, {
  act,
  type ReactTestInstance,
  type ReactTestRenderer,
} from "react-test-renderer";
import type { Id } from "@/convex/_generated/dataModel";
import { CreateListSheet } from "@/components/lists/CreateListSheet";
import { EditItemSheet } from "@/components/lists/EditItemSheet";
import { ManualEntry } from "@/components/receipt-confirm/ManualEntry";
import { AmountInput } from "@/components/ui/AmountInput";
import { CURRENCY_MISMATCH_MESSAGE } from "@/lib/currencyRefusal";
import { parseMoneyInput } from "@/lib/formatters";
import {
  buildHouseholdMarketValue,
  HouseholdMarketContext,
  type HouseholdMarketValue,
} from "@/lib/useHouseholdMarket";

const mockCreateList = jest.fn();
const mockUpdateItem = jest.fn();

jest.mock("@/convex/_generated/api", () => ({
  api: {
    households: { getCurrentHousehold: "getCurrentHousehold" },
    items: { update: "updateItem", remove: "removeItem" },
    lists: { create: "createList" },
    notifications: { recalculateForHousehold: "recalculate" },
  },
}));

jest.mock("convex/react", () => ({
  useQuery: () => ({ _id: "household_1" }),
  useMutation: (mutation: string) => {
    if (mutation === "createList") return mockCreateList;
    if (mutation === "updateItem") return mockUpdateItem;
    return async () => undefined;
  },
}));

jest.mock("@/components/ui", () => {
  const React = jest.requireActual("react");
  const { Pressable, Text, TextInput, View } = jest.requireActual("react-native");
  // The real field, so these tests cover its formatting and the screen's parsing together.
  const { AmountInput } = jest.requireActual("@/components/ui/AmountInput");
  return {
    AmountInput,
    Button: ({
      accessibilityLabel,
      children,
      disabled,
      onPress,
    }: {
      accessibilityLabel?: string;
      children?: React.ReactNode;
      disabled?: boolean;
      onPress?: () => void;
    }) => (
      <Pressable accessibilityLabel={accessibilityLabel} disabled={disabled} onPress={onPress}>
        {typeof children === "string" ? <Text>{children}</Text> : children}
      </Pressable>
    ),
    GlassBottomSheet: React.forwardRef(function MockGlassBottomSheet(
      { children }: { children: React.ReactNode },
      ref: React.Ref<unknown>,
    ) {
      React.useImperativeHandle(ref, () => ({ present: jest.fn(), dismiss: jest.fn() }));
      return <View>{children}</View>;
    }),
    GlassBottomSheetScrollView: ({ children }: { children: React.ReactNode }) => (
      <View>{children}</View>
    ),
    GlassBottomSheetView: ({ children }: { children: React.ReactNode }) => <View>{children}</View>,
    GlassSheetHeader: () => <View />,
    Input: ({ label, ...props }: { label: string }) => (
      <TextInput accessibilityLabel={label} {...props} />
    ),
    useToast: () => ({ showToast: jest.fn() }),
  };
});

jest.mock("lucide-react-native", () => {
  const { View } = jest.requireActual("react-native");
  return new Proxy(
    {},
    { get: (_target, name) => (name === "__esModule" ? true : () => <View />) },
  );
});

jest.mock("react-native-reanimated", () => {
  const { View } = jest.requireActual("react-native");
  return {
    __esModule: true,
    default: { View, createAnimatedComponent: (Component: React.ComponentType) => Component },
    Easing: { bezier: () => (value: number) => value },
    interpolate: (_value: number, _input: number[], output: number[]) => output[0],
    interpolateColor: (_value: number, _input: number[], output: string[]) => output[0],
    useAnimatedStyle: (factory: () => object) => factory(),
    useReducedMotion: () => true,
    useSharedValue: (initial: unknown) => ({
      value: initial,
      get() {
        return this.value;
      },
      set(next: unknown) {
        this.value = next;
      },
    }),
    withSpring: (value: unknown) => value,
    withTiming: (value: unknown) => value,
  };
});

jest.mock("expo-haptics", () => ({
  impactAsync: jest.fn(),
  notificationAsync: jest.fn(),
  ImpactFeedbackStyle: { Light: "light", Medium: "medium" },
  NotificationFeedbackType: { Error: "error", Success: "success" },
}));

jest.mock("expo-router", () => ({
  useRouter: () => ({ push: jest.fn(), navigate: jest.fn() }),
}));

jest.mock("@/lib/AnalyticsContext", () => ({
  useAnalytics: () => ({ track: jest.fn() }),
}));

jest.mock("@/lib/useNetworkStatus", () => ({
  useIsOnline: () => true,
}));

jest.mock("@/components/lists/CategoryChip", () => ({
  CATEGORIES: [],
  CategoryChip: () => null,
}));

jest.mock("@/components/receipt-confirm/receiptStateMotion", () => ({
  RECEIPT_STATE_ENTER: undefined,
}));

const GB_HOUSEHOLD = {
  marketCountryCode: "GB",
  currencyCode: "GBP",
  locale: "en-GB",
  planningTimeZone: "Europe/London",
};

/** A UK household on an iPhone whose region writes 12,50. */
const GB_ON_COMMA_IPHONE = buildHouseholdMarketValue(GB_HOUSEHOLD, { decimalSeparator: "," });

const US_HOUSEHOLD = buildHouseholdMarketValue(
  {
    marketCountryCode: "US",
    currencyCode: "USD",
    locale: "en-US",
    planningTimeZone: "America/New_York",
  },
  { decimalSeparator: "." },
);

let renderer: ReactTestRenderer | undefined;

afterEach(() => {
  act(() => renderer?.unmount());
  renderer = undefined;
});

function render(element: React.ReactElement, market?: HouseholdMarketValue) {
  act(() => {
    renderer = TestRenderer.create(
      market ? (
        <HouseholdMarketContext.Provider value={market}>{element}</HouseholdMarketContext.Provider>
      ) : (
        element
      ),
    );
  });
  return renderer!;
}

/** Rendered instances of one component (this repo's renderer types omit `type`). */
function instancesOf(tree: ReactTestRenderer, component: unknown): ReactTestInstance[] {
  return tree.root
    .findAllByProps({})
    .filter((node: ReactTestInstance) => (node as { type?: unknown }).type === component);
}

function field(tree: ReactTestRenderer, label: string): ReactTestInstance {
  const match = instancesOf(tree, TextInput).find(
    (node) => node.props.accessibilityLabel === label,
  );
  if (!match) throw new Error(`No field labelled ${label}`);
  return match;
}

function type(tree: ReactTestRenderer, label: string, text: string) {
  act(() => (field(tree, label).props.onChangeText as (value: string) => void)(text));
}

async function press(tree: ReactTestRenderer, label: string) {
  const control = tree.root
    .findAllByProps({ accessibilityLabel: label })
    .find((node: ReactTestInstance) => typeof node.props.onPress === "function");
  if (!control) throw new Error(`No control labelled ${label}`);
  await act(async () => {
    await (control.props.onPress as () => unknown)();
  });
}

function shownSymbols(tree: ReactTestRenderer): unknown[] {
  return instancesOf(tree, Text)
    .map((node) => node.props.children)
    .filter((children) => children === "£" || children === "$" || children === "€");
}

describe("the amount field", () => {
  it("shows the household's currency symbol unless a screen sets one", () => {
    const amount = (props: Partial<React.ComponentProps<typeof AmountInput>> = {}) => (
      <AmountInput label="Amount" value="" onChangeText={jest.fn()} {...props} />
    );
    expect(shownSymbols(render(amount(), US_HOUSEHOLD))).toEqual(["$"]);
    act(() => renderer?.unmount());
    expect(shownSymbols(render(amount({ currencySymbol: "€" }), US_HOUSEHOLD))).toEqual(["€"]);
    act(() => renderer?.unmount());
    const ireland = buildHouseholdMarketValue({
      marketCountryCode: "IE",
      currencyCode: "EUR",
      locale: "en-IE",
      planningTimeZone: "Europe/Dublin",
    });
    expect(shownSymbols(render(amount(), ireland))).toEqual(["€"]);
    act(() => renderer?.unmount());
    expect(shownSymbols(render(amount()))).toEqual(["£"]);
  });

  it("keeps a comma decimal on an iPhone that writes 12,50", () => {
    const onChangeText = jest.fn();
    const tree = render(
      <AmountInput label="Amount" value="1234,5" onChangeText={onChangeText} />,
      GB_ON_COMMA_IPHONE,
    );
    expect(field(tree, "Amount").props.value).toBe("1234,5");
    type(tree, "Amount", "12,50");
    expect(onChangeText).toHaveBeenLastCalledWith("12,50");
    type(tree, "Amount", "1.234,567");
    expect(onChangeText).toHaveBeenLastCalledWith("1234,56");
  });

  it("keeps a typed amount when the iPhone's number format changes", () => {
    const changes: string[] = [];
    function TripBudget({ market }: { market: HouseholdMarketValue }) {
      const [value, setValue] = React.useState("1,234.50");
      return (
        <HouseholdMarketContext.Provider value={market}>
          <AmountInput
            label="Amount"
            value={value}
            onChangeText={(next) => {
              changes.push(next);
              setValue(next);
            }}
          />
        </HouseholdMarketContext.Provider>
      );
    }
    const usOnCommaIphone = buildHouseholdMarketValue(
      {
        marketCountryCode: "US",
        currencyCode: "USD",
        locale: "en-US",
        planningTimeZone: "America/New_York",
      },
      { decimalSeparator: "," },
    );
    const tree = render(<TripBudget market={US_HOUSEHOLD} />);
    expect(field(tree, "Amount").props.value).toBe("1,234.50");

    act(() => tree.update(<TripBudget market={usOnCommaIphone} />));
    expect(field(tree, "Amount").props.value).toBe("1234,50");
    expect(parseMoneyInput(changes[changes.length - 1], usOnCommaIphone)).toBe(123450);

    act(() => tree.update(<TripBudget market={US_HOUSEHOLD} />));
    expect(field(tree, "Amount").props.value).toBe("1,234.50");
    expect(changes).toEqual(["1234,50", "1,234.50"]);
  });

  it("still groups thousands on an iPhone that writes 12.50", () => {
    const onChangeText = jest.fn();
    const tree = render(
      <AmountInput label="Amount" value="1234.5" onChangeText={onChangeText} />,
      US_HOUSEHOLD,
    );
    expect(field(tree, "Amount").props.value).toBe("1,234.5");
    type(tree, "Amount", "12345.67");
    expect(onChangeText).toHaveBeenLastCalledWith("12,345.67");
  });
});

describe("entering amounts with a comma decimal", () => {
  beforeEach(() => {
    mockCreateList.mockReset().mockResolvedValue({ listId: "list_1" });
    mockUpdateItem.mockReset().mockResolvedValue(undefined);
  });

  it("saves a trip budget of 12,50 as 12.50", async () => {
    jest.useFakeTimers();
    try {
      const tree = render(<CreateListSheet />, GB_ON_COMMA_IPHONE);
      type(tree, "List name", "Weekly shop");
      type(tree, "Trip budget (optional)", "12,50");
      expect(field(tree, "Trip budget (optional)").props.value).toBe("12,50");
      expect(field(tree, "Trip budget (optional)").props.placeholder).toBe("0,00");
      await press(tree, "Create shopping list");
      expect(mockCreateList).toHaveBeenCalledWith(
        expect.objectContaining({ tripBudgetPence: 1250 }),
      );
    } finally {
      act(() => jest.runOnlyPendingTimers());
      jest.useRealTimers();
    }
  });

  it("fills and saves an item's price with a comma decimal", async () => {
    const onUpdate = jest.fn(async () => undefined);
    const tree = render(
      <EditItemSheet
        onClose={jest.fn()}
        item={{ id: "item_1" as Id<"items">, name: "Olive oil", estimatedPricePence: 123456 }}
        onUpdate={onUpdate}
      />,
      GB_ON_COMMA_IPHONE,
    );
    const price = "Estimated price (optional)";
    expect(field(tree, price).props.value).toBe("1234,56");
    expect(field(tree, price).props.placeholder).toBe("e.g. 2,50");
    type(tree, price, "2,5");
    await press(tree, "Save changes");
    expect(onUpdate).toHaveBeenCalledWith(
      "item_1",
      expect.objectContaining({ estimatedPricePence: 250 }),
    );
  });

  it("suggests a shop total in the iPhone's format", () => {
    const entry = (
      <ManualEntry
        inputRef={createRef<TextInput>()}
        manualAmount=""
        handleManualSubmit={jest.fn()}
        setManualAmount={jest.fn()}
        handleSkip={jest.fn()}
      />
    );
    expect(field(render(entry, GB_ON_COMMA_IPHONE), "Enter total amount").props.placeholder).toBe(
      "0,00",
    );
    act(() => renderer?.unmount());
    const unitedStates = render(entry, US_HOUSEHOLD);
    expect(field(unitedStates, "Enter total amount").props.placeholder).toBe("0.00");
    expect(shownSymbols(unitedStates)).toEqual(["$"]);
  });
});

describe("entering amounts without a household market", () => {
  it("keeps today's UK price field", async () => {
    const onUpdate = jest.fn(async () => undefined);
    const tree = render(
      <EditItemSheet
        onClose={jest.fn()}
        item={{ id: "item_1" as Id<"items">, name: "Olive oil", estimatedPricePence: 123456 }}
        onUpdate={onUpdate}
      />,
    );
    const price = "Estimated price (optional)";
    expect(field(tree, price).props.value).toBe("1,234.56");
    expect(field(tree, price).props.placeholder).toBe("e.g. 2.50");
    expect(shownSymbols(tree)).toEqual(["£"]);
    type(tree, price, "2.5");
    await press(tree, "Save changes");
    expect(onUpdate).toHaveBeenCalledWith(
      "item_1",
      expect.objectContaining({ estimatedPricePence: 250 }),
    );
  });
});

/** Production sources under app/ and components/, as repo-relative paths. */
function productionSources(): string[] {
  const walk = (directory: string): string[] =>
    fs.readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
      const entryPath = path.join(directory, entry.name);
      if (entry.isDirectory()) return walk(entryPath);
      return /\.tsx?$/.test(entry.name) && !/\.test\.tsx?$/.test(entry.name) ? [entryPath] : [];
    });
  return [...walk("app"), ...walk("components")];
}

/** The arguments of every call to `name` in `source`, split at top-level commas. */
function callArguments(source: string, name: string): string[][] {
  const calls: string[][] = [];
  const pattern = new RegExp(`\\b${name}\\(`, "g");
  for (const match of source.matchAll(pattern)) {
    const args: string[] = [];
    let depth = 0;
    let current = "";
    for (const char of source.slice(match.index + match[0].length)) {
      if (depth === 0 && char === ")") break;
      if ("([{".includes(char)) depth += 1;
      if (")]}".includes(char)) depth -= 1;
      if (depth === 0 && char === ",") {
        args.push(current.trim());
        current = "";
      } else {
        current += char;
      }
    }
    args.push(current.trim());
    calls.push(args.filter(Boolean));
  }
  return calls;
}

describe("amount entry across the app", () => {
  const sources = productionSources().map((file) => ({
    file,
    source: fs.readFileSync(file, "utf8"),
  }));

  it("no longer reads, fills or labels amounts with the UK-only helpers", () => {
    const ukOnly = [
      "parseCurrencyInputToPence(",
      "formatCurrencyInput(",
      "formatCurrencyFromPence(",
      "formatChartCurrencyFromPence(",
      "/ 100).toFixed(2)",
      '.replace("£"',
    ];
    const found = sources.flatMap(({ file, source }) =>
      ukOnly.filter((pattern) => source.includes(pattern)).map((pattern) => `${file}: ${pattern}`),
    );
    expect(found).toEqual([]);
  });

  it("reads every typed amount with the iPhone's decimal mark", () => {
    const readers = sources
      .filter(({ source }) => callArguments(source, "parseMoneyInput").length > 0)
      .map(({ file }) => file)
      .sort();
    expect(readers).toEqual(
      [
        "app/list/[id].tsx",
        "app/receipt-confirm.tsx",
        "app/settings.tsx",
        "components/lists/CreateListSheet.tsx",
        "components/lists/EditItemSheet.tsx",
        "components/receipt-confirm/ManualEntry.tsx",
      ].map((file) => path.normalize(file)),
    );
  });

  it("passes the household market to every amount reader and filler", () => {
    const missingMarket = sources.flatMap(({ file, source }) =>
      ["parseMoneyInput", "formatMoneyInput", "minorUnitsToInput"].flatMap((name) =>
        callArguments(source, name)
          .filter((args) => args.length < 2)
          .map((args) => `${file}: ${name}(${args.join(", ")})`),
      ),
    );
    expect(missingMarket).toEqual([]);
  });
});

describe("saving amounts in the household's currency", () => {
  beforeEach(() => {
    jest.useFakeTimers();
    mockCreateList.mockReset().mockResolvedValue({ listId: "list_1" });
    mockUpdateItem.mockReset().mockResolvedValue(undefined);
  });

  afterEach(() => {
    act(() => jest.runOnlyPendingTimers());
    jest.useRealTimers();
  });

  async function createShoppingList(market: HouseholdMarketValue | undefined, budget: string) {
    const tree = render(<CreateListSheet />, market);
    type(tree, "List name", "Weekly shop");
    if (budget) type(tree, "Trip budget (optional)", budget);
    await press(tree, "Create shopping list");
    return tree;
  }

  it("names dollars with a new U.S. list's trip budget", async () => {
    await createShoppingList(US_HOUSEHOLD, "12.50");
    expect(mockCreateList).toHaveBeenCalledWith(
      expect.objectContaining({ tripBudgetPence: 1250, expectedCurrencyCode: "USD" }),
    );
  });

  it("creates a UK list with a budget exactly as before", async () => {
    await createShoppingList(undefined, "12.50");
    expect(mockCreateList).toHaveBeenCalledWith(
      expect.objectContaining({ tripBudgetPence: 1250 }),
    );
    expect(mockCreateList.mock.calls[0][0]).not.toHaveProperty("expectedCurrencyCode");
  });

  it("names no currency for a U.S. list without a budget", async () => {
    await createShoppingList(US_HOUSEHOLD, "");
    expect(mockCreateList).toHaveBeenCalledTimes(1);
    expect(mockCreateList.mock.calls[0][0]).not.toHaveProperty("expectedCurrencyCode");
  });

  it("shows the server's reason under the trip budget when it refuses", async () => {
    const consoleError = jest.spyOn(console, "error").mockImplementation(() => undefined);
    try {
      mockCreateList.mockRejectedValue(new ConvexError(CURRENCY_MISMATCH_MESSAGE));
      const tree = await createShoppingList(US_HOUSEHOLD, "12.50");
      // The amount field draws the real Input, which shows its error as text.
      expect(instancesOf(tree, Text).map((node) => node.props.children)).toContain(
        CURRENCY_MISMATCH_MESSAGE,
      );
      expect(field(tree, "Trip budget (optional)").props.accessibilityHint).toBe(
        CURRENCY_MISMATCH_MESSAGE,
      );
      expect(field(tree, "List name").props.error).toBe("");
    } finally {
      consoleError.mockRestore();
    }
  });

  it("names dollars when the item sheet saves a price itself", async () => {
    const tree = render(
      <EditItemSheet onClose={jest.fn()} item={{ id: "item_1" as Id<"items">, name: "Olive oil" }} />,
      US_HOUSEHOLD,
    );
    type(tree, "Estimated price (optional)", "2.50");
    await press(tree, "Save changes");
    expect(mockUpdateItem).toHaveBeenCalledWith(
      expect.objectContaining({
        itemId: "item_1",
        estimatedPricePence: 250,
        expectedCurrencyCode: "USD",
      }),
    );
  });

  it("names the currency when a list's trip budget is changed", () => {
    // No test renders the list screen, so check its one trip budget write.
    const source = fs.readFileSync(path.join("app", "list", "[id].tsx"), "utf8");
    const budgetWrites = callArguments(source, "updateList").filter((args) =>
      args.some((arg) => arg.includes("tripBudgetPence")),
    );
    expect(budgetWrites).toHaveLength(1);
    expect(budgetWrites[0].join(", ")).toContain(
      "...amountCurrencyField(budgetPence, market.currencyCode)",
    );
    expect(source).toContain("currencyRefusalMessage(error)");
  });
});
