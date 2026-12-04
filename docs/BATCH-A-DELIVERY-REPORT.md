# Batch A delivery report — JTF-10 and JTF-11

**Date:** 3 December 2026  
**Branch:** `cursor/batch-a-jtf10-jtf11-0a9b` (child of `sprint-1-batch-a`)  
**Base for review:** `main`  
**Production:** not deployed. `main` and the live GitHub Pages site stay at cache-bust `?v=6`. This pull request is for review only and must not be merged until a separate Founder release approval.

## Implementation status

| Ticket | Status |
|---|---|
| JTF-10 Data Loss Protection | Implemented on this branch, including the four PM Final Review amendments and the five open-point decisions. |
| JTF-11 Testing and release workflow | Implemented: repository-relative harness, `docs/RELEASE.md`, matching `?v=7` on this branch, no GitHub Actions workflow. |
| JTF-5 safe-area CSS | Not reopened. The iPhone 18 Pro Home Screen standalone scenario is a regression checklist item in `docs/RELEASE.md`. The Playwright `html.simulate-safe-area` gate passed. |
| Batch B, Batch C, JTF-6–JTF-9, JTF-19, country modules, architecture refactor | Not started. |
| Optional export reminders | Deferred, as decided. |
| GitHub Actions | Deferred, as decided. |
| Cloud sync, accounts, payments, paywall | Not added. Recovery stays local and free. |

DEC-008 (Product Manager clarification) and DEC-010 (Founder-approved minimum free-feature list) are in commit `a18737f`.

## What shipped

Schema version stays **2**. The primary key stays `japan-tax-free-purchases-v1`.

Added keys, used only on this device:

- `japan-tax-free-purchases-v1-last-good` — the last primary payload that was written successfully. It is not a history and it is not a file you can move to another phone.
- `japan-tax-free-purchases-v1-corrupt` — the original string when the primary value cannot be used as a purchase list.

Behaviour:

- A missing primary key is still an empty first run. A storage read that throws is a different state: recovery, not an empty list.
- Invalid JSON, or a value that is not an object with a `purchases` array, is kept as-is. The app does not replace it with an empty store.
- If some rows in a valid array fail validation, those rows are not dropped. The original payload stays, the dialog states how many rows could and could not be read, and nothing is overwritten until the user confirms.
- While that recovery is unresolved, adding, editing, deleting, importing, and checklist or group changes do not write.
- A successful primary save updates last-good. If only the last-good write fails, the primary save still stands and the app does not report it as a failed purchase save.
- If the primary write fails, last-good is left unchanged and the on-screen list is put back to what is actually stored.
- Export may include optional `uiLang`. It is applied only when the user confirms **replace**. Merge leaves the current language. v1 arrays and v2 files without `uiLang` still import. A failed import does not change the records already stored.
- Replace import shows a confirmation step with an export action before the overwrite.
- Clear-all requires a separate acknowledgement, offers export first, deletes the primary list and both recovery copies, and keeps `japan-tax-free-ui-lang`. If a recovery copy cannot be removed, the app says deletion is **not** complete.
- Copy in Traditional Chinese and English states that the on-device copy is not a portable backup. It does not name a cloud drive, and it does not tell the user to clear site data as the way to recover.

This branch’s `index.html` references `styles.css`, `i18n.js`, `operators-data.js`, `jsqr.js`, and `app.js` all at `?v=7`.

## Acceptance criteria

| Criterion | Result |
|---|---|
| Valid v2 store loads; missing key is an empty store; primary key unchanged | Passed (unit) |
| Invalid JSON and an object without a `purchases` array are not shown as an empty store; the raw string is kept | Passed (unit and browser) |
| Invalid rows inside a valid array are not silently discarded; counts are shown; unconfirmed overwrite is refused | Passed (unit and browser). This follows the PM amendment and replaces the plan’s “skip bad rows on load” sentence. |
| Storage read failures are distinct from a missing store | Passed (unit) |
| Normal writes are blocked while recovery is unresolved | Passed (unit and browser) |
| Last-good restore returns the previous valid snapshot | Passed (unit and browser) |
| Primary `setItem` failure does not update last-good and leaves memory matched to storage | Passed (unit and browser) |
| Successful save updates last-good; a last-good-only failure does not fail the primary save | Passed (unit) |
| `uiLang` on export; v1 array, v2 without `uiLang`, and v2 with `uiLang` all import; replace applies language, merge does not | Passed (unit). Browser export includes `uiLang`. |
| No passport, card, or bank fields in the store, recovery keys, export, or fixtures | Passed (unit and static scan) |
| Recovery UI can download the original, restore last-good, and discard only after acknowledgement | Passed (browser). Screenshots below use synthetic “Sample Shop” data only. |
| Clear-all cannot finish without acknowledgement; recovery copies are removed; language is kept; incomplete cleanup is not called complete | Passed (unit and browser) |
| Failed import leaves existing cards | Passed (unit and browser) |
| Failed save shows a visible error | Passed (browser) |
| Language switch and existing purchase, operator, checklist, and safe-area flows | Passed (browser), except the QR photo case noted under skips |
| `--unit` exits non-zero when an estimate assertion fails | Checked by temporarily changing the ¥5,500 tax expectation; exit code was 1. The harness was restored. The committed suite exits 0. |
| `docs/RELEASE.md` covers `?v=` discipline, batch upload, commit file-list confirmation, Home Screen refresh, and the iPhone 18 Pro safe-area regression | Done |
| Repository-relative tests; no `/workspace/japan-tax-free` paths | Done |
| Backward read of data saved by this version | Passed (unit): primary JSON keys stay `version`, `purchases`, `departureDate`, `airport`, `checks`, `groupBy` at schema 2. A reader shaped like the previous version keeps the purchase. A backup that adds `uiLang` still yields that purchase. Recovery keys are separate from the primary payload, so the previous app ignores them. Rollback instructions do not say to clear site data. |

## Commits

| Commit | Contents |
|---|---|
| `a18737f` | DEC-010 minimum free-feature list and the Product Manager’s DEC-008 clarification, plus the note that Batch A implementation was approved without a production release. |
| `4b6b11e` | JTF-11 harness (`tests/test-tracker.mjs`), `.gitignore`, and `docs/RELEASE.md`. Verified against the then-current `?v=6` files. |
| `285131f` | JTF-10 recovery and import safety, `?v=7` on this branch, recovery tests, and the synthetic screenshots. |

## Tests

Command, from the repository root:

```bash
node tests/test-tracker.mjs --unit
node tests/test-tracker.mjs
```

The full command needs `playwright-core` resolvable from this repo and a Chrome/Chromium binary (`CHROME_PATH` or `/usr/bin/google-chrome`). `playwright-core` is not committed; install it locally if you run the browser section. There is still no GitHub Actions workflow.

**Result of the final full run:** exit 0. The log ends with `All tests passed.` No assertion failed.

**Skipped:** the receipt-QR photo check. `python3` could not import `qrcode`, so the harness recorded `QR photo fixture skipped (qrcode package unavailable)` and continued. Camera scanning was not exercised. Every other browser flow in the harness ran, including add, edit, export, merge, failed import, confirmed replace, confirmed clear-all, language switch, operator filters, the safe-area simulation, corrupt recovery, partial-row recovery, and a failed save.

**Not run on a physical device:** the iPhone 18 Pro Home Screen standalone safe-area check. CSS for that layout was not changed. `docs/RELEASE.md` still requires the device check after any future chrome or padding change. The in-repo Playwright gate (`html.simulate-safe-area`, gear and content below a 62px stand-in, tab bar above a 34px stand-in) passed.

## Recovery screenshots

Synthetic data only (`Sample Shop`, amounts already used by the public test fixtures). No personal export.

![Chinese recovery dialog](screenshots/recovery-zh.png)

![English recovery dialog](screenshots/recovery-en.png)

![Failed save returns to the stored Sample Shop record](screenshots/recovery-save-error.png)

## Backward compatibility and rollback

A store written by this version is the same schema version 2 object the previous app already reads. `uiLang` is not stored in the primary key. It is an optional export field; the previous importer ignores unknown fields. The new keys are ignored by the previous app. Leave them in place on rollback. Do not clear site data as the default rollback step. If someone is inside the recovery dialog, download the original or export JSON before going back to the previous build, because that build cannot show those keys.

The unit test `readPrimaryAsPreviousVersion` loads the JSON produced by `saveStore` the way the previous reader did and checks that the synthetic purchase is still there.

## Known issues, deviations, and remaining risks

- **Deviation from the written plan, required by the PM amendment:** invalid rows inside an otherwise valid `purchases` array are no longer dropped on load. They keep the original payload in recovery until the user confirms.
- **No per-row repair editor.** The dialog can download the original, restore the last successful save, retry the read, keep only the readable rows after confirmation, or empty the device after confirmation.
- **Last-good is best-effort.** If that extra write fails, the previous successful snapshot can remain. A later recovery could offer that older snapshot. The primary save is still the one that succeeded.
- **Incomplete clear does not survive a reload as a banner.** If removing a recovery key throws, the app says deletion is not complete and will not update last-good while that attempt is still on screen. After a reload, a readable primary store loads normally. A leftover recovery key is not shown until the primary becomes unreadable again. Retrying clear-all removes it when `removeItem` works. This path was unit-tested; it is not the normal clear.
- **QR photo regression skipped** in this environment, as noted above.
- **Physical iPhone check not repeated here.**
- **Do not merge this pull request to `main`.** GitHub Pages is served from `main`. Merging would publish `?v=7` without the separate release approval. Uploading only some of the `?v=7` files would leave the live site on a mixed asset set.

## How to preview without deploying

1. Stay on `cursor/batch-a-jtf10-jtf11-0a9b`. Do not push to `main` and do not merge the pull request.
2. From the repository root, run `node tests/test-tracker.mjs --unit`.
3. For the browser suite, install `playwright-core` locally and run `node tests/test-tracker.mjs`.
4. To click through the app, serve this folder locally (for example `python3 -m http.server`) and open the local URL. That does not update https://kevinmhc.github.io/japan-tax-free-tracker/.
5. The live site should still reference `?v=6` until a later, separate release.
