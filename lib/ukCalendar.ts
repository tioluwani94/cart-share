import {
  getMonthRangeInTimeZone,
  getYearMonthInTimeZone,
  type MonthRange,
  type YearMonth,
} from "./householdCalendar";

const UK_TIME_ZONE = "Europe/London";

/** @deprecated Use `getMonthRangeInTimeZone` with the household's zone. */
export function getUkMonthRange(year: number, month: number): MonthRange {
  return getMonthRangeInTimeZone(year, month, UK_TIME_ZONE);
}

/** @deprecated Use `getYearMonthInTimeZone` with the household's zone. */
export function getUkYearMonth(timestamp: number): YearMonth {
  return getYearMonthInTimeZone(timestamp, UK_TIME_ZONE);
}
