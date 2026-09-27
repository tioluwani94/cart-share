# OurPantry marketing changes — verification audit

Audit date: **27 September 2026**. App **6809059306**, iOS **1.0**.
Scope: agreed UK marketing changes, subsequent U.S. name/subtitle edit, U.S. research recommendations, uploaded media, website deployment and documentation consistency.

**Result: UK marketing implementation passes; U.S. alignment and documentation reconciliation remain incomplete.**

**Closure — subsequent authorised U.S. update, 27 September 2026:** findings
1–5 below are resolved by reconciled canonical metadata, the saved U.S. privacy
URL and version copy, four new ordered screenshots, and updated CLAUDE/V2/listing
records. The marketing records are included in the completion commit for finding
6. [Fresh verification](2026-09-27-us-update-verification.json) confirms matching
metadata and media; the final metadata dry run has zero changes. Original findings
and audit evidence below are historical. Country availability, build selection
and later U.S. product readiness remain separate release work.

This audit made no remote changes. Only this report and its [evidence snapshot](2026-09-27-marketing-audit-evidence.json) were added. It is not a full binary, authentication, privacy-disclosure or release-readiness audit.

## Findings to address

### 1. Local metadata would undo the owner's U.S. name/subtitle changes

App Store Connect correctly contains **OurPantry: Grocery List** and **Shared groceries, remembered**. However, `metadata/app-info/en-US.json` still contains **OurPantry: Family Groceries** and **Shared lists. Fewer forgotten.**

A fresh `asc metadata push --dry-run` planned exactly those two reversions, with no other changes or deletions. **Reconcile this local file before any future metadata push.** The dry run was not applied.

Related records are stale: `CLAUDE.md`, the application record in `docs/V1_MARKETING_PACK.md`, and the current-status portion of `docs/APP_STORE_LISTING.md` still say the U.S. copy remains unchanged. Preserve dated history, but add the verified owner changes as current state.

### 2. U.S. privacy-policy URL is not populated

Both the canonical metadata pull and direct app-info-localisation API read return no `privacyPolicyUrl` for **en-US**. The UK field is correctly set to **https://ourpantry.app/privacy**, and that page opens in the browser.

The U.S. description contains a privacy link, but that does not populate the dedicated field. Set the same existing policy URL for en-US and verify a fresh read. This is a pre-existing omission; no evidence links it to the owner's rename. The metadata validator reports zero issues despite this omission, so its success is not evidence that every release field is complete.

### 3. U.S. version copy has not yet been aligned with the research

Only the U.S. name and subtitle changed. These version-level fields still match the older local record:

- Description: 1,429 characters, starting with shared-list messaging, followed by Quick check and Pantry. It states GBP and account requirements, but does not explicitly state the current two-member limit or iPhone scope.
- Keywords: `budget,restock,household,reminders,receipt,spending,checklist,couples,supermarket` (81 characters).
- Promotional text: absent from the returned record.

The [U.S. research proposal](2026-09-27-astro-us-research.md) recommends a regular-purchase-first description, U.S. everyday wording and the 80-character keyword draft `family,household,reminders,receipt,spending,budget,checklist,couples,weekly,food`. Review and apply that remainder as one coherent update, keeping the GBP limitation until USD actually works. These were recommendations, not changes already applied or a previously approved complete U.S. pack.

### 4. U.S. screenshots retain the older captions and order

The U.S. files still match the earlier local renders exactly, in **Shop → Quick check → Pantry → Spending** order. The UK uses the approved **Pantry → Quick check → Shop → Spending** order and new captions.

There is no media upload failure. To unify the story, prepare U.S. caption renders and reorder the four screenshots; use “grocery list” for the shared-list caption. Retain authentic GBP UI until the app supports USD. The identical approved preview can remain in both locales. The U.S. media update was not performed during this audit.

### 5. U.S. findings have not reached the main V2 handoff documents

The U.S. research and launch dependencies are saved in `docs/research/2026-09-27-astro-us-research.md`, but `CLAUDE.md` and `docs/V2_REDESIGN_BRIEF.md` still reference only the UK research. The consolidated brief still describes the original listing direction as something to prepare; it lacks a current-status note linking the applied UK pack and U.S. owner edits.

Add the U.S. research reference, the two-title/shared-subtitle decision demonstrated by the saved fields, and explicitly proposed U.S. launch acceptance criteria. Keep later U.S. rollout separate from the approved UK-first scope. Code still defaults to GBP/en-GB/Europe-London in `lib/formatters.ts`, UK calendar boundaries in `lib/ukCalendar.ts`, and GB/GBP/en-GB household setup in `convex/restocks.ts`.

### 6. App-repository records are not all committed or pushed

The consolidated V2 brief was committed on local main in **d55c17e**. Local main reports one commit ahead of its origin tracking ref. The newer marketing documentation, Goldie configuration, canonical metadata and U.S. research remain modified or untracked. This audit does not claim a fresh app-repository remote comparison; only the website remote was queried directly.

After reconciliation, commit the current records together so future work does not depend on one working directory. Website changes are already committed and pushed, as verified below.

## Verified passes

| Area | Evidence |
| --- | --- |
| UK name/subtitle | OurPantry: Shopping List (24); Shared groceries, remembered (28) |
| U.S. name/subtitle | OurPantry: Grocery List (23); Shared groceries, remembered (28) |
| UK version copy | Exact match to canonical local JSON: 1,695-character description, 88-character keywords, 143-character promotional text, support/marketing URLs |
| Metadata format | Fresh pull: 4 files; validation valid, 0 errors, 0 warnings. This does not cover all omissions or release requirements. |
| UK screenshots | Four 1320×2868 files, correct order, all COMPLETE, all checksums match local UK renders |
| U.S. screenshots | Four 1320×2868 files, all COMPLETE, all checksums match the earlier local U.S. renders |
| Both previews | COMPLETE; both match the retained approved local video, MD5 bb12ec0b7f01703d229207e3dc2856a4 |
| Website Git | Clean working tree; local commit and fresh remote main both 47697badda05939fcf0959bf69ec144ab47b9c33 |
| Live homepage | Correct title, description and regular-purchase headline; three consistent iPhone-tester CTAs; shared shopping before spending; nine FAQs |
| Hero note | `.hero__copy .cta__note` absent on the deployed homepage, as requested |
| Website scope | UK/two-member/account limitations retained at the closing CTA; GBP and optional spending remain clear |
| Destination pages | Support, privacy and terms opened successfully in the browser; tester links still use the intended support email action |
| Public release | Version remains PREPARE_FOR_SUBMISSION; no build selected. No submission or release performed. |

The website HTTP clients returned 403 or could not fetch the page; normal browser inspection succeeded. This is recorded as a verification-method limitation, not evidence the website is down. The earlier 389-test pass belongs to the deployment record; no website code changed, so the suite was not rerun. Uploaded asset verification used fresh API state and matching checksums to the previously approved files; it did not repeat video playback or claim a new visual approval.

## Release work remains separate

The availability CLI reports **no availability configured**. No UK-only country selection has therefore been verified as saved. A release still needs an explicit territory decision and a selected, verified build. The returned release type is **AFTER_APPROVAL**, which is a setting to review before submission, not evidence a release is currently pending.

Existing review-access, age-rating, privacy-disclosure and other preflight tasks in `docs/APP_STORE_LISTING.md` are not cleared by this marketing audit. Keep the tester CTA until availability is actually confirmed. Before U.S. rollout, validate USD storage/display, receipt totals, local calendar/reminder behaviour and truthful U.S. screenshots.

## Recommended completion order

1. Reconcile the U.S. local name/subtitle and current-state documentation to prevent accidental rollback.
2. Populate and verify the existing privacy-policy URL for en-US.
3. Finalise the remaining U.S. description, keywords, promotional text and screenshot captions/order together.
4. Link the U.S. research and later launch requirements into the V2 handoff without silently approving new implementation scope.
5. Commit the reconciled app-repository records; leave release submission and territory selection to the release task.
