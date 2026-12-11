import { ConvexError } from "convex/values";

import {
  CURRENCY_MISMATCH_MESSAGE,
  currencyRefusalMessage,
} from "./currencyRefusal";

describe("the server's refusal of an amount in another currency", () => {
  it("is shown as the server worded it", () => {
    expect(
      currencyRefusalMessage(new ConvexError(CURRENCY_MISMATCH_MESSAGE)),
    ).toBe(CURRENCY_MISMATCH_MESSAGE);
  });

  it("leaves every other failure to the screen's own message", () => {
    expect(
      currencyRefusalMessage(new ConvexError("Not a member of this household")),
    ).toBeNull();
    expect(currencyRefusalMessage(new ConvexError({ code: "other" }))).toBeNull();
    expect(currencyRefusalMessage(new Error(CURRENCY_MISMATCH_MESSAGE))).toBeNull();
    expect(currencyRefusalMessage(undefined)).toBeNull();
  });
});
