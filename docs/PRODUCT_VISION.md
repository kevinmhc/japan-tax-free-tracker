# Product Vision — Shopping & Tax Refund Companion

**Document:** PRODUCT_VISION.md  
**Version:** 1.3 (GOV-001 operating principles approved; JTF-5 accepted; DEC-010 list approved; DEC-008 clarified)  
**Date:** 3 December 2026 (Asia/Hong_Kong)  
**Role:** Technical Lead, recording Product Manager and Founder direction  
**Status:** Strategic baseline, updated for GOV-001, Founder approval of the DEC-010 minimum free-feature list, and the Product Manager’s formal clarification of DEC-008. This file is documentation only. No application functionality was changed. Sprint 1 implementation is not authorised by this update.

**Cross-references:** [DISCOVERY-001 product baseline](./DISCOVERY-001-product-baseline.md) · [Traditional Chinese executive summary](./EXECUTIVE-SUMMARY.zh-Hant.md) · [Operators, regulations and sources](./operators-and-sources.md) · [Decision log](./DECISION_LOG.md) · [Roadmap](./ROADMAP.md) · [Backlog](./BACKLOG.md) · [Sprint 1 technical assessment](./SPRINT-1-TECHNICAL-ASSESSMENT.md) · [Batch A implementation plan](./BATCH-A-IMPLEMENTATION-PLAN.md)

How labels are used in this package:

| Label | Meaning |
|---|---|
| **APPROVED** | Founder-approved strategic decision. |
| **PROPOSED** | Issued by the Product Manager; pending final Founder approval. |
| **PROVISIONAL** | Roadmap or expansion item, not scoped and not approved for implementation. |
| **IMPLEMENTED** | Present in the current shipped app, as recorded in DISCOVERY-001. |
| **ASSUMPTION** | An interpretation or modelling choice, not a source-backed guarantee. |
| **UNVERIFIED** | Outstanding confirmation, stale or unstated source material, or unverified device behaviour. |

---

## 1. Vision

**Long-term vision (APPROVED, DEC-011):** become the preferred personal **Global Shopping & Tax Refund Companion**.

**Initial go-to-market expression (APPROVED, DEC-001, DEC-003, DEC-011):** become the preferred personal shopping and tax refund companion for **Hong Kong and Taiwanese travellers visiting Japan**.

Japan is the **initial destination market**, not a permanent geographical boundary. The initial customer markets are Hong Kong and Taiwan. The commercial model is **Freemium** (APPROVED, DEC-002). The sequence in which further destinations or customer markets are added remains **PROVISIONAL**.

### Product pillars

1. **Save Money** — help travellers understand estimated refunds, fees and true cost, without presenting those figures as a guaranteed payout.
2. **Save Time** — reduce friction before shopping, at the shop, at departure, and when tracking refunds afterwards.
3. **Reduce Uncertainty** — make eligibility reminders, deadlines, operator requirements and unknown items explicit, including 未確認 / unconfirmed facts.
4. **Protect Privacy** — keep personal shopping records under the traveller’s control; do not collect passport, payment-card or banking credentials in this product.

### Customer journey

The product should cover four stages:

| Stage | Intent | Current product (IMPLEMENTED, summarised) |
|---|---|---|
| Before shopping | Prepare for a Japan trip: operators, fees, constraints | Operators comparison tab; no onboarding, no eligibility checker, no store directory |
| During shopping | Capture purchases quickly and accurately | Manual add/edit; on-device QR scan; estimates; grouping |
| Departure | Complete customs and cash/refund steps before leaving | 離境清單 (departure date, airport, unregistered items, cash-network notes, kiosk reminder) |
| Post-trip refund tracking | Follow registration and payout status | Status field, deadlines, “tax refunded” total for `refund_received` records (this is tax, not net received) |

Later sprints may deepen these stages. They are **PROVISIONAL** until scoped. See [ROADMAP.md](./ROADMAP.md).

---

## 2. Approved strategic decisions

These form the approved strategic baseline. Full entries are in [DECISION_LOG.md](./DECISION_LOG.md).

| ID | Decision |
|---|---|
| **DEC-001** | Hong Kong and Taiwan are the initial **customer** markets. |
| **DEC-002** | Freemium is the commercial business model. |
| **DEC-003** | Position the product as a **Japan Shopping & Tax Refund Companion**, not a standalone tax-refund tracker. |
| **DEC-011** | **Global** product vision, with Japan as the initial **destination** market. Future potential destinations include South Korea, Taiwan, Singapore, Thailand, European countries, Australia and other eligible markets. Expansion sequence is provisional. Business model remains Freemium. |

Architecture principle from DEC-011: **Design for global, build for Japan.**

That principle does **not** authorise additional country modules, a major architecture refactor, or a change to application functionality in this documentation task. Japan remains the only destination in the initial release.

On 3 December 2026, **GOV-001** also approved the seven operating principles below. IDs DEC-004–DEC-010 match the existing Decision Log mapping (Directive V1.0 §3 order). Authoritative wording is GOV-001. Wording refinements versus the original proposed text are recorded in [DECISION_LOG.md](./DECISION_LOG.md).

| ID | Decision (authoritative GOV-001 wording) |
|---|---|
| **DEC-004** | Local-first architecture during the initial beta. |
| **DEC-005** | Web App First. |
| **DEC-006** | Backward compatibility for existing records and backups. |
| **DEC-007** | No collection of passport, payment card or banking credentials. |
| **DEC-008** | No refund intermediation or operator registration on behalf of users. |
| **DEC-009** | Beta validation before monetisation infrastructure. |
| **DEC-010** | Essential features remain free. |

Still **not decided** (GOV-001): premium feature allocation, pricing, future destination expansion sequence, and backend architecture.

---

## 3. Approved operating constraints and essential-free scope

The seven constraints in §2 (DEC-004–DEC-010) are **APPROVED**. They were proposed in Directive V1.0 §3 on 2026-12-03 and Founder-approved under GOV-001 on the same date.

Implications for this product:

- The initial public beta remains a **local-first** installable **web app**. Do not introduce a backend, accounts, or native store clients in Sprint 1.
- Existing records and JSON backups must stay importable. Do not rename `japan-tax-free-purchases-v1`.
- This product must not collect passport, payment-card or banking credentials, register users on operator platforms, or intermediate refunds.
- Monetisation infrastructure waits until after beta validation. Essential capabilities must stay available to free users, as set out in the Founder-approved DEC-010 list below.

**DEC-008 scope (Product Manager clarification, 2026-12-03):** the no-refund-intermediation restriction applies to the commercial product and its associated services. A separate personal assistant may assist the Founder with registration, subject to operator terms, appropriate permissions, explicit approval before submission, and secure handling of personal information. The personal assistant must not become an indirect commercial refund-intermediation service. DEC-008 is not weakened for the product: this product must still not offer in-app operator registration, log in to operator platforms, or intermediate refunds. See the Decision Log.

### Minimum free-feature guarantee (DEC-010; Founder-approved 2026-12-03)

The DEC-010 principle (“Essential features remain free”) was approved under GOV-001 on 2026-12-03. On the same date the Founder approved the exact minimum free-feature guarantee. These features must remain accessible without payment once implemented. This is a minimum guarantee, not a ceiling on free functionality. Moving any guaranteed feature behind a paywall requires explicit Founder approval. This approval does not accelerate future features into Sprint 1 (JTF-19 and other unstarted work stay where they are on the roadmap) and does not authorise application changes or production deployment.

1. Basic trip management.
2. Manual purchase record creation, editing and deletion.
3. Basic refund estimates.
4. Refund operator and refund method comparisons.
5. Estimate disclosures, sources and verification dates.
6. Essential deadline and customs warnings.
7. Basic refund status tracking.
8. Manual actual refund recording (JTF-19).
9. Data import and export.
10. Local data recovery (JTF-10).

---

## 4. Scope of the initial release

**In scope for the initial release**

- Customer markets: Hong Kong and Taiwan (copy, localisation depth and recruitment are later sprint work; see JTF-16, JTF-26).
- Supported destination: **Japan only**, under the refund method (リファンド方式) in force from 1 November 2026.
- Delivery: the existing installable static web app, evolved under the Sprint 1–4 roadmap once approved.
- Business model: Freemium, with **no monetisation infrastructure or paid features in the public beta** (DEC-009).

**Out of scope until explicitly approved**

- Additional destination modules (South Korea, Taiwan-as-destination, Singapore, Thailand, Europe, Australia, or others).
- A major architecture refactor “for global” in advance of need.
- Acting as a refund operator, or collecting passport, card or bank credentials in this product.
- Native App Store / Play Store clients, unless a later decision supersedes DEC-005 (Web App First).
- Cloud synchronisation, accounts, payment infrastructure, or AI receipt scanning (Phase 2–3, provisional).

---

## 5. Relationship to the product as built

DISCOVERY-001 records the **current** product: a private, single-user, static, local-first web page for logging Japan tourist tax-free purchases. Data lives in the browser’s `localStorage`. There is no backend, no account, no analytics, and no network I/O of purchase data. **[IMPLEMENTED]**

The vision in this file is a **positioning and strategy** change. It is not a description of features already shipped. In particular:

- The shipped name and repository remain “Japan Tax-Free Tracker”. Brand identity is a Sprint 4 item (JTF-23), **PROVISIONAL**.
- Multi-currency support is listed as a future universal capability. It is **not implemented**; amounts are integer yen.
- “Actual refund tracking” today is a status plus a sum of entered tax on `refund_received` rows, not a recorded net payout.
- Trip management is a string label on purchases plus one store-level departure date and airport, not a first-class multi-country trip.
- Language is Traditional Chinese (Cantonese-friendly, default) and English. Taiwan-specific localisation is JTF-16, not present now.

Estimates in the app are labelled 估計 / Estimate and are based on structured, sourced fee data researched on **1 December 2026, Asia/Tokyo**. They are **not** a guarantee of the amount paid. Sources that do not state a fact are marked 未確認. Engineering will not invent fees to serve the “Save Money” pillar.

---

## 6. Role boundaries

These boundaries are **IMPLEMENTED** in the current tracker and remain the recommended product split, consistent with approved DEC-007 and with the Product Manager’s 2026-12-03 clarification of DEC-008:

| | This product (web app) | Japan tax-free assistant (separate bot) |
|---|---|---|
| Role | On-device log, estimates, operator comparison, departure reminders | Helps with receipts and, only after showing the draft and receiving approval, operator-site registration |
| Must not | Store passport, card or bank details; log in to operator platforms; claim a refund is paid unless an operator page shows it | Invent fees, timelines, or which operator a shop uses |

---

## 7. What this document is not

This is not a ticket list, a commitment to build provisional roadmap items, or a substitute for DISCOVERY-001. GOV-001, Founder Acceptance of JTF-5, and Founder approval of the DEC-010 list do **not** authorise application implementation or a production release. On 2026-12-03 the Product Manager accepted the objectives and proposed scope of Batch A (JTF-10, JTF-11) in principle. The existing plan in [BATCH-A-IMPLEMENTATION-PLAN.md](./BATCH-A-IMPLEMENTATION-PLAN.md) remains under final Product Manager review and still awaits Founder implementation approval. Technical feasibility, contradictions and recommended seams for future country modules remain in [SPRINT-1-TECHNICAL-ASSESSMENT.md](./SPRINT-1-TECHNICAL-ASSESSMENT.md).
