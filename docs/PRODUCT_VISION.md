# Product Vision — Shopping & Tax Refund Companion

**Document:** PRODUCT_VISION.md  
**Version:** 1.1 (PM Directive V1.0 + Global Product Vision V1.1 addendum)  
**Date:** 3 December 2026 (Asia/Hong_Kong)  
**Role:** Technical Lead, recording Product Manager and Founder direction  
**Status:** Strategic baseline. This file is documentation only. No application functionality was changed.

**Cross-references:** [DISCOVERY-001 product baseline](./DISCOVERY-001-product-baseline.md) · [Traditional Chinese executive summary](./EXECUTIVE-SUMMARY.zh-Hant.md) · [Operators, regulations and sources](./operators-and-sources.md) · [Decision log](./DECISION_LOG.md) · [Roadmap](./ROADMAP.md) · [Backlog](./BACKLOG.md) · [Sprint 1 technical assessment](./SPRINT-1-TECHNICAL-ASSESSMENT.md)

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

---

## 3. Proposed operating constraints (pending Founder approval)

The Product Manager listed the following constraints in Directive V1.0 §3. They are **PROPOSED**, not Founder-approved. Engineering has numbered them **DEC-004 through DEC-010** in the order they appeared, as a **proposed ID mapping for PM confirmation**. Until the Founder approves the constraints (and, if accepted, these IDs), they are not part of the approved baseline.

1. **DEC-004 (proposed):** Retain the local-first architecture for the initial public beta.
2. **DEC-005 (proposed):** Prioritise the installable web app over native applications.
3. **DEC-006 (proposed):** Preserve existing records and backup compatibility.
4. **DEC-007 (proposed):** Do not collect passport, payment card or banking credentials.
5. **DEC-008 (proposed):** Do not act as a refund operator.
6. **DEC-009 (proposed):** Launch a public beta before implementing paid features.
7. **DEC-010 (proposed):** Keep essential refund information, data recovery and basic risk warnings accessible to free users.

Engineering supports these constraints as consistent with the DISCOVERY-001 baseline, subject to the challenges in the [Sprint 1 technical assessment](./SPRINT-1-TECHNICAL-ASSESSMENT.md) (in particular: later accounts, sync, analytics or payments would be a different architecture; “essential” must be defined before any paywall; App Store distribution was previously advice, not a decision, and aligns with DEC-005 if approved).

---

## 4. Scope of the initial release

**In scope for the initial release**

- Customer markets: Hong Kong and Taiwan (copy, localisation depth and recruitment are later sprint work; see JTF-16, JTF-26).
- Supported destination: **Japan only**, under the refund method (リファンド方式) in force from 1 November 2026.
- Delivery: the existing installable static web app, evolved under the Sprint 1–4 roadmap once approved.
- Business model: Freemium, with **no paid features in the public beta** if DEC-009 is approved.

**Out of scope until explicitly approved**

- Additional destination modules (South Korea, Taiwan-as-destination, Singapore, Thailand, Europe, Australia, or others).
- A major architecture refactor “for global” in advance of need.
- Acting as a refund operator, or collecting passport, card or bank credentials in this product.
- Native App Store / Play Store clients, unless a later decision supersedes proposed DEC-005.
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

These boundaries are **IMPLEMENTED** in the current tracker and remain the recommended product split, consistent with proposed DEC-007 and DEC-008:

| | This product (web app) | Japan tax-free assistant (separate bot) |
|---|---|---|
| Role | On-device log, estimates, operator comparison, departure reminders | Helps with receipts and, only after showing the draft and receiving approval, operator-site registration |
| Must not | Store passport, card or bank details; log in to operator platforms; claim a refund is paid unless an operator page shows it | Invent fees, timelines, or which operator a shop uses |

---

## 7. What this document is not

This is not a ticket list, a commitment to build provisional roadmap items, or a substitute for DISCOVERY-001. Implementation of Sprint 1 awaits PM review and Founder approval. Technical feasibility, contradictions and recommended seams for future country modules are in [SPRINT-1-TECHNICAL-ASSESSMENT.md](./SPRINT-1-TECHNICAL-ASSESSMENT.md).
