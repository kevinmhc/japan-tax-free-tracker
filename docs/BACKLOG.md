# Product Backlog

**Document:** BACKLOG.md  
**Date:** 3 December 2026 (Asia/Hong_Kong)  
**Status:** Product identifiers **JTF-5 through JTF-28** are taken from PM Directive V1.0. Items are **Proposed / Awaiting scoping** unless noted. Updated for GOV-001 and Founder Acceptance of JTF-5. Documentation only; implementation is not authorised.

**Cross-references:** [Product vision](./PRODUCT_VISION.md) · [Roadmap](./ROADMAP.md) · [Decision log](./DECISION_LOG.md) · [Sprint 1 technical assessment](./SPRINT-1-TECHNICAL-ASSESSMENT.md) · [Batch A implementation plan](./BATCH-A-IMPLEMENTATION-PLAN.md) · [DISCOVERY-001 baseline](./DISCOVERY-001-product-baseline.md)

**ID note:** Keep these product IDs as issued. Historical engineering use of “JTF-5” (safe-area fix) and “JTF-6” (DISCOVERY-001 handoff) is recorded in [DECISION_LOG.md](./DECISION_LOG.md). Do not confuse historical JTF-6 with product JTF-6.

Ticket status in this file:

| Status | Meaning |
|---|---|
| Passed / Closed | Accepted; no further implementation required for this ticket. |
| Planned — Batch A, awaiting implementation approval | Written implementation plan exists; coding and deploy are not authorised. |
| Proposed / awaiting scoping | On the PM roadmap; not scoped; not approved for implementation. |
| Provisional theme | Phase-level idea; not yet ticketed. |

---

## Sprint 1 — Trust & Reliability

Immediate priority. Assessment: [SPRINT-1-TECHNICAL-ASSESSMENT.md](./SPRINT-1-TECHNICAL-ASSESSMENT.md). Batch A plan: [BATCH-A-IMPLEMENTATION-PLAN.md](./BATCH-A-IMPLEMENTATION-PLAN.md). GOV-001 approved DEC-004–DEC-010 and JTF-5 is closed; **implementation must still not start** until a final Sprint 1 implementation approval.

| ID | Item | Status | Summary |
|---|---|---|---|
| JTF-5 | Device verification | **Passed / Closed** | **Device verification (2026-12-03, Asia/Hong_Kong):** the Founder successfully verified the existing safe-area fix (`?v=6`, commit `b0a918e`) on an **iPhone 18 Pro** in **Home Screen standalone** mode. No top-area obstruction or display issue was observed. No further safe-area implementation is required. Keep this device/mode scenario in JTF-11 regression testing. |
| JTF-6 | Refund amount integrity | Proposed / awaiting scoping | Harden correctness and labelling of tax and estimate figures; do not invent fees; do not treat this as the historical DISCOVERY-001 handoff. Scope before implementation. |
| JTF-7 | Transaction status consistency | Proposed / awaiting scoping | Resolve divergence between the `registered` flag and the `status` field, including checklist and deadline behaviour, with a backup-compatible migration rule. |
| JTF-8 | Estimate transparency | Proposed / awaiting scoping | Make 估計 / Estimate caveats clearer (what is and is not modelled) without presenting estimates as guarantees. |
| JTF-9 | Operator data governance | Proposed / awaiting scoping | Dated, sourced operator and fee data; refresh process; no invented or third-party-as-confirmed figures. |
| JTF-10 | Data loss protection | Planned — Batch A, awaiting implementation approval | Reduce silent on-device loss (corrupt storage, failed saves, incomplete export) while remaining local-first and backup-compatible (DEC-004, DEC-006, DEC-007). Plan only; see Batch A. |
| JTF-11 | Testing and release workflow | Planned — Batch A, awaiting implementation approval | Put tests and a release checklist on a repeatable footing; document the real deploy constraint honestly. Regression must include the JTF-5 iPhone 18 Pro Home Screen standalone safe-area scenario. Plan only; see Batch A. |

---

## Sprint 2 — Consumer Experience

**Provisional** until scoped and approved. Japan only.

| ID | Item | Status | Summary |
|---|---|---|---|
| JTF-12 | Mobile dashboard redesign | Proposed / awaiting scoping | Evolve the purchases home view for a consumer companion, not only a personal log. |
| JTF-13 | First-time user onboarding | Proposed / awaiting scoping | First-run guidance for Hong Kong and Taiwan travellers; no eligibility engine is in the current app. |
| JTF-14 | Quick add transaction | Proposed / awaiting scoping | Faster capture than the current full add/edit sheet. |
| JTF-15 | Trip management enhancement | Proposed / awaiting scoping | Move beyond a trip *label* and a single store-level departure airport; design should not preclude later multi-country trips. |
| JTF-16 | Hong Kong and Taiwan localisation | Proposed / awaiting scoping | Customer-market copy and conventions. Current Chinese is Cantonese-friendly Traditional Chinese; that is not automatically Taiwan-standard. |
| JTF-17 | Offline and PWA enhancement | Proposed / awaiting scoping | There is no service worker today (deliberate, after a stale-cache incident). Any SW design must not repeat that failure. |

---

## Sprint 3 — Shopping Intelligence

**Provisional** until scoped and approved.

| ID | Item | Status | Summary |
|---|---|---|---|
| JTF-18 | True Price Calculator | Proposed / awaiting scoping | Help compare true cost after estimated refunds; depends on honest estimates (JTF-6, JTF-8). |
| JTF-19 | Refund reconciliation | Proposed / awaiting scoping | Compare estimated and actual amounts received. The current app has no actual-net field; this is the intended home for that work, not an unscoped expansion of JTF-6. |
| JTF-20 | Smart risk detection | Proposed / awaiting scoping | Surface deadline, cash-network, registration or eligibility risks. Must not invent operator facts. |
| JTF-21 | Airport departure mode enhancement | Proposed / awaiting scoping | Deepen the existing 離境清單. Japan airports only for the initial release. |
| JTF-22 | Shopping budget and analytics | Proposed / awaiting scoping | On-device totals and budgets. Distinct from JTF-27 (telemetry). |

---

## Sprint 4 — Public Beta

**Provisional** until scoped and approved. DEC-009 is approved: this precedes monetisation infrastructure.

| ID | Item | Status | Summary |
|---|---|---|---|
| JTF-23 | Brand identity | Proposed / awaiting scoping | Name, voice and visual identity for the companion positioning (DEC-003, DEC-011). |
| JTF-24 | Landing page | Proposed / awaiting scoping | Public marketing/explainer surface, separate from the on-device tool. |
| JTF-25 | Privacy policy and terms | Proposed / awaiting scoping | Legal baseline, including estimate liability and data practices. Required before a commercial beta. |
| JTF-26 | Beta user recruitment | Proposed / awaiting scoping | Recruit in the initial customer markets (Hong Kong and Taiwan). |
| JTF-27 | Privacy-conscious analytics | Proposed / awaiting scoping | **Requires a design review:** implies network I/O and possibly a backend, in tension with local-first (**DEC-004** approved). Not a one-line script tag. Backend architecture remains not decided. |
| JTF-28 | Willingness-to-pay research | Proposed / awaiting scoping | Inform later Freemium packaging; not payment implementation. |

---

## Phase 2 — Monetisation

**Provisional themes** (not yet given JTF IDs):

| Theme | Status | Summary |
|---|---|---|
| AI receipt scanning | Provisional theme | On-device QR decoding already exists. Cloud AI would be a new privacy and architecture decision. |
| Premium features | Provisional theme | Subject to approved DEC-009 and DEC-010; essential capabilities must stay free. The exact essential-free list is still Proposed (Decision Log). Premium allocation and pricing are not decided. |
| Payment infrastructure | Provisional theme | Not supportable on the current static GitHub Pages architecture. |
| Commercial hosting | Provisional theme | Public GitHub Pages is not a commercial SLA (DISCOVERY-001 §9). |

## Phase 3 — Growth

**Provisional themes** (not yet given JTF IDs):

| Theme | Status | Summary |
|---|---|---|
| Store directory | Provisional theme | Shop-to-operator mapping is incomplete and must not be guessed. |
| Group travel features | Provisional theme | Sharing or multi-user records is not a small extension of `localStorage`. |
| Additional markets | Provisional theme | Customer and/or destination expansion; sequence unapproved; do not assume Japan’s process. |
| Potential cloud synchronisation | Provisional theme | Would end the current on-device-only privacy model; requires a new threat model. |
