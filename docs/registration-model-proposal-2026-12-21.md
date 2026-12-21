# Japan Tax-Free Tracker — Provider-Specific Registration Model & Product Proposal

**Date:** 2026-12-21  
**Target Repository:** `kevinmhc/japan-tax-free-tracker` (Development branch: `grok/smart-receipt-parser`)  
**Companion Evidence Document:** `docs/operator-workflow-audit-2026-12-21.md`  
**Status:** Proposal for Founder Review (No app code modified; no staging/production deployment)

---

## 1. Executive Summary & Design Principles

Phase 1's 18-point official audit proves that a single per-purchase `registered / not_registered` flag is **product-incorrect** across Japan's refund operators:
- Prompting a verified **J-TaxRefund** user to "Register this purchase" on every UNIQLO / Don Quijote / Matsumoto Kiyoshi receipt causes false friction and may even push users to create duplicate accounts (which J-TaxRefund explicitly warns causes errors!).
- Conversely, assuming a purchase is "done" simply because a user has a **J-TaxRefund** or **Ocean** account is dangerous (store passport typos, multi-TRSP routing, or HKSAR `CHN`/`HKG` MRZ mismatches can leave a purchase unlinked).
- Assuming "Customs GREEN = Refund Automatically Coming" is dangerous for **Ocean Tax Refund** (forfeited if not manually withdrawn within 180 days) and **PIE VAT** (must manually withdraw within 18 months).
- Treating **JapanRefund** like J-TaxRefund causes missed refunds because JapanRefund requires **per-receipt refund method selection** (immutable once chosen).

### Core Product Principles
1. **Separate 10 distinct lifecycle facts** — never collapse account setup, purchase linking, per-receipt method registration, customs clearance, manual withdrawal, and actual refund receipt into one boolean.
2. **Persistent "My Refund Companies" (`我的退稅公司`) across trips** — store *user-declared readiness flags only*, with **zero PII** (never collect passport numbers, passwords, card numbers, CVVs, or bank account details).
3. **Never auto-assume purchase linking** — even when an account is verified and auto-linking is supported, each purchase starts as `unverified` ("Verify it appears in portal before customs"), never silently marked `confirmed`.
4. **Contextual disclosure** — Quick Add, Post-Save, Home, and Details adapt dynamically to **Operator Archetype × User's My Refund Companies state**.
5. **100% Backward Compatibility & Offline-First** — preserve all legacy v1/v2 purchases, trips, customs checks, and JSON backups without overwriting completed refunds or guessing unknown states.

---

## 2. The 10-State Provider-Specific Lifecycle Model

Rather than a flat `status` enum, the tracker models **account-level readiness** (persistent across trips per operator) separately from **purchase-level & trip-level facts**:

### A. Account-Level Facts (Persistent per Operator in `operatorProfiles[operatorId]`)

| # | Lifecycle Dimension | Field | Allowed Values | Notes |
|---|---|---|---|---|
| 1 | **Account Existence** | `accountStatus` | `unknown` | `not_created` | `created` | `not_applicable` | `not_applicable` for Global Blue (optional) or airport cash networks |
| 2 | **Passport Verification** | `passportVerificationStatus` | `unknown` | `not_verified` | `verified` | `needs_reverification` | Triggers warning if passport was renewed |
| 3 | **Refund Destination Setup** | `refundDestinationStatus` | `unknown` | `not_set` | `set` | `per_receipt` | `per_receipt` for JapanRefund (no persistent default) |
| 4 | **Account Validity** | `accountValidityStatus` + `lastConfirmedAt` + `passportChangedFlag` | `unknown` | `active` | `check_inactivity` | `invalidated_passport_change` | Flags J-TaxRefund 2-year inactivity risk & passport-renewal action (new account for J-TaxRefund; edit profile for JPrefund; contact support for Ocean) |

### B. Purchase-Level & Trip-Level Facts (Per Purchase in `purchases[]`)

| # | Lifecycle Dimension | Field | Allowed Values | Notes |
|---|---|---|---|---|
| 5 | **Purchase Linking** | `purchaseLinkStatus` | `unverified` | `confirmed` | `missing` | `not_applicable` | **Default: `unverified`** — NEVER auto-set to `confirmed` just because an account exists! |
| 6 | **Transaction-Level Registration** | `txRegistrationStatus` | `not_required` | `pending` | `completed` | `unsure` | Required for PIE VAT (same-day), JPrefund (QR/ID/date+total), JapanRefund (method per receipt), GTF-Planet (method selection), WAmazing (per order), Global Blue (if not captured at store) |
| 7 | **Trip-Level Requirements** | `tripRequirements` (on `trips[]` or derived) | `landingStampUploaded` (PIE VAT), `entryRecordUpdated` (Ocean), `passportRenewedSinceLastTrip` | Surfaces trip-level checklist without nagging on every receipt |
| 8 | **Customs Clearance** | `customsStatus` + `customsClearedAt` | `pending` | `green` | `red_resolved` | `failed` | `expired` | Independent of registration! Deadline = purchase date + **90 days** (day after purchase = Day 1) |
| 9 | **Refund Processing** | `refundProcessingStatus` + `withdrawalStatus` | `not_started` | `awaiting_customs` | `awaiting_withdrawal` | `processing` | `failed` | `expired` | **`awaiting_withdrawal`** explicitly powers post-customs reminders for **Ocean** (180d) & **PIE VAT** (18m)! |
| 10 | **Actual Refund Receipt** | `actualRefund` + `refundReceivedAt` + `refundCompleted` | JPY integer (nullable) + ISO date + boolean | Immutable once user records actual refund received; never overwritten by account/registration edits |

---

## 3. Persistent "My Refund Companies" (`我的退稅公司`) Feature

### What It Stores (Zero PII / Privacy-Safe)
Stored locally in `localStorage` (and included in JSON export/import backups) under `store.operatorProfiles`:
- Per operator ID (`j-taxrefund`, `ocean`, `jprefund`, `japanrefund`, `pie-vat`, `global-blue`, `gtf-planet`, `wamazing`, `samurai-tax`, etc.):
  - `accountStatus`: `"created"` / `"not_created"` / `"unknown"`
  - `passportVerificationStatus`: `"verified"` / `"not_verified"` / `"needs_reverification"` / `"unknown"`
  - `refundDestinationStatus`: `"set"` / `"not_set"` / `"per_receipt"` / `"unknown"`
  - `preferredMethodLabel`: optional non-sensitive label chosen from preset chips (e.g. `"Credit Card"`, `"Alipay"`, `"WeChat Pay"`, `"Bank Transfer"`, `"Airport Cash"` — **no card digits, no account numbers, no email/passwords**)
  - `lastConfirmedAt`: ISO date (used to warn on J-TaxRefund's 2-year inactivity deletion!)
  - `passportChangedFlag`: boolean
- **Global "I Renewed / Replaced My Passport" Action (`換咗新護照？`):**
  - One-tap flow that sets `passportChangedFlag = true` and `accountValidityStatus = "invalidated_passport_change"` on all previously verified operators, showing exact operator-specific recovery instructions:
    - **J-TaxRefund:** *"Existing account cannot be updated — create a new account at `j-taxrefund.com/welcome`."*
    - **JPrefund:** *"Update passport number in Purchaser Information, then re-register pending receipts."*
    - **Ocean:** *"Do not create a new account — contact Ocean Support if details are locked."*

---

## 4. Contextual UX Flows & Screen Layouts

### 4.1 My Refund Companies Hub (`我的退稅公司`, accessible from Guide / Settings / Home)

```
┌──────────────────────────────────────────────┐
│ 我的退稅公司  My Refund Companies    [換咗新護照?] │
├──────────────────────────────────────────────┤
│ 跨行程記錄各公司帳戶準備狀態（唔會儲存護照號碼或卡號） │
│                                              │
│ ┌──────────────────────────────────────────┐ │
│ │ J-TaxRefund（J&J）          [自動關聯型] │ │
│ │ ✓ 已開戶 · ✓ 已驗護照 · ✓ 已設退款方式   │ │
│ │ 方式：信用卡 · 上次確認：2026-12-10      │ │
│ │ 有效期提醒：2 年無登入會自動刪除帳戶     │ │
│ │ [更新狀態]  [打開官方網頁 ↗]             │ │
│ └──────────────────────────────────────────┘ │
│ ┌──────────────────────────────────────────┐ │
│ │ Ocean Tax Refund       [自動關聯＋手動提款] │ │
│ │ ✓ 已開戶 · ✓ 已驗護照 · ⚠ 未設退款方式   │ │
│ │ 提醒：過海關後須 180 日內手動按 Withdraw │ │
│ │ [更新狀態]  [打開官方網頁 ↗]             │ │
│ └──────────────────────────────────────────┘ │
│ ┌──────────────────────────────────────────┐ │
│ │ JapanRefund               [逐張收據登記] │ │
│ │ 每張收據須各自揀選退款方式（選定後一般唔改得）│ │
│ │ [打開官方網頁 ↗]                         │ │
│ └──────────────────────────────────────────┘ │
└──────────────────────────────────────────────┘
```

### 4.2 Quick Add Contextual Guidance Matrix

Quick Add replaces the generic one-size-fits-all `尚未登記 / 已登記 / 不確定` selector with **archetype-aware contextual controls** directly below the Refund Company selector:

| Selected Operator Archetype | User's `operatorProfiles` State | What Quick Add Shows Below Operator Field | Primary CTA / Post-Save Behavior |
|---|---|---|---|
| **A. Account-First Auto-Linking** (`J-TaxRefund`) | **Account Ready** (created + passport verified + method set + active) | Compact green-tinted info card: *"你已設好 J-TaxRefund 帳戶，一般會自動關聯，唔使重複開戶。"* + 2-chip toggle: **這筆消費已喺帳戶見到嗎？** `[未核對（預設）]` `[已見到]` (+ >¥1M bank note if tax >¥1M) | Saves purchase cleanly with **no full registration nag modal**; shows compact toast / optional checklist: *"記得離境前確認帳戶見到呢筆紀錄"* |
| **A. Account-First Auto-Linking** (`J-TaxRefund`) | **Not Set Up / Unknown / Passport Changed** | Compact setup prompt: **J-TaxRefund 帳戶準備狀態** `[未開戶]` `[已開戶並驗護照]` `[不確定]` + deadline badge (`180 日內`) | Post-Save opens **Account Setup Guide Modal** with 3 steps, official `j-taxrefund.com` link, and **"標記帳戶已設好"** (updates `operatorProfiles`) |
| **B. Auto-Linking + Manual Withdrawal** (`Ocean`) | **Account Ready** | *"Ocean 一般會自動關聯。過海關後記得 180 日內手動按 Withdraw 提款。"* + link-check toggle `[未核對]` `[已見到]` | Saves with `withdrawalRequired: true`; Home queues manual withdrawal after customs GREEN |
| **C. Per-Purchase / Per-Receipt** (`JPrefund`, `JapanRefund`, `GTF-Planet`) | Any | Explicit per-receipt status selector: **這張收據嘅登記狀態** `[尚未登記收據/方式]` `[已完成]` `[不確定]` + operator-specific warning (e.g., JapanRefund: *"每張收據須各自揀選退款方式，選定後一般唔改得"*; GTF-Planet: *"特區護照 MRZ 保持 CHN 唔好改 HKG"*) | Post-Save opens **Per-Receipt Registration Modal** with exact steps, verified link, **"標記此收據已完成"**, and **"稍後提醒"** |
| **D. Same-Day App + Manual Withdrawal** (`PIE VAT`) | Any | Urgent amber banner: **⚠ 須於購買當日喺店舖／櫃檯用 PIE VAT App 提交申請！** + `[當日已提交]` `[尚未提交]` `[不確定]` | Post-Save prioritizes **Same-Day Action Card** (App Store + Web 6-digit code fallback) |
| **E. Store-Captured / Conditional** (`Global Blue`) | Any | **喺店舖／櫃檯揀咗退款方式未？** `[店舖已揀（信用卡/錢包）]` `[打算機場攞現金]` `[未揀 / 不確定]` | If undesignated: explains 3-week virtual prepaid card fallback & 3-month claim window |
| **F. Unverified / Unknown** (`Tourego`, `InTaxFree`, `Smaregi`, `Other`) | Any | Transparent neutral card: *"此退稅公司未公開完整網上流程，請按收據 QR 碼或店員指示辦理。"* + `[未處理]` `[已按收據完成]` `[不確定]` | Post-Save shows receipt-QR checklist + "補退稅公司" if `other` |

**Critical Guardrail:** Opening an external portal link or scanning a receipt QR **NEVER** automatically flips `accountStatus`, `purchaseLinkStatus`, or `txRegistrationStatus` to completed. User confirmation is always explicit.

### 4.3 Home Dashboard Actionable Queue (Priority-Ordered)

Home's top action card groups outstanding tasks by **real operational urgency**, eliminating duplicate nags:
1. **🔴 Same-Day Urgent (`今日截止`):** Unsubmitted **PIE VAT** purchases bought today.
2. **🟠 Missing Refund Company (`待補公司`):** Purchases with `operator: "other"` → direct `[補退稅公司]` button.
3. **🟡 Account Setup Needed (`帳戶待設定`):** One grouped card per operator (e.g., *"J-TaxRefund — 3 筆消費共用同一個帳戶"*) instead of 3 repetitive cards! Includes `[設定指引]` + `[標記帳戶已設好]`.
4. **🟡 Per-Receipt Registration Needed (`收據待登記`):** Individual rows for **JapanRefund**, **JPrefund**, **GTF-Planet**, **WAmazing**, or undesignated **Global Blue** → direct `[登記指引]` + `[標記已完成]`.
5. **🔵 Verify Purchase Linked (`待核對入帳紀錄`):** Compact grouped reminder before departure for Account-First operators (`J-TaxRefund`, `Ocean`) where `purchaseLinkStatus === "unverified"` → `[打開官網核對 ↗]` + `[全部已見到 ✓]`.
6. **🟣 Customs Check Due (`海關待確認`):** Purchases with approaching 90-day customs deadline.
7. **💰 Manual Withdrawal Needed (`待手動提款`):** Post-customs GREEN purchases on **Ocean** (180-day countdown!) and **PIE VAT** (18-month countdown) → direct `[前往提款 ↗]` + `[標記已申請提款]`.

### 4.4 Purchase List & Details Modal (Retaining Round 4 Minimalism)

- **Purchases List:** Retains Round 4's clean banking-style rows (Shop name, Tax-inclusive amount, Date, subtle chevron) + **one compact contextual pill** reflecting the *actual* next action:
  - `待設帳戶` (amber) — Account-first operator not yet set up
  - `待核對` (blue-gray) — Account ready, purchase link not yet verified
  - `未登記` (amber) — Per-receipt registration pending
  - `須當日申請` (red) — PIE VAT same-day pending
  - `待提款` (purple) — Customs GREEN on Ocean/PIE VAT, manual withdrawal pending
  - `待海關` (teal) — Ready for customs check
  - `已退稅` (green) — Actual refund received
- **Purchase Details Modal (3-Zone Hierarchy):**
  1. **Zone 1 — Next Action & Account/Receipt Readiness:** Shows operator archetype badge, account readiness (with 1-tap jump to My Refund Companies), purchase-link status toggle (`未核對 / 已見到 / 搵唔到`), or per-receipt registration toggle (`未登記 / 已完成 / 不確定`), plus operator-specific verified guidance & links.
  2. **Zone 2 — Customs & Payout Progress:** Independent Customs status (`待過海關 / GREEN / 需查驗`, 90-day deadline), Manual Withdrawal toggle (shown **only** for Ocean & PIE VAT after customs), and Actual Refund received input.
  3. **Zone 3 — Purchase Details & Actions:** Shop, amount, tax, estimated refund, trip, receipt photo/URL, notes, **Edit**, and **Delete** (with confirmation).

---

## 5. Backward-Compatible Data Model & Migration Strategy

### 5.1 Storage & Schema (`SCHEMA_VERSION = 3`, Same `STORAGE_KEY`)

Keep `STORAGE_KEY = "japan-tax-free-purchases-v1"` (with existing `last-good` / `corrupt` recovery keys untouched) and bump `SCHEMA_VERSION` from `2` to `3` using **purely additive fields**:

```json
{
  "version": 3,
  "trips": [
    {
      "id": "trip_1",
      "name": "Tokyo Dec 2026",
      "startDate": "2026-12-18",
      "endDate": "2026-12-26",
      "tripRequirements": {
        "pieLandingStampUploaded": false,
        "oceanEntryRecordUpdated": false
      }
    }
  ],
  "operatorProfiles": {
    "j-taxrefund": {
      "accountStatus": "created",
      "passportVerificationStatus": "verified",
      "refundDestinationStatus": "set",
      "accountValidityStatus": "active",
      "preferredMethodLabel": "credit_card",
      "lastConfirmedAt": "2026-12-21",
      "passportChangedFlag": false
    }
  },
  "purchases": [
    {
      "id": "p_123",
      "shop": "UNIQLO Ginza",
      "date": "2026-12-20",
      "amount": 22000,
      "taxRate": 10,
      "tax": 2000,
      "operator": "j-taxrefund",
      "tripId": "trip_1",

      "status": "registered",
      "registered": true,
      "registrationStatus": "registered",
      "registrationExplicit": true,

      "purchaseLinkStatus": "unverified",
      "txRegistrationStatus": "not_required",
      "customsStatus": "pending",
      "customsClearedAt": null,
      "refundProcessingStatus": "awaiting_customs",
      "withdrawalStatus": "not_applicable",
      "actualRefund": null,
      "refundReceivedAt": null
    }
  ]
}
```

### 5.2 Deterministic, Lossless v1/v2 → v3 Migration Rules

When `normalizeStore(data)` loads a v1 or v2 store or imports a v1/v2 JSON backup:
1. **Never overwrite completed refunds:** If `p.status === "refunded"` or `p.actualRefund > 0`:
   - Set `customsStatus = "green"` (unless explicitly stored otherwise), `refundProcessingStatus = "completed"`, `withdrawalStatus = "completed"` (if manual-withdrawal operator), and preserve `actualRefund` untouched.
2. **Never assume unknown account state:** Initialize `operatorProfiles = {}` (all operators start as `unknown`, never fabricated from old purchases).
3. **Never auto-assume purchase linking:** For migrated purchases on Account-First operators (`j-taxrefund`, `ocean`):
   - If legacy `p.status === "not_registered"` → `purchaseLinkStatus = "unverified"`, `txRegistrationStatus = "not_required"`.
   - If legacy `p.status === "registered"` or `"customs_done"` → `purchaseLinkStatus = "confirmed"` (respecting user's prior explicit confirmation), `customsStatus = (p.status === "customs_done" ? "green" : "pending")`.
4. **Preserve `unsure`:** If legacy `p.registrationStatus === "unsure"` → `txRegistrationStatus = "unsure"` and `purchaseLinkStatus = "unverified"`.
5. **Maintain legacy mirror fields (`status`, `registered`, `registrationStatus`) on save** so any legacy export reader or existing unit test checking core fields remains readable, while v3 logic reads the 10-state fields as source of truth.
6. **Export/Import Round-Trip:** JSON backup export writes `version: 3` including `operatorProfiles` and `trips[].tripRequirements`; importing a v1 or v2 backup runs the exact same non-destructive migration pipeline.

---

## 6. Recommended Engineering Implementation Plan

Break implementation into **4 small, testable commits** on `grok/smart-receipt-parser` (after Founder approval):

| Phase | Target Files | Scope of Work |
|---|---|---|
| **Step 1: Operator Metadata & Archetypes** | `operators-data.js`, `i18n.js` | Add `workflowArchetype`, `autoLinksPurchases`, `crossMerchantAccount`, `accountPersistsAcrossTrips`, `requiresPerReceiptMethod`, `requiresManualWithdrawal`, `withdrawalDeadlineDays`, `accountInactivityExpiryDays`, `passportRenewalRule`, `hksarMrzWarning`, and verified 2026-12-21 source links for all 12+ operators (including Smaregi, AddSmart, LINKTIVITY notes, SAMURAI TAX 120d claim expiry, J-TaxRefund 2yr expiry & >¥1M bank note). |
| **Step 2: v3 State Model & Migration** | `app.js` | Add `operatorProfiles` store slice, 10-state purchase normalization, lossless v1/v2 → v3 migration, `deriveNextAction(purchase, operatorProfile, operatorMeta)` pure state machine, passport-renewal invalidation helper, and backup import/export support. |
| **Step 3: My Refund Companies & Contextual UI** | `companion.js`, `index.html`, `styles.css`, `i18n.js` | Build **My Refund Companies** hub (`我的退稅公司`) + passport-renewal button; upgrade Quick Add contextual guidance, Post-Save adaptive modal, Home priority action queue, Purchases list compact status pills, and 3-zone Purchase Details modal. |
| **Step 4: Service Worker, Tests & Staging QA** | `sw.js`, `tests/round6-workflows.cjs`, `staging/build.mjs` | Bump SW cache version, add comprehensive automated regression suite + mobile visual QA (390×844 & 320×844), deploy to staging for Founder UAT. |

---

## 7. Regression & Acceptance Test Scenarios

### A. Archetype Workflow Tests
1. **J-TaxRefund Account Ready (No Nag):** Mark J-TaxRefund as Created + Passport Verified + Method Set in My Refund Companies → Quick Add UNIQLO ¥22,000 → Verify Quick Add does **not** ask to register an account, saves with `purchaseLinkStatus: "unverified"`, and Home shows a compact *"Verify purchase appears"* reminder rather than *"Register account"*.
2. **J-TaxRefund First-Time User:** Fresh state → Quick Add Don Quijote ¥15,000 → Quick Add shows 180-day deadline & account setup selector → Post-Save opens Account Setup Guide with `j-taxrefund.com` → Clicking link does **NOT** mark account as set up → Tapping "Mark account ready" updates `operatorProfiles["j-taxrefund"]` and clears setup prompt for subsequent Matsumoto Kiyoshi purchase.
3. **JapanRefund Per-Receipt Method:** Quick Add two JapanRefund purchases → Both require individual per-receipt refund method registration; marking Receipt #1 completed does **NOT** mark Receipt #2 completed; UI displays *"Generally cannot be changed after selection"*.
4. **JPrefund vs. J-TaxRefund vs. JapanRefund Distinction:** Verify each displays its distinct legal operator, portal URL, deadline (180d vs 200d vs unconfirmed), and workflow archetype.
5. **Ocean Manual Withdrawal Trap:** Ocean account ready → Purchase saved → User marks Customs GREEN → Purchase moves to **`待手動提款` (Manual Withdrawal Needed)** with 180-day forfeiture warning, NOT "Refund coming automatically".
6. **PIE VAT Same-Day Urgent + Manual Withdrawal:** Quick Add PIE VAT purchase for today → Home pins **Same-Day Urgent** card; after customs GREEN, queues **Manual Withdrawal (18-month window)**.
7. **Global Blue Store-Captured vs. Undesignated:** Selecting "Store captured card" suppresses registration nag; selecting "Undesignated" surfaces 3-week virtual prepaid card fallback and 3-month claim window.
8. **GTF-Planet HKSAR MRZ Warning:** Selecting GTF-Planet displays the official `CHN` vs `HKG` MRZ warning and 6-month post-GREEN deadline.
9. **Unverified Operator (`Tourego`, `InTaxFree`, `Other`):** No invented deadlines or account claims; displays transparent *"Follow receipt QR / store leaflet"*.

### B. Cross-Trip, Validity & Migration Tests
10. **Cross-Trip Persistence:** Create Trip 1 (Dec 2026) and Trip 2 (Feb 2027) → `operatorProfiles` persists across trips while `purchaseLinkStatus` and `customsStatus` stay strictly per-purchase.
11. **Passport Renewal Invalidation:** Tap *"I renewed my passport"* → J-TaxRefund flags `invalidated_passport_change` (*"Create new account at /welcome"*), JPrefund flags *"Update Purchaser Information"*, Ocean flags *"Contact support, do not create duplicate account"*.
12. **Inactivity Warning:** Set `j-taxrefund.lastConfirmedAt` to >22 months ago → UI warns of 2-year inactivity auto-deletion.
13. **Legacy v1/v2 Backup Import:** Import a Round 4 / Round 5 JSON backup containing `not_registered`, `registered`, `customs_done`, `refunded` (with `actualRefund: 1800`), and `unsure` purchases → Zero data loss, completed refund untouched, `operatorProfiles` not fabricated, `purchaseLinkStatus` not falsely assumed.
14. **Privacy & Offline Guarantees:** Inspect `localStorage` and exported JSON → zero passport numbers, passwords, or card/bank digits stored; offline reload serves all updated operator guides and My Refund Companies state cleanly.
15. **Founder's 5 First-Time-User Acceptance Questions:** Verify a first-time user can answer within 10 seconds on mobile (390px & 320px): *(1) What do I need to do? (2) Where do I register? (3) When is the deadline? (4) Which purchases remain outstanding? (5) How do I record completion?*
