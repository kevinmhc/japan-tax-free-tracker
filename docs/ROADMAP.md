# Product Roadmap

**Document:** ROADMAP.md  
**Version:** 1.1 (PM Directive V1.0 + Global Product Vision V1.1 addendum)  
**Date:** 3 December 2026 (Asia/Hong_Kong)  
**Status:** **PROVISIONAL** unless a sprint or item is later scoped and approved. Documentation only; no application release.

**Cross-references:** [Product vision](./PRODUCT_VISION.md) · [Decision log](./DECISION_LOG.md) · [Backlog](./BACKLOG.md) · [Sprint 1 technical assessment](./SPRINT-1-TECHNICAL-ASSESSMENT.md) · [DISCOVERY-001 baseline](./DISCOVERY-001-product-baseline.md)

---

## How to read this roadmap

- **Immediate priority:** Sprint 1 — Trust & Reliability.
- **Initial release destination:** Japan only. The long-term vision is global (DEC-011); the expansion sequence for further destinations is **PROVISIONAL**.
- **Initial customer markets:** Hong Kong and Taiwan (DEC-001). Localisation work for those markets is Sprint 2 (JTF-16), not Sprint 1.
- All future sprint items remain **PROVISIONAL** until scoped and approved. Ticket identifiers JTF-5 through JTF-28 are the Product Manager’s IDs; see the decision log for a historical ID collision on JTF-5 and JTF-6.
- Do not implement additional country modules, paid features, or a major architecture refactor under this roadmap without a further approval.
- Engineering must not start Sprint 1 implementation until PM review and Founder approval.

---

## Sprint 1 — Trust & Reliability

**Intent:** make the current Japan web app trustworthy enough to build on: device fit, calculation integrity, consistent status, honest estimates, operator-data discipline, protection against on-device data loss, and a repeatable test/release process.

| ID | Item | Engineering note |
|---|---|---|
| JTF-5 | Device verification | Safe-area / Home Screen fix is already live at `?v=6`. This ticket is confirmation on the Founder’s iPhone 18 Pro, plus CSS follow-up only if still clipped. |
| JTF-6 | Refund amount integrity | New product work (not the historical DISCOVERY-001 handoff). Scope must be agreed before implementation; see the assessment. |
| JTF-7 | Transaction status consistency | Addresses the overlapping `registered` flag and `status` field. |
| JTF-8 | Estimate transparency | Tighten honesty of 估計 / Estimate; do not present estimates as guarantees. |
| JTF-9 | Operator data governance | Process and product rules for sourced, dated, non-invented operator data. |
| JTF-10 | Data loss protection | On-device; must remain compatible with existing JSON backups if DEC-006 is approved. |
| JTF-11 | Testing and release workflow | Must describe the real deploy constraint (no CI today; GitHub connector cannot push). |

Full feasibility, complexity, dependencies, migration risks, implementation approach and acceptance tests: [SPRINT-1-TECHNICAL-ASSESSMENT.md](./SPRINT-1-TECHNICAL-ASSESSMENT.md).

---

## Sprint 2 — Consumer Experience

**PROVISIONAL.** Japan remains the only destination.

| ID | Item |
|---|---|
| JTF-12 | Mobile dashboard redesign |
| JTF-13 | First-time user onboarding |
| JTF-14 | Quick add transaction |
| JTF-15 | Trip management enhancement |
| JTF-16 | Hong Kong and Taiwan localisation |
| JTF-17 | Offline and PWA enhancement |

**Sequencing notes (engineering, not approvals):** JTF-15 is the natural place to avoid locking trips to a single store-level departure airport, which would later restrict multi-country trips. JTF-17 would introduce a service worker; DISCOVERY-001 records that none exists today, deliberately, after a stale-cache incident. JTF-16 should not assume the current Cantonese-friendly Traditional Chinese is sufficient for Taiwan. None of this is Sprint 1 work.

---

## Sprint 3 — Shopping Intelligence

**PROVISIONAL.**

| ID | Item |
|---|---|
| JTF-18 | True Price Calculator |
| JTF-19 | Refund reconciliation |
| JTF-20 | Smart risk detection |
| JTF-21 | Airport departure mode enhancement |
| JTF-22 | Shopping budget and analytics |

**Sequencing notes:** JTF-18 and JTF-19 should build on Sprint 1 integrity and transparency (JTF-6, JTF-8), not replace them. Actual-versus-estimated payout tracking belongs here (JTF-19), not as an unscoped expansion of JTF-6. JTF-21 remains Japan-airport specific for the initial release.

---

## Sprint 4 — Public Beta

**PROVISIONAL.** If proposed DEC-009 is approved, this beta ships before paid features.

| ID | Item |
|---|---|
| JTF-23 | Brand identity |
| JTF-24 | Landing page |
| JTF-25 | Privacy policy and terms |
| JTF-26 | Beta user recruitment |
| JTF-27 | Privacy-conscious analytics |
| JTF-28 | Willingness-to-pay research |

**Sequencing notes:** JTF-25 is the appropriate home for a commercial terms of use and estimate liability language; JTF-8 can tighten in-app copy earlier, but is not a legal policy. JTF-27 implies network I/O and possibly a backend, which would need a design that does not silently abandon local-first (proposed DEC-004). Treat JTF-27 as requiring a technical design review before any implementation, not as a small script tag. JTF-26 should target Hong Kong and Taiwan travellers. Public GitHub Pages is not a commercial SLA; commercial hosting is Phase 2.

---

## Phase 2 — Monetisation

**PROVISIONAL.** Named themes, not yet ticketed:

- AI receipt scanning
- Premium features
- Payment infrastructure
- Commercial hosting

These are incompatible with a naïve extension of the current static, no-backend app. Accounts, payments, and any cloud AI path require a new architecture and privacy review. If DEC-009 and DEC-010 are approved, paid features follow a public beta, and essential refund information, data recovery and basic risk warnings stay available to free users. “Essential” must be defined before a paywall is designed.

## Phase 3 — Growth

**PROVISIONAL.** Named themes, not yet ticketed:

- Store directory
- Group travel features
- Additional markets (customer and/or destination; sequence unapproved)
- Potential cloud synchronisation

Cloud synchronisation would end the current “data never leaves the device” model and is a different product from a privacy and threat-model standpoint (DISCOVERY-001 §9). Additional destinations must not assume Japan’s refund process (DEC-011).

---

## What this roadmap does not authorise

- Starting Sprint 1 implementation before Founder approval.
- Implementing country modules, a global framework refactor, native wrappers, or paid features “ahead of the roadmap”.
- Inventing operator fees or treating estimates as payouts in order to occupy the “Save Money” pillar.
