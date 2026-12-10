# App Store listing — saved draft records

## English (U.S.) — verified 27 September 2026

The owner saved **OurPantry: Grocery List** (23 characters) and **Shared
groceries, remembered** (28), then authorised completing the remaining U.S.
gaps identified by the marketing audit. Applied to app **6809059306**, iOS **1.0**:

- Added the dedicated privacy-policy URL: `https://ourpantry.app/privacy`.
- Replaced the description with the regular-purchase-first U.S. copy, retaining
  explicit GBP, account, two-member and iPhone limits (1,823 characters).
- Updated keywords to `family,household,reminders,receipt,spending,budget,checklist,couples,weekly,food`
  (80 characters) and added promotional text (151 characters).
- Uploaded four U.S. caption renders in **Pantry → Quick check → Shop → Spending**
  order. Third headline: **One grocery list, together**. Captured UI remains GBP.
- Retained the same approved 17-second preview without replacing or re-editing it.

Exact current copy is in [app information](../metadata/app-info/en-US.json) and
[version metadata](../metadata/version/1.0/en-US.json). Historical U.S. copy below
is preserved for provenance, not for future upload. Both locales now share the
product story, subtitle and screenshot sequence, with local discovery wording.

Verification: metadata validation returned zero errors/warnings; the pre-apply
plan touched only four U.S. fields. A fresh pull exactly matched all four local
JSON files, and the final dry run has zero adds, updates or deletions. All eight
screenshots are `COMPLETE` and checksum-matched to local renders. The UK metadata
and screenshot checksums are unchanged; the U.S. preview keeps the same asset ID
and checksum. Goldie format verification and TypeScript checking passed.
See [verification evidence](research/2026-09-27-us-update-verification.json).

English (U.S.) remains the primary locale. No country availability, build,
release setting or public submission was changed. The audit's separate release
tasks remain open; preparing this localisation does not establish U.S. readiness.

## English (U.K.) — verified 27 September 2026

The approved [V1 marketing pack](V1_MARKETING_PACK.md) was applied to app
**6809059306**, iOS version **1.0**. The version remains
`PREPARE_FOR_SUBMISSION`; this was not a review submission or public release.

- Name: **OurPantry: Shopping List**
- Subtitle: **Shared groceries, remembered**
- Localisation: **en-GB**, newly added. Existing **en-US** metadata and media
  were preserved during that UK update; the subsequent U.S. update is recorded
  above. The primary locale was not changed.
- Canonical [app information](../metadata/app-info/en-GB.json) and
  [version copy](../metadata/version/1.0/en-GB.json) contain the exact saved
  name, subtitle, privacy URL, description, keywords, promotional text,
  marketing URL and support URL.
- Category, copyright and release settings were not changed.
- Four screenshots uploaded in **Pantry → Quick check → Shop → Spending**
  order. The original approved 17-second preview was copied without re-editing.
  See [asset verification](../goldie/README.md#uk-marketing-update--27-september-2026).

Verification: canonical metadata validation returned zero errors/warnings;
dry-run showed no deletions; a fresh Connect pull exactly matched all four
local JSON files, including the preserved U.S. fields. Screenshot order and
MD5 checksums match the local renders. All four screenshots and the preview
report `COMPLETE`; the preview checksum also matches the approved file.

Connect IDs: version `a143f349-1589-48b3-b4d8-6542e6bd5d37`, UK version
localisation `ca4ef6cf-ca57-447d-9862-e7a42d39f618`, UK app-info localisation
`0893b3af-f117-42c8-abdd-1260896c644e`.

Adding the app-info locale automatically created the version locale in Apple.
The initial version-create attempt returned an already-exists error; a fresh
dry-run then identified an update, which succeeded and was read back.

## English (U.S.) — historical 8 September 2026 record

Saved to App Store Connect on 8 September 2026 for app `6809059306`.
This is draft distribution metadata, not a public release or review submission.

## Identity and discovery

- Name: **OurPantry: Family Groceries**
- Subtitle: **Shared lists. Fewer forgotten.**
- Primary category: **Shopping**
- Secondary category: not selected.
- Copyright: **2026 Tioluwani Kolawole**
- Support URL: https://ourpantry.app/support
- Marketing URL: https://ourpantry.app
- Keywords (81 UTF-8 bytes):

```text
budget,restock,household,reminders,receipt,spending,checklist,couples,supermarket
```

These are relevant feature terms, not claims of validated search volume or
ranking performance. No competitor names, invented awards, ratings or savings
claims are included. The subtitle fits Apple's 30-character field; keywords
fit the 100-byte field. See [Apple's product-page guidance](https://developer.apple.com/app-store/product-page/)
and [platform version reference](https://developer.apple.com/help/app-store-connect/reference/app-information/platform-version-information).

## Description

Grocery shopping is easier when the whole household remembers together. OurPantry brings your shared list, everyday regulars and grocery spending into one place.

ONE LIST, TOGETHER
Add what you need, check it off as you shop, and keep household members up to date. Create separate lists for other shops and occasions.

A QUICK KITCHEN CHECK
Review your regular products before the next shop. Swipe or tap to say what you need, what you still have, or what you are unsure about. You choose what goes on the list.

YOUR HOUSEHOLD’S PANTRY
Find the products you buy regularly, adjust reminder timing, and pause anything you no longer want to track. Completed shops help OurPantry learn possible regulars; they become reminders only when you choose to track them. This is a memory of what you buy, not a live count of what is left.

PLAN THE NEXT SHOP
Choose a date, time and shopping mode so your household knows the plan.

SEE YOUR GROCERY SPENDING
Set a monthly budget, enter a trip total or scan a receipt, and review recent trips and monthly spending. Receipt totals can be checked and edited before saving. The current version uses GBP for budgets and totals.

YOU STAY IN CONTROL
Notifications and usage analytics are optional. Manage your preferences or delete your account in Settings.

An account is required. Support: https://ourpantry.app/support
Privacy: https://ourpantry.app/privacy
Terms: https://ourpantry.app/terms

## Still required

- Select the final reviewed iPhone-only binary. Build 8's IPA declares `UIDeviceFamily = [1]` and Apple accepted it for internal TestFlight, but it predates the new email/password reviewer flow. A successor awaits auth UAT and Clerk configuration. iPad captures are no longer planned.
- Final archived-build privacy review and App Store privacy declarations.
- Owner review of age-rating answers and content-rights information.
- Digital Services Act trader-status determination where applicable.
- Working reviewer access to an appropriate production review household.
- Final build selection, device UAT and explicit release/review approval.

Do not use the development screenshot login as evidence of production reviewer
access. Do not change auth flows or submit with sign-in falsely marked optional.

## Store assets verified — 8 September 2026

The four anonymized iPhone screenshots and preview were owner-approved and
uploaded (see `goldie/README.md`). The requested Classic Pantry replacement and
screenshot order are saved. Apple finished processing the preview, and full
playback through its 17.066666-second duration was verified without a media error.
