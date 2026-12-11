# OurPantry — Multi-market readiness: scoping plan

Date: **10 December 2026**, checked against `main` at `02172a8`. `main` has
since moved to `ce3d00f`, which adds only research documents, so every code
reference still holds.

Status: **Proposal for the owner to approve or reject. Planning only.** No
application code, Convex schema, App Store Connect record, `metadata/` file,
listing doc or website was changed. The V2 redesign remains the priority
(CLAUDE.md, 27 September 2026); nothing here starts without approval.

**Update, 10 December 2026:** the owner answered §2. Phases 1–5 are approved;
phase 6 is deferred. See "Owner's answers" in §2.

**Goal:** make OurPantry correct for households outside the UK (the United States
first, then Australia, New Zealand and Ireland, then Canada) without changing
anything a UK household sees.

**Approach:** each household stores one market: country, currency, locale and
IANA time zone. A small registry derives everything else from the country. All
money, date and time output goes through the shared formatters with that
household context. Spending months are computed on the server in the household's
zone. Receipts go through a per-market adapter that, in the U.S. and Canada,
takes the final total after sales tax. Queued offline price edits carry the
currency they were typed in.

**Stack:** Expo SDK 54, React Native 0.81 (Hermes), Convex 1.31,
expo-localization 17.0.9 (already installed), Jest via jest-expo.

**Builds on:** [Next Shop brief §8.12 and §10](../NEXT_SHOP_MVP_BRIEF.md)
(market seam and migration rules), the U.S. launch gates in
[V2 brief §5](../V2_REDESIGN_BRIEF.md), and "U.S. launch dependencies" in the
[U.S. research](../research/2026-09-27-astro-us-research.md).

> **For implementers:**
>
> - Do not start until the owner has answered §2. §10 shows which decisions
>   each phase depends on.
> - Work through §10 one phase at a time, each on its own branch and pull
>   request. Begin each phase by turning its parts of §5, §6 and §8 into a
>   test-first task plan.
> - Ask the owner before passing any approval gate in §3: a Convex schema
>   change, a new npm dependency, the offline sync change, a production deploy
>   or a production data change.
> - Never change App Store Connect, `metadata/`, the listing docs or the
>   website, and never simulate USD in screenshots.

## 1. Summary

The app is closer to multi-market than its hard-coded constants suggest, but a
U.S. household would see the wrong money, wrong months and unreadable receipts
today. Making the U.S. ready takes about **5–6 weeks** of work for one
developer. Australia, New Zealand and Ireland then add about one week together;
Canada (English only) adds about one more, plus legal advice on French.

**Already in place:**

- The `households` table already has optional `marketCountryCode`,
  `currencyCode`, `locale` and `planningTimeZone` fields
  (`convex/schema.ts:38-41`). **No schema change is needed** in the recommended
  path.
- Reminders are scheduled in each member's own saved time zone. The real
  scheduling code returned the correct time in all 10 non-UK zones tested,
  including Arizona, Hawaii, Newfoundland, Saskatchewan, Lord Howe and Chatham
  (§4.1).
- Next-shop times are read in the household's zone, and times skipped by a
  clock change are refused.
- Home, Shop and Quick check already format dates with the household's saved
  locale and zone.
- The UK month-boundary algorithm generalises. Given the zone as a parameter, it
  returned the correct month start in 25,019 of 25,020 cases: every IANA zone,
  every month from 2026 to 2030. The one miss is in a zone none of the six
  markets uses (§12).

**What a U.S. household would hit today:**

1. **Every amount shows £.** There are 22 GBP-only formatting calls in 12 files,
   and all 5 amount fields default to a £ prefix. Labels say "Budget in pounds".
2. **Spending months follow London midnight.** In Los Angeles, a shop after
   about 4 pm on the last day of a month counts towards the next month; in
   Hawaii the cut-off is 1–2 pm. In Sydney, a shop before 9–11 am on the 1st
   counts towards the previous month. The Spending tab also asks for the
   phone's month while the server measures London's.
3. **Setup forces the household to GB.** `restocks.completeSetup` writes
   GB/GBP/en-GB whatever the household is (`convex/restocks.ts:707-709`).
4. **Receipts:** `convex/vision.ts` applies the UK parser to every household,
   which Next Shop brief §8.12 rules out. The parser only understands £ and UK
   labels: of 7 illustrative U.S., Canadian, Irish and Australian receipt texts
   with a final total, it read 1 (§5.5).
5. **Clock and calendar:** times are 24-hour ("18:00", "Time (24-hour)"), the
   shop calendar starts on Monday, and push copy is formatted in en-GB.
6. **A bug that also affects UK users:** on an iPhone set to a comma-decimal
   region, typing "12,50" saves 1,250.00.

**Order:** foundations first (phases 1–5, invisible to UK households), then the
household-setup and Settings screens designed inside V2 (phase 6), then
verification (§10).

## 2. Decisions for the owner

| # | Decision | Recommendation | Why |
| --- | --- | --- | --- |
| D1 | Approve scope and order (§10) | Approve phases 1–5 as groundwork UK users cannot see; schedule phase 6 inside V2 design | Keeps V2 first and removes risk without UI work |
| D2 | Keep `*Pence` field names, or rename them to `*Minor` as Next Shop brief §8.12 planned | **Keep the names**; document them as minor units of the household currency | All six currencies have two decimal places. A rename touches 3 tables, 5 mutations, about 6 queries' return fields, phones' queued operations and build 15. It costs 5–8 more days and two schema approvals. This departs from §8.12, so it needs your decision |
| D3 | Can a household change currency later? | Only while it has no money recorded; after that it is fixed | Stops £ and $ mixing in one month's total. There is no currency conversion |
| D4 | Where is the market chosen? | At household creation, pre-filled from the iPhone's region; the partner inherits it; **no selector while GB is the only enabled market** | Next Shop brief §8.12 rules out a country selector during the UK beta |
| D5 | Backfill existing households? | **No.** Rely on the resolver and on activation, which already saves GB / GBP / en-GB, as Next Shop brief §10 specifies. Run only a read-only count | §10 says no speculative backfill runs. A backfill is needed only if the fields later become required; it would then be a production data change needing approval |
| D6 | Change the offline sync strategy (an AGENT.md approval gate) | Approve stamping the currency on queued price edits | This is the only safe way to replay a price after a currency change |
| D7 | 12/24-hour clock and first weekday | Follow the iPhone's settings, falling back to the market | These are personal settings that iOS users set system-wide |
| D8 | U.S. and Canadian shelf prices exclude sales tax | Label planned totals "before tax" in those markets | Otherwise every trip would look over plan |
| D9 | Canada scope | English (en-CA) first; get legal advice on Quebec French before launch | Matches the [10 December U.S. research report](../research/2026-12-10-us-demand-viability-keywords.md) |

**Owner's answers, 10 December 2026:**

| # | Answer |
| --- | --- |
| D1 | Approved: phases 1–5 as groundwork, one pull request each; phase 6 inside V2 |
| D2 | Keep the `*Pence` names, documented as minor units of the household currency |
| D3 | **Never after creation** (not the recommendation). There is no `setMarket` mutation, and §8.6 step 4 does not apply |
| D4 | At household creation, from the iPhone's region; the partner inherits it; no selector while GB is the only enabled market |
| D5 | No backfill; a read-only count only, run with approval |
| D6 | Approved: queued price edits carry the currency they were typed in (phase 5) |
| D7 | Follow the iPhone, falling back to the market. A UK iPhone set to 12-hour time then shows "6:00 pm", and one set to start the week on Sunday shows a Sunday-first calendar. This is accepted as a third UK-visible change |
| D8 | Label planned totals "before tax" in the U.S. and Canada |
| D9 | English (en-CA) first; legal advice on Quebec French before launch |

Also answered on 10 December 2026:

- **Phase 6 is deferred.** The V2 Figma screens don't yet cover the market
  confirmation, the new Settings rows or U.S. content. GB remains the only
  enabled market.
- Each phase starts after the previous phase's pull request has merged (no
  stacked pull requests).
- **An iPhone's zone is never refused** (phase 1 review). A zone the server
  doesn't recognise could otherwise block household creation or setup on
  every retry. `create` leaves it out, and activation then saves the market's
  default. `updatePreferences` ignores it: a new row takes the household's zone
  and a saved row keeps its own.
- **Error text on old builds** (phase 1 review). Builds from phase 1 on show a
  `ConvexError`'s own message, read from its data. Build 15 can only show the
  Convex client's wrapper text, which production can redact (§8.6 step 5).
- **Phase 2 wording.** UK text stays word for word. Other markets name their
  own units: "Budget in dollars" and "dollars and cents" in the U.S., "euros
  and cent" in Ireland, with a dollar or euro sign in place of the pound sign.
  The "Monthly budget" and "Trip budget" labels in §6 were not used. The
  shop-time picker says "Time" on a 12-hour clock and keeps "Time (24-hour)"
  on a 24-hour one.
- **Zone names** (phase 2). Settings and the Next shop schedule sheet show the
  zone's city ("London", "New York") instead of its ID. The schedule sheet is
  a third UK-visible change, approved with the wording.
- **Trip and receipt dates** (phase 2 review). They follow the household's
  stored zone, like its Next shop times. Almost every UK household stores
  Europe/London and sees no change. A UK household set up on an iPhone in
  another zone stores that zone, so its trip and receipt dates move to it.
  Its month totals follow in phase 3. Approved.
- **Pantry quantity** (phase 2 review). The Pantry "Usual quantity" field
  also reads the iPhone's decimal mark, so "1,5" is accepted on a
  comma-decimal iPhone. Approved as part of the comma-decimal fix.
- **UK chart month names** (phase 3 device check, 11 December 2026). On iOS
  the Spending chart names September "Sep" for a UK household, as its trip
  dates do, where the server said "Sept". Kept, with no code change.
- **Receipts** (phase 4, 11 December 2026). Approved:
  - The U.S. and Canada copy in §5.5. The Plan tab's Next shop card also
    says "planned before tax" (D8), and a trip card notes "plan before tax"
    beside its plan comparison.
  - Countries without receipt reading show "Receipt reading isn't available
    in your country yet." above the total field.
  - A U.S. total read from a card line (`check: "careful"`) adds "Read from
    the card payment. Check it's the full total." GB ignores `check`.
  - GB and U.S. households have receipts read. Canada, Australia, New
    Zealand and Ireland get `unsupportedMarket` until their real receipts
    pass. U.S. households exist only in internal and TestFlight testing.

## 3. Constraints and approval gates

**Global constraints** (from CLAUDE.md, AGENT.md and the briefs):

- Markets GB, US, AU, NZ, IE and CA; currencies GBP, USD, AUD, NZD, EUR and
  CAD; locales en-GB, en-US, en-AU, en-NZ, en-IE and en-CA. English only,
  iPhone first.
- **UK output must not change.** Existing strings such as `£1,234.56`,
  `2 Jan 2026` and `18:00` stay identical for GB households, and the existing
  UK tests pass unedited. Two exceptions are intended: the comma-decimal fix,
  and showing "London" instead of "Europe/London" in Settings.
- Every Convex function validates auth, and filtered queries use indexes.
- Every Convex API change is **additive** (optional arguments, extra return
  fields). Build 15 and any earlier TestFlight builds keep calling the same
  deployment.
- Editable sheet fields keep `Input`/`AmountInput` inside
  `GlassBottomSheetScrollView`. Accessibility rules apply to every new string.
- **Do not simulate USD.** Capture U.S. screens only from a real U.S. household
  on a release build, after §8.7.
- App Store Connect, `metadata/`, the listing docs and the website are out of
  scope. Country availability and build selection remain separate release tasks.

**Approval gates:**

| Gate | Needed? |
| --- | --- |
| Convex schema change (`convex/schema.ts`) | **No** in the recommended path; yes, twice, if D2 chooses the rename |
| New npm dependency | **No.** expo-localization 17.0.9 already exposes region, decimal separator, 24-hour setting, first weekday and time zone. lucide-react-native already has `DollarSign` and `Euro` |
| New Convex index | **No.** Monthly queries move to the existing `by_household_and_date` index |
| Offline sync strategy | **Yes** (D6, phase 5) |
| Navigation structure | **No.** New controls live in existing screens and sheets |
| Production data change | **No** in the recommended path (D5); yes if a backfill is chosen later |
| Production deploy | **Yes**, per the release checklist, for each phase |
| Legal | Quebec French before Canada; a privacy-policy review before each new market |

## 4. Findings

### 4.1 Already market-ready: keep

- **Household fields** `marketCountryCode`, `currencyCode`, `locale` and
  `planningTimeZone` are optional strings by design (Next Shop brief §9.2).
- **Per-person reminder settings:** `userPreferences.notificationTimeMinutesLocal`
  and `notificationTimeZone` (`convex/schema.ts:186-187`).
- **Reminder scheduling.** `nextLocalDeliveryTime` and `nextActivityDeliveryTime`
  in `lib/notificationSchedule.ts` need no change. Results from the real code:

  | Zone | Not before (UTC) | Saved time | Delivered (UTC) | Local result |
  | --- | --- | --- | --- | --- |
  | America/New_York | 2027-03-13 23:30 | 18:00 | 2027-03-14 22:00 | 18:00 EDT on the day clocks change |
  | America/Phoenix | 2027-03-13 23:30 | 18:00 | 2027-03-14 01:00 | 18:00 MST (no DST) |
  | Pacific/Honolulu | 2027-03-13 23:30 | 18:00 | 2027-03-14 04:00 | 18:00 HST (no DST) |
  | Australia/Sydney | 2027-10-02 10:00 | 08:00 | 2027-10-02 21:00 | 08:00 AEDT, 3 Oct, the day clocks change |
  | Australia/Brisbane | 2027-10-02 10:00 | 08:00 | 2027-10-02 22:00 | 08:00 AEST (no DST) |
  | Australia/Lord_Howe | 2027-10-02 10:00 | 08:00 | 2027-10-02 21:00 | 08:00 after a 30-minute change |
  | Pacific/Auckland | 2027-09-25 10:00 | 08:00 | 2027-09-25 19:00 | 08:00 NZDT, 26 Sep, the day clocks change |
  | Pacific/Chatham | 2027-09-25 10:00 | 08:00 | 2027-09-25 18:15 | 08:00 at UTC+13:45 |
  | America/St_Johns | 2027-11-06 23:00 | 18:00 | 2027-11-07 21:30 | 18:00 NST, a half-hour zone |
  | America/Regina | 2027-11-06 23:00 | 18:00 | 2027-11-07 00:00 | 18:00 CST (no DST) |

  The 08:00–20:00 delivery window never overlaps a clock change in these
  markets: every change happens between 01:00 and 03:45 local time.
- **Shop scheduling.** `shopScheduleTimestamp` (`lib/shopSchedule.ts:22-51`)
  refuses times that clocks skip: 02:30 in New York on 14 March 2027, and
  02:15 in Sydney and on Lord Howe on 3 October 2027. For a time that occurs
  twice, it takes the first occurrence: 01:30 in New York on 7 November 2027
  gives 05:30 UTC. The sheet's error copy is already market-neutral.
- **Formatter seam.** `formatMoneyFromMinorUnits` and `createMarketFormatters`
  (`lib/formatters.ts:22-32`, `170-180`); the date functions accept
  `{ locale, timeZone }`.
- **Household context already used** on Home (`app/(tabs)/index.tsx:305-306`,
  `355-356`), Shop (`app/(tabs)/shop.tsx:102-103`, `402-405`), Quick check
  (`components/restocks/QuickCheckSection.tsx:269-272`), and in
  `NextShopCard` and `NextShopScheduleSheet` dates.
- **Restock timing** uses durations (`DAY_MS`), not calendar days, so it does
  not depend on time zone. Partner-activity notifications use each member's zone
  (`convex/collaborationNotifications.ts:68-73`, `181-183`).

### 4.2 UK-only assumptions found

The full list, with every function, is in §6. The groups are:

- **Money display:** GBP wrappers `formatCurrencyFromPence`,
  `formatChartCurrencyFromPence` and `lib/formatAmount.ts`; the £ default in
  `AmountInput`; £ icons; and the "pounds"/"pence" wording.
- **Money input:** `formatCurrencyInput` and `parseCurrencyInputToPence` strip
  commas, so a comma-decimal keyboard multiplies amounts by 100. Prefills use
  `(pence / 100).toFixed(2)` and `.replace("£", "")`.
- **Months:** `lib/ukCalendar.ts` and its three callers in `convex/sessions.ts`.
  The Spending tab sends the phone's month (`app/(tabs)/analytics.tsx:70-78`)
  and `TotalDisplay` names the month in London time.
- **Market writes and defaults:** `households.create` writes no market;
  `completeSetup` hard-codes GB; GB and Europe/London fallbacks appear in
  `getReview`, `getPreferences`, `updatePreferences` and `restock-setup`.
- **Clock and calendar:** 24-hour times in Settings, notification copy and the
  time picker; the picker's `locale="en-GB"`; Monday-first headers and padding;
  `hour: "2-digit"` (which renders `01:30 PM` in en-US).
- **Receipts:** `convex/receiptTotal.ts` is GB-only and `convex/vision.ts:126`
  calls it for every household. Next Shop brief §8.12 says unsupported markets
  must "fail clearly instead of silently applying UK rules".
- **Content:** "e.g. Tesco"; the "tin" unit; "Toilet roll"; UK-only catalogue
  aliases; and Tesco and Sainsbury's list categories. The categories are stored
  on lists, although §8.12 says no retailer is hard-coded into the domain model.

### 4.3 Corrections to the brief

- `lib/useOfflineQueue.ts` and `hooks/` do not exist. The queue lives in
  `lib/offlineQueue.ts` (types and replay), `lib/useScopedOfflineQueue.ts`
  (MMKV storage and the executor) and `lib/useOfflineItems.ts` (enqueueing). The
  project-structure block in CLAUDE.md is out of date here.
- No production code mentions USD or en-US, but tests already do:
  `lib/formatters.test.ts:62-72` (en-US/USD) and `:57` (Los Angeles);
  `lib/shopSchedule.test.ts:21` and `convex/addRegulars.test.ts:27`
  (New York).
- The `"en-GB"` at `lib/formatters.ts:133` (also
  `lib/notificationSchedule.ts:13`, `lib/shopSchedule.ts:4` and
  `lib/ukCalendar.ts:3`) only reads numeric date and time parts, with
  `hourCycle: "h23"` wherever hours are read. It does not change what users see. Leave it, perhaps renamed to a
  `PARTS_LOCALE` constant.
- `toLocaleLowerCase("en-GB")` in `lib/productMemory.ts:27` builds the stored
  `normalizedName` keys. It must **not** vary by market; leave it unchanged.
- `sessions.getMonthlySessionCount` and `sessions.getByDateRange` have no
  caller in the app; only a test mock references the first.

## 5. Target design

### 5.1 Data model

| Field | Values | How it is set | Default for legacy rows and old builds |
| --- | --- | --- | --- |
| `marketCountryCode` | GB, US, AU, NZ, IE, CA | Owner, at household creation; pre-filled from `getLocales()[0].regionCode`; the joining partner inherits it | GB |
| `currencyCode` | GBP, USD, AUD, NZD, EUR, CAD | Derived by the server from the country, never sent by the client | GBP |
| `locale` | en-GB, en-US, en-AU, en-NZ, en-IE, en-CA | Derived by the server from the country | en-GB |
| `planningTimeZone` | any valid IANA ID | Owner's iPhone at creation (`getCalendars()[0].timeZone`), shown as a place name with the market's zones to choose from | Europe/London |

**Rules:**

- The server validates zones with `new Intl.DateTimeFormat("en-US", { timeZone })`
  inside try/catch, and ignores an iPhone's zone it doesn't recognise rather
  than refusing it (§2). Do not rely on `Intl.supportedValuesOf` or `Intl.Locale`
  week data on the iPhone.
- **Changing the market:** only the owner, and only while the household has no
  budget, trip budget, item price or trip total (D3).
- **Changing the household zone:** any member, from Settings; reminders are then
  recalculated.
- **Reminder zones stay personal** (`userPreferences.notificationTimeZone`). A
  member's zone defaults to the household's when their preferences row is
  created (`convex/notifications.ts:244-248`). Settings offers "Use this
  iPhone's time zone" when the two differ.
- **One resolver everywhere.** `resolveHouseholdMarket(household)` is used by
  every Convex function and by the client. It returns GB defaults for legacy rows
  and says so (`isLegacyDefault: true`), so a missing market can never pass
  silently as GB in new code paths.

**Migrating existing UK households:**

Households that completed activation already store GB, GBP and en-GB, plus the
zone of the iPhone that activated them (`restocks.completeSetup`). Households
that have not activated get the same values when they do. Next Shop brief §10
specifies exactly this, so no data migration is needed.

1. Deploy server code that reads through the resolver. Behaviour stays as
   today: a household with missing fields resolves to GB.
2. Change `completeSetup` to fill the four fields only when they are missing.
   Today it overwrites them all, including replacing the household zone with
   the activating iPhone's. Old builds keep calling it unchanged.
3. Count, read-only, the households missing any of the fields, in development
   and production, using a small internal query or the Convex dashboard. This
   measures the legacy-default group and writes nothing.
4. Only if the fields are later made required: add an internal
   `households.backfillMarketDefaults({ cursor?, batchSize?, dryRun? })`
   mutation following the `restocks.backfillProductMemory` pattern:
   - it pages with a cursor, is idempotent and sends no notifications;
   - it fills only missing fields and never overwrites one;
   - a dry run reports counts.

   Making the fields required needs schema approval, and running the backfill is
   a production data change needing approval (D5). Neither is needed for
   launch.

**Rollback:** every server change is additive, and the recommended path changes
no stored data. Turning a market off hides it at creation, and existing test
households stay readable.

### 5.2 Market registry (`lib/markets.ts`, new)

`lib/markets.ts` is shared by the app and Convex; Convex already imports from
`lib/`, for example `convex/sessions.ts` imports `../lib/budget`.

| Market | Currency | Locale | Default zone | Zones offered | Week starts | Clock | Prefix | Spoken units | Tax added at the till |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| GB | GBP | en-GB | Europe/London | London | Monday | 24-hour | £ | pounds and pence | No (VAT included) |
| US | USD | en-US | America/New_York | New York, Chicago, Denver, Phoenix, Los Angeles, Anchorage, Honolulu | Sunday | 12-hour | $ | dollars and cents | **Yes** |
| AU | AUD | en-AU | Australia/Sydney | Sydney, Melbourne, Hobart, Brisbane, Adelaide, Darwin, Perth | Monday | 12-hour | $ | dollars and cents | No (GST included) |
| NZ | NZD | en-NZ | Pacific/Auckland | Auckland, Chatham Islands | Monday | 12-hour | $ | dollars and cents | No (GST included) |
| IE | EUR | en-IE | Europe/Dublin | Dublin | Monday | 24-hour | € | euros and cent | No (VAT included) |
| CA | CAD | en-CA | America/Toronto | St John's, Halifax, Toronto, Winnipeg, Regina, Edmonton, Vancouver, Whitehorse | Sunday | 12-hour | $ | dollars and cents | **Yes** (GST/HST/PST/QST) |

The week start and clock values are CLDR defaults, checked with Node 23.5
(ICU 76.1). The registry stores them rather than reading them from Hermes. Each
entry also has `enabled`; only GB is `true` until launch (D4).

Convex bundles `lib/`, so `lib/markets.ts`, `lib/householdCalendar.ts` and
`lib/formatters.ts` must not import React Native or Expo modules. iPhone
settings are read only in `lib/useHouseholdMarket.tsx` (§5.3).

```ts
export type MarketCode = "GB" | "US" | "AU" | "NZ" | "IE" | "CA";
export type CurrencyCode = "GBP" | "USD" | "AUD" | "NZD" | "EUR" | "CAD";
export type FirstWeekday = 1 | 2 | 3 | 4 | 5 | 6 | 7; // 1 = Sunday, as expo-localization's Weekday
export interface HouseholdMarket {
  marketCountryCode: MarketCode;
  currencyCode: CurrencyCode;
  locale: string;
  planningTimeZone: string;
}
export interface MarketDefinition {
  currencyCode: CurrencyCode;
  locale: string;
  defaultTimeZone: string;
  offeredTimeZones: readonly string[];
  firstWeekday: FirstWeekday; // 1 for US and CA, 2 elsewhere
  uses24HourClock: boolean; // true for GB and IE
  currencyUnits: { major: string; minor: string }; // e.g. "dollars", "cents"
  taxAddedAtRegister: boolean; // true for US and CA
  enabled: boolean;
}
export const MARKETS: Readonly<Record<MarketCode, MarketDefinition>>;
export function resolveHouseholdMarket(
  household: Partial<Record<keyof HouseholdMarket, string>> | null | undefined,
): HouseholdMarket & { isLegacyDefault: boolean };
export function marketFromRegion(regionCode: string | null): MarketCode | null;
export function isValidTimeZone(timeZone: string): boolean;
```

### 5.3 Formatting

- **Money:** use the household locale and currency together, with two decimals.
  Never format one market's currency in another market's locale: USD in en-GB
  renders `US$12.34`.
- **Dates:** household locale and zone, keeping `month: "short"`. This is
  unambiguous: `Mar 5, 2027` in en-US (month first) and `5 Mar 2027` in en-GB.
  Never use numeric dates, which render `9/5/2027` in en-US and `05/09/2027` in
  en-GB.
- **Times:** household locale, and 12- or 24-hour from the iPhone setting
  (D7). A 12-hour clock uses `hour: "numeric"`: at 18:00 this gives `6:00 PM`
  (en-US), `6:00 pm` (en-GB, en-AU, en-NZ) and `6:00 p.m.` (en-IE, en-CA). A
  24-hour clock uses `hour: "2-digit"` with `hourCycle: "h23"`, so 08:00 stays
  `08:00`; `hour: "numeric"` would show `8:00` in en-GB.
- **First weekday:** the iPhone setting (`getCalendars()[0].firstWeekday`),
  falling back to the market.
- **Amount input:**
  - the prefix and spoken units come from the household currency;
  - accept the iPhone's decimal separator (`getLocales()[0].decimalSeparator`),
    so "12,50" means 12.50 on comma-decimal phones;
  - do not insert "," grouping while typing when the phone's decimal separator
    is ",";
  - if the iPhone's number format changes while a field is open, rewrite the
    typed text for the new mark, so "12.50" isn't read as 1250.
- **Month labels:** the client formats them from `{ year, month }` in the
  household locale. The server keeps returning `label` for old builds.

New functions in `lib/formatters.ts`, as built in phase 2. The old GBP
wrappers stay only for the unedited UK tests, and a test keeps app code off
them. `formatMonthLabel` came with the Spending tab's months in phase 3. In
Jest (Node's ICU) en-GB gives the labels the server gave before, but iOS 26.5
names September "Sep" where the server said "Sept" (§8.5).

```ts
export interface MoneyContext { locale: string; currencyCode: CurrencyCode }
export function formatMoney(minorUnits: number, context: MoneyContext): string;
export function formatChartMoney(minorUnits: number, context: MoneyContext): string;
export function currencySymbol(currencyCode: CurrencyCode): string;
export function formatMoneyInput(value: string, options?: { decimalSeparator?: string }): string;
export function parseMoneyInput(value: string, options?: { decimalSeparator?: string }): number | null;
export function minorUnitsToInput(minorUnits: number, options?: { decimalSeparator?: string }): string; // replaces (x / 100).toFixed(2) and .replace("£", "")
export function formatTimeOfDay(minutesLocal: number, context: { locale: string; uses24HourClock: boolean }): string;
export function formatQuietHours(context: { locale: string; uses24HourClock: boolean }): string;
export function formatTimeZoneName(timeZone: string): string; // "Europe/London" → "London"
export function formatMonthLabel(year: number, month: number, options: { locale: string; style: "short" | "long" }): string; // phase 3
```

**Client access:** `useHouseholdMarket()` (`lib/useHouseholdMarket.tsx`, new)
and `HouseholdMarketProvider` (`lib/HouseholdMarketProvider.tsx`, new, kept
apart so screens and tests can read the hook without Clerk or
expo-localization). The provider is mounted in `app/_layout.tsx` inside the
signed-in boundary and above `SessionSheetProvider`, because sheet modals
render at that provider's host. Outside a provider, the hook returns the legacy
GB household with the market's own clock and week start.

```ts
export interface HouseholdMarketValue extends HouseholdMarket {
  isLegacyDefault: boolean;
  decimalSeparator: "." | ","; // the iPhone's; "." when unknown
  uses24HourClock: boolean; // the iPhone's setting, else the market's
  firstWeekday: FirstWeekday; // the iPhone's setting, else the market's
}
export function useHouseholdMarket(): HouseholdMarketValue;
```

- It reads `useCachedHousehold` (`lib/useCachedQuery.ts:101`), so it works
  offline. The iPhone values come from expo-localization's `getLocales()` and
  `getCalendars()`.
- A cached household saved by an old build has no market fields and resolves to
  GB.
- List rows rendered by FlashList read the context once rather than calling a
  query each.

Server-side copy (push messages and chart labels) uses
`resolveHouseholdMarket(household).locale`. With no iPhone to ask, push copy
also takes the market's clock: `Sunday 1:30 PM` for a U.S. household and
`Sunday 13:30` for GB.

### 5.4 Time

- **Month boundaries** are computed on the server in the household's zone by
  `getMonthRangeInTimeZone`, which generalises `lib/ukCalendar.ts`.
  - It adds a guard: if local midnight on the 1st is skipped by a clock change,
    the month starts at the first instant of the 1st.
  - None of the six markets changes clocks at midnight. All changes fall
    between 01:00 and 03:45, but the guard keeps any zone correct.
- **The current month:** the client works out `{ year, month }` in the household
  zone and passes it in.
  - This keeps `Date.now()` out of Convex queries. Convex re-runs a query when
    the data it read changes, not when time passes, so today's queries can keep
    showing last month after midnight.
  - The client re-evaluates when the app comes to the foreground and at the
    household's next midnight.
- **Indexes:** monthly reads use range queries on the existing
  `by_household_and_date` index, instead of collecting every session and
  filtering in memory as all three queries do today.
- **Zones without daylight saving** (Phoenix, Honolulu, Puerto Rico, Regina,
  Whitehorse, Brisbane, Darwin, Perth) need no special code because every offset
  comes from Intl. They are in the tests.
- **Southern hemisphere:**
  - Sydney, Melbourne, Hobart and Adelaide observe DST from the first Sunday in
    October to the first Sunday in April; Lord Howe shifts by 30 minutes.
  - New Zealand observes it from the last Sunday in September to the first
    Sunday in April; Chatham is UTC+12:45, or UTC+13:45 in summer.
  - The month vectors in §8.1 cover these.
- **Changing the household zone** re-assigns months using the new zone. Only
  trips within a few hours of a month boundary can move. This is accepted and
  documented; storing a local date on each trip would need a schema change.
- **Time-zone data skew:** Convex, iOS and Node each ship their own time-zone
  database. Month maths runs only on the server, so a rule change cannot split
  two partners' totals.

**As built in phase 3:**

- **Month start:** `getMonthRangeInTimeZone` starts a month at the earliest
  instant that reads 00:00 on the 1st.
  - If a clock change skips that midnight, the month starts when the clocks
    jump. In Node 23.5's zone data this happens in Asuncion, October 2028.
  - If a clock change repeats it, the month starts at the first of the two
    midnights. This happens in Havana, November 2026.
  - Tests cover both.
- **Reading a zone's date and clock:** the formatter uses `en-GB`, 2-digit
  fields and `h23`, like the app's other zone helpers. `en-GB`'s own clock is
  0–23, so the reading holds even on an engine that ignores `hourCycle`. An
  hour shown as 24 is read as hour 0 of the same date. The month an instant
  falls in comes from its date alone.
- **Queries:** `getMonthlySessionCount` and `getMonthlySpendingHistory` take an
  optional `year` and `month`. Builds that send neither get the household's
  current month. A year without a month, or a month without a year, is
  refused.
  - With a month sent, the queries read only its index range; the history
    query reads its six months in one range.
  - Builds that send no month (build 15's history) take it from the server's
    clock. Convex re-runs a query when what it read changes, not when time
    passes, so these reads go on to the newest trip: a trip in a new month
    still re-runs the query and moves the window on, as the old read of every
    trip did.
  - New builds send `year` and `month` to the history query, which today's
    production function rejects as unknown fields. Backend release A (§7)
    must go first.
- **Client:** `useHouseholdMonth()` (`lib/useHouseholdMonth.ts`) gives the
  household's current month.
  - It checks again just after the next month starts in the household zone,
    and whenever the app returns to the foreground.
  - The timer waits at most a day, so a 31-day month never overflows it. If
    the month's end can't be worked out, it checks again in a minute rather
    than at once.
  - Its value changes only when the month does.
  - The Spending tab sends this month to `getMonthlyTotal` and
    `getMonthlySpendingHistory`, and names it in `TotalDisplay`.
- **`lib/ukCalendar.ts`** stays as a deprecated London wrapper, so its UK test
  passes unedited. Nothing else calls it.

### 5.5 Receipts

Running the current `extractReceiptTotalPence` on illustrative texts written for
this plan (they are not captured receipts):

| Illustrative text | Current GB parser | Correct |
| --- | --- | --- |
| U.S., no symbols: `SUBTOTAL 45.32` / `TAX … 3.17` / `TOTAL 48.49` / `VISA TEND 48.49` | 48.49 | 48.49 |
| U.S. with `$` | none | 48.61 |
| `**** BALANCE 48.49` | none | 48.49 |
| `TOTAL DUE 48.49` | none | 48.49 |
| Subtotal and tax only, total not captured | none | none: never the subtotal |
| Canada: `GST 5%` and `PST 7%` lines with `$` | none | 50.76 |
| Ireland with `€` | none | 45.67 |
| Australia with `$` and `GST INCLUDED IN TOTAL` | none | 45.67 |

`parseReceiptTotalPence(text, { market: "US" })` throws
"Unsupported receipt market".

**Target:** `parseReceiptTotal(text, market)` returns
`{ totalMinorUnits: number; check: "normal" | "careful" } | null`. It runs one shared
engine with per-market settings: currency markers, total labels, tax labels,
tender labels and `taxAddedAtRegister`.

**U.S. and Canada rule:**

- Find the last tax line above the last total: TAX, SALES TAX, GST, HST, PST
  or QST. Tax printed below every total, such as a per-rate summary after the
  payment, repeats tax already charged, so it doesn't move this line.
- A tax line counts even when its amount can't be read. A line that names a
  tax only for a registration number, a tax ID, an exemption, an inclusion or
  a heading, with no amount, doesn't count, though it still rules out the
  card-line fallback below.
- Take the first total line after it: TOTAL, TOTAL DUE, BALANCE, BALANCE DUE,
  AMOUNT DUE or GRAND TOTAL. Allow decoration such as leading asterisks and an
  optional `$`.
- If a subtotal and a tax line exist but no total follows, or every total comes
  before the tax, return `null` and send the user to manual entry. **Never
  return the subtotal.**
- If a candidate equals the subtotal while tax is non-zero, or while a tax
  amount above it can't be read, return `null`.
- Ignore CHANGE, CASH TEND, savings lines, TOTAL TAX and TOTAL SAVINGS.
- Use card and tender lines only when the receipt has no tax line and no total
  line, because tenders can be partial payments.

**GB, IE, AU and NZ rule:** keep today's VAT- or GST-included logic, adding `€`
(IE) and `$` (AU, NZ) and ignoring "GST included" lines.

**`vision.processReceipt`:**

- It reads the household's market through the existing authorised internal
  query (`internal.storage.getAuthorizedUploadForProcessing`, extended to return
  it) and picks the adapter.
- It adds `currencyCode` and `check` to its result. The app shows a read
  total only when that currency is the household's own; otherwise it opens
  the "We couldn't read the total" screen, so a total never shows another
  currency's sign.
- For a market without a tested adapter it returns `unsupportedMarket: true`
  instead of applying UK rules. The app then says receipt reading isn't
  available in that country yet and opens manual entry. This is what Next Shop
  brief §8.12 and its "Unsupported market" row require.

**Copy for the U.S. and Canada:**

- the scan result headline becomes "Check the total you paid", with "Including
  tax" beneath it;
- manual entry says "Enter the total you paid, including tax";
- the Finish shop sheet says "Check the total, including tax".

GB copy is unchanged.

**Fixtures:**

- Before enabling the U.S., collect at least 15 real U.S. receipts with personal
  details removed. Cover several chains, a state where groceries are tax-free,
  split payment and coupons.
- Collect 10 for each later market.
- The cap stays at 500,000 minor units (5,000.00) for all six currencies.

### 5.6 Offline replay

**Today's guarantees:**

- the queue is scoped to Clerk user and household
  (`lib/offlineQueue.ts:210-222`);
- replay is first-in, first-out with absolute intended values;
- terminal conflicts are recorded, so far only for restock Adds.

**Where money and time appear in queued work:**

| Operation | Money | Time | Effect of a per-household market |
| --- | --- | --- | --- |
| `items.add` | `estimatedPricePence` | none | A price typed in one currency could replay after a currency change |
| `items.update` | `estimatedPricePence` or `null` | none | Same (clearing with `null` is safe) |
| `items.setCompleted`, `items.remove` | none | none | None |
| `restocks.decide` | none | the server's own time | None |
| `sessions.complete` | none | `sessionDate`, captured on the phone (`lib/useOfflineItems.ts:304`) | None: months are assigned at read time in the household zone, so a shop finished at 23:50 and replayed after midnight stays in the earlier month |

Budgets, trip budgets and receipt totals are never queued; they are written
online only.

**Changes (D6), as built in phase 5:**

A missing currency means pounds. A write names `expectedCurrencyCode` only when
it carries an amount typed while the screen showed a currency other than
pounds, so every UK write, online or queued, is exactly what older builds send.
The first draft sent `"GBP"` too. Three UK tests check exact arguments, and
sending nothing for pounds keeps them, and UK phones, unaffected by the order
in which the server and a new build ship. Build 15 and earlier never name a
currency, so in a non-GB household their prices would be dropped and their
budgets refused; they can only create GB households, and the join gate
(phase 1) keeps them out of others.

1. Queued operations that carry a price name the household currency shown when
   the price was typed, unless it is pounds (`amountCurrencyField` in
   `lib/markets.ts`).
2. Legacy queued operations need no rewriting: they name no currency, which the
   server reads as pounds, the only currency when they were written.
3. `items.add` and `items.update` accept an optional `expectedCurrencyCode`.
   - On a mismatch, they save the item **without** the price and return
     `priceDropped: true`.
   - Replay records a notice, `items.price_currency_changed`, and the queue
     carries on. The notice is not a sync failure.
   - The list and Shop screens name the items in an alert under the list's
     summary: "Milk was saved without its price, which was entered in a
     different currency. Add the price again." Several items share one
     sentence. The notice clears when the item is edited, removed or priced.
4. Online money writes name their currency the same way: `setMonthlyBudget`,
   `lists.create`, the `lists.update` trip budget, `sessions.create` with a
   receipt total (built by `buildReceiptSessionInput` in `lib/receiptFlow.ts`),
   and the item sheet's direct save. On a mismatch the server refuses before
   writing, with a `ConvexError`: "This amount was entered in a different
   currency. Check it and save again." The screen shows it in place of its
   usual error. Clearing an amount needs no currency, and finishing a shop
   online (`completeShop`) sends no money.
5. A market or zone change never changes the queue scope, so no queued work is
   dropped.
6. MMKV caches:
   - `HouseholdDetail` (`lib/useCachedQuery.ts:87-98`) gains the four fields;
   - a legacy cached copy resolves to GB, and the live query replaces it when
     online;
   - the restock-review cache already stores server-resolved values.

### 5.7 Money field names (D2)

Recommendation: keep `monthlyBudgetPence`, `tripBudgetPence` and
`estimatedPricePence` (and the already-neutral `totalAmount`) as storage and
wire names, documented as minor units of the household currency. Code at module
boundaries uses `minorUnits` names and the `MoneyContext` type. This keeps
§8.12's rule that currency-neutral values cross module boundaries. It drops
only the rename that §8.12 and approval checkpoint I (brief §16) plan before a
second currency launches.

If you prefer the rename in §8.12, it needs:

- new `*Minor` fields (schema approval 1);
- dual writes and a backfill;
- both names accepted in 5 mutations and returned from about 6 queries until
  build 15 has gone;
- replay of queued operations that still use the old names;
- removal of the old fields (schema approval 2).

## 6. Change inventory: every file and function

Phases refer to §10. "No change" rows are listed so a reviewer can see they
were checked.

### 6.1 Shared library (`lib/`)

| File | Function (lines) | Today | Change | Phase |
| --- | --- | --- | --- | --- |
| `lib/markets.ts` (new) | registry, `resolveHouseholdMarket`, `marketFromRegion`, `isValidTimeZone` | none | New (§5.2) | 1 |
| `lib/householdCalendar.ts` (new) | `getMonthRangeInTimeZone`, `getYearMonthInTimeZone`, `getRecentMonthsInTimeZone` | none | Generalised from `ukCalendar`, with the midnight guard | 3 |
| `lib/ukCalendar.ts` | `getUkMonthRange` (54-62), `getUkYearMonth` (64-70) | London only | As built: kept as a deprecated wrapper over `householdCalendar` for its unedited test; no other caller | 3 |
| `lib/useHouseholdMonth.ts` (new) | `useHouseholdMonth` | none | The household's current month; checked again at the next month's start and on foreground | 3 |
| `lib/formatters.ts` | constants (1-3), `dateContext` (15-20), `formatCurrencyFromPence` (34-39), `formatChartCurrencyFromPence` (41-49), `formatCurrencyInput` (55-71), `parseCurrencyInputToPence` (73-81), date functions (83-168), `createMarketFormatters` (170-180) | GBP, en-GB and London defaults; commas stripped | §5.3 functions; defaults only through the resolver; comma-decimal support | 2 |
| `lib/formatAmount.ts` | alias (1) | GBP alias | Delete | 2 |
| `lib/useHouseholdMarket.tsx` (new) | `HouseholdMarketProvider`, `useHouseholdMarket` | none | Context from the cached household plus iPhone settings | 2 |
| `lib/shopSchedule.ts` | `shopCalendarMonth` (53-67) | Monday-first padding | `shopCalendarMonth(month: string, firstWeekday: FirstWeekday = 2)` | 2 |
| `lib/notificationSchedule.ts` | both functions | correct | No change; add the §8.1 tests | 7 |
| `lib/useCachedQuery.ts` | `HouseholdDetail` (87-98) | no market fields | Add four optional fields | 1 |
| `lib/offlineQueue.ts` | `ItemDetails`/`ItemUpdates` (14-25), `OfflineConflict` (48-55), `executeOfflineOperation` (173-208) | price without currency | `expectedCurrencyCode`; new notice type | 5 |
| `lib/useScopedOfflineQueue.ts` | `getStoredQueue` (32-35), `executeOperation` (127-155) | none | Pass each operation's outcome to replay; a price notice is not a sync failure | 5 |
| `lib/useOfflineItems.ts` | `addItem` (116-171), `updateItem` (230-270) | none | Name the currency with a price unless it is pounds; keep this list's price notices and clear one when its item is edited or removed | 5 |
| `lib/receiptFlow.ts` | `buildReceiptSessionInput` (35-57) | total without currency | Add `expectedCurrencyCode` when a total is present, unless it is pounds | 5 |
| `lib/regularSuggestions.ts` | `starterProducts` (13-20) | "Toilet roll" | Starter names per market | 6 |
| `lib/pantryCatalogue.ts` | artwork aliases (19-64) | UK aliases | Add U.S. aliases, e.g. "toilet paper", "paper towels" | 6 |
| `lib/restockEngine.ts` | sort (97) | `localeCompare(…, "en-GB")` | No change (identical for English) | none |
| `lib/productMemory.ts` | `normalizeProductName` (27) | storage key | **No change** (§4.3) | none |
| `lib/budget.ts` | all | pence names only | No change (D2) | none |
| `lib/optimisticItems.ts`, `lib/shoppingList.ts`, `components/analytics/MonthlyBudgetPrompt.tsx` | field names only | pence names only | No change (D2); they change only if D2 chooses the rename | none |

### 6.2 Convex (`convex/`)

| File | Function (lines) | Today | Change | Phase |
| --- | --- | --- | --- | --- |
| `households.ts` | `create` (21-86) | writes no market | Optional `marketCountryCode` and `planningTimeZone`; derive currency and locale; leave out an unrecognised zone; reject disabled markets; GB when absent (old builds) | 1 |
| `households.ts` | `getCurrentHousehold` (92-142) | raw fields | Add the resolved `market` object | 1 |
| `households.ts` | `join` (197-263) | none | Optional `supportsMarkets`; refuse a non-GB household to clients without it, with an "update the app" message | 1 |
| `households.ts` | `setMonthlyBudget` (145-174) | none | Optional `expectedCurrencyCode` | 5 |
| `households.ts` (new) | `setPlanningTimeZone`, `setMarket` (owner only, D3), internal read-only `countMissingMarketFields`; `backfillMarketDefaults` only if D5 changes | none | New | 1, 6 |
| `restocks.ts` | `getReview` (356; defaults 428-431) | inline GB defaults | Use the resolver | 1 |
| `restocks.ts` | `completeSetup` (613-717; 707-710) | **overwrites with GB**, and with the activating iPhone's zone | Fill only missing fields | 1 |
| `sessions.ts` | imports (7-8) | UK calendar | `householdCalendar` | 3 |
| `sessions.ts` | `getMonthlyTotal` (478-548) | London range, all sessions collected | Household zone; `by_household_and_date` range; keep the `year`/`month` arguments | 3 |
| `sessions.ts` | `getMonthlySessionCount` (554-605) | London, `Date.now()` | Optional `year`/`month`; household zone; index range (no app caller today) | 3 |
| `sessions.ts` | `getMonthlySpendingHistory` (611-695) | London, `Date.now()`, en-GB `label`, `totalPounds` | Optional `year`/`month`; household zone; `label` in the household locale; keep `totalPounds`, deprecated | 3 |
| `sessions.ts` | `create` (47-152) | none | Optional `expectedCurrencyCode` for `totalAmount` | 5 |
| `notifications.ts` | `getPreferences` (164-200), `updatePreferences` (202-297) | London fallbacks; zone only checked for being non-empty | Resolver fallback; `isValidTimeZone` | 1 |
| `notifications.ts` | `getDueDeliveries` (758; copy 810-818), `authorizeDeliveryRetry` (836; copy 864-872) | en-GB, `hour: "2-digit"` | Household locale and the market's clock (§5.3) | 2 |
| `receiptTotal.ts` | `parseReceiptTotalPence` (19-38), `extractReceiptTotalPence` (40-42) | GB only | `parseReceiptTotal(text, market)` (§5.5); keep the GB wrapper | 4 |
| `vision.ts` | `processReceipt` (19-151; 126) | always GB | Household adapter; additive result fields; `unsupportedMarket` | 4 |
| `storage.ts` | `getAuthorizedUploadForProcessing` (143-152) | returns the upload | Also return the household's resolved market | 4 |
| `items.ts` | `add` (133), `update` (311) | none | Optional `expectedCurrencyCode` returning `priceDropped` | 5 |
| `lists.ts` | `create` (118), `update` (367) | none | Optional `expectedCurrencyCode` for `tripBudgetPence` | 5 |
| `schema.ts` | money fields (31, 65, 88, 249) | "pence" comments | **No validator change** | none |
| `collaborationNotifications.ts` | activity scheduling | member zone | No change | none |

### 6.3 Screens (`app/`)

| File | Function (lines) | Today | Change | Phase |
| --- | --- | --- | --- | --- |
| `_layout.tsx` | root layout | none | Mount `HouseholdMarketProvider` | 2 |
| `household-setup.tsx` | `HouseholdSetupScreen` (20, 36) | sends the name only | Send the iPhone's region and zone; show a market confirmation when more than one market is enabled | 1 (arguments), 6 (UI) |
| `join-household.tsx` | `JoinHouseholdScreen` (22) | none | Send `supportsMarkets: true`; moved to phase 2, once the app can show a non-GB household | 2 |
| `restock-setup.tsx` | `RestockSetupScreen` (107, 114, 165-173) | London fallback; analytics market "GB" | Use the household zone and market | 1 |
| `(tabs)/analytics.tsx` | `AnalyticsScreen` (70-78) | the phone's month | Month in the household zone (`useHouseholdMonth`), passed to `getMonthlyTotal`, `getMonthlySpendingHistory` and `TotalDisplay`; the tab doesn't call `getMonthlySessionCount` | 3 |
| `settings.tsx` | `formatReminderTime` (80-84); budget prefill (195, 295); budget display (652); quiet hours (852, 871) | 24-hour; `toFixed`; raw zone ID | `formatTimeOfDay`, `minorUnitsToInput`, `formatMoney`, place names. New rows: country and currency (read-only, or the owner's change per D3), household zone, my reminder zone | 2, 6 |
| `list/[id].tsx` | `ShoppingListDetail` (45, 303, 311, 494, 551, 557) | £ icon; "Budget in pounds" | Currency icon; "Budget in" the currency's units (§2); `formatMoney`; `parseMoneyInput` | 2 |
| `receipt-confirm.tsx` | `ReceiptConfirmScreen` (77, 103-110, 327, 345) | pence comments; `toFixed` | `parseMoneyInput`, `minorUnitsToInput`; pass `check` through | 2, 4 |
| `notification-setup.tsx` | `NotificationSetupScreen` (196-197) | "20:00–08:00" | `formatTimeOfDay` | 2 |
| `(tabs)/pantry.tsx` | `PantryScreen` quantity prefill and save (146-150, 172) | `Number()` rejects "1,5" | `quantityToInput`, `parseQuantityInput` with the iPhone's decimal mark (§2) | 2 |
| `(tabs)/index.tsx`, `(tabs)/shop.tsx` | date props (index 305-306, 355-356; shop 102-103, 402-405) | already pass the household locale and zone | No change; check in §8.5 | none |

### 6.4 Components (`components/`)

| File | Function (lines) | Today | Change | Phase |
| --- | --- | --- | --- | --- |
| `ui/AmountInput.tsx` | `AmountInput` (37, 49-59) | £ default; GB input | Prefix and units from context; decimal separator | 2 |
| `settings/BudgetEditSheet.tsx` | `BudgetEditSheet` (56, 65) | "Budget in pounds"; "pounds and pence" | Label and hint with the currency's units (§2) | 2 |
| `settings/ReminderTimeSheet.tsx` | `ReminderTimeSheet` (51) | "20:00–08:00" | Formatted quiet hours | 2 |
| `receipt-confirm/ManualEntry.tsx` | `ManualEntry` (4, 34, 46, 60) | £ icon; "pounds and pence" | Currency icon; tax copy for the U.S. and Canada | 2, 4 |
| `receipt-confirm/ScanSuccess.tsx` | `ScanSuccess` (52, 62, 82) | "Receipt total found"; GBP; "e.g. Tesco" | `formatMoney`; U.S. and Canada copy; store example per market | 2, 4, 6 |
| `lists/FinishShopSheet.tsx` | `FinishShopSheet` (3, 106, 128) | £ icon | Currency icon; U.S. and Canada copy | 2, 4 |
| `lists/EditItemSheet.tsx` | `EditItemSheet` (247, 433-441); unit options (41) | `.replace("£", "")`; "tin" | `minorUnitsToInput`; "can" in the U.S. and Canada | 2, 6 |
| `lists/CreateListSheet.tsx` | `CreateListSheet` (183-191) | none | Prefix comes through `AmountInput` | 2 |
| `lists/CategoryChip.tsx` | `CATEGORIES` (31-32) | Tesco, Sainsbury's | GB only; stored values still render | 6 |
| `lists/ListItem.tsx` | `ListItem` (461) | GBP | `formatMoney` | 2 |
| `lists/ShoppingListSummary.tsx` | `ShoppingListSummary` (54-56) | GBP | `formatMoney`; "planned before tax" in the U.S. and Canada (D8) | 2, 4 |
| `restocks/NextShopCard.tsx` | `NextShopCard` (38-40, 92) | GBP; `hour: "2-digit"` | `formatMoney`; `hour: "numeric"` | 2 |
| `restocks/QuickCheckSection.tsx` | dates (269-272) | already pass the household locale and zone | No change; check in §8.5 | none |
| `restocks/NextShopScheduleSheet.tsx` | `NextShopScheduleSheet` (137, 195) | headers M T W T F S S; zone ID | Headers from the first weekday; the zone's city (§2) | 2 |
| `restocks/shopping-time-picker.tsx`, `restocks/shopping-time-picker.web.tsx` | `ShoppingTimePicker` (26, 46-48; web 24) | "Time (24-hour)"; `locale="en-GB"` | The iPhone's clock; "Time" on a 12-hour clock, "Time (24-hour)" on a 24-hour one (§2); the web picker is unchanged | 2 |
| `analytics/TotalDisplay.tsx` | `TotalDisplay` (17, 27-33, 64-68) | London month; GBP | Month name in the household zone and locale, from an optional `month` prop; `formatMoney` | 2, 3 |
| `analytics/SessionHistoryCard.tsx` | `SessionHistoryCard` (39, 46, 56-65) | London date; GBP; variance | Household context; "before tax" note (D8) | 2, 4 |
| `analytics/ReceiptImageViewer.tsx` | `ReceiptImageViewer` (131-133) | London date; GBP | Household context | 2 |
| `analytics/SpendingChart.tsx` | `SpendingChart`, `Tooltip` (144, 181, 208, 287, 316) | GBP; label from the server | `formatChartMoney`; label made on the client | 2, 3 |
| `analytics/MonthOverMonthComparison.tsx` | `MonthOverMonthComparison` (41) | GBP | `formatMoney` | 2 |

### 6.5 Existing tests with UK assumptions

Keep every UK assertion and add market cases alongside:

- `lib/formatters.test.ts`, `lib/ukCalendar.test.ts` (as built, it stays
  unedited, and `householdCalendar.test.ts` repeats its London cases),
  `lib/notificationSchedule.test.ts`,
  `lib/shopSchedule.test.ts`, `lib/budget.test.ts`, `lib/analytics.test.ts`,
  `lib/useRestockDecisionActions.test.tsx`, `lib/offlineQueue.test.ts`;
- `convex/receiptTotal.test.ts`, `convex/sessions.test.ts`,
  `convex/notifications.test.ts`, `convex/notificationLifecycle.test.ts`,
  `convex/restocks.test.ts`;
- `components/ui/AmountInput.test.js`,
  `components/receipt-confirm/ScanSuccess.test.tsx`,
  `components/lists/CreateListSheet.test.tsx`;
- `__tests__/settings.test.js`, `__tests__/quick-check.test.tsx`,
  `__tests__/next-shop-schedule.test.tsx`, `__tests__/plan-notification.test.tsx`,
  `__tests__/restock-setup.test.js`, `__tests__/receipt-confirm.test.tsx`.

## 7. Rollout and migration sequence

1. **Backend release A (additive, no visible change):**
   - the resolver, market arguments on `create` and `join`, the `completeSetup`
     fix and zone validation;
   - household-zone months, which give identical results for GB;
   - the receipt adapter refactor, with GB output identical;
   - the `expectedCurrencyCode` arguments.

   Deploy to development, run the tests, then deploy to production with approval.
2. **Count:** run the read-only count in development and production, and record
   how many households rely on the GB default. Nothing is written.
3. **App build N (only GB enabled):**
   - formatting through the provider, currency stamping on queued prices and the
     comma-decimal fix;
   - Settings shows place names.

   UK households see no other change. Release to TestFlight.
4. **App build N+1, inside V2:**
   - the market confirmation at household creation, the Settings rows and U.S.
     content;
   - the U.S. is enabled only for internal and TestFlight testing;
   - the join gate stops build 15 and earlier from joining a U.S. household.
5. **U.S. verification** (§8.5–8.7), then real U.S. screenshots. After that come
   the separate release decisions: country availability, metadata and the
   listing, all outside this plan.

## 8. Tests

### 8.1 Unit tests (Jest)

**`lib/householdCalendar.test.ts`:**

- *Gives every zone a month start on the 1st, 2026–2030.* For every
  `Intl.supportedValuesOf("timeZone")` zone and every month:
  - the start's local date is the 1st;
  - one minute earlier is the previous day;
  - `endExclusive` equals the next month's start.

  The whole check takes about 0.6 s in Node, and about 1.3 s in Jest.
- *Starts a month whose midnight a clock change skips or repeats* (Asuncion,
  October 2028; Havana, November 2026), on the 1st and no earlier.
- *Keeps the London results:* `getMonthRangeInTimeZone(2026, 3, "Europe/London")`
  equals `{ start: Date.UTC(2026, 2, 31, 23), endExclusive: Date.UTC(2026, 3, 30, 23) }`.
- *Fixed vectors* (computed with Node 23.5, ICU 76.1, tzdata 2024b):

  | Zone | Month | Start (UTC) | End, exclusive (UTC) | Hours |
  | --- | --- | --- | --- | --- |
  | America/New_York | Mar 2027 | 03-01 05:00 | 04-01 04:00 | 743 |
  | America/New_York | Nov 2027 | 11-01 04:00 | 12-01 05:00 | 721 |
  | America/Phoenix | Mar 2027 | 03-01 07:00 | 04-01 07:00 | 744 |
  | Pacific/Honolulu | Jan 2027 | 01-01 10:00 | 02-01 10:00 | 744 |
  | America/St_Johns | Mar 2027 | 03-01 03:30 | 04-01 02:30 | 743 |
  | America/Regina | Mar 2027 | 03-01 06:00 | 04-01 06:00 | 744 |
  | Australia/Sydney | Apr 2027 | 03-31 13:00 | 04-30 14:00 | 721 |
  | Australia/Sydney | Oct 2027 | 09-30 14:00 | 10-31 13:00 | 743 |
  | Australia/Brisbane | Oct 2027 | 09-30 14:00 | 10-31 14:00 | 744 |
  | Australia/Adelaide | Oct 2027 | 09-30 14:30 | 10-31 13:30 | 743 |
  | Australia/Lord_Howe | Oct 2027 | 09-30 13:30 | 10-31 13:00 | 743.5 |
  | Pacific/Auckland | Apr 2027 | 03-31 11:00 | 04-30 12:00 | 721 |
  | Pacific/Auckland | Oct 2027 | 09-30 11:00 | 10-31 11:00 | 744 |
  | Pacific/Chatham | Oct 2027 | 09-30 10:15 | 10-31 10:15 | 744 |
  | Europe/Dublin | Apr 2027 | 03-31 23:00 | 04-30 23:00 | 720 |

- *Which month an instant belongs to:*
  - 2027-03-01T06:30Z is February in America/Phoenix but March in London;
  - 2027-02-28T22:00Z is March in Australia/Sydney but February in London.

**`lib/markets.test.ts`:**

- `resolveHouseholdMarket({})` gives GB, GBP, en-GB and Europe/London with
  `isLegacyDefault: true`.
- A US household in Phoenix resolves to USD, en-US and America/Phoenix.
- An invalid zone falls back to the market's default and is flagged.
- `marketFromRegion("DE")` is `null`.
- Every default zone and offered zone passes `isValidTimeZone`.

**`lib/formatters.test.ts`** (existing UK tests unchanged):

- Money:
  - en-US/USD, en-AU/AUD and en-CA/CAD render 123456 as `$1,234.56`;
  - en-IE/EUR renders `€1,234.56`;
  - en-US renders a negative 1250 as `-$12.50`.
- Dates: en-US gives `Mar 5, 2027` and en-GB `5 Mar 2027`. Avoid September in
  exact-string tests, because "Sep" and "Sept" differ between ICU versions and
  platforms.
- Times for 18:00:
  - `6:00 PM` (en-US), `18:00` (en-GB), `6:00 pm` (en-AU), `6:00 p.m.` (en-CA);
  - en-US with `hour12: false` gives `18:00`.
- Input:
  - `parseMoneyInput("12,50", { decimalSeparator: "," })` is 1250;
  - `parseMoneyInput("1,234.56")` is still 123456;
  - `formatMoneyInput("1234,5", { decimalSeparator: "," })` is `1234,5`;
  - `minorUnitsToInput(4567)` is `45.67`.

**`lib/shopSchedule.test.ts`:**

- `shopCalendarMonth("2027-08", 1).cells[0]` is `"2027-08-01"` (1 August 2027
  is a Sunday). The Monday-first default is unchanged:
  `shopCalendarMonth("2027-08").cells.slice(0, 7)` equals
  `[null, null, null, null, null, null, "2027-08-01"]`.
- Skipped times return `null`: New York on 2027-03-14 at 02:30, and Sydney and
  Lord Howe on 2027-10-03 at 02:15.
- New York on 2027-11-07 at 01:30 gives 05:30 UTC.

**`lib/notificationSchedule.test.ts`:** the 10 rows of §4.1.

**`convex/receiptTotal.test.ts`** (all GB tests kept):

- U.S. cases:
  - amounts with `$`, `**** BALANCE` and `TOTAL DUE`;
  - subtotal and tax with no total gives `null`;
  - a tax-free receipt gives the TOTAL line;
  - with split payment, the TOTAL wins over the card line;
  - `CHANGE DUE 0.00` is ignored;
  - a total equal to the subtotal while tax is non-zero gives `null`;
  - a tax summary printed after the payment doesn't hide the total;
  - a total before the tax, or equal to the subtotal under an unreadable tax
    amount, gives `null`; registration and tax-ID lines don't count as tax.
- Canada: GST plus PST, and HST.
- Ireland: `€`.
- Australia and New Zealand: "GST INCLUDED" lines are ignored.
- An unsupported market gives `null` without throwing.
- A real-receipt suite: each anonymised receipt with its total recorded by hand.

### 8.2 Convex handler tests (existing mocked-context pattern)

- **`households.create`:**
  - US arguments store US, USD, en-US and the zone;
  - a currency sent by the client is ignored;
  - no arguments (build 15) gives GB;
  - a disabled market is refused;
  - an unrecognised zone is left out, and the household is still created.
- **`households.join`:** a client without `supportsMarkets` gets a readable
  update message for a non-GB household; GB households are unaffected.
- **`restocks.completeSetup`:** a US household keeps US, USD and en-US; a legacy
  household with no fields gets GB.
- **`sessions.getMonthlyTotal`:**
  - for a Phoenix household, a trip at 2027-03-01T06:30Z counts towards
    **February**;
  - for a Sydney household, a trip at 2027-02-28T22:00Z counts towards
    **March**;
  - both read `by_household_and_date` with `gte`/`lt`.
- **`sessions.getMonthlySpendingHistory`:**
  - six months that span the March and November 2027 U.S. clock changes;
  - en-US labels; empty months present;
  - `year`/`month` arguments respected, and calls without them still work.
- **`notifications.updatePreferences`:** ignores `"Europe/Londn"`. A new row
  takes the household's zone, and a saved row keeps its own.
- **Push copy:** an en-US shop reminder shows its time with no leading zero
  (`1:30 PM`); en-GB is unchanged.
- **`items.add` / `items.update`:**
  - a mismatched `expectedCurrencyCode` saves the item without its price and
    returns `priceDropped`;
  - a matching code saves the price;
  - a missing code means pounds: a GB household's price is saved (old builds),
    a U.S. household's is dropped;
  - clearing a price needs no code.
- **`setMonthlyBudget`, `lists.create`, the `lists.update` trip budget and
  `sessions.create` with a total:** a mismatch is refused and nothing is
  written; a missing code is accepted for a GB household; removing an amount
  needs no code.
- **`countMissingMarketFields`:** counts households missing any of the four
  fields and writes nothing.
- **`backfillMarketDefaults`, only if D5 changes:**
  - a dry run writes nothing and reports counts;
  - only missing fields are filled;
  - a second run changes nothing;
  - cursor batches work.
- **`vision.processReceipt`:** a household in a market without a tested adapter
  gets `unsupportedMarket: true`, and the GB parser is never called for it.

### 8.3 Offline replay tests

- `lib/offlineQueue.test.ts`: a price the server drops records a notice and
  replay continues in order; a kept price records nothing.
- `convex/sessions.test.ts`: a shop finished offline at 23:50 on 31 March in
  Phoenix (`sessionDate` 2027-04-01T06:50Z) and replayed after midnight counts
  towards March.
- `lib/useShoppingList.offline.test.tsx`:
  - a U.S. household's queued prices name dollars; a cleared price and an item
    without one name none;
  - a UK price is queued exactly as older builds queued it;
  - a legacy queued price replays as it was stored;
  - a price added offline in a USD household shows `$3.49` while pending and
    after replay;
  - a dropped price: the item is saved without it and named in the notice, the
    queue carries on, and no sync failure is shown;
  - the notice clears when the item is edited, removed or priced;
  - queued work is kept when the household zone changes.

### 8.4 Component tests

- **`AmountInput`:** `$` for USD and `€` for EUR, £ unchanged. The budget and
  manual-total hints around it say "dollars and cents" and "euros and cent".
- **Receipt and finish copy:** `ScanSuccess`, `ManualEntry` and
  `FinishShopSheet` mention tax in the U.S.; GB copy is unchanged, and the
  existing `£45.67` test still passes.
- **Settings in en-US:**
  - reminder options `9:00 AM`, `1:00 PM` and `6:00 PM`;
  - quiet hours `8:00 PM–8:00 AM`;
  - the zone shown as "New York";
  - the budget shown as `$400.00`.
- **`NextShopScheduleSheet`:** headers start on Sunday in the U.S. and on Monday
  in GB.
- **Spending tab:** with the phone's clock at 2027-03-01T05:00Z and a
  Los Angeles household, the month shown is February.

As built in phase 3:

| File | Tests |
| --- | --- |
| `lib/householdCalendar.test.ts` | Month ranges |
| `convex/sessionMonths.test.ts` | The three month queries |
| `lib/useHouseholdMonth.test.tsx` | Rollover, foreground and value stability |
| `__tests__/spending-month-market.test.tsx` | The tab's query arguments |
| `__tests__/spending-month-labels.test.tsx` | Month names in `TotalDisplay` and the chart: U.S. "Sep", UK "Sept" |

### 8.5 Device and daylight-saving checks (manual)

Hermes formats with iOS, not with the Node ICU that Jest uses, so check on a
physical iPhone.

- **Setup:**
  - in Settings → General → Date & Time, turn off Set Automatically, pick a
    city, and set 24-Hour Time;
  - in Settings → General → Language & Region, set the region, First Day of
    Week and Number Format.

  iOS simulators share the Mac's zone.
- **Clock and number format:**
  - with 24-Hour Time on and then off, check times (including the shop-time
    spinner) on a UK iPhone ("18:00", then "6:00 pm") and for a U.S. household
    ("18:00", then "6:00 PM");
  - with an amount typed but not saved, change Number Format, return to the
    app, and check that the amount is unchanged.
- **Matrix:** check money, dates, times, week start and amount entry, including
  on one comma-decimal region, for:
  - en-US: New York, Phoenix and Honolulu;
  - en-CA: St John's and Regina;
  - en-AU: Sydney, Brisbane and Lord Howe;
  - en-NZ: Auckland;
  - en-IE: Dublin;
  - en-GB: London.
- **2027 clock changes:**

  | Market | Clocks change |
  | --- | --- |
  | U.S. and Canada | 14 March and 7 November |
  | UK and Ireland | 28 March and 31 October |
  | Australia | 4 April and 3 October |
  | New Zealand | 4 April and 26 September |

  For each change, confirm that:
  - the next reminder arrives at the saved local time;
  - shop times inside the skipped hour are refused;
  - totals land in the right month on the 1st.
- **Month ends:** record trips at 23:50 local time on the last day and at 00:10
  on the 1st, in New York, Phoenix, Honolulu, Sydney and Auckland. Each must
  land in the right month on both devices.
- **Spending tab rollover:** leave the Spending tab open across midnight at a
  month's end, and also background the app across it. Both times the tab must
  show the new month without a relaunch.
- **UK chart labels:** the six-month chart now names its months on the iPhone,
  as trip dates already were, rather than taking the server's label. With
  September in view on a UK household, record whether iOS shows "Sept", as
  the server did, or "Sep".
  - **Result, 11 December 2026:** iOS 26.5 shows "Sep" for en-GB, matching
    its trip dates ("15 Sep 2026"); the server and Jest say "Sept". The owner
    chose to keep "Sep", so there is no code change (§2).

### 8.6 Two-device sync (manual; two iPhones, or an iPhone and a simulator)

1. Device A (New York) creates a U.S. household and device B (set to Phoenix)
   joins. Both show `$`, month-first dates and the same monthly total, and each
   member's reminders arrive at their own 18:00.
2. A changes the household zone. B updates without a restart, and reminders are
   recalculated.
3. B goes offline, adds two priced items and finishes the shop at 23:50 on the
   last day, then reconnects after midnight. The items and the trip appear on A,
   and the trip is in the earlier month on both devices.
4. While no money is recorded, A changes the currency (if D3 allows it) while B
   has a queued price. B shows the "price not saved" notice, and A sees the item
   without a price.
5. Build 15 tries to join the U.S. household. It gets a readable update message
   and does not join.
6. A UK household on the new build looks the same as on build 15. Compare
   screenshots.

### 8.7 Release checks

- `pnpm typecheck`, `pnpm test` and `pnpm lint` pass.
- At least 10 real U.S. receipts are scanned on a release build.
- Only then capture U.S. screenshots, from a real U.S. household. Never simulate
  USD.

### 8.8 Review focus

These five failures are the most likely to reach a person if missed. Each has
a test above.

1. **Comma-decimal keyboards** turn 12,50 into 1,250.00 (§8.1 input tests and
   §8.5).
2. **Evening or morning shops at a month boundary** land in the wrong month
   (§8.2 and §8.5).
3. **A subtotal or partial card payment** is taken as the receipt total in the
   U.S. or Canada (§8.1 receipts).
4. **An old build joins a non-UK household** and shows £ (§8.2 join and §8.6
   step 5).
5. **Setup overwrites a household's market** with GB (§8.2 `completeSetup`).

### 8.9 Phase 7 verification (11 December 2026)

Every case listed in §8.1–§8.4 has a test, except the real-receipt suite:
it is in place, but its anonymised receipts are still to be collected (the
five to-dos). Phase 7 added the last two groups:

- the ten §4.1 reminder rows, each also checked against the saved local time
  (`lib/notificationSchedule.test.ts`);
- the shop schedule's Sunday-first grid, the skipped New York, Sydney and
  Lord Howe times, and New York's repeated 01:30 (`lib/shopSchedule.test.ts`).

When the code was briefly broken to add a day as 24 hours, or to accept a
skipped time, every row that crosses a clock change failed.

Some cases live in other files than §8.1–§8.4 name:

| Section | Where |
| --- | --- |
| §8.1 formatters | `lib/formattersMarket.test.ts`; amount entry also in `__tests__/amount-entry-market.test.tsx` |
| §8.1 receipts | `convex/receiptTotal.test.ts`, `convex/receiptTotalMarkets.test.ts`; real receipts are to-dos in `__tests__/real-receipts.test.ts` |
| §8.2 households | `convex/households.test.ts` (`create`, `join`, the count); `convex/completeSetupMarket.test.ts` |
| §8.2 months | `convex/sessionMonths.test.ts` |
| §8.2 reminders and push copy | `convex/notificationPreferencesMarket.test.ts`, `convex/pushCopyMarket.test.ts` |
| §8.2 money and receipts | `convex/moneyCurrency.test.ts`, `convex/visionMarkets.test.ts` |
| §8.4 | `__tests__/currency-copy-market.test.tsx`, `receipt-tax-copy-market`, `settings-market`, `next-shop-schedule-market`, `spending-month-market` |

`backfillMarketDefaults` was not built, because D5 did not change.

**Gates:** `pnpm typecheck`, Convex `tsc` and `pnpm lint` (0 errors, 17
warnings, as on `main`) pass; `pnpm test`: 144 suites, 980 passed, 5 to-do.

**Manual checks before phase 6.** No build can create a U.S. household yet:
only GB is enabled, and the U.S. is enabled for internal testing in build N+1
(§7 step 4), which waits for phase 6. Reminders and trips finished online
take their time from the server, so changing the iPhone's clock doesn't move
them across a clock change or a month end. The Spending tab's month follows
the iPhone's clock.

- **On a UK household now:** §8.5's 24-hour and Number Format checks, the
  en-GB row of the matrix with one comma-decimal region, refusal of a shop
  time in the UK's skipped hour (01:00–02:00 on 28 March 2027), the Spending
  tab rollover, and §8.6 step 6.
- **On the real dates:** reminders and totals across a clock change (next:
  14 March 2027 in the U.S., 28 March 2027 in the UK), and §8.5's month ends.
- **With a U.S. household:** §8.5's U.S. rows, §8.6 steps 1–5 and §8.7's real
  U.S. receipts. §8.6 steps 2 and 4 also need phase 6's zone and currency
  settings. The Canadian, Australian, New Zealand and Irish rows wait for
  those markets.

## 9. Risks

| # | Risk | Impact | Mitigation |
| --- | --- | --- | --- |
| R1 | A non-UK household is stored or shown as GB: `create` writes nothing and `completeSetup` overwrites | High: wrong currency and months | Do phase 1 first; the resolver flags legacy defaults; tests in §8.2 |
| R2 | Build 15 and earlier always format GBP | High for a U.S. household's partner | Additive API; join gate; enable markets only in builds that support them |
| R3 | A currency change mixes amounts | Medium | Lock currency once money is recorded (D3); amounts name the currency they were typed in (phase 5) |
| R4 | A U.S. or Canadian receipt yields the subtotal or a partial payment | High: damages trust | The after-the-tax rule; `null` when unsure, including an unreadable tax amount; "including tax" confirmation; real fixtures before launch |
| R5 | Planned totals exclude sales tax, so trips look over plan | Medium | "Before tax" labels (D8) |
| R6 | iOS formatting differs from Node ICU in Jest ("Sep"/"Sept", "p.m.") | Low to medium | Device matrix (§8.5); tests avoid fragile strings |
| R7 | Time-zone rules change, and server, iPhone and Node data differ | Low | Month maths on the server only; all-zone property tests; keep Expo and iOS current |
| R8 | Comma-decimal phones multiply amounts by 100 (already affects UK users) | High per incident | Phase 2 fix and tests |
| R9 | Cached Convex queries that read `Date.now()` keep last month after midnight | Low | The client passes `year`/`month` |
| R10 | Raw zone IDs, and members who travel or move | Low | Place names; "Use this iPhone's time zone" |
| R11 | British content in the U.S. ("tin", "Toilet roll", Tesco and Sainsbury's chips, metric units only) | Medium: the app feels foreign | Phase 6 content and V2 copy review |
| R12 | This work crowds out V2 | Medium | Phases 1–5 have no UI; phase 6 is designed inside V2 |
| R13 | Quebec French law and each market's privacy rules | Blocks the Canadian launch | Legal advice before Canada; a policy review per market |

## 10. Effort and order

Estimates assume one developer who knows the codebase, and include writing
tests. They exclude design time, testers collecting receipts, App Store work and
review cycles.

| Phase | Work | Days | Depends on | Visible to UK users? | During V2 design? |
| --- | --- | --- | --- | --- | --- |
| 1 | Market model: resolver, `create`/`join` arguments, `completeSetup` fix, zone validation, read-only count | 3–4 | D2, D4, D5 | No | Yes |
| 2 | Formatting: formatters, provider, 22 call sites, 5 amount fields, icons, copy, times, week start, push copy | 4–6 | 1 | Only the comma fix, zone names, and dates for the few UK households stored outside London (§2) | Yes; wording goes through V2 review |
| 3 | Months: `householdCalendar`, three session queries on the index, the Spending tab's month | 2–3 | 1 | Only for the few UK households stored outside London, whose months follow that zone (§2). An iPhone abroad now sees London's month, as the heading already named it | Yes |
| 4 | Receipts: GB refactor and U.S. adapter, `vision`, U.S. and Canada copy, fixtures | 3–4, plus receipt collection | 1, 2 | No | Yes |
| 5 | Offline replay: currency stamping, server guard, notice | 2–3 | 1, 2, D6 | No | Yes |
| 6 | Household-setup and Settings UI; U.S. content | 4–5 | 1–5, V2 designs | Not until a second market is enabled | No: design inside V2 |
| 7 | Verification and U.S. release preparation | 3–4 | 1–6 | No | No |
| **U.S. total** | | **21–29 days (about 5–6 weeks)** | | | |
| Wave 2 | Australia, New Zealand and Ireland: enable, receipt fixtures, content check, southern-hemisphere clock checks | 4–6 | U.S. done | No | No |
| Wave 3 | Canada (English): GST/HST/PST receipts, en-CA checks, content. French needs legal advice and separate localisation work, not estimated here | 3–5, plus legal | Wave 2 | No | No |

**Why this order:**

- Phase 1 comes first because today any non-UK household would silently become
  GB at setup.
- Phases 2 and 3 mostly touch different files, so two people could run them in
  parallel; they share only `TotalDisplay`, `SpendingChart` and the Spending
  tab.
- Phases 4 and 5 need the market context from 1 and 2.
- Phase 6 waits for V2 designs.
- Australia, New Zealand and Ireland come before Canada. They need no tax rule
  and use UK-like wording. The 10 December U.S. research report (see D9) also
  notes that Apple already indexes the English (U.K.) listing in all three.

## 11. Out of scope

- French (Canada) or any other language.
- Currency conversion, or more than one currency per household.
- Android.
- App Store Connect, `metadata/`, the listing docs, the website and screenshots.
- Pricing and paywall.
- Converting units beyond labels.
- Retailer integrations.
- Making the market fields required in the schema.
- Removing the two unused session queries.

## 12. How this was checked

- Every file in §6 was read at `02172a8`. The UK-only assumptions were found by
  searching `app/`, `components/`, `convex/`, `lib/`, `__tests__/`, `types/`
  and `constants/` for GBP, £, pence, pounds, en-GB, Europe/London, the UK
  calendar helpers, Intl and Date APIs, `toFixed`, currency icons and UK retail
  vocabulary.
- After writing, every file and line reference in this plan was re-checked
  against the code. A final search found 53 non-test files with a match, and
  each is listed in §6.
- The real `lib/notificationSchedule.ts`, `lib/shopSchedule.ts`,
  `lib/formatters.ts` and `convex/receiptTotal.ts` were copied to a scratch
  folder (not committed) and run in Node 23.5.0 (ICU 76.1, tzdata 2024b).
- The month algorithm in `lib/ukCalendar.ts` was run with the zone as a
  parameter for 417 zones × 60 months:
  - 25,019 of 25,020 month starts were correct;
  - the miss is America/Asuncion, October 2028, where that time-zone data skips
    local midnight on 1 October, so the algorithm returns 23:00 on 30 September;
  - the guard in §5.4 handles any such zone, and none of the six markets has
    one.
- Week starts and clock styles come from CLDR via Node's `Intl.Locale` and
  `Intl.DateTimeFormat`.
- Formatting outputs quoted here come from Node's ICU. The iPhone may differ in
  small ways, which is why §8.5 exists.
