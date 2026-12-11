import type { Id } from "./_generated/dataModel";
import {
  extractReceiptTotalPence,
  parseReceiptTotal,
  parseReceiptTotalPence,
} from "./receiptTotal";
import { getAuthorizedUploadForProcessing } from "./storage";
import { processReceipt } from "./vision";

jest.mock("./receiptTotal", () => {
  const actual =
    jest.requireActual<typeof import("./receiptTotal")>("./receiptTotal");
  return {
    ...actual,
    parseReceiptTotal: jest.fn(actual.parseReceiptTotal),
    parseReceiptTotalPence: jest.fn(actual.parseReceiptTotalPence),
    extractReceiptTotalPence: jest.fn(actual.extractReceiptTotalPence),
  };
});

type LookupHandler = (
  ctx: unknown,
  args: { receiptUploadId: Id<"receiptUploads">; clerkId: string },
) => Promise<unknown>;

const lookUpUploadForReading = (
  getAuthorizedUploadForProcessing as unknown as { _handler: LookupHandler }
)._handler;

type ProcessReceiptHandler = (
  ctx: unknown,
  args: { receiptUploadId: Id<"receiptUploads"> },
) => Promise<unknown>;

const readReceipt = (
  processReceipt as unknown as { _handler: ProcessReceiptHandler }
)._handler;

const receiptUploadId = "receipt_1" as Id<"receiptUploads">;

function lookupContext(household: Record<string, unknown>) {
  return {
    db: {
      get: async (id: string) => {
        if (id === "receipt_1") {
          return {
            _id: "receipt_1",
            householdId: "household_1",
            uploadedBy: "user_1",
            storageId: "storage_1",
          };
        }
        return id === "household_1" ? { _id: "household_1", ...household } : null;
      },
      query: (table: string) => ({
        withIndex: () => ({
          unique: async () => {
            if (table === "users") return { _id: "user_1" };
            if (table === "householdMembers") return { _id: "member_1" };
            return null;
          },
        }),
      }),
    },
  };
}

describe("the receipt lookup for reading", () => {
  it("gives the household's market and currency with the stored image", async () => {
    const ctx = lookupContext({
      marketCountryCode: "US",
      currencyCode: "USD",
      locale: "en-US",
      planningTimeZone: "America/New_York",
    });

    await expect(
      lookUpUploadForReading(ctx, { receiptUploadId, clerkId: "clerk_1" }),
    ).resolves.toEqual({
      storageId: "storage_1",
      marketCountryCode: "US",
      currencyCode: "USD",
    });
  });

  it("treats a household saved before markets as GB", async () => {
    await expect(
      lookUpUploadForReading(lookupContext({}), {
        receiptUploadId,
        clerkId: "clerk_1",
      }),
    ).resolves.toEqual({
      storageId: "storage_1",
      marketCountryCode: "GB",
      currencyCode: "GBP",
    });
  });
});

describe("reading a receipt for the household's market", () => {
  const originalFetch = global.fetch;
  let logSpy: jest.SpyInstance;

  function readingContext(marketCountryCode: string, currencyCode: string) {
    return {
      auth: { getUserIdentity: async () => ({ subject: "clerk_1" }) },
      runQuery: jest.fn(async () => ({
        storageId: "storage_1",
        marketCountryCode,
        currencyCode,
      })),
      storage: { getUrl: jest.fn(async () => "https://receipt.test/1") },
    };
  }

  function visionFinds(text: string) {
    const fetchMock = jest.fn(async () => ({
      ok: true,
      json: async () => ({
        responses: [{ textAnnotations: [{ description: text }] }],
      }),
    }));
    global.fetch = fetchMock as unknown as typeof fetch;
    return fetchMock;
  }

  beforeEach(() => {
    process.env.GOOGLE_CLOUD_VISION_API_KEY = "test-key";
    logSpy = jest.spyOn(console, "log").mockImplementation(() => undefined);
    jest.mocked(parseReceiptTotal).mockClear();
    jest.mocked(parseReceiptTotalPence).mockClear();
    jest.mocked(extractReceiptTotalPence).mockClear();
  });

  afterEach(() => {
    global.fetch = originalFetch;
    delete process.env.GOOGLE_CLOUD_VISION_API_KEY;
    logSpy.mockRestore();
  });

  it("tells a household in a market without a tested adapter that receipts can't be read yet", async () => {
    const ctx = readingContext("CA", "CAD");
    const fetchMock = visionFinds("SUBTOTAL $45.32\nGST $2.27\nTOTAL $47.59");

    await expect(readReceipt(ctx, { receiptUploadId })).resolves.toEqual({
      success: false,
      extractedTotal: null,
      unsupportedMarket: true,
      currencyCode: "CAD",
      error: "Receipt reading isn't available in your country yet.",
    });
    expect(ctx.storage.getUrl).not.toHaveBeenCalled();
    expect(fetchMock).not.toHaveBeenCalled();
    expect(parseReceiptTotal).not.toHaveBeenCalled();
    expect(parseReceiptTotalPence).not.toHaveBeenCalled();
    expect(extractReceiptTotalPence).not.toHaveBeenCalled();
  });

  it("reads a U.S. household's receipt with U.S. rules", async () => {
    const receipt = "SUBTOTAL $45.32\nSALES TAX 7.25% $3.29\nTOTAL $48.61";
    visionFinds(receipt);

    await expect(
      readReceipt(readingContext("US", "USD"), { receiptUploadId }),
    ).resolves.toEqual({
      success: true,
      extractedTotal: 4861,
      currencyCode: "USD",
      check: "normal",
    });
    expect(parseReceiptTotal).toHaveBeenCalledWith(receipt, "US");
  });

  it("does not guess a U.S. total that wasn't printed after the tax", async () => {
    visionFinds("SUBTOTAL $45.32\nSALES TAX $3.29\nVISA TEND $48.61");

    await expect(
      readReceipt(readingContext("US", "USD"), { receiptUploadId }),
    ).resolves.toEqual({
      success: true,
      extractedTotal: null,
      currencyCode: "USD",
      error: "Could not identify total amount",
    });
  });

  it("reads a UK household's receipt as before, adding its currency and check", async () => {
    visionFinds("SUBTOTAL £48.17\nDISCOUNT £2.50\nTOTAL £45.67");

    await expect(
      readReceipt(readingContext("GB", "GBP"), { receiptUploadId }),
    ).resolves.toEqual({
      success: true,
      extractedTotal: 4567,
      currencyCode: "GBP",
      check: "normal",
    });
    expect(parseReceiptTotal).toHaveBeenCalledWith(
      "SUBTOTAL £48.17\nDISCOUNT £2.50\nTOTAL £45.67",
      "GB",
    );
  });
});
