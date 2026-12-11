import { ConvexError } from "convex/values";

/**
 * Shown when a budget or trip total was typed while the screen showed a
 * currency other than the household's. A ConvexError keeps its data in
 * production, where a plain Error's message is redacted.
 */
export const CURRENCY_MISMATCH_MESSAGE =
  "This amount was entered in a different currency. Check it and save again.";

/**
 * The server's refusal of an amount typed in another currency, or null for any
 * other failure, which keeps the screen's own message.
 */
export function currencyRefusalMessage(error: unknown): string | null {
  return error instanceof ConvexError && error.data === CURRENCY_MISMATCH_MESSAGE
    ? CURRENCY_MISMATCH_MESSAGE
    : null;
}
