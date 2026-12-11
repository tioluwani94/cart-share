import { isMarketCode, MARKETS, type MarketCode } from "../lib/markets";

/**
 * "careful" marks a total read from a card or tender line, which can be a
 * partial payment; "normal" marks a labelled total.
 */
export type ReceiptTotalCheck = "normal" | "careful";

export interface ReceiptTotal {
  /** Minor units of the household currency: pence or cents. */
  totalMinorUnits: number;
  check: ReceiptTotalCheck;
}

const MINOR_UNITS_PER_MAJOR = 100;
/** One cap (5,000.00) for all six currencies, which have two decimal places. */
const MAX_PLAUSIBLE_GROCERY_TOTAL_MINOR_UNITS = 500_000;

/**
 * Markets whose receipts the app reads. Another market joins once its adapter
 * has passed that market's real receipts; until then its households get
 * `unsupportedMarket` instead of a guess.
 */
const RECEIPT_READING_MARKETS: ReadonlySet<string> = new Set<MarketCode>([
  "GB",
  "US",
]);

export function readsReceiptsFor(market: string): boolean {
  return RECEIPT_READING_MARKETS.has(market);
}

const CURRENCY_MARKERS: Readonly<Record<MarketCode, string>> = {
  GB: "£",
  IE: "€",
  AU: "$",
  NZ: "$",
  US: "$",
  CA: "$",
};

type ReceiptAdapter = (text: string) => ReceiptTotal | null;

function escapeForRegExp(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function toMinorUnits(amount: string): number {
  return Math.round(
    Number.parseFloat(amount.replace(/,/g, "")) * MINOR_UNITS_PER_MAJOR,
  );
}

/**
 * Where prices include VAT or GST (GB, IE, AU, NZ): the first labelled total,
 * else the first card line. A label must start its line, so lines such as
 * "GST INCLUDED IN TOTAL" or "TOTAL INCLUDES GST" are never read as the total.
 * For GB these are the patterns used before markets, unchanged.
 */
function taxIncludedAdapter(marker: string): ReceiptAdapter {
  const amount = `${escapeForRegExp(marker)}?\\s*([\\d,]+\\.\\d{2})`;
  const patterns: { pattern: RegExp; check: ReceiptTotalCheck }[] = [
    {
      check: "normal",
      pattern: new RegExp(
        `(?:^|\\n)\\s*(?!SUB\\s*TOTAL)(?:TOTAL(?:\\s+TO\\s+PAY)?|BALANCE(?:\\s+DUE)?|AMOUNT\\s+DUE)\\s*${amount}\\s*(?:$|\\n)`,
        "im",
      ),
    },
    {
      check: "careful",
      pattern: new RegExp(
        `(?:^|\\n)\\s*(?:VISA|MASTERCARD|DEBIT|CREDIT|CARD)(?:\\s+(?:DEBIT|CREDIT|PAYMENT|TOTAL))*\\s*${amount}\\s*(?:$|\\n)`,
        "im",
      ),
    },
  ];

  return (text) => {
    for (const { pattern, check } of patterns) {
      const match = text.match(pattern);
      if (!match?.[1]) continue;
      const major = Number.parseFloat(match[1].replace(/,/g, ""));
      if (Number.isFinite(major) && major > 0) {
        const totalMinorUnits = Math.round(major * MINOR_UNITS_PER_MAJOR);
        if (totalMinorUnits <= MAX_PLAUSIBLE_GROCERY_TOTAL_MINOR_UNITS) {
          return { totalMinorUnits, check };
        }
      }
    }
    return null;
  };
}

/** "taxNote" names a tax without charging one, such as a registration number. */
type LineKind = "subtotal" | "tax" | "taxNote" | "total" | "tender";

interface ReceiptLine {
  kind: LineKind;
  index: number;
  /** null when no amount could be read for the line. */
  amount: number | null;
}

type ReceiptLineWithAmount = ReceiptLine & { amount: number };

const hasAmount = (line: ReceiptLine): line is ReceiptLineWithAmount =>
  line.amount !== null;

/** Change, cash tendered, savings and tax or savings summaries. */
const IGNORED_LINE =
  /^[\s*]*(?:CHANGE\b|CASH\s+TEND|TOTAL\s+(?:TAX(?:ES)?|SAVINGS?)\b)|\bSAV(?:INGS?|ED)\b/i;
const SUBTOTAL_LINE = /^[\s*]*SUB[\s-]*TOTAL\b/i;
const TAX_LINE = /\b(?:TAX(?:ES)?|GST|HST|PST|QST)\b/i;
/**
 * IDs, exemptions, inclusions and headings: notes when no amount is printed.
 * "ID TAX" is Idaho's tax, so an ID followed by TAX is not a tax ID.
 */
const TAX_NOTE =
  /\b(?:REG(?:ISTRATION|ISTERED)?|NO|NUMBER|ID(?!\s*TAX)|PERMIT|EXEMPT(?:ION)?|FREE|INCL(?:UDE[SD]?|USIVE)?|SUMMARY)\b|(?:^|[^\d.])\d{7}/i;

/**
 * Where sales tax is added at the register (U.S., Canada): the first total
 * after the tax lines above the last total, never the subtotal. Tax printed
 * below every total only summarises it, and a tax whose amount can't be read
 * may still have been charged. Card lines are used only when the receipt
 * printed no tax and no total, because tenders can be partial.
 */
function taxAddedAdapter(marker: string): ReceiptAdapter {
  const currency = `(?:${escapeForRegExp(marker)}\\s*)?`;
  // Two decimals, not part of a longer number or a percentage: 48.49, .59, 1,265.55.
  const amount = String.raw`((?:\d{1,3}(?:,\d{3})+|\d*)\.\d{2})`;
  const bareAmount = new RegExp(String.raw`^[\s*]*${currency}${amount}\s*$`);
  const amountInLine = new RegExp(
    String.raw`(?:^|[^\d.,])${currency}${amount}(?!\d|\s*%)`,
    "g",
  );
  const totalLine = new RegExp(
    String.raw`^[\s*]*(?:GRAND\s+TOTAL|TOTAL(?:\s+DUE)?|BALANCE(?:\s+DUE)?|AMOUNT\s+DUE)[\s*:]*(?:${currency}${amount})?\s*$`,
    "i",
  );
  const tenderLine = new RegExp(
    String.raw`^[\s*]*(?:VISA|MASTERCARD|AMEX|DISCOVER|DEBIT|CREDIT|CARD)(?:\s+(?:TEND(?:ER(?:ED)?)?|PAYMENT|PURCHASE|SALE|DEBIT|CREDIT|CARD|TOTAL))*[\s*:]*(?:${currency}${amount})?\s*$`,
    "i",
  );

  const lastAmountIn = (line: string): number | null => {
    const amounts = [...line.matchAll(amountInLine)];
    const last = amounts[amounts.length - 1];
    return last ? toMinorUnits(last[1]) : null;
  };
  const labelledAmount = (match: RegExpExecArray): number | null =>
    match[1] === undefined ? null : toMinorUnits(match[1]);

  const readLine = (line: string): Omit<ReceiptLine, "index"> | null => {
    if (IGNORED_LINE.test(line)) return null;
    if (SUBTOTAL_LINE.test(line)) {
      return { kind: "subtotal", amount: lastAmountIn(line) };
    }
    const total = totalLine.exec(line);
    if (total) return { kind: "total", amount: labelledAmount(total) };
    if (TAX_LINE.test(line)) {
      const amount = lastAmountIn(line);
      return {
        kind: amount === null && TAX_NOTE.test(line) ? "taxNote" : "tax",
        amount,
      };
    }
    const tender = tenderLine.exec(line);
    if (tender) return { kind: "tender", amount: labelledAmount(tender) };
    return null;
  };

  return (text) => {
    const lines = text
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter((line) => line.length > 0);
    const bareAmountAt = (index: number): number | null => {
      const match = index < lines.length ? bareAmount.exec(lines[index]) : null;
      return match ? toMinorUnits(match[1]) : null;
    };

    const receipt: ReceiptLine[] = lines.flatMap((line, index) => {
      const read = readLine(line);
      if (!read) return [];
      // A label printed above its amount takes it, unless the next lines are
      // a column of amounts, where the pairing can't be known.
      const borrowed =
        read.amount === null && bareAmountAt(index + 2) === null
          ? bareAmountAt(index + 1)
          : null;
      return [{ ...read, index, amount: read.amount ?? borrowed }];
    });

    // A tax line's amount may be unreadable (null): it still counts.
    const taxLines = receipt.filter((line) => line.kind === "tax");
    const totals = receipt
      .filter((line) => line.kind === "total")
      .filter(hasAmount)
      .filter((line) => line.amount > 0);
    const lastTotalIndex = totals[totals.length - 1]?.index ?? -1;
    // Tax printed below every total, such as a summary, repeats tax above it.
    const taxAboveTotal = taxLines.filter(
      (line) => line.index < lastTotalIndex,
    );
    const anchor = taxAboveTotal[taxAboveTotal.length - 1]?.index ?? -1;
    const total =
      taxLines.length > 0 && taxAboveTotal.length === 0
        ? undefined // Every total was printed before the tax.
        : totals.find((line) => line.index > anchor);

    if (total) {
      if (total.amount > MAX_PLAUSIBLE_GROCERY_TOTAL_MINOR_UNITS) return null;
      const taxCharged =
        taxLines.some((line) => line.amount !== null && line.amount > 0) ||
        taxAboveTotal.some((line) => line.amount === null);
      const equalsSubtotal = receipt.some(
        (line) => line.kind === "subtotal" && line.amount === total.amount,
      );
      return taxCharged && equalsSubtotal
        ? null
        : { totalMinorUnits: total.amount, check: "normal" };
    }

    if (
      receipt.some((line) => ["tax", "taxNote", "total"].includes(line.kind))
    ) {
      return null;
    }
    const tender = receipt
      .filter((line) => line.kind === "tender")
      .filter(hasAmount)
      .find((line) => line.amount > 0);
    return tender && tender.amount <= MAX_PLAUSIBLE_GROCERY_TOTAL_MINOR_UNITS
      ? { totalMinorUnits: tender.amount, check: "careful" }
      : null;
  };
}

const ADAPTERS = Object.fromEntries(
  (Object.keys(MARKETS) as MarketCode[]).map((code) => [
    code,
    MARKETS[code].taxAddedAtRegister
      ? taxAddedAdapter(CURRENCY_MARKERS[code])
      : taxIncludedAdapter(CURRENCY_MARKERS[code]),
  ]),
) as Record<MarketCode, ReceiptAdapter>;

/**
 * The receipt's total for a household in `market`, or null when it can't be
 * read with confidence. An unknown market gives null rather than UK rules.
 */
export function parseReceiptTotal(
  text: string,
  market: string,
): ReceiptTotal | null {
  return isMarketCode(market) ? ADAPTERS[market](text) : null;
}

/** The GB entry point used before markets. Other markets throw. */
export function parseReceiptTotalPence(
  text: string,
  { market }: { market: string },
): number | null {
  if (market !== "GB") {
    throw new Error(`Unsupported receipt market: ${market}`);
  }
  return parseReceiptTotal(text, "GB")?.totalMinorUnits ?? null;
}

export function extractReceiptTotalPence(text: string): number | null {
  return parseReceiptTotalPence(text, { market: "GB" });
}
