# Japan Tax-Free Tracker

A private, mobile-friendly page for logging Japan tourist tax-free purchases under the refund system that started on 1 November 2026.

Open `index.html` in a browser, or publish this folder to GitHub Pages. There is no build step. The app does not send your data anywhere. The Operators tab is a static comparison; its source links are pages you can open yourself.

## Privacy

All data stays in this browser’s `localStorage` on your device. Nothing is uploaded. **Do not enter passport, card, or bank numbers.** The published page is an empty tool with no personal data.

Use **Export JSON** before you clear the browser, switch devices, or wipe the site data, then **Import JSON** on the new device. You can merge with existing records or replace them.

## What it tracks

- Shop, purchase date, tax-inclusive amount, and tax (with 10% and 8% auto-fill helpers you can still edit)
- Refund operator, whether you have registered with that operator, and an optional operator registration deadline
- Customs-check deadline, calculated automatically as purchase date + 90 days (90 days counted from the day after purchase)
- Refund status and notes

The upcoming-deadlines list is sorted by the nearest date and highlights items that are overdue or due within 14 days. Customs deadlines are omitted once status is “Refund received”.

## Reminder

Do the customs kiosk or Visit Japan Web check **before** you drop your bags. The check must happen within 90 days, counted from the day after purchase. The minimum is ¥5,000 before tax, per shop, per day.

The **Operators** tab compares refund companies (account, airport cash, fees, CVV, methods, deadlines and source links). Figures a source does not state are marked 未確認 (Unconfirmed). Fees are often set per shop. The comparison was last researched on 1 December 2026 (Asia/Tokyo).

Operator fees and payout timing are set by each shop’s refund company, not by a government rule — check the receipt or the operator’s page.
