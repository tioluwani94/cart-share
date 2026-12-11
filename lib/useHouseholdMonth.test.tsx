import React from "react";
import { AppState, type AppStateStatus } from "react-native";
import TestRenderer, { act, type ReactTestRenderer } from "react-test-renderer";
import * as calendar from "./householdCalendar";
import type { YearMonth } from "./householdCalendar";
import {
  buildHouseholdMarketValue,
  HouseholdMarketContext,
} from "./useHouseholdMarket";
import { useHouseholdMonth } from "./useHouseholdMonth";

const LOS_ANGELES = buildHouseholdMarketValue({
  marketCountryCode: "US",
  currencyCode: "USD",
  locale: "en-US",
  planningTimeZone: "America/Los_Angeles",
});
const DAY = 24 * 60 * 60 * 1000;

let foreground: ((state: AppStateStatus) => void) | undefined;
let renderer: ReactTestRenderer | undefined;
let seen: YearMonth[] = [];

function Probe() {
  seen.push(useHouseholdMonth());
  return null;
}

function render(inHousehold = true) {
  act(() => {
    renderer = TestRenderer.create(
      inHousehold ? (
        <HouseholdMarketContext.Provider value={LOS_ANGELES}>
          <Probe />
        </HouseholdMarketContext.Provider>
      ) : (
        <Probe />
      ),
    );
  });
}

const latest = () => seen[seen.length - 1];

beforeEach(() => {
  seen = [];
  jest.spyOn(AppState, "addEventListener").mockImplementation((_event, listener) => {
    foreground = listener as (state: AppStateStatus) => void;
    return { remove: jest.fn() } as unknown as ReturnType<typeof AppState.addEventListener>;
  });
});

afterEach(() => {
  act(() => renderer?.unmount());
  renderer = undefined;
  foreground = undefined;
  jest.useRealTimers();
  jest.restoreAllMocks();
});

describe("the household's current month", () => {
  it("is the household's month, not the phone's", () => {
    // 05:00 UTC on 1 March 2027 is 21:00 on 28 February in Los Angeles.
    jest.useFakeTimers({ now: Date.parse("2027-03-01T05:00:00Z") });
    render();
    expect(latest()).toEqual({ year: 2027, month: 1 });
  });

  it("is London's month outside a household", () => {
    jest.useFakeTimers({ now: Date.parse("2026-03-31T23:30:00Z") });
    render(false);
    expect(latest()).toEqual({ year: 2026, month: 3 });
  });

  it("moves on when the month starts in the household's zone", () => {
    // A minute before midnight on 28 February in Los Angeles.
    jest.useFakeTimers({ now: Date.parse("2027-03-01T07:59:00Z") });
    render();
    expect(latest()).toEqual({ year: 2027, month: 1 });

    act(() => jest.advanceTimersByTime(59_000));
    expect(latest()).toEqual({ year: 2027, month: 1 });

    act(() => jest.advanceTimersByTime(2_000));
    expect(latest()).toEqual({ year: 2027, month: 2 });
  });

  it("keeps up through a month longer than one timer can wait", () => {
    jest.useFakeTimers({ now: Date.parse("2027-03-01T08:00:01Z") });
    render();
    expect(latest()).toEqual({ year: 2027, month: 2 });

    // Midnight on 1 April in Los Angeles (PDT) is 07:00 UTC.
    act(() => jest.advanceTimersByTime(Date.parse("2027-04-01T06:59:00Z") - Date.now()));
    expect(latest()).toEqual({ year: 2027, month: 2 });

    act(() => jest.advanceTimersByTime(2 * 60_000));
    expect(latest()).toEqual({ year: 2027, month: 3 });
    expect(jest.getTimerCount()).toBe(1);
  });

  it("waits a minute, not a moment, if the month's end can't be worked out", () => {
    jest.useFakeTimers({ now: Date.parse("2027-03-10T12:00:00Z") });
    const monthRange = jest
      .spyOn(calendar, "getMonthRangeInTimeZone")
      .mockReturnValue({ start: Number.NaN, endExclusive: Number.NaN });
    render();
    const checks = monthRange.mock.calls.length;

    act(() => jest.advanceTimersByTime(59_000));
    expect(monthRange.mock.calls.length).toBe(checks);

    act(() => jest.advanceTimersByTime(2_000));
    expect(monthRange.mock.calls.length).toBe(checks + 1);
    expect(latest()).toEqual({ year: 2027, month: 2 });
  });

  it("checks again when the app comes back to the foreground", () => {
    jest.useFakeTimers({ now: Date.parse("2027-03-01T05:00:00Z") });
    render();
    expect(latest()).toEqual({ year: 2027, month: 1 });

    // The phone slept past midnight; its timers did not run.
    jest.setSystemTime(Date.parse("2027-03-01T09:00:00Z"));
    act(() => foreground?.("active"));
    expect(latest()).toEqual({ year: 2027, month: 2 });
  });

  it("keeps the same value while the month is unchanged", () => {
    jest.useFakeTimers({ now: Date.parse("2027-03-10T12:00:00Z") });
    render();
    const before = latest();

    jest.setSystemTime(Date.parse("2027-03-11T12:00:00Z"));
    act(() => foreground?.("active"));
    act(() => jest.advanceTimersByTime(DAY));
    expect(latest()).toBe(before);
  });
});
