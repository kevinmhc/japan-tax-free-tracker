# Batch A Implementation Plan — JTF-10 and JTF-11

**Document:** BATCH-A-IMPLEMENTATION-PLAN.md  
**Date:** 3 December 2026 (Asia/Hong_Kong)  
**Role:** Software Engineer / Technical Lead  
**Status:** **Planning only.** GOV-001 approved operating principles DEC-004–DEC-010, the DEC-010 minimum free-feature list is Founder-approved, and JTF-5 is Passed / Closed. On 2026-12-03 the Product Manager accepted the objectives and proposed scope of JTF-10 and JTF-11 in principle; the existing plan remains under final Product Manager review and still awaits Founder implementation approval. **This document does not authorise application implementation or production deployment.** Await a final Sprint 1 implementation approval before changing application functionality, bumping `?v=`, committing application files, or deploying.

**Cross-references:** [Sprint 1 technical assessment](./SPRINT-1-TECHNICAL-ASSESSMENT.md) · [Decision log](./DECISION_LOG.md) · [Backlog](./BACKLOG.md) · [Roadmap](./ROADMAP.md) · [DISCOVERY-001 baseline](./DISCOVERY-001-product-baseline.md) §8

This plan grounds the existing JTF-10 and JTF-11 assessments in the current code. It does not repeat the discovery audit.

---

## 1. Scope and constraints

Batch A is only:

- **JTF-10 — Data Loss Protection**
- **JTF-11 — Testing & Release Workflow**

Out of scope: JTF-6, JTF-7, JTF-8, JTF-9; Sprints 2–4; Phase 2–3; additional country modules; a major architecture refactor; a backend; paid features; monetisation infrastructure; collecting passport, payment-card or banking credentials; in-app operator registration or refund intermediation; iCloud / Drive / any cloud sync.

Approved principles that this batch must honour (GOV-001):

| ID | Implication for Batch A |
|---|---|
| DEC-004 | Recovery stays local-first: `localStorage` plus a user-held JSON file. No cloud safety net, and the UI must not imply one. |
| DEC-005 | Work ships as the existing installable web app, not a native client. |
| DEC-006 | Do not rename `japan-tax-free-purchases-v1`. Keep schema version **2**. v1 arrays and v2 objects, including backups without new optional fields, must still import. New storage keys and export fields are additive. |
| DEC-007 | No secrets in the UI, store, recovery keys, export, or test fixtures. |
| DEC-008 | No in-app operator registration, login to operator platforms, or refund intermediation in this product. (The Product Manager clarified on 2026-12-03 that a separate personal assistant may help the Founder with registration under stated conditions; see the Decision Log. The personal assistant must not become an indirect commercial refund-intermediation service.) |
| DEC-009 | No payment or paywall work. |
| DEC-010 | Export/import and any new on-device recovery remain available to all users, as part of the Founder-approved minimum free-feature guarantee (2026-12-03). |

JTF-5 is closed. Batch A must not reopen safe-area CSS. JTF-11 must add the iPhone 18 Pro Home Screen standalone safe-area scenario to the regression checklist.

Current live cache-bust token remains `?v=6`. **Do not bump `?v=` in a docs-only commit.** If implementation is later approved and changes `app.js`, `i18n.js`, `index.html` or `styles.css`, that application release must bump **all** cache-busted assets together to `?v=7` and update tests and the README that hard-code `?v=6`.

---

## 2. JTF-10 — Data Loss Protection

| | |
|---|---|
| **Complexity** | **M** (unchanged from the Sprint 1 assessment) |
| **Feasibility** | Yes, on-device only |

### 2.1 Current behaviour (code as of `?v=6`)

Inspected: `app.js` (`loadStore`, `saveStore`, `emptyStore`, `exportPayload`, `parseImport`, `exportJson`, `onImportFile`, `applyImport`, `clearAll`), `i18n.js` (`LANG_KEY`, `loadLang`, `saveLang`), and the exported `TaxFreeTracker` API.

| Area | Current fact | Gap |
|---|---|---|
| Primary store | Key `japan-tax-free-purchases-v1`, schema version 2. Fields: `version`, `purchases`, `departureDate`, `airport`, `checks`, `groupBy`. | — |
| `loadStore` | `try/catch` around `localStorage.getItem` + `JSON.parse`. Missing key → `emptyStore()`. Invalid JSON, a non-object, a missing `purchases` array, or any thrown exception → **`emptyStore()` with no copy of the raw string**. Invalid rows are dropped by `normalizePurchase(..., false)` on a valid array. | Silent empty store on corrupt or ill-shaped JSON. Raw data is discarded. |
| `saveStore` | Builds the payload and calls `localStorage.setItem` with **no `try/catch`**. No last-good snapshot. Callers already mutate `state.store` then call `saveStore` then `render()`. | Quota / private-mode failures are unhandled. In-memory state can diverge from what is actually stored. A successful write overwrites the only copy. |
| Export | `exportPayload` writes `version`, `exportedAt`, `purchases`, `departureDate`, `airport`, `checks`, `groupBy`. Filename `japan-tax-free-backup.json`. | **`japan-tax-free-ui-lang` is omitted.** |
| Import | `parseImport` accepts a v1 array or a v2 object with `purchases`. Unknown fields are ignored. Merge or replace; replace may also apply departure/airport/checks/groupBy extras. | No language metadata to restore. English error strings in `parseImport` are hard-coded (`"That file is not valid JSON."`, etc.), not `t(...)`. |
| Clear all | `clearAll` confirms with `import.clearConfirm` (the copy already *mentions* exporting first), then assigns `emptyStore()` and `saveStore`. It does not clear `japan-tax-free-ui-lang`. | Confirm is advisory only; there is no export action in the flow and no second acknowledgement that data will be unrecoverable without a backup. |
| Language | Separate key `japan-tax-free-ui-lang` in `i18n.js`. `saveLang` already has `try/catch` (failure is silent). | Not part of the purchase backup. |
| Test API | `TaxFreeTracker` exports `STORAGE_KEY`, `SCHEMA_VERSION`, `exportPayload`, `parseImport`, `normalizePurchase`, but **not** `loadStore`, `saveStore` or `emptyStore`. | Unit tests cannot exercise corrupt-load or failed-save paths without exporting those helpers (or equivalent). |

The existing clear-all string is not treated as sufficient protection.

### 2.2 Affected files (when implementation is later approved)

| File | Change |
|---|---|
| `app.js` | Recovery-aware `loadStore`; `try/catch` on `saveStore`; last-good snapshot; optional `uiLang` on export/import; `clearAll` flow; recovery UI wiring; export `loadStore` / `saveStore` / `emptyStore` and recovery helpers on the `TaxFreeTracker` API for tests. |
| `i18n.js` | New zh/en strings for save failure, corrupt-data recovery, last-good restore, clear-all export-first, and honest “no cloud backup” copy. Optional: export-reminder copy. |
| `index.html` | Recovery and strengthened clear-all markup in Settings (or a small modal). No passport/card/bank fields. |
| `styles.css` | Minimal layout for the recovery banner/modal, consistent with the existing settings UI. **Do not** change safe-area padding. |
| Test harness (JTF-11) | New unit (and a few Playwright) cases listed in §2.5. |

No change to `operators-data.js`, icons, or `manifest.webmanifest` is required for JTF-10.

### 2.3 Implementation approach (recommended defaults)

These defaults are for PM / Founder confirmation with the implementation approval. They follow the Sprint 1 assessment and do not invent cloud features.

**Storage keys (additive; do not rename the primary key):**

- `japan-tax-free-purchases-v1` — unchanged primary store.
- `japan-tax-free-ui-lang` — unchanged.
- `japan-tax-free-purchases-v1-last-good` — last **successful** serialized primary payload (same JSON shape as the primary store, not a second schema).
- `japan-tax-free-purchases-v1-corrupt` — raw string retained when the primary value cannot be parsed or is the wrong shape.

Keep `SCHEMA_VERSION` at **2**. Optional export metadata is not a schema bump.

**(1) Corrupt or ill-shaped primary store.** If `getItem` returns a non-empty string and `JSON.parse` fails, or the value is not an object with a `purchases` array, write that raw string to the corrupt key (best-effort) and enter a **recovery** state. Do **not** present a silent empty list as if the user had no records. A genuine missing key remains an empty store (first run). Rows that fail `normalizePurchase` inside a valid array stay skipped, as today; that is cleanup, not a full-store failure. Recovery UI should offer, in order:

1. Download the raw string (so the user can keep it).
2. Restore from last-good, if a valid snapshot exists, then save as primary.
3. Retry parse (in case of a transient read).
4. Discard, only after an explicit acknowledgement, then `emptyStore()`.

**(2) Last-good snapshot.** After a **successful** primary `setItem`, write the same JSON to the last-good key. If the last-good write fails (quota), do not roll back the successful primary save; last-good is best-effort. Do not treat last-good as a portable backup.

**(3) `saveStore` failures.** Catch `setItem` failures (quota, private mode / `SecurityError`). Tell the user the save did **not** persist. Then reconcile memory with storage: re-read the primary key (or keep a pre-save clone) so the on-screen list matches what is actually stored. Do not update last-good after a failed primary write.

**(4) Language on export/import.** Add optional `uiLang` (`"zh"` or `"en"`) to `exportPayload`. `parseImport` reads it into `extras` when valid and ignores it when absent or invalid. **Recommended default:** apply `uiLang` only on **replace** import; **merge** leaves the current UI language. v1 arrays and v2 files without `uiLang` continue to import.

**(5) Clear-all.** Replace the single advisory confirm with a flow that either runs **Export JSON** first, or requires a distinct acknowledgement that the records will be unrecoverable on this device. Do not clear `japan-tax-free-ui-lang`. Do not clear last-good until the user has completed an agreed discard path (recommended: after a successful clear, also clear last-good and the corrupt key so a later restore cannot silently resurrect deleted purchases). That last point should be confirmed with the PM (delete should mean delete; recovery keys must not undo a deliberate clear).

**(6) Optional export reminder (copy only).** A Settings or purchases banner if the store has records and the user has not exported in this session (or since a simple on-device `lastExportedAt` flag). No push notifications, no service worker, no native alerts. This can slip to a follow-up if Batch A needs to stay tight; items (1)–(5) are the core.

**Honesty in copy:** last-good and the corrupt-key stash vanish if the user clears site data or switches phones. The only portable protection is a JSON file the user keeps. The UI must say so. Do not mention iCloud, Drive, or an account.

**Testability:** export `loadStore`, `saveStore`, `emptyStore`, storage-key constants, and recovery helpers on `TaxFreeTracker`. In Node, inject a mock `localStorage` on `global` at call time (the IIFE already reads `global.localStorage` when the function runs, not at load).

### 2.4 Migration risks

| Risk | Mitigation |
|---|---|
| Silent data loss during a botched recovery implementation | Write tests for corrupt JSON, ill-shaped JSON, and last-good restore before enabling the new `loadStore` path. Never `removeItem` the primary key until a valid replacement has been written, except on an explicit discard or clear-all. |
| Quota pressure from storing two copies | Last-good is best-effort. If only last-good `setItem` fails, keep the primary save and do not alarm as if the purchase save failed. |
| Old builds after new keys exist | Older `?v=6` code ignores unknown keys. Residue is harmless. |
| New `uiLang` field in exports | Older `parseImport` ignores unknown fields. Forward-compatible. |
| Clear-all vs last-good | If last-good is not cleared on a deliberate clear-all, a later “restore” could bring back deleted records. Confirm the rule in §2.3 (5) before coding. |
| In-memory divergence on failed save | Re-read or revert; do not `render()` the unsaved mutation as if it were persisted. |
| Secrets | Recovery payloads are the existing store plus raw JSON the user already had. Forbid any new secret fields. |

Do not migrate existing users through a schema 3 bump for this work.

### 2.5 Acceptance tests

Unit tests (mock `localStorage`):

- Valid v2 store loads as today; missing key → empty store; storage key name unchanged.
- Invalid JSON and a parseable object **without** a `purchases` array do **not** present as a silent empty store; the raw string is retained and recovery is signalled.
- Last-good restore recovers the previous valid snapshot.
- `setItem` failure returns an error, does not update last-good, and leaves memory consistent with the primary key.
- Successful save updates last-good.
- `exportPayload` may include `uiLang`; `parseImport` still accepts a v1 array, a v2 file without `uiLang`, and a v2 file with `uiLang`.
- Replace vs merge language behaviour matches the agreed default.
- Privacy: no passport/card/bank fields in recovery keys, export shape, or fixtures.

Playwright / UI (once markup exists):

- Recovery UI can export raw, restore last-good, and discard only after acknowledgement.
- Clear-all cannot complete without the agreed export or acknowledgement step.
- Language switch and existing purchase flows still work.
- Failed save surfaces a visible error (inject a stubbed `setItem`).

Existing import, estimate, privacy and wording tests must remain green or be updated in lockstep. This planning document itself must not change those behaviours.

### 2.6 Rollback (for when an implementation commit later ships)

This is a static GitHub Pages site served from `main`. Rollback is **revert or restore the previous commit on `main`**. If that application release bumped cache-busting to `?v=7`, the restored HTML must again reference the asset set that matches it (typically `?v=6` if rolling back the first JTF-10 ship). Ask the user to pull-to-refresh or delete and re-add the Home Screen icon.

After rollback:

- Unused last-good / corrupt keys are ignored by `?v=6` and may be left in place.
- A backup that contains `uiLang` still imports on the old parser (field ignored).
- If a user is mid-recovery, export the raw and last-good strings **before** reverting, if possible; the old build cannot see those keys.

---

## 3. JTF-11 — Testing and Release Workflow

| | |
|---|---|
| **Complexity** | **M** (unchanged from the Sprint 1 assessment) |
| **Feasibility** | Partial. Unit tests and a release checklist are feasible. Fully automated production deploy is **not** feasible while the GitHub connector cannot push and releases are manual signed-in browser uploads (DISCOVERY-001 §8.2). This plan does not paper over that constraint. |

### 3.1 Current behaviour

| Fact | Detail |
|---|---|
| Harness location | `/workspace/japan-tax-free/test-tracker.mjs` — **working copy only**, not in the public repository. |
| How it runs | Node `require` of the IIFEs (`./tracker/app.js`, `operators-data.js`, `i18n.js`), then Playwright / `playwright-core` + Chromium (`CHROME_PATH` or `/usr/bin/google-chrome`) against a local static server. |
| Split | Unit tests run first; if they fail, the script exits before browser tests. After the browser section, further **static file** assertions (privacy, `?v=6`, safe-area CSS, relative icon paths) run in the same file. |
| Hard-coded paths | `TRACKER = "/workspace/japan-tax-free/tracker"`. Screenshot paths under `/workspace/japan-tax-free/` (`v2-*.png`, `v5-safearea.png`, `tracker-screenshot.png`, …). |
| Repo layout mismatch | On GitHub Pages the site **is** the repository root (`index.html` at `/`). The working copy nests those files under `tracker/`. A repo-hosted harness must resolve files relative to the test file / repo root, not `/workspace/...`. |
| CI | **None** on `main`. |
| Deploy | Manual upload in **small batches** on github.com, wait for each batch, then open the commit file list and confirm every path. Large batches have returned HTTP **400/422** and dropped files. The GitHub connector **cannot push**. |
| Privacy tests | Already assert no passport/card/bank fields, no CDN tags, and no personal data in shipped files. |
| Safe-area tests | Playwright `html.simulate-safe-area` hook and CSS assertions exist. They were never sufficient to close JTF-5; the Founder device check has now passed and becomes a **regression** item. |

There is no `package.json` in the published folder.

### 3.2 Affected files (when implementation is later approved)

| File | Change |
|---|---|
| `tests/test-tracker.mjs` (new in the **repository root** layout) | Successor of the working-copy harness: repo-relative paths via `import.meta.url`; `--unit` flag so CI can skip Playwright; no hard-coded `/workspace/japan-tax-free` paths; screenshot output to a gitignored artifacts directory. |
| `tests/README.md` or a short “How to test” section in `docs/RELEASE.md` | How to run unit tests and the optional browser suite. |
| `docs/RELEASE.md` (new) | Release checklist in §3.4. |
| `.gitignore` | Ignore test artifacts and screenshots; never ignore source tests. |
| `.github/workflows/unit-tests.yml` (optional) | Node unit tests on `push`/`pull_request` to `main`, **if** the Founder enables GitHub Actions. Adding the workflow file is not the same as Actions being enabled, and it does **not** deploy. |
| `README.md` | One paragraph pointing at how to run tests and at `docs/RELEASE.md`. |
| Existing `test-tracker.mjs` in the working copy | Superseded once the repo copy exists; do not publish personal screenshots or export files. |

Do not upload Kevin’s `localStorage` exports, purchase-data screenshots, or secrets. Do not publish the working-copy PNG captures (`v2-*.png`, `v5-safearea.png`, etc.) into the product site unless they are confirmed to contain no personal data and are explicitly wanted as fixtures.

### 3.3 Implementation approach

1. **Move a repo-relative successor of the harness into the repository.** Resolve the site root from `import.meta.url` (in the published repo, that root is the directory that contains `index.html` and `app.js`). Drop `/workspace/japan-tax-free/tracker`. Document: from a checkout of `kevinmhc/japan-tax-free-tracker`, run `node tests/test-tracker.mjs --unit` (and `node tests/test-tracker.mjs` for the full suite when Chromium is available).
2. **Keep the unit / browser split explicit.** CI, if any, runs **unit + static-file assertions** only (deadlines, estimates, import, privacy, `?v=N`, safe-area CSS presence). Playwright remains local or an optional job: heavier image, Chrome path differences, and screenshot artifacts must not land on the Pages site.
3. **Write `docs/RELEASE.md`** with the checklist in §3.4. Be honest: there is no CI today; failed 400/422 uploads have dropped files; this bot cannot push; public GitHub Pages is not a commercial SLA.
4. **Optional GitHub Actions** for the unit portion, only with Founder agreement to enable Actions. Do not promise push-based deploy until push access exists. Protected `main` and a second reviewer are advisable once push exists, but are outside this bot’s current ability.
5. **Regression for JTF-5:** checklist item — after any UI, padding, or chrome change, confirm the Home Screen standalone app on an **iPhone 18 Pro** (or equivalent current iPhone Pro with Dynamic Island / status-bar inset): gear, first content and tab bar clear of the inset, portrait and landscape. Retain the Playwright `simulate-safe-area` hook as a gate, not as a substitute for that device check.
6. Do not bump `?v=` unless application assets change in the same release.

### 3.4 Recommended release checklist (`docs/RELEASE.md`)

**Before changing files**

- Confirm whether this is docs-only or an application change. Docs-only: **do not** bump `?v=`.
- If `styles.css`, `i18n.js`, `operators-data.js`, `jsqr.js`, `app.js` (or HTML behaviour that depends on a cached copy) changes, bump `?v=N` to the next integer on **all** of those references in `index.html` together, and update tests and the README that hard-code the previous token.

**Test**

- Run `node tests/test-tracker.mjs --unit` (and the browser suite when feasible).
- Unit / CI must fail on a broken estimate fixture or a failed privacy assertion.
- No personal fixtures in the commit.

**Upload / deploy (current real path)**

- Upload via a **signed-in browser** on github.com into a commit on `main`, in **small batches**, and **wait for each batch to finish**.
- After the commit, **open the commit file list** and confirm every intended path (HTML, CSS, JS, manifest, icons, `.nojekyll`, `docs/` as needed). If a file is missing, a follow-up commit is required.
- Do not upload personal exports, purchase screenshots, or secrets.
- Do not assume the GitHub connector can push.

**After Pages updates**

- Confirm the live HTML references the intended `?v=N`.
- Ask the user to pull-to-refresh the Home Screen app, or delete and re-add the icon from Safari.
- Spot-check language toggle, Operators tab, add/save on a private device (dummy data only).
- If chrome or padding changed: repeat the JTF-5 iPhone 18 Pro Home Screen standalone safe-area check.

### 3.5 Acceptance tests

- Unit tests run from a clean checkout of the repository path (no `/workspace/japan-tax-free` dependency).
- `--unit` exits non-zero on a failed estimate or privacy assertion.
- If Actions is enabled, the unit workflow fails on those same assertions.
- `docs/RELEASE.md` exists and mentions `?v=` discipline, batch upload, commit file-list confirmation, the Home Screen cache note, and the iPhone 18 Pro safe-area regression.
- No personal fixtures in the repo.
- This planning task itself must not bump `?v=` or change application functionality.

### 3.6 Migration risks

None for user purchase data if application files are untouched except when a later approved JTF-10 (or other) change ships. Risks are process risks: publishing tests that still contain absolute workstation paths; accidentally committing screenshots or exports; assuming CI deploys the site; enabling a service worker “to help tests” (out of scope; JTF-17).

### 3.7 Rollback (for when an implementation commit later ships)

Revert or restore the previous commit on `main`. If the release also shipped JTF-10 and a `?v=` bump, revert those together so HTML and assets stay paired. GitHub Pages will serve the restored root. Users may need to refresh or re-add the Home Screen icon. Rolling back a tests-only or docs-only commit has no user-data effect.

---

## 4. Suggested implementation sequence (after approval only)

1. Land the JTF-11 harness and `docs/RELEASE.md` (can be a docs/tests commit with **no** `?v=` bump if `index.html` is unchanged).
2. Implement JTF-10 against the new tests, then bump to `?v=7` in that application release, upload in batches, confirm the commit file list, and ask for a Home Screen refresh (and a safe-area glance on the iPhone 18 Pro if chrome changed).

Do not start either step until a final Sprint 1 implementation approval is given.

---

## 5. Open points for the implementation approval

The following recommended defaults should be confirmed or overridden when implementation is authorised:

1. Recovery key and last-good key names in §2.3.
2. Apply `uiLang` on **replace** import only.
3. Deliberate clear-all also clears last-good and the corrupt key, after export or acknowledgement.
4. Whether the optional export reminder is in the first JTF-10 ship or a follow-up.
5. Whether `test-tracker.mjs` may be added to the public repo, and whether GitHub Actions may be enabled for unit tests (not for deploy).
