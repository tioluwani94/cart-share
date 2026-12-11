import type { Id } from "@/convex/_generated/dataModel";
import { useMemo } from "react";
import { getPriceCurrencyNotice } from "./priceCurrencyNotice";
import { summarizeShoppingList } from "./shoppingList";
import { useCachedItems } from "./useCachedQuery";
import { useOfflineItems } from "./useOfflineItems";

/**
 * Shared shopping-list interface for planning and in-store screens.
 * Cached data, optimistic offline actions, and derived totals stay consistent
 * regardless of which route presents the list.
 */
export function useShoppingList(
  listId: Id<"lists">,
  householdId?: Id<"households">,
) {
  const actions = useOfflineItems(listId, householdId);
  const {
    data: items,
    isFromCache,
    isLoading,
  } = useCachedItems(listId, actions.queue);
  const summary = useMemo(() => summarizeShoppingList(items ?? []), [items]);
  const priceNotice = useMemo(
    () => getPriceCurrencyNotice(items ?? [], actions.priceNotices),
    [actions.priceNotices, items],
  );

  return {
    items,
    isFromCache,
    isLoading,
    ...summary,
    ...actions,
    priceNotice,
  };
}
