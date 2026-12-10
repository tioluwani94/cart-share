# OurPantry: UK App Store and competitor research

Research date: **25 September 2026**. Market: **United Kingdom, iPhone**.
Status: research and proposed experiments; no listing, pricing, or product changes published.

## Recommendation

Use **shopping list** as the primary discovery phrase. Explain why someone should choose OurPantry through **remembering regular purchases and preparing the next shop with less effort**.

Astro reports much stronger UK popularity for “shopping list” (57) than “grocery list” (8). The existing draft title, “OurPantry: Family Groceries”, misses the stronger phrase. “Pantry” has an attractive score (36 popularity, 17 difficulty), but its results create expectations of inventory, quantities, and expiry tracking that OurPantry deliberately avoids. This makes clear positioning more valuable than chasing the easiest-looking score.

This is evidence for a discovery and messaging experiment, not proof of customer demand, a defensible market gap, or willingness to pay.

## Scope and evidence quality

- Read the existing product, domain, App Store listing, post-MVP strategy, and V2 backlog. Used the newer UK grocery-memory direction in `PRODUCT.md` and the September V2 backlog over the original PRD's older launch schedule and engagement targets.
- Astro initially had no tracked apps. Created **OurPantry — UK Research**, temporary Astro ID **100**, iPhone, and tracked **34 UK keywords**. This ID is a placeholder, not the App Store ID.
- The project's actual App Store ID is **6809059306**, according to the saved listing. It was absent from the ten returned brand-search results. The web lookup was inaccessible. Public availability is therefore unverified; the local listing document describes draft distribution metadata.
- Astro rejected `uk` with `Error: Invalid parameters: Unsupported store 'uk'`; `gb` worked. Use `gb` for this connection despite the tool examples mentioning `uk`.
- Saved [all keyword measurements](2026-09-25-astro-keywords.csv) and [Astro responses](2026-09-25-astro-snapshot.json). Seven explicit searches cover brand, broad list, collaboration, pantry, restock, and receipt intent. Competitor extraction examined 104 combinations and returned 23 above its popularity threshold.
- Scores are Astro's relative indicators. They are not monthly searches, percentages, install estimates, or a linear scale. A score of 5 is weak evidence, not proof of zero demand. Difficulty is directional, not a probability of ranking.
- Temporary-app ranking **1000** is not a measured ranking for the real app. No historical trend or before/after comparison exists.
- Search position is a snapshot from Astro, not a guarantee of the same order on every device. Rating counts are UK storefront observations, not installs or market share. Competitor feature claims below come from their listings and documentation, not hands-on tests.

## Keyword priorities

| Phrase | Popularity | Difficulty | Decision |
| --- | ---: | ---: | --- |
| shopping list | 57 | 41 | Primary phrase: strong fit and strongest measured relevant demand |
| family shopping list | 12 | 42 | Secondary; explain the current two-person household limit |
| food shopping list | 9 | 43 | Relevant supporting phrase |
| grocery list | 8 | 47 | Retain natural grocery language, but do not lead UK discovery with it |
| shared shopping list | 6 | 39 | Excellent product fit; weaker demand signal |
| shared grocery list | 5 | 21 | Exploratory long-tail phrase |
| weekly shopping list | 5 | 15 | Exploratory; lower difficulty alone does not make it valuable |
| pantry | 36 | 17 | Brand-adjacent opportunity with a substantial expectation mismatch |
| pantry inventory | 9 | 11 | Exclude as a product promise: no exact stock accounting |
| pantry tracker | 5 | 7 | Exclude as a lead promise for the same reason |
| restock | 9 | 19 | Useful product language, weak acquisition target with mixed intent |
| grocery reminders | 5 | 17 | Supporting benefit and exploratory term |
| grocery budget | 5 | 15 | Relevant secondary capability, not the main acquisition case |
| grocery spending | 5 | 13 | Same: feature relevance exceeds the measured demand signal |
| receipt scanner | 40 | 43 | Avoid as lead positioning; expense and rewards intent dominates |
| supermarket | 50 | 50 | Broad and competitive; low specificity to OurPantry |
| grocery | 38 | 80 | Broad and difficult; not an easy alternative |
| food planner | 44 | 45 | Do not target without a corresponding meal-planning product |

Other tracked terms, including the two brand spellings, are in the CSV. No US measurements were collected; do not transfer this prioritisation to US localisation without a separate study.

### Search intent matters more than an attractive score

The top five “restock” results were Fill The Fridge!, HotStock, Restock & Refill Master!, Home Packing, and Laundry Restock D.I.Y. Four are games; the other is a stock-availability service. This is poor evidence of demand for recurring household grocery reminders.

“Receipt scanner” returned Genius Scan, Shoppix, Saldo, Smart Receipts, and Easy Expense. Lead with what scanning does for a grocery household, rather than competing on the generic scanner promise. Current project documentation supports receipt **totals**; line-item purchase capture remains proposed V2 work.

“Pantry” returned Pantry Check first, followed by SuperCook, NoWaste, and FoodShiner. These results mix inventory, recipes, and waste reduction. Keep the brand, but make the actual job clear immediately: remember regulars, review what is needed, and prepare a shared list.

## Competitors worth studying

All ranks and exact ratings in this table come from the saved Astro snapshot. A dash means outside the returned top ten for that query, not absent from the store.

| App | Shopping list rank | Shared shopping list rank | Pantry rank | UK rating / count | What to learn |
| --- | ---: | ---: | ---: | --- | --- |
| [Shopping UK](https://apps.apple.com/gb/app/shopping-uk-shopping-list/id771220733) | 1 | 1 | — | 4.7 / 13,070 | UK vocabulary and a direct shopping proposition |
| [AnyList](https://apps.apple.com/gb/app/anylist-grocery-shopping-list/id522167641) | 4 | 3 | — | 4.8 / 3,424 | Established list, recipe, and household upgrade proposition |
| [Bring!](https://apps.apple.com/gb/app/bring-shopping-list-recipes/id580669177) | 5 | 5 | — | 4.8 / 6,615 | Familiar shared-list and recipe positioning |
| [Our Groceries](https://apps.apple.com/gb/app/id325851015) | 6 | 2 | — | 4.8 / 2,717 | Direct family-sharing language |
| [Listonic](https://apps.apple.com/gb/app/id331302745) | — | 9 | — | 4.7 / 1,961 | Literal shopping-list title and sharing subtitle |
| [Pantry Check](https://apps.apple.com/gb/app/id966702368) | — | — | 1 | 4.7 / 40 | Inventory expectations attached to pantry searches |
| [KitchenPal](https://apps.apple.com/gb/app/kitchenpal-shared-grocery-list/id1084982489) | — | — | 9 | 4.4 / 84 | Broad inventory, recipe, meal, and shared-list feature bundle |

Shopping UK advertises natural text entry, reusable past purchases, shared lists, and aisle ordering. Its surfaced reviews include requests for simplicity and avoiding accidental item completion. These are qualitative leads from a small, selected set of older reviews, not a current sentiment survey. Its release notes also discuss shared-list reliability. Research implication: test in-store trust and recovery before assuming more features create differentiation. [Listing and reviews](https://apps.apple.com/gb/app/shopping-uk-shopping-list/id771220733).

OurGroceries already remembers previously entered items, supports recurring baskets through reusable recipes, and offers all features and sharing free with advertising. “It remembers items” alone is therefore too weak a distinction. OurPantry must demonstrate the extra value of **when to reconsider a regular**, with an understandable reason and a quick correction. [Official user guide](https://www.ourgroceries.com/user-guide).

KitchenPal advertises shared inventory, quantities, expiry alerts, recipes, and learned suggestions. Avoid claiming that OurPantry is the only intelligent grocery app. The proposed distinction is less maintenance and a more focused pre-shop review; comparative usability remains untested. [KitchenPal listing](https://apps.apple.com/gb/app/kitchenpal-shared-grocery-list/id1084982489).

### Brand search collision

Astro's first result for “OurPantry” is **OurPantry by Rick Hutchinson**, App Store ID **1562563345**, bundle `com.TheSoftwareHutch.MyPantry`, with one UK rating. This is unrelated to the project's ID **6809059306**. Its web page could not be loaded, so the finding rests on Astro's returned identity data.

Use the full descriptive title and direct app links in launch materials. Ask beta users to find the intended app by name and record mistakes. Consider naming changes only after checking actual confusion; this observation does not establish trademark status or require a rename.

## Pricing context

| Product | UK public listing observation | Interpretation |
| --- | --- | --- |
| [AnyList](https://apps.apple.com/gb/app/anylist-grocery-shopping-list/id522167641) | Individual 12 months £9.99; household year £14.99 | Direct reference point for a household subscription |
| [Bring!](https://apps.apple.com/gb/app/bring-shopping-list-recipes/id580669177) | Premium year £8.99; month £1.79 | Lower visible annual price reference |
| [KitchenPal](https://apps.apple.com/gb/app/kitchenpal-shared-grocery-list/id1084982489) | Premium 12 months £14.99; multiple monthly/lifetime/offer SKUs | Broader feature competition around the founding-price hypothesis |
| [Shopping UK](https://apps.apple.com/gb/app/shopping-uk-shopping-list/id771220733) | Multiple annual SKUs from £6.99 to £29.99; monthly £2.99 | Public SKU list does not identify a single current offer |

These are listed purchase products, not verified paywall offers, eligibility, or equivalent packages. Do not substitute the dollar prices on AnyList's website for its UK App Store prices.

The existing **£14.99 founding household / £19.99 public annual** proposal remains a hypothesis. At £19.99, the app must make the recurring-memory benefit apparent against cheaper, mature alternatives. Preserve the useful free shared-list baseline proposed in the strategy. Validate payment after households experience repeated useful shopping cycles; competitor prices alone do not validate willingness to pay.

## Proposed UK listing experiment

The current saved listing is labelled **English (U.S.)** despite the UK-first product strategy. Prepare and verify an English (U.K.) localisation in a later publishing task; the actual Connect localisation state was not inspected here.

| Field | Proposed draft | Length |
| --- | --- | ---: |
| Name | OurPantry: Shopping List | 24 characters |
| Subtitle | Shared groceries, remembered | 28 characters |
| Keywords | family,budget,restock,household,reminders,receipt,spending,checklist,couples,weekly,food | 88 ASCII bytes / characters |

The name leads with the best measured relevant phrase. The subtitle combines collaboration with memory. The keyword field is a relevance-led starting hypothesis: several terms have weak measured demand, and the combined field has not been tested. It deliberately leaves room rather than filling it with irrelevant words. Brand-root tokenisation and singular/plural matching were not verified.

Suggested opening description:

> Remember your regulars before the next shop. OurPantry helps you review what you may need, prepare a shared shopping list, and keep your household up to date.

Suggested screenshot story, using only supported functionality:

1. **Remember your regulars** — show a useful Quick check and the reason for a suggestion.
2. **Decide what you need** — show need / still have some / unsure choices.
3. **One shared shopping list** — show two-person coordination and shopping progress.
4. **See what you spent** — show a confirmed receipt total and household spending.

This is a proposed story, not a visual audit of the approved assets. Do not imply live stock counts, expiry tracking, automatic purchasing, whole-receipt item import, or guaranteed savings. Keep account requirements, GBP limits, and two-member access clear in the full description.

Apple allows 30-character names and subtitles, and a 100-character keyword field. Avoid duplicate and irrelevant terms or competitor names. Product page optimisation supports tests of icons, screenshots, and previews; title/subtitle changes require a separate release comparison and cannot be treated as a randomised metadata A/B test. [Apple product-page guidance](https://developer.apple.com/app-store/product-page/).

## Validation priorities

| Priority | Action | Evidence that determines the next decision |
| --- | --- | --- |
| 1 | Test the descriptive title and screenshot story with 5–8 qualified UK households | Can they explain the product, distinguish it from stock inventory, and find the right app? This is qualitative discovery, not statistical validation. |
| 2 | Recruit the already-proposed 20–30 household beta; include current list-app users and mixed-device couples | Record switching obstacles, responsibility for remembering, invitation success, and device exclusion. |
| 3 | Observe four to six shopping cycles | Time to prepare, suggestion acceptance/correction, forgotten-item incidents, both-member contribution, and three-cycle retention. |
| 4 | Evaluate V2 capture against the current flow | Time spent confirming imported purchases, corrections required, false product matches, and whether later suggestions improve. This research does not authorise implementation. |
| 5 | Test a real founding-price purchase after demonstrated value, in a separately authorised commercial test | Actual household payment plus continued use, not stated willingness alone. |
| 6 | Once the actual app is publicly available, add ID 6809059306 to Astro and establish a real ranking baseline | Keyword positions over time alongside App Store impressions, page views, downloads, and household activation. Keep placeholder data separate. |

Useful interview prompts: “Walk me through your last shop”; “Who noticed what was missing?”; “What did you forget or buy twice?”; “What would you lose by leaving your current list app?”; “Which suggestion made you check the cupboard?” Ask about actual behaviour before showing a feature proposal.

Retain the strategy's existing learning gates: for 30 qualified households, 18 activations, 12 completing three cycles, and five real founding-year payments are **internal targets**, not industry benchmarks. If list use is strong but restock review is weak, improve timing and accuracy before expanding the roadmap. The research supports testing the current V2 capture direction; it does not justify adding meal planning simply because that keyword is popular.

## Audit limits and completed changes

A numerical overall ASO score would be misleading: the real app's public listing, rankings, conversion, reviews, and current creative performance were not available for audit. The completed work is competitor and keyword research, pricing context, a metadata proposal, and a validation plan.

Astro now contains one temporary research app and 34 UK/iPhone keywords. No competitor apps were added, no keywords deleted, and no scheduled monitoring task created. The existing App Store listing, approved assets, application code, and product commitments remain unchanged. The three research files preserve this snapshot for the next decision.
