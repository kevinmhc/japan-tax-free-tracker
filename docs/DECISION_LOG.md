# Decision Log

**Document:** DECISION_LOG.md  
**Date:** 3 December 2026 (Asia/Hong_Kong)  
**Status:** Living log. Entries below reflect PM Directive V1.0 and the V1.1 addendum. Documentation only.

**Cross-references:** [Product vision](./PRODUCT_VISION.md) · [Roadmap](./ROADMAP.md) · [Backlog](./BACKLOG.md) · [Sprint 1 technical assessment](./SPRINT-1-TECHNICAL-ASSESSMENT.md) · [DISCOVERY-001 baseline](./DISCOVERY-001-product-baseline.md)

Statuses used here: **Approved** (Founder-approved) · **Proposed** (pending Founder approval) · **Provisional** (direction only; not a build commitment).

---

## Approved decisions

| ID | Date | Status | Decision | Source | Notes |
|---|---|---|---|---|---|
| DEC-001 | 2026-12-03 | Approved | Hong Kong and Taiwan are the initial target **customer** markets. | PM Directive V1.0 §1 | Does not, by itself, authorise Taiwan as a *destination* module. Language in the shipped app is Cantonese-friendly Traditional Chinese and English; Taiwan localisation is JTF-16 (provisional). |
| DEC-002 | 2026-12-03 | Approved | Freemium is the commercial business model. | PM Directive V1.0 §1 | No payment infrastructure exists. Paid features are Phase 2 (provisional). A public beta before paid features is proposed separately (DEC-009). |
| DEC-003 | 2026-12-03 | Approved | Position the product as a Japan Shopping & Tax Refund Companion, rather than a standalone tax refund tracker. | PM Directive V1.0 §1 | Positioning and journey scope; not a claim that shopping-intelligence features are already shipped. The live site and repository are still named Japan Tax-Free Tracker (brand: JTF-23, provisional). |
| DEC-011 | 2026-12-03 | Approved | Global product vision, with Japan as the initial destination market. Long-term: Global Shopping & Tax Refund Companion. Initial customers: Hong Kong and Taiwan. Initial supported destination: Japan. Future potential destinations: South Korea, Taiwan, Singapore, Thailand, European countries, Australia and other eligible markets. Business model remains Freemium. Expansion sequence remains provisional. Principle: Design for global, build for Japan. | PM Directive V1.1 | Japan is the only destination in the initial release. Do not implement additional country modules or undertake a major architecture refactor without approval. Do not assume other countries follow Japan’s refund process. Architecture seams are assessed in the Sprint 1 technical assessment, not as a separate audit. |

---

## Proposed decisions (pending Founder approval)

The Product Manager listed seven operating constraints in Directive V1.0 §3 **without decision IDs**. Engineering numbers them **DEC-004 through DEC-010**, in the order they appear in that list, as a **proposed mapping for PM confirmation**. These IDs are not approved unless the PM and Founder accept the mapping and the Founder approves the constraints.

| ID | Date | Status | Decision | Source | Notes |
|---|---|---|---|---|---|
| DEC-004 | 2026-12-03 | Proposed | Retain the local-first architecture for the initial public beta. | PM Directive V1.0 §3, item 1 | Consistent with the shipped app (no backend, no accounts, `localStorage` only). Phase 2–3 accounts, analytics, payments or cloud sync would be a different architecture and must not be treated as a small add-on. |
| DEC-005 | 2026-12-03 | Proposed | Prioritise the installable web app over native applications. | PM Directive V1.0 §3, item 2 | Aligns with DISCOVERY-001 engineering advice (Apple Guideline 4.2 risk for a thin website wrapper; US$99/year developer account is incidental). Native distribution was previously advice, not a decision. |
| DEC-006 | 2026-12-03 | Proposed | Preserve existing records and backup compatibility. | PM Directive V1.0 §3, item 3 | Current store is schema version 2 under `japan-tax-free-purchases-v1`. v1 JSON backups still import with safe defaults. Any schema change must remain import-compatible; do not rename the storage key. |
| DEC-007 | 2026-12-03 | Proposed | Do not collect passport, payment card or banking credentials. | PM Directive V1.0 §3, item 4 | Already a non-negotiable tracker constraint in DISCOVERY-001. No such fields exist in the app or export. |
| DEC-008 | 2026-12-03 | Proposed | Do not act as a refund operator. | PM Directive V1.0 §3, item 5 | The tracker must not register shoppers on operator platforms. Registration stays with the user or the assistant bot, after an explicit approval of the draft submission. |
| DEC-009 | 2026-12-03 | Proposed | Launch a public beta before implementing paid features. | PM Directive V1.0 §3, item 6 | Places payment infrastructure in Phase 2, after Sprint 4. |
| DEC-010 | 2026-12-03 | Proposed | Keep essential refund information, data recovery and basic risk warnings accessible to free users. | PM Directive V1.0 §3, item 7 | “Essential” is not yet defined. Engineering recommends it include operator comparison, estimate caveats, deadline/customs warnings, and export/import. That definition should be agreed before any paywall design. |

---

## Process note — ticket ID collision (for PM confirmation)

This is **not** a product decision ID. It is a bookkeeping recommendation.

The product backlog in [BACKLOG.md](./BACKLOG.md) uses the Product Manager’s identifiers **JTF-5 through JTF-28**.

In earlier engineering work, informal chat-era IDs already used two of those numbers:

| Historical ID (chat-era, closed or open as noted) | What it referred to | Relationship to the product backlog |
|---|---|---|
| Historical JTF-5 | Safe-area / Home Screen (Dynamic Island) padding, shipped at `?v=6` (commit `b0a918e`), simulator-tested; Founder confirmation on iPhone 18 Pro still **UNVERIFIED** | Substantially the same work as **product JTF-5 (Device verification)**. Treat JTF-5 as confirmation and possible CSS follow-up, not a from-scratch feature. |
| Historical JTF-6 | DISCOVERY-001 documentation handoff (completed; documentation only) | **Not** the same work as **product JTF-6 (Refund amount integrity)**. The handoff is closed. Product JTF-6 is new work. |

**Recommendation:** keep the PM’s product IDs unchanged in the backlog. Refer to the older items in prose as “historical JTF-5” and “historical JTF-6 (DISCOVERY-001)” when needed. Engineering will **not** adopt a new numbering scheme unless the PM approves one (for example a `HIST-` prefix for closed chat-era work).

No other informal engineering IDs are carried into this package.

---

## Provisional directions (not decisions)

| Item | Date | Status | Source | Notes |
|---|---|---|---|---|
| Roadmap Sprints 2–4, Phase 2 and Phase 3, and all tickets JTF-12–JTF-28 | 2026-12-03 | Provisional | PM Directive V1.0 §4 | Not scoped; not approved for implementation. |
| Destination expansion sequence (South Korea, Taiwan, Singapore, Thailand, Europe, Australia, others) | 2026-12-03 | Provisional | PM Directive V1.1 | Japan only for the initial release. |
| Native App Store / Play Store clients | — | Provisional / not decided | DISCOVERY-001 §7.3; superseded as *advice* if DEC-005 is approved | Do not start a native wrapper to occupy an app store. |
