import {
  getMonthRangeInTimeZone,
  getRecentMonthsInTimeZone,
  getYearMonthInTimeZone,
} from "./householdCalendar";

const MINUTE = 60_000;
const HOUR = 60 * MINUTE;

const supportedTimeZones = (
  Intl as unknown as { supportedValuesOf(key: "timeZone"): string[] }
).supportedValuesOf("timeZone");

const dateFormatters = new Map<string, Intl.DateTimeFormat>();

/** The local calendar date of an instant, e.g. [2027, 3, 1] for 1 March 2027. */
function localDate(timestamp: number, timeZone: string): [number, number, number] {
  let formatter = dateFormatters.get(timeZone);
  if (!formatter) {
    formatter = new Intl.DateTimeFormat("en-US", {
      timeZone,
      year: "numeric",
      month: "numeric",
      day: "numeric",
    });
    dateFormatters.set(timeZone, formatter);
  }
  const parts = formatter.formatToParts(timestamp);
  const value = (type: string) => Number(parts.find((part) => part.type === type)?.value);
  return [value("year"), value("month"), value("day")];
}

function isEarlierDate(left: [number, number, number], right: [number, number, number]) {
  for (let index = 0; index < 3; index += 1) {
    if (left[index] !== right[index]) return left[index] < right[index];
  }
  return false;
}

describe("month ranges in a household's zone", () => {
  it("starts every month on the 1st in every zone, 2026–2030", () => {
    const failures: string[] = [];
    for (const timeZone of supportedTimeZones) {
      for (let year = 2026; year <= 2030; year += 1) {
        for (let month = 0; month < 12; month += 1) {
          const { start, endExclusive } = getMonthRangeInTimeZone(year, month, timeZone);
          const label = `${timeZone} ${year}-${month + 1}`;
          const first = localDate(start, timeZone);
          if (first.join("-") !== `${year}-${month + 1}-1`) {
            failures.push(`${label}: starts on ${first.join("-")}`);
          }
          if (!isEarlierDate(localDate(start - MINUTE, timeZone), first)) {
            failures.push(`${label}: a minute before the start is not an earlier day`);
          }
          if (endExclusive !== getMonthRangeInTimeZone(year, month + 1, timeZone).start) {
            failures.push(`${label}: does not end where the next month starts`);
          }
        }
      }
    }
    expect(supportedTimeZones.length).toBeGreaterThan(300);
    expect(failures).toEqual([]);
  });

  it("starts a month whose midnight a clock change skips or repeats on the 1st", () => {
    // In Node 23.5's zone data, Asuncion skips midnight on 1 October 2028 (a
    // two-pass guess lands on 30 September) and Havana repeats it on
    // 1 November 2026. If newer data drops these changes, they become
    // ordinary months and the checks still hold.
    const cases: [string, number, number][] = [
      ["America/Asuncion", 2028, 9],
      ["America/Havana", 2026, 10],
    ];
    for (const [timeZone, year, month] of cases) {
      const { start } = getMonthRangeInTimeZone(year, month, timeZone);
      expect(localDate(start, timeZone)).toEqual([year, month + 1, 1]);
      expect(isEarlierDate(localDate(start - MINUTE, timeZone), [year, month + 1, 1])).toBe(true);
    }
  });

  it("keeps the London results", () => {
    expect(getMonthRangeInTimeZone(2026, 3, "Europe/London")).toEqual({
      start: Date.UTC(2026, 2, 31, 23),
      endExclusive: Date.UTC(2026, 3, 30, 23),
    });
    expect(getMonthRangeInTimeZone(2026, 9, "Europe/London")).toEqual({
      start: Date.UTC(2026, 8, 30, 23),
      endExclusive: Date.UTC(2026, 10, 1, 0),
    });
  });

  // Plan §8.1, computed with Node 23.5, ICU 76.1, tzdata 2024b. Months are 0-based.
  const vectors: [string, number, string, string, number][] = [
    ["America/New_York", 2, "2027-03-01T05:00Z", "2027-04-01T04:00Z", 743],
    ["America/New_York", 10, "2027-11-01T04:00Z", "2027-12-01T05:00Z", 721],
    ["America/Phoenix", 2, "2027-03-01T07:00Z", "2027-04-01T07:00Z", 744],
    ["Pacific/Honolulu", 0, "2027-01-01T10:00Z", "2027-02-01T10:00Z", 744],
    ["America/St_Johns", 2, "2027-03-01T03:30Z", "2027-04-01T02:30Z", 743],
    ["America/Regina", 2, "2027-03-01T06:00Z", "2027-04-01T06:00Z", 744],
    ["Australia/Sydney", 3, "2027-03-31T13:00Z", "2027-04-30T14:00Z", 721],
    ["Australia/Sydney", 9, "2027-09-30T14:00Z", "2027-10-31T13:00Z", 743],
    ["Australia/Brisbane", 9, "2027-09-30T14:00Z", "2027-10-31T14:00Z", 744],
    ["Australia/Adelaide", 9, "2027-09-30T14:30Z", "2027-10-31T13:30Z", 743],
    ["Australia/Lord_Howe", 9, "2027-09-30T13:30Z", "2027-10-31T13:00Z", 743.5],
    ["Pacific/Auckland", 3, "2027-03-31T11:00Z", "2027-04-30T12:00Z", 721],
    ["Pacific/Auckland", 9, "2027-09-30T11:00Z", "2027-10-31T11:00Z", 744],
    ["Pacific/Chatham", 9, "2027-09-30T10:15Z", "2027-10-31T10:15Z", 744],
    ["Europe/Dublin", 3, "2027-03-31T23:00Z", "2027-04-30T23:00Z", 720],
  ];

  it.each(vectors)("%s, month %i of 2027", (timeZone, month, start, end, hours) => {
    const range = getMonthRangeInTimeZone(2027, month, timeZone);
    expect(range).toEqual({ start: Date.parse(start), endExclusive: Date.parse(end) });
    expect((range.endExclusive - range.start) / HOUR).toBe(hours);
  });

  it("rolls an out-of-range month into the next year", () => {
    expect(getMonthRangeInTimeZone(2026, 12, "America/New_York")).toEqual(
      getMonthRangeInTimeZone(2027, 0, "America/New_York"),
    );
  });
});

describe("which month an instant belongs to", () => {
  it("puts an early-morning UTC trip in the household's own month", () => {
    const instant = Date.parse("2027-03-01T06:30:00Z");
    expect(getYearMonthInTimeZone(instant, "America/Phoenix")).toEqual({ year: 2027, month: 1 });
    expect(getYearMonthInTimeZone(instant, "Europe/London")).toEqual({ year: 2027, month: 2 });
  });

  it("puts a late-evening UTC trip in the next month in Sydney", () => {
    const instant = Date.parse("2027-02-28T22:00:00Z");
    expect(getYearMonthInTimeZone(instant, "Australia/Sydney")).toEqual({ year: 2027, month: 2 });
    expect(getYearMonthInTimeZone(instant, "Europe/London")).toEqual({ year: 2027, month: 1 });
  });

  it("reads midnight shown as 24:00 as the start of that day", () => {
    // Asked for a 0-23 clock, an engine could still show 00:30 as "24:30" on
    // the same date, as the 1-24 clock does.
    const formatToParts = Intl.DateTimeFormat.prototype.formatToParts;
    const spy = jest
      .spyOn(Intl.DateTimeFormat.prototype, "formatToParts")
      .mockImplementation(function (this: Intl.DateTimeFormat, date?: Date | number) {
        return formatToParts
          .call(this, date)
          .map((part) =>
            part.type === "hour" && Number(part.value) === 0 ? { ...part, value: "24" } : part,
          );
      });
    try {
      // 00:30 on 28 February 2027 in Los Angeles.
      const instant = Date.parse("2027-02-28T08:30:00Z");
      expect(getYearMonthInTimeZone(instant, "America/Los_Angeles")).toEqual({
        year: 2027,
        month: 1,
      });
      expect(getMonthRangeInTimeZone(2027, 2, "America/Los_Angeles")).toEqual({
        start: Date.parse("2027-03-01T08:00:00Z"),
        endExclusive: Date.parse("2027-04-01T07:00:00Z"),
      });
    } finally {
      spy.mockRestore();
    }
  });

  it("counts a month's start in that month and its end in the next", () => {
    const { start, endExclusive } = getMonthRangeInTimeZone(2027, 2, "America/New_York");
    expect(getYearMonthInTimeZone(start, "America/New_York")).toEqual({ year: 2027, month: 2 });
    expect(getYearMonthInTimeZone(start - 1, "America/New_York")).toEqual({ year: 2027, month: 1 });
    expect(getYearMonthInTimeZone(endExclusive, "America/New_York")).toEqual({ year: 2027, month: 3 });
  });
});

describe("recent months", () => {
  it("lists six contiguous months, oldest first, across a new year", () => {
    const months = getRecentMonthsInTimeZone({ year: 2027, month: 1 }, 6, "America/New_York");
    expect(months.map(({ year, month }) => [year, month])).toEqual([
      [2026, 8],
      [2026, 9],
      [2026, 10],
      [2026, 11],
      [2027, 0],
      [2027, 1],
    ]);
    months.forEach((entry, index) => {
      expect(entry.start).toBe(getMonthRangeInTimeZone(entry.year, entry.month, "America/New_York").start);
      if (index > 0) expect(entry.start).toBe(months[index - 1].endExclusive);
    });
    expect(months[5].endExclusive).toBe(Date.parse("2027-03-01T05:00:00Z"));
  });
});
