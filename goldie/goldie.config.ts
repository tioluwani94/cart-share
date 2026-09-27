import { existsSync, readdirSync, statSync } from 'node:fs';
import { homedir } from 'node:os';
import { join, resolve } from 'node:path';

// Run Goldie from the repository root. No app dependencies or auth overrides
// are needed: captures use the signed-in development demo account.
const appRoot = process.cwd();
const derivedData = join(homedir(), 'Library/Developer/Xcode/DerivedData');
const builds = existsSync(derivedData)
  ? readdirSync(derivedData)
      .filter((name) => /^(CartShare|OurPantry)-/.test(name))
      .map((name) => join(derivedData, name, 'Build/Products/Release-iphonesimulator/OurPantry.app'))
      .filter((path) => existsSync(path))
      .sort((a, b) => statSync(b).mtimeMs - statSync(a).mtimeMs)
  : [];

export default {
  appRoot,
  appPath: builds[0] ?? resolve(appRoot, 'build/Release-iphonesimulator/OurPantry.app'),
  bundleId: 'app.ourpantry',
  devices: ['iphone-6.9'],
  locales: ['en-GB'],
  appearance: 'light',
  frame: { variant: '17-pro-silver' },
  theme: {
    background: 'linear-gradient(155deg, #FFF5EE 0%, #FAF8F3 55%, #F0F7F5 100%)',
    headlineColor: '#1D1D1B',
    subheadColor: '#5F6059',
    fontFamily: '"DM Sans", system-ui, sans-serif',
    copyHeightRatio: 0.23,
    deviceWidthRatio: 0.86,
    template: ['hero', 'classic', 'offset', 'classic'],
    layout: 'classic',
  },
  store: {
    name: 'OurPantry: Shopping List',
    subtitle: { 'en-GB': 'Shared groceries, remembered' },
    developer: 'Tioluwani Kolawole',
    category: 'Shopping',
    // Studio placeholders only, not claims of public reviews or approved rating.
    rating: 0,
    ratingCount: 'Not yet rated',
    ageRating: '4+',
    price: 'Free',
    description: {
      'en-GB': "Remember your regulars before the next shop. OurPantry brings the things you buy often, your shared shopping list and grocery spending into one place for you and your partner.\n\nREMEMBER THE THINGS YOU BUY OFTEN\nChoose the products you want help remembering. Completed shops help OurPantry notice possible regulars for you to review. You decide which ones to track, adjust their reminder timing, and pause them whenever you like.\n\nGIVE YOUR REGULARS A QUICK CHECK\nBefore shopping, review what you may need. Still have it? Need this? Not sure? You choose what goes on the list. Suggestions are based on approximate buying patterns, not a live count of what is left in your kitchen.\n\nONE SHOPPING LIST, TOGETHER\nAdd what you need and check it off as you shop. You and your partner share the same list, with changes kept in sync. Core shopping-list actions work offline and sync when you reconnect. Create separate lists for other shops and occasions.\n\nPLAN YOUR NEXT SHOP\nChoose a date, time and shopping mode so you both know the plan. For an online shop, copy or share your list to use alongside your order.\n\nSEE WHAT YOU SPENT\nEnter a shop total or scan a receipt to read the total, then check or edit the amount before saving. Review recent trips and monthly grocery spending, with an optional monthly budget. Budgets and totals currently use British pounds (GBP).\n\nON YOUR TERMS\nNotifications and usage analytics are optional. Manage your preferences or delete your account in Settings.\n\nDesigned for iPhone. An account is required. Each household currently supports two members.\n\nSupport: https://ourpantry.app/support\nPrivacy: https://ourpantry.app/privacy\nTerms: https://ourpantry.app/terms",
    },
  },
  scenes: [
    {
      kind: 'screenshot', id: 'pantry', flow: 'store-03-pantry',
      layout: 'classic',
      headline: { 'en-GB': 'Remember your regulars' },
      subhead: { 'en-GB': 'Keep the things you buy often in one place.' },
    },
    {
      kind: 'screenshot', id: 'quick-check', flow: 'store-02-quick-check',
      layout: 'classic',
      headline: { 'en-GB': 'Check what you need' },
      subhead: { 'en-GB': 'Still have it? Need it? You decide.' },
    },
    {
      kind: 'screenshot', id: 'shared-shop', flow: 'store-01-shop',
      layout: 'hero',
      headline: { 'en-GB': 'One shopping list, together' },
      subhead: { 'en-GB': 'Add at home. Check off as you shop.' },
    },
    {
      kind: 'screenshot', id: 'spending', flow: 'store-04-spending',
      layout: 'classic',
      headline: { 'en-GB': 'See what you spent' },
      subhead: { 'en-GB': 'Review your trips and monthly grocery budget.' },
    },
    {
      kind: 'preview', id: 'preview',
      segments: [
        { id: 'check', flow: 'store-preview-01-check', holdSeconds: 1 },
        { id: 'shop', flow: 'store-preview-02-shop', holdSeconds: 1 },
        { id: 'pantry', flow: 'store-preview-03-pantry', holdSeconds: 1 },
      ],
    },
  ],
};
