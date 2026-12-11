import React from "react";
import TestRenderer, {
  act,
  type ReactTestInstance,
  type ReactTestRenderer,
} from "react-test-renderer";

import { MonthOverMonthComparison } from "./MonthOverMonthComparison";

const month = (monthNumber: number, totalPence: number) => ({
  month: monthNumber,
  year: 2026,
  label: "",
  totalPence,
  totalPounds: totalPence / 100,
  sessionCount: totalPence > 0 ? 1 : 0,
});

let renderer: ReactTestRenderer | undefined;

afterEach(() => {
  act(() => renderer?.unmount());
  renderer = undefined;
});

/** Each text's string parts joined, as shown: e.g. "£12.50 more" or "−50%". */
function shownTexts(spendingHistory: ReturnType<typeof month>[]): string[] {
  act(() => {
    renderer = TestRenderer.create(
      <MonthOverMonthComparison spendingHistory={spendingHistory} />,
    );
  });
  return renderer!.root.findAllByProps({}).flatMap((node: ReactTestInstance) => {
    const children = node.props.children;
    const parts = (Array.isArray(children) ? children : [children]).filter(
      (part) => part !== null && part !== undefined && typeof part !== "boolean",
    );
    const isPlainText =
      parts.length > 0 &&
      parts.every((part) => typeof part === "string" || typeof part === "number");
    return isPlainText ? [parts.join("")] : [];
  });
}

describe("MonthOverMonthComparison", () => {
  it("shows no percentage against a month with no spending", () => {
    const shown = shownTexts([month(10, 0), month(11, 1250)]);

    expect(shown).toContain("£12.50 more");
    // Any spend measured against £0 would read as "+100%".
    expect(shown.filter((text) => text.includes("%"))).toEqual([]);
  });

  it("still shows the percentage change between two months with spending", () => {
    const shown = shownTexts([month(10, 1000), month(11, 500)]);

    expect(shown).toContain("£5.00 less");
    expect(shown).toContain("−50%");
  });
});
