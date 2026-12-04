# DISCOVERY-001: Establish Current Product Baseline

**Product:** Japan Tax-Free Tracker  
**Task:** DISCOVERY-001 — project handoff and engineering baseline  
**Date:** 3 December 2026 (Asia/Hong_Kong)  
**Status:** Documentation only. This file remains the DISCOVERY-001 product baseline snapshot. No application functionality was changed in this task.  

**Later the same day (3 December 2026, Asia/Hong_Kong):** GOV-001 approved operating principles DEC-004–DEC-010 (see [DECISION_LOG.md](./DECISION_LOG.md)). The Founder also approved the exact DEC-010 minimum free-feature guarantee. The Product Manager formally clarified DEC-008: the restriction applies to the commercial product and its associated services; a separate personal assistant may help the Founder with registration under stated conditions and must not become an indirect commercial refund-intermediation service. Founder Acceptance closed **JTF-5**: the live `?v=6` safe-area fix was verified on an iPhone 18 Pro in Home Screen standalone mode, with no top-area obstruction. The Product Manager accepted the objectives and proposed scope of Batch A (JTF-10, JTF-11) in principle; the existing plan remains under final Product Manager review and still awaits Founder implementation approval. Statements in this baseline that still mark JTF-5 as open or **[UNVERIFIED]** are superseded by that acceptance; this snapshot is otherwise unchanged. Batch A planning for JTF-10 and JTF-11 is in [BATCH-A-IMPLEMENTATION-PLAN.md](./BATCH-A-IMPLEMENTATION-PLAN.md) and does not authorise implementation.
**Audience:** Founder / Product Owner, Product Manager (ChatGPT), Software Engineer / Technical Lead  
**Classification of claims:** every material statement below is marked **[IMPLEMENTED]**, **[VERIFIED]**, **[ASSUMPTION]**, **[PROPOSED]**, or **[UNVERIFIED / 未確認]**.

A short Traditional Chinese summary for the Product Owner is in [EXECUTIVE-SUMMARY.zh-Hant.md](./EXECUTIVE-SUMMARY.zh-Hant.md). Operator fees, regulations and source URLs are expanded in [operators-and-sources.md](./operators-and-sources.md). This document is written to stand alone.

---

## How to read this package

| Label | Meaning |
|---|---|
| **[IMPLEMENTED]** | Present in the current shipped app (`main` at `?v=6`), verified against the codebase. |
| **[VERIFIED]** | Stated by a cited source, as recorded in research dated 1 December 2026, Asia/Tokyo. The source type is given where it matters (`[OFFICIAL-GOV]`, `[OP]`, `[STORE]`, `[INDUSTRY]`). |
| **[ASSUMPTION]** | A modelling, counting, or product-interpretation choice. Not invented as a government or operator fee, but not explicitly guaranteed by a source either. |
| **[PROPOSED] / FUTURE** | Discussed or advisable, not built, and not a commitment to build. |
| **[UNVERIFIED / 未確認]** | A source does not state the fact, a third-party figure is uncorroborated, a flow could not be opened, or a live-device check is still outstanding. |

Research was not re-fetched from the live web for this baseline. If a later sprint needs a fee, deadline or shop-to-operator mapping, re-open the official or operator page; do not treat this document as a live feed.

---

## 0. Product identity, hosting and roles

### What it is

Japan Tax-Free Tracker is a **private, mobile-first, static web page** for logging Japan tourist tax-free purchases under the refund system (リファンド方式) that started on 1 November 2026. **[IMPLEMENTED]** **[VERIFIED]** the legal start date, from NTA / JTA sources summarised in the appendix.

It is today a **single-user personal tool**. There is no account system, no backend, no analytics, and no server-side storage of purchases. **[IMPLEMENTED]**

### Live site and repository

| Item | Value | Label |
|---|---|---|
| Live URL | https://kevinmhc.github.io/japan-tax-free-tracker/ | **[VERIFIED]** HTTP 200 from GitHub Pages on 3 Dec 2026, 13:42 HKT. `Last-Modified: 1 Dec 2026 11:13:37 GMT` = **19:13 Asia/Hong_Kong** (20:13 JST), matching commit `b0a918e`. Live HTML references assets with `?v=6`. |
| Repository | https://github.com/kevinmhc/japan-tax-free-tracker | **[VERIFIED]** public repo; default branch `main` |
| Hosting | GitHub Pages from `main`, site at the **repository root** (not `/docs`) | **[VERIFIED]** from repo contents and the Pages URL |
| Cache-busting | `styles.css`, `i18n.js`, `operators-data.js`, `jsqr.js` and `app.js` are referenced as `?v=6`. **The next functional or style change must use `?v=7`.** | **[IMPLEMENTED]** |
| Jekyll | `.nojekyll` is present (empty file) so GitHub Pages does not run Jekyll | **[IMPLEMENTED]** |
| Build | None. Open `index.html` or publish the folder as-is | **[IMPLEMENTED]** |

The local working copy at `/workspace/japan-tax-free/tracker/` is **not itself a git clone**. SHA-256 of every shipped file was compared to `git show HEAD:` from a read-only clone of the public repo on 3 December 2026; **all files matched `b0a918e`**.

Git history of `kevinmhc/japan-tax-free-tracker` (commit timestamps are in the commit’s own offset, +0900; **Asia/Hong_Kong is one hour earlier**):

| SHA | Time (HKT) | Message |
|---|---|---|
| `91b70c9` | 1 Dec 2026, 10:56 | Add tax-free tracker |
| `f384549` | 1 Dec 2026, 12:22 | Add operators comparison tab |
| `bdc2899` | 1 Dec 2026, 12:28 | Cache-bust assets and tab failsafe |
| `3a51f2e` | 1 Dec 2026, 18:18 | Tracker v2: QR scan, estimates, checklist, grouping, glass design |
| `5972d66` | 1 Dec 2026, 18:44 | Language setting, no header, wording tweaks |
| `285de35` | 1 Dec 2026, 18:44 | Language setting: add i18n.js and README |
| `02bfb9d` | 1 Dec 2026, 19:01 | Flatten layout, home-screen icon, new gear |
| `b0a918e` | 1 Dec 2026, 19:13 | Safe-area padding for home-screen mode (**current HEAD**) |

### Privacy constraints (non-negotiable for the tracker)

**[IMPLEMENTED]** and required by product policy:

- All purchase and checklist data stay in this browser’s `localStorage` on the user’s device. The app does not send purchase data anywhere. Receipt QR photos and the camera feed are processed on-device and are never uploaded.
- **Do not enter passport, card, or bank numbers.** There are no passport, card, CVV, or bank input fields in the published page. Automated tests assert the absence of those field names and ids.
- The published GitHub Pages site is an empty tool with no personal data.
- Operator source links are ordinary outbound links the user opens themselves. The comparison dataset is static and ships with the page.

### Roles

| Role | Who | Responsibility |
|---|---|---|
| Founder / Product Owner | Kevin (Iwanhottdude) | Priorities, approvals, commercial direction |
| Product Manager | ChatGPT (appointed for the next phase) | Strategy, requirements, prioritisation, UX, acceptance criteria |
| Software Engineer / Technical Lead | This bot / engineering | Technical assessment, architecture, implementation, testing, deployment. **Must challenge product requirements when there are technical concerns, rather than implementing them blindly.** |

### What the tracker does vs what the Japan Tax-Free assistant does

This distinction is part of the current operating model, not a future proposal.

| | Tracker (this web app) **[IMPLEMENTED]** | Japan Tax-Free assistant bot (separate product) |
|---|---|---|
| Purpose | On-device log, estimates, operator comparison, departure checklist | Help Kevin complete real refund registrations and trip support |
| Can register on operator platforms? | **No** | **Yes, only after** Kevin sends receipt photos (QR or URL), is shown exactly what will be submitted, and says yes |
| Secrets (passport, card, bank) | Never stored; no fields for them | Vault only; never in the tracker and never in chat |
| Fees / timelines / shop-to-operator mapping | Surfaces only structured research; unknown items are 未確認 | Must not invent fees, timelines, or which operator a shop uses |
| Refund paid? | User-marked status only | Must not say a refund was paid unless the operator’s own page shows it |
| In-person steps | Reminders only | Cannot stand in for passport display, live VJW QR, same-day counters, passport/face camera checks, 3-D Secure, wallet logins, the airport kiosk, or cash collection |

---

## 1. Current product features and user journey

### 1.1 Information architecture **[IMPLEMENTED]**

There is no large page header. A fixed settings gear opens **設定 / Settings**. A floating capsule tab bar switches between:

1. **購物紀錄 / Purchases**
2. **離境清單 / Departure checklist** (wording is 離境, not 出發)
3. **退稅公司 / Operators**

Settings is a fourth view, opened from the gear (and reachable as `#settings`). The bar itself has three tabs. A hash of `#purchases`, `#checklist`, `#operators` or `#settings` restores that view.

Default language is Traditional Chinese (Cantonese-friendly). English is a single-language alternative, not bilingual labels. The choice is stored separately (see §3).

### 1.2 Purchases tab

**[IMPLEMENTED]** The user can:

- See a reminder banner: complete the customs kiosk or Visit Japan Web check **before** checking bags.
- See upcoming **customs** and **operator-registration** deadlines (hidden when none apply). Customs deadlines are omitted once status is “refund received”. Operator deadlines are shown only when a date exists, the purchase is not yet registered, and status is not “refund received”. Tones: overdue / today / within 14 days / later.
- See totals: amount spent, tax, tax pending, tax already marked received; status counts; per-operator counts and tax.
- Compare estimated net refunds for **“all to card”** vs **“all in cash”**. Cash figures use the departure airport from the checklist when one is set. Badges use the short word **估計 / Estimate** only; longer caveats live in a details disclosure.
- Group the list by **date**, **operator** or **trip**. Group headers show count, total tax and an estimated net (from purchases whose fees are known). The toolbar sits on the page background, not inside an extra panel. Each purchase is a single card.
- Add, edit or delete a purchase in a sheet. Fields:

  - Shop (required), purchase date (required), optional trip
  - Tax-inclusive amount and tax (required). Helpers fill tax at 10% (`× 10 / 110`) or 8% (`× 8 / 108`); the user can still edit. A warning appears if pre-tax (amount − tax) is under **¥5,000**; saving is not blocked.
  - Operator (required, from the fixed list, plus “Other” with a free-text name)
  - Registered yes/no; optional operator registration deadline (auto-filled only when structured data states a period — see §3)
  - After an operator is chosen: registration link, whether airport cash is possible and on which network, and published fee notes
  - Customs-check deadline, calculated automatically
  - Refund method (card / cash / other), optional manual fee % of tax, live estimated net, status, optional scanned URL, notes

Statuses: 未登記 / Not registered, 已登記 / Registered, 已過海關 / Customs done, 已退稅 / Refund received.

### 1.3 Receipt QR **[IMPLEMENTED]**

On the add/edit sheet, **Scan receipt QR** opens a camera (where the browser allows it, in a secure context) or a **photo picker**. Decoding is on-device.

- `BarcodeDetector` is used when the browser provides it; otherwise a **vendored local copy of jsQR** (Apache-2.0, no CDN) is used. **[ASSUMPTION] turned into a design decision:** iOS Safari often lacks `BarcodeDetector`, so the photo-picker + jsQR path is the reliable one on iPhone.
- A decoded URL is matched only against operator domains taken from the research sources (see the appendix). If exactly one operator matches, that operator is pre-selected and the URL is stored. If the URL is unrecognised or ambiguous, the app says「未能識別，請自己揀。」/ “Unrecognised, please choose yourself” and **does not guess**. Hosts such as `taxfree.jp`, store FAQ hosts (e.g. `faq.uniqlo.com`), bare `intasect.com` and bare `jptaxfree.net` are not treated as refund-QR domains.

### 1.4 Operators tab **[IMPLEMENTED]**

A static comparison of 11 refund operators and 2 airport cash networks. Last researched **1 December 2026, Asia/Tokyo**, shown in the UI.

- Disclaimer: fees are often set by the shop, not by a government rule; items a source does not state are 未確認; third-party figures stay unconfirmed.
- Dropdown **揀一間公司 / Choose a company** jumps to one card, or **全部 / All** resets. Search and filters (Cash / Account / Networks) still apply and combine with the dropdown.
- Each card leads with chips for Account, Cash, Card fee, Cash fee and CVV. Full notes are in a collapsible Details section, with source-type chips (官方 / 業者 / 店舖 / 業界 / 第三方（未確認）).

### 1.5 Departure checklist (離境清單) **[IMPLEMENTED]**

- User enters 離境日期 (departure date) and 離境機場 (Narita, Haneda, Kansai, Chubu, New Chitose, Fukuoka, Naha, Kobe, or other).
- Always includes a kiosk / Visit Japan Web item: do the check **before** bag drop.
- Lists unregistered purchases (status “not registered” and not marked registered), with any known operator deadline.
- Lists purchases set to **cash**, and whether that airport has Cash Japan and/or Glory, and whether the operator is supported there according to the published lists. Airport-specific notes (e.g. Haneda T1 has no cash service; at Narita, Glory is before security and Cash Japan is after) are shown when present.
- Checkbox state persists in `localStorage`.

### 1.6 Settings **[IMPLEMENTED]**

- Language: 中文 or English (segmented control).
- Export JSON, import JSON (merge or replace), clear all.
- Privacy reminder on the settings view and in the README.

Export/import is the supported way to move data between devices or survive a browser-data wipe. A v1 backup still imports; new fields get safe defaults. Language is **not** included in the export payload.

### 1.7 Add to Home Screen **[IMPLEMENTED]**

On iPhone Safari: Share → Add to Home Screen. Manifest name is “Japan Tax-Free Tracker”; short name “Tax-Free”; `apple-mobile-web-app-title` is 免稅退稅. Icons (`icon-192.png`, `icon-512.png`, `apple-touch-icon.png`, favicons) and `manifest.webmanifest` use **relative** paths so the app works under GitHub Pages at `/japan-tax-free-tracker/` and when the folder is opened locally. `display` is `standalone`. `viewport-fit=cover`, `apple-mobile-web-app-capable`, `black-translucent` status bar, and `env(safe-area-inset-*)` padding are in place (see §5 and §6 for the open device confirmation).

### 1.8 Typical user journey (personal tool, as built)

1. Add the page to the Home Screen (optional) and, if needed, set language in Settings.
2. After a tax-free purchase, add a record: type the shop and amount, or scan the receipt QR so the operator can be pre-selected when the domain is known.
3. Confirm or choose the operator, refund method, and (if known) a manual fee %. Review the **估計** net and the customs deadline.
4. Register on the **operator’s own site or app** (or ask the assistant bot to do that with prior approval). Mark the record registered.
5. Before leaving Japan, open 離境清單, set date and airport, work through unregistered and cash items, and do the kiosk or VJW check **before** bag drop.
6. After payout, mark the record “refund received”. Export JSON before changing phones or clearing site data.

The tracker never completes step 4 itself.

---

## 2. Technical architecture and repository structure

### 2.1 Architecture **[IMPLEMENTED]**

```
Browser (Safari / Chrome, including standalone Home Screen)
  └── Static files on GitHub Pages
        index.html          document, meta, failsafe tab script, ?v=6 links
        styles.css          Liquid Glass, safe-area, light/dark
        i18n.js             strings; lang in localStorage
        operators-data.js   comparison records, domains, fee models, estimates
        jsqr.js             vendored jsQR (Apache-2.0)
        app.js              storage, dates, UI, QR orchestration
        manifest + icons    PWA / Add to Home Screen
        .nojekyll
```

- **No bundler, no framework, no service worker, no CDN, no `fetch` of purchase or operator data at runtime.** Scripts are classic IIFEs that attach `TaxFreeI18n`, `TaxFreeOperators` and `TaxFreeTracker` to `window`, and also `module.exports` so Node tests can `require` them.
- **No network I/O from application logic** except: (a) the user opening an operator/source link, (b) `getUserMedia` for the optional live camera, (c) whatever the browser does to load the static assets themselves.
- An **inline failsafe** in `index.html` binds tab and settings clicks if a stale cached `app.js` has no handlers (`data-tab-boot`). This exists because an earlier release served cached old CSS/JS and broke the Operators tab.
- A second inline `<style>` block repeats critical safe-area and tab-bar rules if a stale stylesheet is used with new HTML.

### 2.2 Repository layout

**Shipped on GitHub (`kevinmhc/japan-tax-free-tracker`, repo root = site root):**

```
.nojekyll
README.md
index.html
styles.css
app.js
i18n.js
operators-data.js
jsqr.js
manifest.webmanifest
apple-touch-icon.png
favicon.ico
favicon.png
icon-192.png
icon-512.png
```

After this documentation task, the **local** working copy also has `docs/` (these files). `docs/` is **not on GitHub yet**.

**Engineering working copy only** (not in the public repo today):

| Path | Role |
|---|---|
| `/workspace/japan-tax-free/research.md` | Official-rules research, 1 Dec 2026 |
| `/workspace/japan-tax-free/operators.md` | Operator-by-operator shopper flows |
| `/workspace/japan-tax-free/operator-comparison.md` | Structured comparison used to build the Operators tab |
| `/workspace/japan-tax-free/skill_body.md` | Assistant-bot skill notes (not part of the tracker) |
| `/workspace/japan-tax-free/test-tracker.mjs` | Node + Playwright test harness |
| `/workspace/japan-tax-free/src/` | Saved official/operator source extracts from research |
| Screenshots, icon source SVG | Visual QA artefacts |

This split is a **process gap**: CI cannot run what is not in the repo, and a Product Manager who only receives the GitHub repo will not see the original research or tests until they are uploaded (docs-only and/or a later engineering commit).

### 2.3 Runtime modules (public APIs used by tests)

- `TaxFreeTracker`: date helpers, `computeTax`, `computeTotals`, `upcomingDeadlines`, `normalizePurchase`, `exportPayload`, `parseImport`, `groupPurchases`, `formatEstimate`, `STORAGE_KEY`, `SCHEMA_VERSION`, `setTab`.
- `TaxFreeOperators`: `OPERATORS_COMPARISON`, `OPERATOR_META`, `STORE_OPERATORS`, `AIRPORTS`, `matchOperatorFromUrl`, `registrationDeadline`, `estimateNetRefund`, `sumEstimates`, `filterOperators`, `airportById`, etc.
- `TaxFreeI18n`: `t`, `getLang`, `setLang`, `STRINGS`, `LANG_KEY`.

### 2.4 Design surface **[IMPLEMENTED]**

Mobile-first, max content width 430px, iOS 26-inspired **Liquid Glass**: translucent surfaces, backdrop blur + saturate with `@supports` and `prefers-reduced-transparency` fallbacks, specular edge, floating capsule tab bar, system font stack (SF / PingFang TC / Noto Sans TC). Light and dark via `prefers-color-scheme`. The CSS file states it is **not** an imitation of Apple branding. Accent and semantic colours follow common iOS values (`#007AFF`, `#FF3B30`, and so on) as a familiar palette, not as a claim of official Apple UI.

---

## 3. Data model and calculation logic

### 3.1 Storage keys **[IMPLEMENTED]**

| Key | Contents | In export JSON? |
|---|---|---|
| `japan-tax-free-purchases-v1` | Schema version **2** store: purchases plus checklist and grouping metadata | Yes |
| `japan-tax-free-ui-lang` | `"zh"` or `"en"` only. Not personal data. Default `zh` if missing. | **No** |

The language key is **not** a field inside the v2 store. (An earlier verbal summary that listed `language` as a store-level field was incorrect.)

### 3.2 Store object (schema 2)

```
{
  version: 2,
  purchases: Purchase[],
  departureDate: "YYYY-MM-DD" | "",
  airport: airportId | "",
  checks: { [checkId: string]: boolean },
  groupBy: "date" | "operator" | "trip"
}
```

Invalid JSON, a missing `purchases` array, or a thrown exception causes a load to fall back to an empty store (purchases would appear gone until a valid backup is imported). **[IMPLEMENTED]** That is a data-loss risk if storage is corrupted; export is the mitigation.

### 3.3 Purchase object

| Field | Type | Notes |
|---|---|---|
| `id` | string | `crypto.randomUUID()` when available, else a local fallback |
| `shop` | string | required |
| `date` | `YYYY-MM-DD` | local calendar only; ISO datetimes are rejected |
| `amount` | integer yen | tax-inclusive; required, ≥ 0 |
| `tax` | integer yen | required, ≥ 0 |
| `operator` | enum | must be one of the 13 names in `OPERATORS` (including `Other`) |
| `operatorOther` | string | kept only when operator is `Other` |
| `registered` | boolean | |
| `operatorDeadline` | `YYYY-MM-DD` or `""` | invalid dates dropped on non-strict load; rejected on strict import |
| `status` | enum | `not_registered` \| `registered` \| `customs_done` \| `refund_received` |
| `notes` | string | max 500 on the form |
| `trip` | string | max 80; v1 default `""` |
| `scannedUrl` | string | max 500; v1 default `""` |
| `refundMethod` | `card` \| `cash` \| `other` | v1 default `card` |
| `feePercent` | number 0–100 or `""` | manual % of **tax**; v1 default `""` |

There are **no** passport, card, bank, or CVV fields. **[IMPLEMENTED]**

`registered` and `status` overlap. Checklist “unregistered” items require `status === "not_registered"` **and** `!registered`. Operator-deadline reminders use `!registered` and status ≠ `refund_received`. A user can theoretically set status to “registered” while leaving the registered flag false, or the reverse. **[IMPLEMENTED]** behaviour; treated as technical debt in §6.

### 3.4 Date arithmetic

All calendar math uses the **local** date, not UTC parsing of `YYYY-MM-DD`.

**Customs deadline [IMPLEMENTED] [VERIFIED] against the official counting rule as implemented:**

> 90 days counted from the day after purchase. Bought 1 Nov → due 30 Jan.

The code is `addDays(purchaseDate, 90)`. Tests lock this: `2026-11-01` → `2027-01-30`, plus leap-year and month-end cases.

**Operator registration deadline auto-fill [IMPLEMENTED]** only when structured metadata has a rule:

| Operator | Rule in code | Source basis |
|---|---|---|
| J-TaxRefund | purchase date + 180 (`from_day_after_purchase`) | **[VERIFIED] [OP]** “180 days from the day after purchase” |
| PIE VAT | the purchase date itself (`on_purchase_date`) | **[VERIFIED] [OP]** same-day procedure |
| JPrefund | purchase date + 200 (`from_purchase`) | **[VERIFIED] [OP / INDUSTRY]** “within 200 days of purchase” |
| Don Quijote/PPIH | purchase date + 180 (`from_purchase`) | **[VERIFIED] [STORE]** “180 days from purchase” |
| Others, including GTF-Planet | no auto-fill | GTF’s published window is **6 months from the day after the Green result**, which the tracker does not store as a date. Leaving this blank is deliberate. |

**[ASSUMPTION]** “within N days of purchase” is implemented as `purchaseDate + N` days, the same arithmetic as “N days from the day after purchase” when N is applied to the purchase date. If an operator counts the purchase day as day 1, the true deadline could be one day earlier. See §6.

### 3.5 Tax helpers and totals

- `computeTax(amountIncl, 10)` = `round(amount × 10 / 110)`; `8` = `round(amount × 8 / 108)`. **[IMPLEMENTED]** Standard Japanese consumption-tax inclusive-to-tax extraction. The user may override the tax figure (reduced-rate mixed baskets, rounding at the till, etc.).
- Totals sum `amount` and `tax` as entered. “Tax refunded” is the sum of `tax` on records with status `refund_received`; it is **not** the estimated net and **not** a confirmed payout.

### 3.6 Estimated net refund

Implemented in `TaxFreeOperators.estimateNetRefund`. Design rules, all **[IMPLEMENTED]**:

1. Start from entered `tax` (not a recomputed tax).
2. Pre-tax used in models is `max(0, amount − tax)`.
3. A manual `feePercent` **replaces the operator/shop fee only**, as a percentage of tax. Known cash-network fees are still added for cash when the operator is supported at that airport.
4. If the operator/shop fee is unknown, the estimate is **not known**: `netMin` / `netMax` are null. The UI badge is just **估計 / Estimate**; notes say 費用未確認／估計.
5. Where a fee is a range, the estimate is a range (`netMin` uses the high fee, `netMax` the low fee). Nets are clamped at 0.
6. Store overrides apply only when the shop name **contains** the match string, case-insensitive (e.g. `"uniqlo"`, `"takashimaya"`, `"daimaru"`). This can mis-apply or fail to apply if the user types a different spelling. **[ASSUMPTION]**
7. Cash network fees are added only when `cashSupported === "yes"` and at least one of the operator’s networks is present at the chosen airport. If no airport is set, any of the operator’s networks may be considered and the result may be a range. If the operator is “no” or “unconfirmed”, cash net is unknown.
8. Don Quijote/PPIH: shop fee is zero; network fees are **not** applied (operator unconfirmed). **[ASSUMPTION]** aligned with “never guess the operator”.
9. Glory’s 1.1% model is marked **partial** because terms allow an unstated alternative. Ocean’s 1–3% is **partial** because an extra withdrawal fee is unstated. SAMURAI’s 0–5% is **partial** and **€1 is not converted to yen**.
10. UNIQLO’s 10% is marked **approx**.
11. **Not modelled:** Cash Japan ¥50 rounding or unstated yen min/max; Glory amounts dropped under ¥100; J-TaxRefund Visa **US$0.70** under ¥2,000; issuer FX fees; Alipay/WeChat fees; Global Blue city-cash fees; JPrefund [2ND] percentages.

Worked examples locked by tests (card unless noted):

| Input | Result |
|---|---|
| UNIQLO, ¥11,000 incl., tax ¥1,000, J-TaxRefund, card | Net ¥900 (approx 10% of tax) |
| Same, cash at Kansai (Cash Japan) | Shop 10% then 10% of remainder → net ¥810 |
| Same, cash at Haneda (Glory) | Shop 10% + 1.1% of ¥10,000 pre-tax → net ¥790, partial |
| Takashimaya, tax ¥1,000, Global Blue, card | 23% of tax → net ¥770 |
| PIE VAT, ¥11,000 / tax ¥1,000, card | Net ¥664–¥822 |
| WAmazing, tax ¥1,000 | min fee ¥300 → net ¥700; tax ¥2,000 → fee ¥400, net ¥1,600 |
| J-TaxRefund, unknown shop | unknown fee, no invented rate |
| Don Quijote/PPIH, card | net ¥1,000 (PPIH fee zero) |

UI badge rule **[IMPLEMENTED]**: known amounts show e.g. `¥900 估計`; unknown fees show only `估計`. Longer “partly unconfirmed” / “fee unknown” wording belongs in notes, not the badge.

“All to card” vs “all in cash” totals **sum only the known estimates** and, in the notes, say how many records remain unknown. They do not invent a total for unknown fees.

### 3.7 QR matching algorithm

`matchOperatorFromUrl`:

1. Parse a host from a URL or URL-like string (`www.` stripped).
2. Compare against each `OPERATOR_META` / network domain: exact host or a subdomain of that domain.
3. Return a match only if **exactly one** operator id hits. Zero or multiple hits → unrecognised, no guess.

---

## 4. Tax regulations, refund operator information and sources

The legally and commercially sensitive material is summarised here and detailed, with URLs, in [operators-and-sources.md](./operators-and-sources.md).

### 4.1 Rules the product already encodes or reminds **[VERIFIED]** / **[IMPLEMENTED]**

- Refund system in force since **1 Nov 2026**; pay tax-inclusive, refund after customs confirmation.
- Customs check within **90 days**, counted from the day after purchase; **before bag drop**.
- Minimum **¥5,000 pre-tax, per shop, per day** (warning only in the UI).
- Fees and methods are **not set by law**; each shop may use a different operator; the shopper registers with each one; not all operators pay cash; items a source does not state are 未確認.

The tracker does **not** encode eligibility (Short-Term Stay, six-month test, mid/long-term exclusion). Eligibility is handled by the assistant bot and by official guidance, not by an in-app eligibility checker. **[IMPLEMENTED]** gap, not a bug.

### 4.2 Operator dataset freshness

Structured data in `operators-data.js` declares `RESEARCHED_ON = "2026-12-01"`. The UI shows this date. **[IMPLEMENTED]** Any change in operator fees, airport lists or domains after that date is **[UNVERIFIED]** until research is repeated.

### 4.3 What engineering will not do with this data

- Will not invent a general fee for an operator whose fee is set per shop.
- Will not treat `[2ND]` media figures as confirmed.
- Will not map a shop to an operator unless a store, operator or (with a clear label) industry source names it. Don Quijote’s operator remains unconfirmed.
- Will not claim Alipay HK is accepted; that was **[UNVERIFIED]** in product Q&A and is not in the estimate engine.

See the appendix for the full operator table, cash-network rules, CVV status, and official URLs.

---

## 5. Key design decisions and the rationale behind them

| Decision | Rationale | Label |
|---|---|---|
| Static page, no backend, no accounts | Kevin’s data never leaves the phone; the published site cannot leak a purchase history; no server cost or auth to operate a personal tool | **[IMPLEMENTED]** |
| Forbid passport / card / bank fields in the tracker | Those secrets belong in the vault and in operator sites, not in a GitHub Pages app or in chat | **[IMPLEMENTED]** |
| Assistant bot does registrations; the tracker does not | Operator sites need logins, passport camera, 3-D Secure and approvals. The tracker stays a log | **[IMPLEMENTED]** |
| Never invent fees; mark 未確認 | Tax law sets no fee schedule; fees are often per shop; third-party blogs are unreliable | **[IMPLEMENTED]** |
| Domain-only QR matching, no guess | A wrong operator would send the user to the wrong registration and could cost the refund | **[IMPLEMENTED]** |
| Vendored jsQR, no CDN; photo picker as the iOS path | iOS Safari often lacks `BarcodeDetector`; a CDN would be a runtime dependency and a privacy surface | **[IMPLEMENTED]** |
| Cache-bust `?v=N` plus HTML failsafe | GitHub Pages + Home Screen caching served stale JS/CSS and broke the Operators tab | **[IMPLEMENTED]** |
| Short badge「估計」only | Kevin asked to drop long qualifiers such as「估計 · 部分未確認」from the badge; detail stays in notes | **[IMPLEMENTED]** |
| Language in Settings, no bilingual labels, no header | Kevin’s request; one language at a time; more room on a phone | **[IMPLEMENTED]** |
| 離境 wording,「唔得」not「唔得現金」 | Kevin’s copy requests | **[IMPLEMENTED]** |
| Flattened list (no nested panels) | Kevin found stacked glass cards too heavy | **[IMPLEMENTED]** |
| Liquid Glass visual language, not a native wrapper | Match iOS 26 aesthetics in a web app users add to the Home Screen, without claiming to be an App Store app | **[IMPLEMENTED]** |
| Safe-area `env()` + `max()` + `viewport-fit=cover` + `black-translucent` | Fixed 52px top padding was clipped under the Dynamic Island in standalone mode on an iPhone 18 Pro | **[IMPLEMENTED]**; device confirmation **[UNVERIFIED]** (JTF-5) |
| Relative manifest/icon paths | Must work both at `/japan-tax-free-tracker/` and as a local file/folder | **[IMPLEMENTED]** |
| Manual fee % replaces only the shop/operator fee | Lets the user type a receipt figure without dropping a known airport-network fee | **[IMPLEMENTED]** |
| Donki network fees not auto-applied | Applying Cash Japan/Glory would guess that PPIH uses a listed operator | **[IMPLEMENTED]** |
| No service worker | Avoids a second, harder-to-bust cache after the stale-asset incident. The trade-off is a weaker offline/PWA story | **[ASSUMPTION]** / current state |
| Polish as a Home Screen web app before going native | Apple Guideline 4.2 can reject apps that are only a website wrapper; a developer account is US$99/year. This was **advice**, not a decision to ship native | **[PROPOSED]** |

---

## 6. Known bugs, limitations and technical debt

### 6.1 Open defect / unverified fix

- **JTF-5 — safe-area on a real iPhone 18 Pro: open.** The `?v=6` CSS and HTML failsafe are live and were tested in a simulator (including an `html.simulate-safe-area` hook for Playwright, using 62px / 34px stand-ins). **Kevin has not confirmed** that the Dynamic Island no longer clips the gear or content in the Home Screen app. Until he does, treat the device fix as **[UNVERIFIED]**. If it is still clipped, adjust CSS and ship as `?v=7`. If it is fine, close JTF-5.

### 6.2 Product and data limitations (not necessarily bugs)

- **Single device, no sync.** Clearing site data, switching browsers, or changing phones loses records unless the user exported JSON. Language preference also does not travel with the export.
- **No eligibility or goods checker.** The app will happily log a purchase that does not qualify.
- **Estimates are not payouts.** They ignore Visa’s US$0.70, issuer FX, Cash Japan rounding, Glory’s alternative formula, unstated withdrawal fees, and any fee change after 1 Dec 2026.
- **Shop-name substring matching** for fee overrides can false-positive (a shop name containing “daimaru”) or miss (「高島屋」without the Latin string `takashimaya`; 「優衣庫」without `uniqlo`).
- **WAmazing 90-day clock** in official material is from **pickup date**. The tracker uses whatever date the user typed as `date`.
- **Alipay / “other” methods** have no dedicated fee model. Method `other` does not add cash-network fees and usually falls through to the card-like shop fee when known.
- **GTF and several other operator deadlines** are not auto-filled.
- **Home Screen cache.** There is no service worker. After a deploy, the user may need a pull-to-refresh or to delete and re-add the icon. This is documented in the README.
- **Live camera** needs HTTPS (or localhost) and permission; on many iPhones the photo picker is the path that actually works.
- **`registered` vs `status`** can diverge, as noted in §3.3.
- **SAMURAI and Donki cash chips** say「得 / Yes」while airport-network support is unconfirmed or unused. A reader may think airport kiosk cash is confirmed. Copy/chip consistency is technical debt.
- **Operator comparison cards still contain some bilingual detail rows** in the details section (the render helper historically printed both `zh` and `en` in one row). Confirm whether Settings language fully switches those detail lines; Kevin later said the English switch worked on his phone, and further debugging was stopped. Treat residual bilingual details as **possible debt**, not as a confirmed bug.
- **Glory hours** differ between two research files (see appendix). Do not quote hours in UI until re-checked.
- **`jprefund.jp` and `global-taxfree.jp` as QR domains** need a source check (appendix). They may be harmless or they may over-match.
- **Inclusive day-count [ASSUMPTION]** for “within N days of purchase”.
- **Corrupt `localStorage`** silently resets to empty.
- **No Content-Security-Policy, no automated dependency updates** for vendored jsQR, no licence file in the repo (jsQR’s Apache-2.0 notice is only a comment at the top of `jsqr.js`).
- **Public repo / public site:** anyone can open the empty tool. That is intended. Do not later commit personal export files, screenshots of Kevin’s purchases, or vault material.

### 6.3 Process / repo debt

- Tests and research notes are not in the GitHub repository.
- There is no CI on `main`.
- The GitHub connector used in earlier work **cannot push**. Deploys have been manual browser uploads (see §8). Failed uploads (HTTP 400/422) have dropped files when too many were sent at once.
- Informal ticket ids (JTF-2, 3, 4, 5) live in chat history, not in GitHub Issues.

---

## 7. Incomplete features and outstanding development tasks

### 7.1 Confirmed open

| ID | Item | Status |
|---|---|---|
| JTF-5 | Confirm safe-area fix on Kevin’s iPhone 18 Pro Home Screen app; iterate with `?v=7` only if still clipped | **Open** — waiting on Product Owner |

JTF-2, JTF-3 and JTF-4 were completed in earlier work (operators UX, language/header/copy, flatten/icon/gear). There is no issue tracker in the repo to close them formally.

### 7.2 Built (do not re-scope as new work)

Kevin asked to brainstorm, then selected features that **have already been implemented** on `main` at `?v=6`:

1. QR scan  
2. Link purchases to operator info  
3. Estimated net refund  
4. Departure / 離境 checklist  
7. Grouping  
Plus: iOS 26 Liquid Glass; Operators dropdown and friendlier cards; language setting; header removal; wording tweaks; flattened layers; Home Screen icons; gear icon; safe-area padding (pending device confirmation).

### 7.3 Discussed, not built **[PROPOSED]**

- **App Store native app.** Advice already given: polish the Home Screen web app first. Guideline 4.2 risk for a thin website wrapper; US$99/year developer account. **No decision to ship native has been made.**
- **Tracker-initiated operator registration.** Explicitly rejected for the tracker. Registration stays with the assistant bot + approval, or the user on the operator site.
- Other ideas raised in the brainstorm conversation that Kevin did **not** select. This baseline could not re-read that chat transcript from the documentation agent’s session. The Product Manager should recover the unselected list from the original brainstorm turn before treating any of it as a backlog item.

### 7.4 Engineering recommendations to review with the PM (not commitments)

These are challenges and options, not a sprint plan:

- Add a documented research-refresh cadence and a visible “data as of” already in the UI (exists) plus a process to bump it.
- Consider exporting language and a schema changelog in the JSON backup.
- Put tests and research notes in the repository (or a private sibling repo if the raw source extracts should stay unpublished).
- Revisit cash-chip wording for unconfirmed airport cash.
- Revisit shop-override matching (explicit shop aliases, including Chinese names).
- Do not add accounts, cloud sync, or in-app registration without a new architecture and privacy review (§9).

---

## 8. Testing requirements and deployment procedures

### 8.1 Current tests **[IMPLEMENTED]** locally, **not** in the GitHub repo

Harness: `/workspace/japan-tax-free/test-tracker.mjs` (Node, `require` of the IIFEs, then Playwright / Chromium against a local static server).

It already covers, among other things:

- Customs deadline and local date parsing, including leap years
- Totals, upcoming deadlines (skip when refund received)
- v1 JSON import defaults and rejection of invalid JSON
- Grouping totals
- i18n: 離境 wording, no 出發清單 / 出發日期
- Operator dataset required fields, cash chip「唔得」not「唔得現金」
- Search / filter, QR domain matching and non-guessing
- Estimate examples listed in §3.6 and badge-vs-notes wording
- Manual fee % replacing only the shop fee
- Presence of icons and manifest; relative paths; no CDN; no personal test data in shipped files; no passport/card/bank fields
- Cache-bust `?v=6` references
- Safe-area CSS (`env()`, `max()`, `display-mode: standalone`, `simulate-safe-area`)
- Playwright UI: tabs, operators dropdown and filters, add-form helpers, language toggle screenshots, Home Screen / safe-area screenshot

**Testing requirements for any future change:**

1. Run `test-tracker.mjs` (or a repo-hosted successor) and keep the assertions in sync when behaviour is intentionally changed.
2. If CSS, JS or HTML behaviour changes, bump `?v=6` → `?v=7` (or the next integer) on **all** cache-busted assets in `index.html`, and update the tests and README that hard-code the current version.
3. Do not ship passport/card/bank fields. Keep the privacy tests green.
4. Do not add invented fees; extend estimate tests only from **[VERIFIED]** structured data.
5. After UI changes, spot-check iPhone Safari **and** the Home Screen standalone app (safe area, language, tabs). Do not treat the simulator as sufficient for JTF-5.
6. Confirm every intended file is in the GitHub commit before considering the release done (see below).

There is **no** automated test on GitHub Actions today.

### 8.2 Deployment procedure (as actually used)

**Intended model:** edit the static files, commit to `main`, GitHub Pages serves the repo root. No build step.

**Constraint [VERIFIED] from prior engineering work, still in force unless later disproved]:** the GitHub connector available to this bot **cannot push**. Releases have been done by a **signed-in browser** on github.com, uploading files into a commit on `main`.

Practical rules learned the hard way:

1. Upload in **small batches**. Waiting for each batch to finish. A large multi-file upload produced **422** and **400** responses and silently dropped files.
2. After the commit, **open the commit file list** and confirm every intended path is present (HTML, CSS, JS, manifest, icons, `.nojekyll` as needed). If something is missing, a follow-up commit is required.
3. Bump `?v=N` in the same change that alters cached assets.
4. Do not upload Kevin’s `localStorage` export, screenshots of his data, or secrets.
5. After Pages updates, ask Kevin to **pull to refresh** the Home Screen app, or delete the icon and re-add it from Safari, then confirm.

This documentation task **does not upload**. A suggested docs-only commit is in §11 of this file.

### 8.3 Post-deploy verification checklist

- Live HTML still references the intended `?v=N`.
- Operators tab opens, language toggles, add form saves a dummy record **on a private device only** (do not test with real passport data).
- Home Screen icon, name and safe area (JTF-5).
- `Last-Modified` / commit time matches the intended SHA.

---

## 9. Technical concerns to raise with the Product Owner and Product Manager

These are engineering challenges that should be resolved **before** a commercial roadmap or a first development sprint, not after features are already scoped.

1. **Liability for estimates and stale data.** The app prints yen figures labelled 估計. In a personal tool for one informed user, that is acceptable. In a commercial consumer product, a wrong or outdated fee could be treated as advice. Need: a legal/disclaimer review, a research-refresh process, and a clear UX that estimates are not a guarantee (the badge and notes already start this, but they are not a terms of use).

2. **On-device-only data vs a multi-user product.** Cloud sync, accounts, shared trips, or “log in on another phone” would break the current privacy model and create a backend, threat model, and possibly data-residency work. Do not treat sync as a small feature.

3. **No in-app operator registration in the tracker.** Building registration into a commercial app would mean handling passports, payment credentials, 3-D Secure, and operator ToS. That is a different product, with a high compliance cost, and it collides with the vault/assistant model already used for Kevin.

4. **App Store Guideline 4.2.** A thin native shell around this GitHub Pages site is likely to be rejected. A credible native app would need capabilities the website cannot reasonably offer (for example deeper camera/QR integration, notifications for deadlines, or operator workflows that still may be rejected if they are just web views). US$99/year is the least of the costs. Recommendation remains: **Home Screen web app first**; native only with a product reason that is not “wrap the site”.

5. **Operator-data freshness at commercial scale.** There is no government fee table. Shop-level overrides will rot. A consumer product needs either continuous research, a “source opened on [date]” discipline (already started), or a decision to show comparison text **without** numeric estimates.

6. **Single-user UX and copy** (Cantonese-first, Kevin-specific assistant handoff) will not transfer unchanged to a general audience (English-first tourists, Simplified Chinese, Korean, etc.).

7. **Public GitHub hosting** is fine for an empty tool and open documentation. It is not an SLA. Commercial uptime, custom domain, abuse, and trademark (Liquid Glass / iOS look-alike risk, even with the “not Apple branding” note) should be reviewed.

8. **Deployment is manual and brittle** while push access is missing. A commercial cadence needs a proper git remote, protected `main`, and CI before promising frequent operator-data updates.

9. **Do not implement PM requirements blindly** when they would invent a fee, guess a shop’s operator, store secrets in the tracker, skip user approval for a submission, or ship a native wrapper solely to be in the App Store.

---

## 10. Changelog: built vs only discussed

### Built and shipped on `main` (`?v=6`)

- v1 personal purchase log (shop, dates, tax, operator, status, JSON backup, 90-day customs math).
- Operators comparison tab; cache-busting and tab failsafe.
- v2: QR scan + jsQR, operator pre-select, estimates, card vs cash totals, grouping, 離境 checklist, Liquid Glass.
- Language setting, header removed, copy tweaks (唔得, 離境, 估計).
- Flattened layout, Home Screen icons, gear icon, manifest.
- Safe-area padding for standalone / Dynamic Island (device confirmation outstanding).

### Discussed only

- Evolving the personal tool into a **commercially viable consumer product** (this baseline is the first formal step).
- App Store native distribution (advice; no build).
- Tracker-side operator platform registration (rejected for the tracker).
- Unselected brainstorm items (list not reproduced here; recover from the original conversation).

### Out of scope for DISCOVERY-001

Implementing features, changing `?v=`, committing, or uploading to GitHub.

---

## 11. Suggested docs-only GitHub upload (for later; not done in this task)

Do **not** modify application files. Do **not** bump `?v=`. After Product Owner approval, add:

```
docs/DISCOVERY-001-product-baseline.md
docs/EXECUTIVE-SUMMARY.zh-Hant.md
docs/operators-and-sources.md
```

Optional follow-up (separate review): copy `research.md`, `operators.md` and `operator-comparison.md` into `docs/research/`, and consider whether `test-tracker.mjs` belongs in the public repo.

**Proposed README.md addition** (not applied in this task; documentation-only, for a later commit):

```markdown
## Project baseline (DISCOVERY-001)

A product and engineering baseline, including architecture, data model, sources, known limitations and deployment notes, is in [`docs/DISCOVERY-001-product-baseline.md`](docs/DISCOVERY-001-product-baseline.md). A short Traditional Chinese summary is in [`docs/EXECUTIVE-SUMMARY.zh-Hant.md`](docs/EXECUTIVE-SUMMARY.zh-Hant.md).
```

**Suggested commit message:**

```
Add DISCOVERY-001 product baseline documentation

Establish the current product and engineering baseline for the
Japan Tax-Free Tracker without changing application functionality.
```

---

## 12. Gaps this baseline could not close

- Live operator and government pages were **not re-fetched** on 3 Dec 2026; research remains dated 1 Dec 2026, Asia/Tokyo.
- JTF-5 is unconfirmed on the physical iPhone 18 Pro.
- The documentation agent could not search the original chat transcript, so the **unselected brainstorm feature list** is not itemised.
- GitHub Pages **project settings** (custom domain, enforce HTTPS, which branch) were inferred from the public URL and repo layout, not from a settings API.
- Whether residual bilingual strings remain inside operator detail rows after the language switch was not re-audited in a browser for this document.
- `jprefund.jp` / `global-taxfree.jp` QR-domain sourcing, Glory hours conflict, and inclusive day-count for “within N days” remain to be tightened.
- Tests and research files are outside the public repo; this package points to their working-copy paths.

---

*End of DISCOVERY-001 baseline. Application files were not modified.*
