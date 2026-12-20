# Japan Tax-Free Tracker

A private, mobile-friendly page for logging Japan tourist tax-free purchases under the refund system that started on 1 November 2026.

Open `index.html` in a browser, or publish this folder to GitHub Pages. There is no build step. The app does not send your data anywhere. Receipt QR photos and the camera feed are processed on this device only and are never uploaded. The Operators tab is a static comparison; its source links are pages you can open yourself.

Assets on this branch are cache-busted with `?v=10` (HTML and JS/CSS together). Production on `main` stays `?v=7` until a separate release approval. After an update, do a refresh if a tab or style looks stale. See [`docs/RELEASE.md`](docs/RELEASE.md).

## Shopping companion preview (v9)

Development branch only. No production release. The default Purchases view preserves existing bookmarks. Open My trips from the top bar or menu to create a named trip, edit dates or open a folder. New purchases match the purchase date against both inclusive trip dates. Quick Add shows the destination and requires a choice for overlapping dates. The full editor offers saved folders, Unassigned and a new trip name. A selected folder with incomplete dates remains a fallback within its known bounds for new entries.

Existing unassigned receipts also join a unique matching trip when you create or edit one, import data or reopen the app. Opening the app computes matches in memory and the next successful save persists them. Automatic assignments follow purchase and trip date changes. If two trips overlap or no trip matches, those receipts become unassigned. Manual folders and existing labels from older builds stay in place. Explicitly choosing Unassigned keeps that receipt out of automatic filing until you change its purchase date.

Add supports quick drafts, a mixed-rate split, on-device QR scanning directly from Quick Add or Full details and a calculator with user-supplied exchange rates, net refund, gross-charge fees and rewards. Price comparisons do not write a received amount. Photo text recognition requires browser TextDetector support. Paste a Japanese or English total line otherwise. Verify against the receipt.

Departure confirmation is per receipt. Completing the checklist alone never marks purchases as cleared. Refunds tracks actual yen, failed refunds, remaining registration, missing goods, request and follow-up dates. Reminders are in-app only. A blank amount is unknown, zero is explicit. In All trips choose a trip before following airport advice. Reusing a trip name links existing receipts with the same label. For separate visits use distinct names.

Storage stays v2. Receipt metadata uses checks["jtf:receipt:" + id], profiles use checks["jtf:trips"], and the active label uses checks["jtf:active"]. This dictionary survives a normal v7 save. Older versions do not display or maintain these entries. Export a backup before switching versions. On merge, duplicate receipt IDs are reassigned with their metadata and local same-name trip profiles take priority. Replace imports the backup settings. No new account, payment collection, registration submission, notifications or external OCR service.

Offline use requires one successful secure online load and a ready message on Home. Cache scope is limited to this static app shell. External links require internet. File URLs omit offline installation. The designated staging host japan-tax-free-tracker-staging.pages.dev may install the same static shell cache; unrelated pages.dev preview hosts stay excluded. Bump the service worker cache version and URL list together with any asset update. Close old tabs to activate a new release.

### Source checkpoints

- [Japan Tourism Agency](https://www.mlit.go.jp/kankocho/tax-free/page01_000001_00054.html) — departure rules, seven VJW airports and missing goods, checked 2026-12-20.
- [Cash Japan](https://www.cashjapan.com/get-your-refund/) and [Glory](https://www.glory.co.jp/selftaxrefund/en/) — listed cash collection points and hours, checked 2026-12-20. Hours can change. These locations are separate from customs.
- [UNIQLO](https://faq.uniqlo.com/articles/Knowledge/100015857/) — approximate fee spot-checked 2026-12-20. The rest of the comparison retains its original source dates. Before release verify each operator's current source, dates, fees, terminal coverage and conditional restrictions. Preserve unknowns when sources are unavailable.

## Tests

From a checkout of this repository (no extra install for the unit path):

```bash
node tests/test-tracker.mjs --unit
node --test tests/companion.test.cjs
```

`node tests/test-tracker.mjs` also runs the browser suite when Chromium is available (`CHROME_PATH` optional). Tests use synthetic data only. How to release, and how not to deploy a partial asset set, is in [`docs/RELEASE.md`](docs/RELEASE.md).

## Project baseline (DISCOVERY-001)

A product and engineering baseline, including architecture, data model, sources, known limitations and deployment notes, is in [`docs/DISCOVERY-001-product-baseline.md`](docs/DISCOVERY-001-product-baseline.md). A short Traditional Chinese summary is in [`docs/EXECUTIVE-SUMMARY.zh-Hant.md`](docs/EXECUTIVE-SUMMARY.zh-Hant.md).

The approved strategic baseline, approved operating constraints (GOV-001: DEC-004–DEC-010), provisional roadmap, decision log, backlog and Sprint 1 technical assessment are in [`docs/PRODUCT_VISION.md`](docs/PRODUCT_VISION.md), [`docs/ROADMAP.md`](docs/ROADMAP.md), [`docs/DECISION_LOG.md`](docs/DECISION_LOG.md), [`docs/BACKLOG.md`](docs/BACKLOG.md) and [`docs/SPRINT-1-TECHNICAL-ASSESSMENT.md`](docs/SPRINT-1-TECHNICAL-ASSESSMENT.md). The Batch A plan for JTF-10 and JTF-11 is in [`docs/BATCH-A-IMPLEMENTATION-PLAN.md`](docs/BATCH-A-IMPLEMENTATION-PLAN.md). Implementation of that batch is on the development branch only; merging to `main` and deploying GitHub Pages are not approved.

## Privacy

All data stays in this browser’s `localStorage` on your device. Nothing is uploaded. **Do not enter passport, card, or bank numbers.** The published page is an empty tool with no personal data.

Use **Export JSON** before you clear the browser, switch devices, or wipe the site data, then **Import JSON** on the new device. You can merge with existing records or replace them. A v1 backup still imports; new fields (trip, refund method, fee %, scanned URL) get safe defaults.

## Add to Home Screen

On iPhone Safari, use **Share → Add to Home Screen**. The app has a standalone icon and name (**Tax-Free** / 免稅退稅). Icons and `manifest.webmanifest` use relative paths so this works under GitHub Pages at `/japan-tax-free-tracker/` as well as when you open the folder locally.

The page uses `viewport-fit=cover` and a translucent status bar (`black-translucent`). Content, the settings gear and the tab bar are padded with `env(safe-area-inset-*)` so nothing sits under the Dynamic Island, the status bar, or the home indicator — including in landscape and in standalone Home Screen mode. After updating, refresh or delete-and-re-add the Home Screen icon if an old copy of the page is cached.

## Language and settings

There is no large title header. A settings button (gear) in the corner opens **設定 / Settings**, where you can choose **中文** (Traditional Chinese, Cantonese-friendly; the default) or **English**. The choice is stored in `localStorage` (`japan-tax-free-ui-lang`) and is not personal data. The interface shows one language at a time — not bilingual labels. Export, import and clear-all live in Settings.

In Chinese, departure wording uses **離境** (離境清單, 離境日期, 離境機場), not 出發.

## What it tracks

- Shop, purchase date, optional trip, tax-inclusive amount, and tax (with 10% and 8% auto-fill helpers you can still edit)
- Refund operator, whether you have registered, and an optional operator registration deadline (auto-filled only when that operator states a period, for example 180 days)
- After you pick an operator: the registration link, whether airport cash is possible and on which network, and the published fees
- Customs-check deadline, calculated automatically as purchase date + 90 days (90 days counted from the day after purchase)
- Refund method (card / cash / other), an optional manual fee %, estimated net refund, status and notes
- A scanned receipt QR URL, when you scan one

Purchases can be grouped by date, operator or trip. Groups are plain section headers (count, total tax and an estimated net); each purchase is a single card. The list toolbar sits on the page background, not inside an extra panel.

## Receipt QR

On the add/edit sheet, **Scan receipt QR** opens the camera (where the browser allows it) or a photo picker. A decoded URL is matched against operator domains taken only from the research sources. If exactly one operator matches, that operator is pre-selected. If the URL is unrecognised or ambiguous, the app says「未能識別，請自己揀。」(Unrecognised, please choose yourself) and does not guess. `BarcodeDetector` is used when the browser provides it; otherwise a local copy of jsQR is used. iOS Safari often has no `BarcodeDetector`, so the photo-picker + jsQR path is the reliable one there. Camera access also needs a secure context (HTTPS or localhost).

## Estimated net refund

Estimates use only structured fee data already in the comparison research (including known store overrides such as UNIQLO, Takashimaya, PIE VAT, WAmazing, and the Cash Japan / Glory network fees). Where the fee is a range, the estimate is a range. Where it is unknown, the label is **費用未確認／估計** (Fee unknown / estimate). A manual fee % replaces the operator/shop fee only; known cash-network fees are still added for cash when the operator is supported at that airport. Figures marked 估計 are estimates, not a guarantee. Do not treat them as the amount you will receive.

The totals area compares “all to card” against “all in cash”. Cash figures use the departure airport from the checklist when one is set.

## Departure checklist / 離境清單

Enter a departure date (離境日期) and airport (離境機場) (Narita, Haneda, Kansai, Chubu, New Chitose, Fukuoka, Naha, Kobe, or other). The list shows unregistered purchases, purchases set to cash (and whether that airport has Cash Japan and/or Glory, and whether the operator is supported there according to the published lists), and a reminder to do the customs check **before** you drop your bags. Ticked items stay in `localStorage`.

## Operators

The **Operators** / **退稅公司** tab compares refund companies and the two airport cash networks (account, airport cash, fees, CVV, methods, deadlines and source links). Use the operator dropdown (全部 / All) to jump to one card, or reset with All. Search and the Cash / Account / Networks filters still apply (they combine with the dropdown). Each card leads with chips for Account, Cash, Card fee, Cash fee and CVV; the full notes are in a collapsible Details section.

Figures a source does not state are marked 未確認 (Unconfirmed). Third-party figures stay unconfirmed. Fees are often set per shop, not by a government rule — check the receipt or the operator’s page. The comparison was last researched on 1 December 2026 (Asia/Tokyo).

## Reminder

Do the customs check **before** you drop your bags. The check must happen within 90 days, counted from the day after purchase. The minimum is ¥5,000 before tax, per shop, per day.

See the [v9 preview QA report](docs/QA-V9.md) for the offline upgrade test, v7 round trip, operator evidence, visual comparisons and remaining device checks.
