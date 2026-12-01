/* Japan Tax-Free Tracker — static operator comparison data.
 * Loaded as a plain script. No network requests. No personal data.
 * Researched 1 Dec 2026, Asia/Tokyo. Facts without a source are marked unconfirmed.
 */
(function (global) {
  "use strict";

  var RESEARCHED_ON = "2026-12-01";
  var RESEARCHED_ON_LABEL_ZH = "2026年12月1日（東京時間）";
  var RESEARCHED_ON_LABEL_EN = "1 Dec 2026, Asia/Tokyo";

  var SRC = {
    official: { zh: "官方", en: "Official" },
    operator: { zh: "業者", en: "Operator" },
    store: { zh: "店舖", en: "Store" },
    industry: { zh: "業界", en: "Industry" },
    thirdParty: { zh: "第三方（未確認）", en: "Third-party (unconfirmed)" }
  };

  function field(zh, en, sourceType, extra) {
    var o = { zh: zh, en: en, sourceType: sourceType || "operator", confirmed: sourceType !== "thirdParty" };
    if (extra) {
      for (var k in extra) {
        if (Object.prototype.hasOwnProperty.call(extra, k)) o[k] = extra[k];
      }
    }
    return o;
  }

  var OPERATORS_COMPARISON = [
    {
      id: "j-taxrefund",
      kind: "operator",
      name: "J-TaxRefund",
      nameZh: "J-TaxRefund（J&J）",
      company: "J&J Tax Free",
      searchText: "J-TaxRefund J&J Tax Free UNIQLO 優衣庫 Matsumoto Kiyoshi 松本清 Cash Japan Glory 3-D Secure Visa",
      account: field(
        "要。用電郵喺 j-taxrefund.com 開戶，無 App。護照用鏡頭掃描（店舖上傳購物紀錄之後先得）。一本護照一個帳戶，J&J 舖通用。",
        "Yes. Email account on j-taxrefund.com; no app. Passport camera scan after the shop has sent the purchase. One passport = one account, across J&J shops.",
        "operator",
        { value: "yes" }
      ),
      cash: field(
        "可以。Cash Japan 同 Glory 名單都有 J&J／GMO。",
        "Yes. Listed by both Cash Japan (GMO) and Glory (J&J Tax Free).",
        "operator",
        { value: "yes" }
      ),
      feeGeneral: field(
        "由店舖定（「扣除所定手續費後嘅金額」）。例如 UNIQLO 約退稅額 10%。松本清有扣服務費，官網無寫比率。",
        "Set by the shop (“amount minus the prescribed fee”). Example: UNIQLO about 10% of the refund. Matsumoto Kiyoshi deducts a service fee; rate not on the store page.",
        "operator",
        { storeNote: true }
      ),
      feeCard: field(
        "業者無另列綁卡費。若扣完店舖手續費後少過 ¥2,000，Visa 每筆再收 US$0.70。加拿大、巴西 Visa 唔退。發卡行或會收外匯／海外手續費。",
        "No separate J&J card-registration fee stated. Visa adds US$0.70 if the refund after the shop fee is under ¥2,000. No Visa refunds to Canada or Brazil. Your issuer may add FX fees.",
        "operator"
      ),
      feeCash: field(
        "先扣店舖／業者費，再加 Cash Japan 退稅額 10%，或 Glory 嘅機台費。",
        "Shop/operator fee, plus Cash Japan’s 10% of the refund or Glory’s machine fee.",
        "operator"
      ),
      cvv: field(
        "業者規定信用卡要做 3-D Secure。表格使唔使填 CVV，業者頁面未寫明。旅客實測同媒體報道話要填 CVV（第三方，未確認）。",
        "Operator: cards need 3-D Secure. Whether the form also asks for CVV is not stated on the operator pages read. Traveller tests and media report that CVV is required (third-party, unconfirmed).",
        "operator",
        { value: "3ds", thirdPartyNote: true }
      ),
      methods: field(
        "信用卡／扣帳／預付卡、Alipay、WeChat Pay（上限 ¥500,000）、銀行轉帳（¥100,000 或以上，以美元匯出）、機場現金。",
        "Credit, debit or prepaid card; Alipay; WeChat Pay (up to ¥500,000); bank transfer (¥100,000+, paid in USD); airport cash.",
        "operator"
      ),
      deadline: field(
        "開戶、護照核對同退款方式：購買翌日計起 180 日內。",
        "Account, passport check and refund method within 180 days from the day after purchase.",
        "operator"
      ),
      stores: field(
        "UNIQLO、松本清（店舖官方確認）。其他名單上嘅店，以及 Don Quijote／BIC 係唔係 J&J，未確認。",
        "UNIQLO and Matsumoto Kiyoshi (store-confirmed). Other listed shops, and Don Quijote / BIC as J&J, are unconfirmed.",
        "store"
      ),
      sources: [
        { label: "j-taxrefund.com", url: "https://j-taxrefund.com/", type: "operator" },
        { label: "J&J service page", url: "https://j-taxfree.jp/service/j-taxrefund/", type: "operator" },
        { label: "UNIQLO FAQ", url: "https://faq.uniqlo.com/articles/Knowledge/100015857/", type: "store" }
      ]
    },
    {
      id: "global-blue",
      kind: "operator",
      name: "Global Blue",
      nameZh: "Global Blue",
      company: "Global Blue TFS Japan",
      searchText: "Global Blue Yodobashi 友都八喜 Hankyu 阪急 Takashimaya 高島屋 Cash Japan city cash",
      account: field(
        "部分百貨（高島屋、阪急）要購物當日由買手本人去退稅櫃位；亦可用 Global Blue – Shop Tax Free App 或 globalblue.com 嘅 My Purchases 後補。App 細節部分未完整核對。",
        "Some department stores (Takashimaya, Hankyu) require a same-day counter visit by the purchaser. You can also add a method later in the Global Blue – Shop Tax Free app or My Purchases on globalblue.com. Some app details were not fully verified.",
        "store",
        { value: "yes" }
      ),
      cash: field(
        "可以。機場用 Cash Japan（成田、關西、神戶、福岡、新千歲、中部）。Glory 名單無 Global Blue，所以羽田／那霸 Glory 機台唔得。友都八喜 11 間分店可市區提前領現（要登記信用卡作擔保；之後仍要過海關）。",
        "Yes, at Cash Japan airports (Narita, Kansai, Kobe, Fukuoka, New Chitose, Chubu). Not on Glory’s list (so not Haneda or Naha machines). City cash at 11 Yodobashi stores with a card as guarantee; customs is still required.",
        "operator",
        { value: "yes" }
      ),
      feeGeneral: field(
        "每間舖自己定，無劃一比率。已確認例子：高島屋收稅額 23%（未稅滿 ¥1M 就 21%）。大丸心齋橋收未稅價唔多過 2.3%（大丸有寫費用，但無寫係 Global Blue）。阪急、友都八喜官網無寫比率。",
        "Set per shop; no single Global Blue rate. Confirmed: Takashimaya 23% of the tax (21% if pre-tax ≥ ¥1M). Daimaru Shinsaibashi up to 2.3% of the pre-tax price (fee is store-stated; operator not named on that page). Hankyu and Yodobashi rates are not published.",
        "store",
        { storeNote: true }
      ),
      feeCard: field(
        "業者無另列信用卡手續費；仍會扣該店嘅退稅手續費。發卡行或會收外匯費。",
        "No separate published Global Blue card fee; the shop’s refund fee still applies. Your issuer may add FX fees.",
        "operator"
      ),
      feeCash: field(
        "機場領現：Cash Japan 再收退稅額 10%（疊加店舖手續費）。市區領現 5%（¥150–¥500）只係第三方報道，店舖／業者頁面未確認。",
        "Airport cash: Cash Japan takes another 10% of the refund, on top of the shop fee. A 5% (¥150–¥500) city-cash fee appears only in third-party reports and is unconfirmed on the store or operator pages read.",
        "operator",
        { thirdPartyNote: true }
      ),
      cvv: field(
        "業者條款未寫明要唔要 CVV。旅客實測同媒體報道：只要卡號、持卡人姓名同到期日，唔使 CVV（第三方，未確認）。",
        "Not stated on the operator terms read. Traveller tests and media report only card number, name and expiry — no CVV (third-party, unconfirmed).",
        "thirdParty",
        { value: "unconfirmed" }
      ),
      methods: field(
        "信用卡、電子錢包（阪急列出 Visa、JCB、Mastercard、AmEx、Diners、UnionPay、WeChat、Alipay）、機場現金、離境後虛擬預付卡。",
        "Card, digital wallet (Hankyu lists Visa, JCB, Mastercard, AmEx, Diners, UnionPay, WeChat Pay, Alipay), airport cash, and a virtual prepaid card after departure.",
        "operator"
      ),
      deadline: field(
        "條款寫嘅「標準處理時間」：過關確認後，卡約 3 個工作天；錢包同機場現金即時。若過關前未揀方法，會當機場現金；未領就取消，離境後 3 星期內可改申請。",
        "Standard processing in the merchant terms (not a guarantee): card about 3 business days after Global Blue confirms customs; wallet and airport cash immediate. If no method was chosen before customs approval, it is treated as airport cash; uncollected cash can be re-requested within 3 weeks of departure.",
        "operator"
      ),
      stores: field(
        "友都八喜集團、阪急阪神、日本橋高島屋 S.C. 櫃位（店舖確認）。伊勢丹／西武／大丸係唔係 Global Blue，多數未由店舖官方確認。",
        "Yodobashi group, Hankyu Hanshin, and the Nihombashi Takashimaya S.C. counter (store-confirmed). Isetan / Seibu / Daimaru as Global Blue are mostly unconfirmed by the stores’ own pages.",
        "store"
      ),
      sources: [
        { label: "Global Blue customer services", url: "https://www.globalblue.com/customer-services", type: "operator" },
        { label: "Japan merchant refund terms (PDF)", url: "https://www.globalblue.com/cms/dam/jcr:c9c69763-988b-4029-be4c-b866a14d6645/Japan-Merchant-Refund-Terms_JP_EN.pdf", type: "operator" }
      ]
    },
    {
      id: "pie-vat",
      kind: "operator",
      name: "PIE VAT",
      nameZh: "PIE VAT",
      company: "Pie Systems Japan",
      searchText: "PIE VAT Pie Systems Mitsui Outlet LaLaport app 三井",
      account: field(
        "要。下載免費 PIE VAT App（或用網頁），用 Apple、Google 或電郵登入。",
        "Yes. Free PIE VAT app (or the website if the app will not install). Sign in with Apple, Google or email.",
        "operator",
        { value: "yes" }
      ),
      cash: field(
        "官方提領方式無列出現金（只有卡、銀行、PayPal、WeChat Pay）。Cash Japan 同 Glory 嘅公開合作名單都無 PIE VAT。",
        "No cash method is listed in official withdrawal methods (card, bank, PayPal, WeChat Pay). PIE VAT is also not on the Cash Japan or Glory public operator lists.",
        "operator",
        { value: "no" }
      ),
      feeGeneral: field(
        "服務費為未稅價 1.5%–3.0%，視乎店舖／商場。",
        "Service fee 1.5%–3.0% of the pre-tax price, varies by store or mall.",
        "operator"
      ),
      feeCard: field(
        "另加提領費，未稅價 0.28%–0.36%，同服務費一齊從退稅額扣除。例如含稅 ¥11,000，實收約 ¥822–¥664。",
        "Plus a withdrawal fee of 0.28%–0.36% of the pre-tax price, deducted from the refund with the service fee. Example: ¥11,000 incl. tax → about ¥822–¥664 received.",
        "operator"
      ),
      feeCash: field(
        "唔適用（官方無機場現金）。",
        "Not applicable (no official airport cash method).",
        "operator"
      ),
      cvv: field(
        "官方費用同提領說明未寫明要唔要 CVV。旅客實測同媒體報道話要填 CVV，同埋有細額預授權（第三方，未確認）。",
        "Not stated on the official fee or withdrawal-method pages read. Traveller tests and media report that CVV is required, with a small pre-authorisation (third-party, unconfirmed).",
        "thirdParty",
        { value: "unconfirmed" }
      ),
      methods: field(
        "信用卡／扣帳卡、銀行轉帳、PayPal、WeChat Pay（視國家同貨幣而定）。",
        "Credit or debit card, bank transfer, PayPal, WeChat Pay (varies by country and currency).",
        "operator"
      ),
      deadline: field(
        "購物當日要喺 App 完成免稅手續。退稅額可喺帳戶留到約 18 個月內提領。",
        "The tax-free procedure in the app must be completed on the day of purchase. Refunds stay withdrawable for about 18 months.",
        "operator"
      ),
      stores: field(
        "三井 Outlet、LaLaport、Canal City 博多等 PIE VAT Station（業界／業者）。",
        "Mitsui Outlet Parks, LaLaport, Canal City Hakata and other PIE VAT Stations (industry / operator).",
        "industry"
      ),
      sources: [
        { label: "PIE VAT Japan", url: "https://pievat.com/tourists/japan", type: "operator" },
        { label: "Japan fees (help centre)", url: "https://help.pievat.com/en/articles/17765315-what-fees-apply-when-using-pie-vat-in-japan", type: "operator" },
        { label: "Withdrawal methods", url: "https://help.pievat.com/en/articles/17765608-what-withdrawal-methods-can-i-use-with-pie-vat", type: "operator" }
      ]
    },
    {
      id: "jprefund",
      kind: "operator",
      name: "JPrefund",
      nameZh: "JPrefund",
      company: "Smart Technologies & Resources / SmartDetax",
      searchText: "JPrefund JP Refund SmartDetax Smart Technologies Kirindo Cash Japan Glory Wise",
      account: field(
        "要。網站 jprefund.com 開戶（無 App），電郵同密碼，護照資料要同店舖出示嘅一樣，收款帳戶姓名要同護照一致。之後用 QR、20 位交易編號，或日期加含稅總額登記每單。",
        "Yes. Website account at jprefund.com (no app): email and password, passport details as shown at the shop, and a refund account name that matches the passport. Then register each purchase by QR, 20-digit ID, or date plus tax-included total.",
        "operator",
        { value: "yes" }
      ),
      cash: field(
        "可以，但要喺出境前選「機場現金」。Cash Japan 同 Glory 名單都有。有啲店可能無現金。每次行程上限 ¥100,000 見於業界／第三方整理，公開頁面今次未獨立核對，當未確認。",
        "Yes, if you choose “Cash at Airport” before departure. Listed by both Cash Japan and Glory. Some shops may not offer cash. A ¥100,000 per-trip cap appears in industry/secondary guides and was not independently re-checked on a public JPrefund page (unconfirmed).",
        "operator",
        { value: "yes", thirdPartyNote: true }
      ),
      feeGeneral: field(
        "業界頁寫明會扣處理費同匯款費，但公開頁面無寫比率。第三方常寫店舖處理費 0–20%，再加約 5% 匯款費——未確認。",
        "Industry wording: processing and remittance fees are deducted. Exact percentages are not on the public pages read. Third-party guides often cite 0–20% processing (varies by shop) plus about 5% remittance — unconfirmed.",
        "industry",
        { confirmed: false }
      ),
      feeCard: field(
        "無公開固定比率。第三方常寫卡同 App 約 5% 匯款費，另加發卡行外匯費——未確認。",
        "No public fixed rate. Third-party guides often cite about 5% remittance to cards and apps, plus issuer FX — unconfirmed.",
        "thirdParty"
      ),
      feeCash: field(
        "再加 Cash Japan 退稅額 10%，或 Glory 嘅機台費。",
        "Plus Cash Japan’s 10% of the refund, or Glory’s machine fee.",
        "operator"
      ),
      cvv: field(
        "公開頁面今次未能獨立核對。第三方指南引用說明：要 3-D Secure，CVV 可能問兩次而且唔會儲存——未確認。",
        "Not independently verified on a public JPrefund page this round. Third-party guides that cite its help say 3-D Secure is required and the CVV may be asked twice and is not stored — unconfirmed.",
        "thirdParty",
        { value: "unconfirmed" }
      ),
      methods: field(
        "業界／第三方：信用卡、Alipay+、WeChat Pay、經 Wise 銀行轉帳、機場現金。方法列表喺登入後先見到，公開首頁未完整確認。",
        "Industry/secondary: card, Alipay+, WeChat Pay, bank via Wise, airport cash. The method list sits behind login and is not fully confirmed on the public homepage.",
        "industry",
        { confirmed: false }
      ),
      deadline: field(
        "購買日起 200 日內要申請。",
        "Apply within 200 days of purchase.",
        "operator"
      ),
      stores: field(
        "Kirindo、成田 DRUG BOX、Camera Kitamura、輕井澤 Le Creuset 等（業界名單）。",
        "Kirindo, DRUG BOX Narita, Camera Kitamura, Le Creuset (Karuizawa) and others (industry list).",
        "industry"
      ),
      sources: [
        { label: "jprefund.com", url: "https://jprefund.com/", type: "operator" },
        { label: "TaxFree.jp JPrefund guide", url: "https://taxfree.jp/en/tax-refund-operators/jprefund/", type: "industry" }
      ]
    },
    {
      id: "gtf-planet",
      kind: "operator",
      name: "Global TaxRefund (GTF-Planet)",
      nameZh: "Global TaxRefund（GTF-Planet）",
      company: "Global Tax Free-Planet",
      searchText: "GTF-Planet Global TaxRefund Global Tax Free jpsmart 香港護照 CHN HKG Glory",
      account: field(
        "用收據 QR 開退稅網站（jpsmart.gtfetrs.com），護照資料要同店舖掃描完全一致。香港護照：掃描出來若係 CHN，唔好自行改成 HKG。FAQ 無寫要另開長期電郵帳戶。",
        "Open the refund site from the receipt QR (jpsmart.gtfetrs.com) and enter passport details exactly as the shop scanned them. Hong Kong passports: if the scan shows CHN, do not change it to HKG. The FAQ does not describe a separate long-lived email account.",
        "operator",
        { value: "yes" }
      ),
      cash: field(
        "可以。官方寫可喺現金退稅 ATM 領現。Glory 名單有 Global Tax Free-Planet；Cash Japan 條款名單無。即係預咗用 Glory（羽田 T2/T3、成田 T1/T2、那霸），唔係 Cash Japan。",
        "Yes. Official FAQ: cash at a cash-refund ATM. Listed by Glory, not on Cash Japan’s terms list. Expect Glory machines (Haneda T2/T3, Narita T1/T2, Naha), not Cash Japan.",
        "operator",
        { value: "yes" }
      ),
      feeGeneral: field(
        "有退稅手續費，但官方 FAQ 無寫金額。",
        "A refund processing fee applies; the amount is not stated on the official FAQ.",
        "operator",
        { confirmed: false }
      ),
      feeCard: field(
        "未確認（無另列信用卡費）。非現金大約 2–14 日，有時更耐。",
        "Unconfirmed (no separate card fee stated). Non-cash refunds take about 2–14 days, sometimes longer.",
        "operator",
        { confirmed: false }
      ),
      feeCash: field(
        "再加 Glory 機台費（未稅價 1.1% 連稅，或 Glory 另一個計算方式）。",
        "Plus Glory’s machine fee (1.1% tax-incl. of the pre-tax price, or Glory’s alternative rate).",
        "operator"
      ),
      cvv: field(
        "未確認。官方 FAQ 未寫。",
        "Unconfirmed. Not stated on the official FAQ.",
        "operator",
        { value: "unconfirmed", confirmed: false }
      ),
      methods: field(
        "現金、信用卡，以及其他非現金方式（官方話會再加卡種同機場）。",
        "Cash, credit card, and other non-cash services (more card and airport options are to be added).",
        "operator"
      ),
      deadline: field(
        "海關 Green 結果翌日起 6 個月內要選好退款方式。",
        "Choose a method within 6 months, counted from the day after the Green customs result.",
        "operator"
      ),
      stores: field(
        "有 GTF-Planet 櫃位嘅商場可以合併同一體系店鋪。具體店舖名單未喺 FAQ 完整列出。",
        "Purchases can be combined at GTF-Planet mall counters. A full store list is not in the FAQ.",
        "operator"
      ),
      sources: [
        { label: "GTF-Planet shopper FAQ", url: "https://gtf-planet.co.jp/en/faq/customer/", type: "operator" },
        { label: "Refund site", url: "https://jpsmart.gtfetrs.com/en", type: "operator" }
      ]
    },
    {
      id: "tourego",
      kind: "operator",
      name: "Tourego",
      nameZh: "Tourego（Arrivo）",
      company: "Tourego Japan",
      searchText: "Tourego Arrivo getarrivo 1.5%",
      account: field(
        "官方寫旅客用自己部手機辦理。業界名單指向 Arrivo App（getarrivo.co）。開戶細節今次未完整核對。",
        "The operator site says tourists handle the procedure on their own smartphone. The industry list points to the Arrivo app (getarrivo.co). Shopper sign-up details were not fully verified this round.",
        "operator",
        { value: "unconfirmed", confirmed: false }
      ),
      cash: field(
        "未確認。tourego.com 未寫。亦唔喺 Cash Japan／Glory 公開合作名單。",
        "Unconfirmed. Not stated on tourego.com, and not on the Cash Japan or Glory public operator lists.",
        "operator",
        { value: "unconfirmed", confirmed: false }
      ),
      feeGeneral: field(
        "原則上旅客付未稅銷售額 1.5%；亦可由店舖代付。實際金額要以 App 為準。",
        "In principle the tourist pays 1.5% of the tax-free sales amount; a merchant-pay option exists. Check the app for the amount on your purchase.",
        "operator"
      ),
      feeCard: field(
        "未確認。",
        "Unconfirmed.",
        "operator",
        { confirmed: false }
      ),
      feeCash: field(
        "未確認。",
        "Unconfirmed.",
        "operator",
        { confirmed: false }
      ),
      cvv: field(
        "未確認。",
        "Unconfirmed.",
        "operator",
        { value: "unconfirmed", confirmed: false }
      ),
      methods: field(
        "未確認（商戶網站無列出旅客收款方式）。",
        "Unconfirmed (the merchant-facing site does not list shopper payout methods).",
        "operator",
        { confirmed: false }
      ),
      deadline: field(
        "未確認。",
        "Unconfirmed.",
        "operator",
        { confirmed: false }
      ),
      stores: field(
        "未確認。",
        "Unconfirmed.",
        "operator",
        { confirmed: false }
      ),
      sources: [
        { label: "Tourego", url: "https://www.tourego.com/en", type: "operator" },
        { label: "Arrivo (industry list)", url: "https://getarrivo.co/ja", type: "industry" }
      ]
    },
    {
      id: "japanrefund",
      kind: "operator",
      name: "JapanRefund",
      nameZh: "JapanRefund",
      company: "Japan Tax Free Inc.",
      searchText: "JapanRefund jptaxfree Japan Tax Free",
      account: field(
        "要。網站用護照加電郵驗證，之後逐張收據登記退款方式（可能跳去支付商頁面）。登記後一般唔能更改。",
        "Yes. Website: passport plus email verification, then register a method per receipt (possibly on a payment provider’s page). The method generally cannot be changed once registered.",
        "operator",
        { value: "yes" }
      ),
      cash: field(
        "未確認。官方指南話方法喺登記時先顯示。亦唔喺 Cash Japan／Glory 公開合作名單。第三方話無機場現金——未確認。",
        "Unconfirmed. The official guide says methods are shown during registration. Not on the Cash Japan or Glory public lists. Third-party claims of “no airport cash” are unconfirmed.",
        "operator",
        { value: "unconfirmed", confirmed: false }
      ),
      feeGeneral: field(
        "官方：費用同入帳時間因店舖同方法而異，以登記畫面為準。唔保證退足稅額。",
        "Official: fees and payment times vary by shop and method; check the details shown during registration. The full tax amount is not guaranteed.",
        "operator",
        { confirmed: false }
      ),
      feeCard: field(
        "未確認（以登記畫面為準）。",
        "Unconfirmed (shown during registration).",
        "operator",
        { confirmed: false }
      ),
      feeCash: field(
        "未確認。",
        "Unconfirmed.",
        "operator",
        { confirmed: false }
      ),
      cvv: field(
        "官方指南未寫。部分第三方話唔使 CVV——未確認。",
        "Not stated on the official guide. Some third-party blogs say no CVV — unconfirmed.",
        "thirdParty",
        { value: "unconfirmed" }
      ),
      methods: field(
        "官方未預先列出；登記時先顯示。第三方提到卡、WeChat Pay、JPYC——未確認。",
        "Not listed in advance on the official guide; shown during registration. Third-party mentions of card, WeChat Pay and JPYC are unconfirmed.",
        "operator",
        { confirmed: false }
      ),
      deadline: field(
        "未另列業者期限。官方只寫過關確認之後先處理退稅。",
        "No separate operator deadline stated. Official guide: refund processing follows customs confirmation.",
        "operator",
        { confirmed: false }
      ),
      stores: field(
        "未確認。",
        "Unconfirmed.",
        "operator",
        { confirmed: false }
      ),
      sources: [
        { label: "JapanRefund guide", url: "https://refund.jptaxfree.net/tax-free-guide", type: "operator" },
        { label: "JapanRefund site", url: "https://refund.jptaxfree.net/", type: "operator" }
      ]
    },
    {
      id: "wamazing",
      kind: "operator",
      name: "WAmazing Tax Refund Japan",
      nameZh: "WAmazing（完美行購物）",
      company: "WAmazing Inc.",
      searchText: "WAmazing 完美行 Tax Refund Japan Digital Wallet 20% Visa CVC",
      account: field(
        "要。只適用於 WAmazing 網上免稅購物。取貨後喺訂單頁登記退款資料。櫃檯取貨仲要 Visit Japan Web 免稅 QR。",
        "Yes. This is only for WAmazing’s own online tax-free shop. After pickup, register the refund destination on the order page. Counter pickup also needs the Visit Japan Web tax-free QR.",
        "operator",
        { value: "yes" }
      ),
      cash: field(
        "官方寫方法因國家／地區而異，取貨後先喺畫面確認。繁中頁提到「機場櫃檯現金領取」作例子，但台灣（2026年11月）可用方式係 Visa。亦唔喺 Cash Japan／Glory 公開名單，機場現金機領取未確認。",
        "Official: methods vary by country or region; check the screen after pickup. A Traditional Chinese WAmazing page mentions airport-counter cash as an example, but for Taiwan (Nov 2026) it states Visa. Not on the Cash Japan or Glory public lists, so airport-kiosk cash is unconfirmed.",
        "operator",
        { value: "unconfirmed", confirmed: false }
      ),
      feeGeneral: field(
        "退稅額 20%，最低 ¥300（20% 計算少過 ¥300 就收定額 ¥300）。視方法而定，Digital Wallet 等其他公司或會再收費。",
        "20% of the tax-free refund amount, minimum ¥300 (a flat ¥300 if 20% would be less). Other companies, including Digital Wallet, may add a fee depending on the method.",
        "operator"
      ),
      feeCard: field(
        "同上：退稅額 20%，最低 ¥300。唔保證自動退回落單嗰張卡。",
        "Same: 20% of the tax, minimum ¥300. The refund does not automatically go to the card you paid with.",
        "operator"
      ),
      feeCash: field(
        "未確認（機場現金本身都未確認）。",
        "Unconfirmed (airport cash itself is unconfirmed).",
        "operator",
        { confirmed: false }
      ),
      cvv: field(
        "完美行繁中說明寫明登記退款卡「不需要輸入信用卡的CVC安全碼」。",
        "WAmazing’s Traditional Chinese refund page states you do not need to enter the card’s CVC/security code.",
        "operator",
        { value: "no" }
      ),
      methods: field(
        "視收款國家而定。台灣（2026年11月）可選 Visa。實際選項以取貨後嘅退款頁為準。",
        "Varies by the country receiving the refund. Taiwan (Nov 2026): Visa. Check the refund screen after pickup for the options actually offered.",
        "operator"
      ),
      deadline: field(
        "未另列業者登記期限。海關 90 日由取貨日起計。",
        "No separate operator registration deadline found. The 90-day customs period is counted from the pickup date.",
        "operator"
      ),
      stores: field(
        "只限 WAmazing Shop 網上訂購、日本取貨。唔係一般街舖嘅退稅業者。注意另有 Digital Wallet 嘅「TAX REFUND JAPAN」，係 SAMURAI TAX 嘅匯款伙伴，唔係同一間。",
        "WAmazing Shop online orders picked up in Japan only — not a high-street store operator. A separately named “TAX REFUND JAPAN” (Digital Wallet) is the payout partner for SAMURAI TAX, not the same service.",
        "operator"
      ),
      sources: [
        { label: "WAmazing how to shop", url: "https://www.wamazing.com/kaimono/how-to-shop", type: "operator" },
        { label: "WAmazing tax-free guide", url: "https://www.wamazing.com/kaimono/tax-free-guide", type: "operator" },
        { label: "WAmazing TW refund explainer", url: "https://tw.wamazing.com/kaimono/st/japan-taxfree-refund-v2", type: "operator" }
      ]
    },
    {
      id: "intaxfree",
      kind: "operator",
      name: "InTaxFree",
      nameZh: "InTaxFree",
      company: "IntaSect Communications",
      searchText: "InTaxFree IntaSect インタセクト Cash Japan Glory",
      account: field(
        "商戶頁寫：購物時或喺業者 App 登記卡號或電子錢包代碼。旅客端 App／網站流程今次未核對，細節未確認。",
        "The merchant page says you register a card number or e-money code at purchase or in the operator’s app. The shopper-facing app/site flow was not verified this round (details unconfirmed).",
        "operator",
        { value: "unconfirmed", confirmed: false }
      ),
      cash: field(
        "原則上可以。商戶頁有寫機場現金；IntaSect 同時喺 Cash Japan 條款同 Glory 名單度。",
        "Yes, in principle. The merchant page describes airport cash, and IntaSect is on both the Cash Japan terms list and the Glory operator list.",
        "operator",
        { value: "yes" }
      ),
      feeGeneral: field(
        "未確認（未找到旅客收費表）。",
        "Unconfirmed (no shopper fee table found).",
        "operator",
        { confirmed: false }
      ),
      feeCard: field(
        "未確認。",
        "Unconfirmed.",
        "operator",
        { confirmed: false }
      ),
      feeCash: field(
        "業者自身現金費未確認；領現時仍會加 Cash Japan 10% 或 Glory 機台費。",
        "The operator’s own cash fee is unconfirmed. A Cash Japan 10% or Glory machine fee would still apply at payout.",
        "operator",
        { confirmed: false }
      ),
      cvv: field(
        "未確認。",
        "Unconfirmed.",
        "operator",
        { value: "unconfirmed", confirmed: false }
      ),
      methods: field(
        "機場現金、信用卡、電子錢包（商戶頁）。",
        "Airport cash, credit card, and e-money (merchant page).",
        "operator"
      ),
      deadline: field(
        "未確認。",
        "Unconfirmed.",
        "operator",
        { confirmed: false }
      ),
      stores: field(
        "未確認。",
        "Unconfirmed.",
        "operator",
        { confirmed: false }
      ),
      sources: [
        { label: "InTaxFree (merchant page)", url: "https://intapay-payment.intasect.com/intaxfree-refund", type: "operator" }
      ]
    },
    {
      id: "samurai-tax",
      kind: "operator",
      name: "SAMURAI TAX",
      nameZh: "SAMURAI TAX",
      company: "TAIMATSU / Digital Wallet（TAX REFUND JAPAN）",
      searchText: "SAMURAI TAX TAIMATSU Digital Wallet TAX REFUND JAPAN 現金受取",
      account: field(
        "店舖輸入電郵即可。海關 Green 之後會收到電郵連結，逐筆登記收款方式。唔係要預先下載購物 App。",
        "Enter an email at the shop. After a Green customs result, an email arrives with a link to register the payout method per transaction. Not described as a pre-created shopping-app account.",
        "operator",
        { value: "email" }
      ),
      cash: field(
        "官方列出「現金受取」作為方法之一（同卡匯、海外銀行、流動錢包；視貨幣而定）。不過 SAMURAI／Digital Wallet 唔喺 Cash Japan／Glory 公開名單，機場機台領現未確認。",
        "The official page lists cash pickup among card remittance, overseas bank transfer and mobile wallet (varies by currency). SAMURAI / Digital Wallet are not on the Cash Japan or Glory public lists, so airport-kiosk cash is unconfirmed.",
        "operator",
        { value: "yes" }
      ),
      feeGeneral: field(
        "Digital Wallet「TAX REFUND JAPAN」條款：海外匯款系統使用費為每次 €1 另加日圓匯款額 0%–5%。開戶／帳戶管理費已包含在內。申請前會顯示實際費用。SAMURAI 店舖另收費則未確認。",
        "Digital Wallet TAX REFUND JAPAN terms: overseas remittance system fee is €1 plus 0%–5% of the yen remittance amount per request. Account fees are included in that item. The exact amount is shown before you apply. Any separate SAMURAI shop fee is unconfirmed.",
        "operator"
      ),
      feeCard: field(
        "同上匯款費表（€1 + 0%–5%）；實際以申請畫面為準。",
        "Covered by the same remittance fee table (€1 + 0%–5%); the amount on the application screen is what applies.",
        "operator"
      ),
      feeCash: field(
        "現金領取嘅額外費用，條款摘錄未列明，未確認。",
        "A separate cash-pickup fee is not itemised in the terms extract read — unconfirmed.",
        "operator",
        { confirmed: false }
      ),
      cvv: field(
        "未確認。",
        "Unconfirmed.",
        "operator",
        { value: "unconfirmed", confirmed: false }
      ),
      methods: field(
        "信用卡匯款、銀行轉帳、流動錢包、現金領取；視貨幣同情況而定。",
        "Card remittance, bank transfer, mobile wallet, or cash pickup, depending on currency and circumstances.",
        "operator"
      ),
      deadline: field(
        "未確認。流程係過關之後先收到登記電郵。",
        "Unconfirmed. The flow is: the registration email arrives after the customs pass.",
        "operator",
        { confirmed: false }
      ),
      stores: field(
        "未喺公開頁完整列出。",
        "Not fully listed on the public pages read.",
        "operator",
        { confirmed: false }
      ),
      sources: [
        { label: "SAMURAI TAX refund", url: "https://samurai-tax.com/refund", type: "operator" },
        { label: "TAX REFUND JAPAN terms", url: "https://digitalwallet.co.jp/trj-terms/en.html", type: "operator" }
      ]
    },
    {
      id: "ocean",
      kind: "operator",
      name: "Ocean Tax Refund",
      nameZh: "Ocean Tax Refund",
      company: "Ocean Inc.",
      searchText: "Ocean 欧尚退税 Yamada ヤマダ animate app.ocean.inc",
      account: field(
        "要。掃店內 QR，或用旅客網站 app.ocean.inc、微信小程序「欧尚退税」、LINE Ocean Mini App 註冊。要填聯絡／登入、護照、入境紀錄同退款方式，資料要同護照一致。",
        "Yes. Scan the in-store QR, or use the traveler portal (app.ocean.inc), the WeChat mini program, or the LINE Ocean Mini App. Register contact/login, passport, entry record and a refund method, matching the passport exactly.",
        "operator",
        { value: "yes" }
      ),
      cash: field(
        "唔得。官方說明：「Ocean currently does not support cash pickup at the airport。」亦唔喺 Cash Japan／Glory 名單。",
        "No. Official help: “Ocean currently does not support cash pickup at the airport.” Also not on the Cash Japan or Glory lists.",
        "operator",
        { value: "no" }
      ),
      feeGeneral: field(
        "退稅處理費約未稅價 1%–3%（若該筆記錄頁寫明今次不收取則免）。以退稅頁顯示為準。",
        "Tax-refund processing fee about 1%–3% of the tax-excluded purchase amount (waived if that record’s page says no processing fee is charged). The amount on the refund page takes precedence.",
        "operator"
      ),
      feeCard: field(
        "另加第三方提領費，視方法而定，每次提領收一次（同一提領內多筆退稅一齊計）。",
        "Plus a third-party withdrawal fee, which varies by method and is charged once per withdrawal (covering every refund in that withdrawal).",
        "operator"
      ),
      feeCash: field(
        "唔適用（官方不支援機場現金）。",
        "Not applicable (officially no airport cash).",
        "operator"
      ),
      cvv: field(
        "官方故障排除寫張卡「要有安全碼」（security code），同埋要支援網上交易、有效期至少仲有 6 個月。呢句係講卡本身要有安全碼；表格使唔使輸入 CVV，未確認。",
        "Official troubleshooting: the card must have a security code, support online transactions, and remain valid for at least 6 months. That means the card itself must have a security code; whether the form requires you to enter the CVV is unconfirmed.",
        "operator",
        { value: "unconfirmed", confirmed: false }
      ),
      methods: field(
        "信用卡／扣帳卡、電子支付帳戶，以及頁面上顯示嘅其他方式（視國家同貨幣）。",
        "Credit or debit cards, electronic payment accounts, and other methods shown on the page (vary by country and currency).",
        "operator"
      ),
      deadline: field(
        "建議過關前完成身分核對同有效退款方式。離境後若該紀錄允許，仍可新增或更改；撳咗提領之後未必改到。",
        "Recommended: finish identity verification and a valid refund method before customs. You may still add or change a method after leaving Japan if that record allows it; changes may not apply after you submit a withdrawal.",
        "operator"
      ),
      stores: field(
        "業界名單曾列山田電機、animate、SNKRDUNK、成田 Pagong 等。",
        "Industry lists have named Yamada Denki, animate, SNKRDUNK, Pagong Narita and others.",
        "industry"
      ),
      sources: [
        { label: "Create an Ocean account", url: "https://support.ocean.inc/hc/en-us/articles/5764433437470-How-do-I-create-an-Ocean-account", type: "operator" },
        { label: "Airport cash?", url: "https://support.ocean.inc/hc/en-us/articles/5764399387678-Can-I-receive-my-tax-refund-in-cash-at-the-airport", type: "operator" },
        { label: "Fees", url: "https://support.ocean.inc/hc/en-us/articles/5764425049502-Are-there-any-fees-for-refunds", type: "operator" },
        { label: "Card registration help", url: "https://support.ocean.inc/hc/en-us/articles/5764417234590-What-should-I-do-if-I-can-t-register-my-card-for-a-refund", type: "operator" }
      ]
    },
    {
      id: "cash-japan",
      kind: "network",
      name: "Cash Japan",
      nameZh: "Cash Japan（機場現金）",
      company: "キャッシュジャパン株式会社",
      searchText: "Cash Japan キャッシュジャパン 成田 關西 神戶 福岡 新千歲 中部 10%",
      account: field(
        "唔使開 Cash Japan 帳戶。用購物時同一本護照，喺機台或櫃位掃描／出示。不過有啲退稅業者（例如 JPrefund）仍要你事先選機場現金。",
        "No Cash Japan account. Scan or show the same passport used at the shop. Some refund operators (for example JPrefund) still want you to choose airport cash first.",
        "operator",
        { value: "no" }
      ),
      cash: field(
        "呢個就係機場現金網絡。地點：成田 T1/T2/T3、關西 T1/T2、神戶 T2、福岡國際、新千歲國際、中部 T1/T2。無羽田、無那霸。",
        "This is an airport cash network. Locations: Narita T1/T2/T3, Kansai T1/T2, Kobe T2, Fukuoka International, New Chitose International, Chubu Centrair T1/T2. Not Haneda or Naha.",
        "operator",
        { value: "yes" }
      ),
      feeGeneral: field(
        "收退稅業者指示嘅退稅額 10%，同店舖／業者手續費分開計。條款寫每筆或會有上下限，但 Cash Japan 條款無寫日圓金額。扣費後再按 ¥50 單位四捨五入。",
        "10% of the refund amount the operator instructs, charged separately from shop or operator fees. Terms say a per-transaction minimum or maximum may apply, but they do not state the yen amounts. The amount after the fee is then rounded to the nearest ¥50.",
        "operator"
      ),
      feeCard: field(
        "唔適用（只付日圓現金）。",
        "Not applicable (yen cash only).",
        "operator"
      ),
      feeCash: field(
        "退稅額 10%。條款提到或有每筆上下限，但無寫金額。第三方常寫最低 ¥100、最高 ¥500——Cash Japan 條款未確認。機台每筆最多 ¥100,000；超過要有人櫃位（有先得），地點頁寫有人櫃位每名旅客最多 ¥2,000,000。",
        "10% of the refund. A min/max may apply, but yen amounts are not in the terms. Third-party reports of ¥100–¥500 are unconfirmed on Cash Japan’s terms. Kiosk max ¥100,000 per refund; above that a staffed counter (where available), with a locations-page cap of ¥2,000,000 per traveller.",
        "operator",
        { thirdPartyNote: true }
      ),
      cvv: field(
        "唔適用（現金網絡，唔綁卡）。",
        "Not applicable (cash network; no card registration).",
        "operator",
        { value: "na" }
      ),
      methods: field(
        "只付日圓現金。合作業者（2026年11月1日條款）：GMO（J-TaxRefund）、Global Blue TFS Japan、SB Payment Service（JPrefund）、IntaSect（InTaxFree）。名單以外嘅業者唔得。",
        "Yen cash only. Operators in the 1 Nov 2026 terms: GMO (J-TaxRefund), Global Blue TFS Japan, SB Payment Service (JPrefund), IntaSect (InTaxFree). Other operators are not paid.",
        "operator"
      ),
      deadline: field(
        "要先完成海關核對，並喺購買起 90 日內離境。",
        "Do the customs check first, and leave Japan within 90 days of purchase.",
        "operator"
      ),
      stores: field(
        "視乎購物嗰間舖用邊個退稅業者，唔係 Cash Japan 自己揀店。",
        "Depends on which refund operator the shop uses — Cash Japan does not pick the shops.",
        "operator"
      ),
      sources: [
        { label: "Cash Japan terms", url: "https://www.cashjapan.com/ja/terms-and-conditions/", type: "operator" },
        { label: "Cash Japan locations", url: "https://www.cashjapan.com/get-your-refund/", type: "operator" },
        { label: "Cash Japan FAQ", url: "https://www.cashjapan.com/faq/", type: "operator" }
      ]
    },
    {
      id: "glory",
      kind: "network",
      name: "Glory Self Tax Refund",
      nameZh: "Glory Self Tax Refund（機場現金機）",
      company: "GLORY LTD. / Japan Airport Terminal",
      searchText: "Glory Self Tax Refund 羽田 成田 那霸 1.1% Haneda Naha",
      account: field(
        "唔使開 Glory 帳戶。機台掃護照。官網寫使用前必須事先向退稅業者登記資料。",
        "No Glory account. Scan your passport at the machine. The site says you must register your information with the refund operator in advance.",
        "operator",
        { value: "no" }
      ),
      cash: field(
        "呢個就係機場現金機。地點：羽田 T2（入境審查後，6:45–翌日 1:30）、羽田 T3（入境審查後，全日）、成田 T1/T2（安檢前，6:00–24:00）、那霸（入境審查後，6:45–21:30）。無關西、神戶、福岡、新千歲、中部、羽田 T1。",
        "This is an airport cash-machine network. Haneda T2 (after immigration, 6:45–01:30) and T3 (after immigration, 24h); Narita T1 and T2 (before security, 6:00–24:00); Naha (after immigration, 6:45–21:30). Not Kansai, Kobe, Fukuoka, New Chitose, Chubu or Haneda T1.",
        "operator",
        { value: "yes" }
      ),
      feeGeneral: field(
        "Glory 條款（2026年11月1日生效）：機台費可以係未稅購物額 1.1%（含稅），或者用 Glory 指定比率乘以扣完業者費之後嘅退稅額。少過 ¥100 嘅零數會捨去（最少出 ¥100）。",
        "Glory terms (effective 1 Nov 2026): the machine fee is either 1.1% (tax incl.) of the pre-tax purchase price, or a Glory rate applied to the refund left after the operator’s fees. Fractions under ¥100 are dropped (minimum payout ¥100).",
        "operator"
      ),
      feeCard: field(
        "唔適用（只付日圓現金）。",
        "Not applicable (yen cash only).",
        "operator"
      ),
      feeCash: field(
        "同上：未稅價 1.1%（含稅），或 Glory 另一計算方式。最高 ¥1,000,000，業者可以另設更低上限。一本護照一次辦理。",
        "As above: 1.1% (tax incl.) of the pre-tax price, or Glory’s alternative rate. Maximum ¥1,000,000; operators may set a lower cap. One passport per transaction.",
        "operator"
      ),
      cvv: field(
        "唔適用（現金網絡，唔綁卡）。",
        "Not applicable (cash network; no card registration).",
        "operator",
        { value: "na" }
      ),
      methods: field(
        "只付日圓現金。合作業者：J&J Tax Free、Smart Technologies & Resources（JPrefund）、Global Tax Free-Planet、AddSmart、LINKTIVITY、IntaSect。名單無 Global Blue。",
        "Yen cash only. Operators: J&J Tax Free, Smart Technologies & Resources (JPrefund), Global Tax Free-Planet, AddSmart, LINKTIVITY, IntaSect. Global Blue is not on the list.",
        "operator"
      ),
      deadline: field(
        "要先喺托運行李前完成海關機核對。條款亦寫申請要喺購買翌日計 90 日內。",
        "Complete the customs kiosk check before bag drop. The terms also say the application must be within 90 days from the day after purchase.",
        "operator"
      ),
      stores: field(
        "視乎購物嗰間舖用邊個退稅業者。",
        "Depends on which refund operator the shop uses.",
        "operator"
      ),
      sources: [
        { label: "Glory Self Tax Refund", url: "https://www.glory.co.jp/selftaxrefund/en/", type: "operator" },
        { label: "Glory terms (1 Nov 2026, PDF)", url: "https://www.glory.co.jp/files/user/selftaxrefund/pdf/STRterms_EN_20261101.pdf", type: "operator" }
      ]
    }
  ];

  function norm(s) {
    return String(s || "").toLowerCase();
  }

  function fieldText(f) {
    if (!f) return "";
    return (f.zh || "") + " " + (f.en || "");
  }

  function filterOperators(list, query) {
    var q = norm(query).trim();
    var src = list || OPERATORS_COMPARISON;
    if (!q) return src.slice();
    return src.filter(function (op) {
      var hay = [
        op.name,
        op.nameZh,
        op.company,
        op.searchText,
        op.kind,
        fieldText(op.account),
        fieldText(op.cash),
        fieldText(op.feeGeneral),
        fieldText(op.feeCard),
        fieldText(op.feeCash),
        fieldText(op.cvv),
        fieldText(op.methods),
        fieldText(op.deadline),
        fieldText(op.stores)
      ].join(" ");
      return norm(hay).indexOf(q) !== -1;
    });
  }

  function escapeText(s) {
    return String(s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function sourceChip(field) {
    if (!field) return "";
    var type = field.sourceType || "operator";
    var row = SRC[type] || SRC.operator;
    var unconfirmed = field.confirmed === false || type === "thirdParty" || field.thirdPartyNote;
    var label = row.zh + " · " + row.en;
    if (field.thirdPartyNote && type !== "thirdParty") label += "；含第三方未確認";
    return '<span class="source-chip' + (unconfirmed ? " is-unconfirmed" : "") + '">' + escapeText(label) + "</span>";
  }

  function renderField(labelZh, labelEn, field) {
    var zh = field && field.zh ? field.zh : "未確認";
    var en = field && field.en ? field.en : "Unconfirmed";
    return (
      '<div class="op-row"><div class="op-row-label">' + escapeText(labelZh) +
      "<small>" + escapeText(labelEn) + "</small></div>" +
      '<div class="op-row-value">' + escapeText(zh) +
      '<span class="en">' + escapeText(en) + "</span>" +
      sourceChip(field) + "</div></div>"
    );
  }

  /** Fallback renderer used if a stale app.js has no Operators tab code. */
  function mountList() {
    if (typeof document === "undefined") return;
    var listEl = document.getElementById("operator-list");
    var emptyEl = document.getElementById("op-empty");
    var researchedEl = document.getElementById("op-researched");
    if (researchedEl && !researchedEl.textContent) {
      researchedEl.textContent =
        "資料查核日期 Last researched：" + RESEARCHED_ON_LABEL_ZH + " / " + RESEARCHED_ON_LABEL_EN;
    }
    if (!listEl) return;
    var query = "";
    var search = document.getElementById("op-search");
    if (search) query = search.value;
    var filter = "all";
    var on = document.querySelector(".op-filter[aria-pressed='true'], .op-filter.is-on");
    if (on) filter = on.getAttribute("data-filter") || "all";
    var list = filterOperators(OPERATORS_COMPARISON, query).filter(function (op) {
      if (filter === "network") return op.kind === "network";
      if (filter === "cash-yes") return op.cash && op.cash.value === "yes";
      if (filter === "account-yes") {
        return op.account && (op.account.value === "yes" || op.account.value === "email");
      }
      return true;
    });
    listEl.innerHTML = list.map(function (op) {
      var kindZh = op.kind === "network" ? "機場現金網絡" : "退稅業者";
      var kindEn = op.kind === "network" ? "Airport cash network" : "Refund operator";
      var links = (op.sources || []).map(function (s) {
        return '<a href="' + escapeText(s.url) + '" target="_blank" rel="noopener noreferrer">' + escapeText(s.label) + "</a>";
      }).join("");
      return (
        '<li class="operator-card" data-id="' + escapeText(op.id) + '">' +
        '<div class="operator-card-head"><p class="operator-kicker">' + escapeText(kindZh) + " · " + escapeText(kindEn) + "</p>" +
        "<h3>" + escapeText(op.nameZh || op.name) + "</h3>" +
        (op.company ? '<p class="operator-company">' + escapeText(op.company) + "</p>" : "") +
        "</div>" +
        renderField("使唔使開戶", "Account", op.account) +
        renderField("可唔可以退現金", "Cash", op.cash) +
        renderField("手續費", "Fee", op.feeGeneral) +
        renderField("信用卡手續費", "Card fee", op.feeCard) +
        renderField("現金手續費", "Cash fee", op.feeCash) +
        renderField("需唔需要 CVV", "CVV", op.cvv) +
        renderField("其他退款方式", "Methods", op.methods) +
        renderField("登記期限", "Deadline", op.deadline) +
        renderField("已知店舖", "Known stores", op.stores) +
        '<div class="op-row"><div class="op-row-label">來源連結<small>Sources</small></div>' +
        '<div class="op-row-value"><div class="op-links">' + links + "</div></div></div></li>"
      );
    }).join("");
    if (emptyEl) emptyEl.hidden = list.length > 0;
  }

  var API = {
    RESEARCHED_ON: RESEARCHED_ON,
    RESEARCHED_ON_LABEL_ZH: RESEARCHED_ON_LABEL_ZH,
    RESEARCHED_ON_LABEL_EN: RESEARCHED_ON_LABEL_EN,
    SRC: SRC,
    OPERATORS_COMPARISON: OPERATORS_COMPARISON,
    filterOperators: filterOperators,
    mountList: mountList
  };

  if (typeof module !== "undefined" && module.exports) {
    module.exports = API;
  }
  global.TaxFreeOperators = API;
})(typeof window !== "undefined" ? window : globalThis);
