import { nextLocalDeliveryTime, nextActivityDeliveryTime } from "./notificationSchedule";

describe("nextLocalDeliveryTime", () => {
  it("delivers at the member's saved local time across the UK daylight-saving boundary", () => {
    const notBefore = Date.parse("2026-03-29T10:00:00.000Z");

    expect(
      nextLocalDeliveryTime({
        notBefore,
        timeMinutesLocal: 18 * 60,
        timeZone: "Europe/London",
      }),
    ).toBe(Date.parse("2026-03-29T17:00:00.000Z"));
  });
});


describe("activity quiet hours", () => {
  it.each([
    ["2026-03-28T21:00:00Z", "2026-03-29T07:00:00Z"],
    ["2026-10-24T21:00:00Z", "2026-10-25T08:00:00Z"],
    ["2026-09-20T19:00:00Z", "2026-09-21T07:00:00Z"],
    ["2026-09-20T07:00:00Z", "2026-09-20T07:00:00Z"],
  ])("schedules %s at %s across quiet hours and DST", (input, expected) => {
    expect(nextActivityDeliveryTime(Date.parse(input), "Europe/London")).toBe(Date.parse(expected));
  });
});

describe("reminders in each market's zones (plan §4.1)", () => {
  /** The local clock time, in a zone, of an instant. */
  const localTime = (instant: number, timeZone: string) =>
    new Intl.DateTimeFormat("en-GB", {
      timeZone,
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23",
    }).format(instant);

  it.each([
    ["America/New_York", "2027-03-13T23:30Z", "18:00", "2027-03-14T22:00Z"],
    ["America/Phoenix", "2027-03-13T23:30Z", "18:00", "2027-03-14T01:00Z"],
    ["Pacific/Honolulu", "2027-03-13T23:30Z", "18:00", "2027-03-14T04:00Z"],
    ["Australia/Sydney", "2027-10-02T10:00Z", "08:00", "2027-10-02T21:00Z"],
    ["Australia/Brisbane", "2027-10-02T10:00Z", "08:00", "2027-10-02T22:00Z"],
    ["Australia/Lord_Howe", "2027-10-02T10:00Z", "08:00", "2027-10-02T21:00Z"],
    ["Pacific/Auckland", "2027-09-25T10:00Z", "08:00", "2027-09-25T19:00Z"],
    ["Pacific/Chatham", "2027-09-25T10:00Z", "08:00", "2027-09-25T18:15Z"],
    ["America/St_Johns", "2027-11-06T23:00Z", "18:00", "2027-11-07T21:30Z"],
    ["America/Regina", "2027-11-06T23:00Z", "18:00", "2027-11-07T00:00Z"],
  ])("in %s, a reminder due after %s for %s arrives at %s", (timeZone, notBefore, saved, delivered) => {
    const [hours, minutes] = saved.split(":").map(Number);

    const deliveredAt = nextLocalDeliveryTime({
      notBefore: Date.parse(notBefore),
      timeMinutesLocal: hours * 60 + minutes,
      timeZone,
    });

    expect(new Date(deliveredAt).toISOString()).toBe(
      new Date(Date.parse(delivered)).toISOString(),
    );
    expect(localTime(deliveredAt, timeZone)).toBe(saved);
  });
});
