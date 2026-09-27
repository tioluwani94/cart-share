# OurPantry - Claude Code Instructions

## V2 Planning and App Store Decisions

Agreed direction — **27 September 2026**:

- Complete a proper V2 redesign and validate the core journeys before application
  development. Start with [the consolidated V2 redesign brief](docs/V2_REDESIGN_BRIEF.md);
  [the V2 backlog](docs/V2_PRODUCT_BACKLOG.md) remains the feature-level scope and
  acceptance reference. Use [the Astro research](docs/research/2026-09-25-astro-research.md)
  for the dated UK discovery evidence and [U.S. research](docs/research/2026-09-27-astro-us-research.md)
  for U.S. vocabulary and later launch dependencies.
- Position OurPantry as a **shared shopping list that helps households remember
  regular purchases before the next shop**. Initial market: UK households,
  iPhone first. Preserve the brand while testing findability; an unrelated app
  uses OurPantry, so identify our app by App Store ID **6809059306**.
- English (U.K.) draft metadata was saved and read back on 27 September 2026
  for version **1.0**, with name **OurPantry: Shopping List**
  (24 characters) and subtitle **Shared groceries, remembered** (28 characters).
  The saved keyword field is `family,budget,restock,household,reminders,receipt,spending,checklist,couples,weekly,food`
  (88 ASCII bytes/characters). These remain hypotheses, not proven conversion
  winners. Canonical metadata is in `metadata/`; read Connect before future edits.
- English (U.S.) uses **OurPantry: Grocery List** (23 characters) and the same
  subtitle. Its keyword field is `family,household,reminders,receipt,spending,budget,checklist,couples,weekly,food`
  (80 characters). Keep one brand and regular-purchase story, with UK shopping-list
  and U.S. grocery-list language. Both locales use `https://ourpantry.app/privacy`.
  The U.S. description explicitly retains GBP, account, two-member and iPhone limits.
- Lead screenshot messaging in this order: **remember regulars → review what
  you need → shop together → see spending**. Prepare V1 marketing from existing
  V1 functionality and captures; keep V2 prototype assets and future claims separate.
- Keep account requirements, current two-member access, iPhone availability,
  and GBP spending clear. V1 receipt scanning confirms a **total**; do not claim
  automatic receipt line-item learning, exact stock/expiry tracking, automatic
  retailer baskets, or guaranteed savings.
- [The saved listing](docs/APP_STORE_LISTING.md) records the current UK and U.S.
  updates and preserves the older U.S. copy as dated history. Both locales follow
  Pantry → Quick check → Shop → Spending; retain the approved 17-second preview.
  Use `goldie/goldie.config.ts` for UK and `goldie/goldie.us.config.ts` for U.S.
  caption renders. Version 1.0 remains `PREPARE_FOR_SUBMISSION`; nothing was submitted
  for review or released. Check localisation and release state before future edits.
- [The approved V1 marketing pack](docs/V1_MARKETING_PACK.md) governs current
  copy. Website implementation belongs in the separate **ourpantry-web** project
  (`../ourpantry-web`), not this app. Keep the tester email route until public
  availability is verified. The website copy was deployed to `https://ourpantry.app` from website commit
  `47697ba` on 27 September 2026 after 389 tests passed. The hero helper note
  was removed at owner request. No launch messages were sent.
- Pantry versus Regulars, faster setup, and reminder wording are V2 prototype
  questions. No navigation rename, price change, paywall, or new feature is
  approved merely by the research. Keep pricing and packaging as hypotheses.
- U.S. rollout is later. Before launch, validate USD storage, budgets, receipt
  totals and display; U.S. dates, local reminder/month boundaries and daylight
  saving; then capture authentic U.S. UI. Do not simulate USD in screenshots.
  Country availability and build selection are separate release tasks; neither
  is configured by a metadata localisation update.
- Astro research uses stores **gb** and **us**, platform **iphone**, and temporary app ID
  **100**. Placeholder rankings are not real OurPantry rankings. Popularity and
  difficulty are relative dated indicators, not search counts or forecasts.

## Build Commands

- `pnpm start` - Start Expo development server
- `pnpm ios` - Run on iOS simulator
- `pnpm dlx convex dev` - Start Convex development server
- `pnpm dlx convex deploy` - Deploy Convex to production

## Code Style

- Use TypeScript for all files
- Use NativeWind (Tailwind) for styling, not StyleSheet
- Use `cn()` utility for combining classes
- Destructure imports when possible
- Use async/await, not .then() chains

## Project Patterns

- All screens in `app/` directory (Expo Router)
- Reusable UI components in `components/ui/`
- Convex functions in `convex/` directory
- Always validate auth in Convex queries/mutations
- Use FlashList for any list > 10 items
- Use MMKV for local caching, not AsyncStorage

## Testing

- Run `npx expo start` and test on iOS simulator
- Test offline by enabling Airplane Mode
- Verify real-time sync with two simulator instances

## Boundaries

- ✅ Always: Run typecheck before commits
- ✅ Always: Use Convex indexes for filtered queries
- ⚠️ Ask first: Adding new npm dependencies
- ⚠️ Ask first: Modifying Convex schema
- 🚫 Never: Store secrets in code (use environment variables)
- 🚫 Never: Skip auth validation in Convex functions

## Design System

### Color Palette
- **Primary**: Vibrant coral/salmon (#FF6B6B)
- **Secondary**: Soft teal (#4ECDC4)
- **Accent**: Sunny yellow (#FFE66D)
- **Neutrals**: Warm grays (not cold/clinical)
- **Backgrounds**: Off-white (#FAFAFA) light mode, rich charcoal (#1A1A2E) dark mode

### Typography
- Headings: `font-heading` (preloaded `Nunito_900Black`) for every screen, sheet, card, and empty-state heading
- Buttons: use the shared `Button`, which owns `Nunito_800ExtraBold`
- Body: Clean, highly legible sans-serif
- Numbers: Tabular figures for prices/quantities

Do not use a plain `font-bold` system face for heading-sized text. Body copy and compact labels remain in the platform system family. Short household/account forms should use `components/onboarding/OnboardingFormScreen.tsx` so the back control, 144 pt artwork, keyboard-safe content, and one-action footer stay consistent.

### Component Guidelines
- Cards: 16-20px padding, 12-16px border radius, subtle warm shadows
- Buttons: Minimum 48px touch targets, micro-animation on press
- Lists: Swipe actions with color-coded backgrounds, smooth reordering

### Keyboard and Bottom-Sheet Forms

- Use the shared `Input` and `AmountInput` for editable fields. Never place a raw React Native `TextInput` inside `GlassBottomSheet`.
- Use `GlassBottomSheetScrollView` for any sheet form that can approach the keyboard. It owns outside-tap pass-through, drag-to-dismiss, Gorhom integration, and automatic focused-field reveal after the keyboard takes space; do not replace or disable those defaults without a tested platform requirement.
- Single-line fields use Done/Return and dismiss on submit. A `returnKeyType="next"` is allowed only when `onSubmitEditing` focuses a real next field. Multiline fields keep Return for line breaks and use the shared iOS Done accessory to provide an explicit escape.
- Tapping outside a field, dragging its scroll surface, pressing Done/Return, closing the sheet, or navigating away must release the keyboard. Save/delete actions dismiss before mutating and must work on the first tap while a field is focused.
- UAT every editable sheet on a compact physical iPhone and Android device: focus the lowest field, confirm it remains visible, scroll while editing, tap empty content, press Done/Return, then close and reopen the sheet.

## Technology Stack

| Layer | Technology | Purpose |
|-------|------------|---------|
| Framework | React Native 0.76+ | Cross-platform mobile |
| Platform | Expo SDK 52+ | Development tooling, native APIs |
| Styling | NativeWind 4.2+ | Tailwind CSS for React Native |
| State/Backend | Convex | Real-time database, serverless functions |
| Authentication | Clerk | User auth, session management |
| Lists | FlashList 1.6+ | Performant list rendering |
| Local Storage | MMKV 3.x | Fast key-value cache |
| OCR | Google Cloud Vision v1 | Receipt text extraction |

## Project Structure

```
ourpantry/
├── app/                    # Expo Router screens
│   ├── (auth)/             # Auth flow screens
│   ├── (tabs)/             # Main app tabs (home, analytics, settings)
│   ├── list/[id].tsx       # List detail screen
│   └── scan-receipt.tsx    # Receipt camera
├── components/
│   ├── ui/                 # Reusable UI (Button, Card, Checkbox, Input)
│   ├── lists/              # List-specific (ListCard, ListItem, AddItemInput)
│   ├── analytics/          # Analytics components
│   └── layout/             # Layout (Header, OfflineIndicator)
├── convex/                 # Convex backend
│   ├── schema.ts           # Database schema
│   ├── users.ts            # User queries/mutations
│   ├── households.ts       # Household queries/mutations
│   ├── lists.ts            # List queries/mutations
│   ├── items.ts            # Item queries/mutations
│   ├── sessions.ts         # Shopping session functions
│   └── vision.ts           # OCR action
├── lib/                    # Utilities
│   ├── cn.ts               # Tailwind class utility
│   ├── useOfflineQueue.ts  # Offline mutation queue
│   └── useNetworkStatus.ts # Connectivity hook
├── hooks/                  # Custom hooks
└── constants/              # App constants
```

## Environment Variables

```
EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_...
EXPO_PUBLIC_CONVEX_URL=https://your-deployment.convex.cloud
CLERK_JWT_ISSUER_DOMAIN=https://verb-noun-00.clerk.accounts.dev
CLERK_WEBHOOK_SECRET=whsec_...
GOOGLE_CLOUD_VISION_API_KEY=...
```

## Key Implementation Patterns

### Convex Auth Validation
```typescript
const identity = await ctx.auth.getUserIdentity();
if (!identity) throw new Error("Not authenticated");
```

### Convex Index Usage
```typescript
.withIndex("by_household", (q) => q.eq("householdId", householdId))
```

### Offline Queue Pattern
1. Execute optimistic update (update local UI immediately)
2. Store the operation under its signed-in user and household scope
3. Identify offline-created items with a stable client ID
4. On network restore, replay FIFO using absolute intended values
5. Resolve conflicts by Convex server-arrival order; later applied writes win

### External API Calls (Actions)
For durable/background work:
1. Mutation receives user input
2. Mutation schedules action: `ctx.scheduler.runAfter(0, internal.vision.process, args)`
3. Action calls external API
4. Action calls internal mutation to store results

For immediate, transient user-facing results (such as receipt total
confirmation), an authenticated public action may call the external API
directly. It must authorize the referenced resource through an internal query
and return only the minimum non-sensitive result; raw provider output is never
returned to the client.

## Accessibility Requirements (iOS HIG)

- [ ] VoiceOver labels on all interactive elements
- [ ] Support Dynamic Type (200%+ text scaling)
- [ ] Minimum 44x44pt touch targets
- [ ] Color contrast: 4.5:1 for text, 3:1 for large text
- [ ] Respect Reduce Motion system setting
- [ ] Never convey information via color alone

## Performance Targets

| Metric | Target |
|--------|--------|
| App launch to interactive | < 2 seconds |
| List load time | < 500ms |
| Item add/check latency | < 100ms (optimistic) |
| Real-time sync latency | < 1 second |
| Receipt OCR processing | < 5 seconds |
| FlashList scroll | 60 FPS |
