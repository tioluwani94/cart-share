import fs from "node:fs";
import path from "node:path";
import { parseReceiptTotal } from "@/convex/receiptTotal";
import { isMarketCode } from "@/lib/markets";

interface RealReceipt {
  market: string;
  description: string;
  ocrText: string;
  totalMinorUnits: number | null;
}

/** Receipts each market needs before it is enabled (plan §5.5). */
const RECEIPTS_NEEDED: Record<string, number> = {
  US: 15,
  CA: 10,
  AU: 10,
  NZ: 10,
  IE: 10,
};

const directory = path.join(__dirname, "fixtures", "receipts");
const receipts = fs
  .readdirSync(directory)
  .filter((file) => file.endsWith(".json"))
  .map((file) => ({
    file,
    ...(JSON.parse(fs.readFileSync(path.join(directory, file), "utf8")) as RealReceipt),
  }));

describe("real receipts", () => {
  if (receipts.length > 0) {
    it.each(receipts.map((receipt) => [receipt.file, receipt] as const))(
      "%s gives the total recorded by hand",
      (_file, receipt) => {
        expect(isMarketCode(receipt.market)).toBe(true);
        expect(typeof receipt.ocrText === "string" && receipt.ocrText.length > 0).toBe(true);
        expect(
          receipt.totalMinorUnits === null || Number.isInteger(receipt.totalMinorUnits),
        ).toBe(true);
        expect(
          parseReceiptTotal(receipt.ocrText, receipt.market)?.totalMinorUnits ?? null,
        ).toBe(receipt.totalMinorUnits);
      },
    );
  }

  for (const [market, needed] of Object.entries(RECEIPTS_NEEDED)) {
    const collected = receipts.filter((receipt) => receipt.market === market).length;
    if (collected < needed) {
      it.todo(`${market}: add ${needed - collected} more anonymised receipts`);
    }
  }
});
