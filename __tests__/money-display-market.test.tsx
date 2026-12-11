import React from "react";
import TestRenderer, {
  act,
  type ReactTestInstance,
  type ReactTestRenderer,
} from "react-test-renderer";
import type { Id } from "@/convex/_generated/dataModel";
import { MonthOverMonthComparison } from "@/components/analytics/MonthOverMonthComparison";
import { ReceiptImageViewer } from "@/components/analytics/ReceiptImageViewer";
import { SessionHistoryCard } from "@/components/analytics/SessionHistoryCard";
import { SpendingChart } from "@/components/analytics/SpendingChart";
import { TotalDisplay } from "@/components/analytics/TotalDisplay";
import { ListItem } from "@/components/lists/ListItem";
import { ShoppingListSummary } from "@/components/lists/ShoppingListSummary";
import { ScanSuccess } from "@/components/receipt-confirm/ScanSuccess";
import { NextShopCard } from "@/components/restocks/NextShopCard";
import {
  buildHouseholdMarketValue,
  HouseholdMarketContext,
} from "@/lib/useHouseholdMarket";

jest.mock("@/components/ui", () => {
  const React = jest.requireActual("react");
  const { Pressable, Text, TextInput, View } = jest.requireActual("react-native");
  return {
    Button: ({ children, onPress }: { children: React.ReactNode; onPress?: () => void }) => (
      <Pressable onPress={onPress}>
        <Text>{children}</Text>
      </Pressable>
    ),
    Input: ({ label, value }: { label: string; value: string }) => (
      <View>
        <Text>{label}</Text>
        <TextInput value={value} />
      </View>
    ),
    ProgressBar: () => <View />,
    UserAvatar: () => <View />,
    useToast: () => ({ showToast: jest.fn(), dismissToast: jest.fn() }),
    GlassBottomSheet: React.forwardRef(function MockGlassBottomSheet(
      { children }: { children: React.ReactNode },
      ref: React.Ref<unknown>,
    ) {
      React.useImperativeHandle(ref, () => ({ present: jest.fn(), dismiss: jest.fn() }));
      return <View>{children}</View>;
    }),
    GlassBottomSheetView: View,
  };
});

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

jest.mock("react-native-svg", () => {
  const { View } = jest.requireActual("react-native");
  const Shape = (props: object) => <View {...props} />;
  return { __esModule: true, default: Shape, G: Shape, Line: Shape, Rect: Shape };
});

jest.mock("react-native-reanimated", () => {
  const { Text, View } = jest.requireActual("react-native");
  const chain: Record<string, () => unknown> = {};
  for (const method of ["duration", "easing", "reduceMotion", "delay"]) {
    chain[method] = () => chain;
  }
  return {
    __esModule: true,
    default: {
      View,
      Text,
      createAnimatedComponent: (Component: React.ComponentType) => Component,
    },
    Easing: { bezier: () => (value: number) => value, out: (value: unknown) => value, quad: "quad" },
    Extrapolation: { CLAMP: "clamp" },
    FadeIn: chain,
    ReduceMotion: { System: "system" },
    interpolate: (_value: number, _input: number[], output: number[]) => output[0],
    interpolateColor: (_value: number, _input: number[], output: string[]) => output[0],
    runOnJS: (callback: (...args: unknown[]) => unknown) => callback,
    useAnimatedProps: (factory: () => object) => factory(),
    useAnimatedStyle: (factory: () => object) => factory(),
    useReducedMotion: () => false,
    useSharedValue: (initial: unknown) => ({
      value: initial,
      get() {
        return this.value;
      },
      set(next: unknown) {
        this.value = next;
      },
    }),
    withDelay: (_delay: number, value: unknown) => value,
    withRepeat: (value: unknown) => value,
    withSequence: (...values: unknown[]) => values.at(-1),
    withSpring: (value: unknown) => value,
    withTiming: (value: unknown) => value,
  };
});

jest.mock("react-native-gesture-handler", () => {
  const gesture: Record<string, () => unknown> = {};
  for (const method of ["enabled", "activeOffsetX", "failOffsetY", "onBegin", "onUpdate", "onEnd"]) {
    gesture[method] = () => gesture;
  }
  return {
    Gesture: { Pan: () => gesture },
    GestureDetector: ({ children }: { children: React.ReactNode }) => children,
  };
});

jest.mock("expo-haptics", () => ({
  impactAsync: jest.fn(() => Promise.resolve()),
  notificationAsync: jest.fn(() => Promise.resolve()),
  ImpactFeedbackStyle: { Light: "light", Medium: "medium" },
  NotificationFeedbackType: { Success: "success", Error: "error" },
}));

jest.mock("@/components/receipt-confirm/receiptStateMotion", () => ({
  RECEIPT_STATE_ENTER: undefined,
}));

const US_PHOENIX = buildHouseholdMarketValue(
  {
    marketCountryCode: "US",
    currencyCode: "USD",
    locale: "en-US",
    planningTimeZone: "America/Phoenix",
  },
  { decimalSeparator: ".", uses24HourClock: false, firstWeekday: 1 },
);

// 06:30 UTC on 1 March 2027 is 23:30 on 28 February in Phoenix.
const PHOENIX_LATE_FEBRUARY = Date.parse("2027-03-01T06:30:00Z");

let renderer: ReactTestRenderer | undefined;

afterEach(() => {
  act(() => renderer?.unmount());
  renderer = undefined;
  jest.restoreAllMocks();
});

function render(element: React.ReactElement, inUnitedStates = true) {
  act(() => {
    renderer = TestRenderer.create(
      inUnitedStates ? (
        <HouseholdMarketContext.Provider value={US_PHOENIX}>
          {element}
        </HouseholdMarketContext.Provider>
      ) : (
        element
      ),
    );
  });
  return renderer!;
}

/** Text whose children are all strings or numbers, joined: e.g. "$12.34 planned". */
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

function labels(tree: ReactTestRenderer): string[] {
  return tree.root
    .findAllByProps({})
    .map((node: ReactTestInstance) => node.props.accessibilityLabel)
    .filter((label): label is string => typeof label === "string");
}

describe("amounts in a U.S. household", () => {
  it("shows a list item's price in dollars", () => {
    const tree = render(
      <ListItem
        id={"item_1" as Id<"items">}
        name="Pasta"
        isCompleted={false}
        estimatedPricePence={250}
        onToggle={jest.fn()}
        onDelete={jest.fn(async () => {})}
        onEdit={jest.fn()}
        isSwipeOpen={false}
        onSwipeOpen={jest.fn()}
        onSwipeClose={jest.fn()}
      />,
    );
    expect(texts(tree)).toContain("$2.50");
  });

  it("shows the planned total and trip budget in the list summary", () => {
    const summary = (plannedTotalPence: number) => (
      <ShoppingListSummary
        title="Weekly shop"
        description="Groceries"
        completedCount={1}
        totalCount={3}
        plannedTotalPence={plannedTotalPence}
        tripBudgetPence={5000}
      />
    );
    expect(texts(render(summary(1234)))).toContain("$12.34 planned before tax");
    act(() => renderer?.unmount());
    expect(texts(render(summary(0)))).toContain("$50.00 budget");
  });

  it("shows the next shop's planned total", () => {
    const tree = render(
      <NextShopCard
        name="Weekly shop"
        totalItems={3}
        plannedTotalPence={1234}
        shoppingMode="in_store"
        locale="en-US"
        timeZone="America/Phoenix"
        onEdit={jest.fn()}
        onOpen={jest.fn()}
      />,
    );
    expect(texts(tree).join(" ")).toContain("$12.34 planned");
  });

  it("compares months in dollars", () => {
    const month = (monthNumber: number, totalPence: number) => ({
      month: monthNumber,
      year: 2027,
      label: "",
      totalPence,
      totalPounds: totalPence / 100,
      sessionCount: 1,
    });
    const tree = render(
      <MonthOverMonthComparison spendingHistory={[month(1, 1000), month(2, 500)]} />,
    );
    expect(texts(tree)).toContain("$5.00 less");
  });

  it("shows the month's spending against the budget", () => {
    const tree = render(
      <TotalDisplay
        amount={4567}
        sessionCount={2}
        monthlyBudgetPence={40000}
        remainingPence={35433}
      />,
    );
    const shown = texts(tree);
    expect(shown).toContain("$45.67");
    expect(shown).toContain("$354.33 remaining");
    expect(shown).toContain("of $400.00 this month");
    expect(labels(tree).some((label) => label.startsWith("$45.67 spent in"))).toBe(true);
  });

  it("shows a trip in dollars, dated in the household's zone and style", () => {
    jest.spyOn(Date, "now").mockReturnValue(Date.parse("2027-03-20T18:00:00Z"));
    const tree = render(
      <SessionHistoryCard
        sessionId={"session_1" as Id<"shoppingSessions">}
        amount={4567}
        sessionDate={PHOENIX_LATE_FEBRUARY}
        plannedTotalPence={4067}
        tripBudgetPence={5000}
        onPress={jest.fn()}
      />,
    );
    const shown = texts(tree);
    expect(shown).toContain("$45.67");
    expect(shown).toContain("Feb 28, 2027");
    expect(shown).toContain("$5.00 over plan · plan before tax · $50.00 trip budget");
  });

  it("shows the receipt's date and total in the household's style", () => {
    jest.spyOn(global, "requestAnimationFrame").mockImplementation((callback) => {
      callback(0);
      return 1;
    });
    const tree = render(
      <ReceiptImageViewer
        visible
        imageUrl="https://example.test/receipt.jpg"
        sessionDate={PHOENIX_LATE_FEBRUARY}
        amount={4567}
        onClose={jest.fn()}
      />,
    );
    expect(texts(tree)).toContain("Sun, Feb 28, 2027 · $45.67");
  });

  it("shows a scanned receipt total in dollars", () => {
    const tree = render(
      <ScanSuccess
        extractedTotal={4567}
        handleConfirm={jest.fn()}
        handleNotQuite={jest.fn()}
        paidBy="joint"
        onPaidByChange={jest.fn()}
        paymentOptions={[{ value: "joint", label: "Joint account" }]}
        storeName=""
        onStoreNameChange={jest.fn()}
      />,
    );
    expect(texts(tree)).toContain("$45.67");
  });

  it("labels the spending chart in dollars", () => {
    const month = (monthNumber: number, label: string, totalPence: number) => ({
      month: monthNumber,
      year: 2027,
      label,
      totalPence,
      totalPounds: totalPence / 100,
      sessionCount: totalPence > 0 ? 1 : 0,
    });
    const tree = render(
      <SpendingChart data={[month(0, "Jan", 4500), month(1, "Feb", 0)]} />,
    );
    expect(texts(tree)).toContain("$45");
    expect(labels(tree)).toContain(
      "Spending chart showing 2 months. Highest spending was $45 in Jan.",
    );

    const firstBar = tree.root
      .findAllByProps({ fill: "transparent" })
      .filter((node: ReactTestInstance) => typeof node.props.onPress === "function")[0];
    act(() => (firstBar.props.onPress as () => void)());
    expect(texts(tree)).toContain("$45.00");
  });
});

describe("amounts without a household market", () => {
  it("still shows pounds", () => {
    const tree = render(
      <ShoppingListSummary
        title="Weekly shop"
        description="Groceries"
        completedCount={1}
        totalCount={3}
        plannedTotalPence={1234}
      />,
      false,
    );
    expect(texts(tree)).toContain("£12.34 planned");
  });

  it("still dates trips in London, day first", () => {
    jest.spyOn(Date, "now").mockReturnValue(Date.parse("2027-03-20T18:00:00Z"));
    const tree = render(
      <SessionHistoryCard
        sessionId={"session_1" as Id<"shoppingSessions">}
        amount={4567}
        sessionDate={PHOENIX_LATE_FEBRUARY}
        onPress={jest.fn()}
      />,
      false,
    );
    const shown = texts(tree);
    expect(shown).toContain("£45.67");
    expect(shown).toContain("1 Mar 2027");
  });
});
