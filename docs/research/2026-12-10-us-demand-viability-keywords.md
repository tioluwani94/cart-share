# OurPantry: U.S. demand, viability and keyword research, with a next-market screen

Date: **10 December 2026**. Main market: **United States** (DataForSEO location 2840, Astro store `us`), English, iPhone. Lighter screen: **Canada** (2124, `ca`), **Australia** (2036, `au`), **New Zealand** (2554, `nz`) and **Ireland** (2372, `ie`).

Status: **research only.** This work did not change App Store Connect, the saved listing, the files in `metadata/`, `docs/APP_STORE_LISTING.md`, the website or the decisions in `CLAUDE.md`. Nothing was published, posted, committed or pushed. Every name, price, paywall, market order and copy idea below is a **hypothesis**, not a decision.

This report is the U.S. companion to the UK study, [2026-12-10-demand-viability-keywords.md](2026-12-10-demand-viability-keywords.md). The UK study holds the shared method, and this report reuses its U.S. data where it already existed.

Companion files:

- [2026-12-10-us-keywords.csv](2026-12-10-us-keywords.csv): 1,571 keyword rows.
  - **U.S.:** 126 App Store rows (Astro) and 677 web rows (DataForSEO).
  - **Market screen:** 128 App Store rows and 640 Google Ads rows for Canada, Australia, New Zealand and Ireland.
- [2026-12-10-us-research-evidence.json](2026-12-10-us-research-evidence.json): parsed evidence with sources, the cost log and the scored variants.
- [2026-12-10-competitor-low-ratings-evidence.json](2026-12-10-competitor-low-ratings-evidence.json), added later the same day and shared with the UK study: coded competitor reviews (review IDs, themes and short paraphrases; no review text), comparison-keyword volumes, results pages and listing facts behind [§5.3](#53-recent-us-low-ratings) to [§5.5](#55-us-comparison-table).

How to read the numbers:

- **Absolute, modelled.** Google search volume, CPC, AI search volume and modelled traffic are estimates. They are not counts.
- **Relative index.** Astro popularity (5–100; 5 is the floor) and difficulty (0–100), keyword difficulty (KD), the Google Ads competition index and Google Trends are relative indices. They are not search counts or forecasts.
- **Measured.** Store ratings, prices and live results pages were observed directly on 10 December 2026 unless stated otherwise.
- **Derived.** A number marked *derived* is this report's own calculation from sourced inputs.
- OurPantry is **not live** in any of the six storefronts checked. No real OurPantry ranking exists, and Astro's placeholder ranks are ignored.

---

## 1. Verdicts

| Question | Verdict | Confidence | What would change it |
|---|---|---|---|
| **1. Is the pain real in the U.S.?** | **Yes, and it takes the same shape as in the UK.** Households forget regular items and make last-minute trips, and one default person carries the remembering. U.S. surveys on who carries that load are stronger than the UK's: 82% of families have a default person for meals and shopping (2026). Evidence that partners buy duplicates is still anecdotal. Budget pressure is real but has changed character: U.S. food-at-home inflation was 1.8% in the year to September 2026, so the hook is the **level** of spending, not a new price shock. | **Medium-high** that the pain exists and recurs. **Medium** on intensity. **Low** on duplicates between partners. | A U.S. survey on forgotten items and extra trips (none found); U.S. beta households' data; a manual Reddit read, which automation could not reach. |
| **2. Is the U.S. viable, and what could it earn?** | **Viable as the largest organic market, with more upside than the UK and harder to win.** Google demand is about **6.7× the UK's** on the same 147 keyword seeds, but the four core list apps have about **12.7× the ratings**. AnyList is named in 15 of 24 U.S. AI answers. Year-1 gross revenue (*derived*, at a $14.99/year household-plan hypothesis): about **$2.1k** conservative, **$16.2k** base, **$90k** optimistic, or $1.8k, $13.8k and $76k after Apple's 15%. Paid acquisition does not pay back. **Nothing can ship to the U.S. yet:** the code still hard-codes GBP, en-GB and Europe/London. | **Medium-low.** The U.S. benchmarks are better than Europe's, but the incumbents are far larger and OurPantry's own funnel is unknown. | UK launch data (partner join rate, week-4 retention, download-to-paid); a U.S. beta with real households; the U.S. readiness work in [§6.6](#66-us-launch-prerequisites). |
| **3. Which U.S. keywords?** | **Keep the saved U.S. title, "OurPantry: Grocery List", and the subtitle.** At U.S. launch, replace the keyword field with **US-E**, which supersedes the UK report's US-B: re-scored on 126 U.S. keywords, US-E scores 300.6 (383.5 if the Shopping category is indexed) against US-B's 280.8 (363.7). Treat "Shared shopping, remembered" (**US-F**) as a later subtitle test. On the web, lead with **grocery-budget and weekly-staples** pages, which are low-difficulty and rising, and an honest comparison page after launch. Use retailer names in web content only. | **Medium.** Astro is relative and seasonal, and no ranks exist yet. **Medium-high** for the web clusters. | Real U.S. ranks two to four weeks after launch; an Astro re-run in February 2027; Search Console impressions. |
| **4. Which market follows the U.S.?** | **Australia, with New Zealand and Ireland as near-free additions; Canada after that.** Australia, New Zealand and Ireland search with UK wording ("shopping list"), and Apple already indexes the English (U.K.) listing in all three storefronts, so the UK keyword work carries over. Together they have 27,140 monthly searches on the shared seeds, close to the UK's 34,590. Canada uses U.S. wording and has the highest iPhone share (64.75%). It also needs its own English (Canada) listing and legal advice on Quebec's French-language rules, and its list incumbents are the strongest relative to demand. **Every one of these markets first needs the same currency, date and time-zone work as the U.S.** | **Medium.** This is a demand screen, not a full study. | A test of whether an English (Australia) listing ranks; legal advice on Quebec; UK launch results. |
| **5. What do U.S. competitors' recent low ratings tell us?** *(added later on 10 Dec 2026)* | **The U.S. list leaders are steady, and the openings come from events.** Only 5% of AnyList's and 8% of OurGroceries' recent written U.S. reviews are 1–2★, no worse than in the six months before. The waves hit adjacent or smaller apps: Paprika 4's subscription change (135 U.S. low ratings in November alone), Mealime's closure and Out of Milk's recurring sync failures. **Sync failures are the top theme in U.S. list-app low ratings** (18 of 57); half of those mention a partner or family member. Comparison searches are small, with no "vs" term above 30 a month. Switcher searches jump within weeks of an event: "mealime alternative" went from 10 a month to 1,000 in October 2026. See [§5.3](#53-recent-us-low-ratings) to [§5.5](#55-us-comparison-table). | **Medium** for the themes; **high** for the dated events. | U.S. beta reviews; a repeat of this read in March 2027. |

**Biggest risk.** The U.S. incumbents are very large, and free substitutes are everywhere:

- AnyList and OurGroceries each have more than 80,000 U.S. ratings and lead the AI answers.
- Apple Reminders, Walmart, Instacart and Alexa offer free shared or reorder lists.

OurPantry would arrive with no U.S. reviews, a name shared with two unrelated apps, and code that is not yet U.S.-ready. It must win organically: App Store search on budget and staples terms, the partner invite, content and communities. It cannot start until the U.S. build is ready and the UK launch has proved the funnel.

---

## 2. How the U.S. differs, and what changed since September

### 2.1 The U.S. compared with the UK

| Measure | U.S. | UK | Source and type |
|---|---:|---:|---|
| Google searches a month, 147 shared seeds (deduplicated, competitor brands excluded) | 232,660 | 34,590 | Google Ads, 10 Dec 2026; modelled. *Derived* ratio ≈ 6.7× |
| Of which core list, sharing, regulars and budget terms | 165,600 | 23,550 | As above |
| Leading list term | "grocery list" 60,500 | "shopping list" 8,100 | Google Ads; modelled |
| Keyword groups showing a Google AI Overview | 97% (400 of 412) | 59% (208 of 350) | DataForSEO Labs keyword universe |
| Ratings of the four core list apps (AnyList, OurGroceries, Bring!, Listonic) | 188,921 | 14,879 | iTunes Lookup, measured. *Derived* ratio ≈ 12.7× |
| Households | 137.1m (2026) | 29.0m (2025) | CPS ASEC via FRED; ONS |
| iOS share of mobile web page views (Nov 2026) | 56.7% | 51.43% | StatCounter (page views, not devices) |
| Developer proceeds from a 14.99 list price | $12.74 (85%) | £10.62 (≈71%) | *Derived*: U.S. prices exclude sales tax; UK prices include 20% VAT; 15% Small Business Program commission |
| Download → paid by day 35 (median) | 2.6–2.8% (North America) | 2.0% (Western Europe) | RevenueCat 2026 |
| Year-1 revenue per payer (median) | $32 (North America) | $25–26.6 (Western Europe) | RevenueCat 2026 |
| Lead recommendation in AI answers | AnyList (11 of 24) | Bring! (6 of 24) | Live answers, 10 Dec 2026 |
| App readiness | **Not ready**: GBP, en-GB and Europe/London are hard-coded | Ready | Code at `main` 02172a8 |

**What it means.** The U.S. offers far more searchers, better conversion benchmarks and better net proceeds. But almost every U.S. keyword group shows an AI Overview, so fewer people click through to websites, and the incumbents are an order of magnitude larger than in the UK.

### 2.2 What changed since September

The September U.S. research is [2026-09-27-astro-us-research.md](2026-09-27-astro-us-research.md).

1. **The app is still not live.** iTunes Lookup for ID 6809059306 returned no result in `us`, `gb`, `ca`, `au`, `nz` and `ie` (10 Dec 2026). The U.S. listing exists only as a saved English (U.S.) localisation.
2. **The name collision is wider.** Two unrelated apps share the name in the U.S. store:
   - *OurPantry* (1562563345) has 15 U.S. ratings and was last updated in November 2024.
   - *OurPantry: Pantry & Shopping* (6796757187) was released on 10 August 2026 and has 0 ratings.
   - Asked about "OurPantry", three of four AI assistants described these other apps (UK study, same prompt).
3. **Astro U.S. popularity rose for budget and sharing terms.** Of 44 U.S. keywords tracked in both readings, popularity rose for 24 and fell for 2 (pantry 54 → 44, receipt scanner 56 → 47); difficulty fell for 38. List-app searches peaked between late November and January in Google Trends, so re-check in February 2027 ([§4.4](#44-app-store-demand-astro)).
4. **Competitors changed.**
   - **Mealime** closed on 21 October 2026 and moved users to the Albertsons Meals Hub (closing notice, verified).
   - **Paprika 4** moved paid owners to a subscription on 8 November 2026. Its free app now sells a $14.99 Premium upgrade.
   - **OurGroceries:** reviews from November 2026 report advertising "ideas" inside lists.
   - **Out of Milk:** 10 of its 15 recent low ratings report broken sync, from August to December 2026; they became more frequent after v5.10, and two blame that update.
5. **The platforms moved into lists.**
   - **Walmart**'s Sparky assistant builds a cart from a photo of a handwritten list or an exported Notes list (30 Oct 2026).
   - **Amazon**'s free Alexa for Shopping can create and edit lists and schedule restocks (May and Oct 2026).
   - **Meta**'s Muse assistant launched on 8 September 2026 and can turn recipe reels into grocery lists.
   - **DoorDash** agreed to buy Instacart for about $17 billion (29 Oct 2026).
   - **iOS 27 Reminders** sorts grocery lists more accurately (9to5Mac, 29 Sep 2026).
6. **New U.S. entrants target the same pitch.**
   - **List and receipt apps released in 2026:** SpreeSync (6833134161), Plenty (6768038534), SmartShopper (6809587549) and Grocery Budget Tracker: Family (6821757526) combine a shared list with receipts or a budget. All four have 0 U.S. ratings, yet AI answers already recommend three of them ([§8.6](#86-ai-assistant-visibility)).
   - **Shared-list apps for couples:** Pair (6762221910), the closest pitch to OurPantry, has 0 U.S. ratings, as do Twocan (6796792293), Cartner (6765754000) and Sidecart (6806670130).
   - **Adjacent budget apps grew fast.** TapCook (6769601354, budget meal plans, released 17 Jul 2026) reached **9,913 U.S. ratings** in under five months, and mise (6777471316, released 10 Jun 2026) reached 6,609. In adjacent categories, a budget hook can grow quickly.
7. **U.S. budget searches rose.**
   - "How to save money on groceries" ran at 2,400–2,900 searches a month in early 2026, peaked at **22,200 in July 2026**, and stood at 5,400 in November (Google Ads).
   - Google Trends shows "grocery budget" up 50.3% over the last 52 weeks against the previous 52.
8. **AI visibility now has a U.S. baseline.** OurPantry appears in **0 of 24** unbranded U.S. answers.
9. **Code readiness has not changed since 27 September.**
   - `lib/formatters.ts` (lines 1–3) fixes the locale to en-GB, the currency to GBP and the time zone to Europe/London, and line 133 formats dates as en-GB.
   - `convex/restocks.ts` defaults to GB, GBP and en-GB (lines 428–430) and sets the market to GB (line 707).
   - `convex/sessions.ts` uses UK month helpers from `lib/ukCalendar`.
   - Nothing in `lib/` or `convex/` mentions USD or en-US.

---

## 3. Pain evidence

### 3.1 Themes, ranked by strength of evidence

1. **One default person carries the remembering: strong.** Several U.S. surveys and academic studies agree that the anticipating and monitoring part of food shopping falls mostly on one partner, usually the mother in families with children.
2. **Forgetting and last-minute trips: medium.** Vendor surveys report extra holiday trips and forgotten food. Google's People Also Ask on the U.S. "grocery list" results page carries a question about what people forget on their list. **No U.S. survey measures forgotten items or extra trips directly.**
3. **Food waste and money: medium.** Households waste a large share of the food they buy, and shopping with a list is associated with less waste. U.S. budget searches are rising.
4. **Lists are a habit: supporting.** Most U.S. shoppers write a list, and a large minority use their phone for it in store.
5. **Shared-list tools fail: medium.** U.S. app reviews and developer forums describe sync failures, lost data and changes that break partner sharing ([§5.2](#52-what-us-reviews-say)).
6. **Partners buying duplicates: weak.** The evidence is viral posts and articles, not measurement.

### 3.2 Key evidence

All findings are paraphrased. Survey figures are as reported by the publisher; vendor surveys may be promotional.

| Source (date) | Finding | Type |
|---|---|---|
| Pew Research Center (Sep 2019) | Among U.S. couples with children, 80% of mothers and 20% of fathers say they are the main grocery shopper; 71% of mothers handle both meals and shopping | Survey, older |
| Gallup (Jan 2020) | In opposite-sex couples, women say they mainly do the grocery shopping in 50% of cases, and 36–38% say it is shared; women's share as main shopper has fallen 14 points since 1996 | Survey |
| EveryPlate, via Business Wire (Aug 2026) | 82% of families have a default person for meal planning, shopping and cooking; 30% report daily disagreements over dinner duties | Vendor survey |
| Universities of Bath and Melbourne (Dec 2024; Oct 2025) | U.S. mothers report being mostly responsible for 71% of 21 mental-load tasks, against 45% for fathers; food planning is among the largest gaps | Academic |
| Daminger (2019 paper; 2025 book) | Anticipating needs and monitoring are the most laborious parts of household cognitive work, and fall mainly on women even in equality-minded couples | Academic |
| BLS American Time Use Survey (Jun 2026) | On an average day in 2025, 17.2% of women and 12.8% of men went grocery shopping | Official |
| Flipp, *State of Grocery USA* (Oct 2025) | 64% regularly write a shopping list; shoppers make 1.7 grocery trips or online orders a week | Vendor survey |
| SPAR Group (Jul 2025) | 30% tick off a digital list on their phone in store | Vendor survey |
| FMI (May 2026) | 77% use digital tools before shopping; average spend is $169 a week | Trade survey |
| Talker Research for SpartanNash (Nov 2025) | Americans report three last-minute grocery runs per holiday season; 58% have made, or sent someone on, a trip just for butter | Vendor survey |
| HelloFresh and OnePoll, via StudyFinds (Apr 2023) | About $63 of groceries thrown away a week; forgetting food is a top cause (35%) | Vendor survey |
| Penn State (Mar 2022) | U.S. households waste 31.9% of the food they acquire; households that shop with a list waste less | Academic |
| Hacker News comment (Feb 2024) | A couple's shared Apple Notes grocery list silently stops syncing about once a quarter | Anecdote |
| MEL Magazine (Feb 2019) | Article built on a viral post about a partner's repeated duplicate purchases | Anecdote |

### 3.3 Who has the pain, and how they cope

- **Who.** Couples where one person is the default shopper, and families with children: 23.58m married-couple families have their own children under 18 (CPS ASEC 2026). OurPantry's current **two-member limit** leaves out the teenagers and other adults in larger households.
- **How they cope.**
  - Standing paper lists of staples and per-store lists (QVC community).
  - Apple Notes and Reminders, which are free and improved in iOS 27.
  - **Retailer lists:**
    - **Instacart:** a family account lets up to four members edit one list and send it all to the cart.
    - **Walmart:** shared lists, "reorder essentials" and Sparky's list-to-cart.
    - **Amazon:** one household Alexa list and scheduled restocks.
    - **Kroger, Target and Costco:** lists synced to one account, with no documented sharing.
  - Budgeting apps (YNAB, Monarch, Honeydue).
  - Receipt-reward apps: Fetch reports 12.5m monthly users (2025). Ibotta had 23.6m redeemers in Q3 2026, but only 1.4m through its own app, down 13% (SEC filing).
- **Online grocery is large in the U.S.** Online orders took a record **20.9% of U.S. grocery spending** in Q3 2026, and nearly 64% of households bought groceries online in September 2026 (Brick Meets Click, verified). Retailers own the list-to-cart step for these households.
- **What it means for OurPantry.** The defensible U.S. position is a shared list that works across stores, remembers the regulars, and shows spending in dollars. `CLAUDE.md` forbids claiming automatic retailer baskets, so OurPantry cannot compete on carts.

---

## 4. Demand

### 4.1 Google search demand

Source: Google Ads search volume, monthly average to November 2026, U.S. (2840), English. Close variants that Google Ads groups under one volume are counted once.

**Core list terms**

| Keyword | Monthly searches | KD | CPC | Change, year on year | Note |
|---|---:|---:|---:|---:|---|
| grocery list | 60,500 | 35 | $0.36 | +6.0% | AI search volume 4,892 |
| shopping list | 27,100 | 38 | $1.01 | +65.1% | AI search volume 1,898; Labs gives 22,200 |
| shopping list template | 8,100 | 9 | $0.51 | −27.4% | |
| grocery list app | 6,600 | 53 | $2.51 | −30.7% | AI search volume 621 |
| receipt scanner | 6,600 | 8 | $6.58 | | |
| printable grocery list | 4,400 | 7 | $0.29 | −14.6% | **No AI Overview** |
| basic grocery list | 4,400 | 23 | $0.24 | −0.7% | |
| pantry staples | 4,400 | 3 | $0.35 | +9.8% | |
| grocery budget | 3,600 | 21 | $3.70 | +12.6% | AI search volume 489 |
| shopping list app | 2,900 | 53 | $3.22 | | |
| weekly grocery list | 1,600 | 11 | $1.01 | +18.9% | |
| free shopping list app | 1,600 | 43 | $1.80 | +21.3% | |
| alexa shopping list | 1,600 | 6 | | | A voice substitute |
| best grocery list app | 1,300 | 43 | $2.58 | −14.5% | Shares a volume with "best shopping list app" |
| shared grocery list app | 1,000 | 60 | $2.71 | −17.4% | Shares a volume with "shared shopping list app" |
| pantry staples list | 1,000 | 7 | $0.21 | | |
| household essentials list | 1,000 | 16 | $0.39 | −19.6% | |
| grocery checklist | 880 | 24 | $0.41 | +6.9% | |

**Budget and household-size terms** (Google Ads, or DataForSEO Labs where marked)

- how to save money on groceries: 6,600 a month, KD 10, CPC $2.41. Monthly searches ran at 2,400–2,900 in early 2026, peaked at 22,200 in July and stood at 5,400 in November.
- grocery budget calculator: 2,900, KD 0, CPC **$14.63** (Labs).
- monthly grocery budget for one: 1,600. Budget grocery list: 1,000. Average grocery bill for a family of 4: 1,000.
- grocery budget for a family of 4: 590 (CPC $13.90). How much a family of 4 should spend on groceries: 390 (CPC $43.29).
- grocery budget for 2: 390. Average grocery bill for 2: 320. How much a couple should spend on groceries: 140.
- best grocery list app for couples: 20.

**Retailer-named lists** (web content only; never in App Store metadata)

- walmart grocery list 2,900 (KD 6); costco shopping list 2,400 (KD 3); aldi grocery list 1,300 (KD 0); walmart list 1,000; kroger grocery list 480; instacart list 210; target grocery list 90.

**Seasonal**

- **thanksgiving grocery list:** a monthly average of 2,900, but **33,100 in November 2026** (27,100 in November 2025), KD 0.
- christmas grocery list: a monthly average of 140, but 1,000 in December 2025.

### 4.2 Trend direction

- **Google Trends** (U.S., last 52 weeks against the previous 52; relative):
  - shopping list app +63.2%; meal planner app +56.6%; pantry app +53.8%; grocery list app +51.9%; grocery budget +50.3%.
  - "grocery budget" peaked in the week of 1 February 2026.
- **Google Ads, November 2026 against November 2025:**
  - rising: shopping list +65.1%, free shopping list app +21.3%, weekly grocery list +18.9%, grocery budget +12.6%, grocery list +6.0%;
  - falling: grocery list app −30.7%, shared grocery list app −17.4%, best grocery list app −14.5%.
- **The two sources disagree** on "grocery list app": +51.9% in Trends, −30.7% in Google Ads. As in the UK, treat the direction of app-named searches as unresolved. Both sources agree that budget searches are rising.

### 4.3 AI search: AI Overviews and assistant demand

- **AI Overviews are almost everywhere.** In the U.S., 400 of 412 keyword groups (97%) show one, against 59% in the UK. Fewer searchers will click through to a website, so pages must be worth citing.
- **Live results pages** (5 U.S. snapshots, mobile, 10 Dec 2026). ourpantry.app appears in none.
  - **"grocery list app":** the AI Overview names AnyList, Out of Milk, Reminders, Listonic, Cozi, OurGroceries and Bring!.
  - **"grocery list":** the AI Overview is generic and cites an Instacart company page. People Also Ask includes a question about what people forget on their list.
  - **"how to save money on groceries":** no AI Overview in this snapshot.
- **AI search volume** (DataForSEO AI Keyword Data, Nov 2026, U.S.):
  - grocery list 4,892; shopping list 1,898; food budget 1,736; grocery list app 621; grocery budget 489.
  - The brand "cozi" alone has 28,141.
- **ChatGPT U.S. mentions dataset** (DataForSEO LLM Mentions, from the UK study run): AnyList 176 mentions, Listonic 69, OurGroceries 42, Bring! 13 (measured by its domain), OurPantry 0.

### 4.4 App Store demand: Astro

Astro popularity and difficulty are **relative indices**, read on 10 December 2026 for temporary app 104, store `us`, iPhone.

**September → December, U.S.** (popularity/difficulty)

| Keyword | 27 Sep 2026 | 10 Dec 2026 |
|---|---|---|
| grocery list | 53/62 | 53/67 |
| shopping list | 47/63 | 48/61 |
| checklist | 9/67 | 47/57 |
| grocery budget | 5/39 | **40/17** |
| grocery planner | 5/53 | 32/21 |
| family organizer | 6/41 | 31/23 |
| shared grocery list | 16/49 | 29/46 |
| food budget | 5/70 | 29/13 |
| grocery tracker | 5/36 | 26/13 |
| shared list | 5/40 | 26/21 |
| household | 5/21 | 22/13 |
| grocery checklist | 5/51 | 20/47 |
| food shopping list | 7/52 | 20/52 |
| shared shopping list | 6/40 | 11/39 |

**30 keywords added for this study** (full list in [§11.3](#113-keywords-and-apps-added)):

- **Broad or off-intent:** meal planner 57/64, budget planner 50/59, list maker 48/64, inventory 45/38, money tracker 44/62, price tracker 38/39, budget tracker 37/65, lists app 34/62, family planner 30/49, shared to do list 30/52, chores 27/61, shopping app 13/97.
- **Relevant or partly relevant:** grocery list maker **33/53**, shared notes 32/19, receipt organizer 30/21, household manager 27/11, grocery app 20/46.
- **Widgets:** grocery list widget and shopping list widget, both 19/44.
- **At the floor (5):** 11 terms, including honey do list, pantry organizer, to do list for couples, groceries app, grocery receipt and household essentials.

**Intent fit** was checked against Astro's top-5 search results for each new term:

- **Fit 1.0:** grocery list maker returns list apps.
- **Fit 0.5:** grocery app returns a mix of lists and grocery stores.
- **Fit 0.25:** household manager, receipt organizer, shared notes, list maker, lists app and shared to do list, plus five floor terms (grocery receipt, to do list for couples, grocery organizer, grocery shopping app and groceries app).
- **Fit 0:**
  - family planner returns calendars, and household essentials returns home and retail stores;
  - meal planner, budget planner, budget tracker, money tracker, price tracker, chores and shopping app are off-intent;
  - four more floor terms were left at 0 (honey do list, grocery prices, home organizer and kitchen organizer);
  - inventory and pantry organizer imply stock tracking, which `CLAUDE.md` rules out;
  - the widget terms describe a feature the app does not have (no widget code in `app/` or `components/`).

---

## 5. Competitors

### 5.1 The U.S. field

U.S. storefront, measured on 10 December 2026. Prices are before sales tax.

| App (ID) | U.S. ratings | Average | U.S. price | Note |
|---|---:|---:|---|---|
| Apple Reminders (1108187841) | 1,085,765 | | Free, built in | Shared Groceries list; better sorting in iOS 27 |
| Cozi Family Organizer (407108860) | 405,335 | 4.81 | Gold $39/yr, Max $79.99/yr | Family calendar with lists |
| Todoist (572688855) | 131,478 | 4.80 | Free | General to-do app |
| **OurGroceries (325851015)** | **86,716** | 4.82 | Free with ads; ad removal $0.99–$5.99, lifetime $19.99 | All features and sharing are free; ads inside lists reported (Nov 2026) |
| **AnyList (522167641)** | **82,024** | 4.86 | $9.99/yr Individual, **$14.99/yr Household** | Leads the U.S. AI answers |
| Paprika Recipe Manager 4 (1303222868) | 54,849 | 4.88 | Free; Premium $14.99 | Moved paid owners to a subscription (8 Nov 2026) |
| List Ease (507605066) | 54,112 | 4.75 | Free | Shared grocery list |
| Shopping List - Grocery & Todo (1099665034) | 28,938 | 4.83 | Free | |
| Out of Milk (564974992) | 10,519 | 4.46 | $9.99 and $12.99 | Sync failing, August to December 2026, more often after v5.10 |
| Listonic (331302745) | 10,272 | 4.70 | $0.99–$1.99/mo, $11.99–$15.99/yr, lifetime $8.99–$19.99 | |
| Bring! (580669177) | 9,909 | 4.80 | $8.99/yr or $1.99/mo | Leads the UK AI answers |
| TapCook (6769601354) | 9,913 | 4.78 | Free | Budget meal plans; released 17 Jul 2026 |
| mise (6777471316) | 6,609 | 4.73 | Free | Meal planner; released 10 Jun 2026 |
| OurPantry, unrelated (1562563345) | 15 | 4.4 | Free | Name collision |
| OurPantry: Pantry & Shopping, unrelated (6796757187) | 0 | | Free | Name collision; released 10 Aug 2026 |

**Substitutes with very large U.S. bases** (ratings): Walmart 19.5m, Instacart 4.93m, Amazon Alexa 5.99m, Fetch 7.94m, Ibotta 1.99m.

**Budgeting apps** (ratings; price): Rocket Money (1130616675) 414,525; Monarch (1459319842) 122,176 ($99.99/yr); EveryDollar (942571931) 84,302; YNAB (1010865877) 62,435 ($109/yr); Goodbudget (471112395) 13,591; Honeydue (1157633945) 10,348.

**Press roundups**

- Android Authority (Mar 2025) lists AnyList first.
- The Kitchn (2023) picks AnyList as best all-in-one.
- NerdWallet (2026) appears to pick Bring! first. Confidence is low because the article body did not load.
- Fortune (Mar 2026, meal planning) names Plan to Eat best for grocery lists.
- Wirecutter, CNET, The Verge, Lifehacker, PCMag, Business Insider, Good Housekeeping, Real Simple and Allrecipes blocked automated fetching.

### 5.2 What U.S. reviews say

Source: Apple's customer-review feeds for 15 apps in the U.S. storefront: 5,779 reviews, of which 1,353 are rated 1–3 stars. Complaints were coded by keyword, so the counts are indicative.

- **Complaints in 1–3-star reviews:**
  - crashes 340, paywall 260, categorisation 197, redesign 189, sync 148, lost data 105;
  - paid users moved to a subscription 93, voice, watch or widget 92, too complex 91, login 87, ads 58, partner or cross-platform 38.
- **Mentions across all ratings:** forgetting 245, budget 108, regular items 91, duplicates 57.
- **The six shared-list apps only** (456 low-star reviews): crashes 116, categorisation 108, sync 78.

**What it means.** U.S. users punish unreliability, surprise paywalls for existing users and fiddly categorisation more than missing features. Login complaints matter, because OurPantry requires an account; the reason for it (sharing between two people) must be clear at sign-up.

### 5.3 Recent U.S. low ratings

Added later on 10 December 2026. The method is the UK study's ([§5.1 there](2026-12-10-demand-viability-keywords.md#51-recent-low-ratings)). It reads written reviews from 10 June to 10 December 2026, codes every 1–3★ review against one 22-theme codebook, and compares the result with the six months before. Unlike [§5.2](#52-what-us-reviews-say), which counts keywords across all dates, it reads only the recent window. The U.S. storefront supplied 359 1–2★ and 127 3★ reviews. Numbers in brackets count the reviews that carry a theme, and a review can carry several.

**U.S. storefront: written reviews, 10 June to 10 December 2026**

| App (ID) | Reviews | 1–2★ | 1–2★ share | Previous six months | What the 1–2★ reviews are about |
|---|---:|---:|---:|---:|---|
| Paprika 4 (1303222868) | 322 | 161 | 50% | 19% of 148 | Paid owners moved to a subscription (88); redesign or update (47); 135 arrived in November |
| Todoist (572688855) | 133 | 29 | 22% | 29% of 154 | Crashes and bugs (8), notifications (7), sync (5), price (5) |
| Listonic (331302745), *small* | 24 | 5 | 21% | 11% of 121 | Partner sync stopped; a move to subscription; alerts that will not stop; a paid tier missing features |
| Apple Reminders (1108187841) | 500 | 79 | 16% | Not covered | Notifications not firing (23), crashes and bugs (23), Siri and other integrations (12); the feed covers only 19 October to 10 December |
| Bring! (580669177), *small* | 20 | 3 | 15% | 16% of 19 | Siri adds failing, sync, a janky feel |
| Out of Milk (564974992) | 110 | 15 | 14% | 12% of 108 | Sync between devices or partners (10), sign-in (4); 8 arrived in November and December |
| Samsung Food (1133637674) | 67 | 6 | 9% | 6% of 63 | Recipe and meal-plan features (4), complexity (3), privacy, partner sync |
| OurGroceries (325851015) | 132 | 11 | 8% | 12% of 153 | Bugs (3), such as not opening after an iOS update or accidental changes while shopping; ads (3); changes after updates (2); lost data (2) |
| List Ease (507605066) | 94 | 7 | 7% | 4% of 90 | Freezes and crashes (4), sync (3), support (2) |
| Cozi (407108860) | 263 | 16 | 6% | 15% of 234 | Calendar features (8), paid-tier limits (4), sign-in (3), complexity (3); two object to AI features added in updates |
| AnyList (522167641) | 327 | 16 | 5% | 6% of 173 (partial) | Integrations broken, removed or missing (6): Alexa, Siri, the watch, the lock-screen widget, a grocery-store app; sync (3); redesign or update (3) |
| KitchenPal (1084982489), *small* | 15 | 6 | 40% | 17% of 6 | Entry effort (3), crashes (2), features behind payment (2), recipe entry (2) |
| Pantry Check (966702368), *small* | 14 | 4 | 29% | 6% of 18 | A 19% price rise, a sign-in lockout, no support for a new phone, no Instacart link |
| Shopping List - Grocery & Todo (1099665034), *small* | 11 | 0 | 0% | 19% of 21 | None |

NoWaste had one U.S. review in the window, rated 1★.

**What happened, by date**

1. **Paprika 4, from 8 November 2026.**
   - U.S. 1–2★ reviews went from 1–4 a month to 135 in November and 12 in the first ten days of December.
   - Across both stores, 94 of its 177 low ratings say paid owners were moved to a subscription, and 52 complain about the redesign or update. 21 of its 1–3★ reviews say they went back to, or stayed on, Paprika 3.
   - Searches followed: "paprika 4" rose to 3,600 in November, "paprika 3 vs 4" to 260 and "paprika 4 subscription" to 140.
2. **Mealime, closed on 21 October 2026.** Its reviews went with the listing, but search shows the switch: "mealime alternative" went from 10 a month to 1,000 in October.
3. **Out of Milk, sync failures through the window.**
   - 10 of its 15 low ratings describe broken sync, 5 of them between partners. They span versions 5.8 to 5.10.
   - 9 of the 15 came after version 5.10.1 appeared in reviews on 25 October. Two blame an update for breaking sync, and two say reinstalling or recreating lists did not fix it for long. Version 5.10.4 was released on 2 December.
   - "out of milk not syncing" reached 50 searches in November.
4. **OurGroceries, through the window.** Reviewers report the app not opening after an iOS update, light touches changing or deleting items while shopping, larger animated ads, an ad that opened a loud, threatening message in a shop, and promoted "ideas", including alcohol, inserted into a list (November). Its low share still fell, from 12% to 8%.
5. **AnyList, through the window.** Integrations broke, were removed or were missing: Alexa, Siri, the watch app after an update, the lock-screen widget and a grocery-store link. Its low share stayed near 5%.
6. **Cozi.** Reviewers say most features sit behind the paid tier, and two object to AI features added in updates; one says there is no way to opt out. Its low share nevertheless fell from 15% to 6%.

**U.S. list apps.** The six list apps with U.S. low ratings received 57 1–2★ reviews. These are led by sync (18), crashes (11), integrations (7), lost data (7) and redesigns (7). Paywalls are rare (2), unlike in the UK. 13 of the 57 mention a partner or family member, and 9 of those 13 are sync failures. The two-market theme table is in the UK study's §5.1.

**What it means.** The unhappy U.S. list users are mostly in smaller apps (Out of Milk, Listonic, List Ease) and adjacent categories (Paprika 4, Reminders), not in AnyList or OurGroceries. OurPantry should not expect many switchers from the two leaders. The realistic sources are households that use Reminders, Notes or paper, and households hit by an event.

### 5.4 U.S. product and marketing opportunities

**Product.** The ten V2 hypotheses in the UK study's §5.2 apply unchanged, and none is approved by this research. Three weigh more in the U.S.:

1. **Reliable sync first.** Sync failures lead U.S. list-app complaints (18 of 57; half mention a partner or family member), and Out of Milk shows how long a sync fault can last: its sync complaints run from August to December across several versions.
2. **Integrations are expected.** Of the 84 U.S. low ratings for shopping-list, family and pantry apps, 10 concern integrations such as Alexa, Siri, the watch, widgets or a grocery service; in the UK it is 1 of 37. AnyList lists Siri, Alexa and widgets, and OurPantry has none. State the gap, and weigh it in the V2 roadmap rather than promising it.
3. **Mixed-device households.** 4 U.S. low ratings are about other platforms: a partner on Android, a paid app that is worse on a Pixel, and new phone shapes that were not supported. OurPantry is iPhone-only; say so before sign-up, as `CLAUDE.md` already requires.

**Search.**

- **Brand terms are large:** cozi 33,100 a month, anylist 8,100, paprika app 4,400, mealime 3,600, ourgroceries 1,000, listonic 880, out of milk app 480.
- **Decision terms are small:** "best free grocery list app" 210 (CPC $1.08), "is cozi free" 110, "is anylist free" 50, and "anylist vs paprika" 30, the largest "vs" term. Price is part of the decision, so a plain pricing FAQ belongs on the site once packaging is decided.
- **Results pages** for "mealime alternative" and "best free grocery list app" are summarised in the UK study's §5.3; both were U.S. pages.

**Marketing opportunities.** All copy is a proposal.

1. **Comparison page at U.S. launch, not before.** OurPantry cannot serve U.S. households yet: it stores and shows amounts in GBP only ([§6.6](#66-us-launch-prerequisites)). At launch, build the honest "best shared grocery list apps" page already planned in [§8.2](#82-landing-pages-and-content-plan) from the table in [§5.5](#55-us-comparison-table).
2. **Event pages, ready for launch.** The current U.S. events are Out of Milk's sync failures, Paprika 4's subscription change and Mealime's closure. Only the first concerns a shared list, and OurPantry cannot serve U.S. users yet, so no page is needed now. Keep the playbook ready.
3. **AI answers.** The AI Overview for "best free grocery list app" draws on Reddit, the App Store, vendor sites, The Kitchn, YouTube and TikTok. After launch, the realistic routes in are a short U.S. walkthrough video and a fair listing in a roundup.
4. **Rules.** The UK study's §5.5 applies. In the U.S., the FTC requires truthful, substantiated claims, and naming competitors is allowed when the comparison is fair.

### 5.5 U.S. comparison table

Taken from each app's U.S. App Store listing (description, in-app purchases and privacy label) on 10 December 2026. "Not stated" means the listing does not say; it does not mean the app lacks the feature. Recheck every cell before it is published.

| | **OurPantry V1** | AnyList (522167641) | OurGroceries (325851015) | Out of Milk (564974992) | List Ease (507605066) | Listonic (331302745) | Bring! (580669177) | Apple Reminders (1108187841) |
|---|---|---|---|---|---|---|---|---|
| U.S. price | Not available in the U.S. yet; amounts in GBP only | Free; $9.99/yr Individual, $14.99/yr Household | Free with ads; ad removal $0.99–$5.99, lifetime $19.99 | Free; in-app purchases at $9.99 and $12.99 | Free; no purchases listed | Free; $0.99–$1.99/mo, $11.99–$15.99/yr, lifetime $8.99–$19.99 | Free; $8.99/yr or $1.99/mo | Free, built in |
| Shared list | Yes; two members per household | Yes | Yes, free | Lists shared by text or email | Yes, real-time syncing | Yes, real time | Yes, free | Yes, through iCloud |
| Ads | None | Not stated | Yes; removal sold | Not stated | Not stated; coupons in lists | Not stated | Store offers and ads | None (built-in Apple app) |
| Other devices | iPhone only | Mac, PC and Apple Watch with Complete | Apple Watch, iPad, web, other phones | Web | Other devices, not specified | Phones, tablets, computers; Apple Watch app | Tablet and web; mentions Apple Watch, which is not among its supported devices | Apple devices |
| Voice and widgets | No | Siri, Alexa, widgets | Siri and other assistants | Not stated | Not stated | Voice entry | Voice entry, widgets | Siri, widgets |
| Offline | Core list actions, synced on reconnect | Not stated | Not stated | Not stated | Not stated | Yes | Not stated | Not stated |
| Remembering regular items | You choose items to track; completed shops suggest possible regulars; a quick check before the next shop | Autocomplete as you type | Completion from past items | History remembers items; pantry list | Add from history; pantry inventory | Product catalogue | Personalised suggestions | Templates for reusable lists |
| Spending | Shop totals typed or read from a receipt and confirmed; GBP only | Item prices and running total (Complete) | Not stated | Running and grand totals | Receipt scanning, trip budget, cost calculation | Budget tracking | Not stated | Not stated |
| Privacy label | Check in App Store Connect before use | Data linked to you | Data used to track you; linked; not linked | Data used to track you; linked; not linked | Data used to track you; linked; not linked | Data used to track you; linked | Data linked to you | Data linked; not linked |
| Recent U.S. 1–2★ written reviews | Not live | 16 of 327 | 11 of 132 | 15 of 110 | 7 of 94 | 5 of 24 | 3 of 20 | 79 of 500 |

Out of Milk and List Ease are both sold by inMarket Media. Where others are stronger, say so: Android, web, watch and voice support, recipes, coupons, U.S. currency, and households larger than two.

---

## 6. Viability

### 6.1 Market size

| Measure | Value | Source (date, type) |
|---|---|---|
| U.S. households | 137.1m | U.S. Census Bureau, CPS ASEC 2026 via FRED (17 Nov 2026, official) |
| Married-couple households | 64.72m | As above |
| Cohabiting adults | 20.3m (about 10.15m couples, *derived*) | NCFMR from CPS ASEC 2024 (official, secondary) |
| Couple households | about 74.9m | *Derived*: 64.72m + 10.15m |
| Couple households where both partners use iPhone | about 22.5m–37.4m | *Derived*: 74.9m × 30–50% (assumption; no data on couples' devices) |
| Married-couple families with children under 18 | 23.58m | CPS ASEC 2026 via FRED |
| Food at home, per consumer unit | $6,491 a year | BLS Consumer Expenditures 2025 (released Oct 2026) |
| Food at home, all U.S. | $1.10 trillion; 4.8% of disposable income | USDA ERS Food Expenditure Series, 2025 |
| Weekly grocery spend | $169 (FMI, February 2026); $122 (Purdue, March 2026) | Trade survey; academic survey |
| Food-at-home inflation | +1.8% in the year to Sep 2026; forecast +2.4% for 2026 and +1.9% for 2027 (interval −3.4% to 7.8%) | BLS CPI (14 Oct 2026); USDA ERS Food Price Outlook (24 Nov 2026, verified) |
| Online share of grocery spending | 20.9% (Q3 2026, a record) | Brick Meets Click (15 Oct 2026, verified) |

October's 12-month CPI change was not published because October 2025 data were never collected during the federal shutdown. November's CPI was due at 08:30 ET on 10 December and was not checked.

There is no credible total for the U.S. grocery-list app category. As in the UK, rating counts are the best available proxy: the four core list apps have 188,921 U.S. ratings.

### 6.2 Willingness to pay

U.S. App Store prices, 10 December 2026, before tax:

- **Shared-list apps cluster at $9–15 a year:** AnyList $9.99 Individual and **$14.99 Household**; Bring! $8.99; Listonic $11.99–15.99; Out of Milk $9.99 and $12.99; Paprika 4 Premium $14.99.
- **Family organisers charge more:** Cozi Gold $39 a year and Max $79.99.
- **Budgeting apps charge about $100 a year**, but they sync bank accounts, which OurPantry does not: YNAB $109 a year or $14.99 a month; Monarch $99.99 a year or $14.99 a month; Copilot $109 a year or $18 a month; Rocket Money Premium typically costs $7–14 a month, according to its website.
- **RevenueCat's North America medians** across all categories are $9.99 a month and $39.99 a year.

**Hypothesis.** A U.S. household plan around **$14.99 a year** matches AnyList Household and is used in the scenarios below. It is not a pricing decision.

### 6.3 Conversion and retention benchmarks

Source: RevenueCat *State of Subscription Apps 2026* (2025 data, published March 2026).

| Metric | Value |
|---|---|
| Download → paid by day 35 (median) | **North America 2.6–2.8%** (top quartile above 6.0%); Shopping category 1.3%; low-priced apps 1.4% |
| Download → trial (day 30) | North America 7.1% (top quartile above 15.0%) |
| Trial → paid | North America 34.2% (top quartile above 47.9%) |
| First renewal, annual plans | North America 26%; low-priced apps 37% |
| Year-1 revenue per payer | North America $32; low-priced apps $10.69 |
| New-app outcomes (global) | median about $72 MRR one year after launch; 17.3% reach $1k MRR within two years; 4.6% reach $10k |

### 6.4 Acquisition cost proxies

- **Apple Ads, U.S. category medians** (AppTweak):
  - Shopping: CPT $0.82, CPI $1.33.
  - Productivity: CPT $1.74, CPI $3.58.
  - Lifestyle: CPI $2.62. Utilities: CPI $2.25.
- **Apple Ads, U.S. overall** (Adapty, mid-2026): CPT $1.58, cost per download $2.51.
- **Google CPC, U.S.:** grocery list app $2.51, best grocery list app $2.58, shared grocery list app $2.71, shopping list app $3.22, grocery budget $3.70, grocery budget calculator $14.63 (Labs).
- **Cost per paying household** (*derived*: cost per install ÷ download-to-paid conversion):

  | Case | Calculation | Cost per payer |
  |---|---|---|
  | Base | $2.51 ÷ 2.7% | **≈ $93** |
  | Shopping category | $1.33 ÷ 1.3% | ≈ $102 |
  | Conservative | $3.58 ÷ 1.3% | ≈ $275 |
  | Optimistic | $1.33 ÷ 6.0% | ≈ $22 |

  Year-1 revenue per payer at the price hypothesis is $10.69–$14.99. **Paid acquisition does not pay back in the U.S. either.** Only the optimistic case comes close, and only if subscribers renew.

### 6.5 Three scenarios

All three are *derived* and **illustrative, not forecasts.** They use the UK report's method, with one change.

- **Downloads are assumptions.** They count only the partner who installs first, because one household plan covers both members. They are 1.5–2× the UK scenarios (10k, 25k, 50k): U.S. demand is about 6.7× the UK's, but the incumbents have about 12.7× the ratings, and OurPantry would arrive with no U.S. ratings.
- **Conversion** comes from RevenueCat's North America and Shopping benchmarks.
- **The change: revenue per payer is capped** at the $14.99 household-plan hypothesis in scenarios B and C. RevenueCat's $32 North America median reflects a $39.99 median yearly price, which no shared-list competitor charges.
- **Net** is 85% of gross. U.S. prices exclude sales tax, and the Small Business Program commission is 15%.

| Scenario | First-install downloads, year 1 (assumption) | Download → paid | Revenue per payer, year 1 | Payers | Year-1 gross | Year-1 net |
|---|---:|---:|---:|---:|---:|---:|
| **A. Conservative** (a typical new app) | 15,000 | 1.3% (Shopping median) | $10.69 (low-priced apps) | 195 | **≈ $2.1k** | ≈ $1.8k |
| **B. Base** (solid organic U.S. traction) | 40,000 | 2.7% (North America median) | $14.99 (hypothesis) | 1,080 | **≈ $16.2k** | ≈ $13.8k |
| **C. Optimistic** (top-quartile conversion and strong discovery) | 100,000 | 6.0% (North America top quartile) | $14.99 (hypothesis) | 6,000 | **≈ $89.9k** | ≈ $76.4k |

**Cross-checks**

- **RevenueCat outcome distribution.**
  - A typical new app earns about $72 MRR after one year, close to scenario A.
  - Scenario B (about $1.35k MRR) sits just above the $1k-MRR line that 17.3% of new apps reach within two years.
  - Scenario C (about $7.5k MRR) sits below the $10k-MRR line, which 4.6% of apps reach.
- **Without the cap.** At RevenueCat's $32, B would be about $34.6k and C about $192k. That would need a price near $40 a year, which the category does not support today.
- **Growth anchors.** AnyList built 82,024 U.S. ratings over 14 years. TapCook reached 9,913 in under five months with a budget hook. Fast growth is possible, but it has happened in adjacent budget and meal-planning apps, not shared lists.
- **UK and U.S. together** (*derived*): the two base cases add up to about **$27.7k** of gross revenue in each market's first year.

**Realistic range**

- **Most likely:** low thousands of dollars of gross revenue in the first U.S. year.
- **Strong organic outcome:** around $15k.
- **About $90k:** only with top-quartile conversion and discovery.

### 6.6 U.S. launch prerequisites

These come from `CLAUDE.md` and the code check in [§2.2](#22-what-changed-since-september). None of them is done.

1. **Money in USD.** Store, budget, total and display amounts in USD, and keep each household's currency. Today `lib/formatters.ts` and `convex/restocks.ts` assume GBP. Any Convex schema change needs the owner's approval first.
2. **U.S. dates and time.**
   - Show dates month-first.
   - Set reminder times and month boundaries in the household's own time zone. The U.S. has several time zones, and some areas do not observe daylight saving.
   - Spending months currently follow UK calendar helpers.
3. **Receipts.** U.S. receipts add sales tax at the register, so a receipt shows a subtotal, tax and a total. V1 confirms a **total**, so test that it picks the final total on real U.S. receipts.
4. **Authentic U.S. screenshots.** Capture real USD UI; do not simulate USD.
5. **Release tasks.** Country availability and build selection are separate from the metadata. The saved English (U.S.) localisation does not make the app available in the U.S.
6. **Tax.** Apple collects U.S. sales tax and pays proceeds on the pre-tax price. California's new tax on App Store software from 1 January 2027 does not change proceeds (Apple, 17 Nov 2026).

### 6.7 Risks

- **Incumbent scale.** AnyList and OurGroceries have more than 80k U.S. ratings each, Cozi has 405k, and Reminders is built in.
- **Retailers and assistants own the list-to-cart step:**
  - Instacart's family lists;
  - Walmart's Sparky;
  - Alexa for Shopping;
  - Meta's Muse.

  OurPantry cannot claim automatic baskets.
- **The name.** Two unrelated OurPantry apps exist, and AI assistants describe them when asked about OurPantry.
- **The two-member limit.** U.S. families with teenagers may want more than two members.
- **The account requirement.** Login is a common U.S. complaint (87 low-star mentions).
- **A low-price category.** Competitors charge $9–15 a year.
- **Seasonality and Astro volatility.** December readings may be a seasonal high.
- **Readiness cost.** Currency, date and time-zone work must be done before any U.S. listing goes live.

### 6.8 What would make it work

1. **Prove the funnel in the UK first:** partner join rate, week-4 household retention and download-to-paid.
2. **Do the money, date and time-zone work once**, for every market: it unlocks the U.S., Australia, New Zealand, Ireland and Canada together ([§10.4](#104-recommended-sequence)).
3. **Lead the U.S. listing and content with the budget and weekly-staples hooks.** They are the cheapest U.S. terms and they are rising.
4. **Make the partner invite the growth loop:** each household brings a second install.
5. **Get early U.S. reviews from beta households** before relying on search.
6. **Fix the entity:** give the App Store listing and website a clear, unique description, because the App Store page is the source AI assistants cite most.

---

## 7. App Store keywords, English (U.S.)

### 7.1 Rules applied

The rules are those of the UK report's [§7.1](2026-12-10-demand-viability-keywords.md#71-rules-applied). U.S. specifics:

- American spelling ("organizer").
- **Not used:**
  - "inventory", "pantry organizer" and "widget", because they imply features the app lacks;
  - "free", because pricing is undecided;
  - "notes", which pulls in note-taking apps.
- No retailer or competitor names.
- The score adds up popularity × intent fit × (100 − difficulty)/100 for every Astro keyword fully covered by the title, subtitle and keyword field. "Category indexed" adds the word "shopping" from the Shopping category, which Apple indexes but does not publish weights for.

### 7.2 Variants

| Variant | Title | Subtitle | Keyword field | Bytes | Score | Score, category indexed | Notes |
|---|---|---|---|---:|---:|---:|---|
| US-A control (saved 27 Sep) | OurPantry: Grocery List (23) | Shared groceries, remembered (28) | `family,household,reminders,receipt,spending,budget,checklist,couples,weekly,food` | 80 | 208.8 | 296.2 | "couples" pulls in relationship apps; "groceries" repeats the title's "grocery" |
| US-B (the UK report's pick) | unchanged | unchanged | `budget,tracker,food,checklist,reminders,family,weekly,organizer,receipt,spending,household,two` | 94 | 280.8 | 363.7 | Superseded by US-E |
| US-D (optimiser maximum; rejected) | unchanged | unchanged | `budget,tracker,maker,food,checklist,receipt,reminder,free,two,notes,weekly,spending,organizer,family` | 100 | 306.6 | 389.5 | "free" presumes a pricing decision; "notes" indexes note-taking apps |
| **US-E: recommended at U.S. launch** (keyword field only) | unchanged | unchanged | `budget,tracker,maker,food,checklist,receipt,reminders,two,weekly,spending,organizer,family,household` | **100** | **300.6** | **383.5** | Adds **maker** for "grocery list maker" (33/53); keeps household and reminders; covers 56 relevant keywords |
| US-F: later subtitle test | unchanged | Shared shopping, remembered (27) | same as US-E | 100 | 383.5 | 383.5 | Removes the duplicate "grocery" and the reliance on category indexing. It repeats the category name, which Apple's guidance advises against, so test it only if the listing does not rank for "shopping list" |

**Why the scores changed since the UK report.** The UK report scored the U.S. variants against 96 U.S. keywords; this study added 30 more, so every variant scores higher. US-B rose from 264.7 to 280.8 (from 347.1 to 363.7 with the category indexed), and US-A from 199.3 to 208.8. US-E is new and beats US-B by about 20 points on the same 126 keywords.

**Why US-E rather than US-D.** US-D is the optimiser's maximum, but its extra 6 points come from "free" and "notes". "Free" would commit to a pricing model, and "notes" pulls in note-taking apps. US-E keeps "household" and "reminders" instead, which match the product.

The U.S. keyword field must not go live before the U.S. prerequisites in [§6.6](#66-us-launch-prerequisites) are met.

### 7.3 Top 10 U.S. App Store keywords

Under US-E, ranked by the heuristic value. Astro popularity/difficulty, U.S., 10 Dec 2026.

| # | Keyword | Popularity / difficulty | Intent fit | Value | Covered by |
|---|---|---|---:|---:|---|
| 1 | grocery budget | 40/17 | 1.0 | 33.2 | title + keywords |
| 2 | grocery tracker | 26/13 | 1.0 | 22.6 | title + keywords |
| 3 | shared list | 26/21 | 1.0 | 20.5 | title + subtitle |
| 4 | grocery budget tracker | 20/5 | 1.0 | 19.0 | title + keywords |
| 5 | shopping list | 48/61 | 1.0 | 18.7 | category + title |
| 6 | grocery list | 53/67 | 1.0 | 17.5 | title |
| 7 | shared grocery list | 29/46 | 1.0 | 15.7 | title + subtitle |
| 8 | grocery list maker | 33/53 | 1.0 | 15.5 | title + keywords |
| 9 | food budget | 29/13 | 0.5 | 12.6 | keywords |
| 10 | family organizer | 31/23 | 0.5 | 11.9 | keywords |

Next in line: grocery shopping list (27/60, 10.8) and grocery checklist (20/47, 10.6).

### 7.4 Other localisations the U.S. store indexes

- **Spanish (Mexico).** Apple's storefront table lists English (U.S.) plus nine other languages for the U.S., including Spanish (Mexico). Apple says a localisation's keywords are searchable in every storefront that supports its language. A Spanish (Mexico) localisation would therefore add a **second keyword field indexed in the U.S.**
  - **Risk:** Spanish-language users would see that listing, and the app is English-only.
  - **Recommendation:** not at launch. Consider it only with genuine Spanish copy that says the app is in English, or after Spanish UI support. This is a hypothesis.
- **English (U.K.) is not indexed in the U.S.** It is not in the U.S. list, so the UK keyword field does not carry over.

### 7.5 Testing plan

Product Page Optimisation tests visuals only, as in the UK plan ([UK §7.4](2026-12-10-demand-viability-keywords.md#74-testing-plan)).

1. **Before U.S. availability:** finish the prerequisites in §6.6. The saved English (U.S.) metadata stays as it is until then.
2. **At U.S. launch:** ship **US-E** with the saved title and subtitle, subject to the owner's approval.
3. **Product Page Optimisation:** test the first screenshot frame, "remember regulars" against "see spending", using real USD captures.
4. **Custom product pages:** create a **budget page** (budget, spending, receipt, tracker) and a **shared page** (family, household, two), and compare their conversion with the default page.
5. **Sequential subtitle test:** try US-F after at least 4 weeks, only if the listing does not rank for "shopping list".
6. **Re-run Astro** (temporary app 104) in February 2027 for a seasonal baseline, and again 2–4 weeks after U.S. launch.

---

## 8. Web keywords

### 8.1 U.S. clusters

Source: the DataForSEO Labs U.S. keyword universe (412 groups), plus 257 budget and saving groups from Labs keyword suggestions and Google Ads, plus 8 retailer-named groups.

Close variants were deduplicated by identical monthly search series, because Google Ads gives grouped variants the same volume. The priority score is round(100 × ln(1 + volume) / ln(1 + largest volume) × (100 − average KD) / 100).

| Cluster | Keyword groups | Monthly searches | Average KD | Priority | Tier | Fit for OurPantry |
|---|---:|---:|---:|---:|---|---|
| Core shopping and grocery list searches | 197 | 176,260 | 12 | 88 | Quick win | High: the pillar |
| Grocery budget, spending and saving money | 278 | 39,920 | 9 | 80 | Quick win | High: tips and tools only, no savings claims |
| Healthy and diet shopping lists | 63 | 39,890 | 9 | 80 | Quick win (by formula) | **Low**: skip for now |
| Weekly staples, essentials and restocking | 32 | 28,370 | 8 | 78 | Quick win | **High**: the regulars promise |
| Templates, printables and ideas | 29 | 36,440 | 13 | 76 | Quick win | Medium: entry point for list-makers |
| Seasonal (Thanksgiving) | 5 | 3,370 | 0 | 67 | Fill | Medium: publish by late October |
| Retailer-named lists | 8 | 8,400 | 10 | 67 | Fill | Content only; no affiliation implied |
| Shopping and grocery list apps | 33 | 27,710 | 35 | 55 | Fill (just below the median) | High intent: comparison pages after launch |
| Meal planning with a shopping list | 14 | 5,770 | 26 | 53 | Fill | Low-medium |
| Shared lists for couples and families | 18 | 4,390 | 26 | 51 | Fill | **Highest fit**, but small |

Totals: 677 groups and 370,520 monthly searches (modelled). The median cluster volume is 28,040.

**Correction.** An interim run put the budget cluster at 146 groups and 47,470 searches. It matched variants by volume and CPC, which merged unrelated small terms and missed true duplicates whose CPC came from different sources. Matching by the monthly series fixed both.

### 8.2 Landing pages and content plan

The website lives in the separate `ourpantry-web` project. These are proposals, within `CLAUDE.md`'s claim limits.

- **Phase 1 (at U.S. launch):**
  - An English (U.S.) landing page. Its message: a shared grocery list that remembers your regulars before the next shop and shows what you spend, in dollars.
  - A **pantry staples list** and **household essentials list** pillar, printable and linked to the app's regulars.
  - A **weekly grocery list** template.
  - A **grocery budget guide**: how to save money on groceries, with practical tips and no promised savings.
  - A **grocery budget calculator** (KD 0, the highest CPC in the set). It could use published USDA food-plan costs, which is a hypothesis to check.
- **Phase 2 (after U.S. ratings exist):**
  - An honest "best shared grocery list apps" comparison, with ownership disclosed and fair coverage of AnyList, OurGroceries, Bring!, Listonic and Reminders.
  - A page for "grocery list app" searches.
- **Phase 3:**
  - A Thanksgiving grocery list, published by late October 2027.
  - Printable store-named lists (Costco, Walmart, Aldi), with no affiliation implied.

### 8.3 Top 10 U.S. web keywords

Source: Google Ads, November 2026, except row 7, which uses DataForSEO Labs volume and CPC. Volumes are modelled.

| # | Keyword | Monthly searches | KD | CPC | Intent | AI Overview | Why |
|---|---|---:|---:|---:|---|:-:|---|
| 1 | grocery list | 60,500 | 35 | $0.36 | informational | yes | The U.S. head term; AI search volume 4,892 |
| 2 | shopping list | 27,100 | 38 | $1.01 | informational | yes | Second head term; up 65.1% year on year |
| 3 | how to save money on groceries | 6,600 | 10 | $2.41 | informational | yes | Budget hook at low difficulty; peaked at 22,200 in July 2026; tips only |
| 4 | grocery list app | 6,600 | 53 | $2.51 | navigational | yes | Commercial-adjacent; the AI Overview names seven rivals |
| 5 | pantry staples | 4,400 | 3 | $0.35 | transactional (Labs label) | yes | The regulars pillar at very low difficulty |
| 6 | grocery budget | 3,600 | 21 | $3.70 | informational | yes | Budget hook; rising in both Google Ads and Trends |
| 7 | grocery budget calculator | 2,900 | 0 | $14.63 (Labs) | informational | yes | Tool page; the highest CPC in the set |
| 8 | weekly grocery list | 1,600 | 11 | $1.01 | informational | yes | The regulars promise in search form; up 18.9% |
| 9 | best grocery list app | 1,300 | 43 | $2.58 | informational | yes | Honest comparison page after launch |
| 10 | shared grocery list app | 1,000 | 60 | $2.71 | navigational | yes | Highest intent fit, and the hardest |

Also worth a page:

- **thanksgiving grocery list:** 33,100 searches in November, KD 0.
- **household essentials list:** 1,000, KD 16.
- **printable grocery list:** 4,400, KD 7, and **no AI Overview**, so a click-through is more likely.

### 8.4 Competitor keyword gap

- ourpantry.app ranks for **0** U.S. keywords (DataForSEO Labs).
- The U.S. keyword gap from the UK study has **97 biddable keywords**: 87 direct and 10 adjacent.
- **Modelled organic traffic** (DataForSEO Labs, U.S., monthly): AnyList 7,637, Listonic 7,135, Bring! 2,177, OurGroceries 2,020, OurPantry 0.
- Competitors' websites get modest search traffic. Their strength is the App Store and AI answers, which is where OurPantry has to compete.

### 8.5 Backlink gap

- **The 30 English-language prospects** from the UK study are not country-specific, so they apply to the U.S. Examples: applevis.com (submit a listing), sixcolors.com, mefmobile.org, thetechpanda.com, simmerset.com, techerator.com, postmake.io and shouldiuse.io.
- **U.S. press patterns** among competitors' links: theverge.com, Hacker News (ycombinator.com) and chicory.co.
- **U.S. publishers for data-led PR** (no savings claims):
  - **Cited in AI answers:** The Penny Hoarder (Perplexity and Claude, on tracking grocery spending); NerdWallet (Perplexity, on weekly groceries and when asked about OurPantry); IndyStar (Perplexity, on shared and weekly grocery lists); The Kitchn (Google's AI Overviews for "grocery list app" and "best grocery list app").
  - **In Google's top 10 for "how to save money on groceries":** The Kitchn, Ramsey and NerdWallet.
- **Not actionable:** 43 prospects are recipe sites carrying a Bring! "add to list" button.

### 8.6 AI-assistant visibility

**Method.** Six U.S.-worded prompts were each put to four models (ChatGPT, Perplexity, Gemini and Claude) on 10 December 2026: 24 unbranded answers. The branded prompt was reused from the UK run.

The live endpoints take no location setting, so "U.S." here means U.S.-worded prompts. Gemini answered five prompts and Claude one without web search. Each answer is a single snapshot.

| # | Prompt (paraphrase of the type) | Type |
|---|---|---|
| p1 | Best shared grocery list app in the U.S. | Comparative |
| p2 | Which app a couple should use to share one grocery list on iPhones | Recommendation |
| p3 | Best app for remembering the groceries bought every week | Comparative |
| p4 | Which app stops a couple forgetting regular household items | Recommendation |
| p5 | Best app to track household grocery spending | Comparative |
| p6 | Which app shares a grocery list and shows monthly spending from receipts | Recommendation |

**Results**

- **OurPantry was named in 0 of 24 answers**, so its AI visibility score is 0/100.
- **Named:**
  - AnyList in 15 answers, OurGroceries 11, Bring! 7, Listonic 3.
  - Among these tracked brands, AnyList has 41.7% of mentions, OurGroceries 30.6%, Bring! 19.4% and Listonic 8.3%.
- **Lead recommendation:** AnyList 11, Apple Reminders 3, Goodbudget 2, Plenty 2.
- **Cited sources:**
  - apps.apple.com 17 times, in 7 answers; play.google.com 8 times, in 4.
  - Then support.apple.com 4, listonic.com 4, anylist.com 3, onehaus.app 3.
- **Two prompts went elsewhere:**
  - The spending prompt (p5) went to budgeting apps: Goodbudget, Monarch, YNAB and Honeydue.
  - The receipts prompt (p6) went to small 2026 apps: SpreeSync, Plenty and SmartShopper, each with 0 U.S. ratings, plus PairCart and Mejou, which the U.S. App Store search did not find.
- **Branded prompt** (UK run): three of four assistants described the unrelated OurPantry apps.

**What it means.**

- For niche intents such as a shared list plus spending, AI answers already surface brand-new apps that have clear App Store listings. OurPantry can win those answers without a large review count.
- The App Store page is the most-cited source, so the U.S. listing copy matters for AI answers as well as for search.
- The name collision must be resolved first.

---

## 9. Channels ranked by fit and cost

| Rank | Channel | Fit | Cost | Notes |
|---:|---|---|---|---|
| 1 | **App Store search (ASO)** | High | Free | US-E keywords; budget and staples terms; needs U.S. ratings |
| 2 | **Partner invite** | High | Free | Built in; each household brings a second install |
| 3 | **Content SEO** (budget, staples, templates) | Medium-high | Low, slow | 97% of groups show AI Overviews, so expect fewer clicks; pages also feed AI citations |
| 4 | **AI-assistant visibility** | Medium-high | Low | U.S. answers already surface new apps for niche intents; follows from 1 and 3 plus fixing the name |
| 5 | **Communities** (r/Frugal, r/EatCheapAndHealthy, r/MealPrepSunday, r/personalfinance, r/ynab, r/Costco, r/traderjoes, r/aldi) | High | Time only | Join genuinely, follow each community's rules and disclose ownership. Subscriber counts were not retrieved |
| 6 | **Roundups and directories** | Medium-high | Low | Start with AppleVis and the English-language prospects |
| 7 | **Data-led PR** (grocery budgets by household size) | Medium | Moderate effort | BLS and USDA figures; no savings claims |
| 8 | **Apple Ads** | Medium | High | $22–$275 per paying household against $10.69–$14.99 year-1 revenue; only a small exact-match test once conversion is known |
| 9 | **Google Ads** | Low | High | CPCs of $2.51–$14.63; skip |
| 10 | **Retailer or platform partnerships** | Unknown | Unknown | Out of scope; never imply automatic baskets |
| 11 | **Paid social and influencers** | Unknown | Unknown | Defer until retention is proven |

---

## 10. Next markets: Canada, Australia, New Zealand and Ireland

This is a lighter screen than the U.S. study. It covers Google demand on the same 147 seeds, Astro readings, competitor ratings and official statistics. Intent fit was not checked in these stores.

### 10.1 Demand and competition

| Market | Google searches a month (147 seeds, deduplicated, brands excluded) | Of which core list, sharing, regulars and budget terms | Four core list apps' ratings | Searches per rating (*derived*, crude) | iOS share of mobile web, Nov 2026 | Households | Leading term |
|---|---:|---:|---:|---:|---:|---|---|
| U.S. | 232,660 | 165,600 | 188,921 | 1.23 | 56.7% | 137.1m (2026) | grocery list |
| UK | 34,590 | 23,550 | 14,879 | 2.32 | 51.43% | 29.0m (2025) | shopping list |
| Canada | 24,730 | 17,410 | 33,136 | **0.75** | **64.75%** | 14.98m (2021) | grocery list (6,600 against 2,400 for shopping list) |
| Australia | 20,250 | 12,780 | 16,725 | 1.21 | 61.03% | 9.28m (2021) | shopping list (4,400 against 1,000) |
| New Zealand | 4,040 | 2,770 | 3,422 | 1.18 | 48.81% | 1.78m (2023) | shopping list |
| Ireland | 2,850 | 1,850 | 1,439 | 1.98 | 47.22% | 1.84m (2022) | shopping list |

Sources: Google Ads (10 Dec 2026, modelled); iTunes Lookup (measured); StatCounter (page views); Statistics Canada, ABS, Stats NZ and CSO census releases.

"Searches per rating" divides Google demand by the incumbents' ratings, as a rough measure of how crowded a market is. Canada is the most crowded relative to its demand; the UK and Ireland are the least.

Local search behaviour differs:

- **Canada:** flyer and loyalty apps dominate local demand, such as "no frills flyer", "pc optimum" and "flipp".
- **Australia:** "woolworths app" and "coles app" each get 8,100 searches a month, against 260 each for "woolworths shopping list" and "coles shopping list".

### 10.2 Market facts

| | Canada | Australia | New Zealand | Ireland |
|---|---|---|---|---|
| Couple households (share) | 50.9% (*derived*, medium confidence) | Not found at household level; couples are 82.5% of families | 51.5% (*derived*, via Figure.NZ) | 53% (*derived*) |
| Food inflation, Oct 2026, year on year | 2.0% (food from stores) | 3.5% | 2.3% (food price index) | 0.9% |
| Grocery market | Five firms hold about 76% (low confidence) | Woolworths 38%, Coles 29%, ALDI 9%, Metcash 7% | Three major retailers hold 82% | Dunnes 24.9%, Tesco 24.0%, SuperValu 18.9%, Lidl 14.1%, Aldi 10.9% |
| Shared lists in grocer apps | None found in current listings; Walmart Canada offers reorder | Coles (by invitation) | New World and PAK'nSAVE | None found; Tesco offers usuals and SuperValu offers My Usuals |
| Local list apps | Flipp (over 100m North American households, self-reported) | WiseList (over 400,000 Australians, self-reported) | Grocer.nz (about 75,000 monthly users, developer-stated) | None with stated user numbers |
| Currency | CAD | AUD | NZD | EUR |
| App Store prices | Exclude tax, as in the U.S. | Include GST | Include GST | Include VAT |
| Storefront languages (Apple's table, verified) | English (Canada), French (Canada) | English (Australia), English (U.K.) | English (Australia), English (U.K.) | English (U.K.) |
| Is the current English (U.K.) listing indexed? | Not listed by Apple (one ASO tool disagrees) | **Yes** | **Yes** | **Yes** (it is the default) |

**Quebec.** Software sold in Quebec must be available in French unless no French version exists. Since 1 June 2023, standard-form contracts must first be offered in French. Whether these rules bind a non-Canadian developer selling only through the App Store needs legal advice.

### 10.3 App Store screen

Astro popularity/difficulty, 10 December 2026, temporary app 104. "Floor" means popularity 5: too little data.

| Keyword | Canada | Australia | New Zealand | Ireland |
|---|---|---|---|---|
| shopping list | 36/43 | 47/50 | 39/17 | 35/15 |
| grocery list | 48/54 | 40/53 | 31/21 | 24/15 |
| shared shopping list | 6/19 | 25/42 | floor | floor |
| shared grocery list | 22/37 | floor | not read | not read |
| grocery budget | 36/21 | 24/11 | floor | floor |
| food budget | 24/11 | 7/11 | not read | not read |
| staples | 50/47 | 51/23 | floor | floor |
| pantry | 24/11 | 24/11 | floor | floor |
| receipt scanner | 37/51 | 33/44 | 22/19 | floor |
| reminders | 60/42 | 56/43 | 51/15 | 57/39 |
| checklist | 40/44 | 42/43 | 31/19 | 32/38 |
| family organizer / organiser | 23/23 / 6/19 | 6/21 / 8/40 | floor (organiser) | floor (organiser) |
| Leading retailer or flyer app | flipp 73/74 | coles 75/68; woolworths 60/71 | | |

- New Zealand and Ireland show **low difficulty** for the two head terms. They are small markets, but easier to rank in.
- Canada and Australia show real budget demand ("grocery budget" 36 and 24).
- "ourpantry" is at the floor in all four stores.

### 10.4 Recommended sequence

This is a hypothesis for the owner to decide.

1. **Shared prerequisite: currency, dates and time zones, built once.** Each household needs its own currency (GBP, USD, CAD, AUD, NZD or EUR), locale-aware dates and numbers, and local-time month boundaries and reminders. Today every one of these is fixed to the UK. This single project unlocks all five markets.
2. **U.S. first.** It is the largest market, its English (U.S.) listing is already drafted, and it keeps 85% of the list price. It still needs U.S. screenshots and the receipt check in §6.6.
3. **Australia and New Zealand next.**
   - Both use UK wording, and Apple already indexes the English (U.K.) listing there.
   - Adding an **English (Australia)** localisation would add a second keyword field, indexed in both stores.
   - Coles, New World and PAK'nSAVE shared lists are the local substitutes.
   - If U.S. readiness takes longer than the currency work, these two can go first: they need only currency support and local screenshots.
4. **Ireland alongside Australia.** It needs EUR and nothing else in the listing, because Ireland shows and indexes the English (U.K.) listing. It is the smallest market, but the least crowded after the UK.
5. **Canada last of the five.**
   - It needs an **English (Canada)** listing, because Apple's table does not list English (U.K.) or English (U.S.) for Canada.
   - It also needs a decision, and legal advice, on **French (Canada)** for Quebec.
   - It is the most crowded relative to demand.
   - In its favour: the highest iPhone share, U.S. wording and U.S.-style tax treatment.

**Do not make the app available in any of these storefronts before its currency is supported.** Otherwise users there see the UK listing and its GBP claims. Country availability is a separate release task.

---

## 11. Method, costs, gaps and next experiments

### 11.1 Dates and tools

All work was done on 10 December 2026.

- **Reused from the UK study (same day).** The U.S. Google Ads and Labs metrics for 147 seeds, the 412-group U.S. keyword universe, the 97-keyword U.S. gap, the backlink gap, 3 U.S. results pages and the ChatGPT U.S. mentions dataset.
- **DataForSEO, new for this study** (V3 `api_request`; U.S. 2840, Canada 2124, Australia 2036, New Zealand 2554, Ireland 2372; English):
  - Google Ads volume for U.S.-specific terms (budget, household size, retailer, seasonal) and a Labs keyword overview of the same terms.
  - Two Labs keyword-suggestion expansions, on "grocery budget" and "save money on groceries", for the content plan.
  - Two U.S. results pages.
  - 24 live AI answers using the ai-visibility-report method; the aggregator computed the shares.
  - The 147-seed Google Ads volumes for Canada, Australia, New Zealand and Ireland (four calls).
- **Astro** (stores `us`, `ca`, `au`, `nz`, `ie`, iPhone). Reused **temporary app 104** and added the keywords listed in §11.3. App 100 was not modified, nothing was deleted, and no other app was touched.
- **Apple public endpoints.** iTunes Search and Lookup in six storefronts and customer-review feeds for U.S. apps. No accounts were used.
- **Desk research.** Two research agents collected 77 U.S. records and 74 international records from public pages. These were spot-checked against the source pages: the USDA ERS forecast, Brick Meets Click Q3 2026, Apple's price glossary and storefront language table, and Mealime's closing notice.
- **last30days.** Three U.S. runs covering 10 Nov to 10 Dec 2026; the results were thin.
- **Code check.** `lib/formatters.ts`, `convex/restocks.ts` and `convex/sessions.ts` at `main` 02172a8.
- **Competitor low ratings, added later the same day** ([§5.3](#53-recent-us-low-ratings) to [§5.5](#55-us-comparison-table); method in the UK study's §10.1):
  - U.S. review feeds re-read for 10 June to 10 December 2026, plus new feeds for Cozi and Shopping List - Grocery & Todo;
  - coding by AI subagents;
  - Google Ads volumes for 103 comparison terms;
  - three U.S. desktop results pages;
  - a check in `components/lists/ListItem.tsx` confirming that V1 shows who added each item.

### 11.2 DataForSEO cost

The U.S. study cost **$1.699753** for 38 calls. The account balance fell from $38.854041 to $37.154288, which **reconciles exactly** with the cost log. One results-page response returned no cost field; its $0.004 list price was confirmed from the balance.

The UK and U.S. studies together cost **$5.075606**, under the $10 cap.

| Purpose | Calls | Cost (USD) |
|---|---:|---:|
| ai-visibility-report, U.S. answers (ChatGPT, Perplexity) | 14 | 0.5839 |
| ai-visibility-report, U.S. answers (Gemini, Claude) | 14 | 0.5524 |
| Market screen: Google Ads volume (Canada, Australia, New Zealand, Ireland) | 4 | 0.3600 |
| Google Ads volume, U.S.-specific terms | 1 | 0.0900 |
| Labs keyword suggestions (content-plan-builder, U.S. expansion) | 2 | 0.0864 |
| Labs keyword overview, U.S.-specific terms | 1 | 0.0191 |
| Google results pages, U.S. | 2 | 0.0080 |

**Later the same day: competitor low ratings.** 5 calls cost **$0.192**:

- Google Ads volume for 103 comparison terms in the UK and in the U.S. (2 × $0.09);
- three U.S. results pages (3 × $0.004).

The balance fell from $37.154288 to $36.962288, which **reconciles exactly**. All work on 10 December 2026 cost **$5.267606** for 129 calls, under the $10 cap.

### 11.3 Keywords and apps added

**No apps were added.** Temporary Astro app 104, created in the UK study, was reused. All keywords below were added to it on 10 December 2026.

- **U.S. (30):** grocery app, grocery list widget, shopping list widget, honey do list, chores, household manager, family planner, budget tracker, budget planner, grocery organizer, kitchen organizer, pantry organizer, home organizer, to do list for couples, shared to do list, shared notes, list maker, lists app, grocery shopping app, groceries app, grocery receipt, receipt organizer, money tracker, grocery prices, price tracker, inventory, household essentials, meal planner, grocery list maker, shopping app.
- **Canada (44):** shopping list, grocery list, shared shopping list, shared grocery list, grocery list app, shopping list app, grocery, groceries, grocery budget, food budget, budget, receipt scanner, receipt, spending tracker, expense tracker, pantry, pantry inventory, staples, restock, household, family organizer, family organiser, couples app, partner, together, reminders, checklist, to do list, list, planner, food, home, family, grocery tracker, grocery planner, meal planner, anylist, our groceries, flipp, out of milk, bring, listonic, ourpantry, our pantry.
- **Australia (44):** as Canada, but with shopping planner in place of grocery planner, and woolworths and coles in place of flipp and out of milk.
- **New Zealand (20) and Ireland (20):** shopping list, grocery list, shared shopping list, shopping list app, grocery list app, groceries, grocery, budget, grocery budget, receipt scanner, pantry, staples, household, family organiser, reminders, checklist, to do list, meal planner, anylist, ourpantry.

Competitor and retailer names were added only to read their popularity. **Never target them in metadata.**

**Later the same day: competitor low ratings.** Astro was not used, and nothing was added to or removed from it.

- **Apps added to the review read:** Cozi Family Organizer (407108860) and Shopping List - Grocery & Todo (1099665034), in `gb` and `us`.
- **Comparison terms queried** in Google Ads for both the UK (2826) and the U.S. (2840). The same 103 terms were used in each market, and none was added to any tracking tool:
  - **Brand (25):** cozi, cozi app, anylist, anylist app, ourgroceries, our groceries, our groceries app, paprika app, paprika recipe manager, mealime, mealime app, samsung food, samsung food app, whisk app, listonic, bring app, bring shopping list, out of milk app, list ease app, kitchenpal, pantry check app, nowaste app, shopping uk app, apple reminders grocery list, reminders grocery list.
  - **Alternatives (24):** anylist alternative(s), free anylist alternative, apps like anylist, ourgroceries alternative, our groceries alternative, apps like our groceries, paprika alternative, paprika app alternative, paprika recipe manager alternative, apps like paprika, mealime alternative(s), apps like mealime, mealime replacement, whisk alternative, samsung food alternative, cozi alternative(s), apps like cozi, cozi free alternative, bring app alternative, listonic alternative, out of milk alternative.
  - **"vs" (16):** anylist vs ourgroceries, ourgroceries vs anylist, anylist vs paprika, paprika vs anylist, anylist vs cozi, cozi vs anylist, anylist vs apple reminders, anylist vs reminders, anylist vs bring, bring vs listonic, listonic vs bring, out of milk vs ourgroceries, anylist vs mealime, anylist vs samsung food, mealime vs paprika, paprika 3 vs 4.
  - **Price or "is it free" (14):** paprika 4, paprika 4 subscription, paprika subscription, is paprika free, cozi gold price, is cozi free, is anylist free, anylist price, anylist cost, anylist complete, anylist premium, listonic premium, is ourgroceries free, is bring app free.
  - **Events and problems (9):** mealime discontinued, mealime shutting down, mealime shut down, what happened to mealime, is mealime going away, anylist not syncing, ourgroceries not syncing, out of milk not syncing, out of milk app not working.
  - **Needs (15):** best free grocery list app, best free shopping list app, grocery list app no ads, shopping list app no ads, shopping list app without ads, grocery list app without ads, ad free shopping list app, ad free grocery list app, grocery list app no subscription, shopping list app no subscription, grocery list app one time purchase, grocery list app that syncs, free shared grocery list app, grocery list app for iphone and android, shared shopping list iphone and android.

### 11.4 Gaps and corrections

- **No Reddit evidence or subscriber counts.** Reddit refused automated requests, and third-party archives were not used.
- **No U.S. survey measures forgotten items or extra trips.**
- **Most major U.S. press roundups blocked fetching.** NerdWallet's article body did not load.
- **The BLS page refused this check.** The 1.8% CPI figure rests on the desk agent's reading; the USDA ERS figures were verified directly.
- **Canada's figures are weaker.** Statistics Canada pages refused automated fetching, so Canada's household size and couple share are medium confidence.
- **Some couple shares are missing or secondhand.** Australia's household-level couple share was not found, and New Zealand's comes from Figure.NZ, a republisher of Stats NZ data.
- **Apple does not document how English variants fall back,** or whether the primary language is indexed where a storefront does not list it. Test before relying on either.
- **The AI answers have limits.** The endpoints have no location setting, and some answers ran without web search.
- **Astro is relative and seasonal.** Google Ads and Labs volumes differ for some terms ("shopping list" 27,100 against 22,200); the CSV labels both sources.
- **Corrections made during this work:**
  - the budget-cluster deduplication ([§8.1](#81-us-clusters));
  - the U.S. keyword variant scores, now on 126 keywords ([§7.2](#72-variants));
  - the publishers listed for PR ([§8.5](#85-backlink-gap)), which had mixed sites cited in AI answers with Google's organic results.
- **Limits of the low-ratings read** ([§5.3](#53-recent-us-low-ratings)):
  - Only written reviews are visible, and the feeds stop at 500 per storefront.
  - Apple Reminders' U.S. feed covers only 19 October to 10 December 2026, so it has no previous-period comparison.
  - AnyList's previous-period figure is partial.
  - The coding was done by AI subagents. A 36-review re-read agreed on 35.
  - Mealime's reviews were removed with its listing, so its closure is seen only through search.
  - The comparison table uses listing text only.
  - The results pages were captured once, on desktop.
- **Correction, later the same day.** The first reading said Out of Milk's v5.10 broke partner sync. The coded read of its reviews finds sync complaints from August 2026, on versions 5.8 to 5.10. They became more frequent after v5.10, and two blame that update. The competitor lines were corrected. Two [§5.1](#51-the-us-field) price cells were also aligned with the listings: OurGroceries' listing does not say which ad-removal prices are monthly or yearly, and Listonic's monthly plans and $8.99 lifetime promo were missing.
- **Privacy.** The evidence JSON leaves out store description text, release notes and verbatim quotes, and replaces individual developers' names and personal-name website domains with placeholders; apps are identified by App Store ID. The low-ratings evidence file keeps review IDs, codes and paraphrases of at most 20 words, but no review titles, review text or reviewer names.
- **Working files** are in the session scratchpad `/private/tmp/claude-501/s/178424817571/scratchpad/`, which may be cleared. The UK study's working files are in `/private/tmp/claude-501/s/128965840811/scratchpad/`. The evidence JSON keeps the parsed values.

### 11.5 Next experiments

1. **Readiness spike.** Scope currency per household, plus locale and time-zone month boundaries, as one V2 engineering item. Ask before any Convex schema change.
2. **U.S. receipt check.** Run V1 total confirmation on 20 real U.S. receipts with sales tax.
3. **Interviews.** Talk to 8–10 U.S. couples, with and without children, about forgotten regulars and how they budget for groceries.
4. **U.S. beta.** A small TestFlight group of U.S. households, to seed the first reviews after launch.
5. **Astro re-runs** in February 2027 for `us`, `ca`, `au`, `nz` and `ie`.
6. **English (Australia) draft.** A hypothesis listing for Australia and New Zealand, in UK wording, with an AUD-specific description.
7. **Legal advice on Quebec** before any Canadian launch.
8. **Manual Reddit read.** The owner could read r/Frugal, r/EatCheapAndHealthy, r/personalfinance and r/ynab threads on shared lists and grocery budgets.
9. **Pricing test** (hypothesis): a $9.99 against a $14.99 annual household plan in the U.S.
10. **Monthly competitor review watch** for AnyList, OurGroceries, Out of Milk, List Ease, Listonic and Bring! in the U.S. storefront. Use it with the UK watch in the UK study's §10.4.
11. **Integration decision for V2.** U.S. buyers compare against AnyList's Siri, Alexa and widgets ([§5.4](#54-us-product-and-marketing-opportunities)). Decide in the V2 roadmap whether any integration can be built and kept working; until then, state the gap.
12. **U.S. comparison page at launch.** Draft it from [§5.5](#55-us-comparison-table) with USD prices, recheck every cell on the day, and have the owner approve it before publication.
