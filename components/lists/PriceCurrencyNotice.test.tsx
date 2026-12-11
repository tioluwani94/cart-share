import fs from "node:fs";
import path from "node:path";
import React from "react";
import TestRenderer, { act, type ReactTestRenderer } from "react-test-renderer";

import { PriceCurrencyNotice } from "./PriceCurrencyNotice";

const MESSAGE =
  "Milk was saved without its price, which was entered in a different currency. Add the price again.";

function render(message: string | null): ReactTestRenderer {
  let tree!: ReactTestRenderer;
  act(() => {
    tree = TestRenderer.create(<PriceCurrencyNotice message={message} />);
  });
  return tree;
}

describe("PriceCurrencyNotice", () => {
  it("announces the notice in the app's alert text, legible on the list background", () => {
    const [notice] = render(MESSAGE).root.findAllByProps({
      accessibilityRole: "alert",
    });

    expect(notice.props.children).toBe(MESSAGE);
    // Coral measures 4.4:1 on the list's off-white; red-700 is over 6:1.
    expect(notice.props.className).toContain("text-red-700");
  });

  it("shows nothing when no price was left out", () => {
    expect(
      render(null).root.findAllByProps({ accessibilityRole: "alert" }),
    ).toHaveLength(0);
  });

  it("appears on both screens that show a list's items", () => {
    for (const screen of ["app/list/[id].tsx", "app/(tabs)/shop.tsx"]) {
      const source = fs.readFileSync(
        path.join(__dirname, "..", "..", screen),
        "utf8",
      );
      expect(source).toMatch(/\bpriceNotice,/);
      expect(source).toContain("<PriceCurrencyNotice message={priceNotice} />");
    }
  });
});
