# Product Roadmap

**Document:** ROADMAP.md  
**Version:** 1.3 (GOV-001; JTF-5 Passed / Closed; DEC-010 list approved; DEC-008 clarified)  
**Date:** 3 December 2026 (Asia/Hong_Kong)  
**Status:** **PROVISIONAL** unless a sprint or item is later scoped and approved. Operating principles DEC-004–DEC-010 are **Approved** (GOV-001). The DEC-010 minimum free-feature list is Founder-approved (2026-12-03). Documentation only; this update does not authorise application implementation or a production release.

**Cross-references:** [Product vision](./PRODUCT_VISION.md) · [Decision log](./DECISION_LOG.md) · [Backlog](./BACKLOG.md) · [Sprint 1 technical assessment](./SPRINT-1-TECHNICAL-ASSESSMENT.md) · [Batch A implementation plan](./BATCH-A-IMPLEMENTATION-PLAN.md) · [DISCOVERY-001 baseline](./DISCOVERY-001-product-baseline.md)

---

## How to read this roadmap

- **Immediate priority:** Sprint 1 — Trust & Reliability.
- **Initial release destination:** Japan only. The long-term vision is global (DEC-011); the expansion sequence for further destinations is **PROVISIONAL**.
- **Initial customer markets:** Hong Kong and Taiwan (DEC-001). Localisation work for those markets is Sprint 2 (JTF-16), not Sprint 1.
- All future sprint items remain **PROVISIONAL** until scoped and approved. Ticket identifiers JTF-5 through JTF-28 are the Product Manager’s IDs; see the decision log for a historical ID collision on JTF-5 and JTF-6.
- Do not implement additional country modules, paid features, or a major architecture refactor under this roadmap without a further approval.
- Operating principles DEC-004–DEC-010 are approved (GOV-001). The DEC-010 minimum free-feature list is Founder-approved (2026-12-03); this does not pull JTF-19 or other unstarted work into Sprint 1. On 2026-12-04 the Founder authorised Batch B (JTF-6, JTF-7, JTF-8) on a branch. Production stays v7 until a separate release approval. Target cache-bust is `?v=8`.
- **Batch A (JTF-10, JTF-11) status (2026-12-03):** the Product Manager accepted the objectives and proposed scope in principle, with these requirements: no silent data loss or destructive recovery; preserve existing records and legacy backup compatibility; failed imports must not overwrite existing records; recovery must remain local-first; establish repeatable regression tests; include the verified iPhone standalone safe-area scenario; use synthetic test data; rollback must preserve user data compatibility, not merely application code; no unnecessary architectural refactoring. The existing Batch A plan remains under final Product Manager review and still awaits Founder implementation approval. No application changes or production deployment are authorised.

---

## Sprint 1 — Trust & Reliability

**Intent:** make the current Japan web app trustworthy enough to build on: device fit, calculation integrity, consistent status, honest estimates, operator-data discipline, protection against on-device data loss, and a repeatable test/release process.

| ID | Item | Engineering note |
|---|---|---|
| JTF-5 | Device verification | **Passed / Closed** (2026-12-03). The Founder verified the live `?v=6` safe-area fix on an iPhone 18 Pro in Home Screen standalone mode; no top-area obstruction or display issue was observed. No further safe-area implementation is required. Retain this scenario in JTF-11 regression testing. |
| JTF-6 | Refund amount integrity | On the Batch B branch, not released. PM hold corrections 2026-12-11: gross tax, estimated net, and confirmed actual stay separate. `actualRefundYen` is not stored. Recording stays in JTF-19. |
| JTF-7 | Transaction status consistency | Implemented on the Batch B branch (2026-12-04), not released. `status` drives checklist and deadlines. Stored disagreements are not rewritten on upgrade. |
| JTF-8 | Estimate transparency | On the Batch B branch, not released. PM hold corrections 2026-12-11: partial figures are before unconfirmed additional fees. Excluded transactions are separate from omitted components. Estimates are not guarantees. |
| JTF-9 | Operator data governance | Process and product rules for sourced, dated, non-invented operator data. |
| JTF-10 | Data loss protection | On-device; must remain compatible with existing JSON backups (**DEC-006** approved). On 2026-12-03 the Product Manager accepted the objectives and proposed scope in principle. Batch A plan written; still awaiting final Product Manager review and Founder implementation approval. Once implemented, local data recovery is part of the DEC-010 minimum free-feature guarantee. |
| JTF-11 | Testing and release workflow | Must describe the real deploy constraint (no CI today; GitHub connector cannot push). Include the JTF-5 iPhone 18 Pro Home Screen safe-area scenario in regression testing. On 2026-12-03 the Product Manager accepted the objectives and proposed scope in principle. Batch A plan written; still awaiting final Product Manager review and Founder implementation approval. |

Full feasibility, complexity, dependencies, migration risks, implementation approach and acceptance tests: [SPRINT-1-TECHNICAL-ASSESSMENT.md](./SPRINT-1-TECHNICAL-ASSESSMENT.md). Batch A (JTF-10, JTF-11) detailed plan: [BATCH-A-IMPLEMENTATION-PLAN.md](./BATCH-A-IMPLEMENTATION-PLAN.md).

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

**PROVISIONAL.** DEC-009 is approved: this public beta ships before monetisation infrastructure.

| ID | Item |
|---|---|
| JTF-23 | Brand identity |
| JTF-24 | Landing page |
| JTF-25 | Privacy policy and terms |
| JTF-26 | Beta user recruitment |
| JTF-27 | Privacy-conscious analytics |
| JTF-28 | Willingness-to-pay research |

**Sequencing notes:** JTF-25 is the appropriate home for a commercial terms of use and estimate liability language; JTF-8 can tighten in-app copy earlier, but is not a legal policy. JTF-27 implies network I/O and possibly a backend, which would need a design that does not silently abandon local-first (**DEC-004** approved). Treat JTF-27 as requiring a technical design review before any implementation, not as a small script tag. JTF-26 should target Hong Kong and Taiwan travellers. Public GitHub Pages is not a commercial SLA; commercial hosting is Phase 2. On 2026-12-04 the Founder approved Cloudflare Pages Free as the HTTPS staging origin only (**INFRA-001**). That does not move production off GitHub Pages and it is not the Phase 2 commercial host.

---

## Phase 2 — Monetisation

**PROVISIONAL.** Named themes, not yet ticketed:

- AI receipt scanning
- Premium features
- Payment infrastructure
- Commercial hosting

These are incompatible with a naïve extension of the current static, no-backend app. Accounts, payments, and any cloud AI path require a new architecture and privacy review. DEC-009 and DEC-010 are approved: paid features follow a public beta, and essential features stay available to free users. The **minimum free-feature guarantee** is Founder-approved (2026-12-03; see the Decision Log). Moving any guaranteed feature behind a paywall requires explicit Founder approval. Premium allocation and pricing remain not decided.

## Phase 3 — Growth

**PROVISIONAL.** Named themes, not yet ticketed:

- Store directory
- Group travel features
- Additional markets (customer and/or destination; sequence unapproved)
- Potential cloud synchronisation

Cloud synchronisation would end the current “data never leaves the device” model and is a different product from a privacy and threat-model standpoint (DISCOVERY-001 §9). Additional destinations must not assume Japan’s refund process (DEC-011).

---

## What this roadmap does not authorise

- Deploying a production change on the strength of GOV-001, JTF-5 acceptance, the DEC-010 list approval, the DEC-008 clarification, PROCESS-001, or the Batch B implementation authorisation. Batch B (JTF-6, JTF-7, JTF-8) is authorised on a branch as of 2026-12-04. Production stays v7 until a separate Founder release approval. JTF-9, JTF-19, and later tickets are not started.
- Implementing country modules, a global framework refactor, native wrappers, monetisation infrastructure, or paid features “ahead of the roadmap”.
- Inventing operator fees or treating estimates as payouts in order to occupy the “Save Money” pillar.
- Collecting passport, card or bank credentials, or adding in-app operator registration (DEC-007, DEC-008).
