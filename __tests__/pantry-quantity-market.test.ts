import fs from "node:fs";
import path from "node:path";

/**
 * The Pantry screen needs most of the app mocked to render, so this checks
 * its quantity field's wiring; lib/formattersMarket.test.ts covers the reading.
 */
const pantrySource = fs.readFileSync(
  path.join(__dirname, "..", "app", "(tabs)", "pantry.tsx"),
  "utf8",
);

describe("the Pantry usual-quantity field", () => {
  it("reads the typed quantity with the iPhone's decimal mark", () => {
    expect(pantrySource).toContain("parseQuantityInput(quantity, market)");
    expect(pantrySource).not.toMatch(/Number\(quantity\)/);
  });

  it("prefills the saved quantity with the iPhone's decimal mark", () => {
    expect(pantrySource).toContain("quantityToInput(product.defaultQuantity, market)");
  });
});
