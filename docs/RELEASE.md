# Release checklist

**Document:** RELEASE.md  
**Applies to:** Japan Tax-Free Tracker (static site; the repository root is the published site)  
**Status:** JTF-11 release workflow. This file does not deploy the site.

GitHub Pages production is served from `main`. RELEASE-001 approves this v7 deploy only: the production tree is `?v=7` with no `staging/` directory. Do not upload a partial asset set. Further releases still need their own Founder approval. Pull request #1 stays unmerged.

There is no continuous deployment. Public GitHub Pages is not a commercial SLA. A large browser upload has previously returned HTTP 400/422 and dropped files. There is no GitHub Actions workflow in this batch (deferred). The checks below are run locally.

## Cache-bust discipline

- Docs-only changes do **not** bump `?v=`.
- If `styles.css`, `i18n.js`, `operators-data.js`, `jsqr.js`, `app.js`, or HTML behaviour that depends on a cached copy of those files changes, bump `?v=N` to the next integer on **every** one of those references in `index.html` in the same change. Update the README and `tests/test-tracker.mjs` (`EXPECTED_ASSET_VERSION`) to the same token.
- Do not deploy a commit where those tokens disagree. The Batch A development branch release candidate uses `?v=7` on every cache-busted reference together.
- This production tree uses `?v=7` on every cache-busted reference together. Rollback restores `5b1b4af` (`?v=6`) as a pair.

## Before changing files

- Confirm this is docs-only or an application change.
- Work on a branch other than `main`. `sprint-1-batch-a` is the development branch; implementation commits belong there or on a child branch.
- Do not add passport, payment-card, or banking fields. Use synthetic test data only. Do not commit personal exports, purchase screenshots, or secrets.

## Test

From a checkout of this repository:

```bash
node tests/test-tracker.mjs --unit
```

That runs the unit tests and the static file checks (estimates, import, privacy, matching `?v=N`, safe-area CSS presence, relative icon paths). It does not need a browser. It exits non-zero if an estimate fixture or a privacy assertion fails.

The full suite, when Chromium is available, also runs the browser regression:

```bash
node tests/test-tracker.mjs
```

Optional: `CHROME_PATH` points at a Chromium or Chrome binary. Screenshots from the suite are written under `tests/artifacts/` (gitignored). They are synthetic fixtures, not personal data.

Unit and static checks must be green before an application commit is treated as a release candidate. Browser failures are recorded; they are not hidden.

## Safe-area regression (JTF-5, closed)

Do not change safe-area CSS as part of unrelated work. The Playwright `html.simulate-safe-area` hook is a gate, not a substitute for the device.

After any UI, padding, or chrome change, confirm the Home Screen standalone app on an **iPhone 18 Pro** (or the current equivalent iPhone Pro with a Dynamic Island / status-bar inset): the settings gear, the first content, and the tab bar stay clear of the inset, in portrait and in landscape.

## Staging and production (INFRA-001)

Founder-approved on 2026-12-04. Production is GitHub Pages from `main` at https://kevinmhc.github.io/japan-tax-free-tracker/. GitHub Pages settings are not changed.

**RELEASE-001** is Approved for this v7 production deploy only. Founder UAT on https://japan-tax-free-tracker-staging.pages.dev/ passed in full on 2026-12-04 (“全部通過”). The Founder approved publishing v7 **without** the `staging/` tools. PROCESS-001 remains in force and does not authorise Batch B. Rollback of this deploy is revert of `main` to `5b1b4afda2339079555fc345e192bd1bfcf1ffd0`, which restores `?v=6` HTML and assets together.

Staging is a different origin on **Cloudflare Pages Free**. Its saved records are not the live site’s records. Founder UAT uses that HTTPS origin only, with synthetic shops only. Do not use the live site. The LAN `http://` preview may block the iPhone camera; it is for developers, not the Founder acceptance path. No API tokens belong in this repository.

Live staging (Direct Upload, 2026-12-04). Git is not connected, so there is no automatic branch preview:

- https://japan-tax-free-tracker-staging.pages.dev/
- https://47a1e3c4.japan-tax-free-tracker-staging.pages.dev/
- Camera fixture: https://japan-tax-free-tracker-staging.pages.dev/jtr-qr.png

Project `japan-tax-free-tracker-staging` (`13f45b1e-a5d5-43cb-be72-2a1563f693cd`). Deployment `47a1e3c4-cca7-42fa-84a9-c22bd4375c97` is “production” of that Pages project only, built from commit `ab5c31855071a628d9b54db4db5b330e3000302d`. Git-connected create failed (HTTP 401, code 8000011). Functions are off. Do not auto-deploy `main` with the build command below until Git is connected carefully: `main` does not currently contain `staging/build.mjs`.

**PROCESS-001 / RELEASE-001.** PROCESS-001 does not authorise Batch B and does not relax these controls. RELEASE-001 is Approved only for the v7 tree that excludes `staging/`. Further production changes still need their own Founder approval. Founder UAT for this deploy already passed on the staging URL above.

**Build (Cloudflare only)**

- Root directory: repository root
- Build command: `node staging/build.mjs`
- Build output directory: `staging/dist`
- Preview deployments: on, once Git is connected. They are not connected yet (Direct Upload is what is live).
- Pages Functions: off. Do not add a `functions/` directory.
- The build copies the static site and injects `staging-uat.js` into **that output folder only**. It refuses to write over the repository root.

**Do not merge `staging/` onto production `main`.** GitHub Pages serves the repository root. If `staging/uat.js`, `staging/build.mjs`, or `staging/dist` is published there, the staging controls sit on the production origin even though the script then refuses to write keys on `github.io`. Exclude `staging/` from any commit or upload that updates the live site. The root `index.html` must not gain a `staging-uat.js` script tag.

How the Founder provisions the project, and the phone steps, are in [INFRA-001 staging setup](./INFRA-001-STAGING.md) and [Founder UAT](./BATCH-A-FOUNDER-UAT.md).

## Upload / deploy (only after a separate Founder release approval)

Not authorised for Batch A. When a later release is approved, the real path today is still a signed-in browser upload on github.com into a commit on `main`:

- Upload in **small batches** and wait for each batch to finish.
- Open the commit file list and confirm every intended path (HTML, CSS, JS, manifest, icons, `.nojekyll`, `docs/` as needed). If a file is missing, make a follow-up commit. Do not leave the live site on a mix of old and new cache-bust tokens.
- Do not upload personal exports, purchase screenshots, or secrets.
- Do not assume an automated connector can push, and do not treat a workflow file as a deploy.

## After Pages updates

- Confirm the live HTML references the intended `?v=N` and that every cache-busted asset in that commit matches it.
- Ask the user to pull-to-refresh the Home Screen app, or delete and re-add the icon from Safari.
- Spot-check the language toggle, the Operators tab, and add/save on a private device, with dummy data only.
- If chrome or padding changed, repeat the iPhone 18 Pro Home Screen standalone safe-area check.

## Rollback

Rollback of a production release is **revert or restore the previous commit on `main`**, so the HTML and the assets it references stay paired (a `?v=7` release rolls back to the `?v=6` HTML and assets together).

Rollback must preserve user-data compatibility, not only the application files:

- The primary store stays `japan-tax-free-purchases-v1` at schema version 2. A backup saved by the newer version, including one with the optional `uiLang` field, still imports on the previous version (unknown fields are ignored).
- The on-device keys `japan-tax-free-purchases-v1-last-good` and `japan-tax-free-purchases-v1-corrupt` are ignored by the previous version. Leave them in place. Do **not** tell the user to clear site data as the default rollback step. Clearing site data deletes the only on-device copies.
- **Incomplete deletion and `?v=6`.** If a delete did not finish, this branch also stores `japan-tax-free-purchases-v1-cleanup-pending`. `?v=6` does not know that marker and will not show the “deletion is not complete” banner. It only reads and writes the primary list. It does not restore the leftover last-good or corrupt copies, and it does not delete the marker. Verified on 4 December 2026 against the production `?v=6` files (`5b1b4af`, served in tests from `tests/fixtures/v6/`): opening v6, editing and saving the primary list, clear-all, and a replace import leave those leftover copies and the marker untouched. Returning to this branch still refuses to offer or copy them onto the primary list. Tell the user the banner will be missing while they are on `?v=6`, and that the unfinished delete is still in force when they come back. Do not ask them to clear site data to “finish” it.
- If someone is in the middle of recovery, export or download the preserved payload before reverting when that is still possible. The previous build cannot show those recovery keys.
- The only portable copy is a JSON file the user has exported. The last-good key is a best-effort copy of the last successful save on that device, not a history and not a file that moves to another phone.
