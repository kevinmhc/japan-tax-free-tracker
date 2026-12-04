# Sprint 1 Technical Assessment

**Document:** SPRINT-1-TECHNICAL-ASSESSMENT.md  
**Task:** DISCOVERY-001 follow-on — Sprint 1 (Trust & Reliability) assessment, incorporating PM Directive V1.0 and V1.1  
**Date:** 3 December 2026 (Asia/Hong_Kong)  
**Role:** Software Engineer / Technical Lead  
**Status:** Feasibility baseline, with a 3 December 2026 addendum for **GOV-001**, **Founder Acceptance of JTF-5**, **Founder approval of the DEC-010 minimum free-feature list**, and the **Product Manager’s formal clarification of DEC-008**. The body of §§1–4 is not a new audit. Documentation only. No application functionality was changed. No `?v=` bump, commit, or deploy. Batch A planning is in [BATCH-A-IMPLEMENTATION-PLAN.md](./BATCH-A-IMPLEMENTATION-PLAN.md). Sprint 1 implementation still awaits a final implementation approval.

**Cross-references:** [Product vision](./PRODUCT_VISION.md) · [Roadmap](./ROADMAP.md) · [Decision log](./DECISION_LOG.md) · [Backlog](./BACKLOG.md) · [Batch A implementation plan](./BATCH-A-IMPLEMENTATION-PLAN.md) · [DISCOVERY-001 product baseline](./DISCOVERY-001-product-baseline.md) · [Executive summary](./EXECUTIVE-SUMMARY.zh-Hant.md) · [Operators and sources](./operators-and-sources.md)

Code inspected for this assessment (working copy, consistent with the DISCOVERY-001 baseline at `?v=6`): `app.js`, `operators-data.js`, `i18n.js`, `index.html`, `styles.css`, `manifest.webmanifest`, and the local test harness `/workspace/japan-tax-free/test-tracker.mjs` (not in the public repository today).
---

## Status update — 3 December 2026 (GOV-001, JTF-5, DEC-010 list, DEC-008 clarification)

This addendum updates status only. It does not repeat the discovery audit or replace the ticket assessments in §3.

**GOV-001:** the Founder approved all seven operating principles. IDs **DEC-004 through DEC-010**, already used in this assessment, are confirmed and are **Approved**. Where §§2–4 below still say “proposed DEC-…”, that wording is superseded by GOV-001; see [DECISION_LOG.md](./DECISION_LOG.md) for authoritative text and wording refinements (especially DEC-005, DEC-008, DEC-009, DEC-010).

**JTF-5:** **Passed / Closed.** On 2026-12-03 the Founder verified the live `?v=6` safe-area fix on an **iPhone 18 Pro** in **Home Screen standalone** mode. No top-area obstruction or display issue was observed. No further safe-area implementation is required. The same device/mode scenario must be included in JTF-11 regression testing.

**DEC-010 list (2026-12-03):** the Founder approved the exact minimum free-feature guarantee recorded in [DECISION_LOG.md](./DECISION_LOG.md). The principle was already Approved under GOV-001; the exact list is now also Founder-approved. This does not accelerate unstarted work into Sprint 1 and does not authorise application changes.

**DEC-008 (2026-12-03):** the Product Manager formally clarified that the restriction applies to the commercial product and its associated services. A separate personal assistant may assist the Founder with registration, subject to operator terms, appropriate permissions, explicit approval before submission, and secure handling of personal information. The personal assistant must not become an indirect commercial refund-intermediation service. DEC-008 is not weakened for the product.

**Batch A (2026-12-03):** the Product Manager accepted the objectives and proposed scope of JTF-10 and JTF-11 in principle (requirements recorded in the Decision Log). The existing plan remains under final Product Manager review and still awaits Founder implementation approval.

**Still not decided:** premium feature allocation, pricing, destination expansion sequence, and backend architecture.

**Still not authorised:** application implementation and production deployment, including Batch A (JTF-10, JTF-11).

### Sprint 1 acceptance criteria from the approved principles

Any later Sprint 1 implementation, once approved, must also satisfy:

| Principle | Acceptance implication |
|---|---|
| DEC-004 Local-first (initial beta) | No backend, accounts, or cloud backup in Sprint 1. Recovery stays on-device (`localStorage` + user-held JSON export). |
| DEC-005 Web App First | No native wrapper or store submission in Sprint 1. Delivery remains the installable static web app. |
| DEC-006 Backup compatibility | Do not rename `japan-tax-free-purchases-v1`. v1 and v2 backups, including files without new optional fields, must still import. New keys and export fields are additive. |
| DEC-007 No passport / card / bank credentials | No such fields in the UI, `localStorage`, export, recovery payload, or fixtures. Existing privacy assertions stay green. |
| DEC-008 No refund intermediation or in-product operator registration | No in-app operator login or registration flow, and no refund intermediation in this product. A separate personal assistant may help the Founder with registration under the Product Manager’s 2026-12-03 clarification (see the Decision Log) and must not become an indirect commercial refund-intermediation service. |
| DEC-009 Beta before monetisation infrastructure | No payment, paywall, or monetisation infrastructure in Sprint 1. |
| DEC-010 Essential features remain free | Do not introduce a paywall. The Founder-approved minimum free-feature guarantee (2026-12-03; see the Decision Log) must remain accessible without payment once implemented. Moving any guaranteed feature behind a paywall requires explicit Founder approval. |

---

## 1. How to read this assessment

| Label | Meaning |
|---|---|
| **IMPLEMENTED** | Already in the shipped app. |
| **UNVERIFIED** | Outstanding device or source confirmation. |
| **ASSUMPTION** | Modelling or product-interpretation choice. |
| **PROPOSED / PROVISIONAL** | Not approved for implementation. |

Complexity uses **S / M / L** as effort for a careful change to this static app, including tests and a compatible backup story, not as calendar weeks.

Fees, operator rules and government facts are taken only from DISCOVERY-001 and `operators-data.js` (researched **1 December 2026, Asia/Tokyo**). This assessment does not invent fees and does not re-fetch live sources.

### Ticket ID collision

Product IDs **JTF-5 … JTF-11** are the Product Manager’s identifiers and are used below.

- **Product JTF-5 (Device verification)** overlaps **historical JTF-5** (safe-area fix already live at `?v=6`, commit `b0a918e`). The remaining work is Founder confirmation on an iPhone 18 Pro, and CSS follow-up only if still clipped.
- **Product JTF-6 (Refund amount integrity)** is **new work**. It must not be confused with **historical JTF-6**, the completed DISCOVERY-001 documentation handoff.

Recommendation: keep the PM IDs. See [DECISION_LOG.md](./DECISION_LOG.md). No new numbering scheme is adopted here.

---

## 2. Architecture: design for global, build for Japan

This is incorporated into the Sprint 1 assessment as requested, **not** a separate audit and **not** a proposal to refactor now. Japan remains the only destination in the initial release. A major architecture refactor requires approval.

### 2.1 What the current architecture is

A static, no-build web app. Three classic-script modules attach `TaxFreeI18n`, `TaxFreeOperators` and `TaxFreeTracker` to `window` (and `module.exports` for Node tests). There is no bundler, no framework, no service worker, no backend, and no runtime `fetch` of purchase or operator data. Purchases persist in `localStorage` key `japan-tax-free-purchases-v1`, schema version **2**. Language is a separate key, `japan-tax-free-ui-lang`.

That shape is a reasonable **local-first** beta (**DEC-004**, now approved). It is also why Phase 2–3 themes (payments, cloud AI, telemetry, sync, group travel) cannot be bolted on without a new design.

### 2.2 Universal vs country-specific capabilities

The V1.1 addendum asks for a separation. The table is an assessment of **the code as it exists**, not a commitment to implement a plugin framework.

| Capability (PM list) | Fit today | Assessment |
|---|---|---|
| Trip management | Weak / Japan-tinged | A free-text `trip` label (max 80) on each purchase, plus **one** store-level `departureDate` and `airport`. There is no trip entity, no destination country, and no per-trip departure port. |
| Purchase records | Present, yen-centric | Shop, local calendar date, integer amounts, operator, notes, scanned URL, method, manual fee %. **IMPLEMENTED**. Amounts are yen integers (`toYenInt`, `formatYen`). |
| Multi-currency support | **Not implemented** | Listed as a universal capability, but there is no currency field and no FX. Do not describe the current app as multi-currency. |
| Receipt management | Minimal, on-device | A `scannedUrl` string only. QR images are decoded on device and are not stored. No receipt-image library. |
| Estimated refund tracking | Present, Japan fee models | `TaxFreeOperators.estimateNetRefund` uses Japan operator/shop/network fee models. Badge is 估計 / Estimate. |
| Actual refund tracking | Incomplete | Status `refund_received` plus `computeTotals().taxRefunded`, which **sums entered tax**, not net amount received. There is no `actualNet` field. Reconciliation belongs to provisional JTF-19, not an unscoped JTF-6. |
| Shopping cost calculations | Basic | Sum of entered `amount` and `tax`; 10% / 8% inclusive-tax helpers (`computeTax`) are Japan consumption-tax arithmetic. |
| Analytics | Basic, on-device | Status counts and per-operator spent/tax. No budget (JTF-22). Distinct from telemetry (JTF-27). |
| Data backup and recovery | Partial | JSON export/import, v1-compatible defaults, merge or replace. Language is omitted. Corrupt `localStorage` **silently loads an empty store**. `saveStore` has no `try/catch` (quota / private-mode failures are unhandled). |

| Country-specific capability (PM list) | Where it lives today | Assessment |
|---|---|---|
| Tax rates and calculation rules | `app.js` `computeTax` (10/8), `MIN_PRETAX = 5000` | Hard-coded Japan helpers, not a destination table. |
| Eligibility requirements | Not encoded | Deliberate gap (DISCOVERY-001 §4.1). The app will log an ineligible purchase. |
| Minimum purchase thresholds | Warning only, `MIN_PRETAX` | Japan ¥5,000 pre-tax, per shop, per day. |
| Refund operators and fees | `operators-data.js` | Japan operators, store overrides, Cash Japan / Glory networks; `RESEARCHED_ON = "2026-12-01"`. |
| Registration requirements | Operator records + UI copy | Account / methods / CVV comparison; registration is not performed by the app. |
| Customs and departure procedures | `CUSTOMS_DAYS = 90` in `app.js`; 離境清單; Japan `AIRPORTS` | Official Japan counting rule is implemented (`2026-11-01` → `2027-01-30`). Checklist copy is Japan-specific (kiosk / Visit Japan Web, before bag drop). |
| Refund deadlines | `registrationDeadline` in `operators-data.js` | Auto-fill only where structured metadata exists (J-TaxRefund, PIE VAT, JPrefund, Don Quijote/PPIH). Inclusive day-count for “within N days of purchase” is an **ASSUMPTION**. |
| Regulatory sources and effective dates | `operators-data.js` source links; appendix | Research not re-fetched after 1 Dec 2026, Asia/Tokyo. |

**Process model:** the status enum is Japan’s post-purchase refund process: `not_registered` → `registered` → `customs_done` → `refund_received`. That does **not** describe immediate tax exemption at the till (used in some other markets) or every post-purchase VAT scheme. Do not assume all countries follow Japan’s refund process (DEC-011).

**Multi-country trips:** a single store-level airport and a Japan airport list cannot represent a journey with two destinations. Flag this for provisional JTF-15; do not build it in Sprint 1.

### 2.3 Couplings that would restrict later expansion if deepened carelessly

These are **flags**, not a refactor plan:

1. **Yen as the only money type** in storage, helpers and UI. Adding a non-JPY destination later without an additive `currency` (default `JPY` on import) would be painful. Do not introduce a currency field in Sprint 1 unless a ticket truly needs it.
2. **Japan literals in `app.js`:** `CUSTOMS_DAYS`, `MIN_PRETAX`, the `OPERATORS` enum, `formatYen`, and the status machine. `operators-data.js` is already a better home for destination data. When Sprint 1 touches these files, avoid adding further Japan literals into generic helpers.
3. **Store-level `airport`** as a single Japan-port field used for cash-network estimates.
4. **Operator IDs and purchase `operator` strings** tightly bound to the Japan list. `normalizePurchase` rejects unknown operator names.
5. **Checklist and i18n copy** that describe the Japan customs/kiosk flow as if it were universal.

### 2.4 Recommended posture (no work now)

- **Seams, not a framework.** Do not extract a destination-pack layer in Sprint 1.
- **Additive schema only**, when a later approved ticket needs it: optional `currency` (default JPY), optional `destinationCountry` (default JP), optional actual net received, and eventually a real trip entity. Never rename `japan-tax-free-purchases-v1`. Never reject v1/v2 backups that omit new fields (**DEC-006**, approved).
- **Keep Japan statuses as they are** for the initial release. Do not rename them to a premature “global” vocabulary.
- **Immediate exemption vs later refund** should be modelled, when relevant, as destination rules — not forced into `customs_done`.
- Any extraction of a `destination` module is a **separate, approved** change.

---

## 3. Sprint 1 tickets

### JTF-5 — Device verification

**Status: Passed / Closed** (Founder Acceptance, 2026-12-03, Asia/Hong_Kong).

| | |
|---|---|
| **Feasibility** | Yes. The engineering work was already **IMPLEMENTED**. Device confirmation is now complete. |
| **Complexity** | **S** (confirmation only). A CSS follow-up is **not** required. |
| **Dependencies** | None remaining. Simulator / Playwright `html.simulate-safe-area` was never sufficient on its own; the Founder device test has been done. |
| **Migration risks** | None. No further code change. |
| **Implementation approach** | Already live at `?v=6` (commit `b0a918e`): `viewport-fit=cover`, `black-translucent` status bar, `env(safe-area-inset-*)` with `max()` padding on the page, settings gear and tab bar, plus an inline HTML failsafe and `@media (display-mode: standalone)`. **Do not rebuild safe-area support.** No `?v=7` safe-area change is planned. |
| **Device verification result** | **Pass.** Founder verified on an **iPhone 18 Pro**, **Home Screen standalone** mode, 2026-12-03. No top-area obstruction or display issue was observed. |
| **Recommended acceptance tests** | Founder confirmation is recorded (pass). Retain Playwright `html.simulate-safe-area` checks in the harness. **JTF-11 regression** must include this Home Screen / iPhone 18 Pro safe-area scenario after future UI or padding changes. No passport/card/bank fields. |

No further safe-area implementation is required.

---

### JTF-6 — Refund amount integrity

| | |
|---|---|
| **Feasibility** | Feasible **once scoped**. The ticket is underspecified. |
| **Complexity** | **S–M** for an audit plus hardening of the existing estimator and labels. **M** if shop-name aliasing is included. Larger if “integrity” is taken to mean guaranteed payouts or modelling every unstated fee — that last reading is **not feasible** without sources, and should be rejected. |
| **Dependencies** | JTF-8 (transparency of the same figures). JTF-9 (source discipline). Do not absorb provisional **JTF-19** (refund reconciliation / actual vs estimate). |
| **Migration risks** | Low if behaviour and schema stay as they are. If an actual-net field is added here despite the scoping recommendation, it must be optional, default empty on v1/v2 import, and must not change existing totals silently. Do not invent stored fee values. |
| **Implementation approach** | First agree scope with the PM. Engineering recommends JTF-6 mean: (1) audit and keep the locked fixtures in `test-tracker.mjs` / DISCOVERY-001 §3.6; (2) keep “unknown fee ⇒ no numeric net” (no invented general rate); (3) fix shop-override matching if included — today `shopMatchesOverride` is a case-insensitive Latin substring, so `takashimaya` / `uniqlo` / `daimaru` can miss 「高島屋」「優衣庫」 or false-positive on an unrelated name containing `daimaru`; use an explicit alias list, still only for already sourced overrides; (4) make UI copy distinguish **estimated net**, **entered tax**, and **`taxRefunded` (sum of tax on `refund_received`)**, which is easy to misread as money received; (5) do **not** add Visa’s US$0.70, Cash Japan rounding, Glory’s alternative formula, issuer FX, Alipay/WeChat fees, Global Blue city-cash, or a yen conversion of SAMURAI’s €1 unless a **[VERIFIED]** source and a product decision say so. Those remain documented gaps. |
| **Recommended acceptance tests** | Existing estimate fixtures still pass (UNIQLO card/cash, Takashimaya, PIE VAT range, WAmazing minimum, unknown J-TaxRefund shop, Donki card net = tax, manual % replaces shop fee only). Unknown fees still produce no invented numeric net. If aliases land: Chinese and Latin shop names for sourced overrides; no unsolicited match on a shop that only happens to contain `daimaru`. Totals copy does not equate `taxRefunded` with estimated net. v1 and v2 JSON still import. Privacy tests remain green. |

**Challenge:** “Integrity” must not be implemented as a guarantee, a hidden fee table, or a guess at Don Quijote’s operator. If the PM wants actual payout entry or true-price comparison, that is JTF-19 / JTF-18, after this baseline is honest.

---

### JTF-7 — Transaction status consistency

| | |
|---|---|
| **Feasibility** | Yes. The defect is **IMPLEMENTED** behaviour, documented in DISCOVERY-001 §3.3 and §6.2. |
| **Complexity** | **M** (data-model rule + migration of existing records + UI). **S** only if the PM accepts a cosmetic form sync with no load-time repair — engineering does not recommend stopping there. |
| **Dependencies** | Proposed DEC-006 (backup compatibility). Checklist and deadline logic in `app.js`. JTF-10 if repair must be recoverable. |
| **Migration risks** | **Material.** `registered` (boolean) and `status` (`not_registered` \| `registered` \| `customs_done` \| `refund_received`) can diverge today: the form writes both independently (`readForm`). Checklist “unregistered” requires `!registered && status === "not_registered"`, so a record with `status === "registered"` and `registered === false` is omitted from that list. Operator-deadline reminders use `!registered` and `status !== "refund_received"`. A silent, irreversible rewrite of exported JSON would violate backup compatibility if a user expected the old flags. |
| **Implementation approach** | PM must accept a **source-of-truth rule** before coding. Engineering recommendation: `status` is authoritative; `registered` is derived as `status !== "not_registered"` on save and on a one-time load repair; **keep the `registered` field in JSON** so older backups remain importable. Suggested repair (for approval): `status === "not_registered"` ⇒ `registered = false`; any later status ⇒ `registered = true`. The inconsistent form states should be impossible after the change (changing status updates the flag, or the flag control is removed and represented only by status). Do not rename Japan statuses in this ticket (see §2). |
| **Recommended acceptance tests** | All four statuses × both historical `registered` values, on load and on save, match the agreed rule. Checklist unregistered list and operator-deadline reminders follow the same rule. A v2 backup that contains a divergent pair imports, is repaired predictably, and re-exports a consistent pair including the `registered` field. UI cannot persist a divergent pair. Existing deadline tests (skip when `refund_received`) still pass. |

**Challenge:** do not drop `registered` from the schema in Sprint 1. Do not invent extra statuses for other countries here.

---

### JTF-8 — Estimate transparency

| | |
|---|---|
| **Feasibility** | Yes, as an honesty/copy and disclosure pass, not as legal terms. |
| **Complexity** | **S** for copy and existing `est-details` tightening. **M** if a fuller “how this was calculated” breakdown is required on every card. |
| **Dependencies** | JTF-6 (correct figures). JTF-9 (data-as-of). Formal terms of use belong to provisional **JTF-25**, not this ticket. |
| **Migration risks** | None expected if schema is unchanged. Do not change the short badge back into a long qualifier; that was an explicit product choice (DISCOVERY-001 §5: badge is only 估計 / Estimate). |
| **Implementation approach** | Keep the short badge. Put substance in notes / `est-details` / totals footnotes: researched-on date (already `RESEARCHED_ON` in the Operators tab; purchases totals should be equally explicit); partial and approx flags; unknown fees contribute no invented total (already true for “all to card / all in cash”); a short, factual list of **categories not modelled** (issuer FX, unstated withdrawal fees, Visa US$0.70 under ¥2,000, Cash Japan rounding, Glory alternative formula, Alipay/WeChat fees) **without inventing amounts**. Avoid any “you will receive” or “guaranteed” wording. Do not treat this ticket as a privacy policy or terms of use. |
| **Recommended acceptance tests** | Badge still short: known example `¥900 估計` / `¥900 Estimate`; unknown fees show only 估計 / Estimate. Notes still carry 費用未確認, 部分未確認 / approx, and the not-modelled caveats once added. Card vs cash totals still sum **known** estimates only and state the unknown count. No copy promises a payout. Language switch still shows one language at a time on these strings. Existing badge tests in `test-tracker.mjs` remain green or are updated in lockstep. |

**Challenge:** tighter transparency does not remove commercial liability. A consumer product still needs JTF-25 and a research-refresh process (JTF-9) before a public beta is described as safe to rely on.

---

### JTF-9 — Operator data governance

| | |
|---|---|
| **Feasibility** | Yes as **process + light product rules**. Automated live fee scraping is out of scope and would still need human verification (there is no government fee table). |
| **Complexity** | **M** (process documentation, dataset invariants, possibly a stale-data notice). |
| **Dependencies** | JTF-6, JTF-8. JTF-11 if research notes or tests move into the repository. Who performs periodic research is a product/ops question, not a solved engineering one. |
| **Migration risks** | Low for process and labels. Changing fee models in `operators-data.js` changes estimates for existing records **without** a schema bump — that is inherent to a static table, so a visible “data as of” date must remain. Do not back-write computed fees into purchases. |
| **Implementation approach** | Write a short governance note (can live under `docs/`): source grades already in the dataset (`official` / `operator` / `store` / `industry` / `thirdParty`); third-party remains 未確認; never invent a general fee when the source says “set by the shop”; never guess a shop’s operator (Don Quijote/PPIH remains unconfirmed); research date is `RESEARCHED_ON` and must be bumped when data changes; a change requires a cited URL and a test fixture where a numeric model is touched. Optionally, if the PM sets a threshold, show a stale banner when `RESEARCHED_ON` is older than N days — **do not pick N in engineering**. Consider adding the working-copy research files to the repo (or a private sibling) so a PM can see sources; they are not on GitHub today. Do not add runtime network fetches of operator pages in Sprint 1. |
| **Recommended acceptance tests** | Dataset invariants already in `test-tracker.mjs` still pass (required fields, source URLs,「唔得」not「唔得現金」). New invariant: a numeric fee model is not introduced without `sourceType` and a source URL. UI still shows the researched-on date. Third-party figures still cannot appear as confirmed. Unknown / set-by-shop models still yield no invented net. If a stale banner is approved, test the date threshold without changing `RESEARCHED_ON` in production data. |

**Challenge:** a commercial cadence of fee updates is not free. GitHub Pages plus manual upload (JTF-11) will bottleneck freshness. Governance without an owner and a cadence is only a document.

---

### JTF-10 — Data loss protection

| | |
|---|---|
| **Feasibility** | Yes, **on-device**. Cloud backup would contradict **DEC-004** (approved) and the current privacy model, and is not Sprint 1 work. |
| **Complexity** | **M** |
| **Dependencies** | **DEC-006**, **DEC-007** (approved under GOV-001). Related to JTF-11 only for tests. Language export overlaps Settings, not JTF-16. |
| **Migration risks** | **Material if mishandled.** `loadStore` today: invalid JSON, a missing `purchases` array, or any thrown exception returns `emptyStore()` — records appear gone, with no copy of the raw string retained. Successful `saveStore` overwrites the same key with no last-good snapshot and no `try/catch`. Export omits `japan-tax-free-ui-lang`. Clear-all confirms, then writes an empty store; it does not offer export first. New keys or export fields must be additive. Do not rename `japan-tax-free-purchases-v1`. Do not store passport, card or bank data in any “recovery” payload. |
| **Implementation approach** | (1) On parse failure, retain the raw string under a sibling recovery key and show a repair path (export raw / retry / only then discard), instead of silently presenting an empty list. (2) After each successful save, write a last-good snapshot (same origin, `localStorage` only). (3) Catch `saveStore` failures (quota, private mode) and tell the user the save did not persist. (4) Include language in the export as optional metadata; old backups without it still import. (5) Clear-all should prompt to export first, or require an explicit acknowledgement that data will be unrecoverable. (6) Optional in-app reminder to export before travel or when many new records exist — copy only; no push notifications (no service worker / no native app). Do not implement iCloud/Drive sync here. |
| **Recommended acceptance tests** | Corrupt JSON no longer presents as a silent empty store; raw recovery is available. Last-good restore recovers the previous valid snapshot. `setItem` failure surfaces an error and leaves the in-memory view consistent with what is actually stored. Export containing language still imports into a build that also accepts a v1 array and a v2 file without language. Clear-all cannot complete without the agreed confirm/export step. Privacy tests: no new secret fields; sample fixtures contain no personal data. |

**Challenge:** last-good snapshots still vanish if the user clears site data or switches phones. The only portable protection remains export. Say that clearly in the UI; do not imply a cloud safety net.

---

### JTF-11 — Testing and release workflow

| | |
|---|---|
| **Feasibility** | Partially yes. Unit tests and a Playwright harness already exist **locally**. A fully automated production deploy is **not** feasible while the GitHub connector cannot push and releases are manual browser uploads (DISCOVERY-001 §8.2). This ticket must describe that constraint honestly, not paper over it. |
| **Complexity** | **M** |
| **Dependencies** | Any Sprint 1 code change. Cache-bust discipline (`?v=N`). Privacy and “do not invent fees” tests. JTF-5 is closed; the iPhone 18 Pro Home Screen standalone safe-area scenario remains a required regression check. |
| **Migration risks** | None for user data, if application files are untouched except when a later approved change ships. Putting `test-tracker.mjs` in the public repo requires dropping or parameterising the hard-coded `/workspace/japan-tax-free/tracker` path and any screenshot paths. Do not upload personal export files, purchase screenshots, or secrets. |
| **Implementation approach** | (1) Move a repo-relative successor of `test-tracker.mjs` into the repository and document how to run it. (2) Add GitHub Actions for the **Node unit** portion on `main`/PRs if the Founder enables Actions; treat Playwright/Chromium as optional or a separate job (heavier image, may need stored screenshots excluded from the product site). (3) Write `docs/RELEASE.md` (or equivalent): bump `?v=` on **all** cached assets together; run tests; upload in **small batches** and wait; open the commit file list and confirm every path; do not upload personal data; after Pages updates, ask the user to refresh or re-add the Home Screen icon; confirm live HTML `?v=N`. (4) Record that there is no CI today and that failed 400/422 uploads have dropped files. (5) Do not promise push-based deploy until push access exists. Protected `main` and a second reviewer are advisable once push exists, but are outside this bot’s current ability. |
| **Recommended acceptance tests** | Unit tests run from the repo path in a clean checkout. CI (if enabled) fails when an estimate fixture or a privacy assertion fails. Release checklist mentions `?v=`, batch upload, commit file-list confirmation, and the Home Screen cache note. No personal fixtures in the repo. This documentation task itself must not bump `?v=` or change application functionality. |

**Challenge:** without push access and CI, “testing and release workflow” is a checklist plus tests in the repo, not a continuous delivery system. Do not commit to a commercial update cadence that the deploy path cannot support (relevant to JTF-9 and a public beta).

---

## 4. Contradictions, tensions and challenges

These should be resolved in PM / Founder review, not during unapproved implementation.

1. **Vision vs shipped product.** DEC-003 / DEC-011 position a global (initially Japan) companion. DISCOVERY-001 describes a personal, yen-only, Japan-only log. The gap is strategy, not a missing Sprint 1 feature.
2. **Liability for estimates and stale fees.** Still unresolved (DISCOVERY-001 §9). JTF-8 improves copy; JTF-9 improves process; neither replaces JTF-25 (terms) nor a research owner.
3. **Local-first vs later commercial machinery.** **DEC-004** (local-first beta, approved) is consistent with the code. Phase 2 payments and commercial hosting, Phase 3 sync and group travel, and Sprint 4 JTF-27 analytics imply network I/O and likely a backend. Those are different architectures. Do not implement them inside the current static page as an afterthought.
4. **Freemium (DEC-002) vs “everything is already free”.** Fine for a beta: **DEC-009** is approved. **DEC-010** is approved as a principle, and the exact minimum free-feature guarantee is Founder-approved (2026-12-03; see the Decision Log). Moving any guaranteed feature behind a paywall requires explicit Founder approval. Putting numeric estimates behind a paywall would worsen liability and fight the “Reduce Uncertainty” pillar.
5. **Tracker must not register or store secrets.** **DEC-007** / **DEC-008** (approved) match the baseline. No Sprint 1 ticket should add operator login, passport capture, or card/CVV fields. DEC-008 applies to the commercial product and its associated services; the Product Manager’s 2026-12-03 clarification of the separate personal assistant is in the Decision Log. AI receipt scanning in Phase 2 must be re-reviewed if it would upload images.
6. **App Store Guideline 4.2.** Native wrapping of this site remains risky. **DEC-005** (Web App First, approved) aligns with prior engineering advice. Native distribution remains unapproved.
7. **No service worker today.** Deliberate, after stale CSS/JS broke the Operators tab. Offline/PWA is JTF-17 (Sprint 2), not Sprint 1. A service worker will need a cache-bust story better than the last incident.
8. **No CI; cannot push; manual uploads.** JTF-11 must stay honest. Public GitHub Pages is not a commercial SLA; commercial hosting is Phase 2.
9. **Fee tables dated 1 December 2026, Asia/Tokyo.** No government rate list. Do not invent fees to satisfy JTF-6 or “Save Money”.
10. **Language vs JTF-16.** Current UI: `zh` (Cantonese-friendly Traditional Chinese, default) and `en`. Taiwan customer-market localisation is later and must be scoped with Taiwanese usage, not assumed done.
11. **Multi-currency is listed as universal but is not implemented.** See §2.2.
12. **Japan process is coupled to the app.** Deadline math, operator catalogue, airports and status names are Japan-specific. Sprint 1 should not pretend otherwise, and should not “globalise” the schema without approval.
13. **JTF-5 wording vs reality.** Confirmation ticket, not a greenfield build.
14. **JTF-6 vs historical JTF-6, and vs JTF-19.** See §1 and the JTF-6 section.
15. **`taxRefunded` naming.** Already a credibility issue: it sums tax, not net received.
16. **Inclusive day-count ASSUMPTION** and other baseline data caveats (WAmazing pickup date, Glory hours conflict, possibly under-sourced QR domains) should not be “fixed” by guessing in Sprint 1.
17. **Design for global vs no major refactor.** Seams only (§2.4). Extracting a destination framework now would be unapproved work and would slow Sprint 1.

---

## 5. What must be true before implementation

1. ~~Founder / PM review of DEC-004–DEC-010 (including the proposed numbering).~~ **Done (GOV-001, 2026-12-03).** Numbering DEC-004–DEC-010 is confirmed. Wording refinements are in the Decision Log.
2. An explicit go-ahead to start Sprint 1 **implementation**. GOV-001, JTF-5 acceptance, the DEC-010 list approval, the DEC-008 clarification, and in-principle acceptance of Batch A scope are **not** that go-ahead.
3. Scope decisions at least for: JTF-6 (audit vs aliases vs any schema); JTF-7 (source-of-truth and repair rule); JTF-8 vs JTF-25 boundary; JTF-9 stale-banner threshold and research owner; JTF-10 recovery UX (recommended defaults are in the Batch A plan); JTF-11 whether Actions may be enabled and whether tests enter the public repo.
4. ~~Recommended essential-free list confirmation (DEC-010).~~ **Done (Founder approval of the exact minimum free-feature list, 2026-12-03).** This does not accelerate JTF-19 or other unstarted work into Sprint 1.
5. ~~JTF-5 device confirmation.~~ **Done (Passed / Closed, 2026-12-03, iPhone 18 Pro Home Screen standalone).** No further safe-area implementation. Keep the scenario in JTF-11 regression.

Engineering will challenge, not implement, any instruction that would invent a fee, guess a shop’s operator, store secrets in the tracker, skip approval for an operator submission, ship a thin native wrapper solely for store presence, or treat estimates as guaranteed payouts.
