# Decision Log

**Document:** DECISION_LOG.md  
**Date:** 3 December 2026 (Asia/Hong_Kong)  
**Status:** Living log. Updated on 3 December 2026 for **GOV-001**, **Founder Acceptance of JTF-5**, the **DEC-010** minimum free-feature list, and the **DEC-008** clarification. Updated on 4 December 2026 for **INFRA-001** (live staging URLs), **PROCESS-001**, **RELEASE-001**, and Founder authorisation of Batch B implementation (JTF-6, JTF-7, JTF-8). Production stays v7 until a separate release approval.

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
| DEC-008 | 2026-12-03, Directive V1.0 §3 item 5 | 2026-12-03, GOV-001 principle 5 | Approved | No refund intermediation or operator registration on behalf of users. | GOV-001; originally proposed as “Do not act as a refund operator.” | **Wording refinement — approved text is authoritative.** The Product Manager formally clarified the scope on 2026-12-03 (see below). The restriction applies to the commercial product and its associated services. A separate personal assistant may help the Founder with registration under stated conditions, and must not become an indirect commercial refund-intermediation service. The product itself must still not offer in-app operator registration, login to operator platforms, or refund intermediation. |
| DEC-009 | 2026-12-03, Directive V1.0 §3 item 6 | 2026-12-03, GOV-001 principle 6 | Approved | Beta validation before monetisation infrastructure. | GOV-001; originally proposed as “Launch a public beta before implementing paid features.” | **Wording refinement:** “monetisation infrastructure” is slightly broader than “paid features.” Authoritative reading: no payment, paywall or monetisation infrastructure before a public beta has been validated. Places that work in Phase 2, after Sprint 4. Pricing and premium allocation remain **not decided**. |
| DEC-010 | 2026-12-03, Directive V1.0 §3 item 7 | 2026-12-03, GOV-001 principle 7 | Approved | Essential features remain free. | GOV-001; originally proposed as “Keep essential refund information, data recovery and basic risk warnings accessible to free users.” | **Wording refinement:** GOV-001 approved the principle and did not itself freeze a feature list. On 2026-12-03 the Founder further approved the exact minimum free-feature guarantee below, under the same decision ID. The original Directive text remains useful guidance. This list approval does not accelerate unstarted work into Sprint 1 and does not authorise application changes. |

### DEC-008 scope (Product Manager clarification, 2026-12-03)

Approved wording: **“No refund intermediation or operator registration on behalf of users.”**

This is no longer an open Product Manager flag. On 2026-12-03 the Product Manager formally clarified the scope as follows:

- The no-refund-intermediation restriction applies to the **commercial product and its associated services**.
- A **separate personal assistant** may assist the Founder with registration, subject to operator terms, appropriate permissions, explicit approval before submission, and secure handling of personal information.
- The personal assistant must **not** become an indirect commercial refund-intermediation service.

DEC-008 is **not** weakened for the product. The product must still not offer in-app operator registration, log in to operator platforms, or intermediate refunds. Do **not** implement any in-app operator registration. The product/assistant split recorded in [PRODUCT_VISION.md](./PRODUCT_VISION.md) §6 remains the recommended boundary.

### Minimum free-feature guarantee (DEC-010; Founder-approved 2026-12-03)

**Approval history (preserved):** DEC-010 was proposed in Directive V1.0 §3, approved as a principle under GOV-001 on 2026-12-03, and remains **Approved** under that ID. On the same date, the Founder further approved the exact minimum free-feature guarantee below. This is not a new decision ID.

These features must remain accessible without payment once implemented. This is a **minimum guarantee**, not a ceiling on free functionality. Moving any guaranteed feature behind a paywall requires explicit Founder approval.

This list approval does **not** accelerate future features into Sprint 1 (JTF-19 and other unstarted work stay where they are on the roadmap) and does **not** authorise application changes or production deployment.

Authoritative list:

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
| Native App Store / Play Store clients | — | Provisional / not decided | DISCOVERY-001 §7.3; superseded as *advice* now that DEC-005 is approved | Do not start a native wrapper to occupy an app store. |

The exact essential-free feature list is no longer a proposed item: it is Founder-approved under **DEC-010** (2026-12-03). See the minimum free-feature guarantee above. Premium allocation and pricing remain not decided.

GOV-001, Founder Acceptance of JTF-5, Founder approval of the DEC-010 minimum free-feature list, and the Product Manager’s DEC-008 clarification do **not** authorise Sprint 1 application implementation or a production release.

**Batch A (JTF-10, JTF-11) status (2026-12-03):** the Product Manager accepted the objectives and proposed scope in principle, with these requirements: no silent data loss or destructive recovery; preserve existing records and legacy backup compatibility; failed imports must not overwrite existing records; recovery must remain local-first; establish repeatable regression tests; include the verified iPhone standalone safe-area scenario; use synthetic test data; rollback must preserve user data compatibility, not merely application code; no unnecessary architectural refactoring. The existing Batch A plan remains under final Product Manager review and still awaits Founder implementation approval. No application changes or production deployment are authorised.

---

## Founder implementation approval for Batch A (2026-12-03)

After the documentation update above, the Founder approved implementation of Sprint 1 Batch A (**JTF-10** and **JTF-11** only), including the four mandatory amendments and five open-point decisions in the PM Final Review dated 2026-12-03. That approval covers development on a branch other than `main`. It does **not** approve a merge to `main`, a production deploy, or a change to the live GitHub Pages site, which stays at cache-bust `?v=6` until a separate Founder release approval.

---

## INFRA-001 — HTTPS staging (Founder-approved 2026-12-04)

**Status:** Approved for staging only. This is not a production release and it does not change GitHub Pages.

The Founder approved **Cloudflare Pages Free** as the standard HTTPS staging environment.

| Point | Decision |
|---|---|
| Date | 2026-12-04 |
| Cost | Zero. Free plan only. No paid Cloudflare services. |
| Production | GitHub Pages from `main` at https://kevinmhc.github.io/japan-tax-free-tracker/. At this INFRA-001 decision the live cache-bust was `?v=6`. RELEASE-001 later approved the paired `?v=7` tree, still without `staging/`. |
| Staging origin | A separate `*.pages.dev` host. Its `localStorage` is not the production site’s storage. |
| Data | Synthetic data only on staging. |
| Out of scope | Pages Functions, a backend, accounts, sync, a service worker, and any change to GitHub Pages settings. |

Staging-only UAT controls are added by `node staging/build.mjs` into `staging/dist`. The repository root `index.html` does not reference them. A merge that publishes `staging/` or that build output on GitHub Pages would put those controls on the production origin, so that path is excluded from production merges. The script writes purchase keys only when the hostname ends with `.pages.dev` and is not `kevinmhc.github.io`.

Staging is live as of 2026-12-04 (Asia/Hong_Kong). Cloudflare Pages Free project `japan-tax-free-tracker-staging` (project id `13f45b1e-a5d5-43cb-be72-2a1563f693cd`). Source is **none**: Git is not connected. Creating the project with a Git source failed (HTTP 401, code 8000011, an internal issue with this account’s Cloudflare Pages Git installation). The project was created without a Git source, so automatic development-branch previews are not connected. That is not a UAT blocker.

The current staging site is a **Direct Upload** of `staging/dist` built from commit `ab5c31855071a628d9b54db4db5b330e3000302d`. Deployment id `47a1e3c4-cca7-42fa-84a9-c22bd4375c97`. That deployment’s environment is “production” **of the Pages project only**; it is not GitHub Pages production. `uses_functions` is false. No environment variables and no paid add-ons.

- Stable URL: https://japan-tax-free-tracker-staging.pages.dev/
- Immutable URL: https://47a1e3c4.japan-tax-free-tracker-staging.pages.dev/
- Camera fixture: https://japan-tax-free-tracker-staging.pages.dev/jtr-qr.png

Build settings stored on the project for a later Git connection: framework none; build command `node staging/build.mjs`; output `staging/dist`; root `/`; Functions off. Do not auto-deploy `main` with that build command until Git is connected carefully, because `main` does not currently contain `staging/build.mjs`.

https://kevinmhc.github.io/japan-tax-free-tracker/ does not load `staging-uat.js`. This log does not contain passwords or API tokens. Backend architecture (DEC-004 / the “not decided” row above) is unchanged: staging is still a static site. The later RELEASE-001 approval publishes `?v=7` on that GitHub Pages origin without the `staging/` directory.

---

## PROCESS-001 — Ultra Lean Workflow (Founder-approved 2026-12-04)

**Status:** Approved. This decision does **not** authorise Batch B and does **not** change existing release conditions. Founder production release approval remains mandatory.

Rules:

- Execute approved batch requirements autonomously.
- Skip a separate implementation plan unless a material technical or data risk requires one.
- Make routine technical decisions without Product Manager approval.
- Escalate only material risks, scope changes, costs, or conflicts with approved product principles.
- GitHub is the single source of truth. Reference existing documents rather than reproducing them.
- Keep delivery reports concise: changes, commit references, test results, known issues, and decisions required.
- Retain necessary regression testing, data protection, backward compatibility, and release controls.

---

## RELEASE-001 — Batch A v7 release-control track

**Status:** **Approved for this v7 production deploy only** (2026-12-04, Asia/Hong_Kong). This is not a general go-live for later work, and it does not authorise Batch B.

Founder UAT on https://japan-tax-free-tracker-staging.pages.dev/ passed in full on 2026-12-04 (“全部通過”). The Founder then approved production release of v7 **excluding** the `staging/` tools.

Conditions that stay in force:

- Pull request #1 stays open and unmerged. It contains `staging/` and must not be the commit that updates `main`.
- Production remains GitHub Pages from `main` at https://kevinmhc.github.io/japan-tax-free-tracker/. This deploy moves that site from `?v=6` to `?v=7` as one paired set. GitHub Pages settings are not changed.
- The `staging/` directory is absent from `main`. Root `index.html` and `app.js` do not load `staging-uat.js`.
- PROCESS-001 remains in force. It does not authorise Batch B and does not change these release conditions.
- Regression testing, data protection, backward compatibility, and release controls remain in force. RC2 application behaviour is unchanged.
- Rollback of this deploy is a revert of `main` to `5b1b4afda2339079555fc345e192bd1bfcf1ffd0`, which restores the `?v=6` HTML and assets together. Do not tell users to clear site data as the default rollback step.

---

## Batch B implementation (Founder-authorised 2026-12-04)

**Status:** Authorised for implementation on a branch. This is not a production release. GitHub Pages production stays the v7 tree on `main` at commit `02fde256e15d93e8b86182be6c802675c2f514df` until a separate Founder release approval. The target cache-bust for this work is `?v=8`. Do not merge this branch. Do not deploy it to GitHub Pages. Do not change GitHub Pages settings.

Scope is JTF-6, JTF-7, and JTF-8 only. JTF-9 and JTF-19 are not started. JTF-5 is not reopened. Safe-area CSS is unchanged. Schema version stays 2 under `japan-tax-free-purchases-v1`. New fields are optional. v7 and older backups still import. Unknown fields are ignored by older versions.

Routine decisions made with the tickets and DEC-004–DEC-011:

1. **JTF-6.** Totals label gross tax, estimated net, and confirmed actual separately. A `refund_received` status is not the amount received. On 2026-12-11, after the PM hold, `actualRefundYen` is not stored. Production v7 (`02fde256`) keeps shop, tax, status and notes, but its next save drops an unknown purchase field, so a stored actual amount would not survive rollback. Recording stays in JTF-19. No migration is invented.
2. **JTF-7.** `status` is the process stage for the checklist and deadline reminders. A stored `registered` flag that disagrees is not rewritten on load, import, or upgrade, and no historical status is invented. Saving a purchase from the editor writes `registered` from the status left in the form. Choosing No does not downgrade Customs done or Refund received.
3. **JTF-8.** Each fee result is known, partial, or unknown. A numeric partial amount subtracts only stated fees and is labelled as before unconfirmed additional fees. Excluded transactions (no numeric estimate) are described separately from omitted fee components. An unknown cash-network model does not produce a complete numeric estimate. SAMURAI’s €1 stays unconverted. A fee a source states as none stays known. Card-versus-cash is marked incomplete unless both sides are fully stated. Traditional Chinese and English use the same disclosures.

PROCESS-001 still requires a separate Founder release approval before production. Staging files on this branch are for a Direct Upload of `staging/dist` only and must not be published on GitHub Pages.

