import { ConvexError } from "convex/values";
import { CURRENCY_MISMATCH_MESSAGE } from "../lib/currencyRefusal";
import {
  currencyTypedIn,
  resolveHouseholdMarket,
  type StoredHouseholdMarket,
} from "../lib/markets";

export { CURRENCY_MISMATCH_MESSAGE };

/**
 * Whether an amount sent with `expectedCurrencyCode` (none means pounds) is in
 * the household's currency. A household's currency never changes (D3), so a
 * mismatch means the screen showed another currency, for example from a stale
 * cached household.
 */
export function isInHouseholdCurrency(
  household: StoredHouseholdMarket | null,
  expectedCurrencyCode: string | undefined,
): boolean {
  return (
    currencyTypedIn(expectedCurrencyCode) ===
    resolveHouseholdMarket(household).currencyCode
  );
}

/** Refuses a budget or total typed in another currency, before any write. */
export function requireHouseholdCurrency(
  household: StoredHouseholdMarket | null,
  expectedCurrencyCode: string | undefined,
): void {
  if (!isInHouseholdCurrency(household, expectedCurrencyCode)) {
    throw new ConvexError(CURRENCY_MISMATCH_MESSAGE);
  }
}
