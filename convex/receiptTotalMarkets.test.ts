import {
  parseReceiptTotal,
  parseReceiptTotalPence,
  readsReceiptsFor,
} from "./receiptTotal";

/**
 * The GB parser exactly as it was before markets (phase 3, `b5208a4`), kept
 * here as an oracle so GB output can be compared on many receipts.
 */
function legacyGbTotalPence(text: string): number | null {
  const AMOUNT = "£?\\s*([\\d,]+\\.\\d{2})";
  const patterns = [
    new RegExp(
      `(?:^|\\n)\\s*(?!SUB\\s*TOTAL)(?:TOTAL(?:\\s+TO\\s+PAY)?|BALANCE(?:\\s+DUE)?|AMOUNT\\s+DUE)\\s*${AMOUNT}\\s*(?:$|\\n)`,
      "im",
    ),
    new RegExp(
      `(?:^|\\n)\\s*(?:VISA|MASTERCARD|DEBIT|CREDIT|CARD)(?:\\s+(?:DEBIT|CREDIT|PAYMENT|TOTAL))*\\s*${AMOUNT}\\s*(?:$|\\n)`,
      "im",
    ),
  ];
  for (const pattern of patterns) {
    const match = text.match(pattern);
    if (!match?.[1]) continue;
    const pounds = Number.parseFloat(match[1].replace(/,/g, ""));
    if (Number.isFinite(pounds) && pounds > 0) {
      const pence = Math.round(pounds * 100);
      if (pence <= 500_000) return pence;
    }
  }
  return null;
}

/** A small seeded generator, so a failure can be replayed. */
function seededRandom(seed: number) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const RECEIPT_LINES = [
  "",
  "   ",
  "FRESH FOOD MARKET",
  "MILK 1.20",
  "BREAD £1.10",
  "SUBTOTAL £48.17",
  "SUB TOTAL 12.00",
  "SUB-TOTAL 9.00",
  "DISCOUNT £2.50",
  "DISCOUNT -£7.00",
  "VAT £0.00",
  "VAT 20% £1.67",
  "TOTAL £45.67",
  "TOTAL 45.67",
  "  total   £1.05  ",
  "Total To Pay £3.00",
  "TOTAL TO PAY",
  "£28.15",
  "28.15",
  "TOTAL £98,765.43",
  "TOTAL £5,000.00",
  "TOTAL £5,000.01",
  "TOTAL £0.00",
  "TOTAL £1,234.56",
  "**** TOTAL £4.00",
  "TOTAL $45.67",
  "TOTAL €45.67",
  "TOTAL DUE 48.49",
  "GRAND TOTAL 9.99",
  "BALANCE £18.20",
  "BALANCE DUE 12.00",
  "AMOUNT DUE £45.67",
  "AMOUNT DUE",
  "CARD PAYMENT",
  "VISA DEBIT £38.50",
  "MASTERCARD 12.34",
  "CREDIT CARD TOTAL £9.99",
  "DEBIT £0.00",
  "VISA",
  "APPROVED",
  "LOYALTY REFERENCE 9876.54",
  "CHANGE £0.50",
  "CASH £20.00",
  "TAX 3.17",
  "SALES TAX 7.25% $3.29",
  "GST INCLUDED IN TOTAL $4.15",
  "TOTAL\r",
  "VISA TEND 48.49",
];

function generatedReceipts(count: number, seed: number): string[] {
  const random = seededRandom(seed);
  return Array.from({ length: count }, () => {
    const lineCount = 1 + Math.floor(random() * 8);
    const lines = Array.from(
      { length: lineCount },
      () => RECEIPT_LINES[Math.floor(random() * RECEIPT_LINES.length)],
    );
    const indent = random() < 0.3 ? "      " : "";
    return lines.map((line) => `${indent}${line}`).join("\n");
  });
}

describe("GB receipts after the market adapters", () => {
  it("give exactly the totals they gave before, on 5,000 generated receipts", () => {
    const differences = generatedReceipts(5_000, 20261211).flatMap((text) => {
      const before = legacyGbTotalPence(text);
      const after = parseReceiptTotal(text, "GB")?.totalMinorUnits ?? null;
      const wrapper = parseReceiptTotalPence(text, { market: "GB" });
      return before === after && before === wrapper
        ? []
        : [{ text, before, after, wrapper }];
    });

    expect(differences).toEqual([]);
  });

  it("marks a labelled total as normal and a card payment as careful", () => {
    expect(parseReceiptTotal("SUBTOTAL £48.17\nTOTAL £45.67", "GB")).toEqual({
      totalMinorUnits: 4567,
      check: "normal",
    });
    expect(
      parseReceiptTotal("CARD PAYMENT\nVISA DEBIT £38.50\nAPPROVED", "GB"),
    ).toEqual({ totalMinorUnits: 3850, check: "careful" });
  });
});

describe("U.S. receipts", () => {
  const read = (text: string) => parseReceiptTotal(text, "US");

  it("reads a total marked with $", () => {
    const receipt = `
      WHOLESOME MARKET
      ORGANIC BANANAS     $1.29
      WHOLE MILK 1 GAL    $4.79
      SUBTOTAL           $45.32
      SALES TAX 7.25%     $3.29
      TOTAL              $48.61
      VISA TEND          $48.61
      CHANGE DUE          $0.00
    `;

    expect(read(receipt)).toEqual({ totalMinorUnits: 4861, check: "normal" });
  });

  it("reads a total without currency signs", () => {
    expect(
      read("SUBTOTAL 45.32\nTAX 1 7.250 % 3.17\nTOTAL 48.49\nVISA TEND 48.49"),
    ).toEqual({ totalMinorUnits: 4849, check: "normal" });
  });

  it("reads a decorated **** BALANCE line", () => {
    expect(read("SUBTOTAL 45.32\nTAX 3.17\n**** BALANCE 48.49")).toEqual({
      totalMinorUnits: 4849,
      check: "normal",
    });
  });

  it("reads TOTAL DUE, BALANCE DUE, AMOUNT DUE and GRAND TOTAL", () => {
    for (const label of ["TOTAL DUE", "BALANCE DUE", "AMOUNT DUE", "GRAND TOTAL"]) {
      expect(read(`SUBTOTAL 45.32\nTAX 3.17\n${label} 48.49`)).toEqual({
        totalMinorUnits: 4849,
        check: "normal",
      });
    }
  });

  it("returns nothing when a subtotal and tax have no total after them", () => {
    expect(read("SUBTOTAL 45.32\nTAX 3.17\nVISA TEND 48.49")).toBeNull();
    expect(read("SUBTOTAL 45.32\nSALES TAX 3.17")).toBeNull();
  });

  it("never takes a total that comes before the tax", () => {
    expect(read("SUBTOTAL 45.32\nTOTAL 45.32\nTAX 3.17")).toBeNull();
    expect(read("TOTAL 45.32\nTAX 3.17")).toBeNull();
    expect(read("SUBTOTAL 45.32\nTOTAL 45.32\nTAX")).toBeNull();
  });

  it("reads the total when a tax summary is printed after the payment", () => {
    const receipt = `
      SUBTOTAL          40.00
      TAX                3.80
      ****  TOTAL       43.80
      AMOUNT: $43.80
      VISA              43.80
      CHANGE             0.00
      A 9.5% TAX         3.80
      TOTAL TAX          3.80
      TOTAL NUMBER OF ITEMS SOLD = 7
    `;

    expect(read(receipt)).toEqual({ totalMinorUnits: 4380, check: "normal" });
    expect(
      read("SUBTOTAL 45.32\nTAX 3.17\nTOTAL 48.49\nTAX SUMMARY\nSTATE TAX 2.50\nCOUNTY TAX 0.67"),
    ).toEqual({ totalMinorUnits: 4849, check: "normal" });
  });

  it("keeps the first total after the tax when a summary repeats tax and total", () => {
    expect(
      read("SUBTOTAL 45.32\nTAX 3.17\nTOTAL 48.49\nVISA 48.49\nTAX 3.17\nTOTAL 48.49"),
    ).toEqual({ totalMinorUnits: 4849, check: "normal" });
  });

  it("takes the total after the tax, not a pre-tax total after an earlier bag tax", () => {
    expect(
      read("CHECKOUT BAG TAX 0.10\nTOTAL 45.42\nSALES TAX 3.17\nBALANCE DUE 48.59\nVISA 48.59\nA 7.25% TAX 3.17"),
    ).toEqual({ totalMinorUnits: 4859, check: "normal" });
  });

  it("returns nothing when the only tax is printed after every total", () => {
    expect(read("SUBTOTAL 45.32\nTOTAL 48.49\nVISA 48.49\nA 7.25% TAX 3.17")).toBeNull();
  });

  it("returns nothing when the total equals the subtotal while tax is charged", () => {
    expect(read("SUBTOTAL 45.32\nTAX 3.17\nTOTAL 45.32")).toBeNull();
  });

  it("returns nothing when the total equals the subtotal and the tax amount can't be read", () => {
    expect(read("SUBTOTAL 45.32\nTAX\nTOTAL 45.32")).toBeNull();
    expect(read("SUBTOTAL 45.32\nSALES TAX\nTOTAL 45.32")).toBeNull();
    expect(read("SUBTOTAL 45.32\nTAX 1 7.250 %\nTOTAL 45.32\nVISA TEND 45.32")).toBeNull();
    expect(read("SUBTOTAL 45.32\nT = ID TAX 6.00000\nTOTAL 45.32")).toBeNull();
  });

  it("still reads a total above the subtotal when the tax amount can't be read", () => {
    expect(read("SUBTOTAL 45.32\nTAX\nTOTAL 48.49")).toEqual({
      totalMinorUnits: 4849,
      check: "normal",
    });
  });

  it("does not treat tax IDs, exemptions, inclusions or headings as a charged tax", () => {
    for (const line of [
      "SALES TAX ID 12-3456789",
      "TAX PERMIT 1234567",
      "TAX EXEMPT",
      "SNAP ITEMS TAX FREE",
      "PRICES INCLUDE TAX",
      "TAX NO. 123456789",
    ]) {
      expect(read(`SUBTOTAL 23.10\n${line}\nTOTAL 23.10`)).toEqual({
        totalMinorUnits: 2310,
        check: "normal",
      });
    }
    expect(read("SUBTOTAL 23.10\nTAX 0.00\nTOTAL 23.10\nTAX SUMMARY\nSALES TAX")).toEqual({
      totalMinorUnits: 2310,
      check: "normal",
    });
  });

  it("accepts a total equal to the subtotal when the tax is zero", () => {
    expect(read("SUBTOTAL 23.10\nTAX 0.00\nTOTAL 23.10")).toEqual({
      totalMinorUnits: 2310,
      check: "normal",
    });
  });

  it("reads the TOTAL line on a tax-free receipt", () => {
    expect(read("SUBTOTAL 23.10\nTOTAL 23.10\nDEBIT TEND 23.10")).toEqual({
      totalMinorUnits: 2310,
      check: "normal",
    });
  });

  it("prefers the TOTAL over card lines when payment is split", () => {
    expect(
      read("SUBTOTAL 45.32\nTAX 3.17\nTOTAL 48.49\nGIFT CARD 30.00\nVISA 18.49"),
    ).toEqual({ totalMinorUnits: 4849, check: "normal" });
    expect(
      read("SUBTOTAL 23.10\nTOTAL 23.10\nGIFT CARD 20.00\nBALANCE DUE 3.10\nVISA 3.10"),
    ).toEqual({ totalMinorUnits: 2310, check: "normal" });
  });

  it("ignores change, cash tendered, savings and tax summaries", () => {
    expect(
      read(
        "SUBTOTAL 45.32\nTAX 3.17\nTOTAL SAVINGS 4.00\nYOU SAVED 4.00\nTOTAL 48.49\nCASH TEND 50.00\nCHANGE DUE 1.51",
      ),
    ).toEqual({ totalMinorUnits: 4849, check: "normal" });
    expect(read("SUBTOTAL 45.32\nTAX 3.17\nTOTAL 48.49\nTOTAL TAX 3.17")).toEqual({
      totalMinorUnits: 4849,
      check: "normal",
    });
    expect(read("CASH TEND 50.00\nCHANGE DUE 1.51")).toBeNull();
    expect(read("SUBTOTAL 45.32\nTAX 3.17\nBALANCE DUE 0.00\nTOTAL 48.49\nCHANGE DUE 0.00")).toEqual({
      totalMinorUnits: 4849,
      check: "normal",
    });
  });

  it("reads a total printed on the line after its label", () => {
    expect(read("SUBTOTAL 45.32\nTAX 3.17\nTOTAL\n$48.49")).toEqual({
      totalMinorUnits: 4849,
      check: "normal",
    });
  });

  it("returns nothing when labels and amounts are printed in separate columns", () => {
    expect(read("SUBTOTAL\nTAX\nTOTAL\n45.32\n3.17\n48.49")).toBeNull();
  });

  it("takes the tax from the end of a line that also shows the rate and taxable amount", () => {
    expect(
      read("SUBTOTAL $45.32\nT = MN TAX 6.87500 on $23.10 $1.59\nTOTAL $46.91"),
    ).toEqual({ totalMinorUnits: 4691, check: "normal" });
    expect(
      read("SUBTOTAL $23.10\nT = MN TAX 0.00000 on $23.10 $0.00\nTOTAL $23.10"),
    ).toEqual({ totalMinorUnits: 2310, check: "normal" });
  });

  it("uses a card line only when there is no tax line and no total, and marks it careful", () => {
    expect(read("WHOLESOME MARKET\nVISA 48.49\nAPPROVED")).toEqual({
      totalMinorUnits: 4849,
      check: "careful",
    });
  });

  it("does not fall back to a card line when tax or total labels were printed", () => {
    expect(read("SUBTOTAL 45.32\nTAX\nTOTAL\nVISA 48.49")).toBeNull();
  });

  it("reads thousands and keeps the 5,000.00 cap", () => {
    expect(read("SUBTOTAL $1,180.00\nTAX $85.55\nTOTAL $1,265.55")).toEqual({
      totalMinorUnits: 126555,
      check: "normal",
    });
    expect(read("TOTAL $5,000.00")).toEqual({
      totalMinorUnits: 500_000,
      check: "normal",
    });
    expect(read("TAX 10.00\nTOTAL $5,000.01")).toBeNull();
  });
});

describe("Canadian receipts", () => {
  it("reads the total after GST and PST", () => {
    expect(
      parseReceiptTotal(
        "SUBTOTAL $45.32\nGST 5% $2.27\nPST 7% $3.17\nTOTAL $50.76\nDEBIT $50.76",
        "CA",
      ),
    ).toEqual({ totalMinorUnits: 5076, check: "normal" });
  });

  it("reads the total after HST", () => {
    expect(
      parseReceiptTotal("SUBTOTAL $45.32\nHST 13% $5.89\nTOTAL $51.21", "CA"),
    ).toEqual({ totalMinorUnits: 5121, check: "normal" });
  });

  it("reads a zero-rated grocery total under a GST/HST registration line", () => {
    for (const line of [
      "GST/HST REG # 123456789 RT0001",
      "GST/HST REGISTRATION NUMBER: 123456789RT0001",
      "HST# 123456789RT0001",
    ]) {
      expect(
        parseReceiptTotal(`${line}\nSUBTOTAL $23.10\nTOTAL $23.10\nDEBIT $23.10`, "CA"),
      ).toEqual({ totalMinorUnits: 2310, check: "normal" });
    }
  });

  it("ignores a GST registration number printed after the total", () => {
    expect(
      parseReceiptTotal(
        "SUBTOTAL $23.10\nTOTAL $23.10\nDEBIT $23.10\nGST/HST REG # 123456789 RT0001",
        "CA",
      ),
    ).toEqual({ totalMinorUnits: 2310, check: "normal" });
  });
});

describe("receipts where tax is included in prices", () => {
  it("reads an Irish total in euros", () => {
    expect(
      parseReceiptTotal("SUBTOTAL €48.17\nDISCOUNT €2.50\nTOTAL €45.67", "IE"),
    ).toEqual({ totalMinorUnits: 4567, check: "normal" });
  });

  it("reads Australian and New Zealand totals and ignores GST-included lines", () => {
    const totalFirst =
      "TAX INVOICE\nSUBTOTAL $45.67\nTOTAL $45.67\nGST INCLUDED IN TOTAL $4.15\nEFTPOS $45.67";
    const gstFirst = "GST INCLUDED IN TOTAL $4.15\nTOTAL $45.67";
    const totalLabelFirst = "TOTAL INCLUDES GST $4.15\nTOTAL $45.67\nEFTPOS $45.67";
    for (const market of ["AU", "NZ"]) {
      for (const receipt of [totalFirst, gstFirst, totalLabelFirst]) {
        expect(parseReceiptTotal(receipt, market)).toEqual({
          totalMinorUnits: 4567,
          check: "normal",
        });
      }
    }
  });

  it("does not read another market's currency sign", () => {
    expect(parseReceiptTotal("TOTAL $45.67", "GB")).toBeNull();
    expect(parseReceiptTotal("TOTAL £45.67", "IE")).toBeNull();
  });
});

describe("markets without a receipt adapter", () => {
  it("give no total and do not throw", () => {
    expect(parseReceiptTotal("TOTAL €45.67", "DE")).toBeNull();
    expect(parseReceiptTotal("TOTAL 45.67", "")).toBeNull();
  });
});

describe("which households' receipts are read", () => {
  it("reads GB and U.S. receipts only, until each other market's real receipts are checked", () => {
    expect(readsReceiptsFor("GB")).toBe(true);
    expect(readsReceiptsFor("US")).toBe(true);
    for (const market of ["CA", "AU", "NZ", "IE", "DE", ""]) {
      expect(readsReceiptsFor(market)).toBe(false);
    }
  });
});
