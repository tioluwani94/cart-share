import React from "react";
import TestRenderer, {
  act,
  type ReactTestInstance,
  type ReactTestRenderer,
} from "react-test-renderer";
import { SpendingChart } from "@/components/analytics/SpendingChart";
import { TotalDisplay } from "@/components/analytics/TotalDisplay";
import {
  buildHouseholdMarketValue,
  HouseholdMarketContext,
} from "@/lib/useHouseholdMarket";

jest.mock("react-native-svg", () => {
  const { View } = jest.requireActual("react-native");
  const Shape = (props: object) => <View {...props} />;
  return { __esModule: true, default: Shape, G: Shape, Line: Shape, Rect: Shape };
});

jest.mock("react-native-reanimated", () => {
  const { View } = jest.requireActual("react-native");
  const chain: Record<string, () => unknown> = {};
  for (const method of ["duration", "easing", "reduceMotion"]) {
    chain[method] = () => chain;
  }
  return {
    __esModule: true,
    default: {
      View,
      createAnimatedComponent: (Component: React.ComponentType) => Component,
    },
    Easing: { bezier: () => (value: number) => value },
    FadeIn: chain,
    ReduceMotion: { System: "system" },
    useAnimatedProps: (factory: () => object) => factory(),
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
    withTiming: (value: unknown) => value,
  };
});

jest.mock("expo-haptics", () => ({
  impactAsync: jest.fn(() => Promise.resolve()),
  ImpactFeedbackStyle: { Light: "light" },
}));

const LOS_ANGELES = buildHouseholdMarketValue({
  marketCountryCode: "US",
  currencyCode: "USD",
  locale: "en-US",
  planningTimeZone: "America/Los_Angeles",
});

let renderer: ReactTestRenderer | undefined;

afterEach(() => {
  act(() => renderer?.unmount());
  renderer = undefined;
  jest.useRealTimers();
});

function render(element: React.ReactElement, inUnitedStates = true) {
  act(() => {
    renderer = TestRenderer.create(
      inUnitedStates ? (
        <HouseholdMarketContext.Provider value={LOS_ANGELES}>
          {element}
        </HouseholdMarketContext.Provider>
      ) : (
        element
      ),
    );
  });
  return renderer!;
}

/** Text whose children are all strings or numbers, joined: e.g. "Spent in May". */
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

describe("the month the total is for", () => {
  it("names the month the Spending tab asked for", () => {
    const tree = render(
      <TotalDisplay amount={4567} sessionCount={1} month={{ year: 2027, month: 1 }} />,
    );
    expect(texts(tree)).toContain("Spent in February");
    expect(labels(tree)).toContain("$45.67 spent in February");
  });

  it("otherwise names the household's current month", () => {
    // 05:00 UTC on 1 March 2027 is 21:00 on 28 February in Los Angeles.
    jest.useFakeTimers({ now: Date.parse("2027-03-01T05:00:00Z") });
    const tree = render(<TotalDisplay amount={4567} sessionCount={1} />);
    expect(texts(tree)).toContain("Spent in February");
  });

  it("still names London's month without a household market", () => {
    // 00:30 on 1 April 2026 in London (BST).
    jest.useFakeTimers({ now: Date.parse("2026-03-31T23:30:00Z") });
    const tree = render(<TotalDisplay amount={4567} sessionCount={1} />, false);
    expect(texts(tree)).toContain("Spent in April");
  });
});

describe("the six-month chart's month names", () => {
  // The label is what today's server sends: an en-GB "Sept".
  const september = {
    month: 8,
    year: 2026,
    label: "Sept",
    totalPence: 4500,
    totalPounds: 45,
    sessionCount: 1,
  };
  const october = { ...september, month: 9, label: "Oct", totalPence: 0, totalPounds: 0, sessionCount: 0 };

  it("names months in the household's language, whatever the server sent", () => {
    const tree = render(<SpendingChart data={[september, october]} />);
    expect(texts(tree)).toEqual(expect.arrayContaining(["Sep", "Oct"]));
    expect(texts(tree)).not.toContain("Sept");
    expect(labels(tree)).toContain(
      "Spending chart showing 2 months. Highest spending was $45 in Sep.",
    );

    const firstBar = tree.root
      .findAllByProps({ fill: "transparent" })
      .filter((node: ReactTestInstance) => typeof node.props.onPress === "function")[0];
    act(() => (firstBar.props.onPress as () => void)());
    expect(texts(tree)).toContain("Sep 2026 · 1 trip");
  });

  it("keeps a UK household's names", () => {
    const tree = render(<SpendingChart data={[september, october]} />, false);
    expect(texts(tree)).toEqual(expect.arrayContaining(["Sept", "Oct"]));
    expect(labels(tree)).toContain(
      "Spending chart showing 2 months. Highest spending was £45 in Sept.",
    );
  });
});
