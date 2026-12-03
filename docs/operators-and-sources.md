# Appendix: Tax regulations, operators and sources

Companion to [DISCOVERY-001-product-baseline.md](./DISCOVERY-001-product-baseline.md).

Research was compiled on **1 December 2026, Asia/Tokyo**. This appendix restates facts as they appear in the local research notes and in the structured data shipped with the app (`operators-data.js`). It does **not** re-verify live operator or government pages.

**How to read labels**

- **[VERIFIED]** — stated in a cited source of the type shown, as recorded on 1 Dec 2026. Source types: `[OFFICIAL-GOV]`, `[OP]` (operator or cash-network site/terms), `[STORE]`, `[INDUSTRY]`.
- **[UNVERIFIED / 未確認]** — the source does not state the fact, a third-party figure has not been corroborated, or a flow could not be opened (login wall or failed render).
- **[ASSUMPTION]** — a modelling choice in the tracker, or an inference not explicit in the source.
- **[2ND]** — third-party guide or media. In the tracker UI these appear as 第三方（未確認）. Never treated as confirmed unless an `[OP]`, `[STORE]` or `[OFFICIAL-GOV]` source agrees.

The local research files that this appendix summarises are **not currently in the public GitHub repository**. They live in the engineering working copy:

- `/workspace/japan-tax-free/research.md`
- `/workspace/japan-tax-free/operators.md`
- `/workspace/japan-tax-free/operator-comparison.md`

A future docs-only commit may add them under `docs/research/` after review. Until then, treat this appendix plus `operators-data.js` as the in-repo record.

---

## A. Government rules (shopper side)

Sources are official unless noted. Full URL list is in section E.

### System in force

- **[VERIFIED] [OFFICIAL-GOV]** The refund method (リファンド方式) took effect on **1 November 2026**. Shoppers pay the tax-inclusive price at a tax-free shop. After a customs confirmation at departure, within 90 days of purchase, the shop or its operator refunds the consumption tax. NTA refund-method hub (updates 1 Nov and 13 Nov 2026); Tax Answer No. 6559 (law as of 1 Nov 2026); JTA traveller page.
- **[VERIFIED] [OFFICIAL-GOV]** What matters is the **date of sale** (handover of goods), not the departure date. Sales up to 31 Oct 2026 used the old till exemption. There was no parallel period. (NTA overview Q&A Q8, Q9, Q23.)
- **[UNVERIFIED]** The Japan Customs English page was undated and still used future tense when researched. NTA and JTA pages confirm the rules are in force.
- **Do not cite** https://www.mlit.go.jp/kankocho/tax-free/page01_000113.html — it still described the old consumables cap and packaging rule.

### Eligibility

- **[VERIFIED] [OFFICIAL-GOV]** The purchaser must be a non-resident under the Foreign Exchange Act and fall into an eligible category. Eligible categories themselves did not change in the reform.
- **[VERIFIED] [OFFICIAL-GOV]** **Foreign nationals** qualify with status **Short-Term Stay (短期滞在)**, Diplomat or Official; certain special landing permissions; or US Forces (SOFA) status; and, except diplomats, officials and US Forces, **less than 6 months since entering Japan**.
- **[VERIFIED] [OFFICIAL-GOV]** People with mid/long-term statuses (work, student, spouse, permanent resident and so on), people with an address or residence in Japan, people working at an office in Japan, and people more than 6 months past entry are **not eligible**.
- **[VERIFIED] [OFFICIAL-GOV]** **Japanese nationals** must have lived outside Japan continuously for 2 years or more (counted to the last entry stamp), show the passport plus specified proof, and be less than 6 months into the temporary return. They **cannot** use Visit Japan Web for the online customs check.
- **[VERIFIED] [OFFICIAL-GOV]** Automated immigration gates do not stamp the passport. Travellers may need to ask the officer for the landing stamp after the gate.
- **[ASSUMPTION]** Hong Kong / HKSAR passport holders have no special tax rule. They are treated as foreign nationals. BN(O) passports are **[UNVERIFIED]** (same nationality/status test is an inference).

### Goods, threshold, packaging

- **[VERIFIED] [OFFICIAL-GOV]** Almost all goods bought for export qualify, except gold/platinum bullion and coins and goods already consumption-tax exempt. The old “ordinary daily use” test is abolished. The general-goods vs consumables split, the ¥500,000 consumables cap, and special sealed packaging are abolished.
- **[VERIFIED] [OFFICIAL-GOV]** Minimum: **¥5,000 or more, tax-exclusive, per purchaser, per shop, per day**. Still applied to the pre-tax amount even though the shopper pays tax-inclusive.
- **[VERIFIED] [OFFICIAL-GOV]** Purchases at several shops in a department store or mall can be combined for the ¥5,000 test only at a shared tax-free counter, **on the same day**.
- **[VERIFIED] [OFFICIAL-GOV]** Quantity is limited to what the purchaser can personally carry out. Self-mailing (別送) was abolished on 31 Mar 2025. Shop-arranged direct shipping (直送) is a separate export exemption: no ¥5,000 minimum, no purchaser-eligibility test, no departure check.
- **[VERIFIED] [OFFICIAL-GOV]** Items of ¥1,000,000 or more (tax-exclusive) per unit may need serial-number records and, at customs, a certificate or warranty. Keep goods in the original box or bag so they can be identified.

### At the shop and at departure

- **[VERIFIED] [OFFICIAL-GOV]** Show your own passport (with landing stamp, plus a certificate if Japanese) or a live Visit Japan Web tax-free QR. Pay the tax-inclusive price. The shop transmits the purchase record electronically. Keep the goods, every item on each receipt, the receipts, and the same passport.
- **[VERIFIED] [OFFICIAL-GOV]** The customs check must happen **at departure within 90 days of the purchase date**. Day 1 is the day after purchase: goods bought on 1 Nov are due by **30 Jan** of the next year. Do it **before baggage check-in**. GREEN = done; RED = take the goods to inspection.
- **[VERIFIED] [OFFICIAL-GOV]** Online check via Visit Japan Web is available at Narita, Haneda, Kansai, Chubu, Fukuoka, New Chitose and Naha, for Short-Term Stay, Diplomat and Official holders only, on dedicated departure-lobby Wi-Fi, with a VJW account set up beforehand.
- **[VERIFIED] [OFFICIAL-GOV]** Confirmation is per purchase record (per receipt). If one item is missing, used (for consumables) or self-shipped, the **whole receipt** fails. Used non-consumables can still be confirmed if carried out. If food, drink or cosmetics were used, report at the customs counter; do not use the kiosk.
- **[VERIFIED] [OFFICIAL-GOV]** With a domestic then international connection, do the check at the airport where you leave Japan.
- **[VERIFIED] [OFFICIAL-GOV]** If you do not leave Japan within 90 days or never get the check, there is no refund and no extra charge; the sale stays taxable at the price paid.
- **[VERIFIED] [OFFICIAL-GOV]** Goods confirmed by customs must be exported without delay. Failure without a valid reason can bring immediate tax collection and a criminal offence (up to 1 year or a fine of up to ¥500,000 under Consumption Tax Act art. 65(1)).

### Refunds, operators, fees (government position)

- **[VERIFIED] [OFFICIAL-GOV]** Consumption-tax law sets **no** refund method, timeline or fee. A shop may pay itself or contract an operator. Examples: bank transfer, card, app, or cash at the port after customs confirmation.
- **[VERIFIED] [OFFICIAL-GOV]** There is **no government list or certification** of refund operators. NTA points to the Japan Tax-free Shop Association list and says the state does not certify or guarantee listed companies. TaxFree.jp publishes a longer industry list.
- **[VERIFIED] [OFFICIAL-GOV]** Each shop may use a different operator; the shopper must register with each one. Not all operators support cash. Customs officers cannot answer refund questions. The government charges no fee. If the shopper never registers a method, the shop may still keep its exemption; unrefunded amounts can be kept after a shop-set deadline.
- **[UNVERIFIED] [OFFICIAL-GOV]** No official source sets or caps operator fees or a statutory payout timeline.

---

## B. Airport cash networks

These pay yen cash **after** the customs check, on behalf of listed operators. Their fee is **on top of** any shop or operator fee. **[VERIFIED] [OP]** Haneda Terminal 1 has no tax-refund cash service.

### Cash Japan

| Item | Finding | Label |
|---|---|---|
| Account | No Cash Japan account. Scan or show the same passport used at the shop. Some operators still want “airport cash” chosen first. | [VERIFIED] [OP] |
| Airports | Narita T1/T2/T3; Kansai T1/T2; Kobe T2; Fukuoka International; New Chitose International; Chubu Centrair T1/T2. **Not** Haneda or Naha. | [VERIFIED] [OP] |
| Operators paid | Funds-transfer firms on the 1 Nov 2026 terms: GMO Payment Gateway (J&J / J-TaxRefund), Global Blue TFS Japan, SB Payment Service (JPrefund), IntaSect Communications (InTaxFree). If the operator is not listed, Cash Japan does not pay it. | [VERIFIED] [OP] |
| Fee | **10% of the refund amount the operator instructs**, deducted from the payout. A per-transaction min/max **may** apply; **yen amounts are not stated** in the terms. Amount after the fee is rounded to the nearest ¥50. Yen only. | [VERIFIED] [OP] terms 1 Nov 2026 |
| Limits | Kiosk max **¥100,000** per refund; staffed-counter max **¥2,000,000** per traveller (where a staffed counter exists). | [VERIFIED] [OP] |
| ¥100–¥500 min/max often quoted in media | **[UNVERIFIED] [2ND]** until seen on Cash Japan or an operator page. | |

**Tracker estimate model [ASSUMPTION]:** applies 10% of the remaining refund (after a known shop/operator fee). Does **not** model the unstated yen min/max or the ¥50 rounding.

### Glory Self Tax Refund (Japan Airport Terminal + Glory)

| Item | Finding | Label |
|---|---|---|
| Account | No Glory account. Scan the passport at the machine. You **must register with the refund operator in advance**. | [VERIFIED] [OP] |
| Airports | Haneda T2 and T3 (**after** immigration); Narita T1 and T2 (**before** security); Naha (after immigration). **Not** on Glory’s list: Kansai, Kobe, Fukuoka, New Chitose, Chubu, Haneda T1. | [VERIFIED] [OP] |
| Operators paid | J&J Tax Free, Smart Technologies & Resources (JPrefund), Global Tax Free-Planet, AddSmart, LINKTIVITY, IntaSect. **Global Blue is not on this list.** | [VERIFIED] [OP] |
| Fee | Either **1.1% (tax inclusive) of the pre-tax purchase price**, or a Glory rate applied to the refund left after the operator’s fees. Amounts under ¥100 are dropped (minimum payout ¥100). | [VERIFIED] [OP] terms 1 Nov 2026 |
| Limits | Max **¥1,000,000**; operators may set a lower cap. One passport per transaction. Yen only. | [VERIFIED] [OP] |

**Hours discrepancy (do not invent a resolution):** `operators.md` recorded Haneda T2 as 6:45–25:30; `operator-comparison.md` recorded 6:45–01:30. Narita 6:00–24:00 and Naha 6:45–21:30 appear in both notes. Re-check the Glory page before quoting hours in product copy.

**Tracker estimate model [ASSUMPTION]:** applies 1.1% of pre-tax and marks the result **partial**, because the terms also allow an unstated alternative rate. Does not model the ¥100 drop.

**Narita layout [VERIFIED] [OP-airport]:** Glory is before security; Cash Japan is after security. This is surfaced as an airport note in the tracker.

---

## C. Operators in the tracker comparison tab

The Operators tab ships **13 cards**: 11 refund operators plus the two cash networks. A twelfth purchase-form choice, **Don Quijote/PPIH**, is a store entity (operator itself unconfirmed) used in estimates and deadlines, not as a thirteenth comparison card in the same way — it is in `STORE_OPERATORS`, not `OPERATORS_COMPARISON`.

Purchase-form operator names: J-TaxRefund, Global Blue, PIE VAT, JPrefund, GTF-Planet, Tourego, JapanRefund, WAmazing, InTaxFree, SAMURAI TAX, Ocean, Don Quijote/PPIH, Other.

### 1. J-TaxRefund (J&J Tax Free)

- **Account:** Yes. Email account on j-taxrefund.com; no app. Passport camera scan after the shop has sent the purchase. One passport = one account. **[VERIFIED] [OP]**
- **Cash:** Yes. Cash Japan and Glory both list J&J / GMO. **[VERIFIED] [OP]**
- **General fee:** Set by the shop; no single J&J rate. **[VERIFIED] [OP]** Store example: UNIQLO about **10% of the refund**, register within 180 days. **[VERIFIED] [STORE]** (marked **approx** in estimates). Matsumoto Kiyoshi: a fee is deducted, rate not shown. **[VERIFIED] [STORE]** rate **[UNVERIFIED]**.
- **Card fee:** No separate J&J card-registration fee stated. Visa adds **US$0.70** per refund if the amount after the shop fee is under ¥2,000. No Visa refunds to Canada or Brazil. **[VERIFIED] [OP]** **Not included in yen estimates** (foreign-currency add-on; see baseline §3 and §6).
- **Deadline:** Account, passport check and method within **180 days from the day after purchase**. **[VERIFIED] [OP]** Auto-filled in the form.
- **Timing:** A few weeks to about two months, depending on method. **[VERIFIED] [OP]**
- **CVV:** 3-D Secure required. **[VERIFIED] [OP]** Whether the form also asks for CVV: **[UNVERIFIED] [2ND]** reports yes.
- **Methods:** Card; Alipay; WeChat Pay (up to ¥500,000); bank transfer only for ¥100,000 or more, paid in USD; airport cash. **[VERIFIED] [OP]**
- **Alipay without an account:** not possible on this operator’s published flow (account is required). **[VERIFIED] [OP]** as of the research notes and later product Q&A.
- **Known stores:** UNIQLO, Matsumoto Kiyoshi **[VERIFIED] [STORE]**. Don Quijote / BIC Camera as J&J: **[UNVERIFIED]** by those stores’ official pages.
- **Domains used for QR match:** `j-taxrefund.com`, `j-taxfree.jp` **[VERIFIED]** in research URLs.

### 2. Global Blue (Global Blue TFS Japan)

- **Account:** Same-day store counter at some department stores, and/or later via the Global Blue app or My Purchases. App/web shopper flow was only partly rendered. **[VERIFIED] [STORE]** for counters; app details partly **[UNVERIFIED]**.
- **Cash:** Yes at Cash Japan airports. **Not** on Glory’s list, so not at Haneda or Naha Glory machines. **[VERIFIED] [OP]** If no method is chosen before customs approval, Global Blue treats it as airport cash; uncollected cash is cancelled, with a re-request window of **3 weeks after departure**. **[VERIFIED] [OP terms]** City cash at 11 Yodobashi stores, with a card as guarantee, is documented in terms + store pages; the often-quoted 5% city-cash fee is **[UNVERIFIED] [2ND]**.
- **General fee:** Set per merchant. **No single Global Blue rate.** Takashimaya: **23% of the tax** (21% if pre-tax ≥ ¥1M). **[VERIFIED] [STORE]** Daimaru Shinsaibashi: **up to 2.3% of the pre-tax price** (store states the fee; the page does **not** name Global Blue — operator there is **[2ND]**). Yodobashi and Hankyu rates **[UNVERIFIED]** on store pages.
- **Card fee:** No separate published Global Blue card fee. **[VERIFIED]** absence on terms read.
- **CVV:** Not stated on operator terms. **[UNVERIFIED] [2ND]** reports no CVV (number, name, expiry only).
- **Timing:** Card: standard processing **3 business days** after Global Blue confirms customs approval (merchant terms; not a guarantee). **[VERIFIED] [OP terms]**
- **Domains:** `globalblue.com`.
- **Deadline auto-fill:** none (no single operator registration period in structured data).

### 3. PIE VAT (Pie Systems Japan)

- **Account:** Yes. PIE VAT app, or web. **[VERIFIED] [OP]**
- **Cash:** No cash method listed; not on Cash Japan or Glory lists. **[VERIFIED] [OP]**
- **Fees:** Service fee **1.5%–3.0% of pre-tax**, plus withdrawal fee **0.28%–0.36% of pre-tax**, both deducted from the refund, once per withdrawal. **[VERIFIED] [OP]** Example in the help article: ¥11,000 incl. tax → refund ¥822–¥664. The tracker reproduces this example.
- **Deadline:** Tax-free procedure in the app **must be completed on the day of purchase**. **[VERIFIED] [OP]** Auto-filled as the purchase date.
- **Withdraw within 18 months;** target about 1 month after the withdrawal request. **[VERIFIED] [OP]** help text.
- **CVV:** **[UNVERIFIED] [2ND]** reports yes.
- **Domains:** `pievat.com`, `help.pievat.com`.

### 4. JPrefund (Smart Technologies & Resources)

- **Account:** Yes. jprefund.com; no app. Then register each purchase (QR, 20-digit ID, or date + tax-included total). **[VERIFIED] [OP / INDUSTRY]**
- **Cash:** Yes if “Cash at Airport” is chosen before departure. On both Cash Japan and Glory lists. **[VERIFIED] [OP networks]** ¥100,000-per-trip cash cap: **[UNVERIFIED]** pending a public (non-login) page.
- **Fees:** Processing and remittance fees are deducted; **percentages not on public pages**. **[VERIFIED]** that fees exist; amounts **[UNVERIFIED]**. [2ND] 0–20% plus ~5% remittance is not used in estimates.
- **Deadline:** Apply within **200 days of purchase**. **[VERIFIED] [OP / INDUSTRY]** Auto-filled as purchase date + 200 days. Inclusive vs exclusive counting is an **[ASSUMPTION]** — see baseline §6.
- **CVV / method list:** not fully confirmed on the public homepage (login wall). **[UNVERIFIED]**
- **Domains:** `jprefund.com`, and also `jprefund.jp` in code. `jprefund.jp` was **not found as a shopper URL** in the research notes reviewed for this baseline — treat the extra domain as **[ASSUMPTION] / needs source check**.

### 5. GTF-Planet (Global TaxRefund / Global Tax Free-Planet)

- **Account:** Refund site from the receipt QR; enter passport info exactly as scanned. Hong Kong passports: do not change a scanned nationality code “CHN” to “HKG”. **[VERIFIED] [OP]**
- **Cash:** Cash-refund ATM; Glory lists this operator; **not** on Cash Japan’s terms list. **[VERIFIED] [OP]**
- **Fee amount:** A processing fee applies; amount not stated. **[VERIFIED]** existence; amount **[UNVERIFIED]**
- **Deadline:** Choose a method within **6 months from the day after the Green customs result**. **[VERIFIED] [OP]** **Not auto-filled** (depends on the Green date, which the tracker does not store as a date field).
- **Domains:** `gtf-planet.co.jp`, `jpsmart.gtfetrs.com`, and `global-taxfree.jp`. The last appears in research as an **email** domain; using it as a QR-match host is a **[ASSUMPTION] / needs source check**. Ignore placeholder text on the jpsmart FAQ.

### 6. Tourego (Arrivo)

- **Account:** Procedure on the shopper’s phone; industry list points to getarrivo.co. Shopper sign-up details **[UNVERIFIED]** this research round.
- **Cash / CVV / deadline / card fee as a separate item:** **[UNVERIFIED]**. Not on Cash Japan or Glory lists.
- **Fee:** In principle the tourist pays **1.5% of the tax-free sales amount**; a merchant-pay option exists. **[VERIFIED] [OP]** The tracker treats 1.5% of pre-tax as a known point estimate (it does not model merchant-pay as zero).
- **Domains:** `tourego.com`, `getarrivo.co`.

### 7. JapanRefund (Japan Tax Free Inc.)

- **Account:** Yes. Method is registered **per receipt** and generally **cannot be changed**. **[VERIFIED] [OP]**
- **Cash, fees, CVV, deadline:** **[UNVERIFIED]** on the official guide (varies by shop and method; shown during registration). Not on Cash Japan or Glory public lists. [2ND] “no airport cash” is unconfirmed.
- **Domains:** `refund.jptaxfree.net` only (bare `jptaxfree.net` is not matched).

### 8. WAmazing (Tax Refund Japan) — WAmazing online orders only

This is **not** the in-store operator for ordinary high-street shops. **[VERIFIED] [OP]**

- **Fee:** **20% of the tax-free refund amount**, minimum **¥300**. **[VERIFIED] [OP]**
- **CVV:** Official Traditional Chinese page: do **not** need to enter CVC. **[VERIFIED] [OP]**
- **Cash:** Methods vary by country; not on Cash Japan or Glory lists. Airport cash **[UNVERIFIED]** through those networks.
- **Customs timing note:** WAmazing material counts the 90 days from the **pickup date**. **[VERIFIED] [OP]** The tracker always uses the purchase-date field the user entered — a limitation if pickup and purchase dates differ.
- **Domains:** `wamazing.com`.

### 9. InTaxFree (IntaSect Communications)

- **Cash:** In principle yes; IntaSect is on **both** Cash Japan and Glory lists. **[VERIFIED] [OP]**
- **Account / fees / CVV / shopper flow / deadline:** **[UNVERIFIED]** (merchant page only this round).
- **Domains:** `intapay-payment.intasect.com` only (bare `intasect.com` is not matched).

### 10. SAMURAI TAX (TAIMATSU) via Digital Wallet “TAX REFUND JAPAN”

- **Account:** Email at the shop; a link arrives after a Green result. **[VERIFIED] [OP]**
- **Cash pickup** is listed as a method; **airport kiosk cash** is **[UNVERIFIED]** (not on Cash Japan or Glory lists). The comparison **chip** currently says cash “得 / Yes”, which can be read as airport cash — see baseline §6.
- **Fee:** Digital Wallet overseas remittance **€1 + 0%–5%** of the yen remittance amount. **[VERIFIED] [OP]** The tracker estimates the 0–5% yen range and **does not convert €1 to yen**. Any separate SAMURAI shop fee: **[UNVERIFIED]**.
- **Domains:** `samurai-tax.com`, `digitalwallet.co.jp`.

### 11. Ocean Tax Refund (Ocean Inc.)

- **Account:** Yes. Traveler portal / WeChat / LINE. **[VERIFIED] [OP]**
- **Cash:** Official help: “Ocean currently does not support cash pickup at the airport.” **[VERIFIED] [OP]**
- **Fee:** About **1%–3% of the tax-excluded amount**, unless that record says no processing fee; plus a third-party withdrawal fee whose rate is not stated. **[VERIFIED] [OP]** Estimates use the 1–3% range only and mark **partial**.
- **CVV:** The card must **have** a security code. **[VERIFIED] [OP]** Entering CVV on the form: **[UNVERIFIED]**.
- **Domains:** `ocean.inc`, `app.ocean.inc`, `service.ocean.inc`, `support.ocean.inc`.

### Don Quijote / PPIH (purchase-form entity, not a confirmed TRO name)

- **Refund method confirmed; operator unconfirmed** (often assumed J&J; **[UNVERIFIED]** by the store’s official pages). **[VERIFIED] [STORE]** that PPIH charges **no refund fee of its own**, covers the Visa fee, and uses a 180-day deadline; airport cash still carries a network fee. Do not register Donki purchases on another operator’s site.
- Tracker estimate: shop fee **zero**. Cash-network fees are **not** applied, because the operator is unconfirmed and therefore Cash Japan / Glory lists are not used. **[ASSUMPTION]** consistent with the research rule “never guess the operator”.

---

## D. Facts deliberately not used as confirmed fees

Do not promote these as product fact:

- JPrefund 0–20% processing and ~5% remittance **[2ND]**
- Yodobashi ~2.3% **[2ND]**
- Global Blue city-cash 5% (¥150–¥500) **[2ND]**
- Cash Japan ¥100–¥500 min/max fee **[2ND]**
- Media reports of CVV behaviour, except WAmazing’s official “no CVC” statement and J-TaxRefund’s official 3-D Secure requirement
- Operator used by Don Quijote, BIC Camera, Isetan Mitsukoshi, Seibu Sogo, Sugi, Apple Store Japan, except where a **store** page names the operator or states a fee (Daimaru states a fee but not Global Blue)

Industry lists also name many operators with **no published shopper flow** (BUSICOM, Smaregi, wasabi, AddSmart, Toko OA, and others). They are not in the tracker comparison.

---

## E. Key URLs recorded 1 December 2026, Asia/Tokyo

### Official

- NTA refund-method hub: https://www.nta.go.jp/publication/pamph/shohi/menzei/201805/format/002.htm
- NTA Tax Answer 6559: https://www.nta.go.jp/taxes/shiraberu/taxanswer/shohi/6559.htm
- NTA Q&A overview (revised Nov 2026): https://www.nta.go.jp/publication/pamph/shohi/menzei/201805/pdf/0025012-025_02.pdf
- NTA Q&A detailed (Jul 2026): https://www.nta.go.jp/publication/pamph/shohi/menzei/201805/pdf/0026006-152_01.pdf
- NTA traveller leaflet EN: https://www.nta.go.jp/publication/pamph/shohi/menzei/201805/pdf/0026011-052_01.pdf ; Traditional Chinese: `…/0026011-052_03.pdf`
- NTA “Attention Foreign Tourists” EN: https://www.nta.go.jp/publication/pamph/shohi/menzei/201805/pdf/caution_en.pdf
- NTA online customs verification (VJW): https://www.nta.go.jp/publication/pamph/shohi/menzei/201805/format/002/onlinetetsuzuki.htm
- NTA automated-gate notice: https://www.nta.go.jp/publication/pamph/shohi/menzei/201805/pdf/0021009-040_09.pdf
- Japan Customs: https://www.customs.go.jp/kaigairyoko/taxrefund.htm
- JTA traveller page (JA): https://www.mlit.go.jp/kankocho/tax-free/page01_000001_00021.html
- JTA traveller FAQ (EN): https://www.mlit.go.jp/kankocho/tax-free/page01_000001_00027.html
- JTA refund FAQ: https://www.mlit.go.jp/kankocho/tax-free/page01_000001_00051.html
- JTA shop FAQ (fees): https://www.mlit.go.jp/kankocho/tax-free/page01_000001_00044.html
- JTA eligible-purchaser list: https://www.mlit.go.jp/kankocho/tax-free/content/001981481.pdf
- JTA changes to tax-free goods: https://www.mlit.go.jp/kankocho/tax-free/content/001990234.pdf
- JNTO explainer (20 Jul 2026): https://www.japan.travel/en/us/blog/everything-you-need-to-know-japans-new-tax-free-shopping-system/
- Consumption Tax Act (e-Gov): https://laws.e-gov.go.jp/law/363AC0000000108
- Visit Japan Web guide: https://services.digital.go.jp/visit-japan-web/guide/

### Industry

- Japan Tax-free Shop Association: https://zenmenkyo.jp/refund-top/refund-method/
- Association PDF (13 Nov 2026): https://contents.bownow.jp/files/index/sid_8e9bd4c8e5f435457546
- TaxFree.jp TRO list: https://taxfree.jp/en/tax-refund-operators/

### Networks and operators

- Cash Japan terms: https://www.cashjapan.com/ja/terms-and-conditions/
- Cash Japan locations: https://www.cashjapan.com/get-your-refund/
- Glory Self Tax Refund: https://www.glory.co.jp/selftaxrefund/en/
- Glory terms (1 Nov 2026): https://www.glory.co.jp/files/user/selftaxrefund/pdf/STRterms_EN_20261101.pdf
- J-TaxRefund: https://j-taxrefund.com/ ; https://j-taxfree.jp/service/j-taxrefund/
- UNIQLO fee example: https://faq.uniqlo.com/articles/Knowledge/100015857/
- Global Blue customer services: https://www.globalblue.com/customer-services
- Global Blue merchant terms PDF: https://www.globalblue.com/cms/dam/jcr:c9c69763-988b-4029-be4c-b866a14d6645/Japan-Merchant-Refund-Terms_JP_EN.pdf
- PIE VAT: https://pievat.com/tourists/japan ; https://help.pievat.com/en/articles/17765315-what-fees-apply-when-using-pie-vat-in-japan
- JPrefund: https://jprefund.com/
- GTF-Planet FAQ: https://gtf-planet.co.jp/en/faq/customer/ ; shopper site https://jpsmart.gtfetrs.com/en
- Tourego: https://www.tourego.com/en ; https://getarrivo.co/ja
- JapanRefund: https://refund.jptaxfree.net/ ; https://refund.jptaxfree.net/tax-free-guide
- WAmazing: https://www.wamazing.com/kaimono/how-to-shop ; https://tw.wamazing.com/kaimono/st/japan-taxfree-refund-v2
- InTaxFree: https://intapay-payment.intasect.com/intaxfree-refund
- SAMURAI TAX: https://samurai-tax.com/refund
- Digital Wallet terms: https://digitalwallet.co.jp/trj-terms/en.html
- Ocean help: https://support.ocean.inc/
- Don Quijote / PPIH hub: https://www.ppihgroup.com/qrcode/contact_us/
- Narita airport tax refund: https://www.narita-airport.jp/en/service/exchange/taxrefund/
- Haneda airport tax refund: https://tokyo-haneda.com/en/service/facilities/tax_refund.html
