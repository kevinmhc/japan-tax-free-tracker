# Japan Tax-Free Tracker

A private, mobile-friendly page for logging Japan tourist tax-free purchases under the refund system that started on 1 November 2026.

Open `index.html` in a browser, or publish this folder to GitHub Pages. There is no build step. The app does not send your data anywhere. Receipt QR photos and the camera feed are processed on this device only and are never uploaded. The Operators tab is a static comparison; its source links are pages you can open yourself.

Assets are cache-busted with `?v=6`. After an update, do a refresh if a tab or style looks stale. An application change must bump every cache-busted reference together. Production on `main` stays at `?v=6` until a separate release approval. See [`docs/RELEASE.md`](docs/RELEASE.md).

## Tests

From a checkout of this repository (no extra install for the unit path):

```bash
node tests/test-tracker.mjs --unit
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

Enter a departure date (離境日期) and airport (離境機場) (Narita, Haneda, Kansai, Chubu, New Chitose, Fukuoka, Naha, Kobe, or other). The list shows unregistered purchases, purchases set to cash (and whether that airport has Cash Japan and/or Glory, and whether the operator is supported there according to the published lists), and a reminder to do the customs kiosk or Visit Japan Web check **before** you drop your bags. Ticked items stay in `localStorage`.

## Operators

The **Operators** / **退稅公司** tab compares refund companies and the two airport cash networks (account, airport cash, fees, CVV, methods, deadlines and source links). Use the operator dropdown (全部 / All) to jump to one card, or reset with All. Search and the Cash / Account / Networks filters still apply (they combine with the dropdown). Each card leads with chips for Account, Cash, Card fee, Cash fee and CVV; the full notes are in a collapsible Details section.

Figures a source does not state are marked 未確認 (Unconfirmed). Third-party figures stay unconfirmed. Fees are often set per shop, not by a government rule — check the receipt or the operator’s page. The comparison was last researched on 1 December 2026 (Asia/Tokyo).

## Reminder

Do the customs kiosk or Visit Japan Web check **before** you drop your bags. The check must happen within 90 days, counted from the day after purchase. The minimum is ¥5,000 before tax, per shop, per day.
