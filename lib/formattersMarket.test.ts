import {
  currencySymbol,
  formatChartMoney,
  formatDate,
  formatMoney,
  formatMoneyInput,
  formatMonthLabel,
  formatMonthShort,
  formatQuietHours,
  formatTimeOfDay,
  formatTimeZoneName,
  minorUnitsToInput,
  parseMoneyInput,
  parseQuantityInput,
  quantityToInput,
  switchMoneyInputDecimalMark,
} from "./formatters";
import { MARKETS, type MarketCode } from "./markets";

const COMMA = { decimalSeparator: "," };

describe("market money", () => {
  it.each([
    ["en-US", "USD"],
    ["en-AU", "AUD"],
    ["en-CA", "CAD"],
    ["en-NZ", "NZD"],
  ] as const)("shows %s %s amounts with a dollar sign", (locale, currencyCode) => {
    expect(formatMoney(123456, { locale, currencyCode })).toBe("$1,234.56");
  });

  it("shows euros in Ireland and pounds in the UK", () => {
    expect(formatMoney(123456, { locale: "en-IE", currencyCode: "EUR" })).toBe(
      "€1,234.56",
    );
    expect(formatMoney(123456, { locale: "en-GB", currencyCode: "GBP" })).toBe(
      "£1,234.56",
    );
  });

  it("puts the minus sign before the dollar sign", () => {
    expect(formatMoney(-1250, { locale: "en-US", currencyCode: "USD" })).toBe(
      "-$12.50",
    );
  });

  it("keeps chart amounts short in the household currency", () => {
    const usd = { locale: "en-US", currencyCode: "USD" } as const;
    expect(formatChartMoney(4500, usd)).toBe("$45");
    expect(formatChartMoney(123456, usd)).toBe("$1.2K");
    expect(
      formatChartMoney(123456, { locale: "en-GB", currencyCode: "GBP" }),
    ).toBe("£1.2K");
  });

  it("knows each currency's symbol", () => {
    expect(currencySymbol("GBP")).toBe("£");
    expect(currencySymbol("EUR")).toBe("€");
    for (const code of ["USD", "AUD", "NZD", "CAD"] as const) {
      expect(currencySymbol(code)).toBe("$");
    }
  });
});

describe("amount entry", () => {
  it("reads a decimal comma typed on a comma-decimal iPhone", () => {
    expect(parseMoneyInput("12,50", COMMA)).toBe(1250);
    expect(parseMoneyInput("12,5", COMMA)).toBe(1250);
    expect(parseMoneyInput("1.234,56", COMMA)).toBe(123456);
    expect(parseMoneyInput("12", COMMA)).toBe(1200);
  });

  it("refuses an amount with two decimal commas", () => {
    expect(parseMoneyInput("12,5,0", COMMA)).toBeNull();
    expect(parseMoneyInput("", COMMA)).toBeNull();
  });

  it("still reads grouping commas on a decimal-point iPhone", () => {
    expect(parseMoneyInput("1,234.56")).toBe(123456);
    expect(parseMoneyInput("1,234.56", { decimalSeparator: "." })).toBe(123456);
    expect(parseMoneyInput("12.5.0")).toBeNull();
  });

  it("treats an unknown separator as a decimal point", () => {
    expect(parseMoneyInput("12.50", { decimalSeparator: "٫" })).toBe(1250);
  });

  it("formats comma-decimal typing without inserting grouping", () => {
    expect(formatMoneyInput("1234,5", COMMA)).toBe("1234,5");
    expect(formatMoneyInput("01.234,567", COMMA)).toBe("1234,56");
    expect(formatMoneyInput(",5", COMMA)).toBe("0,5");
    expect(formatMoneyInput("0,", COMMA)).toBe("0,");
    expect(formatMoneyInput("", COMMA)).toBe("");
  });

  it("keeps grouping on decimal-point iPhones", () => {
    expect(formatMoneyInput("1234.5")).toBe("1,234.5");
    expect(formatMoneyInput("£01,234.567")).toBe("1,234.56");
  });

  it("prefills an amount with the iPhone's decimal separator", () => {
    expect(minorUnitsToInput(4567)).toBe("45.67");
    expect(minorUnitsToInput(40000)).toBe("400.00");
    expect(minorUnitsToInput(4567, COMMA)).toBe("45,67");
    expect(minorUnitsToInput(5, COMMA)).toBe("0,05");
  });

  it("rewrites typed text when the iPhone's decimal mark changes", () => {
    expect(switchMoneyInputDecimalMark("1,234.50", ".", ",")).toBe("1234,50");
    expect(switchMoneyInputDecimalMark("1234,5", ",", ".")).toBe("1234.5");
    expect(switchMoneyInputDecimalMark("12", ".", ",")).toBe("12");
    expect(switchMoneyInputDecimalMark("12.50", ".", ".")).toBe("12.50");
  });

  it("round-trips a prefilled amount through entry in both modes", () => {
    for (const options of [undefined, COMMA]) {
      const shown = formatMoneyInput(minorUnitsToInput(123456, options), options);
      expect(parseMoneyInput(shown, options)).toBe(123456);
    }
  });
});

describe("quantity entry", () => {
  it("reads a decimal comma typed on a comma-decimal iPhone", () => {
    expect(parseQuantityInput("1,5", COMMA)).toBe(1.5);
    expect(parseQuantityInput(" 2 ", COMMA)).toBe(2);
    expect(parseQuantityInput("1.5", COMMA)).toBe(1.5);
    expect(parseQuantityInput("1,5,5", COMMA)).toBeNaN();
  });

  it("reads quantities on a decimal-point iPhone as before", () => {
    expect(parseQuantityInput("1.5")).toBe(1.5);
    expect(parseQuantityInput("1,5")).toBeNaN();
  });

  it("prefills a quantity with the iPhone's decimal mark", () => {
    expect(quantityToInput(1.5, COMMA)).toBe("1,5");
    expect(quantityToInput(2, COMMA)).toBe("2");
    expect(quantityToInput(1.5)).toBe("1.5");
  });
});

describe("month labels", () => {
  it("names a month in the household's language", () => {
    expect(formatMonthLabel(2027, 1, { locale: "en-US", style: "long" })).toBe("February");
    expect(formatMonthLabel(2027, 1, { locale: "en-US", style: "short" })).toBe("Feb");
    expect(formatMonthLabel(2027, 1, { locale: "en-GB", style: "long" })).toBe("February");
    expect(formatMonthLabel(2026, 11, { locale: "en-GB", style: "short" })).toBe("Dec");
  });

  it("gives the same UK chart labels as the server did", () => {
    for (let month = 0; month < 12; month += 1) {
      expect(formatMonthLabel(2026, month, { locale: "en-GB", style: "short" })).toBe(
        formatMonthShort(Date.UTC(2026, month, 15)),
      );
    }
  });
});

describe("times of day", () => {
  const at = (hours: number, minutes = 0) => hours * 60 + minutes;

  it("shows 18:00 in each market's own style", () => {
    expect(
      formatTimeOfDay(at(18), { locale: "en-US", uses24HourClock: false }),
    ).toBe("6:00 PM");
    expect(
      formatTimeOfDay(at(18), { locale: "en-GB", uses24HourClock: true }),
    ).toBe("18:00");
    expect(
      formatTimeOfDay(at(18), { locale: "en-AU", uses24HourClock: false }),
    ).toBe("6:00 pm");
    expect(
      formatTimeOfDay(at(18), { locale: "en-CA", uses24HourClock: false }),
    ).toBe("6:00 p.m.");
  });

  it("follows a 24-hour iPhone in the U.S.", () => {
    expect(
      formatTimeOfDay(at(18), { locale: "en-US", uses24HourClock: true }),
    ).toBe("18:00");
  });

  it("keeps two-digit hours on a 24-hour clock, as the UK shows today", () => {
    const gb = { locale: "en-GB", uses24HourClock: true };
    expect(formatTimeOfDay(at(9), gb)).toBe("09:00");
    expect(formatTimeOfDay(at(0), gb)).toBe("00:00");
    expect(formatTimeOfDay(at(13, 30), gb)).toBe("13:30");
  });

  it("drops the leading zero on a 12-hour clock, including midnight and noon", () => {
    const us = { locale: "en-US", uses24HourClock: false };
    expect(formatTimeOfDay(at(9), us)).toBe("9:00 AM");
    expect(formatTimeOfDay(at(0), us)).toBe("12:00 AM");
    expect(formatTimeOfDay(at(12), us)).toBe("12:00 PM");
    expect(formatTimeOfDay(at(13, 30), us)).toBe("1:30 PM");
  });

  it("shows a UK iPhone set to 12-hour time in lower case", () => {
    expect(
      formatTimeOfDay(at(18), { locale: "en-GB", uses24HourClock: false }),
    ).toBe("6:00 pm");
  });

  it("formats the quiet hours", () => {
    expect(formatQuietHours({ locale: "en-GB", uses24HourClock: true })).toBe(
      "20:00–08:00",
    );
    expect(formatQuietHours({ locale: "en-US", uses24HourClock: false })).toBe(
      "8:00 PM–8:00 AM",
    );
  });
});

describe("time-zone place names", () => {
  it.each([
    ["Europe/London", "London"],
    ["America/New_York", "New York"],
    ["America/Los_Angeles", "Los Angeles"],
    ["America/St_Johns", "St John's"],
    ["Pacific/Chatham", "Chatham Islands"],
    ["Australia/Lord_Howe", "Lord Howe"],
    ["America/Argentina/Buenos_Aires", "Buenos Aires"],
    ["UTC", "UTC"],
  ])("names %s as %s", (timeZone, name) => {
    expect(formatTimeZoneName(timeZone)).toBe(name);
  });

  it("gives every offered zone a readable name", () => {
    for (const code of Object.keys(MARKETS) as MarketCode[]) {
      for (const zone of MARKETS[code].offeredTimeZones) {
        const name = formatTimeZoneName(zone);
        expect(name).not.toMatch(/[/_]/);
        expect(name.trim()).toBe(name);
        expect(name.length).toBeGreaterThan(0);
      }
    }
  });
});

describe("market dates", () => {
  it("puts the month first in the U.S. and the day first in the UK", () => {
    const date = Date.UTC(2027, 2, 5, 12);
    expect(formatDate(date, { locale: "en-US", timeZone: "UTC" })).toBe(
      "Mar 5, 2027",
    );
    expect(formatDate(date, { locale: "en-GB", timeZone: "UTC" })).toBe(
      "5 Mar 2027",
    );
  });
});
