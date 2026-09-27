# OurPantry V1 — UK Marketing Pack

Prepared: **27 September 2026**

Status: **Approved and applied to the UK App Store draft; website implemented
and deployed from the Our Pantry web project. App Store listing remains a draft.**
App Store identity: **6809059306**. Target: **UK households, iPhone**.

This pack contains the approved App Store metadata, a plan for the four existing
screenshots, website copy, and launch messaging. It supports the
[V2 redesign direction](V2_REDESIGN_BRIEF.md) while describing only V1 capabilities.
The [saved listing](APP_STORE_LISTING.md) remains the historical record of what
was uploaded; this pack is not a replacement publication record.

### Application record — 27 September 2026

- **App Store:** English (U.K.) added to version 1.0. All approved fields were
  saved and read back exactly. English (U.S.) was preserved during that UK update;
  it was subsequently updated under the authorised U.S. follow-up. See the
  [current listing record](APP_STORE_LISTING.md) for the U.S. fields and media.
- **Assets:** four new caption renders uploaded in the approved order; the
  unchanged approved preview was also uploaded for the UK locale. All five
  assets report `COMPLETE` and match local checksums.
- **Website:** implemented in `../ourpantry-web`, including homepage/SEO copy,
  feature order, nine FAQs and consistent tester CTAs. The existing email
  destination, media, guides and legal pages were retained. `pnpm verify`
  passed all checks and 389 tests. Desktop/mobile layout and FAQ interaction
  were checked in the local browser. Following owner approval, website commit
  `47697ba` was pushed to `main` and deployed to `https://ourpantry.app`. The
  hero helper note was removed at owner request. Production headline, CTA,
  note removal, support/legal pages, sitemap and 404 route were verified.
- **Availability:** Connect still reports `PREPARE_FOR_SUBMISSION`. No app
  release, launch post or tester email was sent. Website changes are committed
  and pushed; app-repository records are consolidated with the U.S. follow-up.

The current-versus-proposed comparisons below preserve the review basis.
Refer to [the listing record](APP_STORE_LISTING.md) and
[asset record](../goldie/README.md) for the saved state and verification.

## 1. Message and evidence

**Main promise:** Remember your regulars before the next shop.

**Plain explanation:** A shared shopping list that helps you and your partner
remember the things you buy regularly, decide what you need, and shop together.

**Support:** Quick check, shared lists, optional receipt totals, and grocery
spending. The product remembers purchases and approximate timing; users decide
what is needed now.

Sources checked for this pack:

- [UK Astro research](research/2026-09-25-astro-research.md): dated keyword and
  competitor evidence, including the stronger shopping-list phrase.
- [Saved App Store copy](APP_STORE_LISTING.md) and [asset record](../goldie/README.md):
  metadata, current uploaded order, demo identity, and preview history.
- [Screenshot configuration](../goldie/goldie.config.ts) and all four locally
  rendered PNGs: captions and actual visible V1 interface reviewed.
- [Live website](https://ourpantry.app/), read in the browser on 27 September:
  existing copy, external-tester email action, and selected FAQ answers.
  The web text-fetch tool failed; the browser loaded the page successfully.
- [Apple product-page guidance](https://developer.apple.com/app-store/product-page/):
  metadata limits and the role of screenshots, previews, and promotional text.

The live page is already aligned with grocery memory. The proposed website
changes sharpen familiar shopping language, product control, and availability.
They do not require a website redesign. Website implementation is in the
separate **ourpantry-web** project, confirmed when applying this pack. Section
names below describe content slots rather than a CMS schema.

## 2. App Store — current versus proposed

“Current” here means the saved 8 September record, not a fresh Connect read.

| Field | Current recorded value | Proposed value |
| --- | --- | --- |
| Localisation | English (U.S.) | Prepare English (U.K.); verify Connect configuration when applying |
| Name | OurPantry: Family Groceries | **OurPantry: Shopping List** |
| Subtitle | Shared lists. Fewer forgotten. | **Shared groceries, remembered** |
| Primary category | Shopping | Retain Shopping |
| Secondary category | None selected | No change proposed |
| Opening | Grocery shopping is easier when the whole household remembers together. | **Remember your regulars before the next shop.** |
| Feature order | Shared list → Quick check → Pantry → plan → spending → controls | Regulars → Quick check → shared shopping → plan → spending → controls |
| Access detail | Account required; GBP spending stated | Also state two members and iPhone availability clearly |
| Promotional text | Not recorded | Draft below; check existing value before replacing |

Current keyword field:

```text
budget,restock,household,reminders,receipt,spending,checklist,couples,supermarket
```

Proposed keyword field:

```text
family,budget,restock,household,reminders,receipt,spending,checklist,couples,weekly,food
```

The title supplies the primary discovery phrase. Supporting keywords are
relevance-led hypotheses, not validated conversion winners. The proposed field
drops supermarket's broad intent and adds household/list context. It does not
promise support for more than two members.

### Paste-ready metadata

**Name — 24 characters**

```text
OurPantry: Shopping List
```

**Subtitle — 28 characters**

```text
Shared groceries, remembered
```

**Promotional text — 143 characters**

```text
Give your regular groceries a quick check before the next shop. Share a shopping list with your partner and keep your grocery spending in view.
```

**Description — 1,695 characters**

```text
Remember your regulars before the next shop. OurPantry brings the things you buy often, your shared shopping list and grocery spending into one place for you and your partner.

REMEMBER THE THINGS YOU BUY OFTEN
Choose the products you want help remembering. Completed shops help OurPantry notice possible regulars for you to review. You decide which ones to track, adjust their reminder timing, and pause them whenever you like.

GIVE YOUR REGULARS A QUICK CHECK
Before shopping, review what you may need. Still have it? Need this? Not sure? You choose what goes on the list. Suggestions are based on approximate buying patterns, not a live count of what is left in your kitchen.

ONE SHOPPING LIST, TOGETHER
Add what you need and check it off as you shop. You and your partner share the same list, with changes kept in sync. Core shopping-list actions work offline and sync when you reconnect. Create separate lists for other shops and occasions.

PLAN YOUR NEXT SHOP
Choose a date, time and shopping mode so you both know the plan. For an online shop, copy or share your list to use alongside your order.

SEE WHAT YOU SPENT
Enter a shop total or scan a receipt to read the total, then check or edit the amount before saving. Review recent trips and monthly grocery spending, with an optional monthly budget. Budgets and totals currently use British pounds (GBP).

ON YOUR TERMS
Notifications and usage analytics are optional. Manage your preferences or delete your account in Settings.

Designed for iPhone. An account is required. Each household currently supports two members.

Support: https://ourpantry.app/support
Privacy: https://ourpantry.app/privacy
Terms: https://ourpantry.app/terms
```

Retain copyright **2026 Tioluwani Kolawole**, marketing URL
`https://ourpantry.app`, and support URL `https://ourpantry.app/support`.
No What's New copy is proposed: no new app release or feature change is being
announced by this pack.

Apple's guidance permits 30-character names/subtitles, a 100-character keyword
field, and 170-character promotional text. The ASCII keyword draft is 88
characters/bytes. Promotional text supports the message, not keyword ranking.
Use real app captures and show the main benefit early.
[Source: Apple](https://developer.apple.com/app-store/product-page/).

## 3. Existing screenshot plan

Current uploaded order: **Shop → Quick check → Pantry → Spending**.

Proposed order: **Pantry → Quick check → Shop → Spending**. This expresses
remember regulars → review what you need → shop together → see spending.

The Pantry capture shows recurring products and buying intervals, making it
suitable for the first promise. Quick check then demonstrates the actual
decision. Test a Quick-check-first sequence later if users do not understand
the initial Pantry image quickly; this ordering is a proposal, not a measured
conversion improvement.

| New slot | Existing asset / old slot | Current caption | Proposed headline | Proposed supporting line |
| --- | --- | --- | --- | --- |
| 1 | `pantry` / 3 | Your household’s pantry — Keep everyday favourites easy to find. | **Remember your regulars** | Keep the things you buy often in one place. |
| 2 | `quick-check` / 2 | Remember your regulars — A quick kitchen check before your next shop. | **Check what you need** | Still have it? Need it? You decide. |
| 3 | `shared-shop` / 1 | One list, together — Keep your household’s groceries in sync. | **One shopping list, together** | Add at home. Check off as you shop. |
| 4 | `spending` / 4 | Know where it goes — See grocery trips, totals and your monthly budget. | **See what you spent** | Review your trips and monthly grocery budget. |

### What each image actually proves

- **Pantry:** regular products and approximate seven-day intervals. It does not
  show current stock counts or confirm a reminder was delivered.
- **Quick check:** a bread suggestion, last purchase date, and visible choices.
  Keep those controls readable; do not replace their labels with V2 wording.
- **Shop:** eight products, two checked, attribution avatars, and a trip budget.
  This is a shared-list illustration, not proof of sync speed.
- **Spending:** a recorded total, monthly budget, history, and a comparison.
  The sample decrease is demo data, not evidence that OurPantry saved money.

### Assets and production handoff

All four current renders were visually reviewed for this plan. Local paths:

- [Pantry](../goldie/out/screenshots/iphone-6.9/en-US/03-pantry.png)
- [Quick check](../goldie/out/screenshots/iphone-6.9/en-US/02-quick-check.png)
- [Shop](../goldie/out/screenshots/iphone-6.9/en-US/01-shared-shop.png)
- [Spending](../goldie/out/screenshots/iphone-6.9/en-US/04-spending.png)

These generated assets are ignored by Git and require this local capture output;
the scene IDs and capture instructions are preserved in the tracked Goldie files.

The approved render reused the raw app captures. Keep the real UI, demo
identity, and existing artwork intact. The screenshot titles are marketing
overlays; the app's Pantry label remains Pantry. Review new line wrapping and
readability at phone size, particularly the longer shared-list headline.
The existing assets are opaque 1320×2868 PNGs according to the asset record.
Verify the target Connect slot and localisation at application time.

The initial copy-review draft changed no PNG or Goldie configuration; the
approved application subsequently updated captions, order and UK renders.
No capture fixture or app runtime changed. No simulator recapture was needed.
If a later binary makes the
captures inaccurate, follow the existing capture workflow rather than editing
the depicted UI. Keep the approved 17-second preview for review alongside the
proposed order; it already starts on Quick check. Do not rerun its assembly
casually, because that would replace the approved trimmed edit.

## 4. Website — current versus proposed

Source: [ourpantry.app](https://ourpantry.app/), read 27 September 2026.
The observed structure is hero/preview → story and feature showcases → trust
→ guides → FAQ → tester CTA → footer. The proposed changes retain that structure
and move shared shopping ahead of spending within the feature sequence.

| Slot | Current observed copy | Proposed copy / treatment |
| --- | --- | --- |
| Page title | OurPantry — Shared Grocery List App for Couples | OurPantry — Shared Shopping List for Couples |
| Hero | The grocery list app with a memory. | **The shopping list that remembers your regulars.** |
| Hero body | You remember enough already. OurPantry learns your regular groceries and helps you and your partner get the next shop sorted. | Use the more explicit household-choice wording in S1 below |
| Tester CTA | Register as an external tester; navigation says Become a tester | **Become an iPhone tester** consistently |
| Story | A shared grocery list. A little less mental load. | **A shared shopping list. A little less to remember.** |
| Quick check | A quick kitchen check. A better next shop. | **Check your regulars before you shop.** |
| Pantry | The usuals, in one familiar place. | **The things you buy often, together.** |
| Shared shopping | Whoever’s in the aisle is in the loop. | **One shopping list for both of you.** |
| Spending | See what went on groceries. | **See what you spent on groceries.** |
| Closing | Less to remember. A little more together. | Retain; support it with an explicit tester invitation |

No existing search-engine meta description was inspected. The proposed SEO
description below is a draft, not a current-versus-proposed comparison.

### S1: Hero

Content type: Hero with existing app preview. Pattern: familiar task plus a
specific benefit, followed by a concrete beta action.

| Field | Proposed content |
| --- | --- |
| Headline | The shopping list that remembers your regulars. |
| Body | You remember enough already. Choose the groceries you buy often, give them a quick check, and get the next shop ready with your partner. |
| Primary CTA | Become an iPhone tester |
| Helper | Removed after owner review; no helper note beneath the hero CTA |
| Media | Retain the current real app preview; no new footage needed for the copy review |

Retain the existing tester-registration email destination:
`support@ourpantry.app`, subject **OurPantry external tester registration**.
Keep the existing request for shopping frequency, household participant, and
iPhone/iOS version. The action expresses interest; it must not promise an
immediate TestFlight invitation or suggest the public app is already available.

**Proposed SEO description:**

```text
Remember your regular groceries, share a shopping list with your partner, and track spending with OurPantry. Register your interest in iPhone testing.
```

### S2: Story and feature showcases

Content type: introduction plus four existing feature showcases. Pattern:
recognisable household responsibility, followed by concrete tasks and outcomes.

**Introduction**

> A shared shopping list. A little less to remember.
>
> Someone notices the milk is low, remembers the bread, and plans the next shop.
> Give those regular groceries a shared place, so both of you can help.

| Order | Headline | Body | Existing media / link treatment |
| --- | --- | --- | --- |
| 1 | Check your regulars before you shop. | OurPantry brings your regular groceries back for a quick check. Say what you need, what you still have, or what you are unsure about. You choose what goes on the list. | Retain Plan capture and the existing remembering-groceries guide |
| 2 | The things you buy often, together. | Choose the products you want help remembering. Completed shops help OurPantry notice possible regulars; reminders start only when you choose to track them. Adjust the timing or pause a product whenever you like. | Retain Pantry capture and recurring-list guide |
| 3 | One shopping list for both of you. | Add the last few things at home and check them off in the supermarket. Core list actions work offline and sync when you reconnect. Shopping online? Copy or share the list to use beside your order. | Move the existing shared-shopping section before spending; retain its guide link |
| 4 | See what you spent on groceries. | Enter a shop total or check the amount read from a receipt photo. Review your trips and monthly spending, with an optional budget. Amounts currently use British pounds. | Retain Spending capture and spending guide; keep demo-data image description |

### S3: Trust

Content type: three short feature statements. Pattern: explain control and
uncertainty without making sweeping security claims.

**Heading:** Helpful. On your terms.

| Label | Body |
| --- | --- |
| You make the call. | Buying patterns are estimates. Decide what you need and change reminder timing whenever it stops being useful. |
| Spending is optional. | Finish a shop without recording a total. Add a budget when it helps you plan. |
| Your choices stay clear. | Notifications and usage analytics are optional. Manage your preferences or delete your account in Settings. |

Retain the existing privacy-policy link. Avoid replacing it with claims such as
“completely anonymous” or “we never collect data”.

### S4: Guides

Content type: existing resources section. Retain **Small Habits, Easier Shops**,
the three existing guide titles, links, and All grocery guides action. Guide
articles were not reviewed or rewritten in this pack; do not globally replace
their terminology or URLs as part of applying the homepage copy.

### S5: FAQ

Content type: FAQ. Retain current coverage, using the following proposed answers.
The product, reminder, and two-member answers were expanded and read on the live
site; other answers below are grounded in V1 documentation and are new drafts.

| Question | Proposed answer |
| --- | --- |
| What does OurPantry do? | OurPantry helps you and your partner prepare a shared shopping list and remember the groceries you buy regularly. Review what you may need before the next shop, then decide what to add. |
| How do I share a shopping list with my partner? | Create a household and invite your partner using its invite code. Once they join, you can both add to and shop from the shared list. Each household currently supports two members. |
| How does OurPantry remember regular groceries? | Choose products to track and adjust their approximate buying rhythm. Completed shops help OurPantry suggest possible regulars for you to approve. When a tracked product may be due, Quick check lets you decide what you need. |
| Do I have to track everything in my pantry? | No. Start with the products you want help remembering. You do not need to record every item you use, and OurPantry does not maintain a live count of what is left. |
| Does the list work without internet? | Core shopping-list actions work offline and sync when you reconnect. Setting up your account, joining a household, and scanning receipts need a connection. |
| Can I keep track of grocery spending? | Yes. Enter a total or scan a receipt to read its total, then confirm or edit the amount. Review recorded trips and monthly spending, with an optional budget. Amounts currently use GBP. |
| How many people can share a household? | Two members can share a household in the current version. You can use it with your partner or another person you shop with. |
| Can I use it for an online shop? | Yes. Copy or share your shopping list to use alongside your retailer's order. You add the products and place the order with the retailer. |
| How can I try it? | Register your interest in iPhone testing by emailing support@ourpantry.app. Tell us roughly how often you shop, who would use it with you, and your iPhone model and iOS version. An account is required to use the app. |

### S6: Closing CTA

Content type: standalone CTA. Pattern: restate the benefit and explain the next
action. This is a tester invitation, not a public-launch announcement.

| Field | Proposed content |
| --- | --- |
| Heading | Less to remember. A little more together. |
| Body | Help us shape a calmer next shop. Register your interest in testing OurPantry with someone you share the shopping with. |
| CTA | Become an iPhone tester |
| Helper | UK households · Two members · Account required |

### S7: Footer

Retain the OurPantry name, current copyright, support email, and Privacy, Terms,
Support, and Account deletion links. No pricing, testimonials, ratings, partner
logos, or customer-count section is proposed.

## 5. Launch messaging

These are drafts for later use; no messages have been sent or scheduled.
No current social-post copy was supplied, so these are new assets.

### Tester invitation — matches the current website stage

> Always the one remembering the milk?
>
> OurPantry helps you and your partner remember regular groceries, check what
> you need, and prepare one shared shopping list.
>
> We're inviting UK households of two to register their interest in testing
> on iPhone. If you'd like to help shape it, visit https://ourpantry.app.

**Short version**

> A shared shopping list with less to remember. Register your interest in
> testing OurPantry on iPhone with your partner: https://ourpantry.app.

### Public launch — hold until the UK listing is available

> OurPantry is now available on iPhone in the UK.
>
> Remember your regular groceries, give them a quick check, and get the next
> shop ready together. Share a shopping list with your partner and record
> spending when it helps.
>
> Built for households of two. Download OurPantry: [VERIFIED UK APP STORE LINK].

At public launch, replace the website's tester CTA with **Download on the App
Store**, remove the tester-interest helper, and use this helper instead:
**For iPhone · Two members per household · Account required**. Verify the
destination belongs to app **6809059306**, because an unrelated app shares the
OurPantry name. A download link is the only unresolved placeholder in this pack;
the current tester version uses the already-observed website/email destination.

## 6. Application notes

1. Review this pack as the proposed wording and screenshot story. It does not
   choose a new app navigation, implement V2, or change product pricing.
2. When applying approved metadata, inspect the actual Connect localisation and
   release state. Check for newer metadata before overwriting the historical
   values recorded here. Verify support/privacy/terms links at that point.
3. Render the agreed captions from the existing captures, inspect all four at
   phone size, and review the set with the retained preview. A caption plan is
   not a completed visual render or an uploaded asset.
4. Apply website copy in the website's own project, preserving the observed
   email registration route until public availability is verified. Keep the
   existing guide and legal destinations.
5. After actual updates, record the applied localisation, fields, assets, date,
   and verification in the saved listing/asset records. Do not mark this draft
   as published based on a successful local render.

Review outcome to aim for: someone can identify a shared shopping-list app,
understand what it remembers, see the two-person/iPhone limits, and know exactly
how to express interest in testing. Later conversion measurement should include
qualified household activation, not only page visits or downloads.
