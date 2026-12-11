import type { Id } from "@/convex/_generated/dataModel";
import type { CurrencyCode } from "./markets";

export interface OfflineScope {
  clerkUserId: string;
  householdId: Id<"households">;
}

interface ItemReference {
  listId: Id<"lists">;
  itemId?: Id<"items">;
  clientId?: string;
}

interface ItemDetails {
  name?: string;
  quantity?: number;
  unit?: string;
  notes?: string;
  category?: string;
  estimatedPricePence?: number;
  /**
   * The currency a price was typed in, sent with the price. None means pounds,
   * which is also how prices queued by older builds replay (D6).
   */
  expectedCurrencyCode?: CurrencyCode;
}

type ItemUpdates = Omit<ItemDetails, "estimatedPricePence"> & {
  estimatedPricePence?: number | null;
};

type RestockDecision =
  | "add"
  | "still_have_some"
  | "not_this_time"
  | "stop_tracking";

type RestockDecisionArgs = {
  householdProductId: Id<"householdProducts">;
  operationId: string;
} & (
  | {
      decision: "add";
      // null explicitly requests an active shop, creating one if needed.
      expectedActiveListId: Id<"lists"> | null;
    }
  | {
      decision: Exclude<RestockDecision, "add">;
      expectedActiveListId?: never;
    }
);

/** A queued restock Add that was not applied, because the Next shop changed. */
export interface RestockConflict {
  id: string;
  scope: OfflineScope;
  occurredAt: number;
  type: "restocks.active_list_changed";
  householdProductId: Id<"householdProducts">;
  intendedListId?: Id<"lists">;
}

/**
 * A queued item write that was applied without its price, because the price
 * was typed in another currency. The item is referenced as its write was.
 */
export interface PriceCurrencyNotice {
  id: string;
  scope: OfflineScope;
  occurredAt: number;
  type: "items.price_currency_changed";
  listId: Id<"lists">;
  itemId?: Id<"items">;
  clientId?: string;
}

/** What replay leaves for the person to see; stored per scope. */
export type OfflineConflict = RestockConflict | PriceCurrencyNotice;

/** Whether a conflict's operation was not applied, which counts as a failed sync. */
export function isUnappliedConflict(conflict: OfflineConflict): boolean {
  return conflict.type === "restocks.active_list_changed";
}

/** Whether a price notice is about this item, however its write referred to it. */
export function priceNoticeMatchesItem(
  notice: PriceCurrencyNotice,
  item: { _id: string; clientId?: string },
): boolean {
  return (
    (notice.clientId !== undefined && notice.clientId === item.clientId) ||
    (notice.itemId !== undefined && notice.itemId === item._id)
  );
}

export class OfflineTerminalConflictError extends Error {
  constructor(
    readonly conflictType: RestockConflict["type"],
  ) {
    super(conflictType);
    this.name = "OfflineTerminalConflictError";
  }
}

export interface ShopCompletionItemSnapshot {
  itemId?: Id<"items">;
  clientId?: string;
  isCompleted: boolean;
}

interface ShopCompletionArgs {
  householdId: Id<"households">;
  listId: Id<"lists">;
  operationId: string;
  sessionDate: number;
  items: ShopCompletionItemSnapshot[];
}

export type OfflineOperation =
  | {
      id: string;
      scope: OfflineScope;
      queuedAt: number;
      retryCount?: number;
      type: "items.add";
      args: ItemDetails & {
        listId: Id<"lists">;
        clientId: string;
        name: string;
      };
    }
  | {
      id: string;
      scope: OfflineScope;
      queuedAt: number;
      retryCount?: number;
      type: "items.setCompleted";
      args: ItemReference & { isCompleted: boolean };
    }
  | {
      id: string;
      scope: OfflineScope;
      queuedAt: number;
      retryCount?: number;
      type: "items.update";
      args: ItemReference & ItemUpdates;
    }
  | {
      id: string;
      scope: OfflineScope;
      queuedAt: number;
      retryCount?: number;
      type: "items.remove";
      args: ItemReference;
    }
  | {
      id: string;
      scope: OfflineScope;
      queuedAt: number;
      retryCount?: number;
      type: "restocks.decide";
      args: RestockDecisionArgs;
    }
  | {
      id: string;
      scope: OfflineScope;
      queuedAt: number;
      retryCount?: number;
      type: "sessions.complete";
      args: ShopCompletionArgs;
    };

export type NewOfflineOperation =
  | {
      type: "items.add";
      args: ItemDetails & {
        listId: Id<"lists">;
        clientId: string;
        name: string;
      };
    }
  | {
      type: "items.setCompleted";
      args: ItemReference & { isCompleted: boolean };
    }
  | { type: "items.update"; args: ItemReference & ItemUpdates }
  | { type: "items.remove"; args: ItemReference }
  | {
      type: "restocks.decide";
      args: RestockDecisionArgs;
    }
  | {
      type: "sessions.complete";
      args: ShopCompletionArgs;
    };

type OperationArgs<TType extends OfflineOperation["type"]> = Extract<
  OfflineOperation,
  { type: TType }
>["args"];

export interface OfflineOperationAdapter {
  addItem(args: OperationArgs<"items.add">): Promise<unknown>;
  setCompleted(args: OperationArgs<"items.setCompleted">): Promise<unknown>;
  updateItem(args: OperationArgs<"items.update">): Promise<unknown>;
  removeItem(args: OperationArgs<"items.remove">): Promise<unknown>;
  decideRestock(args: OperationArgs<"restocks.decide">): Promise<unknown>;
  completeShop(args: OperationArgs<"sessions.complete">): Promise<unknown>;
  recalculateReminders(): Promise<unknown>;
}

/** What an applied operation changed from what was queued. */
export interface OfflineOperationOutcome {
  /** The item was saved, but without a price typed in another currency. */
  priceDropped?: true;
}

function itemWriteOutcome(result: unknown): OfflineOperationOutcome {
  return typeof result === "object" &&
    result !== null &&
    "priceDropped" in result &&
    result.priceDropped === true
    ? { priceDropped: true }
    : {};
}

export async function executeOfflineOperation(
  operation: OfflineOperation,
  adapter: OfflineOperationAdapter,
): Promise<OfflineOperationOutcome> {
  switch (operation.type) {
    case "items.add":
      return itemWriteOutcome(await adapter.addItem(operation.args));
    case "items.setCompleted":
      await adapter.setCompleted(operation.args);
      return {};
    case "items.update":
      return itemWriteOutcome(await adapter.updateItem(operation.args));
    case "items.remove":
      await adapter.removeItem(operation.args);
      return {};
    case "restocks.decide":
      if (
        operation.args.decision === "add" &&
        operation.args.expectedActiveListId === undefined
      ) {
        // Legacy queued Adds did not record which list the household approved.
        // Dropping them into today's Next shop would be an unsafe guess.
        throw new OfflineTerminalConflictError(
          "restocks.active_list_changed",
        );
      }
      await adapter.decideRestock(operation.args);
      await adapter.recalculateReminders();
      return {};
    case "sessions.complete":
      await adapter.completeShop(operation.args);
      await adapter.recalculateReminders();
      return {};
  }
}

export function scopesMatch(a: OfflineScope, b: OfflineScope): boolean {
  return (
    a.clerkUserId === b.clerkUserId && a.householdId === b.householdId
  );
}

export function getOfflineQueueStorageKey(scope: OfflineScope): string {
  return `offline:queue:${encodeURIComponent(scope.clerkUserId)}:${scope.householdId}`;
}

export function getOfflineConflictStorageKey(scope: OfflineScope): string {
  return `offline:conflicts:${encodeURIComponent(scope.clerkUserId)}:${scope.householdId}`;
}

export function appendOfflineOperation(
  queue: OfflineOperation[],
  operation: OfflineOperation,
  inFlightOperationIds: ReadonlySet<string> = new Set(),
): OfflineOperation[] {
  if (operation.type === "items.remove" && operation.args.clientId) {
    const hasInFlightAdd = queue.some(
      (entry) =>
        scopesMatch(entry.scope, operation.scope) &&
        entry.type === "items.add" &&
        entry.args.listId === operation.args.listId &&
        entry.args.clientId === operation.args.clientId &&
        inFlightOperationIds.has(entry.id),
    );
    const hasCancellableAdd = queue.some(
      (entry) =>
        scopesMatch(entry.scope, operation.scope) &&
        entry.type === "items.add" &&
        entry.args.listId === operation.args.listId &&
        entry.args.clientId === operation.args.clientId &&
        !inFlightOperationIds.has(entry.id),
    );

    if (hasCancellableAdd && !hasInFlightAdd) {
      return queue.filter(
        (entry) =>
          !(
            scopesMatch(entry.scope, operation.scope) &&
            entry.type !== "restocks.decide" &&
            entry.type !== "sessions.complete" &&
            entry.args.listId === operation.args.listId &&
            entry.args.clientId === operation.args.clientId
          ),
      );
    }
  }

  return [...queue, operation].sort((a, b) => a.queuedAt - b.queuedAt);
}

export function getReplayOperations(
  queue: OfflineOperation[],
  scope: OfflineScope,
): OfflineOperation[] {
  return queue
    .filter((operation) => scopesMatch(operation.scope, scope))
    .sort((a, b) => a.queuedAt - b.queuedAt);
}

export async function replayOfflineOperations(
  operations: OfflineOperation[],
  execute: (
    operation: OfflineOperation,
  ) => Promise<OfflineOperationOutcome | void>,
  shouldContinue: () => boolean = () => true,
): Promise<{
  success: number;
  failed: number;
  conflicts: OfflineConflict[];
  remaining: OfflineOperation[];
}> {
  let success = 0;
  const conflicts: OfflineConflict[] = [];

  for (let index = 0; index < operations.length; index += 1) {
    const operation = operations[index];
    if (!shouldContinue()) {
      return {
        success,
        failed: 0,
        conflicts,
        remaining: operations.slice(index),
      };
    }

    try {
      const outcome = await execute(operation);
      success += 1;
      if (
        outcome?.priceDropped &&
        (operation.type === "items.add" || operation.type === "items.update")
      ) {
        // Applied without the price: say so, and carry on with later work.
        conflicts.push({
          id: operation.id,
          scope: operation.scope,
          occurredAt: Date.now(),
          type: "items.price_currency_changed",
          listId: operation.args.listId,
          ...("itemId" in operation.args && operation.args.itemId
            ? { itemId: operation.args.itemId }
            : {}),
          ...(operation.args.clientId
            ? { clientId: operation.args.clientId }
            : {}),
        });
      }
    } catch (error) {
      if (
        error instanceof OfflineTerminalConflictError &&
        operation.type === "restocks.decide" &&
        operation.args.decision === "add"
      ) {
        conflicts.push({
          id: operation.id,
          scope: operation.scope,
          occurredAt: Date.now(),
          type: error.conflictType,
          householdProductId: operation.args.householdProductId,
          intendedListId: operation.args.expectedActiveListId ?? undefined,
        });
        continue;
      }
      return {
        success,
        failed: 1,
        conflicts,
        remaining: [
          {
            ...operation,
            retryCount: (operation.retryCount ?? 0) + 1,
          },
          ...operations.slice(index + 1),
        ],
      };
    }
  }

  return { success, failed: 0, conflicts, remaining: [] };
}

export function removeScopeOperations(
  queue: OfflineOperation[],
  scope: OfflineScope,
): OfflineOperation[] {
  return queue.filter((operation) => !scopesMatch(operation.scope, scope));
}

export function createOfflineId(prefix: string): string {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 11)}`;
}

export function createOfflineOperation(
  scope: OfflineScope,
  operation: NewOfflineOperation,
): OfflineOperation {
  return {
    ...operation,
    id: createOfflineId("operation"),
    scope,
    queuedAt: Date.now(),
    retryCount: 0,
  } as OfflineOperation;
}
