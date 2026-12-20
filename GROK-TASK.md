# Grok Technical Lead · Japan Tax-Free Tracker

JTF-29 · Assigned to Grok for development and review only. Implement the receipt parser fix in kevinmhc/japan-tax-free-tracker. Work directly on a new grok/receipt-total-ambiguity branch from current origin/main. Verify e81047d is an ancestor. Preserve any newer work. Leave main, Pages, production and old PR #3 alone. Do not merge, force push or deploy.

## Context

Notion's Dec 8 snapshot described a review hold on Batch B. GitHub already contains a0f150c and released v9 e81047d. Don't reapply those patches. Report any residual JTF-6/8 concerns separately. Kevin makes release decisions. Notion tracks product decisions and GitHub tracks implementation.

## Development

Fetch origin codex/grok-handoff and copy tests/receipt-total.test.cjs from origin/codex/grok-handoff into your new branch. Do not merge the handoff branch. Run node tests/receipt-total.test.cjs first. At e81047d four of fifteen cases fail. In companion.js readTotal currently accepts the last matching line. With 合計 2,180円 followed by TOTAL 218円 the form fills 218.

Change only readTotal and its tests. Scan all recognised total lines. Return the amount only if all valid candidates agree after normalisation. Return null on conflicting amounts, an unsafe integer candidate or no valid total. Keep the existing recognised labels, integer syntax and full-width support. Ignore unrelated amounts. Preserve the existing manual fallback and typed amount. No new dependencies, network, images, storage or UI changes. Use synthetic data only.

## Acceptance and handoff

Run node tests/receipt-total.test.cjs and node tests/companion.test.cjs. Keep every supplied assertion. Add at least one new edge case. Require all parser and companion tests to pass. In local Quick Add paste two conflicting totals with a prefilled amount and verify it stays unchanged. Repeat with two equivalent totals and verify the correct amount appears. Report any checks you cannot run.

Push only the development branch. Return the branch, commit SHA, diff summary, before and after results and remaining risks for independent review. No direct production release.
