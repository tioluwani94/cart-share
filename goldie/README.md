# OurPantry App Store assets

Apple App Store only. Goldie 0.3.1 supplies the CLI and bundled Argent driver;
no mobile-app dependencies were added. Run every command from the app repo root.

## U.S. marketing update — 27 September 2026

Use `goldie/goldie.us.config.ts` for U.S. renders. It reuses the UK scene order,
layouts and raw V1 captures, reads current U.S. store copy from `metadata/`, and
uses **One grocery list, together** on the shared Shop image. The four headlines
are Remember your regulars → Check what you need → One grocery list, together
→ See what you spent. Genuine GBP amounts and the approved preview are retained.

Ran `frame`, `manifest`, and `verify` only. All four opaque 1320×2868 PNGs were
visually inspected and uploaded to U.S. localisation
`b0d9dc2e-fb50-4fd4-baa3-122943474d1a`, screenshot set
`26bfd425-fd74-4f5d-8c7d-3e2f9b42b25c`, with `IPHONE_69` (API `APP_IPHONE_67`).
Fresh read-back confirmed the new order, `COMPLETE` state and all checksums.
U.S. preview ID `cec90f27-980d-45b0-9b69-9bf13ae37917` remains unchanged and
`COMPLETE`; its MD5 is `bb12ec0b7f01703d229207e3dc2856a4`.

The previous U.S. PNGs are retained locally under
`out/backups/us-before-2026-09-27/screenshots/`. All generated media and backups
are ignored by Git. Configuration and source flows remain tracked. Do not run
capture or preview for caption-only changes. The UK files were not regenerated.

```sh
GOLDIE_CONFIG="$PWD/goldie/goldie.us.config.ts" npx -y goldie@0 frame
GOLDIE_CONFIG="$PWD/goldie/goldie.us.config.ts" npx -y goldie@0 manifest
GOLDIE_CONFIG="$PWD/goldie/goldie.us.config.ts" npx -y goldie@0 verify
```

The studio manifest now shows the U.S. variant. Run `manifest` with the UK
configuration to switch its displayed listing back to UK; do not rebuild the
approved video to switch locales. [Read-back evidence](../docs/research/2026-09-27-us-update-verification.json).

## UK marketing update — 27 September 2026

The [approved marketing pack](../docs/V1_MARKETING_PACK.md) is applied to the
Goldie configuration. The current render target is **en-GB**, with this order:

1. Pantry — **Remember your regulars**
2. Quick check — **Check what you need**
3. Shop — **One shopping list, together**
4. Spending — **See what you spent**

Existing raw captures, artwork and per-scene layouts were retained. All four
new opaque 1320×2868 PNGs were visually reviewed and passed `goldie verify`.
Outputs: `out/screenshots/iphone-6.9/en-GB/`. The previous en-US files remain.

The approved preview was copied to `out/previews/iphone-6.9/en-GB/preview.mp4`;
`goldie preview` was **not** run. SHA-256 remains
`8ff31c68d27d410ec74c3c581b5e37b440b25d7def9277494a7596435e9b7134`.
It passes H.264, 886×1920, 30 fps, AAC 48 kHz and 17-second duration checks.

All four new screenshots and the retained preview are uploaded to version 1.0's
UK localisation `ca4ef6cf-ca57-447d-9862-e7a42d39f618`, using CLI device alias
`IPHONE_69` (API screenshot type `APP_IPHONE_67`, preview type `IPHONE_67`).
Read-back verified screenshot order, matching file checksums, and `COMPLETE`
processing for all five assets. No U.S. asset was replaced. No public review or
release was submitted. The prior U.S. playback inspection below remains the
visual playback evidence for this unchanged preview; the UK copy was verified
through processing state and matching checksum.

Run `frame`, then `manifest`, then `verify` for future caption-only changes.
Never use `all` or `preview` merely to update captions: they would overwrite
the approved trimmed video. The dated history below describes the original set.

## Capture gate — verified 8 September 2026

Do not publish or upload captures until all of these are verified:

- The local **Release** simulator build uses development, not production.
- It is signed into the owner-approved demo account, with the fictional
  **The Parkers** household and sample groceries/spending.
- The owner completed the development Clerk profile update; the app now shows
  **Alex Parker** with a generic avatar and no personal profile photo.
  CartStart was the old application name; the approved rename to OurPantry is saved.
  Do not change any production user, login email or authentication credentials.
- Reinstalling the app retains the intended login, or the owner signs back into
  the demo account. Goldie reinstalls the app: an already signed-in simulator is
  not proof that automated capture will stay signed in. Never add an auth bypass.
- The sample household still has three due regulars, eight Shop items (two
  checked), and the sample spending data. Flows assert visible fixture content
  and deliberately do not consume Quick Check decisions.

The sample dates are September 2026. For a later run, ask the owner before
refreshing the development fixtures, then update date-sensitive selectors if
needed. Never seed or reset production for marketing captures.

## Pipeline

The configuration discovers the newest OurPantry Release simulator artifact
under Xcode DerivedData. Verify the printed path before capture; build Release
locally with the repository's iOS workflow if it is absent or stale.

```sh
GOLDIE_CONFIG="$PWD/goldie/goldie.config.ts" npx -y goldie@0 doctor
GOLDIE_CONFIG="$PWD/goldie/goldie.config.ts" npx -y goldie@0 capture
GOLDIE_CONFIG="$PWD/goldie/goldie.config.ts" npx -y goldie@0 frame
GOLDIE_CONFIG="$PWD/goldie/goldie.config.ts" npx -y goldie@0 manifest
GOLDIE_CONFIG="$PWD/goldie/goldie.config.ts" npx -y goldie@0 studio --no-open
```

Run video rendering separately, then refresh the studio at localhost:4321:

```sh
GOLDIE_CONFIG="$PWD/goldie/goldie.config.ts" npx -y goldie@0 preview
GOLDIE_CONFIG="$PWD/goldie/goldie.config.ts" npx -y goldie@0 manifest
GOLDIE_CONFIG="$PWD/goldie/goldie.config.ts" npx -y goldie@0 verify
```

Review every image and clip visually for private data, clipping, transient
loading indicators, copy legibility and correct screen content. Verification
checks output format; it does not guarantee Apple acceptance or ASO performance.

## Intended output

- Four 1320×2868, opaque PNGs: shared Shop, Quick Check, Pantry, Spending.
- One plain native 15–30-second preview: Plan → Shop → Pantry. No captions,
  simulated interaction, device framing or recording watermark in the video.
- Generated output is ignored under `goldie/out/`.
- Store ratings in the studio are explicitly unrated placeholders. The 4+ label
  is not evidence of a completed App Store Connect age-rating questionnaire.
- The owner confirmed iPhone-only support. Expo and native iOS now exclude
  native iPad support. Build 7 predates this correction: a replacement binary
  with `UIDeviceFamily = [1]` must be verified and selected before review.
  iPad captures are no longer planned. iOS may still offer iPhone compatibility
  mode on iPad; this is not a separate tablet UI or a fabricated hardware restriction.

## Validation — 8 September 2026

Goldie's doctor passes every check. Capture completed all four screenshots and
three preview segments on iPhone 17 Pro Max, with authentication retained across
reinstallation. The fictional household and anonymous avatar were visually
verified. One capture failed with an Argent ViewInspector timeout; the retry
completed successfully without changing the app or authentication.

Four framed 1320×2868 PNGs were rendered and visually checked. Goldie's initial
29.4-second preview passed format checks but contained startup and recorder
idle frames. The final 17-second edit removes those portions without adding
simulated UI, framing or captions. Goldie verifies H.264, 886×1920, 30 fps,
AAC at 48 kHz, and the permitted duration/file size. Raw recordings remain intact.
The owner approved all four screenshots and the final preview on 8 September
2026. All five assets are uploaded to App Store Connect's English (U.S.) 6.9-inch
slot; the 6.5-inch slot inherits them. Reloading Media Manager confirmed four
screenshots in Shop → Quick Check → Pantry → Spending order and one preview.
Apple processing completed: the App Store Connect player was verified advancing
and reaching the end at 17.066666 seconds without a media error. Nothing has been
submitted for public review or release.
View the local assets at
**http://localhost:4322** (4321 is occupied by the landing page).

The owner's saved Studio adjustment was `sceneLayouts.pantry = classic`;
the existing PNG predated that adjustment. Quick Check and Pantry now explicitly
use `layout: 'classic'` in `goldie.config.ts`, so the choice survives re-renders
and does not depend on a Studio-only override. Re-rendered and replaced only the
Pantry upload; its centered layout and final position were verified after reload.
SHA-256 for the other three screenshots and the preview remained unchanged.

For this capture only, the final edit uses the following real-recording ranges:
`preview-check.mp4` 5.5–10.5 s, `preview-shop.mp4` 1.5–7 s, and
`preview-pantry.mp4` 1–7.5 s. These ranges must be reviewed again after any
recapture; do not apply them blindly. Running `goldie preview` replaces this edit
with the full raw assembly. Re-run `manifest` and `verify` after editing.

Goldie's doctor flagged Argent's global `video-watermark` setting. It was disabled
for this approved workflow; this changes recorder decoration, not the app. The
setting can be restored afterwards with `argent enable video-watermark`.
