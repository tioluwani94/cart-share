import {
  priceNoticeMatchesItem,
  type PriceCurrencyNotice,
} from "./offlineQueue";

interface NoticeItem {
  _id: string;
  clientId?: string;
  name: string;
  estimatedPricePence?: number;
}

/**
 * One notice naming the items saved without a price that was typed in another
 * currency, while they are still on the list and still have no price.
 */
export function getPriceCurrencyNotice(
  items: readonly NoticeItem[],
  notices: readonly PriceCurrencyNotice[],
): string | null {
  const names = items
    .filter(
      (item) =>
        item.estimatedPricePence === undefined &&
        notices.some((notice) => priceNoticeMatchesItem(notice, item)),
    )
    .map((item) => item.name);
  if (names.length === 0) return null;
  if (names.length === 1) {
    return `${names[0]} was saved without its price, which was entered in a different currency. Add the price again.`;
  }
  return `Some prices were entered in a different currency, so these items were saved without them: ${names.join(", ")}. Add the prices again.`;
}
