# JTF-30 · Smart Receipt Parser

Kevin assigned implementation to Grok. Codex owns UI integration and independent review. This is development only.

## Branch and scope

Create grok/smart-receipt-parser at reviewed JTF-29 commit 2e3d53779e9d2f37aa342501bc5c1d642433bb7b on grok/receipt-total-ambiguity. JTF-29 is not on main. Fetch codex/jtf-30-handoff and copy only tests/smart-receipt.test.cjs from it. Preserve all assertions. Do not merge the handoff. If a work branch exists, inspect it and preserve work. No force pushes, merges, deployment or changes to other branches.

Change only receipt-parser.js and tests/smart-receipt.test.cjs. No new dependencies. Input is already recognised or pasted text. No camera, OCR service, DOM, network, storage, logging, telemetry or real receipts. Never return raw lines, card numbers, passport numbers or contact details.

## Interface

Export parseReceipt(text, readTotal) through CommonJS named export and window.JTFReceipt.parseReceipt in a classic browser script. Codex will inject the existing JTF-29 readTotal function and wire the UI later. Return a plain object with exactly shop, date, total, tax, gross8, gross10, confidence, warnings. Six scalar fields default to null. confidence maps each field to high, review or missing. warnings is a deduplicated array of stable codes, without raw text. This is a suggestion for user review. Never auto-save.

- Normalise NFKC, line endings and spacing. Only use an explicit merchant label or a conservative shop header. Reject contact or payment data. Limit shop to 80 characters. Mark speculative headers review.
- Accept valid Gregorian dates in Japanese or YYYY/MM/DD and YYYY-MM-DD, with optional time. Output YYYY-MM-DD without timezone conversion. Ignore expiry or coupon dates. Conflicting dates yield null and date_conflict.
- Use injected readTotal for the total. Preserve JTF-29 conflict, repeated-value and overflow behaviour. Return null and total_unresolved when a total label exists but no reliable total resolves. Never use subtotal, tender or change. No correction of letter O into zero.
- Only accept safe nonnegative integer yen with valid grouping. Extract explicitly printed consumption tax and tax-inclusive 8% and 10% bases. Never infer tax from rates or treat a tax-exclusive base as gross. Keep zero distinct from missing. Reject contradictory values for the affected field and warn. Tax exceeding total yields null and tax_invalid. When both gross bases disagree with total, clear both and warn split_mismatch. Missing values stay null. Keep unrelated reliable fields.
- Use high for clear labelled values. A null field must be missing. Document any additional codes and supported formats in the handoff.

## Verification

Run node tests/smart-receipt.test.cjs, node tests/receipt-total.test.cjs and node tests/companion.test.cjs. Add at least five synthetic cases including conflicting taxes, suspicious merchant text, mixed rates, repeated labels and malformed OCR. Check the browser export offline. Report commands and results, limitations, branch, full SHA and diff against 2e3d537. Push only your development branch. Return to Kevin for Codex review. No release approval.
