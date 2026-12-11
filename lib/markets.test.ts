import {
  DEFAULT_MARKET_CODE,
  MARKETS,
  type MarketCode,
  isMarketCode,
  isMarketEnabled,
  isValidTimeZone,
  marketFieldsToFill,
  marketFromRegion,
  missingMarketFields,
  newHouseholdMarketArgs,
  resolveHouseholdMarket,
  amountCurrencyField,
  currencyToSend,
  currencyTypedIn,
} from "./markets";

const MARKET_CODES = Object.keys(MARKETS) as MarketCode[];

describe("market registry", () => {
  it("covers the six planned markets with GB as the default", () => {
    expect([...MARKET_CODES].sort()).toEqual([
      "AU",
      "CA",
      "GB",
      "IE",
      "NZ",
      "US",
    ]);
    expect(DEFAULT_MARKET_CODE).toBe("GB");
  });

  it("enables only GB until a launch is approved", () => {
    expect(MARKET_CODES.filter(isMarketEnabled)).toEqual(["GB"]);
  });

  it("pairs each market with its currency and English locale", () => {
    expect(
      Object.fromEntries(
        MARKET_CODES.map((code) => [
          code,
          [MARKETS[code].currencyCode, MARKETS[code].locale],
        ]),
      ),
    ).toEqual({
      AU: ["AUD", "en-AU"],
      CA: ["CAD", "en-CA"],
      GB: ["GBP", "en-GB"],
      IE: ["EUR", "en-IE"],
      NZ: ["NZD", "en-NZ"],
      US: ["USD", "en-US"],
    });
  });

  it("stores CLDR week starts, clocks and sales-tax behaviour", () => {
    expect(MARKETS.GB).toMatchObject({
      firstWeekday: 2,
      uses24HourClock: true,
      taxAddedAtRegister: false,
      currencyUnits: { major: "pounds", minor: "pence" },
    });
    expect(MARKETS.US).toMatchObject({
      firstWeekday: 1,
      uses24HourClock: false,
      taxAddedAtRegister: true,
      currencyUnits: { major: "dollars", minor: "cents" },
    });
    expect(MARKETS.CA).toMatchObject({
      firstWeekday: 1,
      uses24HourClock: false,
      taxAddedAtRegister: true,
    });
    expect(MARKETS.IE).toMatchObject({
      firstWeekday: 2,
      uses24HourClock: true,
      taxAddedAtRegister: false,
      currencyUnits: { major: "euros", minor: "cent" },
    });
    expect(MARKETS.AU.taxAddedAtRegister).toBe(false);
    expect(MARKETS.NZ.taxAddedAtRegister).toBe(false);
  });

  it("offers only valid IANA zones and includes each default zone", () => {
    for (const code of MARKET_CODES) {
      const market = MARKETS[code];
      expect(market.offeredTimeZones).toContain(market.defaultTimeZone);
      for (const zone of market.offeredTimeZones) {
        expect([code, zone, isValidTimeZone(zone)]).toEqual([code, zone, true]);
      }
    }
    expect(MARKETS.US.offeredTimeZones).toEqual([
      "America/New_York",
      "America/Chicago",
      "America/Denver",
      "America/Phoenix",
      "America/Los_Angeles",
      "America/Anchorage",
      "Pacific/Honolulu",
    ]);
  });
});

describe("isMarketCode", () => {
  it("accepts only registry codes", () => {
    expect(isMarketCode("US")).toBe(true);
    expect(isMarketCode("us")).toBe(false);
    expect(isMarketCode("DE")).toBe(false);
    expect(isMarketCode(undefined)).toBe(false);
  });
});

describe("isValidTimeZone", () => {
  it("accepts IANA zones, including half- and quarter-hour offsets", () => {
    expect(isValidTimeZone("Europe/London")).toBe(true);
    expect(isValidTimeZone("America/St_Johns")).toBe(true);
    expect(isValidTimeZone("Pacific/Chatham")).toBe(true);
    expect(isValidTimeZone("UTC")).toBe(true);
  });

  it("rejects misspelt, blank, padded, offset and missing zones", () => {
    expect(isValidTimeZone("Europe/Londn")).toBe(false);
    expect(isValidTimeZone("")).toBe(false);
    expect(isValidTimeZone(" Europe/London")).toBe(false);
    expect(isValidTimeZone("+01:00")).toBe(false);
    expect(isValidTimeZone(null)).toBe(false);
    expect(isValidTimeZone(undefined)).toBe(false);
  });
});

describe("marketFromRegion", () => {
  it("maps an iPhone region to a registry market", () => {
    expect(marketFromRegion("GB")).toBe("GB");
    expect(marketFromRegion("us")).toBe("US");
    expect(marketFromRegion("DE")).toBeNull();
    expect(marketFromRegion(null)).toBeNull();
    expect(marketFromRegion(undefined)).toBeNull();
  });
});

describe("resolveHouseholdMarket", () => {
  const legacyDefault = {
    marketCountryCode: "GB",
    currencyCode: "GBP",
    locale: "en-GB",
    planningTimeZone: "Europe/London",
    isLegacyDefault: true,
  };

  it("resolves a legacy household with no market fields to flagged GB defaults", () => {
    expect(resolveHouseholdMarket({})).toEqual(legacyDefault);
    expect(resolveHouseholdMarket(null)).toEqual(legacyDefault);
    expect(resolveHouseholdMarket(undefined)).toEqual(legacyDefault);
  });

  it("keeps an activated GB household, including a zone outside London", () => {
    expect(
      resolveHouseholdMarket({
        marketCountryCode: "GB",
        currencyCode: "GBP",
        locale: "en-GB",
        planningTimeZone: "America/New_York",
      }),
    ).toEqual({
      marketCountryCode: "GB",
      currencyCode: "GBP",
      locale: "en-GB",
      planningTimeZone: "America/New_York",
      isLegacyDefault: false,
    });
  });

  it("resolves a U.S. household in Phoenix", () => {
    expect(
      resolveHouseholdMarket({
        marketCountryCode: "US",
        currencyCode: "USD",
        locale: "en-US",
        planningTimeZone: "America/Phoenix",
      }),
    ).toEqual({
      marketCountryCode: "US",
      currencyCode: "USD",
      locale: "en-US",
      planningTimeZone: "America/Phoenix",
      isLegacyDefault: false,
    });
  });

  it("falls back to the market's default zone and flags an invalid zone", () => {
    expect(
      resolveHouseholdMarket({
        marketCountryCode: "US",
        currencyCode: "USD",
        locale: "en-US",
        planningTimeZone: "America/Phenix",
      }),
    ).toEqual({
      marketCountryCode: "US",
      currencyCode: "USD",
      locale: "en-US",
      planningTimeZone: "America/New_York",
      isLegacyDefault: true,
    });
  });

  it("never passes an unknown country or mismatched currency through silently", () => {
    expect(
      resolveHouseholdMarket({
        marketCountryCode: "DE",
        currencyCode: "EUR",
        locale: "de-DE",
        planningTimeZone: "Europe/Berlin",
      }),
    ).toEqual({
      marketCountryCode: "GB",
      currencyCode: "GBP",
      locale: "en-GB",
      planningTimeZone: "Europe/Berlin",
      isLegacyDefault: true,
    });
    expect(
      resolveHouseholdMarket({
        marketCountryCode: "US",
        currencyCode: "GBP",
        locale: "en-US",
        planningTimeZone: "America/Chicago",
      }),
    ).toEqual(
      expect.objectContaining({ currencyCode: "USD", isLegacyDefault: true }),
    );
  });
});

describe("marketFieldsToFill", () => {
  it("fills every field of a legacy household with GB and the activating iPhone's zone", () => {
    expect(marketFieldsToFill({}, "Europe/London")).toEqual({
      marketCountryCode: "GB",
      currencyCode: "GBP",
      locale: "en-GB",
      planningTimeZone: "Europe/London",
    });
    expect(marketFieldsToFill(undefined, "America/New_York")).toEqual(
      expect.objectContaining({ planningTimeZone: "America/New_York" }),
    );
  });

  it("uses the market's default zone when the iPhone's zone is unusable", () => {
    expect(marketFieldsToFill({}, "Mars/Base").planningTimeZone).toBe(
      "Europe/London",
    );
    expect(marketFieldsToFill({}, null).planningTimeZone).toBe("Europe/London");
  });

  it("never overwrites a field the household already has", () => {
    expect(
      marketFieldsToFill(
        {
          marketCountryCode: "US",
          currencyCode: "USD",
          locale: "en-US",
          planningTimeZone: "America/Phoenix",
        },
        "Europe/London",
      ),
    ).toEqual({});
  });

  it("derives missing currency and locale from a stored market", () => {
    expect(
      marketFieldsToFill({ marketCountryCode: "US" }, "America/Denver"),
    ).toEqual({
      currencyCode: "USD",
      locale: "en-US",
      planningTimeZone: "America/Denver",
    });
  });

  it("treats a blank field as missing", () => {
    expect(
      marketFieldsToFill(
        {
          marketCountryCode: "GB",
          currencyCode: "GBP",
          locale: "en-GB",
          planningTimeZone: " ",
        },
        "Europe/London",
      ),
    ).toEqual({ planningTimeZone: "Europe/London" });
  });

  it("replaces a stored value the resolver can't use", () => {
    expect(
      marketFieldsToFill(
        {
          marketCountryCode: "gb",
          currencyCode: "GBP",
          locale: "en-GB",
          planningTimeZone: "Mars/Base",
        },
        "Europe/Paris",
      ),
    ).toEqual({ marketCountryCode: "GB", planningTimeZone: "Europe/Paris" });
  });
});

describe("newHouseholdMarketArgs", () => {
  it("sends GB and the iPhone's zone from a UK iPhone", () => {
    expect(
      newHouseholdMarketArgs({ regionCode: "GB", timeZone: "Europe/London" }),
    ).toEqual({ marketCountryCode: "GB", planningTimeZone: "Europe/London" });
  });

  it("creates a GB household from a U.S.-region iPhone while the U.S. is disabled", () => {
    expect(
      newHouseholdMarketArgs({
        regionCode: "US",
        timeZone: "America/Chicago",
      }),
    ).toEqual({ marketCountryCode: "GB", planningTimeZone: "America/Chicago" });
  });

  it("omits a missing or invalid zone so activation can supply it", () => {
    expect(
      newHouseholdMarketArgs({ regionCode: null, timeZone: null }),
    ).toEqual({ marketCountryCode: "GB" });
    expect(
      newHouseholdMarketArgs({ regionCode: "GB", timeZone: "Europe/Londn" }),
    ).toEqual({ marketCountryCode: "GB" });
  });

  it("uses the iPhone's region once that market is enabled", () => {
    const usEnabled = (code: MarketCode) => code === "GB" || code === "US";
    expect(
      newHouseholdMarketArgs(
        { regionCode: "us", timeZone: "America/Phoenix" },
        usEnabled,
      ),
    ).toEqual({ marketCountryCode: "US", planningTimeZone: "America/Phoenix" });
    expect(
      newHouseholdMarketArgs(
        { regionCode: "AU", timeZone: "Australia/Sydney" },
        usEnabled,
      ).marketCountryCode,
    ).toBe("GB");
  });
});

describe("missingMarketFields", () => {
  it("lists the market fields a household lacks, treating blanks as missing", () => {
    expect(missingMarketFields({})).toEqual([
      "marketCountryCode",
      "currencyCode",
      "locale",
      "planningTimeZone",
    ]);
    expect(missingMarketFields(null)).toHaveLength(4);
    expect(
      missingMarketFields({
        marketCountryCode: "GB",
        currencyCode: "GBP",
        locale: "en-GB",
        planningTimeZone: " ",
      }),
    ).toEqual(["planningTimeZone"]);
    expect(
      missingMarketFields({
        marketCountryCode: "US",
        currencyCode: "USD",
        locale: "en-US",
        planningTimeZone: "America/Phoenix",
      }),
    ).toEqual([]);
  });

  it("lists stored values the resolver replaces with a default", () => {
    expect(
      missingMarketFields({
        marketCountryCode: "DE",
        currencyCode: "GBP",
        locale: "en-GB",
        planningTimeZone: "Europe/Londn",
      }),
    ).toEqual(["marketCountryCode", "planningTimeZone"]);
    expect(
      missingMarketFields({
        marketCountryCode: "US",
        currencyCode: "GBP",
        locale: "en-US",
        planningTimeZone: "America/Phoenix",
      }),
    ).toEqual(["currencyCode"]);
  });
});

describe("the currency sent with an amount", () => {
  it("sends no currency for pounds, as UK screens and older builds always have", () => {
    expect(currencyToSend("GBP")).toBeUndefined();
  });

  it("names every other currency", () => {
    expect(currencyToSend("USD")).toBe("USD");
    expect(currencyToSend("EUR")).toBe("EUR");
    expect(currencyToSend("CAD")).toBe("CAD");
  });

  it("reads an amount sent without a currency as pounds", () => {
    expect(currencyTypedIn(undefined)).toBe("GBP");
    expect(currencyTypedIn("USD")).toBe("USD");
  });

  it("round-trips every market's currency", () => {
    for (const code of MARKET_CODES) {
      const { currencyCode } = MARKETS[code];
      expect(currencyTypedIn(currencyToSend(currencyCode))).toBe(currencyCode);
    }
  });
});

describe("the currency field sent with an amount", () => {
  it("names dollars with an amount typed in a U.S. household", () => {
    expect(amountCurrencyField(1250, "USD")).toEqual({ expectedCurrencyCode: "USD" });
  });

  it("names the currency with a zero amount too", () => {
    expect(amountCurrencyField(0, "USD")).toEqual({ expectedCurrencyCode: "USD" });
  });

  it("adds nothing for pounds, so a UK write is unchanged", () => {
    expect(amountCurrencyField(1250, "GBP")).toStrictEqual({});
  });

  it("adds nothing when no amount is sent, or one is cleared", () => {
    expect(amountCurrencyField(undefined, "USD")).toStrictEqual({});
    expect(amountCurrencyField(null, "USD")).toStrictEqual({});
  });
});
