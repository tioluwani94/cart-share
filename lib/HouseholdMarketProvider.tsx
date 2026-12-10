import { useAuth } from "@clerk/expo";
import { useCalendars, useLocales } from "expo-localization";
import { useMemo, type ReactNode } from "react";
import { useCachedHousehold } from "./useCachedQuery";
import {
  buildHouseholdMarketValue,
  HouseholdMarketContext,
} from "./useHouseholdMarket";

/**
 * Gives every screen the household's market from the cached household, so it
 * works offline, plus this iPhone's settings, which re-render when changed.
 * Mount it above `BottomSheetModalProvider`: sheet modals render at that
 * provider's host and read context from there.
 */
export function HouseholdMarketProvider({ children }: { children: ReactNode }) {
  const { userId } = useAuth();
  const { data: household } = useCachedHousehold(userId);
  const [deviceLocale] = useLocales();
  const [deviceCalendar] = useCalendars();

  const marketCountryCode = household?.marketCountryCode;
  const currencyCode = household?.currencyCode;
  const locale = household?.locale;
  const planningTimeZone = household?.planningTimeZone;
  const decimalSeparator = deviceLocale?.decimalSeparator;
  const uses24HourClock = deviceCalendar?.uses24hourClock;
  const firstWeekday = deviceCalendar?.firstWeekday;

  const value = useMemo(
    () =>
      buildHouseholdMarketValue(
        { marketCountryCode, currencyCode, locale, planningTimeZone },
        { decimalSeparator, uses24HourClock, firstWeekday },
      ),
    [
      marketCountryCode,
      currencyCode,
      locale,
      planningTimeZone,
      decimalSeparator,
      uses24HourClock,
      firstWeekday,
    ],
  );

  return (
    <HouseholdMarketContext.Provider value={value}>
      {children}
    </HouseholdMarketContext.Provider>
  );
}
