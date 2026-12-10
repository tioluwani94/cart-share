# OurPantry: demand, viability and keyword research

Date: **10 December 2026**. Markets: **UK first** (DataForSEO location 2826, Astro store `gb`), then **U.S.** (2840, `us`), English, iPhone.

Status: **research only.** This work did not change App Store Connect, the saved listing, the files in `metadata/`, `docs/APP_STORE_LISTING.md`, the website or the decisions in `CLAUDE.md`. Nothing was published, posted, committed or pushed. Every name, price, paywall and copy idea below is a **hypothesis**, not a decision.

Companion files:

- [2026-12-10-keywords.csv](2026-12-10-keywords.csv): 945 keyword rows. 183 are App Store rows (Astro); 762 are web rows (DataForSEO).
- [2026-12-10-research-evidence.json](2026-12-10-research-evidence.json): parsed evidence with sources, the cost log and the scored variants.
- [2026-12-10-competitor-low-ratings-evidence.json](2026-12-10-competitor-low-ratings-evidence.json), added later the same day: 602 coded competitor reviews (review IDs, themes and short paraphrases; no review text), window statistics, comparison-keyword volumes, results pages and listing facts behind [§5.1](#51-recent-low-ratings) to [§5.5](#55-rules-for-comparative-claims).

How to read the numbers:

- **Absolute, modelled.** Google search volume, CPC, AI search volume and third-party download or revenue estimates are modelled estimates. They are not counts.
- **Relative index.** Astro popularity (5–100; 5 is the floor) and difficulty (0–100), keyword difficulty (KD), the Google Ads competition index and Google Trends are relative indices. They are not search counts or forecasts.
- **Measured.** Store ratings, prices, Lighthouse scores and on-page checks were observed directly on 10 December 2026 unless stated otherwise.
- **Derived.** A number marked *derived* is this report's own calculation from sourced inputs.
- OurPantry is **not live**. No real OurPantry App Store ranking exists, and Astro's placeholder ranks (1000) are ignored.

---

## 1. Verdicts

| Question | Verdict | Confidence | What would change it |
|---|---|---|---|
| **1. Is the pain real?** | **Yes. It is real, recurring and widespread, but each incident is usually low-to-moderate in severity.** Households forget regular items, top up mid-week and leave one person carrying the remembering. UK cost-of-living pressure adds a budget dimension. The pain is strongest for families with children, and for couples where one person is the default shopper. Evidence that two partners buy duplicates is anecdotal. | **Medium-high** that the pain exists and recurs. **Medium** on intensity. **Low** on duplicates between partners specifically. | An independent UK survey measuring how often regular items are forgotten and what that costs; direct Reddit or r/AskUK evidence, which was blocked here; OurPantry beta data on how many shops start from the regulars review. |
| **2. Is it viable, and what could it earn?** | **Viable as a small, bootstrapped business that grows organically. It is not a paid-acquisition or venture-scale business on UK iPhone couples alone.** Free, good-enough tools are everywhere: Apple Reminders' Groceries list, OurGroceries' free sharing, and supermarket "usuals". Benchmark conversion is 1.3–2.0% of downloads to paid by day 35, and Apple Ads do not pay back at that rate. Year-1 gross revenue (*derived*): about **$1.4k** conservative, **$11.5k** base, **$60k** optimistic. | **Medium.** The benchmarks are strong, but OurPantry's own funnel is unknown until launch. | Launch-cohort data: share of households where the partner joins, week-4 household retention, and download-to-paid by day 35 against the 2.0% Western Europe median; reaching the top 10 for "shopping list" in the UK store. |
| **3. Which keywords?** | **Keep the saved titles:** UK "OurPantry: Shopping List" and U.S. "OurPantry: Grocery List". **Refresh both keyword fields**, and treat subtitle changes as later sequential tests. On the web, target **UK-worded, long-tail, informational pages** (low difficulty) and an honest UK comparison page. Before chasing AI mentions, **resolve the OurPantry name collision**: two unrelated apps share the name. | **Medium** for the App Store: Astro is relative, rose sharply between September and December (possibly seasonal), and no live ranks exist yet. **Medium-high** for web clusters. | Real rankings two to four weeks after launch; a repeat Astro reading in February 2027; Search Console impressions for the Phase 1 pages. |
| **4. What do competitors' recent low ratings tell us?** *(added later on 10 Dec 2026)* | **Users punish broken basics and broken promises more than missing features.** Shopping-list, family and pantry apps received 121 written 1–2★ reviews in the six months to 10 Dec 2026. Two-thirds (80) involved crashes (25), paywalls and upgrade prompts (23), sync between devices or partners (20), unwanted redesigns (18) or lost data (16). In the UK, **Shopping UK** drew 25 of the 30 list-app low ratings; its reviewers report sharing moving to Premium and upgrade prompts covering the list. OurPantry's openings are dependable sync, keeping the shared list free of paywalls and ads, and a careful V2 migration. UK comparison searches are tiny, so a comparison page helps people who are already choosing and gives AI answers a source, but it will not bring traffic. See [§5.1](#51-recent-low-ratings) to [§5.5](#55-rules-for-comparative-claims). | **Medium** for the themes, which come from a sample of written reviews that leans negative. **High** for the dated events. | OurPantry's own beta and launch reviews; a repeat of this read in March 2027; interviews with households who left a list app. |

**Biggest risk.** Free substitutes combine with low conversion and no affordable paid channel, so OurPantry must win organically: App Store search, the partner invite, content and communities. It cannot start doing so until the app is live and the brand name points to it.

---

## 2. What changed since September

The September research is [UK, 25 Sep 2026](2026-09-25-astro-research.md) and [U.S., 27 Sep 2026](2026-09-27-astro-us-research.md).

1. **The app is still not live.** iTunes Lookup for ID 6809059306 returned `resultCount 0` in both `gb` and `us`, and the listing pages returned HTTP 404 (10 Dec 2026). `CLAUDE.md` records version 1.0 as `PREPARE_FOR_SUBMISSION`; App Store Connect was not opened for this research.
2. **The name collision is wider.**
   - September knew of one unrelated app: *OurPantry*, ID 1562563345, a home-inventory tracker by an individual developer. It has 1 UK rating and 15 U.S. ratings, and AppGoblin estimates about 800 installs.
   - There is a second one: **"OurPantry: Pantry & Shopping"**, ID **6796757187** (Food & Drink, released 10 Aug 2026, sold in both stores, 0 ratings). It ranks second for "ourpantry" in the U.S. store search.
   - Asked about "OurPantry", **three of four AI assistants described these other apps**. Only ChatGPT found ourpantry.app.
3. **The website went live (27 Sep) but has no search footprint yet.**
   - It is technically excellent: Lighthouse mobile 100 for performance, accessibility, best practices and SEO, and an on-page score of 97.
   - It has 13 sitemap URLs and 6 guides.
   - It has **0 ranked keywords** in the UK and U.S. (DataForSEO Labs) and appears in none of the 6 live Google results pages checked (3 UK, 3 U.S., mobile).
   - Referring domains grew from 16 to 21 between September and December; 16 of the 21 are nofollow.
4. **Astro popularity rose sharply for budget and sharing terms.** The examples are store, popularity and difficulty, September → December:

   | Store | Keyword | Popularity | Difficulty |
   |---|---|---|---|
   | gb | grocery budget | 5 → 31 | 15 → 11 |
   | us | grocery budget | 5 → 40 | 39 → 17 |
   | gb | shared shopping list | 6 → 26 | 39 → 23 |
   | gb | grocery list | 8 → 34 | 47 → 43 |
   | us | food budget | 5 → 29 | 70 → 13 |
   | gb | shopping list | 57 → 56 | 41 → 42 |

   - Of the keywords tracked in both readings, popularity rose for 14 of 34 UK and 24 of 44 U.S. keywords. Difficulty fell for 22 of 34 and 38 of 44.
   - September is a quiet season and December the peak for list searches: Google Trends peak weeks fall between late November and February. Astro may also have refreshed its source data. **Treat the size of this change as uncertain until a February 2027 reading.**
   - The direction strengthens the case for budget keywords. In September, "grocery budget" sat at the popularity floor and was treated as a secondary capability rather than the main acquisition case. See [§4.4](#44-app-store-demand-astro-relative-indices).
5. **Competitors changed.**
   - **Mealime** closed on 21 Oct 2026.
   - **Paprika 4** moved paid owners to a subscription on 8 Nov 2026; 46% of its latest 500 U.S. reviews are 1–3 stars.
   - **OurGroceries:** reviews from November 2026 report advertising "ideas" appearing inside lists.
   - **Out of Milk:** 10 of its 15 recent low ratings report broken sync, from August to December 2026; they became more frequent after v5.10, and two blame that update.
   - **Bring!** voice adds through Siri are failing.
   - **Shopping UK** moved sharing behind Premium and gained only 9 ratings in about 11 weeks.
   - **AnyList** shipped v8.0.
   - **Samsung Food** has not had an iOS update since 11 May 2026.
6. **The "one list for two" pitch is now crowded.** At least ten 2026 entrants target couples or households with a shared list. **Pair** (ID 6762221910, April 2026) has a pitch almost identical to OurPantry's: one list synced between two people that learns regular purchases and reminds before they run out. The others released in 2026 are Our Fridge, Shoplix, OneHaus, EZlist, Stores, Home List, Sidecart, Squibble and Aisly. **None has more than 8 UK ratings**, so no new entrant has shown traction yet.
7. **UK cost-of-living pressure persists.**
   - Grocery inflation was 2.6% in the four weeks to 1 Nov 2026, the third monthly rise (Worldpanel, via a secondary report).
   - In August 2026, 55% of adults said their cost of living had risen; 94% of those cited food prices (ONS).
   - A UK budget-led meal planner, *mise* (released June 2026), already has 2,281 UK ratings. A budget hook can grow quickly in this market.
8. **AI visibility now has a baseline.** OurPantry appears in **0 of 24** unbranded AI answers ([§8.6](#86-ai-assistant-visibility)). September had no equivalent measurement.

---

## 3. Pain evidence

Source: 66 web items gathered on 10 Dec 2026, all paraphrased. Reddit could not be read: site search and pages were blocked, and third-party Reddit archives were not used. Most UK forum evidence therefore comes from Mumsnet, which skews towards mothers describing male partners.

### 3.1 Themes, ranked by strength of evidence

| Rank | Theme | Items (UK) | Strength |
|---|---|---|---|
| 1 | Grocery budget and cost of living | 17 (16) | Strong that the pain exists; weak as demand for tracking spend inside a list |
| 2 | Mental load of remembering and planning | 15 (6) | Strong overall, but mostly U.S. studies |
| 3 | Forgetting staples, running out, extra trips | 17 (14) | Moderate to strong; frequent, low severity |
| 4 | Coordinating one list with a partner or family | 18 (9) | Moderate; consistent but anecdotal |
| 5 | Duplicate buys and waste | 12 (9) | Moderate prevalence; weak evidence for partners specifically |

### 3.2 Key evidence

| Source (date, market, type) | What it shows (paraphrased) |
|---|---|
| [Tesco/YouGov](https://www.retailgazette.co.uk/blog/2022/11/tesco-research/) (Nov 2022, UK, survey of 2,000+, sponsored) | 92% don't always know what's in their kitchen before shopping; 68% have bought food they already had; 62% missed items they wrongly thought they had |
| [Nectar](https://www.grocerygazette.co.uk/?p=28855) (Mar 2022, UK, 2,000+, sponsored) | 74% do a big weekly shop, yet almost half also top up mid-week; 33% want to stop forgetting items; half of paper-list users forget or skip the list |
| [Bother](https://vergemagazine.co.uk/the-shopping-habits-that-can-make-or-break-your-relationship/) (Feb 2022, UK, 2,000, sponsored) | 73% say they alone are responsible for the shop; top partner bugbears are forgetting a requested item (35%) and not saying something has run out (28%) |
| [Bosch](https://retailtimes.co.uk/forgotten-food-costing-households-nearly-620-a-year-bosch-research-reveals/) (Jul 2026, UK, 2,000, sponsored) | 19% bought groceries they already had; households bin about £11.95 of food a week |
| [GS1 UK/OnePoll](https://www.gs1uk.org/insights/news/As-grocery-prices-rise-again-UK-households-are-throwing-away-hundreds-of-pounds-on-forgotten-food) (Mar 2026, UK, 2,000) | One in three forget food they bought is in the fridge; 43% call forgotten food a waste of money |
| [ONS Opinions and Lifestyle](https://ons.gov.uk/peoplepopulationandcommunity/wellbeing/bulletins/publicopinionsandsocialtrendsgreatbritain/august2026) (Aug 2026 fieldwork, GB, 3,560, official) | 55% say their cost of living rose in the past month; 94% of those cite food; 38% of adults are spending less on food and essentials |
| [Which?/Yonder](https://www.which.co.uk/policy-and-insight/article/millions-of-uk-households-skipping-meals-as-confidence-in-the-economy-plummets-which-warns-a7CAI7X1iWQJ) (Apr 2026, UK, 2,077) | 85% worried about food prices; 43% buying cheaper products |
| [Mumsnet: partner's thoughtlessness](https://www.mumsnet.com/talk/relationships/5590306-at-wits-end-with-husbands-thoughtlessness) (18 Oct 2026, UK, 384 replies) | Household supplies keep running out because a partner shops for himself without checking what the home needs |
| [Mumsnet: endless top-up shops](https://www.mumsnet.com/talk/_chat/4481367-Does-anyone-manage-not-to-do-endless-top-up-shops) (Feb 2022, UK, 124 replies) | A parent cutting food spend makes about two top-up trips a week, around £25 each |
| [Mumsnet: a list we can all add to](https://www.mumsnet.com/talk/housekeeping/5022197-shopping-list-app-for-us-all-to-add-to) (Mar 2024, UK, 39 messages) | The family shopper is asked whether she bought things nobody put on a list; replies recommend Alexa most often |
| [Mumsnet: iPhone and Android couple](https://www.mumsnet.com/talk/_chat/5252906-is-there-an-app-that-i-can) (Jan 2025, UK, 15 replies) | An iPhone user needs a list her Android-using husband can see in the shop. OurPantry is iPhone-only, so this case is out of reach |
| [Mumsnet: kitchen inventory](https://www.mumsnet.com/talk/am_i_being_unreasonable/4572262-kitchen-inventory) (Jun 2022, UK, 62 replies) | Duplicate tins bought; the consensus is that a simple list is enough and no paid app is needed (low willingness to pay) |
| [MoneySavingExpert Grocery Challenge](https://forums.moneysavingexpert.com/discussion/6673931/july-2026-grocery-challenge/p1) (monthly through 2026, UK; search snippets only) | Members post grocery budgets and actual spend every month, a self-selected but persistent budgeting habit |
| [Hacker News comment](https://news.ycombinator.com/item?id=39440769) (Feb 2024, U.S. or unclear) | A couple's shared Apple Notes grocery list silently stops syncing about once a quarter |
| [Bath/Melbourne](https://bath.ac.uk/announcements/mothers-bear-the-brunt-of-the-mental-load-managing-7-in-10-household-tasks) (Dec 2024, U.S., 3,000 parents, academic) | Mothers handle 71% of mental-load tasks versus 45% for fathers |
| [Pew](https://www.pewresearch.org/short-reads/2019/09/24/among-u-s-couples-women-do-more-cooking-and-grocery-shopping-than-men/) (Sep 2019, U.S., older) | In couples with children, 80% of mothers versus 20% of fathers say they are the main grocery shopper |
| [WRAP](https://www.wrap.ngo/resources/report/household-food-and-drink-waste-uk-2022) (Jul 2025, 2022 data, UK, national estimate) | 6.0 million tonnes of household food waste, about £1,000 a year for a family of four |

### 3.3 Who has the pain, and how they cope

- **Who.** Families with children dominate the forum evidence: milk, bread, nappies and lunchbox snacks. Then come couples where one person is the default planner, usually a woman in this evidence, and households under budget pressure. Flatmates are thinly represented. Couples without children rarely appear as a distinct voice.
- **Workarounds.**
  - Alexa lists, the most recommended on Mumsnet.
  - WhatsApp chats; fridge pads and whiteboards.
  - Apple Notes, Reminders and Google Keep.
  - Retailer memory: Tesco Favourites and "My Usuals", built from 13 months of Clubcard purchases, and Sainsbury's Favourites.
  - Dedicated apps: OurGroceries, AnyList, Bring!, Listonic.
- **Why people switch.** Platforms break or close: Wunderlist closed in 2020, Out of Milk dropped non-US/Canada users in 2021, Alexa ended list sync in July 2024, and sync failures are common. People keep wanting a shared list; they lose the tool.
- **Gaps.**
  - No Reddit evidence.
  - Most surveys are commercially sponsored and use "have you ever" measures.
  - No independent UK measure of how often regulars are forgotten or what that costs.
  - Mental-load numbers are from the U.S.
  - Weak evidence that households want spend tracking inside a shared list: one Mumsnet thread with 11 replies, the self-selected MSE challenge, and a maker's claim on Hacker News.
- **Last 30 days** (last30days, 10 Nov to 10 Dec 2026, four topic runs): thin and mostly off-topic. Reddit search was blocked from this network. It found no new pain signal beyond the all-time evidence.

---

## 4. Demand

### 4.1 Google search demand

Source: DataForSEO Google Ads search volume and Labs keyword difficulty, retrieved 10 Dec 2026. Volume is a modelled monthly average (absolute). CPC is the Google Ads CPC in USD. YoY is the change in Google Ads monthly volume.

| Market | Keyword | Monthly searches | KD | CPC | YoY | AI Overview |
|---|---|---:|---:|---:|---:|:-:|
| UK | shopping list | 8,100 | 10 | $0.19 | −5.8% | yes |
| UK | shopping list app | 1,600 | 42 | $0.90 | −4.7% | yes |
| UK | grocery list | 1,300 | 25 | $0.11 | −16.7% | yes |
| UK | food shopping list | 590 | 8 | $0.22 | −20.9% | yes |
| UK | weekly shopping list | 390 | 8 | $0.65 | −27.5% | yes |
| UK | shared shopping list app | 320 | 42 | $1.88 | −16.4% | yes |
| UK | grocery budget | 320 | 4 | $1.67 | −40.6% | no |
| UK | best shopping list app | 210 | 20 | $1.38 | −14.2% | yes |
| UK | pantry staples | 210 | 4 | $0.11 | +9.0% | yes |
| UK | shared shopping list | 90 | 10 | $1.33 | −13.0% | yes |
| U.S. | grocery list | 60,500 | 35 | $0.36 | +6.0% | yes |
| U.S. | shopping list | 27,100 | 38 | $1.01 | +65.1% | yes |
| U.S. | grocery list app | 6,600 | 53 | $2.51 | −30.7% | yes |
| U.S. | grocery budget | 3,600 | 21 | $3.70 | +12.6% | yes |
| U.S. | best grocery list app | 1,300 | 43 | $2.58 | −14.5% | yes |
| U.S. | shared grocery list app | 1,000 | 60 | $2.71 | −17.4% | yes |
| U.S. | grocery budget app | 390 | 0 | $6.41 | +50.6% | yes |

- **Size of the UK opportunity.** The UK keyword universe is **350 keyword groups, totalling about 45,430 searches a month** (DataForSEO Labs and Google Ads, Nov 2026). The groups were built from 1,005 on-topic keywords. The U.S. universe has 412 groups and about 331,000 searches a month.
- **Concentration.** UK demand is small and spread out. One head term, "shopping list", accounts for 18% of it, and 80% of the volume is informational.

### 4.2 Trend direction

The two trend sources disagree, so the direction is uncertain.

| Source (type) | UK | U.S. |
|---|---|---|
| Google Ads YoY, monthly modelled volume, Nov 2026 | Core list terms are flat to down: shopping list −5.8%, weekly shopping list −27.5%, shopping list app −4.7%. Over 3 years, shopping list is −41% | Mixed: grocery list +6.0%, grocery budget +12.6%, grocery budget app +50.6%, grocery list app −30.7% |
| Google Trends, 5-year weekly relative index, five terms per market, retrieved 10 Dec 2026 | "Shopping list app": last 52 weeks average 54.7 against 33.6 the year before (+63%). The peak week was 7 Dec 2025. The UK series is sparse: only 188 of 262 weeks have data, and the other four UK terms too few for a year-on-year figure | All five terms rose 50–63% year on year: shopping list app +63%, grocery list app +52%, meal planner app +57%, pantry app +54%, grocery budget +50%. The grocery budget peak week was 1 Feb 2026 |

**Reading.**

- Google Trends shows the same rise for every U.S. term. That points to a common sampling or normalisation effect rather than five independent increases.
- Google Ads volumes are bucketed estimates.
- Both sources agree on **growth for U.S. "grocery budget"**.
- For the UK, treat absolute demand for generic list terms as **stable to slightly declining**, with interest peaking each December and January.

### 4.3 AI search: AI Overviews and assistant demand

- **AI Overviews dominate.**
  - In the UK, 208 of 350 keyword groups (59%) show a Google AI Overview. The AI-Overview keyword finder returned 418 UK keywords.
  - In the U.S., 400 of 412 groups (97%) show one, and the finder returned 1,874 U.S. keywords.
  - Source: DataForSEO SERP data, Nov–Dec 2026.
- **Who the AI Overviews name.** Live mobile results were checked on 10 Dec 2026, one snapshot per query.
  - UK "shopping list app" names AnyList, **Out of Milk** (not sold in the UK), Listonic, Shopping UK and iPhone Reminders.
  - UK "shared shopping list app" names AnyList, Bring!, OurGroceries, Out of Milk and Reminders.
  - **OurPantry was absent from all 6 results pages checked** (3 UK, 3 U.S.). Recommending an app that cannot be installed in the UK is a gap a clear UK comparison page could fill.
- **AI assistant search volume.** Source: DataForSEO AI Keyword Data, Nov 2026, modelled.
  - UK: shopping list 1,780; grocery list 920; food budget 676; shopping list app 170; best shopping list app 117; shared list app 45.
  - U.S.: grocery list 4,892; shopping list 1,898; food budget 1,736; grocery budget 489.

### 4.4 App Store demand: Astro (relative indices)

Source: Astro, store `gb`/`us`, iPhone, 10 Dec 2026. Popularity and difficulty are relative. "Fit" is intent fit from live top-5 results checked the same day: 1.0 means the results match OurPantry's job; 0.5 means a partial match.

| UK keyword | Popularity / difficulty | Fit | | U.S. keyword | Popularity / difficulty | Fit |
|---|---|---|---|---|---|---|
| shopping list | 56 / 42 | 1.0 | | grocery budget | 40 / 17 | 1.0 |
| grocery budget | 31 / 11 | 1.0 | | grocery tracker | 26 / 13 | 1.0 |
| shopping budget | 24 / 7 | 1.0 | | shared list | 26 / 21 | 1.0 |
| food shopping list | 28 / 23 | 1.0 | | grocery budget tracker | 20 / 5 | 1.0 |
| shared shopping list | 26 / 23 | 1.0 | | shopping list | 48 / 61 | 1.0 |
| grocery list | 34 / 43 | 1.0 | | grocery list | 53 / 67 | 1.0 |
| shared list | 22 / 23 | 1.0 | | shared grocery list | 29 / 46 | 1.0 |
| shared list app | 22 / 36 | 1.0 | | food budget | 29 / 13 | 0.5 |
| food budget | 30 / 9 | 0.5 | | family organizer | 31 / 23 | 0.5 |
| family organiser | 31 / 38 | 0.5 | | grocery shopping list | 27 / 60 | 1.0 |

The following were excluded:

- **Claim risk:** pantry tracker, pantry inventory, food inventory. OurPantry does not track exact stock or expiry.
- **Intent mismatch:**
  - "restock" returns games and stock alerts.
  - "couples app" returns relationship apps.
  - "planner" and "food planner" return meal planners.
  - "spending tracker" returns finance apps.
- **Competitor trademarks.**
- **Own brand:** indexed through the title, but it shares its name with two other apps.

---

## 5. Competitors

Sources: iTunes Lookup and listing pages for gb and us; App Store customer-review RSS, up to 500 latest reviews per storefront; AppGoblin; company pages. All retrieved 10 Dec 2026. Ratings are measured. Download and revenue figures are third-party models or company claims, **low confidence**, and they often disagree.

| App (ID) | Positioning (paraphrased) | UK price | UK rating (count) | U.S. rating (count) | Main 2026 complaints (reviews) | Downloads / revenue estimates |
|---|---|---|---|---|---|---|
| AnyList (522167641) | Grocery list plus recipes and meal planning for families and couples; real-time sharing | £9.99/yr Complete; **£14.99/yr Household** | 4.82 (3,485) | 4.86 (82,024) | Alexa, Siri and watch integrations broken; watch and recipe import behind the paywall; redesign backlash | AppGoblin: 4.9M installs, 261K MAU, under $10K/month iOS revenue. Other models say about $50K (Adapty, Oct 2026) to $89.5K/month (ScreensDesign, undated) |
| OurGroceries (325851015) | Simple free family list syncing across phone, watch and web | Free with ads; ad removal £0.99–£5.99, lifetime £9.99 | 4.79 (2,774) | 4.82 (86,716) | March 2026 redesign backlash; advertising "ideas" added to lists (Nov 2026); phantom items | AppGoblin: 6.1M installs, 365K MAU, $10K+/month. About 5K downloads and about $5K revenue in Oct 2026 (third-party) |
| Bring! (580669177) | Visual, icon-based shared list with recipes; free on all devices | £1.79/mo, **£8.99/yr** | 4.75 (6,644) | 4.80 (9,909) | Watch app removed; Siri adds failing (Nov 2026); forced account or login failures | AppGoblin: 18.3M installs, 1.2M MAU, $10K+/month iOS revenue. Company: over 4.2M MAU in DACH and over 21M consumers worldwide with Profital (Feb 2026, advertorial) |
| Listonic (331302745) | Shared list for families, couples and housemates; fast entry | £0.99–£1.99/mo, **£11.99/yr**, lifetime £8.99–£19.99 | 4.72 (1,976) | 4.70 (10,272) | Crashes after 2025 updates; sponsored items inserted in lists; partner sync failures | AppGoblin: 6M installs, 383K MAU, $10K+/month. Company claims range from over 10M to over 20M users |
| Out of Milk (564974992) | List plus pantry list; owned by inMarket; **U.S./Canada only** | Not sold in the UK | not sold | 4.46 (10,519) | Sync failing, August to December 2026, more often after v5.10; items vanish | AppGoblin: 562K installs, 37K MAU, under $10K/month |
| Todoist (572688855) | General task manager, sometimes used for shopping | £6.99/mo, £59.99/yr | 4.75 (20,506) | 4.80 (131,457) | Price and paywall; crashes (Sep 2026) | Company: 30M+ downloads, 1M+ Pro users, about 20% YoY MRR growth (2026) |
| Apple Reminders (1108187841) | Built in; Groceries list type with automatic sections; iCloud sharing | Free | 4.79 (104,546) | 4.83 (1,085,765) | Notifications don't fire; duplicating or vanishing reminders (iOS 26) | None. Preinstalled; no credible estimate |
| Pantry Check (966702368) | Barcode inventory with expiry and usage-driven lists | £1.99–£29.99 item tiers | 4.64 (42) | 4.51 (1,582) | 200-item cap; no two-person sharing; scanner bugs | AppGoblin: 85K installs, 5.4K MAU; under $1K revenue and under 1K downloads (Sep 2026) |
| KitchenPal (1084982489) | Pantry manager, list and meal planner that learns | £3.99/mo, £14.99/yr, lifetime £24.99 | 4.48 (102) | 4.54 (786) | Paywall limits; crashes; data-entry effort | AppGoblin: 83K iOS installs, 5.6K MAU, under $10K/month |
| NoWaste (926211004) | Fridge, freezer and pantry inventory with expiry reminders | £9.99–£14.99/yr; lifetime £29.99–£44.99 | 4.14 (366) | 4.17 (762) | Data loss after updates; crashes; barcode misses | AppGoblin: 126K installs, 8K MAU; under $1K revenue (Sep 2026) |
| Paprika 4 (1303222868) | Recipe manager with lists and meal plans; free tier up to 50 recipes | Premium £14.99/yr (offer £9.99) | 4.83 (2,840) | 4.88 (54,849) | Version 3 owners forced onto a subscription (8 Nov 2026); redesign; lost data | AppGoblin: 3.8M installs, 240K MAU |
| Samsung Food (1133637674) | Meal planner, formerly Whisk, with shopping lists; Food+ tier | £6.99/mo, £59.99/yr | 4.76 (1,818) | 4.78 (6,506) | Rebrand backlash; bugs; ads; no iOS update since 11 May 2026 | Company: over 6M users (Jul 2024). AppGoblin: 524K iOS installs |
| Mealime (1079999103) | Meal plans with automatic lists, **discontinued 21 Oct 2026** | n/a | removed | removed | n/a | Company: over 7M users (last listing). AppGoblin: 3.3M installs |
| OurPantry, unrelated (1562563345) | Individual developer's home-inventory tracker | Free | 1.0 (1) | 4.4 (15) | n/a | AppGoblin: about 800 installs, 41 MAU |
| OurPantry: Pantry & Shopping, unrelated (6796757187) | Food & Drink app released 10 Aug 2026 | Free | 0 ratings | 0 ratings | n/a | None found |

Other relevant apps:

- **Established UK and family apps.**
  - **Shopping UK** (771220733): 4.75 from 13,079 UK ratings. It is UK-supermarket-aware, has moved sharing behind Premium, and AppGoblin estimates under $10K/month.
  - **Cozi** (407108860): 4.74 from 22,328 UK ratings.
  - **mise** (6777471316): a budget meal planner released in June 2026, already at 2,281 UK ratings.
- **Closest small rivals.** Each has 0–8 ratings and no public estimate.
  - **Pair** (6762221910): one list for two that learns regulars.
  - **Sidecart** (6806670130): partner code; usual items surface first.
  - **ListDuo** (6504158461, released Nov 2024): partner list, suggestions based on how often items are bought, and a running price total.
  - **Our Fridge** (6758370961): couples, meal planning.

**Where OurPantry can differ.**

- OurGroceries already remembers items and shares free, so "remembers items" alone is weak.
- The open positions are:
  - A **pre-shop review of regulars** for exactly two people.
  - **Reliability**: sync failures are among the main complaints in 1–3-star reviews of Shopping UK, Out of Milk, List Ease and Listonic, and crashes are the most common complaint across the shared-list apps reviewed.
  - **No ads in the list**: OurGroceries and Listonic now insert promoted items.
  - **Receipt-total spending in GBP.**
- Any such claim must be true and tested before it goes in copy.

### 5.1 Recent low ratings

Added later on 10 December 2026. This section reads only **written reviews from the last six months** (10 June to 10 December 2026) and compares them with the six months before. Every 1–3★ review was read and coded rather than keyword-matched, so these counts are more precise than the complaint column above, which covers all of 2026.

**How it was done**

- **Source:** Apple's public customer-review feeds, which return up to the latest 500 written reviews per app and storefront. 16 competitor apps were read in 30 `gb` and `us` feeds: the 11 live competitors in the table above, plus Shopping UK, Cozi, Apple Reminders, List Ease (507605066, U.S. only) and Shopping List - Grocery & Todo (1099665034).
- **Coverage:** complete for 29 of the 30 feeds. Apple Reminders' U.S. feed reaches back only to 19 October 2026, because its latest 500 reviews start there.
- **Volume:** 602 recent 1–3★ reviews: 444 rated 1–2★ (85 UK, 359 U.S.) and 158 rated 3★ (31 UK, 127 U.S.).
- **Coding:** AI subagents read each review and coded it against a 22-theme codebook. Each review got one main theme plus every theme that applies, whether a partner or family member is mentioned, where the reviewer says they are going, what they ask for, and a paraphrase of at most 20 words. A script validated every record. The lead analyst re-read a random 36 against the review text and agreed with 35.
- **Limits:** written reviews lean negative and cluster after events, and a feed is a sample rather than the rating distribution; the all-time ratings are in the table above. Apps with fewer than 20 recent reviews are marked *small*. Numbers in brackets count the reviews that carry a theme, and a review can carry several.
- **Evidence:** the companion evidence file holds the codes, paraphrases and review IDs, but no review text or reviewer names.

**UK storefront: written reviews, 10 June to 10 December 2026**

| App (ID) | Reviews | 1–2★ | 1–2★ share | Previous six months | What the 1–2★ reviews are about |
|---|---:|---:|---:|---:|---|
| Shopping UK (771220733) | 33 | 25 | 76% | 88% of 48 | Paywall or price (14), including 9 about upgrade prompts, 7 of which cover the list or shopping screen; redesign or update changes (8); bugs, crashes or not opening (7); items or tags lost (5); sharing moved to Premium (3) |
| Paprika 4 (1303222868) | 30 | 16 | 53% | 33% of 9 (*small*) | Price or subscription (11), including paid owners moved to a subscription (6); redesign or update (5); 15 of the 16 arrived in November |
| Cozi (407108860), *small* | 13 | 5 | 38% | 30% of 10 | Privacy (2): suspected data selling and unwanted email after sign-up; vanishing appointments; calendar navigation; an entry feature that lost typed details |
| Apple Reminders (1108187841) | 215 | 29 | 13% | 19% of 114 | Notifications not firing (8), crashes and bugs (8), Siri and other integrations (4) |
| Todoist (572688855), *small* | 18 | 3 | 17% | 32% of 22 | All tasks lost; crashes after an update; more effort than a sticky note |
| AnyList (522167641), *small* | 12 | 2 | 17% | 0% of 26 | Getting back into the app; sharing set-up |
| Bring! (580669177), *small* | 14 | 2 | 14% | 0% of 5 | A voice-assistant link that stopped working; requests for reviews |
| Listonic (331302745), *small* | 12 | 1 | 8% | 13% of 8 | Full-screen ads, an ad placed near the input field, and forced restarts |
| OurGroceries (325851015), *small* | 7 | 0 | 0% | 0% of 15 | None |

KitchenPal and NoWaste had one UK low rating each. Samsung Food (13 reviews), Pantry Check (2) and Shopping List - Grocery & Todo (1) had none.

**What happened, by date**

1. **Shopping UK, April to December 2026.** Its trouble began before this window.
   - In April 2026, mostly on version 5.0, it received 38 written reviews, and 42 of the 48 reviews in the previous six months were 1–2★. A keyword check of those 42, not coded, finds payment words in 19 and words about sharing, partners or family in 15.
   - Version 6.0 followed, first reviewed on 14 June. The coded reviews describe items vanishing or reappearing, a changed layout, sharing moved to Premium and upgrade prompts covering the list.
   - Low ratings fell from 15 in June and July to 4 in October and November. Version 6.5.0 was released on 10 December 2026; its effect is not yet known.
2. **Paprika 4, from 8 November 2026.** 15 UK and 135 U.S. 1–2★ reviews arrived in November alone. Across both stores, 94 of its 177 low ratings say paid owners were moved to a subscription. 21 of its 1–3★ reviews say they went back to, or stayed on, Paprika 3.
3. **Apple Reminders, no single event.** Complaints about notifications not firing, and about bugs, run through the whole window rather than following one update.

**Themes in shopping-list, family and pantry apps, both storefronts**

These are the 121 1–2★ reviews (37 UK, 84 U.S.) of the list apps, Cozi and the pantry apps.

| Theme | UK | U.S. | Both | Typical complaint (paraphrased) |
|---|---:|---:|---:|---|
| Crashes, freezes or slowness | 10 | 15 | **25** | Will not open after an update; freezes after each entry; light touches change or delete items while shopping |
| Paywall, price or upgrade prompts | 14 | 9 | **23** | An upgrade prompt covers the list in the shop; features that were free now cost money |
| Sync between devices or partners fails | 2 | 18 | **20** | A partner's additions never arrive, and the couple buys duplicates |
| Redesign or update removed or moved things | 9 | 9 | **18** | A removed widget or sort order; settings changed without notice |
| Lost data | 7 | 9 | **16** | Items vanish after an update; half a list disappeared during a shop |
| Too complex | 4 | 10 | **14** | Hard to find one's way around; too fiddly for the family to adopt |
| Integrations (voice, watch, widgets, grocery services) broken or missing | 1 | 10 | **11** | Alexa, Siri or watch support stopped working |
| Sign-in or account | 1 | 10 | **11** | Locked out after reinstalling; password-reset emails never arrive |
| Support unreachable or unhelpful | 3 | 7 | **10** | No way to contact the developer |
| Item entry effort | 2 | 7 | **9** | Barcode scanning fails; typed entries change or vanish |
| Ads or sponsored items in the list | 1 | 4 | **5** | Animated ads; promoted "ideas", including alcohol, added to a list |

Cozi's complaints about calendar features (10) are left out as outside OurPantry's scope.

- **Partners and families.** 20 of the 121 mention a partner or family member, and 10 of those 20 are about sync. When a shared list fails, the household notices together.
- **Where people say they are going.** 17 of the 178 1–3★ reviews of these apps name a destination. Nine name a free or built-in option: pen and paper (2), a calendar app (3), Apple Reminders, Apple Notes, a notepad or an AI chatbot. Seven say only "another" app of some kind, and one names a specific rival app. **A dissatisfied household's alternative is "free and good enough", not another brand.**
- **Adjacent apps.** Paprika 4's 177 low ratings are dominated by the subscription change (94) and the redesign or update (52). Apple Reminders' 108 are about notifications not firing (31), crashes and bugs (31), and Siri or other integrations (16).
- **Small but specific requests** in the 1–3★ reviews of these apps:
  - Alexa support (4);
  - search within a list or saved items (3);
  - undo, or protection from accidental deletion (3);
  - a one-off price instead of a subscription (2);
  - the previous version back (2);
  - working offline in the shop (2);
  - item prices kept with items (2).

### 5.2 Product opportunities for V2

These are **hypotheses for the V2 redesign and its validation**, not approved features. `CLAUDE.md` approves no feature, price, paywall or rename on the strength of research alone. Several rows support hypotheses that already exist in `docs/POST_MVP_PRODUCT_AND_MONETISATION.md`. Counts are from [§5.1](#51-recent-low-ratings): 1–2★ reviews of shopping-list, family and pantry apps unless stated.

| # | Opportunity | Evidence | V2 hypothesis to test | Check before any claim |
|---|---|---|---|---|
| 1 | **Make partner sync dependable, and show it** | Sync failures: 20 of 121, and 10 of the 20 that mention a partner or family. At Out of Milk it is 10 of 15, across several versions. | Test two-device sync on every build. Show when the list last synced; V1 already shows who added each item. Warn plainly when a change has not reached the partner. | Measure sync failures and delay in beta against the `CLAUDE.md` target of under 1 second. |
| 2 | **Never lose a list** | Lost data: 16 of 121. Items vanished after redesigns, and half a list disappeared during a shop. A 3★ review adds a delete button that erased crossed-off items without asking. | Undo for ticks and deletes; confirmation for bulk clears; a short "recently deleted" recovery; a test of every V1-to-V2 data migration. | Test reinstalling and signing in on a new phone. Account-backed lists are an advantage only once tested. |
| 3 | **Ship V2 as a migration, not a surprise** | Redesigns and updates: 18 of 121, and 82 of all 444 low ratings. Most are about what an update broke or removed, such as items, sync, features or settings; a few object to a new layout. | Keep every V1 capability or announce a removal in advance; carry settings over; use the App Store's phased release; show one "what changed" screen; give current testers V2 first. | Compare V1 and V2 task times in the prototype validation. |
| 4 | **Keep the shared list out of the paywall** | Paywalls and prompts: 23 of 121. At Shopping UK, 9 of 25 complain about upgrade prompts, 7 of them covering the list or shopping screen, and 3 say sharing became paid. Cozi reviewers say most features sit behind its paid tier. | This is already the packaging hypothesis: a free shared household and list, no trial at sign-up, and the manual list kept if a trial ends (§8.2 and §8.4 of the monetisation strategy). Add: no full-screen prompt during a shop. | Pricing is a hypothesis; the owner decides before any "free" claim. |
| 5 | **Never change what people paid for** | Paprika 4: 94 of its 177 low ratings say paid owners were moved to a subscription. One Listonic review reports the same. | Decide the model before launch, and honour any founding price for as long as the subscription runs. Keep the existing rule of no lifetime plan until costs are known (§8.6). | Write the commitment down before charging anyone. |
| 6 | **No ads or sponsored items in the list** | OurGroceries: larger animated ads, an ad that opened a loud, threatening message in a shop, and promoted "ideas", including alcohol, added to a list. Listonic: full-screen ads and an ad placed near the input field. | Keep the existing rule against advertising inside the core experience (§8.6). | True today: the app has no advertising SDK. |
| 7 | **Fast and calm in the shop** | Crashes, freezes and slowness: 25 of 121, the largest theme. Light touches changed or deleted items while shopping, and one app would not open in a shop without signal. A 3★ review adds a check-off delay that causes mis-taps. | Protect the under-100 ms check-off target, large touch targets, undo, and offline use, which V1 already supports for core list actions. | Test on a compact iPhone with no signal. |
| 8 | **Sign-in and support that never strand a household** | Sign-in: 11 of 121, from lockouts after reinstalling to reset emails that never arrive. Support: 10, four of them with no way to contact anyone. | Test password reset, reinstalling and signing in on a new phone; keep contact one tap away in the app; reply to App Store reviews. | OurPantry requires an account, so this risk is higher than for apps that do not. |
| 9 | **Reminders that fire** | Apple Reminders: notifications not firing in 31 of its 108 low ratings. | OurPantry's regulars promise depends on reminders. Track scheduled against delivered reminders in beta, including time zones and daylight saving. | Time zones and daylight saving are already U.S. launch prerequisites. |
| 10 | **Voice, watch and widgets: a gap to state, not a promise** | Integrations: 11 of 121, mostly U.S. Alexa, Siri, watch support, a lock-screen widget or a grocery-service link stopped working, was removed or was missing. | V1 has none of these. If any is added later, add only what can be kept working; each break became a 1★ review. | Do not imply support. |

**Do not add what nobody asked for.** Two Cozi reviews object to AI features added in updates; one says there is no way to opt out. The existing guardrail already says not to add recipes, meal planning or a chatbot without evidence (§10 of the monetisation strategy).

### 5.3 Marketing and comparison opportunities

**What the search data says.** Google Ads volumes were retrieved for 103 comparison terms per market (UK 2826, U.S. 2840) on 10 December 2026. They are modelled monthly averages for December 2025 to November 2026.

- **Brand names carry the demand.**
  - UK: cozi 2,400, anylist 880, samsung food 880, paprika app 480, mealime 390, listonic 170, bring app 110, ourgroceries 90.
  - U.S.: cozi 33,100, anylist 8,100, paprika app 4,400, mealime 3,600, ourgroceries 1,000, listonic 880, out of milk app 480.
- **Comparison terms are tiny.** Of the 78 UK terms that are not brand names, 35 returned no volume, and 38 of the other 43 show 10 searches a month or fewer. No "vs" term exceeds 10 a month in the UK or 30 in the U.S. "anylist alternative" is 10 a month in both markets.
- **Events create the only sizeable comparison demand, and it arrives within weeks.**
  - "mealime alternative" (U.S.) rose from 10 a month to 390 in September and 1,000 in October 2026, the month Mealime closed.
  - "paprika 4" (U.S.) rose from 50–210 a month to 3,600 in November 2026. "paprika 3 vs 4" reached 260 and "paprika 4 subscription" 140.
  - "cozi alternative" (U.S.) rose from about 20 a month to 90 in October and November.
- **Excluded.** "paprika alternative" (UK 1,600; U.S. 14,800) is about the spice: the U.S. results page has no apps. "shopping uk app" (UK 480) is ambiguous.

**What the results pages show.** These are U.S. desktop results, captured once on 10 December 2026.

- **"mealime alternative":** 8 of the top 10 organic results are other apps' own "alternatives" pages, published between 27 May and 16 November 2026, and Reddit ranks first. The AI Overview names five tools, including Mealime's own transition tool. **Switchers' searches go to whoever publishes a useful page in time.**
- **"best free grocery list app"** (U.S. 210 a month, UK 30): the AI Overview names AnyList first. It cites Reddit, the App Store, vendor sites (AnyList, Listonic, OurGroceries, Out of Milk), The Kitchn, YouTube (5 citations) and TikTok. Half of the organic top 10 are vendor sites or store listings; the rest are Reddit, The Kitchn (2023), two pages dated 2026 and Facebook.

**Opportunities.** All copy below is a proposal; nothing is approved.

1. **An honest comparison page on ourpantry.app after launch.** Build it from [§5.4](#54-comparison-table), date it, and list OurPantry's limits first: iPhone only, two members, account required, GBP. It serves people who are already choosing an app and gives AI answers a source to cite; it is not a traffic play.
2. **Lead with dependable basics, only as far as they are true and tested.** These candidate lines need owner approval:
   - "Core list actions work offline and sync when you reconnect." This is already approved V1 wording.
   - "No ads in your list." This is true today and must stay true.
   - "You both see the same list, with changes kept in sync." This is close to approved V1 wording; confirm it in beta.
   - Avoid absolutes such as "never loses data" or "always in sync".
3. **A switching guide ready for the next event.** Check competitor review feeds monthly; they are public and free. When a wave starts, such as a sharing paywall, a forced migration or a closure, publish a practical page within two weeks, for example "How to move your shared shopping list to a new app". Name another app only when the facts are verified and fair ([§5.5](#55-rules-for-comparative-claims)).
4. **App Store.** Competitor names cannot go in the name, subtitle or keyword field (App Review Guideline 2.3.7). Use custom product pages for distinct promises, such as couples, no ads in the list, or grocery spending. Reply quickly to every low review.
5. **Ask for ratings rarely, at the right moment.** Being asked for reviews was itself a 1★ complaint (Bring!, OurGroceries). Ask only after a completed shop; Apple shows the system prompt at most three times a year in any case.
6. **Tell partner stories.** 20 of the 121 low ratings mention a partner or family member, and the stories are concrete. In one, a couple bought duplicates when the list stopped syncing; in another, a partner refused an app after accidental deletions. Frame copy and screenshots around both people seeing the same list, using V1's existing "added by" avatars.

### 5.4 Comparison table

Taken from each app's UK App Store listing (description, in-app purchases and privacy label) on 10 December 2026. "Not stated" means the listing does not say; it does not mean the app lacks the feature. Recheck every cell before it is published.

| | **OurPantry V1** (not yet live) | AnyList (522167641) | OurGroceries (325851015) | Bring! (580669177) | Listonic (331302745) | Shopping UK (771220733) | Apple Reminders (1108187841) |
|---|---|---|---|---|---|---|---|
| UK price | Not set; packaging is a hypothesis | Free; Complete £9.99/yr, Household £14.99/yr | Free with ads; ad removal £0.99–£5.99, lifetime £9.99 | Free; £1.79/mo or £8.99/yr | Free; £0.99–£1.99/mo, £11.99/yr, lifetime £8.99–£19.99 | Free; purchases from £2.99/mo, yearly £6.99–£29.99, lifetime £29.99 | Free, built in |
| Shared list | Yes; two members per household | Yes | Yes, free | Yes, free | Yes, real time | Listed without a Premium mark, but 3 recent reviews say it now needs Premium | Yes, through iCloud |
| Ads | None | Not stated | Yes; removal sold | Store offers and ads | Not stated; 1 recent UK review reports full-screen ads | Not stated; 7 recent reviews say upgrade prompts cover the list or shopping screen | None (built-in Apple app) |
| Other devices | iPhone only | Mac, PC and Apple Watch with Complete | Apple Watch, iPad, web, other phones | Tablet and web; mentions Apple Watch, which is not among its supported devices | Tablet, PC, watch | iPhone and iPad | Apple devices |
| Voice and widgets | No | Siri, Alexa, widgets | Siri (iPhone, Watch, HomePod) and other assistants | Voice entry, widgets | Voice entry | Not stated | Siri, widgets |
| Offline | Core list actions, synced on reconnect | Not stated | Not stated | Not stated | Yes | Not stated | Not stated |
| Remembering regular items | You choose items to track; completed shops suggest possible regulars for you to approve; a quick check before the next shop | Autocomplete as you type | Completion from past items | Personalised suggestions | Product catalogue | Self-improving suggestions, earlier trips, templates | Templates for reusable lists |
| Spending | Shop totals typed or read from a receipt and confirmed; monthly spending and an optional budget; GBP only | Item prices and running total (Complete) | Not stated | Not stated | Not stated | Shopping cost (Premium) | Not stated |
| Account | Required | Not stated | Free account for backup | Not stated | Not stated | Not stated | iCloud for sync |
| Privacy label | Check in App Store Connect before use | Data linked to you | Data used to track you; linked; not linked | Data linked to you | Data used to track you; linked | Data not linked to you | Data linked; not linked |
| Recent UK 1–2★ written reviews | Not live | 2 of 12 | 0 of 7 | 2 of 14 | 1 of 12 | 25 of 33 | 29 of 215 |

Where others are stronger, say so: Android, web, watch and voice support, recipes, and households larger than two.

### 5.5 Rules for comparative claims

Apply these before any page, post, ad or screenshot names or implies another app:

- **UK: CAP Code rules 3.33–3.44.** A comparison with an identifiable competitor must not mislead, must compare products that meet the same need, must compare material, relevant, verifiable and representative features, and must not denigrate a competitor or take unfair advantage of its trade mark. Keep dated evidence for every claim.
- **U.S.: FTC Act section 5.** Claims must be truthful and substantiated before publication. The FTC's 1979 policy statement on comparative advertising supports naming competitors when the comparison is truthful and not deceptive.
- **App Store: Guideline 2.3.7.** Do not put competitor names, trade marks or popular app names in the name, subtitle or keywords. The saved keyword fields already follow this.
- **Reviews.** Paraphrase review evidence. Never quote, screenshot or name a reviewer in marketing.
- **Fairness.** Show where other apps are stronger, date every table, and recheck prices and features before each use. Shopping UK released version 6.5.0 on the day of this research, for example.
- **Claim limits from `CLAUDE.md` still apply:** no automatic receipt line-item learning, exact stock or expiry tracking, automatic retailer baskets or guaranteed savings. Pricing, naming and paywall ideas remain hypotheses.

---

## 6. Viability

### 6.1 Market size

| Measure | Value | Source (date, type) |
|---|---|---|
| UK households | 29.0m | ONS *Families and households* 2025 (17 Apr 2026, official) |
| UK couple families | about 16.7m | ONS (married, civil partner and cohabiting); *derived* sum |
| UK smartphone users on iPhone | 55% | CMA/Accent survey (Jul 2025, n=2,851) |
| UK households where both partners use iPhone | about 5.0m–8.4m | *derived*: 16.7m × 30–50% (assumption; no data on couples' devices) |
| UK household food and non-alcoholic drink spend | £73.70 a week | ONS Family Spending FYE 2025 (11 Jun 2026) |
| UK online share of grocery | 12.2–13.0% | Worldpanel (Dec 2025 to Feb 2026, secondary). Most shopping stays in store, which suits a list for the trip |
| U.S. households (later market) | 137.1m (64.72m married couples) | CPS ASEC 2026 via FRED (17 Nov 2026) |

There is no credible total for the grocery-list category. Appfigures and Sensor Tower are behind logins, and the "$4.8bn grocery list app market" reports count retailers such as Instacart and Tesco, so they are not used. Rating counts suggest a small UK niche: AnyList's UK ratings are about 4% of its U.S. ratings, although UK households are about 21% of U.S. households.

### 6.2 Willingness to pay

- **Observed UK prices** (App Store, 10 Dec 2026):
  - AnyList Household £14.99/yr.
  - Listonic £11.99/yr.
  - Bring! £8.99/yr.
  - KitchenPal £14.99/yr.
  - Paprika Premium £14.99/yr.
  - OurGroceries: ad removal only, £9.99 lifetime; all features and sharing are free.
- **Free substitutes:**
  - Apple Reminders' Groceries list: iOS 17 and later, with iCloud sharing. Apple's iOS 27 user guide adds Apple Intelligence features, including suggested grocery lists built from text in other apps, such as a recipe.
  - Google Keep, Alexa and WhatsApp.
  - Tesco "My Usuals" and Sainsbury's Favourites. **This is the closest free overlap with "remember regulars".**
- **Direct evidence of willingness to pay is thin and mixed.** A Hacker News thread from 2023 calls AnyList's family plan worth it; Mumsnet replies favour free tools; no subscriber counts are published.
- **Pricing hypothesis:** £14.99 a year would equal the most expensive list-first household plan in the UK. £8.99–£11.99 matches Bring! and Listonic.

### 6.3 Conversion and retention benchmarks

Source: RevenueCat *State of Subscription Apps 2026* (115k+ apps, 2025 data, March 2026).

| Metric | Value |
|---|---|
| Download → paid by day 35 (median) | Western Europe 2.0%; Shopping category 1.3%; freemium top quartile above 4.5% |
| Download → trial (D30, Western Europe) | 5.0% |
| Trial → paid (Western Europe) | 29.7% |
| Year-1 retention, annual plans | median 28% (2024 cohort); low-priced apps 36% |
| Year-1 revenue per payer | $23 global; $25–26.6 Western Europe; $10.69 low-priced apps |
| New-app outcomes | median about **$72 MRR** one year after launch; top quartile above $429; **17.3%** reach $1k MRR within two years; 4.6% reach $10k |

### 6.4 Acquisition cost proxies

- **Apple Ads, UK.** AppTweak (2025 data, published Aug 2026, medians): CPT $1.35, CPI $2.60. Adapty (Jun 2026): CPT $1.31, CPA $2.02. SplitMetrics gives a UK average CPT of $3.65, but only from a search excerpt, so it is low confidence.
- **Apple Ads, U.S. Shopping category.** CPT $0.82, CPI $1.33 (AppTweak). Retailer brand terms dominate this category, so generic list terms may cost more.
- **Google CPC** (Google Ads, Nov 2026):
  - UK: shopping list app $0.90, shared shopping list app $1.88, best shopping list app $1.38.
  - U.S.: grocery list app $2.51, grocery budget app $6.41.
- **Cost per paying household** (*derived*: CPI ÷ download-to-paid conversion):

  | Case | Calculation | Cost per payer |
  |---|---|---|
  | Base | $2.60 ÷ 2.0% | **≈ $130** |
  | Conservative | ($3.65 UK CPT, SplitMetrics, low confidence ÷ 57% tap-to-install ≈ $6.40 per install) ÷ 1.3% | ≈ $490 |
  | Optimistic | $2.02 ÷ 4.5% | ≈ $45 |

  Year-1 revenue per payer is $10.69–$26.6. **Paid acquisition does not pay back**, so growth has to come from organic search, partner invites and content.

### 6.5 Three scenarios

All three are *derived* and **illustrative, not forecasts.**

- **Downloads are assumptions.** They count only the partner who installs first: one household plan covers both members, so the invited partner's install adds no revenue.
- **Conversion and revenue per payer** come from RevenueCat 2026.
- **Revenue is gross.** After 20% VAT and Apple's 15% Small Business Program commission, the developer keeps about 71% of a UK price (*derived*: £14.99 → £10.62).

| Scenario | First-install downloads, year 1 (assumption) | Download → paid | Revenue per payer, year 1 | Payers | Year-1 gross revenue |
|---|---:|---:|---:|---:|---:|
| **A. Conservative** (a typical new app) | 10,000 | 1.3% (Shopping median) | $10.69 (low-priced apps) | 130 | **≈ $1.4k** |
| **B. Base** (solid organic UK traction) | 25,000 | 2.0% (Western Europe median) | $23 (global) | 500 | **≈ $11.5k** |
| **C. Optimistic** (top-quartile conversion and strong discovery) | 50,000 | 4.5% (freemium top quartile) | $26.6 (Western Europe) | 2,250 | **≈ $60k** |

Cross-checks:

- **RevenueCat outcome distribution.**
  - A typical new app earns about $72 MRR (about $0.9k a year) after one year, which is close to scenario A.
  - Scenario B sits near the $1k-MRR line, which only 17.3% of new apps reach within two years.
  - Scenario C sits between the $1k-MRR line (17.3% of apps) and the $10k-MRR line (4.6%).
- **Download anchors, third-party and low confidence.**
  - Shopping UK, the leading UK-specific list app, has about 657K lifetime iOS installs (AppGoblin).
  - OurGroceries had about 5K downloads in October 2026.
  - 25k–50k first-year installs would therefore be a strong result for a new UK-only entrant.

**Realistic range:**

- **Most likely:** low thousands of dollars of gross revenue in year 1.
- **Strong organic outcome:** around $10k.
- **About $60k:** only in a top-quartile outcome.

### 6.6 Risks

1. **Free substitutes are good enough:** Reminders, OurGroceries, WhatsApp, Alexa and supermarket "usuals". They cap willingness to pay.
2. **Crowded positioning.** At least ten 2026 entrants pitch a shared list for couples or households; Pair's pitch is almost identical to OurPantry's.
3. **Low conversion with no paid channel.** See [§6.4](#64-acquisition-cost-proxies).
4. **Name collision.** Two unrelated OurPantry apps exist, and AI assistants describe them when asked about OurPantry.
5. **Product limits shrink the market.**
   - iPhone only, two members only, an account is required, and spending is in GBP only.
   - Mixed iPhone and Android couples are excluded. Forum requests show such couples exist, but no data says how many there are.
6. **No discovery yet.**
   - The app is not live, the site ranks for nothing and has 21 referring domains.
   - AI Overviews answer list queries directly, so fewer people click through.
7. **Reliability problems are the category's most common complaints** (crashes first, sync failures third, in keyword-coded reviews of seven shared-list apps). One sync failure in a two-person app breaks trust.
8. **Platform encroachment.** Apple is adding grocery intelligence to Reminders (iOS 27).
9. **Data volatility.** Astro moved sharply from September to December, and Google Ads and Google Trends disagree on direction.

### 6.7 What would make it work

1. **Prove the differentiator.** A weekly pre-shop review of regulars must measurably cut forgotten items. Measure it with week-4 household retention, regulars accepted per shop and review mentions, then show it in the listing.
2. **Make the partner invite the growth loop.** Track the share of new households where the second partner joins within 7 days; a household without a partner gets little value.
3. **Use UK cost of living as the hook, within claim limits.**
   - Lead with receipt-**total** confirmation and monthly spending in GBP.
   - Do not claim line-item learning, exact stock or expiry tracking, automatic retailer baskets or guaranteed savings.
4. **Win UK ASO for "shopping list" plus the budget combinations,** and ask for ratings after a successful shop.
5. **Keep costs near zero** and stay organic: ASO, content, communities and roundups ([§9](#9-channels-ranked-by-fit-and-cost)).
6. **Test pricing (hypotheses).**
   - A household plan at £8.99–£14.99 a year against a free core with paid spending features.
   - A lifetime option, which many UK list apps offer.

---

## 7. App Store keywords

### 7.1 Rules applied

- Title and subtitle are at most 30 characters each. The keyword field is at most 100 bytes, comma-separated, with no spaces.
- **No word is repeated** across the title, subtitle and keyword field, and plurals count as duplicates.
- The **category name** (Shopping) and the word "app" are not repeated: Apple's product-page guidance advises against it, and an Apple Tech Talk says the app name and category are already indexed. US-C is the one deliberate exception.
- **No competitor trademarks.**
- `CLAUDE.md` claim limits are respected:
  - "pantry", "inventory", "restock", "planner" and "tracker" are not used to imply stock, expiry or meal-planning features.
  - "scanner" is allowed only because V1 does scan receipts. The description must say it confirms a **total**.

**Scoring heuristic** (relative):

- For each Astro keyword that the title, subtitle and keyword field (plus the category name, where noted) fully cover, add up popularity × intent fit × (100 − difficulty)/100.
- It treats all fields equally, because Apple does not publish field weights, and it does not forecast rank or downloads.
- Details are in the evidence JSON under `app_store.variants_scored`.

### 7.2 English (U.K.)

| Variant | Title | Subtitle | Keyword field | Bytes | Score | Notes |
|---|---|---|---|---:|---:|---|
| **GB-A control** (saved 27 Sep) | OurPantry: Shopping List (24) | Shared groceries, remembered (28) | `family,budget,restock,household,reminders,receipt,spending,checklist,couples,weekly,food` | 88 | 294.4 | "restock" (26/19) and "couples app" (25/49) return mostly games, stock alerts and relationship apps (intent fit 0); the one relevant combination tracked, "shopping list for couples", is at the floor (5/19) |
| **GB-B: recommended for launch** (keyword field only) | unchanged | unchanged | `budget,food,family,organiser,reminders,receipt,spending,checklist,weekly,household,scanner,uk` | 93 | **313.1** | Drops restock and couples. Adds **family organiser** (31/38), **receipt scanner** (38/39) and **shopping list uk** (5/39, at the floor). Keeps the grocery budget (31/11), shopping budget (24/7) and food budget (30/9) combinations |
| GB-B-alt (rejected) | unchanged | unchanged | `budget,food,family,organiser,pantry,planner,tracker,receipt,spending,reminders,checklist,weekly,shop` | 100 | 339.3 | Highest score, but it indexes **pantry tracker** and **planner**, against the September intent finding and the claim limits |
| **GB-C: later sequential test** (subtitle) | unchanged | Shared groceries & food budget (30) | `family,organiser,reminders,receipt,spending,checklist,weekly,household,scanner,uk,two,shop` | 90 | 313.8 | About the same score as GB-B. It is worth testing only if the **budget message** wins in screenshots or a custom product page, because Apple is widely believed to weight the subtitle above the keyword field |

**Why GB-B.**

- The title already owns the strongest UK phrase: "shopping list", 56/42 in Astro and 8,100 Google searches a month.
- The approved subtitle plus "budget" and "food" covers every high-fit budget combination.
- The change removes two terms whose search results don't match OurPantry and adds three cheap, relevant ones.
- The title and subtitle stay exactly as approved.

### 7.3 English (U.S.), for the later U.S. launch

| Variant | Title | Subtitle | Keyword field | Bytes | Score | Notes |
|---|---|---|---|---:|---:|---|
| **US-A control** (saved 27 Sep) | OurPantry: Grocery List (23) | Shared groceries, remembered (28) | `family,household,reminders,receipt,spending,budget,checklist,couples,weekly,food` | 80 | 199.3 (286.2 with the category indexed) | "Groceries" repeats the title's "Grocery" (a plural duplicate); "couples" indexes relationship apps |
| **US-B: recommended at U.S. launch** (keyword field only) | unchanged | unchanged | `budget,tracker,food,checklist,reminders,family,weekly,organizer,receipt,spending,household,two` | 94 | **347.1** with the category indexed (264.7 without) | Adds **grocery tracker** (26/13), **grocery budget tracker** (20/5) and **family organizer** (31/23); drops couples. "Shopping list" (48/61) relies on Apple indexing the Shopping category, as documented. "tracker" also indexes "spending tracker" (finance apps): a tolerable side effect |
| **US-C: later sequential test** (subtitle) | unchanged | Shared shopping, remembered (27) | same as US-B | 94 | 347.1 either way | Removes the duplicate and puts "shopping" in the subtitle, which removes the reliance on category indexing. That repeats the category name, which Apple's guidance advises against, so test it only if the listing does not rank for "shopping list" after launch |

The U.S. keyword field must not go live before the U.S. dependencies in `CLAUDE.md` are met: USD, U.S. dates and reminders, and authentic U.S. UI.

**Superseded for the U.S. (later on 10 Dec 2026).** The U.S. study re-scored these variants against 126 U.S. keywords and now recommends **US-E**, not US-B. See [2026-12-10-us-demand-viability-keywords.md §7.2](2026-12-10-us-demand-viability-keywords.md#72-variants).

### 7.4 Testing plan

Product Page Optimisation tests **visuals only**: icon, screenshots and preview video. It cannot A/B-test a title, subtitle or keyword field. The app has never been live, so no control traffic exists. The plan is therefore:

1. **At UK launch:** ship **GB-B** in the keyword field, keeping the approved title and subtitle. Owner approval is needed; nothing was changed.
2. **PPO, after launch:** test the first screenshot frame, "remember regulars" against "see spending", keeping the approved order otherwise. PPO needs enough impressions; a new app may need several weeks to reach a confident result.
3. **Custom product pages:** since WWDC25, a custom product page can be assigned keywords from the approved keyword field for organic search.
   - Create a **budget page** (budget, spending, receipt) and a **shared page** (family, household).
   - Compare their conversion with the default page.
4. **Sequential text tests:** change only one field per version, hold it for at least 4 weeks, and compare impressions and conversion in App Analytics. GB-C and US-C come only after step 2 or 3 points the same way.
5. **Re-run Astro:** 2–4 weeks after launch for real ranks, and again in **February 2027** to separate seasonality from trend. Use temporary Astro app 104.

---

## 8. Web keywords

### 8.1 UK clusters

Source: DataForSEO keyword universe, Labs keyword difficulty and search intent, Nov–Dec 2026. Volumes are modelled monthly figures.

| Cluster | Keyword groups | Monthly searches | Average KD | Tier | Priority | Phase | Suggested pillar page |
|---|---:|---:|---:|---|---:|---|---|
| Core shopping and grocery list searches | 121 | 18,200 | 11 | Quick win | 89 | 1 | How to write a shopping list that works every week |
| Christmas and seasonal food lists | 17 | 5,900 | 0 | Quick win | 89 | 3 (publish by early November) | Christmas dinner shopping list (UK): a shared checklist for the big shop |
| Weekly staples, essentials and restocking | 34 | 4,540 | 7 | Quick win | 80 | 1 | Weekly shopping list: the staples and essentials to keep on your regulars list |
| Grocery budget, spending and saving | 30 | 2,980 | 3 | Fill | 79 | 2 | Average weekly food shop for two in the UK, and how to track yours |
| Healthy and diet lists | 66 | 5,460 | 12 | Quick win | 77 | 3 | Healthy food shopping list (UK) |
| Templates and printables | 21 | 2,440 | 19 | Fill | 64 | 2 | Free printable shopping list template (UK, grouped by aisle) |
| Shopping and grocery list apps | 25 | 3,420 | 27 | Quick win | 61 | 2 (after launch) | Best shopping list apps in the UK: an honest comparison |
| Meal planning with a list | 21 | 1,260 | 19 | Fill | 59 | 3 | From meal plan to shopping list: a simple weekly routine for two |
| Shared lists for couples and families | 15 | 1,230 | 25 | Fill | 54 | 1 | How to share a shopping list with your partner |

The U.S. universe is larger: about 331,000 searches a month across 412 groups, led by "grocery list" (60,500). It follows the same clusters with "grocery" wording, and is in the CSV for the later launch.

### 8.2 Landing page and content plan

The website belongs to the separate `ourpantry-web` project; nothing was changed there.

- **Primary landing page:** the homepage.
  - It is already titled for "shared shopping list" (title "OurPantry — Shared Shopping List for Couples"; H1 about remembering regulars).
  - It should target **shared shopping list app** (320 searches a month, KD 42) and **shopping list app** (1,600, KD 42).
  - Once the app is live, add:
    - an App Store badge,
    - an Apple Smart App Banner,
    - the App Store URL in the `SoftwareApplication` schema and as `sameAs` in the `Organization` schema.
- **Phase 1 (Jan–Feb 2027): pages that match the product.**
  - Retitle the six guides from U.S. "grocery" wording to UK phrasing ("shopping list", "food shop", "weekly shop"). For example, `how-to-build-a-recurring-grocery-list` becomes "Weekly shopping list: the staples and essentials to keep on your regulars list".
  - Strengthen "How to share a shopping list with your partner". State the iPhone-only and two-member limits plainly.
- **Phase 2 (Mar–Apr 2027).**
  - "Best shopping list apps in the UK", with ownership disclosed and fair coverage of AnyList, OurGroceries, Bring!, Listonic and Reminders. Note that Out of Milk is not sold in the UK.
  - "Average weekly food shop for two in the UK, and how to track yours", using ONS and Defra figures with no savings promises.
  - A printable UK list.
- **Phase 3 (May–Oct 2027).** Seasonal (Christmas by early November), healthy lists and meal-planning bridges.

### 8.3 Top UK web keywords

Source: Google Ads, Nov 2026, except rows 4 and 10, which have no Google Ads seed data and use DataForSEO Labs volume and CPC. Volumes are modelled.

| # | Keyword | Monthly searches | KD | CPC | Intent | AI Overview | Why |
|---|---|---:|---:|---:|---|:-:|---|
| 1 | shopping list | 8,100 | 10 | $0.19 | informational | yes | Head term at low difficulty; AI search volume 1,780 |
| 2 | shopping list app | 1,600 | 42 | $0.90 | navigational | yes | Commercial-adjacent; homepage |
| 3 | food shopping list | 590 | 8 | $0.22 | informational | yes | UK wording, easy |
| 4 | how to save money food shopping | 480 | 2 | $2.25 (Labs) | informational | yes | Budget hook; tips only, no savings claims |
| 5 | weekly shopping list | 390 | 8 | $0.65 | informational | yes | The regulars promise in search form |
| 6 | shared shopping list app | 320 | 42 | $1.88 | navigational | yes | Highest intent fit |
| 7 | grocery budget | 320 | 4 | $1.67 | informational | **no** | No AI Overview, so a click-through is more likely |
| 8 | household essentials list | 260 | 0 | $0.32 | informational | yes | Staples pillar support |
| 9 | best shopping list app | 210 | 20 | $1.38 | commercial | yes | Comparison page |
| 10 | xmas dinner shopping list | 1,300 | 0 | $0.72 (Labs) | informational | yes | Seasonal; publish by early November |

### 8.4 Competitor keyword gap

Source: the ppc-keyword-gap skill, using DataForSEO Labs domain intersection and Google Ads metrics, 10 Dec 2026.

- ourpantry.app ranks for **0** organic or paid keywords in either market. Every competitor keyword is therefore a gap.
- The biddable gap is **83 UK** and **97 U.S.** keywords matched to OurPantry's offer.
- Modelled monthly organic traffic (DataForSEO Labs ETV):

  | Domain | UK | U.S. |
  |---|---:|---:|
  | listonic.com | 906 | 7,135 |
  | getbring.com | 384 | 2,177 |
  | anylist.com | 363 | 7,637 |
  | ourgroceries.com | 63 | 2,020 |
  | ourpantry.app | 0 | 0 |

- **Recommendation: no paid search** until launch-cohort conversion data exist ([§6.4](#64-acquisition-cost-proxies)). Use the gap list as a content and comparison checklist.

### 8.5 Backlink gap

Source: the competitor-backlink-gap skill, 10 Dec 2026.

- **ourpantry.app's profile:**
  - 21 referring domains and 26 backlinks; 16 of the referring domains are nofollow.
  - An incoming-link spam score of 48, mostly auto-generated stats sites. Ignore these; disavow only if a manual action appears.
  - No spike in lost links between September and December.
- **185 prospects** link to AnyList, OurGroceries, Bring! or Listonic but not to OurPantry. **30 are actionable for the UK**:

  | Action | Prospects |
  |---|---|
  | Submit a listing | 11 |
  | Pitch for inclusion in a roundup | 10 |
  | Relationship pitch | 9 |

- **Top UK-actionable targets:**
  - mefmobile.org: a roundup of apps for sharing lists.
  - thetechpanda.com (an apps roundup), simmerset.com (meal-planning apps with grocery lists) and everblog.com (a family grocery-planning guide).
  - **applevis.com**: an accessibility directory, which fits OurPantry's VoiceOver and Dynamic Type work.
  - techerator.com (an older grocery-apps article) and namawell.com (a food-waste article).
- **Patterns to copy:** launch coverage and data-led UK PR, for example the average weekly food shop for two.

### 8.6 AI-assistant visibility

Source: the ai-visibility-report skill, run live on 10 Dec 2026. It used six unbranded UK prompts and one branded prompt across ChatGPT (GPT-6.2 Astra), Gemini 3.1 Pro Preview, Claude Opus 5.5 and Perplexity Sonar Pro: 28 answers, none failed.

- **Unbranded: OurPantry in 0 of 24 answers.**
  - Share of competitor mentions: AnyList 33.3%, OurGroceries 28.2%, Bring! 28.2%, Listonic 10.3%.
  - Answers also named Apple Reminders and the 2026 entrants Pair, OneHaus and Home List.
  - Gemini ran prompts 1–5 without web search, so those answers come from model memory, which favours established apps.
- **Branded:** only ChatGPT matched "OurPantry" to ourpantry.app. Gemini, Claude and Perplexity described the other OurPantry apps.
- **Most-cited sources:**
  - apps.apple.com (10 citations), play.google.com (7), and onehaus.app (6), mostly its UK shared-shopping-list roundup (5). **The App Store page that assistants cite most does not yet exist for OurPantry.** The most-cited single App Store page was the unrelated OurPantry app's U.S. listing (ID 1562563345, 3 citations).
  - In the dataset view, UK Google AI-Overview mentions were AnyList 212, Listonic 111, OurGroceries 55, Bring! 31 and OurPantry 0.
- **Crawlers (robots.txt):**
  - Training crawlers are blocked: GPTBot, ClaudeBot, Google-Extended, CCBot, Applebot-Extended and others.
  - Search and assistant fetchers are allowed.
  - Blocking **Google-Extended** also keeps the site out of grounding in Gemini Apps and Vertex AI. It does not affect Google Search or AI Overviews. This is an **owner decision**; nothing was changed.
- **Actions, in order:**
  1. Get the listing live under "OurPantry: Shopping List".
  2. Add an "About OurPantry" line distinguishing it from the other apps, and link it with `sameAs`.
  3. Publish the honest UK comparison page.
  4. Earn listings in the roundups that assistants cite.

---

## 9. Channels ranked by fit and cost

| Rank | Channel | Fit | Cost | Notes |
|---:|---|---|---|---|
| 1 | **App Store search (ASO)** | High | Free | Needs the live listing. GB-B keywords; ask for ratings after a successful shop |
| 2 | **Partner invite** | High | Free | Built into the product. Each household brings a second install. Measure the join rate |
| 3 | **Communities** (Mumsnet, UK subreddits) | High | Time only | Join conversations genuinely, follow each forum's self-promotion rules, and disclose ownership. Read the MSE Grocery Challenge, but don't post about OurPantry there: the [MSE Forum rules](https://www.moneysavingexpert.com/site/forum-faqs) bar posts about an app you're involved in |
| 4 | **Content SEO** (Phase 1 pages, UK comparison) | Medium-high | Low, slow | Compounds over months and feeds AI citations |
| 5 | **Roundups and directories** (link gap) | Medium-high | Low | 30 UK-actionable prospects; AppleVis first |
| 6 | **AI-assistant visibility** | Medium | Low | Follows from 1, 4 and 5 plus entity fixes |
| 7 | **Data-led PR** (cost-of-living angle) | Medium | Moderate effort | ONS and Defra figures; no savings claims |
| 8 | **Apple Ads** | Medium | High | Cost per paying household of about $45–$490 against $11–$27 year-1 revenue; only a small exact-match test after conversion is known |
| 9 | **Google Ads** | Low | High | App and budget CPCs of $0.90–$6.41; skip |
| 10 | **Paid social and influencers** | Unknown | Unknown | Defer until retention is proven |

---

## 10. Method, costs, gaps and next experiments

### 10.1 Dates and tools

All work was done on 10 December 2026. Each tool's contribution:

- **DataForSEO** (V3 `api_request`; UK 2826 and U.S. 2840, English):
  - **ai-keyword-search-volume-analyzer:** AI search volume for 147 seeds per market.
  - **google-ai-overview-keyword-finder:** 418 UK and 1,874 U.S. keywords with an AI Overview.
  - **ppc-keyword-gap:** 0-keyword baseline for ourpantry.app; 83 UK and 97 U.S. gap keywords; 6 live results pages with their AI Overviews.
  - **competitor-backlink-gap:** 185 prospects, 30 UK-actionable.
  - **content-plan-builder:** 9 clusters and a three-phase roadmap. The PDF and XLSX are in the scratchpad.
  - **ai-visibility-report:** 28 live answers plus the dataset view. The PDF is `docs/research/2026-12-10-ai-visibility-report.pdf` (11 pages, score 0/100). It first failed because the skill's `build_report.py` drew a zero-length arc when the score was 0. After that was fixed, it rendered from the unchanged data JSON.
  - **seo-visibility-report:** run in reduced form (competitor traffic snapshot and technical health). No PDF, because with 0 ranked keywords the ranking modules would be empty.
  - **seo-portfolio-audit:** single client. Technical 100, visibility 0, backlink risk low, overall 67 (amber); 7 issues; no HTML dashboard.
  - **keyword-cannibalization-detector: skipped.** ourpantry.app has 0 ranked keywords, so no pages compete.
  - Google Ads and Labs seed metrics, Google Trends, and the account balance check.
- **Astro** (JSON-RPC at localhost:8089, stores `gb` and `us`, iPhone): created **temporary app 104, "OurPantry — Dec 2026 refresh"**, with **87 UK and 96 U.S. keywords** added. **App 100 was not modified, and nothing was deleted.** Placeholder ranks are ignored.
- **last30days:** four runs, 10 Nov to 10 Dec 2026; thin results, with Reddit blocked.
- **Web search and fetch, all-time:** 66 pain records and 77 viability records. No third-party Reddit archives were used.
- **Apple public endpoints:** iTunes Search, Lookup and customer-review RSS for 20 apps plus new entrants, in both storefronts.
- **Competitor low ratings, added later the same day** ([§5.1](#51-recent-low-ratings) to [§5.5](#55-rules-for-comparative-claims)):
  - the review feeds above, re-read for 10 June to 10 December 2026, plus new feeds for Cozi (407108860) and Shopping List - Grocery & Todo (1099665034);
  - Cozi's UK and U.S. listing pages;
  - 602 reviews coded by AI subagents against one codebook, checked by script and by a 36-review re-read;
  - DataForSEO Google Ads volumes for 103 comparison terms in each market, and three U.S. desktop results pages.
  - Astro was not used, and nothing was added to or removed from it.

### 10.2 DataForSEO cost

Total cost was **$3.375853** for 86 logged calls, under the $10 cap. The account balance fell from $42.229894 to $38.854041, which **reconciles exactly** with the cost log.

| Purpose | Calls | Cost (USD) |
|---|---:|---:|
| ai-visibility-report | 33 | 1.5166 |
| google-ai-overview-keyword-finder | 5 | 0.4726 |
| ppc-keyword-gap | 12 | 0.3420 |
| content-plan-builder | 5 | 0.3106 |
| competitor-backlink-gap | 11 | 0.3089 |
| Google Ads search volume, seeds | 2 | 0.1800 |
| seo-portfolio-audit | 3 | 0.0602 |
| Labs keyword overview, seeds | 2 | 0.0562 |
| ai-keyword-search-volume-analyzer | 2 | 0.0494 |
| Google Trends | 4 | 0.0440 |
| seo-visibility-report | 6 | 0.0355 |

**Later the same day: competitor low ratings.** 5 calls cost **$0.192**:

- two Google Ads volume calls ($0.09 each), one per market, for 103 comparison terms;
- three U.S. results pages ($0.004 each).

The balance fell from $37.154288 (after the U.S. study) to $36.962288, which **reconciles exactly**. The UK, U.S. and low-ratings work together cost **$5.267606** for 129 calls, under the $10 cap.

### 10.3 Gaps and corrections

- **No Reddit evidence.** Search and pages were blocked, and archives were not used. The forum voice is mostly Mumsnet.
- **Store intelligence is gated.** Sensor Tower and Appfigures are behind logins, and the third-party revenue models disagree by up to 9×.
- **No UK category data** for Apple Ads costs.
- **Gemini ran 5 of 7 prompts without web search.**
- **Astro is relative and seasonal,** and Google Ads and Google Trends disagree on direction.
- **Single snapshots.** Results pages and AI answers were captured once each.
- **Corrections made during this work.**
  - A first draft of the September-to-December Astro comparison copied December popularity into the September column, which made popularity look unchanged. It was rebuilt from the September snapshot files before this report was written.
  - An interim audit summary said 8 live Google results pages were checked. The cost log shows 6 (3 UK, 3 U.S.), and every count now says 6.
- **Limits of the low-ratings read** ([§5.1](#51-recent-low-ratings)):
  - Only written reviews are visible, and the feeds stop at 500 per storefront.
  - Apple Reminders' U.S. feed covers only 19 October to 10 December 2026.
  - UK samples are small for every app except Shopping UK, Paprika 4 and Apple Reminders.
  - The coding was done by AI subagents. A 36-review re-read agreed on 35, but a theme count can still be off by a few.
  - The Shopping UK April 2026 figures are a keyword check, not coded.
  - The comparison table uses listing text only; features a listing does not mention are marked "Not stated".
  - The comparison-term results pages were captured once, on U.S. desktop; no UK results pages were checked for these terms.
- **Correction, later the same day.** The first reading said Out of Milk's v5.10 broke partner sync. The coded read of its reviews finds sync complaints from August 2026, on versions 5.8 to 5.10. They became more frequent after v5.10, and two blame that update. The competitor lines were corrected.
- **Second correction, the same day.** [§9](#9-channels-ranked-by-fit-and-cost) listed the MSE Grocery Challenge as a community to join. The [MSE Forum rules](https://www.moneysavingexpert.com/site/forum-faqs) (updated 31 March 2026) bar posting about a website, online group, app or tool you're involved in, whether commercial or not-for-profit. §9 now lists MSE for reading only.
- **Privacy.** The evidence JSON leaves out store description text, release notes and the names of individual developers; apps are identified by App Store ID. The low-ratings evidence file keeps review IDs, codes and paraphrases of at most 20 words, but no review titles, review text or reviewer names.
- **Working files** (raw responses, skill PDF and XLSX, CSVs) are in the session scratchpad `/private/tmp/claude-501/s/128965840811/scratchpad/`, which may be cleared. The evidence JSON keeps the parsed values.

### 10.4 Next experiments

1. **Launch measurement.** Instrument the funnel: install → account → invite sent → partner joined → first shop → regulars reviewed before the next shop → paywall → paid. These go/no-go thresholds for the first 90 days are **proposals**:
   - the partner joins in at least 50% of new households within 7 days;
   - week-4 household retention of at least 30%;
   - download-to-paid by day 35 of at least 2.0%.
2. **Interviews.** Talk to 8–10 UK couples, with and without children, about forgotten regulars, and test whether a weekly pre-shop review fits their routine.
3. **PPO and custom product pages** as in [§7.4](#74-testing-plan).
4. **Pricing test** (hypothesis): an annual household plan at £8.99 against £14.99, or a free core with paid spending features.
5. **Astro re-runs:** 2–4 weeks after launch, and in February 2027.
6. **Manual Reddit read.** The owner could read r/AskUK and r/UKPersonalFinance threads on shared lists, which automation could not reach.
7. **Site fixes** (owner, `ourpantry-web`):
   - Fix the Cloudflare email-obfuscation link (`/cdn-cgi/l/email-protection` returns 404).
   - After launch, add the App Store badge, Smart App Banner and app ID in the schema.
   - Decide the Google-Extended policy.
8. **Monthly competitor review watch.** Re-run the review-feed read on the first working day of each month for AnyList, OurGroceries, Bring!, Listonic, Shopping UK and Apple Reminders. A month with more than double the usual 1–2★ count marks a wave worth a helpful page ([§5.3](#53-marketing-and-comparison-opportunities)). The cost is time only.
9. **V2 trust checks before release** ([§5.2](#52-product-opportunities-for-v2)):
   - a two-device sync test;
   - a V1-to-V2 data migration test;
   - reinstall and new-phone sign-in;
   - undo for ticks and deletes;
   - phased release.
10. **Sync and reminder telemetry in beta.** Track failed or delayed syncs and scheduled against delivered reminders. Set targets before beta.
11. **Switching interviews.** In the 8–10 UK interviews, ask what made people leave their last list app. The reviews point to sync, paywalls and redesigns; confirm this before copy relies on it.
12. **Comparison page after launch.** Draft it from [§5.4](#54-comparison-table), recheck every cell on the day, and have the owner approve it before publication.
