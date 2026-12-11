import {
  moveShopCalendarMonth,
  shopCalendarMonth,
  shopScheduleFields,
  shopScheduleTimestamp,
} from "./shopSchedule";

describe("shopping calendar", () => {
  it("round trips in the household zone rather than the device zone", () => {
    const timestamp = shopScheduleTimestamp(
      "2026-09-12",
      "10:30",
      "Europe/London",
    );
    expect(timestamp).toBe(Date.parse("2026-09-12T09:30:00Z"));
    expect(shopScheduleFields(timestamp!, "Europe/London")).toEqual({
      date: "2026-09-12",
      time: "10:30",
    });
    expect(
      shopScheduleTimestamp("2026-12-31", "23:45", "America/New_York"),
    ).toBe(Date.parse("2027-01-01T04:45:00Z"));
  });
  it.each([
    ["2026-02-30", "10:30"],
    ["2026-09-12", "24:00"],
    ["2026-09-12", "10:60"],
    ["2026-09-12", "noon"],
    ["2026-03-29", "01:30"],
  ])(
    "rejects invalid dates and nonexistent DST clocks: %s %s",
    (date, time) => {
      expect(shopScheduleTimestamp(date, time, "Europe/London")).toBeNull();
    },
  );
  it("handles Monday-first grids, leap years and year boundaries", () => {
    const september = shopCalendarMonth("2026-09");
    expect(september.cells[0]).toBeNull();
    expect(september.cells[1]).toBe("2026-09-01");
    expect(shopCalendarMonth("2028-02").cells.filter(Boolean)).toHaveLength(29);
    expect(moveShopCalendarMonth("2026-12", 1)).toBe("2027-01");
    expect(moveShopCalendarMonth("2027-01", -1)).toBe("2026-12");
  });

  it("starts the week on Sunday when the iPhone or market says so (plan §8.1)", () => {
    // 1 August 2027 is a Sunday.
    expect(shopCalendarMonth("2027-08", 1).cells[0]).toBe("2027-08-01");
    expect(shopCalendarMonth("2027-08").cells.slice(0, 7)).toEqual([
      null,
      null,
      null,
      null,
      null,
      null,
      "2027-08-01",
    ]);
  });

  it.each([
    ["America/New_York", "2027-03-14", "02:30"],
    ["Australia/Sydney", "2027-10-03", "02:15"],
    ["Australia/Lord_Howe", "2027-10-03", "02:15"],
  ])("refuses a shop time that %s's clocks skip, %s at %s", (timeZone, date, time) => {
    expect(shopScheduleTimestamp(date, time, timeZone)).toBeNull();
  });

  it("takes the first of a time that clocks repeat", () => {
    expect(shopScheduleTimestamp("2027-11-07", "01:30", "America/New_York")).toBe(
      Date.UTC(2027, 10, 7, 5, 30),
    );
  });
});
