import { resolveHouseholdMarket, type CurrencyCode } from "./markets";
import {
  QUIET_HOURS_END_MINUTES,
  QUIET_HOURS_START_MINUTES,
} from "./notificationSchedule";

/**
 * Shared by the app and Convex: no React Native or Expo imports here.
 * Screens pass the household market (`useHouseholdMarket`); the defaults
 * below are the legacy GB household's, from the one resolver.
 */
const LEGACY_MARKET = resolveHouseholdMarket(null);

export interface MarketFormattingContext {
  locale: string;
  currency: string;
  timeZone: string;
}

/** Money is always formatted in its own market's locale and currency. */
export interface MoneyContext {
  locale: string;
  currencyCode: CurrencyCode;
}

export interface MoneyInputOptions {
  /** The iPhone's decimal separator. "," means comma-decimal; anything else is ".". */
  decimalSeparator?: string;
}

export interface TimeOfDayContext {
  locale: string;
  uses24HourClock: boolean;
}

type DateFormattingOptions = Partial<
  Pick<MarketFormattingContext, "locale" | "timeZone">
>;

function dateContext(options?: DateFormattingOptions) {
  return {
    locale: options?.locale ?? LEGACY_MARKET.locale,
    timeZone: options?.timeZone ?? LEGACY_MARKET.planningTimeZone,
  };
}

export function formatMoneyFromMinorUnits(
  minorUnits: number,
  options: Pick<MarketFormattingContext, "locale" | "currency">,
): string {
  return new Intl.NumberFormat(options.locale, {
    style: "currency",
    currency: options.currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(minorUnits / 100);
}

/** Amounts in minor units of the household currency (`*Pence` fields, D2). */
export function formatMoney(minorUnits: number, context: MoneyContext): string {
  return formatMoneyFromMinorUnits(minorUnits, {
    locale: context.locale,
    currency: context.currencyCode,
  });
}

/** Whole units on chart axes, compact from 1,000 (e.g. "$1.2K"). */
export function formatChartMoney(
  minorUnits: number,
  context: MoneyContext,
): string {
  const compact = Math.abs(minorUnits) >= 100_000;
  return new Intl.NumberFormat(context.locale, {
    style: "currency",
    currency: context.currencyCode,
    notation: compact ? "compact" : "standard",
    minimumFractionDigits: 0,
    maximumFractionDigits: compact ? 1 : 0,
  }).format(minorUnits / 100);
}

const CURRENCY_SYMBOLS: Readonly<Record<CurrencyCode, string>> = {
  GBP: "£",
  EUR: "€",
  USD: "$",
  AUD: "$",
  NZD: "$",
  CAD: "$",
};

/** The symbol each currency shows in its own market. */
export function currencySymbol(currencyCode: CurrencyCode): string {
  return CURRENCY_SYMBOLS[currencyCode];
}

function inputDecimalSeparator(options?: MoneyInputOptions): "." | "," {
  return options?.decimalSeparator === "," ? "," : ".";
}

/**
 * Formats a partially entered amount without forcing trailing decimals.
 * On a decimal-point iPhone it groups thousands with ","; on a comma-decimal
 * iPhone "," is the decimal mark, "." is dropped and nothing is inserted.
 */
export function formatMoneyInput(
  value: string,
  options?: MoneyInputOptions,
): string {
  const separator = inputDecimalSeparator(options);
  const sanitized = value.replace(
    separator === "," ? /[^0-9,]/g : /[^0-9.]/g,
    "",
  );
  if (!sanitized) return "";

  const hasDecimal = sanitized.includes(separator);
  const [rawWhole = "", ...fractionParts] = sanitized.split(separator);
  const normalizedWhole = rawWhole.replace(/^0+(?=\d)/, "") || "0";
  const whole =
    separator === ","
      ? normalizedWhole
      : normalizedWhole.replace(/\B(?=(\d{3})+(?!\d))/g, ",");

  if (!hasDecimal) return whole;

  const fraction = fractionParts.join("").slice(0, 2);
  return `${whole}${separator}${fraction}`;
}

/**
 * Reads an entered amount as minor units. The iPhone's decimal separator is
 * the decimal mark and the other mark is treated as grouping, so "12,50" on a
 * comma-decimal iPhone is 1250, not 125000.
 */
export function parseMoneyInput(
  value: string,
  options?: MoneyInputOptions,
): number | null {
  const separator = inputDecimalSeparator(options);
  const normalized = value.replace(
    separator === "," ? /[^0-9,]/g : /[^0-9.]/g,
    "",
  );
  if (!normalized || normalized.split(separator).length > 2) return null;
  const amount = Number.parseFloat(normalized.replace(",", "."));
  if (!Number.isFinite(amount) || amount < 0) return null;
  return Math.round(amount * 100);
}

/** An editable amount for a prefill, e.g. "45.67", or "45,67" on a comma-decimal iPhone. */
export function minorUnitsToInput(
  minorUnits: number,
  options?: MoneyInputOptions,
): string {
  const value = (minorUnits / 100).toFixed(2);
  return inputDecimalSeparator(options) === "," ? value.replace(".", ",") : value;
}

/**
 * Rewrites text typed with one decimal mark for another, so changing the
 * iPhone's number format keeps the amount: "1,234.50" becomes "1234,50".
 */
export function switchMoneyInputDecimalMark(
  value: string,
  from: "." | ",",
  to: "." | ",",
): string {
  if (from === to) return value;
  // In the old format the new mark could only be grouping, so drop it first.
  return value.split(to).join("").replace(from, to);
}

/**
 * Reads a typed quantity, accepting "1,5" on a comma-decimal iPhone. Like
 * Number(), it gives NaN for text that isn't a number.
 */
export function parseQuantityInput(
  value: string,
  options?: MoneyInputOptions,
): number {
  const text = value.trim();
  return Number(
    inputDecimalSeparator(options) === "," ? text.replace(",", ".") : text,
  );
}

/** A saved quantity for editing, e.g. 1.5 → "1,5" on a comma-decimal iPhone. */
export function quantityToInput(
  quantity: number,
  options?: MoneyInputOptions,
): string {
  const text = String(quantity);
  return inputDecimalSeparator(options) === "," ? text.replace(".", ",") : text;
}

/** @deprecated GB only; use `formatMoney` with the household market. */
export function formatCurrencyFromPence(pence: number): string {
  return formatMoney(pence, LEGACY_MARKET);
}

/** @deprecated GB only; use `formatChartMoney` with the household market. */
export function formatChartCurrencyFromPence(pence: number): string {
  return formatChartMoney(pence, LEGACY_MARKET);
}

/** @deprecated Decimal point only; use `formatMoneyInput` with the iPhone's separator. */
export function formatCurrencyInput(value: string): string {
  return formatMoneyInput(value);
}

/** @deprecated Decimal point only; use `parseMoneyInput` with the iPhone's separator. */
export function parseCurrencyInputToPence(value: string): number | null {
  return parseMoneyInput(value);
}

/**
 * Hour options for a wall-clock time. A 24-hour clock keeps two-digit hours
 * ("09:00", as the UK shows today); a 12-hour clock drops the leading zero
 * ("9:00 AM").
 */
export function timeOfDayFormatOptions(
  uses24HourClock: boolean,
): Intl.DateTimeFormatOptions {
  return uses24HourClock
    ? { hour: "2-digit", minute: "2-digit", hourCycle: "h23" }
    : { hour: "numeric", minute: "2-digit", hourCycle: "h12" };
}

/** A local wall-clock time given as minutes after midnight, e.g. 1080 → "18:00" or "6:00 PM". */
export function formatTimeOfDay(
  minutesLocal: number,
  context: TimeOfDayContext,
): string {
  return new Intl.DateTimeFormat(context.locale, {
    ...timeOfDayFormatOptions(context.uses24HourClock),
    timeZone: "UTC",
  }).format(Date.UTC(2000, 0, 1, 0, minutesLocal));
}

/** The notification quiet hours, e.g. "20:00–08:00" or "8:00 PM–8:00 AM". */
export function formatQuietHours(context: TimeOfDayContext): string {
  return `${formatTimeOfDay(QUIET_HOURS_START_MINUTES, context)}–${formatTimeOfDay(
    QUIET_HOURS_END_MINUTES,
    context,
  )}`;
}

/** Offered zones whose last IANA segment isn't the place name people use. */
const TIME_ZONE_PLACE_NAMES: Readonly<Record<string, string>> = {
  "America/St_Johns": "St John's",
  "Pacific/Chatham": "Chatham Islands",
};

/** A zone as a place name, e.g. "Europe/London" → "London". */
export function formatTimeZoneName(timeZone: string): string {
  const known = TIME_ZONE_PLACE_NAMES[timeZone];
  if (known) return known;
  const place = timeZone.split("/").pop() ?? timeZone;
  return place.replace(/_/g, " ").trim() || timeZone;
}

export function formatDate(
  timestamp: number,
  options?: DateFormattingOptions,
): string {
  const context = dateContext(options);
  return new Intl.DateTimeFormat(context.locale, {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: context.timeZone,
  }).format(timestamp);
}

export function formatDateWithWeekday(
  timestamp: number,
  options?: DateFormattingOptions,
): string {
  const context = dateContext(options);
  return new Intl.DateTimeFormat(context.locale, {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: context.timeZone,
  }).format(timestamp);
}

export function formatMonthName(
  timestamp: number,
  options?: DateFormattingOptions,
): string {
  const context = dateContext(options);
  return new Intl.DateTimeFormat(context.locale, {
    month: "long",
    timeZone: context.timeZone,
  }).format(timestamp);
}

/**
 * A month's name in a locale, e.g. "Feb" or "February". `month` is 0-based,
 * as the session queries return it; mid-month UTC keeps any zone out of it.
 */
export function formatMonthLabel(
  year: number,
  month: number,
  options: { locale: string; style: "short" | "long" },
): string {
  return new Intl.DateTimeFormat(options.locale, {
    month: options.style,
    timeZone: "UTC",
  }).format(Date.UTC(year, month, 15));
}

export function formatMonthShort(
  timestamp: number,
  options?: DateFormattingOptions,
): string {
  const context = dateContext(options);
  return new Intl.DateTimeFormat(context.locale, {
    month: "short",
    timeZone: context.timeZone,
  }).format(timestamp);
}

function calendarSerial(timestamp: number, timeZone: string): number {
  const parts = new Intl.DateTimeFormat("en-GB", {
    year: "numeric",
    month: "numeric",
    day: "numeric",
    timeZone,
  }).formatToParts(timestamp);
  const part = (type: "year" | "month" | "day") =>
    Number(parts.find((entry) => entry.type === type)?.value);
  return Date.UTC(part("year"), part("month") - 1, part("day"));
}

export function formatFriendlyDate(
  timestamp: number,
  nowTimestamp = Date.now(),
  options?: DateFormattingOptions,
): string {
  const context = dateContext(options);
  const diffDays = Math.round(
    (calendarSerial(nowTimestamp, context.timeZone) -
      calendarSerial(timestamp, context.timeZone)) /
      (24 * 60 * 60 * 1000),
  );

  if (diffDays === 0) return "Today";
  if (diffDays === 1) return "Yesterday";

  if (diffDays > 1 && diffDays < 7) {
    const weekday = new Intl.DateTimeFormat(context.locale, {
      weekday: "long",
      timeZone: context.timeZone,
    }).format(timestamp);
    return `Last ${weekday}`;
  }

  return formatDate(timestamp, context);
}

export function createMarketFormatters(context: MarketFormattingContext) {
  return {
    money: (minorUnits: number) =>
      formatMoneyFromMinorUnits(minorUnits, context),
    date: (timestamp: number) => formatDate(timestamp, context),
    dateWithWeekday: (timestamp: number) =>
      formatDateWithWeekday(timestamp, context),
    friendlyDate: (timestamp: number, nowTimestamp = Date.now()) =>
      formatFriendlyDate(timestamp, nowTimestamp, context),
  };
}
