# Decision Log

**Document:** DECISION_LOG.md  
**Date:** 3 December 2026 (Asia/Hong_Kong)  
**Status:** Living log. Updated on 3 December 2026 for **GOV-001** (Founder approval of the seven operating principles) and **Founder Acceptance of JTF-5**. Documentation only. Application functionality was not changed.

**Cross-references:** [Product vision](./PRODUCT_VISION.md) · [Roadmap](./ROADMAP.md) · [Backlog](./BACKLOG.md) · [Sprint 1 technical assessment](./SPRINT-1-TECHNICAL-ASSESSMENT.md) · [Batch A implementation plan](./BATCH-A-IMPLEMENTATION-PLAN.md) · [DISCOVERY-001 baseline](./DISCOVERY-001-product-baseline.md)

Statuses used here: **Approved** (Founder-approved) · **Proposed** (pending Founder or PM confirmation) · **Provisional** (direction only; not a build commitment) · **Passed / Closed** (accepted work).

---

## Approved decisions

| ID | Date | Status | Decision | Source | Notes |
|---|---|---|---|---|---|
| DEC-001 | 2026-12-03 | Approved | Hong Kong and Taiwan are the initial target **customer** markets. | PM Directive V1.0 §1; remains approved under GOV-001 | Does not, by itself, authorise Taiwan as a *destination* module. Language in the shipped app is Cantonese-friendly Traditional Chinese and English; Taiwan localisation is JTF-16 (provisional). |
| DEC-002 | 2026-12-03 | Approved | Freemium is the commercial business model. | PM Directive V1.0 §1; remains approved under GOV-001 | No payment infrastructure exists. Paid features are Phase 2 (provisional). A public beta before monetisation infrastructure is required by DEC-009. Premium feature allocation and pricing are **not** decided. |
| DEC-003 | 2026-12-03 | Approved | Position the product as a Japan Shopping & Tax Refund Companion, rather than a standalone tax refund tracker. | PM Directive V1.0 §1; remains approved under GOV-001 | Positioning and journey scope; not a claim that shopping-intelligence features are already shipped. The live site and repository are still named Japan Tax-Free Tracker (brand: JTF-23, provisional). |
| DEC-011 | 2026-12-03 | Approved | Global product vision, with Japan as the initial destination market. Long-term: Global Shopping & Tax Refund Companion. Initial customers: Hong Kong and Taiwan. Initial supported destination: Japan. Future potential destinations: South Korea, Taiwan, Singapore, Thailand, European countries, Australia and other eligible markets. Business model remains Freemium. Expansion sequence remains provisional. Principle: Design for global, build for Japan. | PM Directive V1.1; remains approved under GOV-001 | Japan is the only destination in the initial release. Do not implement additional country modules or undertake a major architecture refactor without approval. Do not assume other countries follow Japan’s refund process. The **sequence** of future destinations remains subject to further validation and approval. |

---

## Operating principles DEC-004 through DEC-010 (approved under GOV-001)

### Mapping confirmation

The Product Manager listed seven operating constraints in Directive V1.0 §3 **without decision IDs**. Engineering numbered them **DEC-004 through DEC-010**, in the order they appear in that list, in the Decision Log dated 3 December 2026. **GOV-001** (3 December 2026, issued by the Product Manager; Founder-approved) approved those same seven principles in the same order. The IDs are **not renumbered**. The mapping below is confirmed against the existing repository text.

| # | Founder-approved principle (GOV-001) | Decision ID | Original proposed wording (Directive V1.0 §3) |
|---|---|---|---|
| 1 | Local-first architecture during the initial beta. | **DEC-004** | Retain the local-first architecture for the initial public beta. |
| 2 | Web App First. | **DEC-005** | Prioritise the installable web app over native applications. |
| 3 | Backward compatibility for existing records and backups. | **DEC-006** | Preserve existing records and backup compatibility. |
| 4 | No collection of passport, payment card or banking credentials. | **DEC-007** | Do not collect passport, payment card or banking credentials. |
| 5 | No refund intermediation or operator registration on behalf of users. | **DEC-008** | Do not act as a refund operator. |
| 6 | Beta validation before monetisation infrastructure. | **DEC-009** | Launch a public beta before implementing paid features. |
| 7 | Essential features remain free. | **DEC-010** | Keep essential refund information, data recovery and basic risk warnings accessible to free users. |

**Approval history (preserved):** each item was **Proposed** in PM Directive V1.0 §3 on 2026-12-03, recorded in this log on that date as pending Founder approval, then **Approved** under GOV-001 on 2026-12-03. Authoritative wording is the GOV-001 text. Where GOV-001 shortened or refined the Directive V1.0 wording, both forms are kept below. IDs and the original proposed-row context are unchanged.

GOV-001 also states that **premium feature allocation, pricing, future destination expansion sequence and backend architecture** remain subject to further validation and approval. Those items are not decisions.

### Approved entries

| ID | Proposed | Approved | Status | Authoritative decision (GOV-001) | Source | Notes |
|---|---|---|---|---|---|---|
| DEC-004 | 2026-12-03, Directive V1.0 §3 item 1 | 2026-12-03, GOV-001 principle 1 | Approved | Local-first architecture during the initial beta. | GOV-001; originally proposed as “Retain the local-first architecture for the initial public beta.” | Wording is equivalent. Consistent with the shipped app (no backend, no accounts, `localStorage` only). Phase 2–3 accounts, analytics, payments or cloud sync would be a different architecture and must not be treated as a small add-on. Backend architecture remains **not decided**. |
| DEC-005 | 2026-12-03, Directive V1.0 §3 item 2 | 2026-12-03, GOV-001 principle 2 | Approved | Web App First. | GOV-001; originally proposed as “Prioritise the installable web app over native applications.” | **Wording refinement:** GOV-001’s “Web App First” is treated as the same decision as the original sentence. Aligns with DISCOVERY-001 engineering advice (Apple Guideline 4.2 risk for a thin website wrapper; US$99/year developer account is incidental). Native distribution remains unapproved. |
| DEC-006 | 2026-12-03, Directive V1.0 §3 item 3 | 2026-12-03, GOV-001 principle 3 | Approved | Backward compatibility for existing records and backups. | GOV-001; originally proposed as “Preserve existing records and backup compatibility.” | Wording is equivalent. Current store is schema version 2 under `japan-tax-free-purchases-v1`. v1 JSON backups still import with safe defaults. Any schema change must remain import-compatible; do not rename the storage key. |
| DEC-007 | 2026-12-03, Directive V1.0 §3 item 4 | 2026-12-03, GOV-001 principle 4 | Approved | No collection of passport, payment card or banking credentials. | GOV-001; originally proposed as “Do not collect passport, payment card or banking credentials.” | Wording is equivalent. Already a non-negotiable tracker constraint in DISCOVERY-001. No such fields exist in the app or export. Sprint 1 and Batch A must not add them. |
| DEC-008 | 2026-12-03, Directive V1.0 §3 item 5 | 2026-12-03, GOV-001 principle 5 | Approved | No refund intermediation or operator registration on behalf of users. | GOV-001; originally proposed as “Do not act as a refund operator.” | **Wording refinement — approved text is authoritative.** See the DEC-008 scope note below. |
| DEC-009 | 2026-12-03, Directive V1.0 §3 item 6 | 2026-12-03, GOV-001 principle 6 | Approved | Beta validation before monetisation infrastructure. | GOV-001; originally proposed as “Launch a public beta before implementing paid features.” | **Wording refinement:** “monetisation infrastructure” is slightly broader than “paid features.” Authoritative reading: no payment, paywall or monetisation infrastructure before a public beta has been validated. Places that work in Phase 2, after Sprint 4. Pricing and premium allocation remain **not decided**. |
| DEC-010 | 2026-12-03, Directive V1.0 §3 item 7 | 2026-12-03, GOV-001 principle 7 | Approved | Essential features remain free. | GOV-001; originally proposed as “Keep essential refund information, data recovery and basic risk warnings accessible to free users.” | **Wording refinement:** GOV-001 states the principle; it does **not** freeze the exact feature list. The original Directive text remains useful guidance for what “essential” should cover. The proposed essential-free scope is below and awaits PM / Founder confirmation of the exact list. |

### DEC-008 scope note (flag for Product Manager)

Approved wording: **“No refund intermediation or operator registration on behalf of users.”**

Engineering interpretation, for PM confirmation if needed:

- This constraint applies to **this product** (the installable web app, and any later official product surface).
- The product must **not** register users on refund-operator platforms, log into those platforms, or intermediate refunds.
- Do **not** implement any in-app operator registration.
- Kevin’s **separate personal assistant bot**, which may help him register **after showing a draft submission and receiving an explicit yes**, is **outside this product**. Engineering will **not** silently extend DEC-008 to ban that assistant unless the Product Manager says so.
- The product/assistant split already recorded in [PRODUCT_VISION.md](./PRODUCT_VISION.md) §6 remains the recommended boundary.

### Proposed essential-free scope (under DEC-010; not itself approved as a frozen list)

Approval of DEC-010 establishes that essential features stay free. It does **not**, by itself, adopt a feature list or a paywall. Engineering **proposes** the following essential-free scope, consistent with the original Directive V1.0 §3 wording and with the Sprint 1 assessment recommendation. **Awaiting PM / Founder confirmation of the exact list.** No premium catalogue is invented here.

| Proposed essential-free capability | What that means in the current product |
|---|---|
| Operator comparison | The Operators tab: account / cash / fee / CVV comparison, 未確認 labelling, source links and the researched-on date. |
| Estimate caveats | 估計 / Estimate labelling, unknown-fee behaviour, and copy that estimates are not a guaranteed payout. |
| Deadline and customs warnings | 90-day customs deadline, sourced operator deadlines, and 離境清單 reminders (kiosk / Visit Japan Web, unregistered items, cash-network notes). |
| Data recovery | JSON export and import (v1/v2 compatible). On-device recovery work in JTF-10, once implemented, should also remain available to free users. |

Do not put numeric estimates, operator comparison, deadline warnings or export/import behind a future paywall without a further decision. Putting estimates behind a paywall would worsen liability and conflict with the “Reduce Uncertainty” pillar.

---

## Process note — ticket ID collision (for PM confirmation)

This is **not** a product decision ID. It is a bookkeeping recommendation.

The product backlog in [BACKLOG.md](./BACKLOG.md) uses the Product Manager’s identifiers **JTF-5 through JTF-28**.

In earlier engineering work, informal chat-era IDs already used two of those numbers:

| Historical ID (chat-era, closed or open as noted) | What it referred to | Relationship to the product backlog |
|---|---|---|
| Historical JTF-5 | Safe-area / Home Screen (Dynamic Island) padding, shipped at `?v=6` (commit `b0a918e`) | The same work as **product JTF-5 (Device verification)**. On 2026-12-03 the Founder verified the live fix on an iPhone 18 Pro in Home Screen standalone mode; no top-area obstruction or display issue was observed. **Product JTF-5 is Passed / Closed.** No further safe-area implementation is required. The scenario remains a JTF-11 regression case. |
| Historical JTF-6 | DISCOVERY-001 documentation handoff (completed; documentation only) | **Not** the same work as **product JTF-6 (Refund amount integrity)**. The handoff is closed. Product JTF-6 is new work. |

**Recommendation:** keep the PM’s product IDs unchanged in the backlog. Refer to the older items in prose as “historical JTF-5” and “historical JTF-6 (DISCOVERY-001)” when needed. Engineering will **not** adopt a new numbering scheme unless the PM approves one (for example a `HIST-` prefix for closed chat-era work).

No other informal engineering IDs are carried into this package.

---

## Provisional directions (not decisions)

| Item | Date | Status | Source | Notes |
|---|---|---|---|---|
| Roadmap Sprints 2–4, Phase 2 and Phase 3, and all tickets JTF-12–JTF-28 | 2026-12-03 | Provisional | PM Directive V1.0 §4 | Not scoped; not approved for implementation. |
| Destination expansion sequence (South Korea, Taiwan, Singapore, Thailand, Europe, Australia, others) | 2026-12-03 | Provisional | PM Directive V1.1; restated in GOV-001 | Japan only for the initial release. Sequence remains subject to further validation and approval. |
| Premium feature allocation and pricing | 2026-12-03 | Not decided | GOV-001 | Freemium (DEC-002) and “essential remains free” (DEC-010) are approved; the paid catalogue and prices are not. |
| Backend architecture | 2026-12-03 | Not decided | GOV-001 | Local-first for the initial beta (DEC-004) is approved. A later backend is a separate design. |
| Exact essential-free feature list | 2026-12-03 | Proposed | Under DEC-010; this log | See the proposed list above. |
| Native App Store / Play Store clients | — | Provisional / not decided | DISCOVERY-001 §7.3; superseded as *advice* now that DEC-005 is approved | Do not start a native wrapper to occupy an app store. |

GOV-001 and Founder Acceptance of JTF-5 do **not** authorise Sprint 1 application implementation or a production release. Batch A (JTF-10, JTF-11) remains planning only until a final implementation approval.
