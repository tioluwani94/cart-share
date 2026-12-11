import React from "react";
import { Text, View } from "react-native";
import TestRenderer, {
  act,
  type ReactTestInstance,
  type ReactTestRenderer,
} from "react-test-renderer";
import { NextShopCard } from "@/components/restocks/NextShopCard";
import { NextShopScheduleSheet } from "@/components/restocks/NextShopScheduleSheet";
import {
  buildHouseholdMarketValue,
  HouseholdMarketContext,
  type HouseholdMarketValue,
} from "@/lib/useHouseholdMarket";

jest.mock("@react-native-community/datetimepicker", () => {
  const { View } = jest.requireActual("react-native");
  return function MockDateTimePicker(props: object) {
    return <View testID="time-picker" {...props} />;
  };
});

jest.mock("@/components/ui", () => {
  const React = jest.requireActual("react");
  const { View } = jest.requireActual("react-native");
  return {
    GlassBottomSheet: React.forwardRef(function MockGlassBottomSheet(
      props: object,
      ref: React.Ref<unknown>,
    ) {
      React.useImperativeHandle(ref, () => ({ present: jest.fn(), dismiss: jest.fn() }));
      return <View {...props} />;
    }),
    GlassBottomSheetScrollView: View,
    GlassSheetHeader: (props: object) => <View {...props} />,
    GlassSegmentedControl: (props: object) => <View {...props} />,
    Button: (props: object) => <View {...props} />,
  };
});

const NEW_YORK_HOUSEHOLD = {
  marketCountryCode: "US",
  currencyCode: "USD",
  locale: "en-US",
  planningTimeZone: "America/New_York",
};

/** A U.S. household on an iPhone with a Sunday-first week and a 12-hour clock. */
const UNITED_STATES = buildHouseholdMarketValue(NEW_YORK_HOUSEHOLD, {
  uses24HourClock: false,
  firstWeekday: 1,
});

let tree: ReactTestRenderer | undefined;

beforeEach(() => {
  jest.spyOn(Date, "now").mockReturnValue(Date.parse("2026-09-08T08:00:00Z"));
});

afterEach(() => {
  act(() => tree?.unmount());
  tree = undefined;
  jest.restoreAllMocks();
});

function render(element: React.ReactElement, market?: HouseholdMarketValue) {
  act(() => {
    tree = TestRenderer.create(
      market ? (
        <HouseholdMarketContext.Provider value={market}>{element}</HouseholdMarketContext.Provider>
      ) : (
        element
      ),
    );
  });
  return tree!;
}

/** Rendered instances of one component (this repo's renderer types omit `type`). */
function instancesOf(rendered: ReactTestRenderer, component: unknown): ReactTestInstance[] {
  return rendered.root
    .findAllByProps({})
    .filter((node: ReactTestInstance) => (node as { type?: unknown }).type === component);
}

/** Text content, with nested strings joined: e.g. "Mar 6, 9:05 AM". */
function texts(rendered: ReactTestRenderer): string[] {
  return instancesOf(rendered, Text).map((node) => {
    const children = node.props.children;
    return (Array.isArray(children) ? children : [children])
      .filter((part) => typeof part === "string" || typeof part === "number")
      .join("");
  });
}

function weekdayHeadings(rendered: ReactTestRenderer): unknown[] {
  return instancesOf(rendered, Text)
    .filter((node) => node.props.accessible === false)
    .map((node) => node.props.children);
}

/** Blank cells before the 1st of the month. */
function leadingBlanks(rendered: ReactTestRenderer): number {
  return instancesOf(rendered, View).filter((node) => {
    const style = node.props.style as { width?: string; minHeight?: number } | undefined;
    return style?.width === `${100 / 7}%` && style.minHeight === undefined;
  }).length;
}

function scheduleSheet(locale: string, timeZone: string) {
  return (
    <NextShopScheduleSheet
      plannedFor={Date.parse("2026-09-12T13:00:00Z")}
      shoppingMode="in_store"
      locale={locale}
      timeZone={timeZone}
      isOnline
      onSave={jest.fn(async () => {})}
      onClose={jest.fn()}
    />
  );
}

function card(locale: string, timeZone: string, plannedFor: number) {
  return (
    <NextShopCard
      name="Weekly shop"
      plannedFor={plannedFor}
      totalItems={3}
      plannedTotalPence={0}
      shoppingMode="in_store"
      locale={locale}
      timeZone={timeZone}
      onEdit={jest.fn()}
      onOpen={jest.fn()}
    />
  );
}

describe("the Next shop calendar", () => {
  it("starts on Sunday when the iPhone's week does", () => {
    const sheet = render(scheduleSheet("en-US", "America/New_York"), UNITED_STATES);
    expect(weekdayHeadings(sheet)).toEqual(["S", "M", "T", "W", "T", "F", "S"]);
    // September 2026 starts on a Tuesday.
    expect(leadingBlanks(sheet)).toBe(2);
  });

  it("still starts on Monday without a household market", () => {
    const sheet = render(scheduleSheet("en-GB", "Europe/London"));
    expect(weekdayHeadings(sheet)).toEqual(["M", "T", "W", "T", "F", "S", "S"]);
    expect(leadingBlanks(sheet)).toBe(1);
  });
});

describe("the Next shop card's time", () => {
  it("uses a 12-hour clock when the iPhone does", () => {
    // 14:05 UTC on 6 March 2027 is 9:05 in the morning in New York.
    const shown = texts(
      render(card("en-US", "America/New_York", Date.parse("2027-03-06T14:05:00Z")), UNITED_STATES),
    );
    expect(shown).toContain("Mar 6, 9:05 AM");
  });

  it("follows a UK iPhone set to 12-hour time", () => {
    const ukTwelveHour = buildHouseholdMarketValue(
      {
        marketCountryCode: "GB",
        currencyCode: "GBP",
        locale: "en-GB",
        planningTimeZone: "Europe/London",
      },
      { uses24HourClock: false },
    );
    const shown = texts(
      render(card("en-GB", "Europe/London", Date.parse("2027-03-06T09:05:00Z")), ukTwelveHour),
    );
    expect(shown).toContain("6 Mar, 9:05 am");
  });

  it("keeps the UK 24-hour time without a household market", () => {
    const shown = texts(render(card("en-GB", "Europe/London", Date.parse("2027-03-06T09:05:00Z"))));
    expect(shown).toContain("6 Mar, 09:05");
  });
});

describe("the Next shop sheet's time zone", () => {
  it("names a U.S. household's zone by its city", () => {
    const shown = texts(render(scheduleSheet("en-US", "America/New_York"), UNITED_STATES));
    expect(shown).toContain("New York · household time");
  });

  it("names the UK zone by its city", () => {
    const shown = texts(render(scheduleSheet("en-GB", "Europe/London")));
    expect(shown).toContain("London · household time");
  });
});
