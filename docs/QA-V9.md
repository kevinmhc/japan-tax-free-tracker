# Shopping Companion v9 · development QA

20 December 2026 (JST) · Baseline `3900799` · Chromium 156 on Linux · Playwright Core 1.62.1

## Results and scope

| Check | Result |
| --- | --- |
| Repository regression | 1,078 unit/static checks plus 206 browser assertions. The original run stopped at two headings matching the same selector. The purchases title check now examines visible headings and the departure test targets the section title. |
| Companion | Eight groups cover mixed rates, gross-spend fees and rewards, incomplete fees, receipt parsing, offline assets, deadlines, actuals and backup metadata. |
| Browser journey | Updated a real service worker from the baseline, waited for old clients to close, verified old cache deletion, then reloaded and used the app offline. Tested pasted Japanese receipt text, HKD conversion and currency reset, creating a trip, out-of-order dates, provider editing, customs, actual receipt, JSON download and merge. |
| Backward compatibility | Opened the same browser storage in v7 from main commit `02fde25`, changed grouping, then reopened v9 and verified the recorded refund. Existing recovery tests also exercise the older v6 fixture. |
| Staging | Local staging build only. No merge or deployment. |

### Customer journey findings

- **Shopping.** Reject incomplete mixed splits, malformed OCR totals and unsafe yen values in the parser. Switching currency clears an incompatible rate. Saving an estimate keeps it separate from actual money received.
- **Home and departure.** A sorted action previously indexed an unsorted receipt array. Home, departure and refund handlers now share the displayed order. The regression enters two receipts oldest first and confirms only the latest one.
- **Refunds.** Saving one receipt preserves edited fields on other forms. Subsequent edits remove the saved indicator. A blank actual is unknown and a zero is recorded. Imports with duplicate IDs inside one file now stop before applying ambiguous metadata. IDs colliding with existing receipts are still remapped on merge.
- **Navigation.** The fallback stylesheet was overriding dark navigation. It now loads first. Updated shared surfaces, contrast, typography, control spacing, safe areas, fixed header, date field layout and fee disclosures.
- **Storage.** The schema and asset query stay at v2 and v9 respectively. The worker has a separate shell cache revision. Close all tabs using the old worker for the waiting worker to activate. Offline availability requires a successful initial install. External operator links need connectivity.

## Visual review

The same two synthetic purchases appear in each pair, before on the left and after on the right. Screens include Home, Add, receipts, departure, refunds, providers, settings, trip form, calculator and full editor. English widths are 320 and 390 CSS pixels. Traditional Chinese widths are 360 and 430. Both light and dark modes were captured. The 390 profile applies the standalone CSS media rules and 62/34 px simulated insets. The other profiles use browser layout. Device descriptors supply touch and mobile user agents.

[English light](qa-v9/en-light.jpg) · [English dark](qa-v9/en-dark.jpg) · [繁中淺色](qa-v9/zh-light.jpg) · [繁中深色](qa-v9/zh-dark.jpg)

**Outstanding device checks.** All screenshots use Chromium. Native iOS WebKit, installed iOS and Android PWAs, on-screen keyboards, physical camera capture and native TextDetector recognition remain unverified. Synthetic QR and pasted receipt text passed. No real refunds, payment credentials or passport information were used.

## Operator evidence

Checked 33 linked URLs. HTTP success alone does not establish a fee. The original full-directory research date was retained. This review covers the following evidence.

| Operator | Finding |
| --- | --- |
| [PIE VAT](https://help.pievat.com/en/articles/17765315-what-fees-apply-when-using-pie-vat-in-japan) | Both charges use pre-tax spend. The official ¥11,000 example gives ¥664–822. The automated test reproduces it. [Methods](https://help.pievat.com/en/articles/17765608-what-withdrawal-methods-can-i-use-with-pie-vat) list cards, bank transfer, PayPal and WeChat Pay. [Japan guide](https://pievat.com/tourists/japan) requires same-day processing. |
| [UNIQLO](https://faq.uniqlo.com/articles/Knowledge/100015857/) | About 10% of the refund and a 180-day window. This is shop-specific. |
| [GTF-Planet](https://gtf-planet.co.jp/en/faq/customer/) | Six-month window from the day after Green. Purchase date alone cannot determine it. |
| [Ocean](https://support.ocean.inc/hc/en-us/articles/5764425049502-Are-there-any-fees-for-refunds) | About 1–3% of pre-tax spend unless waived, plus a variable withdrawal charge. [No airport cash](https://support.ocean.inc/hc/en-us/articles/5764399387678-Can-I-receive-my-tax-refund-in-cash-at-the-airport). The login URL returned 404. Replaced it with the [account guide](https://support.ocean.inc/hc/en-us/articles/5764433437470-How-do-I-create-an-Ocean-account). |
| [Tourego](https://www.tourego.com/en) and [WAmazing](https://tw.wamazing.com/kaimono/st/japan-taxfree-refund-v2) | Merchant payment can change Tourego’s 1.5% tourist fee. WAmazing’s staffed pickup example uses 20% of tax, minimum ¥300 per pickup. Both are qualified estimates. Combined pickups may differ from per-receipt estimates. |
| [Digital Wallet](https://digitalwallet.co.jp/trj-terms/en.html) | Overseas remittance schedule lists €1 plus 0–5% of yen remitted. No assumed euro exchange rate. Applicability to each transaction depends on the method. |
| [Cash Japan terms](https://www.cashjapan.com/ja/terms-and-conditions/) and [locations](https://www.cashjapan.com/get-your-refund/) | 10% of instructed refund, possible limits and rounding the final total to ¥50. Rechecked listed counter hours. Individual estimates exclude aggregate rounding. |
| [Glory terms](https://www.glory.co.jp/files/user/selftaxrefund/pdf/STRterms_EN_20261101.pdf) and [locations](https://www.glory.co.jp/selftaxrefund/en/) | 1.1% of pre-tax spend or an alternative rate. Payout drops fractions under ¥100. Reviewed listed hours. Estimates disclose excluded rounding. |

### Unresolved evidence

Global Blue customer services returned 503 and PPIH returned 403. Merchant terms alone do not confirm traveller fees. JPrefund’s 200 days is supported here only by an [industry guide](https://taxfree.jp/en/tax-refund-operators/jprefund/). Dynamic pages for J-TaxRefund, JPrefund and JapanRefund did not establish full schedules. InTaxFree and SAMURAI TAX public marketing pages did not independently establish all traveller fees or procedures. Verify the shop receipt and provider screen before relying on any estimate or cutoff. No universal fee has been inferred from an example.

## Reproduction

Run from the repository root with Playwright Core installed, Chromium available and both baseline commits in Git history. Set CHROME_PATH for a different binary. Use only a local synthetic test origin for visual capture.

```sh
export CHROME_PATH=/usr/bin/chromium
node tests/test-tracker.mjs
node --test tests/companion.test.cjs
node tests/journey.cjs
node staging/build.mjs
# Serve the repository on 127.0.0.1 port 8090 in a separate terminal.
node tests/visual.cjs polished
# Serve the baseline separately on port 8091.
TEST_URL=http://127.0.0.1:8091/ node tests/visual.cjs before
```
