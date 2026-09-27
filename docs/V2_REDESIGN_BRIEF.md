# OurPantry V2 — Consolidated Redesign Brief

Decision date: **27 September 2026**

Status: **Agreed planning direction; design and validation before application development.**
This brief does not mean the proposed V2 features are implemented or that new
App Store metadata has been saved or published.

**Marketing status update — 27 September 2026:** the UK V1 pack has since been
applied, and the owner authorised completing the U.S. localisation after the
[U.S. research](research/2026-09-27-astro-us-research.md) and
[marketing audit](research/2026-09-27-marketing-audit.md). See the
[saved listing record](APP_STORE_LISTING.md) for verified fields and assets.
This remains design-before-development work; no public app release is implied.

## 1. Purpose and product promise

Design V2 around one outcome: a household prepares its next shopping list with
less remembering and less manual entry across repeated shopping cycles.

> Remember your regulars before the next shop.

Use **shopping list** to explain the familiar job and help UK discovery. Show
the additional value through useful regular-purchase reminders, quick decisions,
and reliable shared shopping. A purchase records what was bought; it does not
establish what remains in the kitchen.

The primary user carries the household's grocery-planning mental load. The
secondary user needs a clear, dependable list while shopping, often one-handed
and with poor connectivity. UK households and iPhone remain the initial market;
the current two-member household limit remains the baseline.

## 2. Source documents and authority

| Document | Role |
| --- | --- |
| [Product](../PRODUCT.md) and [domain vocabulary](../CONTEXT.md) | Audience, grocery-memory purpose, and domain meanings |
| [V2 product backlog](V2_PRODUCT_BACKLOG.md) | Canonical feature IDs, proposed sequencing, detailed acceptance criteria, and implementation overlap |
| [Astro research](research/2026-09-25-astro-research.md) | UK keyword, competitor, positioning, and pricing evidence collected on 25 September |
| [U.S. Astro research](research/2026-09-27-astro-us-research.md) | U.S. discovery vocabulary, shared positioning and later launch dependencies |
| [Research measurements](research/2026-09-25-astro-keywords.csv) and [snapshot](research/2026-09-25-astro-snapshot.json) | Reproducible keyword and search evidence |
| [Post-MVP strategy](POST_MVP_PRODUCT_AND_MONETISATION.md) | Broader opportunities, household validation, and monetisation hypotheses |
| [Notification strategy](NOTIFICATION_STRATEGY.md) and [measurement plan](ANALYTICS_MEASUREMENT_PLAN.md) | Consent, reminder rules, and measurement boundaries |
| [Design system](../DESIGN.md) | Existing visual, interaction, and accessibility foundation |
| [App Store listing](APP_STORE_LISTING.md) | Historical record of metadata and assets saved to App Store Connect |

This brief is the entry point for the redesign and adds the research-led design
priorities. It does not duplicate or replace the backlog's feature contracts.
The original PRD's early launch dates and engagement ambitions are historical;
use the newer product direction and cycle-based validation for this work.
Resolve conflicting requirements explicitly before implementation.

## 3. Findings that affect the design

| Evidence | Design implication | What remains uncertain |
| --- | --- | --- |
| Astro UK popularity: shopping list 57, grocery list 8 | Lead external discovery with shopping-list language | Whether revised metadata increases qualified downloads |
| Pantry scores 36 popularity / 17 difficulty, with inventory and recipe apps prominent | Explain regular purchases plainly; test Pantry versus Regulars | Which label users understand and can find most easily |
| Established shared-list competitors offer history, reuse, and collaboration | Demonstrate timely review and reduced upkeep | Whether households prefer our flow enough to switch |
| Restock results lean toward games/stock alerts; receipt scanner toward expenses/rewards | Explain the grocery outcome of reminders and capture | Demand for the full purchase-to-review loop |
| An unrelated OurPantry leads the sampled brand search | Use the descriptive title and direct links; test findability | Actual brand confusion; no rename is decided |

These are point-in-time observations, not search counts or proof of retention.
Astro temporary app ID **100** has no real OurPantry ranking history. The actual
App Store ID is **6809059306**. Prices, scores, and competitor claims remain
dated research, not permanent product requirements.

## 4. Decisions before development

1. Consolidate and validate the V2 experience before changing application flows.
2. Prepare V1 marketing updates using only capabilities supported by V1.
3. Retain the OurPantry brand while testing name findability and product language.
4. Prioritise a useful first list, understandable reminders, and less purchase
   entry work. Preserve fast manual and offline shopping.
5. Keep pricing and free/paid limits as hypotheses. No subscription or paywall
   change is approved by this brief.

### App Store direction to prepare

| Field | Selected working draft |
| --- | --- |
| Target localisation | English (U.K.); verify actual Connect localisation state before applying |
| Name | **OurPantry: Shopping List** — 24 characters |
| Subtitle | **Shared groceries, remembered** — 28 characters |
| Keywords | `family,budget,restock,household,reminders,receipt,spending,checklist,couples,weekly,food` — 88 ASCII bytes/characters |
| Opening promise | Remember your regulars before the next shop. |
| Screenshot sequence | Remember regulars → review what you need → shop together → see spending |

The metadata is a working experiment, not a tested conversion winner. The
keyword field is relevance-led and includes terms with weak measured demand.
Prepare captions and sequencing using existing V1 captures; do not depict
unbuilt purchase imports or use V2 prototypes as V1 screenshots. Align website
and launch copy with the same promise in a separate marketing task.

Keep account requirements, GBP spending, two-member access, and iPhone
availability clear. V1 receipt scanning extracts a total for confirmation;
do not advertise automatic receipt line-item learning, exact inventory, expiry
tracking, automatic retailer baskets, or guaranteed savings.

The saved listing document records the earlier English (U.S.) draft. Preserve
that history until an actual Connect update has been verified, then record the
date and fields applied. Check field editability and release status when
applying. This documentation commit does not publish metadata, replace approved
assets, or submit a build.

## 5. Existing capability versus redesign work

### U.S. localisation and later rollout

Keep one brand and product promise. Use **OurPantry: Shopping List** in en-GB
and **OurPantry: Grocery List** in en-US, with **Shared groceries, remembered**
in both. U.S. popularity favoured grocery list (53) over shopping list (47);
these are relative research scores, not search volume or conversion proof.
The approved V1 copy and screenshot captions describe current GBP functionality.

The later U.S. launch needs these acceptance criteria in the design handoff:

- Select and persist household market/currency/locale consistently; verify USD
  throughout budgets, stored money, receipt-total parsing/confirmation and display.
- Verify U.S. date presentation, local reminder times and spending-month boundaries
  across supported time zones and daylight-saving transitions.
- Keep the two-member, iPhone and account requirements accurate. Use U.S. vocabulary
  without inventing inventory, receipt line-item or automatic-basket capabilities.
- Capture genuine USD/date UI only after it is implemented and verified. Decide
  U.S. store availability separately from preparing English (U.S.) metadata.

These are launch gates for the later U.S. rollout, not instructions to start
implementation now or expand the UK-first V2 feature scope without design review.

The baseline is the September backlog audit plus the current Plan/Pantry source
inspection. Implemented does not mean proven effective in household testing.

| Area | Existing foundation | V2 design work |
| --- | --- | --- |
| Activation | Household setup, shopping preferences, choose regulars | Shorten the path to a useful list; test a small starter selection and later preference adjustment |
| Plan / Quick check | Prominent review, suggested timing, immediate choices, undo | Improve explanations, review completion, and the transition into shopping |
| Pantry | Learning/tracked/paused products and timing controls | Clarify regular-purchase meaning; test labels and control wording |
| Shared shopping | Shared items, attribution, offline list operations | Preserve speed, visible state, and recovery from mistaken actions |
| Receipt and Spending | Receipt total confirmation, sessions, budgets, history | Design new product capture separately from the existing total workflow |
| Purchase capture | Proposed V2-01–03, not implemented in the audited baseline | Editable imports, household product matching, duplicate handling, and connection to restock history |
| Batch entry | Proposed V2-04 | Distinguish needs from purchases, reuse previews and matching |
| Completion recap | Proposed V2-05; supporting scope | Show useful observed facts only when attribution is available |

The current navigation is Plan / Shop / Pantry / Spending. The redesign can
explore alternatives, but no tab removal, rename, or new navigation structure
is selected here. Existing Quick check and restock logic are foundations to
improve, not features to count as new V2 delivery.

## 6. Journeys the prototype must cover

### A. First useful shopping list

Understand the promise → set up/join a household → choose a few regulars →
decide what is needed now → see a usable shared list.

Test which setup choices can safely wait. Avoid exhaustive catalogue selection
or precise cadence configuration before value is visible. Preserve required
account/household steps and separate notification and analytics choices. Make
invitations clear without making the first useful list depend on another person
being available immediately.

### B. Review and shop

Open Plan → understand why products are suggested → add, defer, or correct →
shop from the shared list → finish with an optional spending total.

Explain uncertainty in ordinary language, such as “Usually bought about once
a week.” Never claim an item has run out. Prototype no suggestions, all deferred,
paused products, another member's update, undo, and offline/reconnect states.

### C. Record a purchase and improve the next review — V2-01–03

Receipt photo/order screenshot → editable product preview → review uncertain
matches and possible duplicate shop → confirm received purchases → update
household purchase history → next eligible Quick check.

Include unreadable images, missing totals, multiple/overlapping screenshots,
abbreviated names, meaningful variants, older purchases, retries, cancellation,
and receipts for an already-completed list. An order is not proof of receipt:
confirm received items and substitutions before changing purchase history.
Imports must preserve learning/tracked/paused preferences and explicit approval
for reminders. Two packs in one shop remain one purchase observation.

Manual fallback and recovery must be visible. A failed import must not block
ordinary shopping. Let people review reconciliation with an existing list
without marking unrelated items bought or completing the entire list.

### D. Add several needs or purchases — V2-04

Choose “We need…” or “We bought…” → type/paste → review editable items →
confirm the stated destination.

Needs go onto the next list; purchases go through the confirmed purchase flow.
An ambiguous list of products must not silently become purchase evidence.
Retain immediate single-item and offline entry alongside batch capture.

### E. See the benefit — V2-05, supporting scope

Prototype a restrained recap using observed facts. “4 regulars added through
Quick check” is appropriate only with reliable event attribution; imported
products alone do not establish that the app remembered them. Do not invent
money saved or require a receipt/total to finish a shop.

## 7. Language and interaction hypotheses

| Current or ambiguous wording | Candidate to test | Meaning to preserve |
| --- | --- | --- |
| Pantry | Regulars, or Pantry with a clear subtitle | Products remembered across shopping cycles, not current stock |
| Your household's grocery rhythm | The things you buy regularly | Purchase patterns with uncertainty |
| Track this product | Remind me to check this | Explicit approval for restock review; not automatic push consent |
| Generic add/import | We need… / We bought… / Record a shop | Intended shopping versus confirmed purchase |

These are copy candidates, not a global terminology migration. Keep the domain
states in CONTEXT.md intact and make paused versus learning states understandable.
Do not conflate a product being tracked with permission to send notifications.

Use the calm, warm design foundation in DESIGN.md. Prioritise one next action,
readable product names, plain explanations, and easy correction. Cover large
text, VoiceOver, reduced motion, dark appearance, long names, and one-handed
shopping. Any new visual direction should document its changes to the design
system before implementation; the brief does not prescribe finished screens.

## 8. Scope boundaries

Core feature scope remains V2-01–04. V2-05–07 are supporting opportunities with
the existing backlog gates. Budget intelligence, price history, Android, larger
households, retailer integrations, and monetisation retain separate decisions.

Exact inventory, expiry/consumption tracking, meal planning, recipes, autonomous
ordering, and a persistent chatbot remain outside the proposed V2. Popular
keywords alone do not justify adding them. No AI provider is selected; matching
and extraction must earn their place through accuracy, effort, and cost tests.

Reuse the notification contract, including separate household-activity consent
and the existing restock notification cap. Do not increase prompts merely to
increase app opens. Preserve privacy boundaries: no raw receipts, product names,
or images in product analytics.

## 9. Validation and design handoff

Start with 5–8 qualified UK households for qualitative prototype sessions,
including existing list-app users, different planning/shopping roles, and
mixed-device households. This sample can reveal comprehension and task failures;
it cannot establish market demand or statistically reliable conversion uplift.

| Test | Observe | Decision it informs |
| --- | --- | --- |
| Find the app and explain its promise | Wrong-app selection; expectations of stock/expiry tracking | Descriptive title and naming clarity |
| Create a first useful list | Completion time, abandoned steps, assistance needed | Minimum setup and deferred preferences |
| Find/manage regular products | Successful navigation and interpretation of reminders | Pantry versus Regulars and control wording |
| Review a suggested product | Understanding of timing; ease of correction | Trust and clarity of Quick check |
| Record the same representative shop manually and through capture | Time, corrections, missed/wrong matches, abandonment | Whether capture reduces actual household work |
| Distinguish needs, orders, and received purchases | Wrong destination or premature purchase confirmation | Capture intent and confirmation safety |
| Recover from errors and partner changes | Accidental completion recovery, duplicate handling, offline understanding | Shopping reliability and recovery design |

Prototype sessions test comprehension and interaction. Working extraction,
matching, sync, and offline reliability require later implementation tests and
device UAT. Define numerical speed targets after measuring a manual baseline.
Duplicate purchase evidence and learning from unconfirmed orders are correctness
failures, not acceptable trade-offs for more uploads.

For the subsequent working beta, retain the strategy's 20–30 household cohort
over four to six shopping cycles. Measure both-member activation, three-cycle
retention, useful restock decisions, correction effort, and reduced remembering.
The existing 18 activations / 12 three-cycle completions / five actual founding
payments for a 30-household cohort are internal learning targets, not benchmarks
or commitments to launch billing.

Before development, the design handoff should contain:

- Validated core journeys, final wording decisions, and documented unresolved questions.
- Screen/state inventory covering first use, success, uncertainty, errors,
  cancellation, duplicates, offline operation, and household concurrency.
- A proposed navigation map and visual-system changes for review.
- Explicit mapping to existing components and V2-01–04 acceptance criteria.
- A focused implementation brief for V2-01–03 covering purchase identity,
  corrections, reconciliation, history compatibility, privacy, and failure behaviour.
- A V1 marketing pack kept distinct from V2 prototype assets and claims.

Repository checkpoints for schema, dependencies, authentication, navigation,
indexes, and offline strategy continue to apply. This brief authorises planning
direction, not those implementation changes or a production release.
