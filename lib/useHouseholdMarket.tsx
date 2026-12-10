import { createContext, useContext } from "react";
import {
  MARKETS,
  resolveHouseholdMarket,
  type FirstWeekday,
  type ResolvedHouseholdMarket,
  type StoredHouseholdMarket,
} from "./markets";

/**
 * The household's market plus this iPhone's own number and clock settings.
 * D7: the clock and week start follow the iPhone, falling back to the market.
 */
export interface HouseholdMarketValue extends ResolvedHouseholdMarket {
  /** The iPhone's decimal separator; "." when unknown or unsupported. */
  decimalSeparator: "." | ",";
  uses24HourClock: boolean;
  firstWeekday: FirstWeekday;
}

/** iPhone settings as expo-localization reports them; any may be missing. */
export interface DeviceFormatSettings {
  decimalSeparator?: string | null;
  uses24HourClock?: boolean | null;
  firstWeekday?: number | null;
}

function isFirstWeekday(value: unknown): value is FirstWeekday {
  return (
    typeof value === "number" &&
    Number.isInteger(value) &&
    value >= 1 &&
    value <= 7
  );
}

export function buildHouseholdMarketValue(
  household: StoredHouseholdMarket | null | undefined,
  device?: DeviceFormatSettings,
): HouseholdMarketValue {
  const resolved = resolveHouseholdMarket(household);
  const market = MARKETS[resolved.marketCountryCode];
  return {
    ...resolved,
    decimalSeparator: device?.decimalSeparator === "," ? "," : ".",
    uses24HourClock:
      typeof device?.uses24HourClock === "boolean"
        ? device.uses24HourClock
        : market.uses24HourClock,
    firstWeekday: isFirstWeekday(device?.firstWeekday)
      ? device.firstWeekday
      : market.firstWeekday,
  };
}

/**
 * Outside the app's provider (an isolated render or a test) screens keep the
 * legacy GB household's formatting, with the market's own clock and week
 * start, rather than reading the iPhone.
 */
const LEGACY_HOUSEHOLD_MARKET = Object.freeze(buildHouseholdMarketValue(null));

export const HouseholdMarketContext =
  createContext<HouseholdMarketValue | null>(null);

/** How the current household's money, dates and times should look. */
export function useHouseholdMarket(): HouseholdMarketValue {
  return useContext(HouseholdMarketContext) ?? LEGACY_HOUSEHOLD_MARKET;
}
