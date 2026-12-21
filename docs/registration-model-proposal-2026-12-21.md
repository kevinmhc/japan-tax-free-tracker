# Japan Tax-Free Tracker — Provider-Specific Registration Model & Product Proposal (Rev 2)

**Date:** 2026-12-21 (Revised per Founder Review `t58u`)
**Scope:** Docs-only architectural, UX, and data-model proposal on `grok/smart-receipt-parser` (no app code changes, no staging deploy, no `main`/production changes)
**Companion Research:** [`docs/operator-workflow-audit-2026-12-21.md`](./operator-workflow-audit-2026-12-21.md)

---

## Executive Summary of Rev 2 Changes (Addressing All 7 Founder Review Findings)

| # | Founder Finding (`t58u`) | Rev 2 Resolution |
|---|---|---|
| **1** | **CRITICAL — Existing data compatibility** (remove fabricated `status: "refunded"` & `p.actualRefund`; audit real prod/dev schemas; field-by-field matrix; evaluate additive extension vs schema bump; preserve `actual: 0`, photos, trips, overrides, backups) | Audited `main` and `grok/smart-receipt-parser` line-by-line. Replaced all fabricated fields with exact live keys (`refund_received`, `checks["jtf:receipt:" + id]` including `actual` & `photo`, `jtf:trips`). **Recommended keeping `SCHEMA_VERSION = 2` via additive `checks["jtf:*"]` namespace extension** — zero destructive migration, 100% forward/backward backup compatibility, explicit `actual === 0` preservation. |
| **2** | **Never infer confirmed transaction linking** from legacy `registered` or `customs_done` | Legacy `registered` and `customs_done` records NEVER become `purchaseLinkStatus = "confirmed"`. They preserve `status` as-is and map internally to `legacy_marked_registered` / `unverified` until the user explicitly confirms the purchase appeared in the operator portal. |
| **3** | **Provider-specific passport renewal** (no universal invalidation; preserve history) | Replaced universal invalidation with provider-specific guidance: **J-TaxRefund** → create new account; **JPrefund** → edit passport in existing account; **Ocean** → contact Ocean support (do NOT create duplicate account); **Per-receipt/lookup operators** → use new passport for new trips only. All historical purchases and `refund_received` records remain untouched. |
| **4** | **Account inactivity** (separate provider login date vs tracker confirmation date; never claim expiry without evidence) | Split into `lastProviderLoginAt` (optional, user-reported, `null` by default) and `lastTrackerConfirmedAt` (when confirmed in this app). Never show an "Expired" badge; only show a gentle check reminder when `lastProviderLoginAt` is unknown or >18 months old on J-TaxRefund. |
| **5** | **Regulatory & fee scoping** | Cross-referenced the revalidated 5-operator table in Phase 1 §5 (Ocean 180d post-customs withdrawal, PIE VAT same-day + 18m withdrawal, Global Blue 3m claim / 3w virtual prepaid card fallback, JPrefund 200d + cash lock, J-TaxRefund 180d + >¥1M bank account + 2y inactivity). Zero global fee constants. |
| **6** | **UX simplification** (keep 10-state lifecycle internal; 4 customer questions; 8 mobile UI mockups A–H) | The 10-state lifecycle is strictly an internal selector engine. Every customer screen answers only **4 questions**: *What do I need to do? / When must I do it? / Where can I complete it? / Have I already completed it?* Added 8 realistic iPhone mobile mockups (`docs/mockups/mockup-a-...png` to `mockup-h-...png`). |
| **7** | **Prioritised plan, migration fixtures & revised acceptance criteria** | Delivered P0/P1/P2 engineering plan with exact file touchpoints, 6 concrete before/after JSON migration fixtures, and 18 revised acceptance criteria covering all 7 findings. |

---

## 1. Actual Production (`main`) vs. Staging (`grok/smart-receipt-parser`) Schema Audit

### 1.1 Verified `localStorage` Keys (No IndexedDB Used)

| Storage Key | Used In | Purpose |
|---|---|---|
| `japan-tax-free-purchases-v1` | `main` & `dev` (`app.js`) | Primary JSON store (`SCHEMA_VERSION = 2`). |
| `japan-tax-free-purchases-v1-last-good` | `main` & `dev` (`app.js`) | On-device last-known-good recovery snapshot. |
| `japan-tax-free-purchases-v1-corrupt` | `main` & `dev` (`app.js`) | Stashed unreadable payload during recovery flow. |
| `japan-tax-free-purchases-v1-cleanup-pending` | `main` & `dev` (`app.js`) | Recovery cleanup marker. |
| `japan-tax-free-ui-lang` | `main` & `dev` (`i18n.js`) | UI language preference (`"zh"` or `"en"`). |

> **Important audit finding on photos:** Receipt photos are **NOT** stored in IndexedDB. In `grok/smart-receipt-parser`, compressed receipt images are stored directly as `data:image/(jpeg|jpg|png|webp|gif);base64,...` strings inside `checks["jtf:receipt:" + id].photo` and are therefore automatically preserved by `app.js` save/export/import.

### 1.2 Verified Top-Level Store & Export JSON Shape

```json
{
  "version": 2,
  "exportedAt": "2026-12-21T05:00:00.000Z",
  "uiLang": "zh",
  "purchases": [ /* Purchase[] */ ],
  "departureDate": "2026-12-28",
  "airport": "narita",
  "checks": {
    "jtf:trips": [ { "name": "東京冬旅", "start": "2026-12-20", "departure": "2026-12-28", "airport": "narita" } ],
    "jtf:active": "東京冬旅",
    "jtf:all": { "airport": "", "departure": "" },
    "jtf:customs:東京冬旅": false,
    "jtf:receipt:<id>": {
      "actual": 0,
      "pending": false,
      "draft": false,
      "since": "2026-12-28",
      "due": "2027-01-28",
      "failed": false,
      "missing": false,
      "autoTrip": "東京冬旅",
      "unassignedOn": "2026-12-21",
      "photo": "data:image/jpeg;base64,..."
    }
  },
  "groupBy": "date"
}
```

> **Architectural insight from `companion.js` L1–2:**
> `/* Trip-scoped views. v7 preserves the entire checks dictionary on save and export. Use a separate namespace so no unknown fields on purchase rows are required. */`
> Because `app.js` (`storeFromData`, `storePayload`, `exportPayload`, `parseImport`) preserves **every key inside `checks` verbatim** while `normalizePurchase()` strips unknown keys on individual `purchases[]` items, **`checks["jtf:*"]` is the native, battle-tested extension point of the codebase**.

### 1.3 Field-by-Field Migration Matrix (Legacy → Production `main` → Staging `dev` → Proposed Additive Model)

| Entity / Field | Legacy (v1 / Pre-v7) | Current Production (`main`, v2) | Current Staging (`grok/smart-receipt-parser`, v2) | Proposed Additive Model (v2 — No Bump Required) | Compatibility & Preservation Rule |
|---|---|---|---|---|---|
| `version` | `1` or omitted (array export) | `2` | `2` | **Keep `2`** (additive `checks["jtf:*"]`) | 100% readable by `main`, staging, and new builds; zero forced migration. |
| `purchases[].id` | `string` (auto-generated if absent) | `string` (required unique) | `string` (required unique) | Unchanged | Keys `checks["jtf:receipt:" + id]`. |
| `purchases[].shop, date, amount, tax` | Required core fields | Required core fields | Required core fields | Unchanged | Preserved verbatim. |
| `purchases[].gross8, gross10` | Absent | Absent (stripped by `normalizePurchase`) | Optional safe int (`gross8 + gross10 === amount`) | Unchanged (optional) | Preserved when present on dev/new builds. |
| `purchases[].operator, operatorOther` | Operator string + Other text | 13-item `OPERATORS` enum + `operatorOther` | Same | Unchanged | Unknown/Other explicitly flagged; never guessed. |
| `purchases[].status` | `not_registered | registered | customs_done | refund_received` | Exact same 4 values | Exact same 4 values | **Exact same 4 values** (NO `"refunded"` rename!) | Preserves every completed `refund_received` and `customs_done` row untouched. |
| `purchases[].registered` | `boolean` | `boolean` (kept on import; derived on editor save) | `boolean` (synced with `registrationStatus`) | Preserved as-is | Legacy `registered: true` is **never** promoted to `purchaseLinkStatus: "confirmed"`. |
| `purchases[].registrationStatus, registrationExplicit` | Absent | Absent | `"not_registered" | "registered" | "unsure"` + `boolean` | Preserved as-is | Feeds internal workflow engine without fabricating link confirmation. |
| `purchases[].operatorDeadline, notes, trip, scannedUrl, refundMethod, feePercent` | Optional / defaults (`refundMethod: "card"`) | Preserved in `normalizePurchase` | Preserved in `normalizePurchase` | Unchanged | Manual `feePercent`, `operatorDeadline`, `trip`, and `notes` overrides stay authoritative. |
| `purchases[].actualRefundYen` (legacy) | Old purchase field | Deleted on editor save (`purchaseFromEditor`) | Deleted on editor save | Never re-introduced; read `checks["jtf:receipt:" + id].actual` | Real actual amount lives in `checks["jtf:receipt:" + id].actual`. |
| `checks["jtf:receipt:" + id].actual` | Absent | Safe int `>= 0` (`valid(n) = isSafeInteger(n) && n >= 0`) | Safe int `>= 0` | Unchanged (`0` is an explicit valid refund!) | **CRITICAL:** Always test `Number.isSafeInteger(m.actual) && m.actual >= 0` — NEVER truthy `if (m.actual)` so `actual === 0` is never dropped! |
| `checks["jtf:receipt:" + id].pending` | Absent | `boolean` (pending reg after `customs_done`) | `boolean` | Unchanged | Preserved verbatim. |
| `checks["jtf:receipt:" + id].draft, since, due, failed, missing` | Absent | Optional receipt metadata | Optional receipt metadata | Unchanged | Preserved verbatim. |
| `checks["jtf:receipt:" + id].autoTrip, unassignedOn` | Absent | Manual vs auto trip override markers | Same | Unchanged | Manual trip overrides (`p.trip && meta.autoTrip !== p.trip`) and explicit unassigned (`meta.unassignedOn`) stay untouched. |
| `checks["jtf:receipt:" + id].photo` | Absent | Absent | `data:image/...;base64,...` | Unchanged | Preserved verbatim on save, export, and import. |
| `checks["jtf:receipt:" + id].v2Workflow` *(NEW, optional)* | Absent | Ignored safely by `main` | Ignored safely by staging | Optional additive sub-object: `{ linkState, txRegState, withdrawalState, linkConfirmedAt, customsDoneAt, withdrawnAt }` | Absent on all existing records → engine derives conservative defaults without writing/fabricating history. |
| `checks["jtf:trips"]` | Absent | `Array<{ name, start, departure, airport }>` | Same | Unchanged | All trips and trip-scoped views preserved. |
| `checks["jtf:active"], checks["jtf:all"], checks["jtf:customs:" + trip]` | Absent | Active trip scope & trip customs checks | Same | Unchanged | Preserved verbatim. |
| `checks["jtf:operator-profiles"]` *(NEW, optional)* | Absent | Ignored safely by `main` | Ignored safely by staging | Persistent cross-trip zero-PII map keyed by operator ID (`j-taxrefund`, `ocean`, etc.) | Holds account setup readiness, passport renewal prompt state, and separate `lastProviderLoginAt` vs `lastTrackerConfirmedAt`. |
| `checks["jtf:passport-events"]` *(NEW, optional)* | Absent | Ignored safely by `main` | Ignored safely by staging | Optional `{ lastRenewedAt: "YYYY-MM-DD" }` | Records passport renewal date without mutating past purchases or universally wiping operator profiles. |

### 1.4 Evaluation: Additive Extension of Existing Schema vs. `SCHEMA_VERSION = 3` Bump

| Criterion | Option A: Additive Extension in `checks["jtf:*"]` (Keep `SCHEMA_VERSION = 2`) — **RECOMMENDED** | Option B: Formal `SCHEMA_VERSION = 3` Bump + Purchase Row Mutation |
|---|---|---|
| **Risk to existing production data** | **Near zero.** Zero rewrites of `purchases[]`; `main` already preserves unknown `checks` keys verbatim. | **High.** Any bug in a one-shot migrator risks corrupting `purchases[]` or dropping fields during rollback. |
| **Backup interoperability** | A backup exported from the new version can still be imported into production `main` (v2) without failing validation or losing purchases, trips, `actual: 0`, or photos. | Old builds reject or mishandle v3 backups; rollback between staging and prod breaks. |
| **Zero-fabrication guarantee** | Legacy records have no `v2Workflow` sub-object, making it structurally impossible to confuse historical `status: "registered"` with newly confirmed linking. | Eagerly backfilling `purchaseLinkStatus` during migration risks fabricating facts. |
| **Codebase alignment** | Matches the exact documented architecture of `companion.js` (L1–2) and `app.js` (L10: *"Keep v2. The companion uses namespaced checklist entries preserved by v7."*). | Contradicts the repo's established v2 stability contract. |

**Recommendation:** Adopt **Option A — Additive Extension under `SCHEMA_VERSION = 2`**. Store persistent operator setup in `checks["jtf:operator-profiles"]` and optional per-receipt workflow confirmations in `checks["jtf:receipt:" + id].v2Workflow`. Do **NOT** bump `SCHEMA_VERSION` and do **NOT** rename `refund_received` or `checks["jtf:receipt:" + id].actual`.

---

## 2. Non-Fabrication Policy: Never Infer Confirmed Transaction Linking

Per Founder Review Point 2:
- **Hard Rule:** Existing `p.status === "registered"`, `p.registered === true`, `p.registrationStatus === "registered"`, or `p.status === "customs_done"` MUST **NEVER** be auto-mapped to `linkState = "confirmed"`.
- **Internal Mapping for Legacy / Unannotated Records:**
  - If `m.v2Workflow?.linkState` is explicitly set by a user action (`"confirmed" | "not_found" | "unverified"`), use it.
  - Otherwise, if `p.status === "refund_received"`, the lifecycle is complete (no pre-departure link nag).
  - Otherwise, if `p.status === "registered"` or `p.status === "customs_done"`, represent the internal state as **`legacy_marked_registered`** (displayed neutrally as *"Marked registered (legacy)"* / *「已標記為已登記（舊紀錄）」*, NOT *"Confirmed linked in portal"*).
  - For new purchases on Account-First operators (J-TaxRefund, Ocean) where the user already has a ready account, default `linkState` to **`"unverified"`** (NOT `"confirmed"`) so the app reminds them to verify the purchase appeared in the operator's portal before departure.

---

## 3. Provider-Specific Passport Renewal (No Universal Invalidation)

Per Founder Review Point 3, tapping **"I Renewed My Passport"** (`我換咗新護照`) in **My Refund Companies** records `checks["jtf:passport-events"] = { lastRenewedAt: todayIso() }` and applies **provider-specific** rules ONLY to active/future trips:

| Operator Category | Operator(s) | Action on Passport Renewal | Account State Change |
|---|---|---|---|
| **Cannot Edit Passport — New Account Required** | **J-TaxRefund** | Prompt: *"J-TaxRefund cannot change passport numbers on an existing account. Create a new account at `j-taxrefund.com/welcome` after your first purchase on the new passport."* | Set `passportActionNeeded: "create_new_account"` (only if user previously marked J-TaxRefund ready). |
| **Editable In-Account** | **JPrefund** | Prompt: *"Update your passport number in JPrefund → Purchaser Information before your next purchase."* | Set `passportActionNeeded: "update_in_account"` (account stays valid; no re-creation). |
| **Locked Once Linked — Contact Support** | **Ocean** | Prompt: *"Ocean locks your passport once linked to a purchase. Contact Ocean Support to update it — do NOT create a duplicate account."* | Set `passportActionNeeded: "contact_support_no_duplicate"`. |
| **Per-Receipt / Lookup / Same-Day App / Unknown** | **JapanRefund**, **GTF-Planet**, **PIE VAT**, **Global Blue**, **WAmazing**, **SAMURAI TAX**, **Other/Unknown** | No account invalidation! Show informational note: *"Just present and enter your new passport for new trips/receipts."* | **No change** (do not mark broken or force re-setup). |

**Historical Preservation Invariant:** Passport renewal **NEVER** modifies any existing `purchases[]` row, any `checks["jtf:receipt:" + id]` record, any `refund_received` / `actual` amount (including `0`), or any past trip in `jtf:trips`.

---

## 4. Account Inactivity: Separate Dates & Evidence-Based Reminders

Per Founder Review Point 4, the tracker **cannot observe** when the user actually logged into an external operator website. Therefore, `checks["jtf:operator-profiles"][operatorId]` strictly separates:

```json
{
  "accountStatus": "ready",
  "passportVerified": true,
  "refundDestinationReady": true,
  "lastTrackerConfirmedAt": "2026-12-21",
  "lastProviderLoginAt": null,
  "passportActionNeeded": null
}
```

- **`lastTrackerConfirmedAt`**: ISO date when the user tapped "Already set up" / "Updated" inside this tracker.
- **`lastProviderLoginAt`**: Optional ISO date **explicitly entered by the user** (`null` / unknown by default).
- **Inactivity Display Rule (J-TaxRefund 2-year deletion policy):**
  - **NEVER** display an *"Account Expired"* or *"Deleted"* badge — the app does not have sufficient evidence.
  - If `lastProviderLoginAt` is **null** or **≥ 18 months ago** (and `lastTrackerConfirmedAt` is also ≥ 18 months ago), display a **neutral check prompt**: *"J-TaxRefund deletes accounts after 2 years of inactivity. If you haven't logged in recently, sign in to confirm your account is still active."*
  - Provide a one-tap **"I logged in today"** button that updates `lastProviderLoginAt = todayIso()` without requiring re-onboarding.

---

## 5. Regulatory & Fee Scoping Invariants

All deadlines, exceptions, and payment-method differences are driven directly by the **Revalidated Regulatory Table** in [`docs/operator-workflow-audit-2026-12-21.md` §5](./operator-workflow-audit-2026-12-21.md):
- **Statutory 90-day customs check** (from day after purchase) applies to all operators.
- **Operator deadlines & triggers are strictly per-operator:**
  - **PIE VAT:** Same-day store/counter submission (urgent today) + 18-month manual withdrawal after customs.
  - **Ocean:** 180-day **manual withdrawal** counted from **customs confirmation (`Approved`)** — forfeiture if missed; no airport cash.
  - **Global Blue:** 3-month claim from customs validation; 3-week post-departure auto-email virtual prepaid card fallback; Glory does not support Global Blue.
  - **JPrefund:** 200 days from purchase date; choosing airport cash locks receipt to cash.
  - **J-TaxRefund:** 180 days from day after purchase; >¥1,000,000 refunds require separate bank account; 2-year inactivity auto-deletion.
- **Zero global fee assumptions:** Operator fees (e.g., Cash Japan 10%, Glory 1.1%, WAmazing 20% min ¥300, PIE VAT 1.5–3.0% + 0.28–0.36%, Ocean ~1–3%) and merchant fees (e.g., UNIQLO ~10%) apply **strictly** to their named operator/merchant/method. Unknown operators always show *"Fee unknown — check receipt"* (`手續費未明 — 請睇收據`).

---

## 6. UX Simplification: Internal 10-State Engine → 4 Customer Questions

### 6.1 Architectural Boundary

The 10-state lifecycle (*account existence, passport verification, refund destination, account validity/inactivity, purchase link status, transaction registration, trip/customs requirements, customs clearance, refund processing/withdrawal, actual refund*) lives **100% inside a pure selector module** (`workflow-engine.js`). Users **never** see 10 state labels or jargon like `txRegistrationStatus`.

Every customer-facing card, Quick Add guidance box, and Purchase Details panel is rendered by mapping the internal state into **exactly 4 plain-language answers**:

1. **What do I need to do?** (*要做啲咩？*) — One concrete next action (or *"Nothing to do right now"*).
2. **When must I do it?** (*幾時前要做？*) — Exact deadline + trigger event (e.g., *"Today at the store"*, *"Within 180 days of customs (by 26 Jun 2027)"*, *"Before departure"*).
3. **Where can I complete it?** (*去邊度做？*) — Direct official link/app/counter (e.g., `j-taxrefund.com`, `refund.jptaxfree.net`, `app.ocean.inc`, PIE VAT app, airport customs kiosk / VJW).
4. **Have I already completed it?** (*做咗未？*) — One clear toggle/confirmation button matching the real step (e.g., *"I've set up my account"*, *"Seen in portal"*, *"Method chosen for this receipt"*, *"Tapped Withdraw"*).

### 6.2 Realistic Mobile UI Mockups (Scenarios A–H)

All 8 screens were rendered at iPhone Pro mobile viewport (`390×844`, Dynamic Island safe area, matching `companion.css` travel teal palette and Traditional Chinese + HK-English UI):

- **Overview Grid 1 (Scenarios A–D):** [`docs/mockups/mockups-grid-1-a-to-d.png`](./mockups/mockups-grid-1-a-to-d.png)
- **Overview Grid 2 (Scenarios E–H):** [`docs/mockups/mockups-grid-2-e-to-h.png`](./mockups/mockups-grid-2-e-to-h.png)

| Scenario | File | Key UX Principle Demonstrated |
|---|---|---|
| **A. First-time J-TaxRefund user** | [`mockup-a-first-time-jtaxrefund.png`](./mockups/mockup-a-first-time-jtaxrefund.png) | Explains 1-time account + passport + refund method setup (auto-links future J&J shops), 180-day window, official `j-taxrefund.com` link, zero jargon. |
| **B. Returning J-TaxRefund user** | [`mockup-b-returning-jtaxrefund.png`](./mockups/mockup-b-returning-jtaxrefund.png) | Shows *"Saved: J-TaxRefund account ready"* with **zero repeated setup nag**; reminds user only to confirm the receipt appeared before departure (never assumes auto-link succeeded). |
| **C. JapanRefund per-receipt registration** | [`mockup-c-japanrefund-per-receipt.png`](./mockups/mockup-c-japanrefund-per-receipt.png) | Clearly states each receipt requires its own refund method selection at `refund.jptaxfree.net` and warns that the choice is locked once submitted. |
| **D. PIE VAT same-day registration** | [`mockup-d-pievat-same-day.png`](./mockups/mockup-d-pievat-same-day.png) | High-urgency red **"Today at store / counter"** banner + clear note that withdrawal is manual in PIE VAT app within 18 months after customs. |
| **E. Ocean post-customs withdrawal** | [`mockup-e-ocean-post-customs-withdrawal.png`](./mockups/mockup-e-ocean-post-customs-withdrawal.png) | Shows Customs GREEN done, but prominently flags **action still required**: must manually tap Withdraw in `app.ocean.inc` within 180 days of customs approval or refund expires permanently. |
| **F. Unknown operator** | [`mockup-f-unknown-operator.png`](./mockups/mockup-f-unknown-operator.png) | Honest, zero-hallucination guidance: instructs user to check receipt QR/URL, refuses to guess deadlines or fees, offers one-tap "Update operator later". |
| **G. Passport renewal** | [`mockup-g-passport-renewal.png`](./mockups/mockup-g-passport-renewal.png) | Provider-specific checklist inside **My Refund Companies** (J-TaxRefund → new account; JPrefund → edit in-account; Ocean → contact support, no duplicate) + explicit reassurance that past trips & completed refunds stay untouched. |
| **H. Home dashboard with mixed tasks** | [`mockup-h-home-mixed-tasks.png`](./mockups/mockup-h-home-mixed-tasks.png) | Priority-ordered action queue answering What / When / Where / Done across PIE VAT (Today), Ocean (post-customs withdraw), JapanRefund (per-receipt), and Returning J-TaxRefund (pre-departure check). |

---

## 7. Prioritised Implementation Plan, Concrete Migration Fixtures & Revised Acceptance Criteria

### 7.1 Prioritised Engineering Plan (P0 → P1 → P2)

| Priority | Milestone | Exact File Touchpoints | Deliverable |
|---|---|---|---|
| **P0** | **Additive Storage Helpers & Pure Workflow Engine** | `workflow-engine.js` *(new pure module)*, `operators-data.js`, `app.js` (export/import verification only — keep `SCHEMA_VERSION = 2`) | Operator archetype metadata, 4-question selector (`nextActionFor(purchase, receiptMeta, operatorProfiles, passportEvents, today)`), strict non-fabrication mapping for legacy `registered`/`customs_done`, explicit `actual === 0` guard, unit tests in `tests/`. |
| **P1** | **My Refund Companies Hub + Provider-Specific Passport Renewal + Contextual Quick Add** | `companion.js`, `companion.css`, `i18n.js`, `index.html` | Persistent cross-trip `checks["jtf:operator-profiles"]` drawer/tab (zero PII), separate `lastProviderLoginAt` vs `lastTrackerConfirmedAt`, provider-specific "I Renewed My Passport" flow, contextual Quick Add & Post-Save cards (Scenarios A–F). |
| **P2** | **Home Priority Queue, Post-Customs Withdrawal Tracking & Full Regression Suite** | `companion.js`, `tests/workflow-migration.test.js` *(new)* | Priority-ordered Home action queue (Scenario H), Ocean 180d & PIE VAT 18m post-customs withdrawal reminders, automated fixture tests covering all 6 migration fixtures and 18 acceptance criteria. |

### 7.2 Concrete JSON Migration Fixtures (Before → After)

#### Fixture 1 — Production `main` Completed Refund with Explicit `actual: 0` (MUST Preserve Zero!)
- **Before (loaded from `main` `localStorage` or JSON backup):**
```json
{
  "version": 2,
  "purchases": [
    { "id": "p_zero", "shop": "Don Quijote Shibuya", "date": "2026-11-10", "amount": 5500, "tax": 500, "operator": "J-TaxRefund", "operatorOther": "", "registered": true, "operatorDeadline": "", "status": "refund_received", "notes": "Item consumed before customs", "trip": "Tokyo Nov", "scannedUrl": "", "refundMethod": "card", "feePercent": "" }
  ],
  "checks": {
    "jtf:trips": [{ "name": "Tokyo Nov", "start": "2026-11-08", "departure": "2026-11-14", "airport": "narita" }],
    "jtf:receipt:p_zero": { "actual": 0 }
  }
}
```
- **After (loaded by Rev 2 build & re-exported):**
  - `version` remains `2`, `purchases[0].status` remains `"refund_received"`, `checks["jtf:receipt:p_zero"].actual` remains `0` (integer), `receivedYen === 0` (NOT `null`), Home does NOT prompt "Enter amount received".

#### Fixture 2 — Legacy `registered` & `customs_done` Records (MUST NOT Infer `linkState: "confirmed"`)
- **Before:**
```json
{
  "version": 2,
  "purchases": [
    { "id": "p_leg_reg", "shop": "UNIQLO Ginza", "date": "2026-12-18", "amount": 22000, "tax": 2000, "operator": "J-TaxRefund", "operatorOther": "", "registered": true, "operatorDeadline": "", "status": "registered", "notes": "", "trip": "Tokyo Dec", "scannedUrl": "", "refundMethod": "card", "feePercent": "" },
    { "id": "p_leg_cust", "shop": "Bic Camera", "date": "2026-12-18", "amount": 55000, "tax": 5000, "operator": "Ocean", "operatorOther": "", "registered": true, "operatorDeadline": "", "status": "customs_done", "notes": "", "trip": "Tokyo Dec", "scannedUrl": "", "refundMethod": "card", "feePercent": "" }
  ],
  "checks": { "jtf:receipt:p_leg_cust": { "pending": false } }
}
```
- **After (derived in memory; storage untouched until user acts):**
  - `p_leg_reg`: internal `linkState` is `"legacy_marked_registered"` (**NOT** `"confirmed"`); `status` stays `"registered"`.
  - `p_leg_cust`: internal `linkState` is `"legacy_marked_registered"` (**NOT** `"confirmed"`); because operator is **Ocean** and `status === "customs_done"` with no `withdrawnAt`, Home surfaces the **Ocean 180-day manual withdrawal reminder**.

#### Fixture 3 — Staging Record with Receipt Photo, Split Tax (`gross8`/`gross10`) & Manual Trip/Fee Overrides
- **Before:**
```json
{
  "version": 2,
  "purchases": [
    { "id": "p_stg", "shop": "Matsumoto Kiyoshi", "date": "2026-12-20", "amount": 11000, "tax": 962, "gross8": 2160, "gross10": 8840, "operator": "J-TaxRefund", "operatorOther": "", "registered": false, "registrationStatus": "unsure", "registrationExplicit": true, "operatorDeadline": "2027-06-18", "status": "not_registered", "notes": "Manual fee from receipt", "trip": "Osaka Manual", "scannedUrl": "https://j-taxrefund.com/...", "refundMethod": "card", "feePercent": 10 }
  ],
  "checks": {
    "jtf:receipt:p_stg": { "photo": "data:image/jpeg;base64,/9j/4AAQ...", "unassignedOn": "" }
  }
}
```
- **After:** `gross8`, `gross10`, `feePercent: 10`, `operatorDeadline`, manual `trip: "Osaka Manual"` (not overwritten because `autoTrip !== "Osaka Manual"`), and `checks["jtf:receipt:p_stg"].photo` are preserved byte-for-byte.

#### Fixture 4 — Legacy v1 Array-Only Backup Import
- **Before:** `[ { "shop": "Loft", "date": "2026-11-12", "amount": 6600, "tax": 600, "operator": "JapanRefund", "registered": false, "status": "not_registered" } ]`
- **After:** Imported cleanly by `parseImport()`, assigned an `id`, defaults `refundMethod: "card"`, `checks["jtf:operator-profiles"]` remains untouched, and Home shows JapanRefund per-receipt method guidance.

#### Fixture 5 — Passport Renewal Preserving History & Provider-Specific Actions
- **Before:** User has completed `refund_received` receipt (`actual: 1800`) from Nov 2026 trip, plus `checks["jtf:operator-profiles"]` with `j-taxrefund: ready`, `jprefund: ready`, `ocean: ready`, `japanrefund: ready`.
- **After tapping "I Renewed My Passport" on `2026-12-21`:**
  - `checks["jtf:passport-events"] = { "lastRenewedAt": "2026-12-21" }`.
  - `j-taxrefund.passportActionNeeded = "create_new_account"`.
  - `jprefund.passportActionNeeded = "update_in_account"`.
  - `ocean.passportActionNeeded = "contact_support_no_duplicate"`.
  - `japanrefund.passportActionNeeded = null` (unchanged).
  - Nov 2026 purchase and `checks["jtf:receipt:..."]["actual"] === 1800` are **100% untouched**.

#### Fixture 6 — J-TaxRefund Inactivity Date Separation
- **State:** `j-taxrefund: { accountStatus: "ready", lastTrackerConfirmedAt: "2026-12-21", lastProviderLoginAt: null }`.
- **Expected UI:** Shows **NO** "Expired" badge. Shows optional neutral note: *"J-TaxRefund deletes accounts after 2 years of inactivity — confirm you've logged in recently."*

### 7.3 Revised Acceptance Criteria

1. **AC-1 (Zero Schema Breakage):** `SCHEMA_VERSION` remains `2`; backups exported from the new build import cleanly into both new builds and production `main` without losing purchases, trips, or `checks`.
2. **AC-2 (Zero Refund Preservation):** A `refund_received` record with `checks["jtf:receipt:" + id].actual === 0` renders as `¥0` received and is NEVER treated as missing/unrecorded.
3. **AC-3 (Photo & Override Preservation):** `checks["jtf:receipt:" + id].photo`, `jtf:trips`, manual `feePercent`, `operatorDeadline`, `autoTrip` / `unassignedOn` manual trip assignments, and `gross8`/`gross10` survive load, edit, export, and import untouched.
4. **AC-4 (No Fabricated Linking):** Legacy `status: "registered"` or `status: "customs_done"` NEVER sets `linkState = "confirmed"`.
5. **AC-5 (Returning Account-First UX):** A returning J-TaxRefund user with `accountStatus: "ready"` sees NO repeated registration form in Quick Add, only a pre-departure confirmation reminder ("Confirm purchase appeared before flight").
6. **AC-6 (First-Time Account-First UX):** A first-time J-TaxRefund user sees a clear 1-time setup card explaining passport scan + refund method + 180-day window + `j-taxrefund.com` link, with a >¥1,000,000 bank-account note when tax > ¥1,000,000.
7. **AC-7 (Per-Receipt UX):** JapanRefund always prompts per-receipt refund method selection at `refund.jptaxfree.net` and warns that selection is locked once submitted, even for returning users.
8. **AC-8 (Same-Day PIE VAT Urgency):** PIE VAT purchases dated today surface a top-priority **"Today at store / counter"** action card; after customs, they surface the **18-month manual withdrawal** reminder.
9. **AC-9 (Ocean Manual Withdrawal):** Ocean purchases with `status: "customs_done"` and no `withdrawnAt` stay in the active Home action queue with a **180-day post-customs withdrawal** deadline warning and `app.ocean.inc` link.
10. **AC-10 (Global Blue 3-Week / 3-Month Rules):** Global Blue purchases surface the 3-month customs claim window and note the 3-week post-departure virtual prepaid card fallback (plus warning that Glory does not support Global Blue).
11. **AC-11 (JPrefund 200-Day & Cash Lock):** JPrefund surfaces the 200-day purchase-date window and warns that selecting airport cash locks the receipt to cash.
12. **AC-12 (Unknown Operator Honesty):** `operator: "Other"` / unknown operator NEVER invents a deadline or fee, prompts user to check the receipt QR/URL, and lets them update the operator later.
13. **AC-13 (Provider-Specific Passport Renewal):** Tapping "I Renewed My Passport" updates ONLY affected providers (J-TaxRefund = new account, JPrefund = edit in-account, Ocean = contact support without duplicate) and NEVER invalidates per-receipt operators or alters historical purchases/refunds.
14. **AC-14 (Inactivity Evidence Discipline):** `lastProviderLoginAt` and `lastTrackerConfirmedAt` are stored separately; the UI NEVER displays an "Account Expired" badge without user confirmation.
15. **AC-15 (Zero Global Fee Leakage):** No operator-specific or merchant-specific fee (Cash Japan 10%, Glory 1.1%, WAmazing 20%, UNIQLO ~10%) is applied to any other operator or method.
16. **AC-16 (4-Question Customer Simplicity):** No customer-facing screen displays internal 10-state enum names; every action card answers What / When / Where / Done.
17. **AC-17 (Zero PII Stored):** `checks["jtf:operator-profiles"]` and `checks["jtf:passport-events"]` contain zero passport numbers, passwords, card numbers, or bank account numbers.
18. **AC-18 (Dynamic Island & Mobile Ergonomics):** All new screens respect `--safe-top` (Dynamic Island on iPhone 18 Pro) and `--tap: 44px` touch targets with zero horizontal overflow at `390px` viewport.
