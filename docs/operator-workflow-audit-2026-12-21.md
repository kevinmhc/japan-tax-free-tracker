# Japan Tax-Free Refund Operator Workflow Audit (18-Point Multilingual Audit)

**Verification Date:** 2026-12-21 (Asia/Tokyo & Asia/Hong_Kong)  
**Scope:** Japan post-1 Nov 2026 Consumption Tax Refund System (リファンド方式) — Comprehensive 18-point workflow audit across all officially listed refund operators, merchant-specific guidance, and airport cash payout networks.  
**Languages Researched:** Japanese (JA), English (EN), Traditional Chinese (ZH-TW) official documentation, production web-app FAQs, and published Terms of Service.  
**Epistemic Tagging:**
- `[OFFICIAL]` — Operator or Japan government (NTA / JTA / Customs / Zenmenkyo) primary documentation, live web-app FAQ/strings, or published Terms of Service.
- `[MERCHANT]` — Retailer-published guidance (e.g., UNIQLO, Don Quijote / PPIH, Matsumoto Kiyoshi).
- `[UNCONFIRMED / UNKNOWN]` — Not published in verified official documentation as of 2026-12-21. Never invented or extrapolated.

---

## 1. Executive Summary & Government Baseline

Under Japan's consumption tax refund system effective **1 November 2026**, shoppers pay the **tax-inclusive** price at participating tax-free shops and receive a refund of the consumption tax equivalent **only after Japan Customs confirms export within 90 days** (counted from the day after purchase) via an airport/seaport customs kiosk or Visit Japan Web (at 7 eligible airports) **before checking baggage** `[OFFICIAL]` ([NTA Refund Method](https://www.nta.go.jp/publication/pamph/shohi/menzei/201805/format/002.htm), [Japan Customs](https://www.customs.go.jp/kaigairyoko/taxrefund.htm), [JTA FAQ](https://www.mlit.go.jp/kankocho/tax-free/page01_000001_00051.html)).

**Core Founder Product Finding Confirmed:** Refund operators do **NOT** share a uniform per-purchase registration model. Our 18-point audit reveals **six distinct operational archetypes**:

1. **Account-First Auto-Linking (Automatic Payout after Customs):** One verified account + passport links purchases across participating merchants automatically without per-receipt registration (**J-TaxRefund**).
2. **Account-First Auto-Linking + Manual Wallet Withdrawal:** Account + passport auto-links purchases across merchants, **but refunds do NOT pay out automatically** — the traveller must manually tap **Withdraw** after customs approval or forfeit the refund (**Ocean Tax Refund**).
3. **Account + Per-Purchase / Per-Receipt Registration (Automatic Payout after Customs):** Account/passport exists, **but each purchase or receipt requires explicit transaction linking or per-receipt refund method selection** (**JPrefund**, **JapanRefund**, **GTF-Planet**).
4. **Same-Day Per-Purchase App Application + Manual Wallet Withdrawal:** Traveller must submit a tax-free application **on the day of purchase** at the store/counter (QR/6-digit code + receipt photo + passport + landing stamp), and then **manually withdraw** from the app wallet after customs (**PIE VAT**).
5. **Conditional / Store-Captured with Post-Departure Fallback (Automatic Payout / Virtual Card):** Store or counter often captures the refund method at purchase; if undesignated, traveller designates online/counter or receives an automatic **virtual prepaid card emailed 3 weeks post-departure** (**Global Blue**).
6. **Platform-Coupled / Post-Customs Email Link / Unverified Shopper Flow:** Coupled to an online shopping platform (**WAmazing**), post-customs email/temporary account remittance (**SAMURAI TAX**), or no complete public shopper workflow published (**Tourego / Arrivo**, **InTaxFree**, **Smaregi**, **AddSmart**, **LINKTIVITY**).
7. **Airport Cash Payout Networks (NOT Registration Operators):** **Cash Japan** and **Glory Self Tax Refund** disburse cash airside/post-customs for participating operators; they do **not** replace operator registration where required.

---

## 2. Critical Disambiguation: J-TaxRefund vs. JPrefund vs. JapanRefund

These three similarly named services are **completely separate legal entities and technical platforms** with fundamentally different traveller workflows `[OFFICIAL]`:

| Dimension | **J-TaxRefund** | **JPrefund** | **JapanRefund** |
|---|---|---|---|
| **Operating Entity** | J&J Tax Free Corp. (Funds transfer: GMO Payment Gateway, Inc.) `[OFFICIAL]` | Smart Technologies & Resources Inc. / SmartDetax (Funds transfer: SB Payment Service Corp.) `[OFFICIAL]` | Japan Tax Free, Inc. (PSPs incl. Digital Wallet / Dataway) `[OFFICIAL]` |
| **Official Portal URL** | `https://j-taxrefund.com/` `[OFFICIAL]` | `https://jprefund.com/` `[OFFICIAL]` | `https://refund.jptaxfree.net/` `[OFFICIAL]` |
| **Account Model** | 1 email/password account per passport; reused across all J&J shops `[OFFICIAL]` | 1 email/password account per passport (prohibits multiple accounts) `[OFFICIAL]` | Email OTP login + passport/DOB verification `[OFFICIAL]` |
| **Per-Purchase Action Required?** | **No repeated registration** once identity-verified & refund method set (verify purchase appears) `[OFFICIAL]` | **Yes (hybrid):** Step 3 registers each purchase via QR / 20-digit ID / date+amount (ToS Art. 4(5) notes system *may* also auto-display eligible records) `[OFFICIAL]` | **Yes (per-receipt method):** Must select a refund method **for each receipt** on the dashboard; generally immutable once set `[OFFICIAL]` |
| **Registration Deadline** | **180 days** from day after purchase `[OFFICIAL]` | **200 days** from purchase date `[OFFICIAL]` | `[UNCONFIRMED / UNKNOWN]` (app has expiry status; exact days not publicly stated) |
| **Passport Renewal Rule** | **Cannot update** existing account — must create a **new account** at `/welcome` `[OFFICIAL]` | Can **check & correct** passport info in Purchaser Information menu, then re-register transaction `[OFFICIAL]` | `[UNCONFIRMED / UNKNOWN]` |
| **Account Inactivity Expiry** | **2 years** from last login (auto-deleted) `[OFFICIAL]` | `[UNCONFIRMED / UNKNOWN]` | `[UNCONFIRMED / UNKNOWN]` |

---

## 3. Master Workflow Archetype Classification

| Archetype | Operators | Account Persists Across Trips? | Auto-Links Across Merchants? | Per-Purchase / Per-Receipt Action? | Auto-Payout After Customs? |
|---|---|---|---|---|---|
| **A. Account-First Auto-Linking (Auto-Payout)** | **J-TaxRefund** (incl. Don Quijote/PPIH, UNIQLO, Matsumoto Kiyoshi) | Yes (2-yr inactivity expiry) | Yes (1 passport = 1 account) | No (verify purchase appears; separate bank setup if refund >¥1M) | Yes (except airport cash pickup) |
| **B. Account-First Auto-Linking + Manual Withdrawal** | **Ocean Tax Refund** | Yes (inactivity expiry unconfirmed) | Yes (1 passport = 1 account; matching may take time) | Usually no (some stores may ask to scan QR) | **No — Manual Withdraw required within 180d of customs** |
| **C. Account / Passport Lookup + Per-Transaction Action** | **JPrefund**, **JapanRefund**, **GTF-Planet** | JPrefund: Yes; JapanRefund: OTP-based; GTF: Passport lookup | JPrefund: Yes (same account); JapanRefund/GTF: By passport | **Yes** (JPrefund: register purchase; JapanRefund: method per receipt; GTF: select method per history/receipt) | Yes (once method selected; cash requires airport machine) |
| **D. Same-Day Per-Purchase App + Manual Withdrawal** | **PIE VAT** | Yes (Apple/Google/Email) | Account persists, **no auto-link** | **Yes — Same-day** store/counter QR + receipt/passport/stamp photos | **No — Manual Withdraw required within 18 months** |
| **E. Store-Captured / Conditional + Post-Departure Fallback** | **Global Blue** | Optional (GB account / web form) | Store/counter per transaction | Conditional (if not designated at store, designate online/counter; auto virtual card at 3 wks) | Yes (card ~3 bus. days; wallet immediate; cash at airport) |
| **F. Platform-Coupled / Post-Customs / Unverified** | **WAmazing**, **SAMURAI TAX**, **Tourego**, **InTaxFree**, **Smaregi**, **AddSmart**, **LINKTIVITY** | WAmazing: Yes (WAmazing account); SAMURAI: Temporary account; Others: Unconfirmed | WAmazing: WAmazing orders only; Others: Unconfirmed | WAmazing: Per order after pickup; SAMURAI: Email link/temp account; Others: Check receipt QR | SAMURAI: Within 24h of shop deposit; Others: Unconfirmed |
| **G. Airport Cash Payout Networks** | **Cash Japan**, **Glory Self Tax Refund** | N/A (payout network only) | N/A | Scan passport at airport kiosk/counter after customs GREEN | Instant JPY cash at airport (operator pre-registration may still be required) |

---

## 4. Operator-by-Operator 18-Point Research Matrix

### 4.1 J-TaxRefund (J&J Tax Free Corp.)

**Archetype:** A — Account-First Auto-Linking (Auto-Payout)  
**Funds Transfer Operator:** GMO Payment Gateway, Inc. `[OFFICIAL]` ([taxfree.jp](https://taxfree.jp/en/tax-refund-operators/))  
**Primary Sources Verified (2026-12-21):**
- `https://j-taxrefund.com/` (production web-app EN/JA/ZH FAQ & Terms strings) `[OFFICIAL]`
- `https://j-taxfree.jp/service/j-taxrefund/` & `https://j-taxfree.jp/faq/` `[OFFICIAL]`
- `https://www.donki.com/en/j-tax-refund/`, `https://www.donki.com/service/j-tax-refund/`, `https://qa.ppih.co.jp/?site_domain=donki` `[MERCHANT]`
- `https://en.matsumotokiyoshi.net/tax-free` `[MERCHANT]`
- `https://faq.uniqlo.com/articles/Knowledge/100015857/` (Note: direct HTTP fetch returned Akamai 403 Access Denied; merchant usage of J-TaxRefund confirmed via Founder verification & public merchant citations `[MERCHANT]`)

| # | Criterion | Verified Finding & Tag | Supporting Evidence / Quote |
|---|---|---|---|
| 1 | **Account creation** | Required (web-only, no dedicated app). Email address + password (12–32 chars, upper/lower/digits). `[OFFICIAL]` | *"An email address is required to create an account... dedicated app installation is not required; web-based service."* (`j-taxrefund.com` FAQ; `j-taxfree.jp/service/j-taxrefund/` [JA/EN]) |
| 2 | **Passport identity verification** | Required via smartphone camera scan of passport photo page (MRZ/auto-read + user confirmation). Must be done **after** a store transmits a tax-free purchase record. `[OFFICIAL]` | *"Once the camera starts up, display the photo page of your passport... Have you purchased tax-free items yet? Complete the in-store tax-free process first. Refunds will not be issued unless identity verification is completed."* (`j-taxrefund.com` FAQ [EN]) |
| 3 | **Automatic purchase linking** | **Yes.** Once identity-verified, eligible J-TaxRefund purchases match automatically by passport number. `[OFFICIAL]` | *"With J-TaxRefund, one account can be used at all participating stores. Your passport information can only be linked to one account."* (`j-taxrefund.com` FAQ [EN]) |
| 4 | **Cross-merchant linking** | **Yes.** Single account works across all participating J-TaxRefund merchants (e.g., UNIQLO, Don Quijote/PPIH, Matsumoto Kiyoshi). Creating a new account per store causes an error. `[OFFICIAL]` | *"Creating a new account for each store may result in an error. If you are already registered, please log in to your existing account."* (`j-taxrefund.com` FAQ [EN]) |
| 5 | **Persists across trips** | **Yes**, subject to 2-year inactivity expiry and unchanged passport. `[OFFICIAL]` | *"The validity period of an account is two years from the last login date."* (`j-taxrefund.com` FAQ [EN]) |
| 6 | **Per-purchase registration?** | **No.** Once account + passport verification + refund method are complete, subsequent purchases do not require re-registration. Travellers should still verify each purchase appears on the Home screen before customs. `[OFFICIAL]` `[MERCHANT]` | *"Please make sure that your purchase history is displayed correctly on J-TaxRefund before undergoing customs inspection."* (`en.matsumotokiyoshi.net/tax-free` [EN]) |
| 7 | **Per-receipt refund method?** | **No.** One account-level refund method applies (changeable via Menu → My Account → Refund Method → Reset). **Exception:** refunds **over ¥1,000,000** require registering a separate bank account. `[OFFICIAL]` | *"This account must be registered separately from the refund method for refunds of ¥1 million or less."* (`j-taxrefund.com` app strings [EN]) |
| 8 | **Refund destination persists?** | **Yes**, persists on the account until changed or reset. `[OFFICIAL]` | Menu → My Account → Refund Method → Reset refund method. (`j-taxrefund.com` FAQ [EN]) |
| 9 | **Auto-processes after customs?** | **Yes.** Refund processing starts automatically after customs export confirmation (GREEN). `[OFFICIAL]` | *"訪日客が税関による持ち出し確認を受けた後に、返金手続きが開始されます。"* (`j-taxfree.jp/service/j-taxrefund/` [JA]) |
| 10 | **Manual withdrawal required?** | **No** for cashless methods. (Airport cash requires visiting a Cash Japan or Glory kiosk/counter post-customs.) `[OFFICIAL]` | FAQ states processing takes *"from a few weeks to about two months"* automatically once 3 steps + customs are complete. (`j-taxrefund.com` [EN]) |
| 11 | **Card vs. Cash vs. E-wallet / Bank** | Credit/Debit/Prepaid Card (3-D Secure required; Visa +US$0.70 if net refund <¥2,000; no Canada/Brazil Visa), Alipay, WeChat Pay (max ¥500,000), Bank Transfer (¥100,000+ only, remitted in **USD** via Nium Pte. Ltd. FX rate; separate registration if >¥1M), Airport Cash (Cash Japan +10% fee or Glory +1.1% fee). Shop-set processing fee deducted first. `[OFFICIAL]` | *"Refunds via WeChat Pay are available for amounts up to 500,000 yen, and Bank Transfer is available for refunds of 100,000 yen or more... bank transfers, funds will be remitted in USD regardless of the recipient account's currency."* (`j-taxrefund.com` FAQ [EN]) |
| 12 | **Account validity & inactivity expiry** | **2 years** from last login date; automatically deleted if no login for 2 years. Deleting an account before refund completion suspends processing until recreated. `[OFFICIAL]` | *"The validity period of an account is two years from the last login date. Please note that if you do not log in to J-TaxRefund at all for two years, the account will be automatically deleted."* (`j-taxrefund.com` FAQ [EN]) |
| 13 | **Passport renewal / replacement** | **Cannot update** passport on existing account. Must create a **brand-new account** at `https://j-taxrefund.com/welcome` ("Never Used Before") and verify with the new passport. `[OFFICIAL]` | *"If your passport information has changed, the information on your existing account cannot be updated... Access https://j-taxrefund.com/welcome -> Click 'Never Used Before'..."* (`j-taxrefund.com` FAQ [EN]) |
| 14 | **Missing transaction recovery** | 1) Confirm no duplicate account; 2) Wait 5–10 minutes for data sync; 3) Check Name order (`LAST FIRST MIDDLE`) & Nationality; 4) Contact the **store directly** if store mis-keyed passport data. `[OFFICIAL]` | *"Wait 5–10 minutes and try again... If you still cannot complete verification, the passport information registered by the store may be incorrect. Please contact the store directly."* (`j-taxrefund.com` FAQ [EN]) |
| 15 | **Registration & refund deadlines** | **180 days** starting from the day after purchase date to complete account creation, passport verification, and refund method setup. Customs remains **90 days** from day after purchase. Payout ETA: few weeks to ~2 months. `[OFFICIAL]` | *"Refund processing will not begin unless these procedures are completed within 180 days starting from the day after the date of purchase."* (`j-taxrefund.com` FAQ [EN]) |
| 16 | **Merchant-specific exceptions** | **Don Quijote / PPIH** officially uses J-TaxRefund (`donki.com/en/j-tax-refund/`), charges ¥0 PPIH fee (airport cash fee still applies), 180-day deadline `[MERCHANT]`. **UNIQLO** uses J-TaxRefund (merchant fee ~10% of refund reported; direct FAQ fetch blocked by Akamai 403) `[MERCHANT]`. **Matsumoto Kiyoshi** uses J-TaxRefund, deducts a service fee, warns to verify history before customs `[MERCHANT]`. | `donki.com/en/j-tax-refund/`, `en.matsumotokiyoshi.net/tax-free`, `faq.uniqlo.com/articles/Knowledge/100015857/` |
| 17 | **Official links (typed)** | **Account/Portal:** `https://j-taxrefund.com/` (HTTP 200) · **New Account/Passport Change:** `https://j-taxrefund.com/welcome` · **Transaction QR:** Store/receipt QR · **Info/Merchant:** `https://j-taxfree.jp/service/j-taxrefund/` (HTTP 200) `[OFFICIAL]` | Verified live 2026-12-21. |
| 18 | **Status tracking & support** | Status shown on **Home screen** after login. Support via **in-portal Menu → Contact Us** (enter nationality & passport number). Email sender: `no-reply@j-taxrefund.com`. `[OFFICIAL]` | *"You can check it on the Home screen displayed after logging in."* (`j-taxrefund.com` FAQ [EN]) |

---

### 4.2 JPrefund (Smart Technologies & Resources Inc. / SmartDetax)

**Archetype:** C — Account + Per-Transaction Registration (Hybrid Auto-Display Possible)  
**Funds Transfer Operator:** SB Payment Service Corp. `[OFFICIAL]` ([taxfree.jp](https://taxfree.jp/en/tax-refund-operators/))  
**Primary Sources Verified (2026-12-21):**
- `https://jprefund.com/` (live landing page + production app EN/JA FAQ & Terms of Service strings) `[OFFICIAL]`
- `https://zenmenkyo.jp/refund-top/refund-method/` & `https://taxfree.jp/en/tax-refund-operators/` `[OFFICIAL]`

| # | Criterion | Verified Finding & Tag | Supporting Evidence / Quote |
|---|---|---|---|
| 1 | **Account creation** | Required. Email address + password at `jprefund.com`. **Multiple accounts prohibited** (ToS Art. 3(3)). Minors (<18) need guardian consent and must still use their own account/passport. `[OFFICIAL]` | *"STEP1 Sign Up: Register with your email address and password... A User may not register multiple Accounts."* (`jprefund.com` & ToS [EN]) |
| 2 | **Passport identity verification** | Required: passport info, **passport photo page scan**, **selfie image**, and contact info (ToS Art. 3(1)). Name on refund account must match passport name. `[OFFICIAL]` | *"entering or uploading passport information, a passport image, a selfie image and other information specified by the Company."* (`jprefund.com` ToS [EN]) |
| 3 | **Automatic purchase linking** | **Hybrid / Not guaranteed.** Standard flow (Step 3) requires registering each purchase via QR / 20-digit Transaction ID / purchase date + tax-included total. However, ToS Art. 4(5) states JPrefund **may** match and display eligible records without Transaction Code entry. `[OFFICIAL]` | *"STEP3 Register Purchase Records... [ToS Art. 4(5)] the Company may compare Tax-Free Purchase record data received from Merchants... and may display eligible Tax-Free Purchase transactions on the User's screen without requiring the User to enter a Transaction Code."* (`jprefund.com` [EN]) |
| 4 | **Cross-merchant linking** | **Yes** (single JPrefund account covers all JPrefund participating merchants; duplicate passport on another account is blocked). `[OFFICIAL]` | *"This purchase is registered to another JPrefund account with the same passport. Please log in with the account you created before."* (`jprefund.com` app strings [EN]) |
| 5 | **Persists across trips** | **Yes.** Account and Purchaser Information persist across trips (users are instructed to log in to their existing account). `[OFFICIAL]` | *"If you already have an account, simply log in to get started."* (`jprefund.com` [EN]) |
| 6 | **Per-purchase registration?** | **Yes (default workflow).** Travellers should register (or verify auto-displayed) every purchase record in Step 3. `[OFFICIAL]` | *"When shopping at JPrefund participating stores, don't forget to register your purchase record!"* (`jprefund.com` [EN]) |
| 7 | **Per-receipt refund method?** | Account-level preferred refund method in Step 2, **except** selecting **"Cash at Airport"** locks that purchase to airport cash and **cannot be changed** to an in-app refund method. `[OFFICIAL]` | *"Please receive this purchase in cash at the airport counter (it cannot be changed to a refund method in the app)."* (`jprefund.com` app strings [EN]) |
| 8 | **Refund destination persists?** | **Yes** for non-cash default method; changeable if remittance fails ("We regret to inform you that your refund request was unsuccessful. Please change your refund method and try again."). `[OFFICIAL]` | `jprefund.com` app strings [EN]. |
| 9 | **Auto-processes after customs?** | **Yes**, once Steps 1–3 and customs confirmation are complete. `[OFFICIAL]` | *"STEP4 Wait for Your Refund: Once you complete Steps 1-3 above, the tax-free store will begin preparing your refund."* (`jprefund.com` [EN]) |
| 10 | **Manual withdrawal required?** | **No** for cashless methods (airport cash requires visiting Cash Japan or Glory at airport). `[OFFICIAL]` | `jprefund.com` [EN]. |
| 11 | **Card vs. Cash vs. E-wallet / Bank** | Card / payment apps / bank transfer / Airport Cash (Cash Japan: 10% of refund, min ¥100 / max ¥500, 50-yen rounding; Glory: 1.1% of tax-excl. amount, 100-yen coin minimum). JPrefund fees: **A. Processing Fee** (0–20% of tax, store-dependent), **B. Transaction Fee** (USD 0–2 or 0–5% of tax), **D. Intermediary Remittance Fee** (typically 5% card/app, 1–5% + fixed for bank). Some stores cover A & B. `[OFFICIAL]` | Exact fee breakdown published in `jprefund.com` FAQ strings [EN]. |
| 12 | **Account validity & inactivity expiry** | `[UNCONFIRMED / UNKNOWN]` — No inactivity auto-deletion period stated in published ToS/FAQ. Manual account deletion offers option to **"Detach [unremitted purchases] and delete my account"** so they can be re-registered on a new account. `[OFFICIAL]` | *"Purchase records that have not yet been remitted can be detached from this account when you delete it."* (`jprefund.com` app strings [EN]) |
| 13 | **Passport renewal / replacement** | **Editable in-account.** Users can check & correct passport number/nationality in the **Purchaser Information** menu, then re-register the transaction. `[OFFICIAL]` | *"Please also check whether your passport number changed because your passport was renewed or reissued. Check and correct passport information -> After correcting it, please register this transaction again."* (`jprefund.com` app strings [EN]) |
| 14 | **Missing transaction recovery** | Try all 3 registration methods (store QR, 20-digit Transaction ID on slip/receipt, or Purchase Date + Tax-Included Total excluding shipping/fees). Wait up to **24 hours** for store transmission; if still missing after ~24h, contact support via inquiry form. `[OFFICIAL]` | *"If it can't be found after about 24 hours, please contact us."* (`jprefund.com` app strings [EN]) |
| 15 | **Registration & refund deadlines** | **200 days** from the date of purchase to submit refund information via JPrefund (ToS Art. 4(2)). Customs remains **90 days**. `[OFFICIAL]` | *"A User may submit information under Paragraph 1 within 200 days from the date of the relevant Tax-Free Purchase."* (`jprefund.com` ToS [EN]) |
| 16 | **Merchant-specific exceptions** | Some stores do not support searching by receipt code (must use JPrefund QR / 20-digit slip or date+amount). Some stores cover Processing & Transaction fees. `[OFFICIAL]` | `jprefund.com` app strings [EN]. |
| 17 | **Official links (typed)** | **Account/Portal:** `https://jprefund.com/` (HTTP 200) · **Transaction QR:** Store QR / 20-digit Transaction ID slip `[OFFICIAL]` | Verified live 2026-12-21. |
| 18 | **Status tracking & support** | Status tracked on `jprefund.com` dashboard. Support via **in-site inquiry form** / chat ("Ask via Chat") and `jprefund@smartdetax.com` (Privacy inquiries: Weekdays 10:00–17:00 JST). `[OFFICIAL]` | `jprefund.com` & `taxfree.jp` [EN]. |

---

### 4.3 JapanRefund (Japan Tax Free, Inc.)

**Archetype:** C — Passport/Email Verification + **Per-Receipt Refund Method Registration**  
**Primary Sources Verified (2026-12-21):**
- `https://refund.jptaxfree.net/` (production Traveler App strings & Terms of Service) `[OFFICIAL]`
- `https://refund.jptaxfree.net/tax-free-guide` `[OFFICIAL]`

| # | Criterion | Verified Finding & Tag | Supporting Evidence / Quote |
|---|---|---|---|
| 1 | **Account creation** | Passwordless **Email OTP** (6-digit one-time code) + identity verification (passport number & date of birth, or receipt ID & purchase date). `[OFFICIAL]` | *"Enter your registered email. We will send a one-time code (OTP)... Complete passport and email verification."* (`refund.jptaxfree.net` [EN]) |
| 2 | **Passport identity verification** | Required: passport number + date of birth (or receipt ID + purchase date for lookup). Some PSP refund methods also require a separate identity check on the PSP's screen (e.g., Digital Wallet / passkey-capable Chrome/Safari). `[OFFICIAL]` | *"Article 2 (Identity Verification): Identity verification using passport information is required... Please continue your identity check and refund method registration on the Digital Wallet screen."* (`refund.jptaxfree.net` [EN]) |
| 3 | **Automatic purchase linking** | **Partial / Lookup-based.** After passport + email verification, receipts appear on the dashboard (or can be linked by scanning the receipt QR code). However, **appearing ≠ registered** — each receipt still requires refund method registration. `[OFFICIAL]` | *"Complete passport and email verification, then check that your receipts appear. Register a method for each receipt."* (`refund.jptaxfree.net/tax-free-guide` [EN]) |
| 4 | **Cross-merchant linking** | **Yes** (dashboard lists JapanRefund receipts linked to passport/email, with available methods/fees varying by shop). `[OFFICIAL]` | *"Available methods, fees and payment times vary by shop and refund method."* (`refund.jptaxfree.net/tax-free-guide` [EN]) |
| 5 | **Persists across trips** | Email + passport lookup works across sessions; formal multi-trip account persistence rules are `[UNCONFIRMED / UNKNOWN]`. | Email can be changed via OTP verification in-app. (`refund.jptaxfree.net` [EN]) |
| 6 | **Per-purchase registration?** | **Yes — per receipt.** Every receipt requires selecting and registering a refund method. `[OFFICIAL]` | *"Some purchases still need a refund method. Choose a method from the list below."* (`refund.jptaxfree.net` [EN]) |
| 7 | **Per-receipt refund method?** | **YES — explicitly required per receipt**, and **generally cannot be changed** after selection. `[OFFICIAL]` | *"2. Register a method for each receipt... Once registered, the refund method generally cannot be changed."* (`refund.jptaxfree.net/tax-free-guide` [EN]) |
| 8 | **Refund destination persists?** | **No** (user chooses an available method per receipt and completes PSP registration where required). `[OFFICIAL]` | *"Compare fees, then choose your preferred method... * As a rule, this cannot be changed after selection."* (`refund.jptaxfree.net` [EN]) |
| 9 | **Auto-processes after customs?** | **Yes**, once the per-receipt method is registered and customs GREEN is confirmed (processed by the selected PSP). Note: ToS also mentions *instant refunds* where advance refunds may be reclaimed if customs fails. `[OFFICIAL]` | *"Refund is confirmed upon completion of customs clearance (GREEN) at departure... For instant refunds, if customs confirmation is not completed within the deadline, the advance refund amount may be reclaimed."* (`refund.jptaxfree.net` [EN]) |
| 10 | **Manual withdrawal required?** | **No** (PSP remits automatically after customs confirmation). `[OFFICIAL]` | `refund.jptaxfree.net` [EN]. |
| 11 | **Card vs. Cash vs. E-wallet / Bank** | Available methods, fees, and payout times vary by shop and PSP (includes card registration via Dataway/PSP callback and wallet verification via Digital Wallet/passkeys). Airport cash availability: `[UNCONFIRMED / UNKNOWN]` (not listed on Cash Japan or Glory). | `refund.jptaxfree.net` [EN]. |
| 12 | **Account validity & inactivity expiry** | `[UNCONFIRMED / UNKNOWN]` — Not stated in published ToS/guide. | Checked `refund.jptaxfree.net` bundle 2026-12-21. |
| 13 | **Passport renewal / replacement** | `[UNCONFIRMED / UNKNOWN]` — Not stated. Receipts match by passport number + DOB (or receipt ID + purchase date). | `refund.jptaxfree.net` [EN]. |
| 14 | **Missing transaction recovery** | Re-scan receipt QR (if QR expired, ask store for a new QR), or log in with passport number + DOB, or verify using **Receipt ID + Purchase Date**, or contact in-app support. `[OFFICIAL]` | *"You can also verify using your receipt ID and purchase date instead of a passport... This receipt QR code is invalid or expired. Ask the store for a new QR code."* (`refund.jptaxfree.net` [EN]) |
| 15 | **Registration & refund deadlines** | `[UNCONFIRMED / UNKNOWN]` — App has a *"Refund application deadline passed / This refund procedure has expired"* state, but exact number of days is not publicly published. Customs remains **90 days**. | `refund.jptaxfree.net` [EN]. |
| 16 | **Merchant-specific exceptions** | Available refund methods, fees, and instant-refund availability vary per participating shop. `[OFFICIAL]` | `refund.jptaxfree.net/tax-free-guide` [EN]. |
| 17 | **Official links (typed)** | **Account/Portal:** `https://refund.jptaxfree.net/` (HTTP 200) · **Info Guide:** `https://refund.jptaxfree.net/tax-free-guide` (HTTP 200) · **Transaction QR:** Store/receipt QR `[OFFICIAL]` | Verified live 2026-12-21. |
| 18 | **Status tracking & support** | Per-receipt progress on JapanRefund dashboard. In-app support form / email (EN / 中文 / 한국어); advises not to send passport/card numbers or attachments. `[OFFICIAL]` | `refund.jptaxfree.net` [EN]. |

---

### 4.4 Global Blue (Global Blue TFS Japan Co., Ltd.)

**Archetype:** E — Conditional / Store-Captured with Post-Departure Fallback  
**Primary Sources Verified (2026-12-21):**
- `https://www.globalblue.com/en/shoppers/legal-information/tfs-terms-conditions` (Japan Addendum, effective 1 Nov 2026) `[OFFICIAL]`
- `https://www.globalblue.com/cms/dam/jcr:c9c69763-988b-4029-be4c-b866a14d6645/Japan-Merchant-Refund-Terms_JP_EN.pdf` (Oct 26, 2026) `[OFFICIAL]`
- `https://www.globalblue.com/en/shoppers/how-to-shop-tax-free/destinations/japan` `[OFFICIAL]`
- `https://cs.globalblue.com/s/update-your-refund-method?language=en_US` & `https://www.globalblue.com/customer-services` `[OFFICIAL]`

| # | Criterion | Verified Finding & Tag | Supporting Evidence / Quote |
|---|---|---|---|
| 1 | **Account creation** | **Optional / Conditional.** Not mandatory to receive a refund if method is captured at the store/counter or via airport cash; Global Blue Shopper Account / web service can be used to manage/designate methods or track refunds. `[OFFICIAL]` | Japan Addendum & Merchant Refund Terms Art. 3(1)–(2) [EN]. |
| 2 | **Passport identity verification** | Passport verified at the store/counter at purchase (and at airport counter for cash). Online method reissue requires DOC-ID + passport/ID copy. `[OFFICIAL]` | `cs.globalblue.com/s/update-your-refund-method` [EN]. |
| 3 | **Automatic purchase linking** | Store/counter captures Tax Free Form + refund method per transaction. Global Blue's Japan Addendum does **not** state automatic passport-based cross-store linking without store capture or Global Blue Shopper ID/Digital Barcode. `[UNCONFIRMED / UNKNOWN]` for automatic passport-only linking in Japan. | Merchant Refund Terms Art. 3(1): *"The Merchant shall, at the Merchant's store, obtain from the Eligible Shopper the designation of one of the refund methods..."* [EN]. |
| 4 | **Cross-merchant linking** | `[UNCONFIRMED / UNKNOWN]` for Japan 2026 auto-linking; each merchant issues its own instruction to GB (max ¥80M per transaction). | Merchant Refund Terms Art. 3(3) [EN]. |
| 5 | **Persists across trips** | Global Blue Shopper Account persists across trips globally; Japan-specific per-transaction merchant instructions still apply. `[OFFICIAL]` | `globalblue.com` [EN]. |
| 6 | **Per-purchase registration?** | **Conditional:** If designated at the store/tax-free counter (card, wallet, or airport cash), **no separate online registration needed**. If not designated at store, GB obtains designation via web/counter (or auto-issues virtual prepaid card 3 weeks post-departure). `[OFFICIAL]` | Japan Addendum Art. 3–4 [EN]. |
| 7 | **Per-receipt refund method?** | **Yes** (designated per Tax Free Form at store/counter or via GB web service post-departure). `[OFFICIAL]` | Merchant Refund Terms Art. 3(1)–(2) [EN]. |
| 8 | **Refund destination persists?** | Store designates per transaction; if user holds a GB Shopper Account with saved card, merchant capture may reuse it if scanned, otherwise per-transaction. `[UNCONFIRMED / UNKNOWN]` for mandatory persistence in Japan. | Merchant Refund Terms Art. 3(1) [EN]. |
| 9 | **Auto-processes after customs?** | **Yes** for card (**3 business days** from GB confirming customs approval) and digital wallet (**immediate** upon GB confirming customs approval). Also supports **Early Refund Service** (prior to customs) at participating merchants. `[OFFICIAL]` | Merchant Refund Terms Art. 3(2) & Art. 4 [EN]. |
| 10 | **Manual withdrawal required?** | **No** for card/wallet/virtual prepaid card. **Yes (in-person)** only if collecting airport/city cash. `[OFFICIAL]` | Merchant Refund Terms Art. 3(2) [EN]. |
| 11 | **Card vs. Cash vs. E-wallet / Bank** | (i) Credit card: 3 business days; (ii) Digital wallet: immediate; (iii) Airport cash (via GB / Cash Japan — **NOT Glory**): immediate at counter; (iv) **Virtual prepaid card**: emailed **3 weeks after departure** if no method designated & cash not collected. Fees set per merchant (e.g., Takashimaya/Daimaru department store schedules). `[OFFICIAL]` | Japan Addendum Art. 4; Merchant Refund Terms Art. 3(1)–(6) [EN]. |
| 12 | **Account validity & inactivity expiry** | Claim right expires **3 months** from Customs validation date (if no method designated, no counter claim, and virtual prepaid card delivery fails). Account inactivity expiry: `[UNCONFIRMED / UNKNOWN]`. `[OFFICIAL]` | Japan Addendum Art. 2 & 5 [EN]. |
| 13 | **Passport renewal / replacement** | `[UNCONFIRMED / UNKNOWN]` — Claims tie to the DOC-ID and passport used at purchase. | `cs.globalblue.com` [EN]. |
| 14 | **Missing transaction recovery** | Use Global Blue Refund Tracker with DOC-ID, or submit Contact Us / Update Your Refund Method web form (for "Payment rejected" / "Payment stopped") with DOC-ID + passport copy. `[OFFICIAL]` | `cs.globalblue.com/s/update-your-refund-method` [EN]. |
| 15 | **Registration & refund deadlines** | Customs: **90 days** from purchase. Claim right valid **3 months from Customs validation**. If undesignated at **3 weeks post-departure**, virtual prepaid card is auto-emailed. `[OFFICIAL]` | Japan Addendum Art. 1–5 [EN]. |
| 16 | **Merchant-specific exceptions** | Department stores (e.g., Takashimaya, Daimaru) often process same-day at in-store Global Blue counters and set their own refund fee tables; some offer **Early Refund Service** (cash-back prior to customs). `[OFFICIAL]` | Merchant Refund Terms Art. 1 & 4 [EN]. |
| 17 | **Official links (typed)** | **Info:** `https://www.globalblue.com/en/shoppers/how-to-shop-tax-free/destinations/japan` (HTTP 200) · **Legal/Japan Addendum:** `https://www.globalblue.com/en/shoppers/legal-information/tfs-terms-conditions` · **Support/Reissue:** `https://cs.globalblue.com/s/?language=en_US` & `https://cs.globalblue.com/s/update-your-refund-method?language=en_US` · **Transaction QR:** Store/counter receipt QR `[OFFICIAL]` | Verified live 2026-12-21. |
| 18 | **Status tracking & support** | Global Blue Refund Tracker (web/app) + Customer Services portal `cs.globalblue.com`. `[OFFICIAL]` | `globalblue.com/customer-services` [EN]. |

---

### 4.5 PIE VAT (Pie Systems Japan)

**Archetype:** D — Same-Day Per-Purchase App Application + **Manual Wallet Withdrawal**  
**Primary Sources Verified (2026-12-21):**
- `https://pievat.com/tourists/japan` & `https://pievat.com/tourists/japan/process-for-shopping` `[OFFICIAL]`
- `https://help.pievat.com/en/collections/11755806-tax-free-shopping-in-japan` `[OFFICIAL]`
- `https://help.pievat.com/en/articles/10599489-is-there-a-time-limit-for-submitting-a-tax-free-application` `[OFFICIAL]`
- `https://help.pievat.com/en/articles/12304870-how-to-withdraw-your-refund-on-pie-vat-app` `[OFFICIAL]`
- `https://help.pievat.com/en/articles/17765545-what-if-i-can-t-download-the-pie-vat-app` `[OFFICIAL]`

| # | Criterion | Verified Finding & Tag | Supporting Evidence / Quote |
|---|---|---|---|
| 1 | **Account creation** | Required. Log in via **Apple ID, Google ID, or Email** in the PIE VAT app (iOS/Android) or web fallback `https://app.pievat.com/users/sign_up`. `[OFFICIAL]` | *"Download the app, register and log in your PIE VAT account. You can log in using your Apple ID, Google ID, or email."* (`pievat.com/tourists/japan/process-for-shopping` [EN]) |
| 2 | **Passport identity verification** | Required: automatic photo scan of **passport photo page** (MRZ uncovered) + **photo of most recent landing/entry stamp** + departure date/method. `[OFFICIAL]` | *"Capture the Passport... Capture Arrival Stamp: Please take a photo of the most recent entry permit stamp on your passport."* (`pievat.com` [EN]) |
| 3 | **Automatic purchase linking** | **No.** Every purchase requires scanning the store QR code or entering the **6-digit claim code** and photographing the entire receipt. `[OFFICIAL]` | *"Scan the QR code or input the 6-digit number claim code you received from the store. Take a receipt photo."* (`pievat.com` [EN]) |
| 4 | **Cross-merchant linking** | Same PIE VAT account holds refunds across PIE VAT partner stores, **but each purchase is submitted individually** via its store QR / 6-digit code. `[OFFICIAL]` | `pievat.com/tourists/japan/process-for-shopping` [EN]. |
| 5 | **Persists across trips** | Account persists across trips, **but landing stamp & departure info are trip-specific** (must upload most recent entry stamp per trip). `[OFFICIAL]` | *"take a photo of the most recent entry permit stamp on your passport... input the date of departure."* (`pievat.com` [EN]) |
| 6 | **Per-purchase registration?** | **YES — Mandatory ON THE DAY OF PURCHASE** before leaving the store (or at mall PIE VAT counter same day with items, receipt, passport, app). `[OFFICIAL]` | *"In Japan, you must complete your tax-free application at the store or tax-free counter on the day of purchase."* (`help.pievat.com/en/articles/10599489` [EN]) |
| 7 | **Per-receipt refund method?** | **No (wallet-level withdrawal).** Refunds accumulate in the PIE VAT app wallet; user sets withdrawal method & currency when tapping **Withdraw**. `[OFFICIAL]` | *"Tap on withdraw -> Select withdraw currency -> Select your refund method -> Submit."* (`help.pievat.com/en/articles/12304870` [EN]) |
| 8 | **Refund destination persists?** | Set under Profile (person icon) → Refund Method; selectable at withdrawal time. `[OFFICIAL]` | `pievat.com/tourists/japan/process-for-shopping` [EN]. |
| 9 | **Auto-processes after customs?** | **No.** Refund appears in the PIE VAT app within **15–20 minutes** after approval, **but does NOT transfer until the user manually taps Withdraw**. `[OFFICIAL]` | *"Within 15–20 minutes, your refund will show in the PIE VAT app. You can withdraw it anytime within 18 months."* (`help.pievat.com/en/articles/12304870` [EN]) |
| 10 | **Manual withdrawal required?** | **YES — Mandatory manual withdrawal within 18 months.** Payout arrives within 15 business days / 1 month at latest (delay notice posted Nov 2026). `[OFFICIAL]` | *"Your refund remains available for withdrawal on PIE VAT app until you complete the withdrawal."* (`help.pievat.com/en/articles/12304870` [EN]) |
| 11 | **Card vs. Cash vs. E-wallet / Bank** | Card (may show US$1 pre-auth), bank transfer, PayPal, WeChat Pay (varies by selected currency; fallback JPY or USD). **No airport cash** (not on Cash Japan or Glory). Fees: **1.5–3.0%** + **0.28–0.36%** of pre-tax price (per PIE VAT Japan fee article). `[OFFICIAL]` | `help.pievat.com` fee & withdrawal articles [EN]. |
| 12 | **Account validity & inactivity expiry** | Approved wallet balance withdrawable for **18 months**. Account inactivity expiry: `[UNCONFIRMED / UNKNOWN]` (`pievat.com/terms` returned 404). | `help.pievat.com/en/articles/12304870` [EN]. |
| 13 | **Passport renewal / replacement** | `[UNCONFIRMED / UNKNOWN]` — Personal info/passport is captured in-app; exact renewal update flow not publicly documented. | Checked `help.pievat.com` 2026-12-21. |
| 14 | **Missing transaction recovery** | Must apply **same day at store/counter**; if app cannot be downloaded, use web fallback `app.pievat.com/users/sign_up` with 6-digit claim code. Contact in-app chat or `support@piesystems.io`. `[OFFICIAL]` | `help.pievat.com/en/articles/17765545` [EN]. |
| 15 | **Registration & refund deadlines** | **Application: Same day of purchase** at store/counter. **Customs:** 90 days from day after purchase. **Withdrawal:** **18 months**. `[OFFICIAL]` | `help.pievat.com/en/articles/10599489` & `12304870` [EN]. |
| 16 | **Merchant-specific exceptions** | Shopping malls with a PIE VAT tax-free counter require visiting the counter **same day** with items, receipt, passport, and app. `[OFFICIAL]` | `help.pievat.com/en/articles/10599489` [EN]. |
| 17 | **Official links (typed)** | **App:** `https://apps.apple.com/us/app/id1438421140` · **Web Portal:** `https://app.pievat.com/users/sign_up` · **Transaction:** Store QR / 6-digit claim code · **Info/Help:** `https://help.pievat.com/en/collections/11755806-tax-free-shopping-in-japan` `[OFFICIAL]` | Verified live 2026-12-21. |
| 18 | **Status tracking & support** | Real-time status inside PIE VAT app. Support via **in-app online chat** or `support@piesystems.io`. `[OFFICIAL]` | `help.pievat.com/en/articles/12304870` [EN]. |

---

### 4.6 Ocean Tax Refund (Ocean Inc.)

**Archetype:** B — Account-First Auto-Linking + **Manual Wallet Withdrawal**  
**Primary Sources Verified (2026-12-21):**
- `https://app.ocean.inc/` (live portal; note `/auth/login` previously 404'd — use `https://app.ocean.inc/`) `[OFFICIAL]`
- `https://support.ocean.inc/hc/en-us` (all 58 official Help Center articles audited 2026-12-21) `[OFFICIAL]`

| # | Criterion | Verified Finding & Tag | Supporting Evidence / Quote |
|---|---|---|---|
| 1 | **Account creation** | Required. Sign up via Web (`https://app.ocean.inc/`), WeChat Mini Program (欧尚退税), or LINE Mini App. **One passport = one account** in principle. `[OFFICIAL]` | Article `5764433437470` & `5764424944286` [EN]. |
| 2 | **Passport identity verification** | Required: passport details, **entry record**, and refund method (must match original passport exactly). Recommended before customs confirmation. `[OFFICIAL]` | *"register your contact details or login account, passport details, entry record, and refund method."* (Art. `5764433437470` [EN]) |
| 3 | **Automatic purchase linking** | **Yes.** Purchases sent by Ocean partner stores match automatically to the account whose registered passport matches. Matching may take some time. `[OFFICIAL]` | *"After the store sends your tax-free purchase record, it is usually matched automatically to the account whose registered passport details match it."* (Art. `5764433447838` [EN]) |
| 4 | **Cross-merchant linking** | **Yes**, across Ocean partner stores (and refunds from multiple Ocean stores can be **withdrawn together** in one withdrawal!). Caveat: stores working with multiple TRSPs only appear in Ocean if the store actually transmitted the purchase via Ocean. `[OFFICIAL]` | Art. `5764416940062` & `5764416983454` [EN]. |
| 5 | **Persists across trips** | **Yes** (same verified account reused; entry record may be needed per trip). `[OFFICIAL]` | *"If you use the same Ocean account and have completed identity verification, you usually don't need to create a new account or register the same passport details again for each purchase."* (Art. `5764433473310` [EN]) |
| 6 | **Per-purchase registration?** | **Usually no.** Store still checks passport; some stores may ask you to scan the in-store Ocean QR again, but you always use the same Ocean account. `[OFFICIAL]` | Art. `5764433473310` [EN]. |
| 7 | **Per-receipt refund method?** | **No (wallet-level).** Multiple approved refunds can be withdrawn together to one refund method (unless a specific method does not support combined withdrawal). `[OFFICIAL]` | Art. `5764416940062` [EN]. |
| 8 | **Refund destination persists?** | **Yes** on the Ocean account; can be added/changed after leaving Japan before submitting withdrawal (cannot change once withdrawal submitted). `[OFFICIAL]` | Art. `5764409055006` [EN]. |
| 9 | **Auto-processes after customs?** | **NO.** After customs confirmation, status changes to `Approved` and funds enter **Ocean Wallet** — **money is NOT sent until you tap Withdraw**. `[OFFICIAL]` | *"Once the eligible refund amount is in your Ocean Wallet, please tap 'Withdraw' and confirm your refund method. The money won't be sent until you complete the withdrawal."* (Art. `5764408969758` [EN]) |
| 10 | **Manual withdrawal required?** | **YES — Mandatory within 180 days after customs confirmation (Approved)**, or **forfeited permanently** (`Refund Expired`). Payout ETA: **2–4 weeks** after withdrawal. `[OFFICIAL]` | *"Any amount not withdrawn within 180 days after customs confirmation is forfeited."* (Art. `5764374455198` & `5764433574302` [EN]) |
| 11 | **Card vs. Cash vs. E-wallet / Bank** | Credit/debit cards, electronic payment accounts (by country/currency). **No airport cash pickup.** Fees: Tax Refund Processing Fee **~1%–3%** of tax-excl. amount (waived if store covers) + third-party withdrawal fee (charged **only once per combined withdrawal**!). `[OFFICIAL]` | Art. `5764399387678`, `5764433550878`, `5764425049502` [EN]. |
| 12 | **Account validity & inactivity expiry** | Wallet balance expires **180 days** after customs approval. General account inactivity expiry: `[UNCONFIRMED / UNKNOWN]`. `[OFFICIAL]` | Art. `5764374455198` [EN]. |
| 13 | **Passport renewal / replacement** | Once details are linked to a purchase record, **some fields cannot be self-edited** — must contact Ocean customer support (do not repeatedly change name/passport/nationality or create duplicate accounts). `[OFFICIAL]` | Art. `5764433467038` & `5764424944286` [EN]. |
| 14 | **Missing transaction recovery** | Check: same passport, Ocean partner store (confirmed transmitted via Ocean), wait for sync; if still missing, contact support with Ocean account, store/branch, date/time, full receipt photo, and Ocean page screenshot. `[OFFICIAL]` | Art. `5764408907294` & `5764409072798` [EN]. |
| 15 | **Registration & refund deadlines** | Registration deadline: `[UNCONFIRMED / UNKNOWN]` (recommended before customs; can still add/change method after leaving Japan before withdrawal). Customs: **90 days**. **Withdrawal deadline: 180 days after customs confirmation (forfeited if missed)**. `[OFFICIAL]` | Art. `5764409055006` & `5764374455198` [EN]. |
| 16 | **Merchant-specific exceptions** | Multi-TRSP stores displaying Ocean logo may still route a transaction to another TRSP; verify with store. Some stores waive the 1–3% processing fee. `[OFFICIAL]` | Art. `5764416983454` & `5764425049502` [EN]. |
| 17 | **Official links (typed)** | **Account/Portal:** `https://app.ocean.inc/` (HTTP 200; WeChat: 欧尚退税; LINE: Ocean Mini App) · **Support/Help:** `https://support.ocean.inc/hc/en-us` · **Transaction QR:** Store QR (optional entry; losing it does not affect refund) `[OFFICIAL]` | Verified live 2026-12-21. |
| 18 | **Status tracking & support** | Clear in-portal statuses (`Pending`, `Approved`, `Rejected`, `Cancelled`, `Refund Expired`, `Withdrawal Initiated`, `Refund sent`, `Refund returned`). Support: `support.ocean.inc` & `cs@ocean.inc`. `[OFFICIAL]` | Art. `5764417216286` & `taxfree.jp` [EN]. |

---

### 4.7 GTF-Planet (Global Tax Free-Planet K.K. / Global TaxRefund)

**Archetype:** C — Passport Lookup + Refund Method Selection (Per Purchase / History)  
**Primary Sources Verified (2026-12-21):**
- `https://gtf-planet.co.jp/en/faq/customer/` (26 official shopper FAQs) `[OFFICIAL]`
- `https://jpsmart.gtfetrs.com/en` (live portal & app bundle strings) `[OFFICIAL]`

| # | Criterion | Verified Finding & Tag | Supporting Evidence / Quote |
|---|---|---|---|
| 1 | **Account creation** | Passport-based lookup on dedicated refund web portal (`jpsmart.gtfetrs.com/en`) via receipt QR; full persistent password account requirements are `[UNCONFIRMED / UNKNOWN]`. | *"Enter your passport information for refund application and... View Application Status and History."* (`jpsmart.gtfetrs.com` [EN]) |
| 2 | **Passport identity verification** | Required: enter passport info **exactly** as the store scanned the MRZ. **Critical HKSAR rule:** Do **NOT** change MRZ nationality from `CHN` to `HKG` or purchases will not display! `[OFFICIAL]` | *"please do not change the nationality code from 'CHN (China)' to 'HKG (Hong Kong)' simply because you hold a Hong Kong passport, even if 'CHN (China)' is displayed."* (`gtf-planet.co.jp/en/faq/customer/` [EN]) |
| 3 | **Automatic purchase linking** | Purchase history displays by matching exact passport MRZ details scanned by GTF-Planet stores. `[OFFICIAL]` | *"If the passport information registered at the counter does not match the information entered on the website, your tax-free purchase history may not be displayed correctly."* (`gtf-planet.co.jp` [EN]) |
| 4 | **Cross-merchant linking** | Displays history of GTF-Planet affiliated stores matching the scanned passport. Mall counters combine same-day GTF-affiliated stores only. `[OFFICIAL]` | `gtf-planet.co.jp/en/faq/customer/` [EN]. |
| 5 | **Persists across trips** | `[UNCONFIRMED / UNKNOWN]` — Lookup is passport-based; multi-trip profile persistence not documented. | Checked `gtf-planet.co.jp` 2026-12-21. |
| 6 | **Per-purchase registration?** | Must access dedicated site, verify purchase history displays, and select refund method (can be done before OR after customs GREEN, recommended right after purchase). `[OFFICIAL]` | *"we recommend accessing the dedicated tax refund website as soon as possible after purchasing your goods, checking that you can proceed... and then selecting your refund method at that time."* (`gtf-planet.co.jp` [EN]) |
| 7 | **Per-receipt refund method?** | Yes, select refund method for displayed tax-free records; changes may be restricted after submission. `[OFFICIAL]` | *"Changes may be restricted after submission, so please enter accurate information."* (`jpsmart.gtfetrs.com` [EN]) |
| 8 | **Refund destination persists?** | `[UNCONFIRMED / UNKNOWN]` — Not published. | Checked 2026-12-21. |
| 9 | **Auto-processes after customs?** | **Yes** for card/non-cash (**~2–14 days**, sometimes longer) once GREEN customs result is obtained and method selected. `[OFFICIAL]` | *"If you select a credit card or another non-cash service, your tax refund will be issued in approximately 2–14 days."* (`gtf-planet.co.jp` [EN]) |
| 10 | **Manual withdrawal required?** | **No** for card/cashless once method is applied; **Yes (in-person)** for airside cash refund ATM (Glory Self Tax Refund). `[OFFICIAL]` | `gtf-planet.co.jp/en/faq/customer/` [EN]. |
| 11 | **Card vs. Cash vs. E-wallet / Bank** | Airside cash refund ATM (Glory — 1.1% fee), credit card, other cashless methods (expanding gradually). Refund processing fee applies (rate not publicly fixed). `[OFFICIAL]` | `gtf-planet.co.jp/en/faq/customer/` [EN]. |
| 12 | **Account validity & inactivity expiry** | Refund claim window expires **6 months from day after first Green customs result**. Account inactivity expiry: `[UNCONFIRMED / UNKNOWN]`. `[OFFICIAL]` | *"Once six months have passed, you are no longer eligible for a refund."* (`gtf-planet.co.jp` [EN]) |
| 13 | **Passport renewal / replacement** | `[UNCONFIRMED / UNKNOWN]` — Must match passport presented at purchase. | `gtf-planet.co.jp` [EN]. |
| 14 | **Missing transaction recovery** | Email `refund@global-taxfree.jp` **before customs verification** with a photo of the purchase receipt (also check HKSAR `CHN` vs `HKG` MRZ code!). `[OFFICIAL]` | *"please contact us at... refund@global-taxfree.jp as soon as possible, before completing the verification procedures at customs, and attach a photo of your purchase receipt."* (`gtf-planet.co.jp` [EN]) |
| 15 | **Registration & refund deadlines** | Customs: **90 days** from day after purchase. Method selection / refund claim: **within 6 months from day after first GREEN customs result**. `[OFFICIAL]` | *"within six months, counting from the day after you obtain a Green result."* (`gtf-planet.co.jp` [EN]) |
| 16 | **Merchant-specific exceptions** | Shopping facility GTF counters combine only GTF-affiliated stores on the same day. `[OFFICIAL]` | `gtf-planet.co.jp` [EN]. |
| 17 | **Official links (typed)** | **Portal / Receipt QR:** `https://jpsmart.gtfetrs.com/en` (HTTP 200) · **Info / FAQ:** `https://gtf-planet.co.jp/en/faq/customer/` (HTTP 200) `[OFFICIAL]` | Verified live 2026-12-21. |
| 18 | **Status tracking & support** | Status under Refund History on portal. Support emails: `refund@global-taxfree.jp` (missing purchases), `info@global-taxfree.jp`, `support@global-taxfree.jp`. `[OFFICIAL]` | `gtf-planet.co.jp/en/faq/customer/` [EN]. |

---

### 4.8 WAmazing (WAmazing Inc. / Tax Refund Japan / 完美行購物)

**Archetype:** F — Platform-Coupled (WAmazing Online Orders Only)  
**Primary Sources Verified (2026-12-21):**
- `https://www.wamazing.com/kaimono/tax-free-guide` & `https://tw.wamazing.com/kaimono/tax-free-guide` `[OFFICIAL]`
- `https://www.wamazing.com/kaimono/support` `[OFFICIAL]`

| # | Criterion | Verified Finding & Tag | Supporting Evidence / Quote |
|---|---|---|---|
| 1–5 | **Account, Passport, Auto-linking, Cross-merchant, Cross-trip** | Tied to **WAmazing Shop** account (for WAmazing online duty-free/tax-free orders picked up at lockers/counters). Does **not** link external non-WAmazing street stores. WAmazing account persists across trips. `[OFFICIAL]` | `wamazing.com/kaimono/tax-free-guide` & `zenmenkyo.jp` [EN/ZH]. |
| 6–8 | **Per-purchase / Per-receipt / Persistence** | Register refund on the **order page** after pickup (per WAmazing order). Persistence of payout method across orders: `[UNCONFIRMED / UNKNOWN]`. | `wamazing.com/kaimono/support` [EN]. |
| 9–10 | **Auto-process vs. Manual withdrawal** | `[UNCONFIRMED / UNKNOWN]` — Official guide covers 1 Nov 2026 customs rules; exact post-customs auto vs. manual withdrawal trigger not published in public guide. | Checked 2026-12-21. |
| 11 | **Methods & Fees** | Refund methods vary by country; stated handling fee **20% of tax (min ¥300)** on WAmazing support pages. No airport cash network listing. `[OFFICIAL]` | `wamazing.com/kaimono/support` [EN]. |
| 12–15 | **Expiry, Passport renewal, Missing tx, Deadlines** | Customs: **90 days**. Registration deadline, account inactivity expiry, and passport renewal rules: `[UNCONFIRMED / UNKNOWN]` (check WAmazing order page/receipt). | Checked 2026-12-21. |
| 16–18 | **Exceptions, Links, Support** | Applies to WAmazing online orders. **Info:** `https://www.wamazing.com/kaimono/tax-free-guide` · **Support:** `https://www.wamazing.com/kaimono/support` (10:00–19:00 JST). `[OFFICIAL]` | Verified live 2026-12-21. |

---

### 4.9 SAMURAI TAX (TAIMATSU Co., Ltd. / Digital Wallet Corporation — TAX REFUND JAPAN)

**Archetype:** F — Post-Customs Temporary Account Remittance  
**Funds Transfer Operator:** Digital Wallet Corporation (Kanto Finance Bureau No. 00044) `[OFFICIAL]`  
**Primary Sources Verified (2026-12-21):**
- `https://digitalwallet.co.jp/trj-terms/en.html` (Tax Refund Japan Service Terms & Conditions) `[OFFICIAL]`
- `https://samurai-tax.com/tourist`, `https://samurai-tax.com/refund`, `https://samurai-tax.com/tourist/contact` `[OFFICIAL]`

| # | Criterion | Verified Finding & Tag | Supporting Evidence / Quote |
|---|---|---|---|
| 1 | **Account creation** | Opens a **temporary dedicated Account** online with Digital Wallet Corporation solely for receiving and remitting tax-free refunds (Art. 1 & Art. 6). Customer must be 18+ (under 18 requires guardian confirmation/consent). `[OFFICIAL]` | *"'Account': A temporary account opened by the Customer with the Company specifically for the transfer of tax-free refunds."* (`digitalwallet.co.jp/trj-terms/en.html` [EN]) |
| 2 | **Passport identity verification** | Non-resident eligibility & passport verified at shop; identity/KYC verified as part of Digital Wallet account opening (Art. 5). `[OFFICIAL]` | `digitalwallet.co.jp/trj-terms/en.html` Art. 5 [EN]. |
| 3–5 | **Auto-linking, Cross-merchant, Cross-trip** | `[UNCONFIRMED / UNKNOWN]` — Each remittance application is treated as an **independent foreign exchange transaction** (Art. 9), and the Account is explicitly defined as a **temporary account**. | *"The Company treats each remittance application from the Customer as an independent foreign exchange transaction."* (Art. 9 [EN]) |
| 6–8 | **Per-purchase / Per-receipt / Persistence** | Email/link flow tied to shop transmission; remittance instructions apply per application (split remittance confirmation by email if total >¥1,000,000). Destination persistence: `[UNCONFIRMED / UNKNOWN]`. `[OFFICIAL]` | Art. 6–9 [EN]. |
| 9–10 | **Auto-process vs. Manual withdrawal** | Once shop deposits customs-approved refund into the Customer's Account, standard remittance execution is **within 24 hours** (Art. 7). `[OFFICIAL]` | *"The standard execution time for remittances shall be within 24 hours after the Service use contract takes effect."* (Art. 7 [EN]) |
| 11 | **Card vs. Cash vs. E-wallet / Bank** | Bank account transfer, overseas cash pickup (via partner agents/banks with reference number), prepaid card charge, or mobile wallet (country-dependent). Max **¥1,000,000 per remittance** (split if over ¥1M). FX uses Digital Wallet's TTS rate; fees deducted immediately (if balance < fee, balance deemed abandoned). `[OFFICIAL]` | Art. 7–9 & Art. 13 [EN]. |
| 12 | **Account validity & claim expiry** | **Undelivered remittance claim expires 120 days from date of departure** (Art. 13). Account inactivity expiry: N/A (temporary account). `[OFFICIAL]` | *"The right to claim amounts that could not be remitted... will expire after a period of 120 days from the date of departure."* (Art. 13 [EN]) |
| 13–14 | **Passport renewal & Missing tx** | `[UNCONFIRMED / UNKNOWN]` — Contact SAMURAI TAX tourist support or tax-free shop (Art. 10 places refund claim disputes with tax-free shop on Customer). | Art. 10 [EN]. |
| 15 | **Deadlines** | Customs: **90 days**. Registration deadline: `[UNCONFIRMED / UNKNOWN]`. Undelivered remittance claim expiry: **120 days from departure** (Art. 13). `[OFFICIAL]` | Art. 13 [EN]. |
| 16–18 | **Exceptions, Links, Support** | **Info:** `https://samurai-tax.com/tourist` (HTTP 200) · **Terms:** `https://digitalwallet.co.jp/trj-terms/en.html` · **Support:** `https://samurai-tax.com/tourist/contact` · **Transaction:** Email/receipt QR link `[OFFICIAL]` | Verified live 2026-12-21. |

---

### 4.10 Tourego (Tourego Japan Inc. / Arrivo)

**Archetype:** F — Unverified Public Shopper Flow (Check Receipt QR)  
**Primary Sources Verified (2026-12-21):** `https://www.tourego.com/en`, `https://getarrivo.co/ja`, `https://getarrivo.co/en`, `https://zenmenkyo.jp/refund-top/refund-method/` `[OFFICIAL]`

- **Criteria 1–16:** `[UNCONFIRMED / UNKNOWN]` — Tourego's public sites (`tourego.com/en`, `getarrivo.co/ja`, `getarrivo.co/en`) are merchant-facing marketing/POS pages (describing a 30-second 5-step in-store scan) and publish **no traveller-facing registration, auto-linking, account expiry, passport renewal, or deadline documentation** as of 2026-12-21. Do **not** assume rules; instruct travellers to follow the **receipt QR / store leaflet**.
- **Criterion 17 (Links):** **Info:** `https://www.tourego.com/en`, `https://getarrivo.co/ja` (listed on Zenmenkyo) `[OFFICIAL]`.
- **Criterion 18 (Support):** Phone `(050) 1732-3521` on `tourego.com/en` `[OFFICIAL]`.

---

### 4.11 InTaxFree (IntaSect Communications Inc.)

**Archetype:** F — Unverified Public Shopper Flow (Check Receipt QR)  
**Primary Sources Verified (2026-12-21):** `https://intapay-payment.intasect.com/intaxfree-refund`, `https://intapay-payment.intasect.com/contact`, `https://zenmenkyo.jp/refund-top/refund-method/`, `https://www.glory.co.jp/selftaxrefund/en/` `[OFFICIAL]`

- **Criteria 1–10, 12–16:** `[UNCONFIRMED / UNKNOWN]` — IntaSect's public page (`intaxfree-refund`) is B2B/merchant-facing and publishes **no traveller-facing account, auto-linking, deadline, or renewal documentation** as of 2026-12-21. Instruct travellers to follow the **receipt QR / store leaflet**.
- **Criterion 11 (Cash network):** Confirmed supported by **Glory Self Tax Refund** (and previously cited for Cash Japan) `[OFFICIAL]` ([glory.co.jp](https://www.glory.co.jp/selftaxrefund/en/)).
- **Criteria 17–18 (Links & Support):** **Info:** `https://intapay-payment.intasect.com/intaxfree-refund` · **Contact:** `https://intapay-payment.intasect.com/contact` / Tel `03-3233-3524` `[OFFICIAL]`.

---

### 4.12 Additional Officially Listed Operators

From `taxfree.jp/en/tax-refund-operators/` and Glory Self Tax Refund's official operator roster (`glory.co.jp/selftaxrefund/en/`) `[OFFICIAL]`:

1. **Smaregi, Inc. (スマレジ)** — Official JA help doc (`https://help.smaregi.jp/hc/ja/articles/63260647162265`) confirms Smaregi POS prints a 4-language guide and a QR code to **『旅行者用Web』 (Traveler Web)** on the tax-free receipt where the traveller completes post-departure refund steps `[OFFICIAL]`. Detailed traveller account/linking/expiry rules: `[UNCONFIRMED / UNKNOWN]`.
2. **AddSmart** — Listed on Glory Self Tax Refund's official supported-operator list (`glory.co.jp/selftaxrefund/en/`) `[OFFICIAL]`. Public traveller registration flow: `[UNCONFIRMED / UNKNOWN]`.
3. **LINKTIVITY** — Listed on Glory Self Tax Refund's official supported-operator list (`glory.co.jp/selftaxrefund/en/`) `[OFFICIAL]`. Public traveller registration flow: `[UNCONFIRMED / UNKNOWN]`.

---

### 4.13 Airport Cash Payout Networks (NOT Registration Operators)

| Network | Role | Supported Operators (Confirmed) | Fee & Rounding | Airports | Official Links |
|---|---|---|---|---|---|
| **Cash Japan** | Airside/airport JPY cash payout network `[OFFICIAL]` | J-TaxRefund (J&J/GMO), Global Blue, JPrefund, IntaSect (per operator/network pages) `[OFFICIAL]` | **10% of refund** (JPrefund docs specify min ¥100 / max ¥500, 50-yen rounding; JPY only) `[OFFICIAL]` | Narita, Kansai, Chubu, New Chitose, Fukuoka, Kobe `[OFFICIAL]` | `https://www.cashjapan.com/get-your-refund/` · `https://www.cashjapan.com/faq/` |
| **Glory Self Tax Refund** | Automated airport JPY cash refund machines `[OFFICIAL]` | J&J Tax Free, Smart Technologies & Resources (JPrefund), Global Tax Free-Planet, AddSmart, LINKTIVITY, IntaSect Communications (**NOT Global Blue**) `[OFFICIAL]` | **1.1% of tax-excl. sales amount** (min ¥100 coin; fractions <¥100 rounded down) `[OFFICIAL]` | Major Japanese international airports (see airport pages on Zenmenkyo) `[OFFICIAL]` | `https://www.glory.co.jp/selftaxrefund/en/` |

**Important Glory Caveat `[OFFICIAL]`:** *"You must register your information with a refund operator in advance. For details, please contact each operator."* Airport cash networks do **not** eliminate operator pre-registration where the underlying operator requires it (e.g., JPrefund requires selecting "Cash at Airport" before departure).

---

## 5. Outstanding Uncertainties & Critical Edge Cases

1. **Non-Guaranteed Auto-Linking Even When Account Exists:** Even for auto-linking operators (**J-TaxRefund**, **Ocean**), store passport mis-keys, multi-TRSP store routing (Ocean Art. `5764416983454`), transmission lag (5–10 min on J-TaxRefund; up to 24h on JPrefund), or MRZ nationality mismatch can prevent a purchase from appearing. **Product rule:** Never auto-mark a purchase as "linked/registered" solely because the user has an active operator account!
2. **HKSAR Passport MRZ Mismatch (`CHN` vs. `HKG`):** GTF-Planet explicitly warns Hong Kong SAR passport holders **not** to change `CHN` to `HKG` when looking up purchases on `jpsmart.gtfetrs.com/en`. Similar MRZ vs. manual-entry mismatches may affect other portals.
3. **Manual Withdrawal Forfeiture Traps:** Both **Ocean** (180 days from customs approval) and **PIE VAT** (18 months) hold approved refunds in an in-app wallet and **will NOT pay out** until the traveller manually taps **Withdraw**. Treating "Customs Done" as "Refund Coming Automatically" is dangerous for these two operators!
4. **Passport Renewal Divergence:**
   - **J-TaxRefund:** Existing account **cannot** be updated — must create a brand-new account.
   - **JPrefund:** Can edit passport in Purchaser Information menu, then re-register transaction.
   - **Ocean:** Locked once linked to a purchase — must contact Customer Support (do not create duplicate account!).
5. **J-TaxRefund >¥1,000,000 Separate Bank Account Rule:** Luxury shoppers with a single refund >¥1M must register a separate bank account in J-TaxRefund even if they already have a default refund method for ≤¥1M.
6. **Global Blue 3-Week Auto Virtual Prepaid Card:** If a traveller neither designates a card/wallet nor collects airport cash within 3 weeks after departure, Global Blue automatically emails a virtual prepaid card to the email captured at purchase — making an accurate email at the store counter critical.
7. **Unverified Smaller Operators:** **Tourego/Arrivo**, **InTaxFree**, **Smaregi**, **AddSmart**, and **LINKTIVITY** do not publish complete public traveller-facing FAQs or Terms of Service as of 2026-12-21. The tracker must surface transparent *"Unverified — follow receipt QR"* guidance rather than inventing deadlines or account rules.
8. **Merchant Access Restrictions:** `faq.uniqlo.com/articles/Knowledge/100015857/` returned HTTP 403 (Akamai EdgeSuite) to automated fetch; UNIQLO's J-TaxRefund fee (~10%) should remain tagged `[MERCHANT / CHECK RECEIPT]` until directly re-verified in a live browser session.
---

## 5. Revalidated Regulatory & Time-Sensitive Rules (Verified 2026-12-21)

Per Founder Review Point 5 (`t58u`), all time-sensitive deadlines, trigger events, exceptions, payment-method differences, and fee boundaries were re-verified against primary official documentation as of **2026-12-21** for the five highest-risk operators (**Ocean**, **PIE VAT**, **Global Blue**, **JPrefund**, and **J-TaxRefund**), alongside the statutory Japan Customs 90-day export check rule.

### 5.1 Statutory Baseline (All Operators — Japan Tax Law eff. 1 Nov 2026)

- **Customs Export Confirmation Deadline:** **90 days counted from the day after purchase** (e.g., bought 1 Nov → due 30 Jan). Missing this deadline forfeits the tax-free refund under Japan's Consumption Tax Act; no operator deadline overrides or extends the statutory 90-day customs window. `[OFFICIAL: NTA / Japan Customs]`
- **No Statutory Fee / Method / Payout Timeline:** Japanese tax law sets **no** refund method, payout timeline, or service fee. Every fee, cutoff, and payment method below is strictly operator-specific and/or merchant-specific.

### 5.2 Revalidated High-Risk Operator Deadline Trigger & Exception Table

| Operator | Exact Deadline Trigger Event | Duration / Cutoff | Explicit Exceptions & Edge Cases | Payment-Method Differences | Fee Rule (Strictly Scoped — NEVER Global) | Primary Official Evidence (Re-verified 2026-12-21) |
|---|---|---|---|---|---|---|
| **Ocean** (`app.ocean.inc`) | **1. Statutory customs:** Day after purchase.<br>**2. Manual withdrawal:** Date of **customs confirmation (`Approved`)**. | **Customs:** 90 days.<br>**Withdrawal:** **180 days after customs confirmation** (permanent forfeiture / `Refund Expired` if not withdrawn).<br>**Payout ETA:** 2–4 weeks after tapping Withdraw. | - **Manual Withdraw Mandatory:** Customs GREEN moves funds to Ocean Wallet only — **money is NOT sent until user taps Withdraw**.<br>- **Passport Lock:** Once linked to a purchase, passport cannot be edited; passport renewal requires contacting Ocean support (**do NOT create a duplicate account**).<br>- **Multi-TRSP Routing:** Only purchases from Ocean-routed stores auto-link. | - **Credit/debit cards & electronic wallets** (by country/currency).<br>- **No airport cash pickup.**<br>- Multiple approved refunds can be withdrawn together (third-party withdrawal fee charged **once per combined withdrawal**).<br>- Refund method can be added/changed after leaving Japan *before* tapping Withdraw (locked once submitted). | **Ocean-only:** Tax Refund Processing Fee **~1%–3%** of tax-excl. amount (waived if merchant covers) + third-party withdrawal fee per withdrawal. Never applied to other operators. | Ocean Help Center Art. `5764408969758`, `5764374455198`, `5764433574302`, `5764409055006`, `5764416940062`, `5764399387678` (`support.ocean.inc`). |
| **PIE VAT** (`pievat.com` / `app.pievat.com`) | **1. In-store / counter submission:** **Day of purchase** (same calendar day).<br>**2. Manual withdrawal:** After customs approval appears in PIE VAT app (~15–20 min). | **Submission:** **Same day of purchase** at the store or mall PIE VAT counter.<br>**Customs:** 90 days from day after purchase.<br>**Withdrawal:** **18 months** in PIE VAT app (manual tap required). | - **Same-Day Hard Cutoff:** Missing same-day store/counter submission cannot be fixed later from the hotel.<br>- **Manual Withdrawal:** Funds sit in app wallet until user taps Withdraw (can be done after returning home).<br>- **Card Pre-auth:** Users may see a temporary US$1 pre-authorization check on card withdrawal. | - **Card, bank transfer, PayPal, WeChat Pay** (availability varies by country/currency; fallback to JPY or USD if home currency unsupported).<br>- **App-based** (QR or 6-digit code + photos of receipt, passport, landing stamp). | **PIE VAT-only:** Published **1.5%–3.0% + 0.28%–0.36%** of pre-tax price (varies by store/method). Never applied to other operators. | PIE Systems FAQ: `help.pievat.com/en/articles/10599489-is-there-a-time-limit-for-submitting-a-tax-free-application`, `help.pievat.com/en/articles/12304870-how-to-withdraw-your-refund-on-pie-vat-app`, `pievat.com/tourists/japan`. |
| **Global Blue** (`globalblue.com`) | **1. Statutory customs:** Date of purchase (90 days).<br>**2. Claim validity:** Date of **Customs validation**.<br>**3. Auto-fallback:** **Departure date** from Japan. | **Customs:** 90 days.<br>**Claim window:** **3 months from date of Customs validation**.<br>**Auto-fallback:** **3 weeks after departure** if no refund destination designated / no counter claim.<br>**Card payout ETA:** ~3 business days after customs. | - **3-Week Virtual Prepaid Card Fallback:** If user has not designated a card/wallet or claimed at a Global Blue counter within **3 weeks after departure**, Global Blue automatically emails a **virtual prepaid card** on the merchant's behalf.<br>- **3-Month Expiry:** If within 3 months of customs validation no method is designated, no counter claim is made, AND virtual prepaid card delivery cannot be completed, the refund right expires. | - **Credit/debit card, digital wallet, airport cash counter, or virtual prepaid card fallback.**<br>- Card refunds may deduct up to €1.00 network fee per TFS Terms §9(b); non-JPY conversion uses Global Blue "we sell" rate + FX margin.<br>- **Glory Self Tax Refund does NOT support Global Blue.** | **Merchant & Global Blue-only:** Service fee stated on TFS Form (varies by merchant, e.g. Takashimaya 23% of tax / 21% at ¥1M+; Daimaru up to 2.3% of price). Cash Japan adds 10% if airport cash used. Never applied globally. | Global Blue TFS Terms & Conditions — **Japan Addendum (effective Nov 1, 2026)**, §§1–5 (`globalblue.com/en/shoppers/legal-information/tfs-terms-conditions`); `globalblue.com/en/shoppers/how-to-shop-tax-free/destinations/japan`. |
| **JPrefund** (`jprefund.com`) | **1. Statutory customs:** Day after purchase (90 days).<br>**2. Registration / purchase linking:** **Date of purchase**. | **Customs:** 90 days.<br>**Registration / claim:** **200 days from purchase date**.<br>**Payout ETA:** Can exceed 1 month depending on method. | - **Airport Cash Locking:** Selecting **airport cash** for a receipt **locks that receipt to cash** (cannot switch back to card/wallet later).<br>- **Passport Renewal:** Editable inside the existing JPrefund account's Purchaser Information menu (unlike J-TaxRefund or Ocean).<br>- **Selfie KYC:** Requires email + passport scan + **selfie** on first account creation; per-purchase linking via QR / 20-digit ID / date+total (ToS notes eligible records *may* auto-display). | - **Card (3-D Secure), Alipay+, WeChat Pay, Wise, airport cash** (Cash Japan / Glory networks).<br>- Cash pickup incurs separate cash-network fee on top of any operator/shop fee. | **JPrefund & merchant-only:** JPrefund states handling fees may apply without publishing a universal flat rate; airport cash adds Cash Japan (10%, min ¥100 / max ¥500 per JPrefund docs) or Glory (1.1% of tax-excl. sales). Never applied globally. | `jprefund.com/` (ToS & Traveller FAQ, verified 2026-12-21). |
| **J-TaxRefund** (`j-taxrefund.com` / J&J Tax Free / GMO PG) | **1. Statutory customs:** Day after purchase (90 days).<br>**2. Registration:** **Day after purchase**.<br>**3. Account inactivity:** Last login/use on J-TaxRefund. | **Customs:** 90 days.<br>**Registration:** **180 days from the day after purchase**.<br>**Inactivity:** **2 years** of inactivity triggers automatic account deletion.<br>**Payout ETA:** Weeks to ~2 months after customs. | - **>¥1,000,000 Refund Exception:** Refunds exceeding **¥1,000,000** cannot use standard card/wallet and require registering a **separate bank account** (bank transfer available from ¥100,000+, remitted in USD).<br>- **Passport Renewal:** Existing account **cannot** be edited for a new passport number — user **must create a new account** at `j-taxrefund.com/welcome`.<br>- **Visa Small-Refund Fee & Geo Blocks:** Visa adds US$0.70 when post-shop-fee refund is under ¥2,000; Canada/Brazil Visa cards unsupported. | - **Card (3-D Secure), Alipay, WeChat Pay (cap ¥500,000), Bank transfer (¥100,000+, USD), Airport cash (Cash Japan / Glory).**<br>- Auto-links eligible J&J merchant purchases (UNIQLO, Matsumoto Kiyoshi, Don Quijote/PPIH, etc.) to verified account and auto-processes payout after customs. | **Merchant-set only:** J-TaxRefund explicitly states fee is set by each merchant ("amount minus prescribed fee"). Example: UNIQLO ~10% of refund `[MERCHANT / CHECK RECEIPT — faq.uniqlo.com returned 403]`; Don Quijote/PPIH states no PPIH fee (airport cash fee still applies). **Never apply UNIQLO's ~10% or Cash Japan's 10% to other shops or operators.** | `j-taxrefund.com/`, `j-taxfree.jp/service/j-taxrefund/`, `j-taxfree.jp/faq/` (verified 2026-12-21). |

### 5.3 Fee Scoping Audit (Zero Global Fee Assumptions)

An audit of this document, the companion proposal, and `operators-data.js` confirms the following strict fee-scoping invariants:
1. **No global fee constant exists or may be introduced.** When an operator's or merchant's fee is unknown (e.g., JapanRefund, GTF-Planet, SAMURAI TAX, InTaxFree, Unknown/Other), the app MUST show `Estimate (fee unknown)` / `估計（手續費未明）` and NEVER substitute 0%, 10%, or another operator's rate.
2. **Airport cash payout network fees** (Cash Japan: 10% of refund; Glory Self Tax Refund: 1.1% of tax-excl. sales) apply **ONLY** when `refundMethod === "cash"` AND the operator is supported by that airport's cash network. They are NEVER applied to card, wallet, or bank refunds.
3. **Merchant-specific examples** (e.g., UNIQLO ~10%, Takashimaya 23%/21%, Daimaru up to 2.3%, WAmazing 20% min ¥300) are scoped strictly to that named merchant/operator and must NEVER leak into default estimates for other shops on the same operator (e.g., Don Quijote on J-TaxRefund).
