import fs from "node:fs";
import path from "node:path";
import React, { createRef } from "react";
import { Text, type TextInput } from "react-native";
import TestRenderer, {
  act,
  type ReactTestInstance,
  type ReactTestRenderer,
} from "react-test-renderer";
import type { Id } from "@/convex/_generated/dataModel";
import { FinishShopSheet } from "@/components/lists/FinishShopSheet";
import { ManualEntry } from "@/components/receipt-confirm/ManualEntry";
import { BudgetEditSheet } from "@/components/settings/BudgetEditSheet";
import { CurrencyIcon } from "@/components/ui/CurrencyIcon";
import {
  buildHouseholdMarketValue,
  HouseholdMarketContext,
  type HouseholdMarketValue,
} from "@/lib/useHouseholdMarket";

jest.mock("lucide-react-native", () => {
  const { View } = jest.requireActual("react-native");
  return new Proxy(
    {},
    {
      get: (_target, name) =>
        name === "__esModule" ? true : () => <View testID={`icon-${String(name)}`} />,
    },
  );
});

jest.mock("@/components/ui", () => {
  const React = jest.requireActual("react");
  const { Pressable, Text, TextInput, View } = jest.requireActual("react-native");
  return {
    AmountInput: ({
      label,
      accessibilityLabel,
      accessibilityHint,
    }: {
      label: string;
      accessibilityLabel?: string;
      accessibilityHint?: string;
    }) => (
      <View>
        <Text>{label}</Text>
        <TextInput
          accessibilityLabel={accessibilityLabel ?? label}
          accessibilityHint={accessibilityHint}
        />
      </View>
    ),
    Button: ({ children, onPress }: { children?: React.ReactNode; onPress?: () => void }) => (
      <Pressable onPress={onPress}>
        {typeof children === "string" ? <Text>{children}</Text> : children}
      </Pressable>
    ),
    GlassBottomSheet: React.forwardRef(function MockGlassBottomSheet(
      { children }: { children?: React.ReactNode },
      ref: React.Ref<unknown>,
    ) {
      React.useImperativeHandle(ref, () => ({ present: jest.fn(), dismiss: jest.fn() }));
      return <View>{children}</View>;
    }),
    GlassBottomSheetView: View,
    GlassBottomSheetScrollView: View,
    GlassSheetHeader: ({ title }: { title: string }) => <Text>{title}</Text>,
  };
});

jest.mock("react-native-reanimated", () => {
  const { View } = jest.requireActual("react-native");
  return { __esModule: true, default: { View } };
});

jest.mock("expo-router", () => ({ useRouter: () => ({ push: jest.fn() }) }));

jest.mock("@/components/receipt-confirm/receiptStateMotion", () => ({
  RECEIPT_STATE_ENTER: undefined,
}));

const UNITED_STATES = buildHouseholdMarketValue({
  marketCountryCode: "US",
  currencyCode: "USD",
  locale: "en-US",
  planningTimeZone: "America/New_York",
});

const IRELAND = buildHouseholdMarketValue({
  marketCountryCode: "IE",
  currencyCode: "EUR",
  locale: "en-IE",
  planningTimeZone: "Europe/Dublin",
});

let renderer: ReactTestRenderer | undefined;

afterEach(() => {
  act(() => renderer?.unmount());
  renderer = undefined;
});

function render(element: React.ReactElement, market?: HouseholdMarketValue) {
  act(() => renderer?.unmount());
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

function icons(tree: ReactTestRenderer): string[] {
  return tree.root
    .findAllByProps({})
    .map((node: ReactTestInstance) => node.props.testID)
    .filter((id): id is string => typeof id === "string" && id.startsWith("icon-"))
    .filter((id, index, all) => all.indexOf(id) === index);
}

function texts(tree: ReactTestRenderer): string[] {
  return tree.root
    .findAllByProps({})
    .filter((node: ReactTestInstance) => (node as { type?: unknown }).type === Text)
    .map((node: ReactTestInstance) => node.props.children)
    .filter((children): children is string => typeof children === "string");
}

function hints(tree: ReactTestRenderer): string[] {
  return tree.root
    .findAllByProps({})
    .map((node: ReactTestInstance) => node.props.accessibilityHint)
    .filter((hint, index, all): hint is string => typeof hint === "string" && all.indexOf(hint) === index);
}

const budgetSheet = (
  <BudgetEditSheet value="" onChangeText={jest.fn()} onSave={jest.fn()} onClose={jest.fn()} />
);

const manualEntry = (
  <ManualEntry
    inputRef={createRef<TextInput>()}
    manualAmount=""
    handleManualSubmit={jest.fn()}
    setManualAmount={jest.fn()}
    handleSkip={jest.fn()}
  />
);

const finishShopSheet = (
  <FinishShopSheet
    listId={"list_1" as Id<"lists">}
    completedCount={2}
    totalCount={3}
    canFinish
    canScanReceipt
    isFinishing={false}
    finishUnavailableMessage={null}
    finishError={null}
    onClose={jest.fn()}
    onFinishWithoutReceipt={jest.fn(async () => {})}
  />
);

describe("the currency sign", () => {
  it("matches the household currency", () => {
    expect(icons(render(<CurrencyIcon size={21} />))).toEqual(["icon-PoundSterling"]);
    expect(icons(render(<CurrencyIcon size={21} />, UNITED_STATES))).toEqual(["icon-DollarSign"]);
    expect(icons(render(<CurrencyIcon size={21} />, IRELAND))).toEqual(["icon-Euro"]);
  });

  it("marks manual totals in the household currency", () => {
    expect(icons(render(manualEntry, UNITED_STATES))).toContain("icon-DollarSign");
    expect(icons(render(finishShopSheet, UNITED_STATES))).toEqual(
      expect.arrayContaining(["icon-DollarSign"]),
    );
    expect(icons(render(finishShopSheet, UNITED_STATES))).not.toContain("icon-PoundSterling");
    expect(icons(render(finishShopSheet))).toContain("icon-PoundSterling");
  });
});

describe("budget and total wording", () => {
  it("names a U.S. household's units", () => {
    const budget = render(budgetSheet, UNITED_STATES);
    expect(texts(budget)).toContain("Budget in dollars");
    expect(hints(budget)).toEqual(["Enter the household monthly budget in dollars and cents"]);
    expect(hints(render(manualEntry, UNITED_STATES))).toEqual([
      "Enter the amount in dollars and cents",
    ]);
  });

  it("names an Irish household's units", () => {
    const budget = render(budgetSheet, IRELAND);
    expect(texts(budget)).toContain("Budget in euros");
    expect(hints(budget)).toEqual(["Enter the household monthly budget in euros and cent"]);
  });

  it("keeps the UK wording word for word", () => {
    const budget = render(budgetSheet);
    expect(texts(budget)).toContain("Budget in pounds");
    expect(hints(budget)).toEqual(["Enter the household monthly budget in pounds and pence"]);
    expect(hints(render(manualEntry))).toEqual(["Enter the amount in pounds and pence"]);
    expect(icons(render(manualEntry))).toContain("icon-PoundSterling");
  });
});

describe("currency wording across the app", () => {
  const walk = (directory: string): string[] =>
    fs.readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
      const entryPath = path.join(directory, entry.name);
      if (entry.isDirectory()) return walk(entryPath);
      return /\.tsx?$/.test(entry.name) && !/\.test\.tsx?$/.test(entry.name) ? [entryPath] : [];
    });
  const sources = [...walk("app"), ...walk("components")].map((file) => ({
    file,
    source: fs.readFileSync(file, "utf8"),
  }));

  it("no longer hard-codes pounds outside the currency sign", () => {
    const found = sources.flatMap(({ file, source }) =>
      ["Budget in pounds", "pounds and pence", "PoundSterling"]
        .filter((phrase) => source.includes(phrase))
        .filter(() => file !== path.normalize("components/ui/CurrencyIcon.tsx"))
        .map((phrase) => `${file}: ${phrase}`),
    );
    expect(found).toEqual([]);
  });
});
