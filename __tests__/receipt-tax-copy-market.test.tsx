import React, { createRef } from "react";
import type { TextInput } from "react-native";
import TestRenderer, {
  act,
  type ReactTestInstance,
  type ReactTestRenderer,
} from "react-test-renderer";
import type { Id } from "@/convex/_generated/dataModel";
import type { ReceiptTotalCheck } from "@/convex/receiptTotal";
import { SessionHistoryCard } from "@/components/analytics/SessionHistoryCard";
import { FinishShopSheet } from "@/components/lists/FinishShopSheet";
import { ShoppingListSummary } from "@/components/lists/ShoppingListSummary";
import { ManualEntry } from "@/components/receipt-confirm/ManualEntry";
import { ScanSuccess } from "@/components/receipt-confirm/ScanSuccess";
import { NextShopCard } from "@/components/restocks/NextShopCard";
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
    AmountInput: ({ label }: { label: string }) => (
      <View>
        <Text>{label}</Text>
        <TextInput accessibilityLabel={label} />
      </View>
    ),
    Button: ({ children, onPress }: { children?: React.ReactNode; onPress?: () => void }) => (
      <Pressable onPress={onPress}>
        {typeof children === "string" ? <Text>{children}</Text> : children}
      </Pressable>
    ),
    Input: ({ label }: { label: string }) => (
      <View>
        <Text>{label}</Text>
        <TextInput accessibilityLabel={label} />
      </View>
    ),
    ProgressBar: () => <View />,
    GlassBottomSheet: React.forwardRef(function MockGlassBottomSheet(
      { children }: { children?: React.ReactNode },
      ref: React.Ref<unknown>,
    ) {
      React.useImperativeHandle(ref, () => ({ present: jest.fn(), dismiss: jest.fn() }));
      return <View>{children}</View>;
    }),
    GlassBottomSheetScrollView: View,
    GlassSheetHeader: ({ title }: { title: string }) => <Text>{title}</Text>,
  };
});

jest.mock("react-native-reanimated", () => {
  const { View } = jest.requireActual("react-native");
  return { __esModule: true, default: { View } };
});

jest.mock("expo-router", () => ({ useRouter: () => ({ push: jest.fn() }) }));

jest.mock("expo-haptics", () => ({
  impactAsync: jest.fn(() => Promise.resolve()),
  ImpactFeedbackStyle: { Light: "light" },
}));

jest.mock("@/components/receipt-confirm/receiptStateMotion", () => ({
  RECEIPT_STATE_ENTER: undefined,
}));

const UNITED_STATES = buildHouseholdMarketValue({
  marketCountryCode: "US",
  currencyCode: "USD",
  locale: "en-US",
  planningTimeZone: "America/New_York",
});

const CANADA = buildHouseholdMarketValue({
  marketCountryCode: "CA",
  currencyCode: "CAD",
  locale: "en-CA",
  planningTimeZone: "America/Toronto",
});

const IRELAND = buildHouseholdMarketValue({
  marketCountryCode: "IE",
  currencyCode: "EUR",
  locale: "en-IE",
  planningTimeZone: "Europe/Dublin",
});

const CARD_LINE_NOTE = "Read from the card payment. Check it's the full total.";
const READING_UNAVAILABLE = "Receipt reading isn't available in your country yet.";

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

/** Text whose children are all strings or numbers, joined. */
function texts(tree: ReactTestRenderer): string[] {
  return tree.root.findAllByProps({}).flatMap((node: ReactTestInstance) => {
    const children = node.props.children;
    const parts = (Array.isArray(children) ? children : [children]).filter(
      (part) => part !== null && part !== undefined && typeof part !== "boolean",
    );
    const isPlainText =
      parts.length > 0 &&
      parts.every((part) => typeof part === "string" || typeof part === "number");
    return isPlainText ? [parts.join("")] : [];
  });
}

const scanSuccess = (check?: ReceiptTotalCheck) => (
  <ScanSuccess
    extractedTotal={4849}
    check={check}
    handleConfirm={jest.fn()}
    handleNotQuite={jest.fn()}
    paidBy="joint"
    onPaidByChange={jest.fn()}
    paymentOptions={[{ value: "joint", label: "Joint account" }]}
    storeName=""
    onStoreNameChange={jest.fn()}
  />
);

const manualEntry = (notice?: string) => (
  <ManualEntry
    inputRef={createRef<TextInput>()}
    manualAmount=""
    handleManualSubmit={jest.fn()}
    setManualAmount={jest.fn()}
    handleSkip={jest.fn()}
    notice={notice}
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

const listSummary = (
  <ShoppingListSummary
    title="Weekly shop"
    description="Groceries"
    completedCount={1}
    totalCount={3}
    plannedTotalPence={4532}
  />
);

const nextShopCard = (
  <NextShopCard
    name="Weekly shop"
    totalItems={3}
    plannedTotalPence={4532}
    shoppingMode="in_store"
    locale="en-US"
    timeZone="America/New_York"
    onEdit={jest.fn()}
    onOpen={jest.fn()}
  />
);

const tripCard = (
  <SessionHistoryCard
    sessionId={"session_1" as Id<"shoppingSessions">}
    amount={4849}
    sessionDate={Date.parse("2027-03-01T15:00:00Z")}
    plannedTotalPence={4532}
    paidByName="Joint account"
    onPress={jest.fn()}
  />
);

describe("receipt and plan wording where tax is added at the register", () => {
  it("asks a U.S. or Canadian household to check the total they paid, including tax", () => {
    for (const market of [UNITED_STATES, CANADA]) {
      const shown = texts(render(scanSuccess("normal"), market));
      expect(shown).toContain("Check the total you paid");
      expect(shown).toContain("Including tax");
      expect(shown).not.toContain("Receipt total found");
      expect(shown).not.toContain(CARD_LINE_NOTE);
    }
  });

  it("says when the total was read from the card payment", () => {
    expect(texts(render(scanSuccess("careful"), UNITED_STATES))).toContain(CARD_LINE_NOTE);
  });

  it("asks for the total paid, including tax, when it's typed", () => {
    for (const market of [UNITED_STATES, CANADA]) {
      const shown = texts(render(manualEntry(), market));
      expect(shown).toContain("Enter the total you paid, including tax");
      expect(shown).not.toContain("Enter what you spent");
    }
  });

  it("asks a household to check the total they paid after typing it too", () => {
    const typed = React.cloneElement(scanSuccess("normal"), { totalSource: "manual" });
    for (const market of [UNITED_STATES, CANADA]) {
      const shown = texts(render(typed, market));
      expect(shown).toContain("Check the total you paid");
      expect(shown).toContain("Including tax");
      expect(shown).not.toContain("Your shop total");
    }
  });

  it("mentions tax when a shop is finished", () => {
    for (const market of [UNITED_STATES, CANADA]) {
      const shown = texts(render(finishShopSheet, market));
      expect(shown).toContain("Check the total, including tax");
      expect(shown).not.toContain("Check the total before saving");
    }
  });

  it("labels planned totals before tax", () => {
    expect(texts(render(listSummary, UNITED_STATES))).toContain("$45.32 planned before tax");
    expect(texts(render(listSummary, CANADA))).toContain("$45.32 planned before tax");
    expect(texts(render(nextShopCard, UNITED_STATES)).join(" ")).toContain(
      "$45.32 planned before tax",
    );
    expect(texts(render(tripCard, UNITED_STATES))).toContain(
      "$3.17 over plan · plan before tax · paid from Joint account",
    );
  });
});

describe("receipt and plan wording where prices include tax", () => {
  it("keeps the UK wording word for word", () => {
    const scan = texts(render(scanSuccess("careful")));
    expect(scan).toContain("Receipt total found");
    expect(scan).not.toContain("Including tax");
    expect(scan).not.toContain(CARD_LINE_NOTE);
    expect(texts(render(manualEntry()))).toContain("Enter what you spent");
    expect(texts(render(finishShopSheet))).toContain("Check the total before saving");
    expect(texts(render(listSummary))).toContain("£45.32 planned");
    const nextShop = texts(render(nextShopCard)).join(" ");
    expect(nextShop).toContain("£45.32 planned");
    expect(nextShop).not.toContain("before tax");
    expect(texts(render(tripCard))).toContain("£3.17 over plan · paid from Joint account");
  });

  it("keeps the UK wording in Ireland, where prices include VAT", () => {
    expect(texts(render(scanSuccess("normal"), IRELAND))).toContain("Receipt total found");
    expect(texts(render(manualEntry(), IRELAND))).toContain("Enter what you spent");
    expect(texts(render(listSummary, IRELAND))).toContain("€45.32 planned");
  });
});

describe("when receipt reading isn't available", () => {
  it("says so on the total entry screen", () => {
    expect(texts(render(manualEntry(READING_UNAVAILABLE), CANADA))).toContain(
      READING_UNAVAILABLE,
    );
  });
});
