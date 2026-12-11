import React from "react";
import TestRenderer, { act, type ReactTestRenderer } from "react-test-renderer";
import { getCalendars, getLocales } from "expo-localization";
import { HouseholdMarketProvider } from "./HouseholdMarketProvider";
import {
  buildHouseholdMarketValue,
  useHouseholdMarket,
  type HouseholdMarketValue,
} from "./useHouseholdMarket";

// A U.S. iPhone with a decimal comma, 12-hour time and a Sunday-first week.
jest.mock("expo-localization", () => ({
  getLocales: () => [{ regionCode: "US", decimalSeparator: "," }],
  getCalendars: () => [
    { uses24hourClock: false, firstWeekday: 1, timeZone: "America/Phoenix" },
  ],
  useLocales: () => [{ regionCode: "US", decimalSeparator: "," }],
  useCalendars: () => [
    { uses24hourClock: false, firstWeekday: 1, timeZone: "America/Phoenix" },
  ],
}));

const mockUseCachedHousehold = jest.fn();
jest.mock("./useCachedQuery", () => ({
  useCachedHousehold: (clerkUserId: string | null | undefined) =>
    mockUseCachedHousehold(clerkUserId),
}));

jest.mock("@clerk/expo", () => ({
  useAuth: () => ({ userId: "user_test" }),
}));

const US_PHOENIX = {
  marketCountryCode: "US",
  currencyCode: "USD",
  locale: "en-US",
  planningTimeZone: "America/Phoenix",
};

function renderMarket(element: (child: React.ReactElement) => React.ReactElement) {
  let seen: HouseholdMarketValue | undefined;
  function Probe() {
    seen = useHouseholdMarket();
    return null;
  }
  let renderer: ReactTestRenderer | undefined;
  act(() => {
    renderer = TestRenderer.create(element(<Probe />));
  });
  act(() => renderer?.unmount());
  return seen!;
}

describe("buildHouseholdMarketValue", () => {
  it("combines a U.S. household with the iPhone's own settings", () => {
    expect(
      buildHouseholdMarketValue(US_PHOENIX, {
        decimalSeparator: ",",
        uses24HourClock: false,
        firstWeekday: 1,
      }),
    ).toEqual({
      marketCountryCode: "US",
      currencyCode: "USD",
      locale: "en-US",
      planningTimeZone: "America/Phoenix",
      isLegacyDefault: false,
      decimalSeparator: ",",
      uses24HourClock: false,
      firstWeekday: 1,
    });
  });

  it("follows a UK iPhone set to 12-hour time and a Sunday start (D7)", () => {
    const value = buildHouseholdMarketValue(
      {
        marketCountryCode: "GB",
        currencyCode: "GBP",
        locale: "en-GB",
        planningTimeZone: "Europe/London",
      },
      { decimalSeparator: ".", uses24HourClock: false, firstWeekday: 1 },
    );
    expect(value.uses24HourClock).toBe(false);
    expect(value.firstWeekday).toBe(1);
    expect(value.currencyCode).toBe("GBP");
  });

  it("gives a legacy household the GB defaults and the market's clock and week", () => {
    expect(buildHouseholdMarketValue(null)).toEqual({
      marketCountryCode: "GB",
      currencyCode: "GBP",
      locale: "en-GB",
      planningTimeZone: "Europe/London",
      isLegacyDefault: true,
      decimalSeparator: ".",
      uses24HourClock: true,
      firstWeekday: 2,
    });
  });

  it.each([
    [{ decimalSeparator: "٫", uses24HourClock: null, firstWeekday: 0 }],
    [{ decimalSeparator: null, uses24HourClock: undefined, firstWeekday: 8 }],
    [{ decimalSeparator: "", firstWeekday: 2.5 }],
  ])("falls back to the market for unusable iPhone values %#", (device) => {
    const value = buildHouseholdMarketValue(US_PHOENIX, device);
    expect(value.decimalSeparator).toBe(".");
    expect(value.uses24HourClock).toBe(false);
    expect(value.firstWeekday).toBe(1);
  });
});

describe("useHouseholdMarket", () => {
  beforeEach(() => mockUseCachedHousehold.mockReset());

  it("keeps the UK defaults outside a provider, whatever the iPhone reports", () => {
    // The premise: the mocked iPhone is Sunday-first, 12-hour and comma-decimal.
    expect(getCalendars()[0].firstWeekday).toBe(1);
    expect(getLocales()[0].decimalSeparator).toBe(",");

    expect(renderMarket((child) => child)).toEqual(
      buildHouseholdMarketValue(null),
    );
    expect(mockUseCachedHousehold).not.toHaveBeenCalled();
  });

  it("gives screens the cached household's market and the iPhone's settings", () => {
    mockUseCachedHousehold.mockReturnValue({
      data: { _id: "household_1", ...US_PHOENIX },
      isFromCache: false,
      isLoading: false,
    });

    const value = renderMarket((child) => (
      <HouseholdMarketProvider>{child}</HouseholdMarketProvider>
    ));

    expect(mockUseCachedHousehold).toHaveBeenCalledWith("user_test");
    expect(value).toMatchObject({
      marketCountryCode: "US",
      currencyCode: "USD",
      locale: "en-US",
      planningTimeZone: "America/Phoenix",
      isLegacyDefault: false,
      decimalSeparator: ",",
      uses24HourClock: false,
      firstWeekday: 1,
    });
  });

  it("treats a household cached by an old build as GB", () => {
    mockUseCachedHousehold.mockReturnValue({
      data: { _id: "household_1", name: "Home" },
      isFromCache: true,
      isLoading: false,
    });

    const value = renderMarket((child) => (
      <HouseholdMarketProvider>{child}</HouseholdMarketProvider>
    ));

    expect(value).toMatchObject({
      marketCountryCode: "GB",
      currencyCode: "GBP",
      locale: "en-GB",
      isLegacyDefault: true,
      decimalSeparator: ",",
      uses24HourClock: false,
      firstWeekday: 1,
    });
  });

  it("uses GB while the household is still loading", () => {
    mockUseCachedHousehold.mockReturnValue({
      data: undefined,
      isFromCache: false,
      isLoading: true,
    });

    const value = renderMarket((child) => (
      <HouseholdMarketProvider>{child}</HouseholdMarketProvider>
    ));

    expect(value.currencyCode).toBe("GBP");
    expect(value.isLegacyDefault).toBe(true);
  });
});
