import type { Id } from "@/convex/_generated/dataModel";
import type { PriceCurrencyNotice } from "./offlineQueue";
import { getPriceCurrencyNotice } from "./priceCurrencyNotice";

const scope = {
  clerkUserId: "clerk_1",
  householdId: "household_1" as Id<"households">,
};

function notice(item: { itemId?: string; clientId?: string }): PriceCurrencyNotice {
  return {
    id: `notice_${item.itemId ?? item.clientId}`,
    scope,
    occurredAt: 1,
    type: "items.price_currency_changed",
    listId: "list_1" as Id<"lists">,
    ...(item.itemId ? { itemId: item.itemId as Id<"items"> } : {}),
    ...(item.clientId ? { clientId: item.clientId } : {}),
  };
}

describe("the notice about items saved without their price", () => {
  it("names an edited item by its saved ID", () => {
    expect(
      getPriceCurrencyNotice(
        [{ _id: "item_rice", name: "Rice" }],
        [notice({ itemId: "item_rice" })],
      ),
    ).toBe(
      "Rice was saved without its price, which was entered in a different currency. Add the price again.",
    );
  });

  it("names an item added offline by the ID this phone gave it", () => {
    expect(
      getPriceCurrencyNotice(
        [{ _id: "item_server", clientId: "client_milk", name: "Milk" }],
        [notice({ clientId: "client_milk" })],
      ),
    ).toMatch(/^Milk was saved without its price/);
  });

  it("names items in the list's order and leaves out priced ones", () => {
    expect(
      getPriceCurrencyNotice(
        [
          { _id: "item_eggs", name: "Eggs" },
          { _id: "item_tea", name: "Tea" },
          { _id: "item_rice", name: "Rice", estimatedPricePence: 199 },
          { _id: "item_milk", clientId: "client_milk", name: "Milk" },
        ],
        [
          notice({ clientId: "client_milk" }),
          notice({ itemId: "item_eggs" }),
          notice({ itemId: "item_rice" }),
        ],
      ),
    ).toBe(
      "Some prices were entered in a different currency, so these items were saved without them: Eggs, Milk. Add the prices again.",
    );
  });

  it("shows nothing once the named items are priced or gone", () => {
    expect(
      getPriceCurrencyNotice(
        [{ _id: "item_rice", name: "Rice", estimatedPricePence: 199 }],
        [notice({ itemId: "item_rice" })],
      ),
    ).toBeNull();
    expect(getPriceCurrencyNotice([], [notice({ itemId: "item_rice" })])).toBeNull();
  });
});
