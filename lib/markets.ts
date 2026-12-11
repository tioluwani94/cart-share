/**
 * Household markets: which countries OurPantry supports and what each one
 * implies for money, dates and receipts.
 *
 * Shared by Convex and the app, so this file must not import React Native or
 * Expo modules. The app reads iPhone settings elsewhere and passes them in.
 *
 * Stored money fields keep their `*Pence` names (owner decision D2); they hold
 * minor units of the household currency, which has two decimals in every
 * market here.
 */

export type MarketCode = "GB" | "US" | "AU" | "NZ" | "IE" | "CA";
export type CurrencyCode = "GBP" | "USD" | "AUD" | "NZD" | "EUR" | "CAD";
/** 1 = Sunday … 7 = Saturday, matching expo-localization's `Weekday`. */
export type FirstWeekday = 1 | 2 | 3 | 4 | 5 | 6 | 7;

export interface HouseholdMarket {
  marketCountryCode: MarketCode;
  currencyCode: CurrencyCode;
  locale: string;
  planningTimeZone: string;
}

export interface ResolvedHouseholdMarket extends HouseholdMarket {
  /**
   * True when a stored field was missing, unusable or inconsistent with the
   * market, so a default stands in. New code must not treat it as a choice.
   */
  isLegacyDefault: boolean;
}

/** The optional strings a `households` row may carry. */
export type StoredHouseholdMarket = Partial<
  Record<keyof HouseholdMarket, string>
>;

export interface MarketDefinition {
  currencyCode: CurrencyCode;
  locale: string;
  defaultTimeZone: string;
  offeredTimeZones: readonly string[];
  /** CLDR default; the iPhone's own setting takes precedence (D7). */
  firstWeekday: FirstWeekday;
  /** CLDR default; the iPhone's own setting takes precedence (D7). */
  uses24HourClock: boolean;
  currencyUnits: { major: string; minor: string };
  /** Shelf prices exclude sales tax, which is added at the till. */
  taxAddedAtRegister: boolean;
  /** Whether a new household may be created in this market. */
  enabled: boolean;
}

export const DEFAULT_MARKET_CODE: MarketCode = "GB";

export const MARKETS: Readonly<Record<MarketCode, MarketDefinition>> =
  Object.freeze({
    GB: {
      currencyCode: "GBP",
      locale: "en-GB",
      defaultTimeZone: "Europe/London",
      offeredTimeZones: ["Europe/London"],
      firstWeekday: 2,
      uses24HourClock: true,
      currencyUnits: { major: "pounds", minor: "pence" },
      taxAddedAtRegister: false,
      enabled: true,
    },
    US: {
      currencyCode: "USD",
      locale: "en-US",
      defaultTimeZone: "America/New_York",
      offeredTimeZones: [
        "America/New_York",
        "America/Chicago",
        "America/Denver",
        "America/Phoenix",
        "America/Los_Angeles",
        "America/Anchorage",
        "Pacific/Honolulu",
      ],
      firstWeekday: 1,
      uses24HourClock: false,
      currencyUnits: { major: "dollars", minor: "cents" },
      taxAddedAtRegister: true,
      enabled: false,
    },
    AU: {
      currencyCode: "AUD",
      locale: "en-AU",
      defaultTimeZone: "Australia/Sydney",
      offeredTimeZones: [
        "Australia/Sydney",
        "Australia/Melbourne",
        "Australia/Hobart",
        "Australia/Brisbane",
        "Australia/Adelaide",
        "Australia/Darwin",
        "Australia/Perth",
      ],
      firstWeekday: 2,
      uses24HourClock: false,
      currencyUnits: { major: "dollars", minor: "cents" },
      taxAddedAtRegister: false,
      enabled: false,
    },
    NZ: {
      currencyCode: "NZD",
      locale: "en-NZ",
      defaultTimeZone: "Pacific/Auckland",
      offeredTimeZones: ["Pacific/Auckland", "Pacific/Chatham"],
      firstWeekday: 2,
      uses24HourClock: false,
      currencyUnits: { major: "dollars", minor: "cents" },
      taxAddedAtRegister: false,
      enabled: false,
    },
    IE: {
      currencyCode: "EUR",
      locale: "en-IE",
      defaultTimeZone: "Europe/Dublin",
      offeredTimeZones: ["Europe/Dublin"],
      firstWeekday: 2,
      uses24HourClock: true,
      currencyUnits: { major: "euros", minor: "cent" },
      taxAddedAtRegister: false,
      enabled: false,
    },
    CA: {
      currencyCode: "CAD",
      locale: "en-CA",
      defaultTimeZone: "America/Toronto",
      offeredTimeZones: [
        "America/St_Johns",
        "America/Halifax",
        "America/Toronto",
        "America/Winnipeg",
        "America/Regina",
        "America/Edmonton",
        "America/Vancouver",
        "America/Whitehorse",
      ],
      firstWeekday: 1,
      uses24HourClock: false,
      currencyUnits: { major: "dollars", minor: "cents" },
      taxAddedAtRegister: true,
      enabled: false,
    },
  });

export function isMarketCode(value: unknown): value is MarketCode {
  return (
    typeof value === "string" &&
    Object.prototype.hasOwnProperty.call(MARKETS, value)
  );
}

export function isMarketEnabled(code: MarketCode): boolean {
  return MARKETS[code].enabled;
}

/**
 * True for an IANA zone the runtime's time-zone data knows. Offsets such as
 * "+01:00" are refused because they ignore daylight saving.
 */
export function isValidTimeZone(
  timeZone: string | null | undefined,
): timeZone is string {
  if (typeof timeZone !== "string" || timeZone.length === 0) return false;
  if (timeZone.trim() !== timeZone || /^[+-]/.test(timeZone)) return false;
  try {
    new Intl.DateTimeFormat("en-US", { timeZone });
    return true;
  } catch {
    return false;
  }
}

/** Maps an iPhone region code, such as "US", to a supported market. */
export function marketFromRegion(
  regionCode: string | null | undefined,
): MarketCode | null {
  if (typeof regionCode !== "string") return null;
  const code = regionCode.trim().toUpperCase();
  return isMarketCode(code) ? code : null;
}

/**
 * The one way to read a household's market. Currency and locale always come
 * from the market; a missing or unusable field falls back to GB or the
 * market's default zone and is flagged.
 */
export function resolveHouseholdMarket(
  household: StoredHouseholdMarket | null | undefined,
): ResolvedHouseholdMarket {
  const stored = household ?? {};
  const marketCountryCode = isMarketCode(stored.marketCountryCode)
    ? stored.marketCountryCode
    : DEFAULT_MARKET_CODE;
  const market = MARKETS[marketCountryCode];
  const planningTimeZone = isValidTimeZone(stored.planningTimeZone)
    ? stored.planningTimeZone
    : market.defaultTimeZone;

  return {
    marketCountryCode,
    currencyCode: market.currencyCode,
    locale: market.locale,
    planningTimeZone,
    isLegacyDefault:
      stored.marketCountryCode !== marketCountryCode ||
      stored.currencyCode !== market.currencyCode ||
      stored.locale !== market.locale ||
      stored.planningTimeZone !== planningTimeZone,
  };
}

export const HOUSEHOLD_MARKET_FIELDS = [
  "marketCountryCode",
  "currencyCode",
  "locale",
  "planningTimeZone",
] as const satisfies readonly (keyof HouseholdMarket)[];

/**
 * The market fields a household row lacks or stores in a form the resolver
 * replaces with a default, such as a blank or misspelt zone.
 */
export function missingMarketFields(
  household: StoredHouseholdMarket | null | undefined,
): (keyof HouseholdMarket)[] {
  const stored = household ?? {};
  const resolved = resolveHouseholdMarket(household);
  return HOUSEHOLD_MARKET_FIELDS.filter(
    (field) => stored[field] !== resolved[field],
  );
}

/**
 * The market fields activation should write: only those the household lacks
 * or stores in an unusable form.
 * A missing zone takes the activating iPhone's when usable, else the market's
 * default.
 */
export function marketFieldsToFill(
  household: StoredHouseholdMarket | null | undefined,
  deviceTimeZone: string | null | undefined,
): Partial<HouseholdMarket> {
  const resolved = resolveHouseholdMarket(household);
  const fillValues: HouseholdMarket = {
    marketCountryCode: resolved.marketCountryCode,
    currencyCode: resolved.currencyCode,
    locale: resolved.locale,
    planningTimeZone: isValidTimeZone(deviceTimeZone)
      ? deviceTimeZone
      : MARKETS[resolved.marketCountryCode].defaultTimeZone,
  };
  const fields: Partial<HouseholdMarket> = {};
  for (const field of missingMarketFields(household)) {
    Object.assign(fields, { [field]: fillValues[field] });
  }
  return fields;
}

/**
 * Arguments for `households.create` from the iPhone's region and zone. A
 * region whose market isn't enabled creates a GB household, because there is
 * no country selector while GB is the only enabled market (D4).
 */
export function newHouseholdMarketArgs(
  device: { regionCode?: string | null; timeZone?: string | null },
  isEnabled: (code: MarketCode) => boolean = isMarketEnabled,
): { marketCountryCode: MarketCode; planningTimeZone?: string } {
  const regionMarket = marketFromRegion(device.regionCode);
  const marketCountryCode =
    regionMarket && isEnabled(regionMarket)
      ? regionMarket
      : DEFAULT_MARKET_CODE;

  return isValidTimeZone(device.timeZone)
    ? { marketCountryCode, planningTimeZone: device.timeZone }
    : { marketCountryCode };
}

/**
 * Money writes and queued item prices name the currency the amount was typed
 * in, so the server can refuse one typed while the screen showed another
 * currency (D6). Before markets every amount was in pounds, so an amount sent
 * without a currency means pounds: UK screens send none, exactly as older
 * builds do, and every other currency is named.
 */
const UNNAMED_CURRENCY_CODE: CurrencyCode =
  MARKETS[DEFAULT_MARKET_CODE].currencyCode;

/** The currency to send with an amount typed while `currencyCode` was shown. */
export function currencyToSend(
  currencyCode: CurrencyCode,
): CurrencyCode | undefined {
  return currencyCode === UNNAMED_CURRENCY_CODE ? undefined : currencyCode;
}

/** The currency an amount was typed in, from the currency sent with it. */
export function currencyTypedIn(sent: string | undefined): string {
  return sent ?? UNNAMED_CURRENCY_CODE;
}

/**
 * The field to spread into a write that may carry an amount: the currency it
 * was typed in, or nothing when no amount is sent or the currency is pounds.
 * Clearing an amount needs no currency.
 */
export function amountCurrencyField(
  amount: number | null | undefined,
  currencyCode: CurrencyCode,
): { expectedCurrencyCode?: CurrencyCode } {
  const sent = typeof amount === "number" ? currencyToSend(currencyCode) : undefined;
  return sent ? { expectedCurrencyCode: sent } : {};
}
