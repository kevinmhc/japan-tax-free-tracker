# Batch A RC2 report

**Date:** 4 December 2026  
**Branch:** `cursor/batch-a-jtf10-jtf11-0a9b`  
**PR:** https://github.com/kevinmhc/japan-tax-free-tracker/pull/1 (open, not merged)  
**Production:** unchanged. `main` and https://kevinmhc.github.io/japan-tax-free-tracker/ stay at `?v=6`. Do not merge this PR and do not deploy.

## Conditional Pass addendum (4 December 2026)

The Product Manager’s acceptance review of RC2 is a **Conditional Pass**. Production release is not authorised. There is **no RC3** unless later verification finds a defect. The v6 check below did not find one.

Documented and verified in this pass:

- `docs/RELEASE.md` rollback now states that `?v=6` does not know `japan-tax-free-purchases-v1-cleanup-pending` and will not show the incomplete-deletion banner, and records what was verified when someone uses v6 anyway.
- Unit tests and the real v6 page (`tests/fixtures/v6/`, production commit `5b1b4af`) cover opening v6, editing and saving, clear-all, and a replace import while a marker and leftover last-good/corrupt copies are present. After returning to this branch, those leftovers stay quarantined: not offered as a restore, and not copied onto the primary list. No defect. `node tests/test-tracker.mjs --unit` exited 0. `node tests/test-tracker.mjs` exited 0.
- Founder phone steps, synthetic data only, are in `docs/BATCH-A-FOUNDER-UAT.md`. The live site must not be used. Until an approved HTTPS staging origin exists, the LAN preview is the only non-production path, and plain HTTP may block the camera.

Production stays at `?v=6`.

This note covers the PM hold on RC1. It does not repeat the Batch A plan. RC1 remains `docs/BATCH-A-DELIVERY-REPORT.md`.

## Fix

Incomplete deletion is now stored on the device under `japan-tax-free-purchases-v1-cleanup-pending` (schema version 2, primary key unchanged).

- The marker is written before the primary list is emptied. If that write fails, the clear stops and the existing records stay.
- After a reload, the marker is still read. The banner stays up, with **再試完成刪除 / Try the deletion again**.
- Leftover `last-good` and `corrupt` values from that deletion are not offered as a restore, and restore does not copy them back onto the primary list.
- Deletion is reported complete only after those recovery copies and the marker are gone.
- A storage read that throws does not rewrite or delete the primary list.
- If the primary was already cleared and a later save added new records, retry removes the quarantined copies and leaves the newer records.
- Recovery copy in Traditional Chinese and English now says that restoring the last successful save replaces the current list, so later edits are missing.

**Fix commit:** `de38e964c8dbd416f61a48e7273ad044bd81e9cf`

## Regression tests

```bash
node tests/test-tracker.mjs --unit
node tests/test-tracker.mjs
```

Both commands were run on this branch after the fix.

| Command | Exit |
|---|---|
| `node tests/test-tracker.mjs --unit` | **0** (`Unit and static checks passed.`) |
| `node tests/test-tracker.mjs` | **0** (`All tests passed.`) |

Covered in those runs:

- Marker cannot be saved: primary and last-good stay as they were; deletion is not called complete.
- `removeItem` fails for last-good: primary is empty, last-good remains, completion is refused, language is kept.
- Reload (a new `loadStore` against that storage, and a browser reload): the incomplete state is still visible; restore is refused; the quarantined shop is not shown and the restore dialog does not open.
- Retry then removes the recovery copy and the marker. A later load is not pending.
- Retry does not delete a newer primary when the marker already records that the old primary was cleared.
- A throwing `getItem` leaves the stored primary and last-good bytes in place.

Browser evidence for the reload path: the clear dialog showed `刪除尚未完成`, and after reload `#cleanup-banner` was visible until retry.

## QR regression

Passed in the full suite. The photo is the committed synthetic fixture `tests/fixtures/jtr-qr.png` (it encodes `https://j-taxrefund.com/refund/abc`). The harness no longer generates a QR at runtime and does not need the `qrcode` Python package.

Result: scanned URL `https://j-taxrefund.com/refund/abc`, operator pre-selected **J-TaxRefund**.

**Physical camera: not tested.** This environment has no device camera run.

## v6 rollback

The files in `tests/fixtures/v6/` are the production application at `5b1b4af` (`app.js` SHA-256 `b63e3b7cf02ee64d78626fb351ea01d9a1776f9b67f67f192fa4087b2eabe4c9`, identical to `git show 5b1b4af:app.js`). The unit check locks that hash. The browser check loads that v6 page (`/tests/fixtures/v6/index.html`) and this branch’s v7 page on the same local origin, with one synthetic record:

1. v6 shows `from v6`.
2. v6 saves `from v6 again`. v7 shows that text.
3. v7 saves `from v7` and writes last-good. v6 shows `from v7`, one card, and does not bring back the older note.
4. A different last-good shop plus the deletion marker are present. v6 still shows only `from v7` (it ignores both side keys).
5. v6 saves `from v6 return`. v7 shows that text.

No live user data was read or copied.

## Remaining limitations

- If storage rejects every write, the marker cannot be saved, so the clear stops and nothing is deleted. That is intentional. A marker that cannot be persisted cannot be remembered after reload; the code does not empty the list in that case.
- v6 does not know the marker. It will not restore a quarantined last-good (it never read that key). It also will not show the “deletion not complete” banner. Opening this branch again shows the banner and still will not restore that copy.
- Last-good outside a deletion is still only the last successful save. The dialog now says a restore drops later edits.
- Safe-area CSS was not changed. The iPhone 18 Pro Home Screen check was not repeated on a device.
- No GitHub Actions workflow. The receipt-QR camera path on a phone was not run.

## Founder UAT (do not use the live site)

Do **not** open https://kevinmhc.github.io/japan-tax-free-tracker/ for this check. That origin holds the real on-device records.

1. On a computer, check out `cursor/batch-a-jtf10-jtf11-0a9b` (PR #1). Do not merge it.
2. From the repository root, serve only this folder:

   ```bash
   python3 -m http.server 8765 --bind 0.0.0.0
   ```

3. On the phone, join the same Wi-Fi as the computer and open `http://<computer-lan-ip>:8765/`. Find the computer’s LAN address with `ipconfig getifaddr en0` (macOS) or `hostname -I` (Linux). iOS may ask to allow local-network access.
4. That origin is not `kevinmhc.github.io`, so the phone’s production `localStorage` is not used. Enter synthetic purchases only.
5. To look at the production v6 app against the same synthetic preview storage, open `http://<computer-lan-ip>:8765/tests/fixtures/v6/index.html` on that same preview. Still do not use the live site.
6. Stop the server when finished. Nothing was uploaded to GitHub Pages.

Camera access over plain `http` on a phone may be blocked. The photo QR check above was run in desktop Chromium against the committed fixture.
