# Provider guidance QA

Synthetic data in Chromium. The baseline is 30f1283. Screenshots use the same three receipts and a 390 px dark viewport, plus a 320 px light check for English.

| Screen | Before | After |
|---|---|---|
| Home | ![Previous Home](before390home.png) | ![One action per purchase](390home.png) |
| Quick Add | ![Generic registration](before390add.png) | ![J-TaxRefund](390add.png) |
| My refund companies | ![Chinese](390accounts.png) | ![English](320accounts.png) |

## Results

- Passed the tracker suite with 1,336 checks, receipt totals (19), smart parser (34), companion (9) and workflow (12).
- Browser suites passed during development. Coverage included journeys, trips, rounds 3 to 5, visual, tax layout, UI refinement, smart receipt UI and staging receipt. After the last changes, repeated the workflow, companion, Round 5 and journey suites.
- Checked 320, 360, 390 and 430 px layouts in light and dark. Standalone CSS and mobile emulation do not cover physical Safari, Android, camera permissions or OS keyboards.
- Local service worker tests covered cache upgrade, offline reload, receipt parsing, 308 handling and stored records. Tested v9 edit and re-export and the v7 round trip.
- Provider guidance uses the existing documented audit. External accounts, official sites and real payouts were not tested. The tracker records user confirmations locally. It cannot verify a provider account or initiate a withdrawal.

## Mobile acceptance

1. Start an unsaved purchase. Choose J-TaxRefund, open account setup and confirm setup. Check that the draft survives and the receipt still requires checking.
2. Select listed in account, then change to JapanRefund. Confirm the status resets and per-receipt instructions appear.
3. Save a purchase and open its Home task. Opening a provider link alone must leave the purchase unchanged.
4. For Ocean after customs, verify that a missing clearance date gives no countdown. Enter a real clearance date and save. Mark withdrawal requested and save again. Check that the reminder moves to waiting for payment. Record a synthetic actual amount of zero and reload.
5. Confirm passport renewal using synthetic data. Review the different instructions for J-TaxRefund, JPrefund and Ocean. Verify older payments are unchanged.
