# Real receipt fixtures

`__tests__/real-receipts.test.ts` reads every `.json` file here and checks that
`parseReceiptTotal` gives the total recorded by hand. The plan needs at least 15
U.S. receipts before the U.S. is enabled, and 10 for each later market.

Each file holds one receipt:

```json
{
  "market": "US",
  "description": "Grocery chain, tax-free state, split payment",
  "ocrText": "SUBTOTAL 45.32\nTAX 3.17\nTOTAL 48.49\nVISA TEND 48.49",
  "totalMinorUnits": 4849
}
```

- `ocrText` is the text Google Cloud Vision returned for the photo
  (`textAnnotations[0].description`), with its line breaks.
- `totalMinorUnits` is the total paid in cents or pence. Use `null` when the
  photo doesn't show the total, so the parser must not guess one.
- Before adding a receipt, remove names, card and account numbers, loyalty and
  member numbers, approval codes, phone numbers and anything else that
  identifies a person. Keep the labels and amounts exactly as printed.
