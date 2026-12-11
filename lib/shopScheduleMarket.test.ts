import { calendarWeekdayInitials, shopCalendarMonth } from "./shopSchedule";

// 1 September 2026 is a Tuesday; 1 November 2026 is a Sunday.
describe("the shop calendar's first weekday", () => {
  it("starts a Sunday-first week on Sunday", () => {
    expect(shopCalendarMonth("2026-09", 1).cells.slice(0, 3)).toEqual([
      null,
      null,
      "2026-09-01",
    ]);
    expect(shopCalendarMonth("2026-11", 1).cells[0]).toBe("2026-11-01");
  });

  it("keeps the week starting on Monday by default", () => {
    expect(shopCalendarMonth("2026-09").cells.slice(0, 2)).toEqual([null, "2026-09-01"]);
    expect(shopCalendarMonth("2026-11").cells.indexOf("2026-11-01")).toBe(6);
    expect(shopCalendarMonth("2026-11", 2)).toEqual(shopCalendarMonth("2026-11"));
  });

  it("supports a week that starts on Saturday", () => {
    expect(shopCalendarMonth("2026-09", 7).cells.indexOf("2026-09-01")).toBe(3);
    expect(shopCalendarMonth("2026-11", 7).cells.indexOf("2026-11-01")).toBe(1);
  });

  it("labels the columns from the first weekday", () => {
    expect(calendarWeekdayInitials(1)).toEqual(["S", "M", "T", "W", "T", "F", "S"]);
    expect(calendarWeekdayInitials(2)).toEqual(["M", "T", "W", "T", "F", "S", "S"]);
    expect(calendarWeekdayInitials(7)).toEqual(["S", "S", "M", "T", "W", "T", "F"]);
  });
});
