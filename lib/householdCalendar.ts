/**
 * Calendar months in any IANA time zone, from Intl's zone data. The server
 * uses these to put each trip in its household's own month.
 */

export interface YearMonth {
  year: number;
  /** 0-based: 0 is January. */
  month: number;
}

export interface MonthRange {
  start: number;
  endExclusive: number;
}

const DAY_MS = 24 * 60 * 60 * 1000;

const wallClockFormatters = new Map<string, Intl.DateTimeFormat>();

function wallClockFormatter(timeZone: string): Intl.DateTimeFormat {
  let formatter = wallClockFormatters.get(timeZone);
  if (!formatter) {
    // en-GB, as the app's other zone helpers use: its own clock is 0-23, so
    // the reading holds even on an engine that ignored `hourCycle`.
    formatter = new Intl.DateTimeFormat("en-GB", {
      timeZone,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hourCycle: "h23",
    });
    wallClockFormatters.set(timeZone, formatter);
  }
  return formatter;
}

/** The zone's calendar date and clock at an instant; `month` is 1-12. */
function readZone(timestamp: number, timeZone: string) {
  const parts = wallClockFormatter(timeZone).formatToParts(timestamp);
  const value = (type: Intl.DateTimeFormatPartTypes) =>
    Number(parts.find((part) => part.type === type)?.value);
  return {
    year: value("year"),
    month: value("month"),
    day: value("day"),
    // A 1-24 clock shows 00:30 as 24:30 on the same date: that is hour 0.
    hour: value("hour") % 24,
    minute: value("minute"),
    second: value("second"),
  };
}

/** The zone's clock reading at an instant, expressed as if it were UTC. */
function wallClock(timestamp: number, timeZone: string): number {
  const reading = readZone(timestamp, timeZone);
  return Date.UTC(
    reading.year,
    reading.month - 1,
    reading.day,
    reading.hour,
    reading.minute,
    reading.second,
  );
}

function offsetAt(timestamp: number, timeZone: string): number {
  return wallClock(timestamp, timeZone) - Math.floor(timestamp / 1000) * 1000;
}

/**
 * The first instant of a local date, given its midnight as a wall-clock
 * value. A clock change can repeat midnight, so take the earliest reading;
 * if it skips midnight, the day starts when the clocks jump forward.
 */
function firstInstantOfDay(localMidnight: number, timeZone: string): number {
  // Every real offset lies within a day, so these straddle the start.
  const offsetBefore = offsetAt(localMidnight - DAY_MS, timeZone);
  const offsetAfter = offsetAt(localMidnight + DAY_MS, timeZone);
  const candidates = [localMidnight - offsetBefore, localMidnight - offsetAfter].sort(
    (left, right) => left - right,
  );
  const exact = candidates.find(
    (candidate) => wallClock(candidate, timeZone) === localMidnight,
  );
  return exact ?? localMidnight - offsetBefore;
}

/** A month's span in a zone: from its first instant to the next month's. */
export function getMonthRangeInTimeZone(
  year: number,
  month: number,
  timeZone: string,
): MonthRange {
  return {
    start: firstInstantOfDay(Date.UTC(year, month, 1), timeZone),
    endExclusive: firstInstantOfDay(Date.UTC(year, month + 1, 1), timeZone),
  };
}

/** The month an instant falls in, by the zone's calendar. */
export function getYearMonthInTimeZone(
  timestamp: number,
  timeZone: string,
): YearMonth {
  // The date alone decides the month, whatever the clock reads.
  const { year, month } = readZone(timestamp, timeZone);
  return { year, month: month - 1 };
}

/** The `count` months ending with `latest`, oldest first, with their spans. */
export function getRecentMonthsInTimeZone(
  latest: YearMonth,
  count: number,
  timeZone: string,
): (YearMonth & MonthRange)[] {
  return Array.from({ length: count }, (_, index) => {
    const first = new Date(
      Date.UTC(latest.year, latest.month - (count - 1 - index), 1),
    );
    const year = first.getUTCFullYear();
    const month = first.getUTCMonth();
    return { year, month, ...getMonthRangeInTimeZone(year, month, timeZone) };
  });
}
