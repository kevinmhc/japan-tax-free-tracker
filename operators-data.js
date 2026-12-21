/* Japan Tax-Free Tracker — static operator comparison data.
 * Loaded as a plain script. No network requests. No personal data.
 * Researched 1 Dec 2026, Asia/Tokyo. Facts without a source are marked unconfirmed.
 */
(function (global) {
  "use strict";

  var RESEARCHED_ON = "2026-12-21";
  var RESEARCHED_ON_LABEL_ZH = "2026年12月21日（東京時間）";
  var RESEARCHED_ON_LABEL_EN = "21 Dec 2026, Asia/Tokyo";

  var SRC = {
    official: { zh: "官方", en: "Official" },
    operator: { zh: "退稅公司", en: "Operator" },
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
        "退稅公司無另列綁卡費。若扣完店舖手續費後少過 ¥2,000，Visa 每筆再收 US$0.70。加拿大、巴西 Visa 唔退。發卡行或會收外匯／海外手續費。",
        "No separate J&J card-registration fee stated. Visa adds US$0.70 if the refund after the shop fee is under ¥2,000. No Visa refunds to Canada or Brazil. Your issuer may add FX fees.",
        "operator"
      ),
      feeCash: field(
        "先扣店舖／退稅公司費，再加 Cash Japan 退稅額 10%，或 Glory 嘅機台費。",
        "Shop/operator fee, plus Cash Japan’s 10% of the refund or Glory’s machine fee.",
        "operator"
      ),
      cvv: field(
        "退稅公司規定信用卡要做 3-D Secure。表格使唔使填 CVV，退稅公司頁面未寫明。旅客實測同媒體報道話要填 CVV（第三方，未確認）。",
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
        "UNIQLO、松本清（店舖官方確認）。Don Quijote／PPIH 官方指定退稅服務為 J-TaxRefund。",
        "UNIQLO and Matsumoto Kiyoshi (store-confirmed). Don Quijote / PPIH officially names J-TaxRefund as its refund service.",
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
        "退稅公司無另列信用卡手續費；仍會扣該店嘅退稅手續費。發卡行或會收外匯費。",
        "No separate published Global Blue card fee; the shop’s refund fee still applies. Your issuer may add FX fees.",
        "operator"
      ),
      feeCash: field(
        "機場領現：Cash Japan 再收退稅額 10%（疊加店舖手續費）。市區領現 5%（¥150–¥500）只係第三方報道，店舖／退稅公司頁面未確認。",
        "Airport cash: Cash Japan takes another 10% of the refund, on top of the shop fee. A 5% (¥150–¥500) city-cash fee appears only in third-party reports and is unconfirmed on the store or operator pages read.",
        "operator",
        { thirdPartyNote: true }
      ),
      cvv: field(
        "退稅公司條款未寫明要唔要 CVV。旅客實測同媒體報道：只要卡號、持卡人姓名同到期日，唔使 CVV（第三方，未確認）。",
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
        "三井 Outlet、LaLaport、Canal City 博多等 PIE VAT Station（業界／退稅公司）。",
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
        "未另列退稅公司期限。官方只寫過關確認之後先處理退稅。",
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
        "未另列退稅公司登記期限。海關 90 日由取貨日起計。",
        "No separate operator registration deadline found. The 90-day customs period is counted from the pickup date.",
        "operator"
      ),
      stores: field(
        "只限 WAmazing Shop 網上訂購、日本取貨。唔係一般街舖嘅退稅公司。注意另有 Digital Wallet 嘅「TAX REFUND JAPAN」，係 SAMURAI TAX 嘅匯款伙伴，唔係同一間。",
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
        "商戶頁寫：購物時或喺退稅公司 App 登記卡號或電子錢包代碼。旅客端 App／網站流程今次未核對，細節未確認。",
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
        "退稅公司自身現金費未確認；領現時仍會加 Cash Japan 10% 或 Glory 機台費。",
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
      id: "donki",
      kind: "operator",
      name: "Don Quijote / PPIH",
      nameZh: "Don Quijote／PPIH",
      company: "J-TaxRefund",
      searchText: "Don Quijote PPIH 驚安 ドンキ J-TaxRefund",
      account: field("要。官方指定 J-TaxRefund，用 j-taxrefund.com 登記退款方式。", "Required. The official refund service is J-TaxRefund; register the refund method on j-taxrefund.com.", "store", { value: "yes" }),
      cash: field("可以，機場現金仍可能有網絡費。", "Yes; airport cash may still carry a network fee.", "store", { value: "yes" }),
      feeGeneral: field("PPIH 本身唔收退稅手續費。", "PPIH charges no refund fee of its own.", "store"),
      feeCard: field("以 J-TaxRefund 登記畫面為準。", "Check the J-TaxRefund registration screen.", "operator"),
      feeCash: field("機場現金網絡費未由 PPIH 劃一公布。", "Airport cash network fees are not published as a single PPIH rate.", "store"),
      cvv: field("未確認。", "Unconfirmed.", "operator"),
      methods: field("跟 J-TaxRefund 已登記退款方式。", "Follow the refund method registered with J-TaxRefund.", "store"),
      deadline: field("購買日起計 180 日內登記退款方式。", "Register the refund method within 180 days of the purchase date.", "store"),
      stores: field("Don Quijote、驚安之殿堂及 PPIH 集團店舖。", "Don Quijote and PPIH group stores.", "store"),
      sources: [
        { label: "Don Quijote J-Tax Refund", url: "https://www.donki.com/en/j-tax-refund/", type: "store" },
        { label: "PPIH contact", url: "https://www.ppihgroup.com/qrcode/contact_us/", type: "store" },
        { label: "J-TaxRefund", url: "https://j-taxrefund.com/", type: "operator" }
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
        "唔使開 Cash Japan 帳戶。用購物時同一本護照，喺機台或櫃位掃描／出示。不過有啲退稅公司（例如 JPrefund）仍要你事先選機場現金。",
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
        "收退稅公司指示嘅退稅額 10%，同店舖／退稅公司手續費分開計。條款寫每筆或會有上下限，但 Cash Japan 條款無寫日圓金額。扣費後再按 ¥50 單位四捨五入。",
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
        "只付日圓現金。合作退稅公司（2026年11月1日條款）：GMO（J-TaxRefund）、Global Blue TFS Japan、SB Payment Service（JPrefund）、IntaSect（InTaxFree）。名單以外嘅退稅公司唔得。",
        "Yen cash only. Operators in the 1 Nov 2026 terms: GMO (J-TaxRefund), Global Blue TFS Japan, SB Payment Service (JPrefund), IntaSect (InTaxFree). Other operators are not paid.",
        "operator"
      ),
      deadline: field(
        "要先完成海關核對，並喺購買起 90 日內離境。",
        "Do the customs check first, and leave Japan within 90 days of purchase.",
        "operator"
      ),
      stores: field(
        "視乎購物嗰間舖用邊間退稅公司，唔係 Cash Japan 自己揀店。",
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
        "唔使開 Glory 帳戶。機台掃護照。官網寫使用前必須事先向退稅公司登記資料。",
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
        "Glory 條款（2026年11月1日生效）：機台費可以係未稅購物額 1.1%（含稅），或者用 Glory 指定比率乘以扣完退稅公司費之後嘅退稅額。少過 ¥100 嘅零數會捨去（最少出 ¥100）。",
        "Glory terms (effective 1 Nov 2026): the machine fee is either 1.1% (tax incl.) of the pre-tax purchase price, or a Glory rate applied to the refund left after the operator’s fees. Fractions under ¥100 are dropped (minimum payout ¥100).",
        "operator"
      ),
      feeCard: field(
        "唔適用（只付日圓現金）。",
        "Not applicable (yen cash only).",
        "operator"
      ),
      feeCash: field(
        "同上：未稅價 1.1%（含稅），或 Glory 另一計算方式。最高 ¥1,000,000，退稅公司可以另設更低上限。一本護照一次辦理。",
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
        "只付日圓現金。合作退稅公司：J&J Tax Free、Smart Technologies & Resources（JPrefund）、Global Tax Free-Planet、AddSmart、LINKTIVITY、IntaSect。名單無 Global Blue。",
        "Yen cash only. Operators: J&J Tax Free, Smart Technologies & Resources (JPrefund), Global Tax Free-Planet, AddSmart, LINKTIVITY, IntaSect. Global Blue is not on the list.",
        "operator"
      ),
      deadline: field(
        "要先喺托運行李前完成海關機核對。條款亦寫申請要喺購買翌日計 90 日內。",
        "Complete the customs kiosk check before bag drop. The terms also say the application must be within 90 days from the day after purchase.",
        "operator"
      ),
      stores: field(
        "視乎購物嗰間舖用邊間退稅公司。",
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


  /* Structured shopper facts for matching, deadlines and estimates.
   * Domains are only those that appear in the research sources (operator /
   * store / official / industry pages). taxfree.jp and store FAQ hosts are
   * not treated as refund-QR domains. Never guess an operator from a URL.
   */
  var AIRPORTS = [
    { id: "narita", name: "Narita", nameZh: "成田", networks: ["cash-japan", "glory"], noteZh: "Glory 喺安檢前；Cash Japan 喺安檢後。", noteEn: "Glory is before security; Cash Japan is after security." },
    { id: "haneda", name: "Haneda", nameZh: "羽田", networks: ["glory"], noteZh: "只有 T2／T3；T1 無現金退稅服務。", noteEn: "T2 and T3 only; Terminal 1 has no cash refund service." },
    { id: "kansai", name: "Kansai", nameZh: "關西", networks: ["cash-japan"], noteZh: "", noteEn: "" },
    { id: "chubu", name: "Chubu", nameZh: "中部／中部國際", networks: ["cash-japan"], noteZh: "", noteEn: "" },
    { id: "new-chitose", name: "New Chitose", nameZh: "新千歲", networks: ["cash-japan"], noteZh: "", noteEn: "" },
    { id: "fukuoka", name: "Fukuoka", nameZh: "福岡", networks: ["cash-japan"], noteZh: "", noteEn: "" },
    { id: "naha", name: "Naha", nameZh: "那霸", networks: ["glory"], noteZh: "", noteEn: "" },
    { id: "kobe", name: "Kobe", nameZh: "神戶", networks: ["cash-japan"], noteZh: "", noteEn: "" },
    { id: "other", name: "Other", nameZh: "其他機場", networks: [], noteZh: "官方名單無 Cash Japan／Glory。", noteEn: "Not on the published Cash Japan or Glory lists." }
  ];

  var NETWORK_FEES = {
    "cash-japan": {
      model: "percent_of_remaining",
      rate: 0.10,
      labelZh: "Cash Japan：剩餘退稅額 10%",
      labelEn: "Cash Japan: 10% of the remaining refund",
      caveatZh: "條款話或有每筆上下限，但無寫日圓金額。實際合計按 ¥50 四捨五入，估算未計。",
      caveatEn: "Terms say a per-transaction min/max may apply, but yen amounts are not stated. The final total rounds to ¥50, excluded here."
    },
    "glory": {
      model: "percent_of_pretax",
      rate: 0.011,
      labelZh: "Glory：未稅價 1.1%（含稅）",
      labelEn: "Glory: 1.1% (tax incl.) of the pre-tax price",
      caveatZh: "條款亦允許另一費率。估算未扣除不足 ¥100 嘅尾數。",
      caveatEn: "Another rate may apply. Estimate excludes rounding down to ¥100."
    }
  };

  var OPERATOR_META = {
    "j-taxrefund": {
      purchaseName: "J-TaxRefund",
      domains: ["j-taxrefund.com", "j-taxfree.jp"],
      registerUrl: "https://j-taxrefund.com/",
      registrationPortal: "https://j-taxrefund.com/",
      deadline: { kind: "from_day_after_purchase", days: 180 },
      cashNetworks: ["cash-japan", "glory"],
      cashSupported: "yes",
      chips: { account: { zh: "要開戶", en: "Required" }, cash: { zh: "得", en: "Yes" }, cardFee: { zh: "由店舖定", en: "Set by the shop" }, cashFee: { zh: "再加網絡費", en: "Plus network fee" }, cvv: { zh: "要 3-D Secure", en: "3-D Secure required" } },
      fees: {
        known: false,
        model: "set_by_shop",
        labelZh: "手續費由店舖定，無劃一比率。",
        labelEn: "The fee is set by the shop; no single rate.",
        storeOverrides: [
          { id: "uniqlo", match: "uniqlo", model: "percent_of_tax", rate: 0.10, approx: true, name: "UNIQLO", labelZh: "UNIQLO：約退稅額 10%", labelEn: "UNIQLO: about 10% of the refund" }
        ]
      }
    },
    "global-blue": {
      purchaseName: "Global Blue",
      domains: ["globalblue.com"],
      registerUrl: "",
      deadline: null,
      cashNetworks: ["cash-japan"],
      cashSupported: "yes",
      chips: { account: { zh: "櫃位或 App", en: "Counter or app" }, cash: { zh: "Cash Japan", en: "Cash Japan" }, cardFee: { zh: "由店舖定", en: "Set by the shop" }, cashFee: { zh: "再加 10%", en: "Plus 10%" }, cvv: { zh: "未確認", en: "Unconfirmed" } },
      fees: {
        known: false,
        model: "set_by_shop",
        labelZh: "每間舖自己定，無劃一 Global Blue 比率。",
        labelEn: "Set per shop; no single Global Blue rate.",
        storeOverrides: [
          { id: "takashimaya", match: "takashimaya", model: "percent_of_tax_tier", rate: 0.23, rateHighValue: 0.21, thresholdPretax: 1000000, name: "Takashimaya", labelZh: "高島屋：稅額 23%（未稅滿 ¥1M 就 21%）", labelEn: "Takashimaya: 23% of the tax (21% if pre-tax ≥ ¥1M)" },
          { id: "daimaru", match: "daimaru", model: "percent_of_pretax_upto", rate: 0.023, name: "Daimaru Shinsaibashi", labelZh: "大丸心齋橋：未稅價唔多過 2.3%（店舖有寫費用；頁面無寫係 Global Blue）", labelEn: "Daimaru Shinsaibashi: up to 2.3% of pre-tax (store-stated fee; operator not named on that page)" }
        ]
      }
    },
    "pie-vat": {
      purchaseName: "PIE VAT",
      domains: ["pievat.com", "help.pievat.com"],
      registerUrl: "https://app.pievat.com/users/sign_up",
      registrationPortal: "https://app.pievat.com/users/sign_up",
      deadline: { kind: "on_purchase_date" },
      cashNetworks: [],
      cashSupported: "no",
      chips: { account: { zh: "要 App", en: "App required" }, cash: { zh: "唔得", en: "No" }, cardFee: { zh: "未稅 1.5–3.36%", en: "1.5–3.36% of pre-tax" }, cashFee: { zh: "唔適用", en: "N/A" }, cvv: { zh: "未確認", en: "Unconfirmed" } },
      fees: {
        known: true,
        model: "compound_percent_of_pretax",
        rateMin: 0.015,
        rateMax: 0.03,
        extraMin: 0.0028,
        extraMax: 0.0036,
        labelZh: "服務費未稅價 1.5%–3.0%，另加提領費 0.28%–0.36%，一齊從退稅額扣。",
        labelEn: "Service fee 1.5%–3.0% of pre-tax plus a withdrawal fee of 0.28%–0.36%, both deducted from the refund."
      }
    },
    "jprefund": {
      purchaseName: "JPrefund",
      domains: ["jprefund.com", "jprefund.jp"],
      registerUrl: "https://jprefund.com/",
      registrationPortal: "https://jprefund.com/",
      deadline: { kind: "from_purchase", days: 200 },
      cashNetworks: ["cash-japan", "glory"],
      cashSupported: "yes",
      chips: { account: { zh: "要開戶", en: "Required" }, cash: { zh: "得", en: "Yes" }, cardFee: { zh: "未確認", en: "Unconfirmed" }, cashFee: { zh: "再加網絡費", en: "Plus network fee" }, cvv: { zh: "未確認", en: "Unconfirmed" } },
      fees: {
        known: false,
        model: "unknown",
        labelZh: "會扣處理費同匯款費，公開頁面無寫比率。",
        labelEn: "Processing and remittance fees are deducted; exact percentages are not on the public pages."
      }
    },
    "gtf-planet": {
      purchaseName: "GTF-Planet",
      domains: ["gtf-planet.co.jp", "jpsmart.gtfetrs.com", "global-taxfree.jp"],
      registerUrl: "https://jpsmart.gtfetrs.com/en",
      deadline: null,
      cashNetworks: ["glory"],
      cashSupported: "yes",
      chips: { account: { zh: "網站登記", en: "Register on the website" }, cash: { zh: "Glory 現金機", en: "Glory cash machine" }, cardFee: { zh: "未確認", en: "Unconfirmed" }, cashFee: { zh: "再加 Glory 費", en: "Plus Glory fee" }, cvv: { zh: "未確認", en: "Unconfirmed" } },
      fees: {
        known: false,
        model: "unknown",
        labelZh: "有退稅手續費，官方 FAQ 無寫金額。",
        labelEn: "A refund processing fee applies; the amount is not stated."
      }
    },
    "tourego": {
      purchaseName: "Tourego",
      domains: ["tourego.com", "getarrivo.co"],
      registerUrl: "https://getarrivo.co/ja",
      deadline: null,
      cashNetworks: [],
      cashSupported: "unconfirmed",
      chips: { account: { zh: "用手機／App", en: "Phone / app" }, cash: { zh: "未確認", en: "Unconfirmed" }, cardFee: { zh: "未稅 1.5%", en: "1.5% of pre-tax" }, cashFee: { zh: "未確認", en: "Unconfirmed" }, cvv: { zh: "未確認", en: "Unconfirmed" } },
      fees: {
        known: true,
        model: "percent_of_pretax",
        rate: 0.015,
        partial: true,
        labelZh: "原則上旅客付未稅銷售額 1.5%；亦可由店舖代付。",
        labelEn: "In principle the tourist pays 1.5% of the tax-free sales amount; a merchant-pay option exists."
      }
    },
    "japanrefund": {
      purchaseName: "JapanRefund",
      domains: ["refund.jptaxfree.net"],
      registerUrl: "https://refund.jptaxfree.net/",
      registrationPortal: "https://refund.jptaxfree.net/",
      deadline: null,
      cashNetworks: [],
      cashSupported: "unconfirmed",
      chips: { account: { zh: "要開戶", en: "Required" }, cash: { zh: "未確認", en: "Unconfirmed" }, cardFee: { zh: "未確認", en: "Unconfirmed" }, cashFee: { zh: "未確認", en: "Unconfirmed" }, cvv: { zh: "未確認", en: "Unconfirmed" } },
      fees: {
        known: false,
        model: "unknown",
        labelZh: "費用因店舖同方法而異，以登記畫面為準。",
        labelEn: "Fees vary by shop and method; check the details shown during registration."
      }
    },
    "wamazing": {
      purchaseName: "WAmazing",
      domains: ["wamazing.com"],
      registerUrl: "https://www.wamazing.com/kaimono/how-to-shop",
      deadline: null,
      cashNetworks: [],
      cashSupported: "unconfirmed",
      chips: { account: { zh: "要開戶", en: "Required" }, cash: { zh: "未確認", en: "Unconfirmed" }, cardFee: { zh: "稅額 20%（最低¥300）", en: "20% of tax (min ¥300)" }, cashFee: { zh: "未確認", en: "Unconfirmed" }, cvv: { zh: "官方唔使 CVC", en: "Official pages: no CVC" } },
      fees: {
        known: true,
        model: "percent_of_tax_min",
        rate: 0.20,
        minYen: 300,
        partial: true,
        labelZh: "人工交付取貨每次收退稅額 20%，最低 ¥300。其他提領費未計。",
        labelEn: "Staffed pickup costs 20% of tax per pickup, minimum ¥300. Other withdrawal fees excluded."
      }
    },
    "intaxfree": {
      purchaseName: "InTaxFree",
      domains: ["intapay-payment.intasect.com"],
      registerUrl: "https://intapay-payment.intasect.com/intaxfree-refund",
      deadline: null,
      cashNetworks: ["cash-japan", "glory"],
      cashSupported: "yes",
      chips: { account: { zh: "未確認", en: "Unconfirmed" }, cash: { zh: "得", en: "Yes" }, cardFee: { zh: "未確認", en: "Unconfirmed" }, cashFee: { zh: "再加網絡費", en: "Plus network fee" }, cvv: { zh: "未確認", en: "Unconfirmed" } },
      fees: {
        known: false,
        model: "unknown",
        labelZh: "未找到旅客收費表。",
        labelEn: "No shopper fee table found."
      }
    },
    "samurai-tax": {
      purchaseName: "SAMURAI TAX",
      domains: ["samurai-tax.com", "digitalwallet.co.jp"],
      registerUrl: "https://samurai-tax.com/refund",
      deadline: null,
      cashNetworks: [],
      cashSupported: "unconfirmed",
      chips: { account: { zh: "店舖留電郵", en: "Leave email at the shop" }, cash: { zh: "得", en: "Yes" }, cardFee: { zh: "€1 + 0–5%", en: "€1 + 0–5%" }, cashFee: { zh: "未確認", en: "Unconfirmed" }, cvv: { zh: "未確認", en: "Unconfirmed" } },
      fees: {
        known: true,
        partial: true,
        model: "percent_of_tax_range_plus_eur",
        rateMin: 0,
        rateMax: 0.05,
        extraEur: 1,
        labelZh: "Digital Wallet 海外匯款費：日圓匯款額 0%–5%，另加 €1（唔換算日圓，以免估匯率）。",
        labelEn: "Digital Wallet overseas remittance: 0%–5% of the yen amount plus €1 (yen value not estimated; no FX rate invented)."
      }
    },
    "ocean": {
      purchaseName: "Ocean",
      domains: ["ocean.inc", "app.ocean.inc", "service.ocean.inc", "support.ocean.inc"],
      registerUrl: "https://app.ocean.inc/",
      registrationPortal: "https://app.ocean.inc/",
      deadline: null,
      cashNetworks: [],
      cashSupported: "no",
      chips: { account: { zh: "要開戶", en: "Required" }, cash: { zh: "唔得", en: "No" }, cardFee: { zh: "未稅約 1–3%", en: "About 1–3% of pre-tax" }, cashFee: { zh: "唔適用", en: "N/A" }, cvv: { zh: "卡要有安全碼", en: "Card needs a security code" } },
      fees: {
        known: true,
        partial: true,
        model: "percent_of_pretax_range",
        rateMin: 0.01,
        rateMax: 0.03,
        labelZh: "處理費約未稅價 1%–3%，另加第三方提領費（比率未寫明，估唔到）。",
        labelEn: "Processing fee about 1%–3% of pre-tax, plus a third-party withdrawal fee (rate not stated, not estimated)."
      }
    },
    "donki": {
      purchaseName: "Don Quijote/PPIH",
      domains: [],
      registerUrl: "https://j-taxrefund.com/",
      registrationPortal: "https://j-taxrefund.com/",
      deadline: { kind: "from_purchase", days: 180 },
      cashNetworks: [],
      cashSupported: "unconfirmed",
      chips: { account: { zh: "要登記", en: "Registration required" }, cash: { zh: "得", en: "Yes" }, cardFee: { zh: "PPIH 唔收", en: "PPIH charges none" }, cashFee: { zh: "網絡費未確認", en: "Network fee unconfirmed" }, cvv: { zh: "未確認", en: "Unconfirmed" } },
      fees: {
        known: true,
        model: "none",
        rate: 0,
        labelZh: "PPIH 本身唔收退稅手續費。官方退稅服務為 J-TaxRefund。",
        labelEn: "PPIH charges no refund fee of its own. The official refund service is J-TaxRefund."
      }
    },
    "cash-japan": {
      purchaseName: null,
      domains: ["cashjapan.com"],
      registerUrl: "https://www.cashjapan.com/get-your-refund/",
      deadline: null,
      cashNetworks: ["cash-japan"],
      cashSupported: "yes",
      chips: { account: { zh: "唔使開戶", en: "Not required" }, cash: { zh: "機場現金", en: "Airport cash" }, cardFee: { zh: "唔適用", en: "N/A" }, cashFee: { zh: "退稅額 10%", en: "10% of the refund" }, cvv: { zh: "唔適用", en: "N/A" } },
      fees: { known: true, model: "network_only", network: "cash-japan", labelZh: "Cash Japan 收剩餘退稅額 10%。", labelEn: "Cash Japan takes 10% of the remaining refund." }
    },
    "glory": {
      purchaseName: null,
      domains: ["glory.co.jp"],
      registerUrl: "https://www.glory.co.jp/selftaxrefund/en/",
      deadline: null,
      cashNetworks: ["glory"],
      cashSupported: "yes",
      chips: { account: { zh: "唔使開戶", en: "Not required" }, cash: { zh: "機場現金機", en: "Airport cash machine" }, cardFee: { zh: "唔適用", en: "N/A" }, cashFee: { zh: "未稅 1.1%", en: "1.1% of pre-tax" }, cvv: { zh: "唔適用", en: "N/A" } },
      fees: { known: true, model: "network_only", network: "glory", labelZh: "Glory 機台費為未稅價 1.1%（或另一未公布算法）。", labelEn: "Glory machine fee is 1.1% of the pre-tax price (or an unstated alternative)." }
    }
  };

  /* Store-confirmed PPIH fee (operator itself is unconfirmed). */
  var STORE_OPERATORS = {
    "Don Quijote/PPIH": {
      purchaseName: "Don Quijote/PPIH",
      domains: [],
      registerUrl: "https://j-taxrefund.com/",
      registrationPortal: "https://j-taxrefund.com/",
      deadline: { kind: "from_purchase", days: 180 },
      cashNetworks: [],
      cashSupported: "unconfirmed",
      chips: { account: { zh: "要登記", en: "Registration required" }, cash: { zh: "得", en: "Yes" }, cardFee: { zh: "PPIH 唔收", en: "PPIH charges none" }, cashFee: { zh: "網絡費未確認", en: "Network fee unconfirmed" }, cvv: { zh: "未確認", en: "Unconfirmed" } },
      fees: {
        known: true,
        model: "none",
        rate: 0,
        labelZh: "PPIH 本身唔收退稅手續費；機場現金仍可能有網絡費。合作退稅公司未由店舖官方確認，所以唔套用 Cash Japan／Glory 名單。",
        labelEn: "PPIH charges no refund fee of its own; airport cash may still carry a network fee. The operator is unconfirmed, so Cash Japan / Glory lists are not applied."
      }
    }
  };

  function normalizeHost(host) {
    if (!host) return "";
    return String(host).trim().toLowerCase().replace(/^\.+/, "").replace(/^www\./, "");
  }

  function hostFromText(text) {
    if (text == null) return "";
    var raw = String(text).trim();
    if (!raw) return "";
    var candidates = [raw];
    if (!/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(raw)) candidates.push("https://" + raw);
    var i, u;
    for (i = 0; i < candidates.length; i++) {
      try {
        u = new URL(candidates[i]);
        if (u.hostname) return normalizeHost(u.hostname);
      } catch (err) {}
    }
    var m = raw.match(/([a-z0-9-]+(?:\.[a-z0-9-]+)+)/i);
    return m ? normalizeHost(m[1]) : "";
  }

  function hostMatchesDomain(host, domain) {
    var h = normalizeHost(host);
    var d = normalizeHost(domain);
    if (!h || !d) return false;
    return h === d || h.slice(-(d.length + 1)) === "." + d;
  }

  /** Match a decoded QR URL to at most one operator. Never guess. */
  function matchOperatorFromUrl(text) {
    var host = hostFromText(text);
    if (!host) return { match: false, reason: "invalid", host: "" };
    var hits = [];
    var id, meta, i, domains;
    for (id in OPERATOR_META) {
      if (!Object.prototype.hasOwnProperty.call(OPERATOR_META, id)) continue;
      meta = OPERATOR_META[id];
      domains = meta.domains || [];
      for (i = 0; i < domains.length; i++) {
        if (hostMatchesDomain(host, domains[i])) {
          hits.push(id);
          break;
        }
      }
    }
    if (hits.length === 1) {
      meta = OPERATOR_META[hits[0]];
      return {
        match: true,
        id: hits[0],
        purchaseName: meta.purchaseName || "",
        kind: (function () {
          for (var k = 0; k < OPERATORS_COMPARISON.length; k++) {
            if (OPERATORS_COMPARISON[k].id === hits[0]) return OPERATORS_COMPARISON[k].kind;
          }
          return "operator";
        })(),
        host: host,
        registerUrl: meta.registerUrl || ""
      };
    }
    return { match: false, reason: hits.length ? "ambiguous" : "unrecognised", host: host, ids: hits };
  }

  function metaByPurchaseName(name) {
    if (!name) return null;
    if (STORE_OPERATORS[name]) return STORE_OPERATORS[name];
    var id;
    for (id in OPERATOR_META) {
      if (OPERATOR_META[id].purchaseName === name) return OPERATOR_META[id];
    }
    return null;
  }

  function metaById(id) {
    return OPERATOR_META[id] || STORE_OPERATORS[id] || null;
  }

  function shopMatchesOverride(shop, override) {
    if (!shop || !override || !override.match) return false;
    return String(shop).toLowerCase().indexOf(String(override.match).toLowerCase()) !== -1;
  }

  var ENTRY_LABELS = {
    registration_portal: { zh: "官方登記入口", en: "Official registration portal" },
    transaction_qr: { zh: "收據交易 QR", en: "Transaction-specific receipt QR" },
    info_page: { zh: "官方說明", en: "Official info guide" },
    app_store: { zh: "App Store", en: "App Store" },
    support_page: { zh: "官方支援", en: "Official support" },
    store_counter: { zh: "店舖櫃位", en: "Store counter" }
  };

  function guide(requirement, entryPoints, deadlineZh, deadlineEn, confirmZh, confirmEn, collectZh, collectEn, supportZh, supportEn, nextZh, nextEn) {
    return {
      requirement: requirement,
      entryPoints: entryPoints,
      deadlineText: { zh: deadlineZh, en: deadlineEn },
      confirmation: { zh: confirmZh, en: confirmEn },
      collection: { zh: collectZh, en: collectEn },
      support: { zh: supportZh, en: supportEn },
      nextStep: { zh: nextZh, en: nextEn },
      verifiedOn: "2026-12-21"
    };
  }

  var REGISTRATION_GUIDES = {
    "J-TaxRefund": guide("required",
      [{ type: "registration_portal", url: "https://j-taxrefund.com/" }, { type: "registration_portal", url: "https://j-taxrefund.com/welcome" }, { type: "transaction_qr" }, { type: "info_page", url: "https://j-taxfree.jp/service/j-taxrefund/" }],
      "購買翌日計起 180 日內完成開戶、護照核對同退款方式。", "Within 180 days starting from the day after purchase: account, passport ID verification, and refund method.",
      "主畫面顯示未完成事項或退稅狀態；退稅紀錄列出每筆購物。", "Home shows incomplete tasks or refund status; tax-free history lists each purchase.",
      "過海關後自動轉入已登記方式，或喺支援嘅機場取現金。", "After customs clearance, automatic transfer to the registered method, or airport cash where supported.",
      "j-taxrefund.com 選單 → Contact Us（要國籍同護照號碼，每 24 小時一次）。", "Menu → Contact Us inside j-taxrefund.com (nationality and passport number, 1 inquiry per 24 hours).",
      "用官方登記入口或收據 QR 完成開戶、護照核對同退款方式。", "Use the official portal or receipt QR to finish account, passport check, and refund method."),
    "Global Blue": guide("optional_or_conditional",
      [{ type: "transaction_qr" }, { type: "store_counter" }, { type: "app_store" }, { type: "support_page", url: "https://cs.globalblue.com/s/?language=en_US" }, { type: "info_page", url: "https://www.globalblue.com/en/shoppers/how-to-shop-tax-free/destinations/japan" }],
      "未有官方公布嘅出發前登記期限。申領由海關確認起計 3 個月有效；如果出發後 3 星期仍未指定或喺 Global Blue 櫃位申領，會寄虛擬預付卡去購物時留低嘅電郵。", "No pre-departure registration deadline published. Claim valid 3 months from customs validation; if nothing is designated or claimed at a Global Blue counter by 3 weeks after departure, a virtual prepaid card is sent to the email given at purchase.",
      "店舖或 Global Blue App／MCC 儲存付款資料；可用 Global Blue tracking 追蹤。", "Payment details saved in store or the Global Blue App / MCC; track via Global Blue tracking.",
      "方法可能喺店舖揀；否則當機場現金處理。", "The method may be chosen at the store; otherwise it is treated as airport cash.",
      "https://cs.globalblue.com/s/?language=en_US（文件編號、聊天）。", "https://cs.globalblue.com/s/?language=en_US (Doc ID, chat).",
      "如果店舖未揀退款方法，出發前用收據 QR、Global Blue App 或櫃位確認。", "If the store did not choose a method, confirm it before departure with the receipt QR, Global Blue App, or a counter."),
    "PIE VAT": guide("required",
      [{ type: "app_store", url: "https://apps.apple.com/us/app/id1438421140" }, { type: "registration_portal", url: "https://app.pievat.com/users/sign_up" }, { type: "transaction_qr" }, { type: "info_page", url: "https://pievat.com/tourists/japan" }, { type: "info_page", url: "https://help.pievat.com/en/collections/11755806-tax-free-shopping-in-japan" }],
      "購買當日，喺店舖或退稅櫃位完成。", "Same day as purchase, at the store or tax-free counter.",
      "PIE VAT App 追蹤申請狀態；批准後退稅會出現喺 App。", "Application status is tracked in the PIE VAT app; the refund appears in the app after approval.",
      "海關確認後，可喺 App 提領到卡／銀行／PayPal／WeChat，18 個月內（一般約 15 個工作天；2026年11月17日有延遲通知）。", "After customs verification, withdraw in the app to card, bank, PayPal, or WeChat within 18 months (normally about 15 business days; delay notice posted 17 Nov 2026).",
      "App 內網上聊天；support@piesystems.io。", "In-app online chat; support@piesystems.io.",
      "購買當日用 App、官方登記入口或收據 QR 完成登記。網頁後備要用 6 位申領碼。", "Register on the purchase day with the app, official portal, or receipt QR. The web fallback uses a 6-digit claim code."),
    "JPrefund": guide("required",
      [{ type: "registration_portal", url: "https://jprefund.com/" }, { type: "transaction_qr" }],
      "購買日起計 200 日內（回國後仍可網上辦理）。", "Within 200 days of the purchase date (possible online even after returning home).",
      "購物紀錄顯示「Refund request received. Processing is underway」；如果提示完成身份核對，即係未完成。", "Purchase record shows “Refund request received. Processing is underway”; prompts such as “Complete your identity verification” mean incomplete.",
      "以 JPrefund 公布嘅退款流程為準。", "Follow the refund flow published by JPrefund.",
      "jprefund.com 查詢表格（電郵回覆）。", "Inquiry form on jprefund.com (email reply).",
      "用官方登記入口或收據 QR 提交退稅申請並完成身份核對。", "Use the official portal or receipt QR to submit the refund request and finish identity verification."),
    "GTF-Planet": guide("required",
      [{ type: "transaction_qr", url: "https://jpsmart.gtfetrs.com/en" }, { type: "info_page", url: "https://gtf-planet.co.jp/en/faq/customer/" }],
      "海關綠色結果翌日計起 6 個月內揀退款方式（海關之後）。", "Refund method must be selected within 6 months counting from the day after the Green customs result (post-customs).",
      "輸入護照資料後，退稅網站會顯示購物紀錄。如果冇紀錄，海關前電郵 refund@global-taxfree.jp 並附收據相片。", "Purchase history is visible on the refund website after entering passport info. If missing, email refund@global-taxfree.jp with a receipt photo before customs.",
      "以 GTF 網站顯示為準。", "Follow what the GTF refund website shows.",
      "info@global-taxfree.jp、refund@global-taxfree.jp、support@global-taxfree.jp。", "info@global-taxfree.jp, refund@global-taxfree.jp, support@global-taxfree.jp.",
      "用收據交易 QR 開啟退稅網站，海關綠色結果後揀退款方式。", "Open the refund site from the transaction receipt QR and choose a refund method after the Green customs result."),
    "Tourego": guide("unverified",
      [{ type: "info_page", url: "https://www.tourego.com/en" }, { type: "info_page", url: "https://getarrivo.co/ja" }],
      "未有官方公布 — 請查收據。", "Not officially published — check receipt.",
      "未確認 — 請查收據或店舖指示。", "Unverified — check receipt or shop instructions.",
      "未確認 — 請查收據或店舖指示。", "Unverified — check receipt or shop instructions.",
      "(050) 1732-3521（Tourego／Arrivo）。", "(050) 1732-3521 (Tourego/Arrivo).",
      "請查收據同官方說明，唔好假設登記步驟。", "Check the receipt and official info pages; do not assume a registration procedure."),
    "JapanRefund": guide("required",
      [{ type: "registration_portal", url: "https://refund.jptaxfree.net/" }, { type: "transaction_qr" }, { type: "info_page", url: "https://refund.jptaxfree.net/tax-free-guide" }],
      "未有官方公布 — 請查收據。", "Not officially published — check receipt.",
      "控制台顯示每張收據同「Your refund method has been registered.」，並註明出發時仍要海關確認。", "Dashboard shows each receipt and “Your refund method has been registered.” Customs confirmation at departure is still required.",
      "以 JapanRefund 控制台為準。", "Follow the JapanRefund dashboard.",
      "App 內支援。", "In-app support.",
      "用官方登記入口或收據 QR 登記退款方式，出發時仍要海關確認。", "Register the refund method on the official portal or receipt QR; customs confirmation at departure is still required."),
    "WAmazing": guide("required",
      [{ type: "transaction_qr" }, { type: "info_page", url: "https://www.wamazing.com/kaimono/support" }, { type: "info_page", url: "https://www.wamazing.com/kaimono/tax-free-guide" }],
      "未有官方公布 — 請查收據。", "Not officially published — check receipt.",
      "訂單詳情或退稅手續畫面會顯示退款去向。", "Refund destination is shown on order details or the refund procedure screen.",
      "以 WAmazing 畫面為準。", "Follow the WAmazing screens.",
      "WAmazing 網站聊天或查詢表格（日本時間 10:00–19:00）。", "Chat or inquiry form on the WAmazing site (10:00–19:00 JST).",
      "用收據交易 QR 完成退稅手續，並核對退款去向。", "Complete the refund procedure from the transaction receipt QR and confirm the refund destination."),
    "InTaxFree": guide("unverified",
      [{ type: "info_page", url: "https://intapay-payment.intasect.com/intaxfree-refund" }],
      "未有官方公布 — 請查收據。", "Not officially published — check receipt.",
      "未確認 — 請查收據或店舖指示。", "Unverified — check receipt or shop instructions.",
      "未確認 — 請查收據或店舖指示。", "Unverified — check receipt or shop instructions.",
      "https://intapay-payment.intasect.com/contact，電話 03-3233-3524（平日 9:00–18:00 JST）。", "https://intapay-payment.intasect.com/contact, phone 03-3233-3524 (weekdays 9:00–18:00 JST).",
      "請查收據同官方說明。", "Check the receipt and the official info page."),
    "SAMURAI TAX": guide("required",
      [{ type: "transaction_qr" }, { type: "info_page", url: "https://samurai-tax.com/tourist" }, { type: "info_page", url: "https://samurai-tax.com/refund" }],
      "未有官方公布 — 請查收據。旅客頁寫店舖申請後用 App／電郵登記；商戶頁寫海關後先收到電郵。", "Not officially published — check receipt. The tourist page says register after the store application via app or email; the merchant page says email arrives after customs.",
      "喺 SAMURAI TAX Mobile 追蹤。", "Track in SAMURAI TAX Mobile.",
      "以 SAMURAI TAX Mobile 為準。", "Follow SAMURAI TAX Mobile.",
      "https://samurai-tax.com/tourist/contact。", "https://samurai-tax.com/tourist/contact.",
      "用收據交易 QR 或 SAMURAI TAX Mobile 跟進，並以收據為準。", "Follow up with the receipt QR or SAMURAI TAX Mobile, and check the receipt."),
    "Ocean": guide("required",
      [{ type: "registration_portal", url: "https://app.ocean.inc/" }, { type: "transaction_qr" }, { type: "info_page", url: "https://support.ocean.inc/hc/en-us" }],
      "未有官方公布 — 請查收據。建議海關確認前完成。180 日限制係海關批准後嘅提領期限，唔係登記期限。", "Not officially published — check receipt. Recommended before customs confirmation. The 180-day limit is for withdrawal after customs approval, not registration.",
      "Ocean 帳戶顯示 Pending（等海關）或 Approved（錢包）。", "Ocean account shows Pending (waiting customs) or Approved (wallet).",
      "海關批准後喺錢包處理。", "After customs approval, handle the refund in the wallet.",
      "https://support.ocean.inc/hc/en-us。", "https://support.ocean.inc/hc/en-us.",
      "用官方登記入口 https://app.ocean.inc/ 或收據 QR 開戶並登記。", "Create the account and register on the official portal https://app.ocean.inc/ or the receipt QR."),
    "Don Quijote/PPIH": guide("required",
      [{ type: "registration_portal", url: "https://j-taxrefund.com/" }, { type: "info_page", url: "https://www.donki.com/en/j-tax-refund/" }, { type: "info_page", url: "https://www.ppihgroup.com/qrcode/contact_us/" }, { type: "transaction_qr" }],
      "購買日起計 180 日內登記退款方式。Don Quijote／PPIH 官方指定退稅服務為 J-TaxRefund。", "Register the refund method within 180 days of the purchase date. Don Quijote / PPIH officially names J-TaxRefund as its refund service.",
      "J-TaxRefund 主畫面或退稅紀錄。", "J-TaxRefund Home screen or tax-free history.",
      "跟 J-TaxRefund 流程，海關確認後發放。", "Follow the J-TaxRefund flow; payout follows customs confirmation.",
      "https://qa.ppih.co.jp/?site_domain=donki。", "https://qa.ppih.co.jp/?site_domain=donki.",
      "用 J-TaxRefund 官方登記入口或收據 QR，喺購買日起 180 日內登記退款方式。", "Use the J-TaxRefund official portal or receipt QR and register the refund method within 180 days of purchase."),
    "Other": guide("unverified",
      [{ type: "info_page", url: "https://zenmenkyo.jp/refund-top/refund-method/" }],
      "未有官方公布 — 請查收據。", "Not officially published — check receipt.",
      "請查收據。", "Check the receipt.",
      "請查收據。", "Check the receipt.",
      "向收據上嘅店舖或退稅公司查詢。", "Ask the shop or operator named on the receipt.",
      "先補退稅公司，再按收據指示登記。", "Add the refund company first, then follow the receipt."),
    "cash-japan": guide("not_required",
      [{ type: "info_page", url: "https://www.cashjapan.com/get-your-refund/" }],
      "機場現金網絡唔使另外網上登記。購物後 90 日內要離開日本。", "Airport cash network; no separate online registration. You must leave Japan within 90 days of purchase.",
      "以退稅公司本身嘅確認方式為準。", "Use the refund company’s own confirmation method.",
      "機場現金。Cash Japan 名單包括 Global Blue、J&J、JPrefund。", "Airport cash. Cash Japan lists Global Blue, J&J, and JPrefund.",
      "以 Cash Japan 官方頁為準。", "See the official Cash Japan page.",
      "呢個係機場出款網絡，唔使另外網上登記。", "This is an airport payout network; no separate online registration."),
    "glory": guide("not_required",
      [{ type: "info_page", url: "https://www.glory.co.jp/selftaxrefund/en/" }],
      "機場現金網絡唔使另外網上登記。購物後 90 日內要離開日本。", "Airport cash network; no separate online registration. You must leave Japan within 90 days of purchase.",
      "以退稅公司本身嘅確認方式為準。", "Use the refund company’s own confirmation method.",
      "機場現金機。", "Airport cash machine.",
      "以 Glory 官方頁為準。", "See the official Glory page.",
      "呢個係機場出款網絡，唔使另外網上登記。", "This is an airport payout network; no separate online registration.")
  };

  function registrationGuide(purchaseName) {
    if (!purchaseName || purchaseName === "Other") return REGISTRATION_GUIDES.Other;
    return REGISTRATION_GUIDES[purchaseName] || REGISTRATION_GUIDES.Other;
  }

  function entryLabel(type, en) {
    var row = ENTRY_LABELS[type] || ENTRY_LABELS.info_page;
    return en ? row.en : row.zh;
  }

  function registrationDeadline(purchaseDate, purchaseName) {
    var meta = metaByPurchaseName(purchaseName);
    if (!meta || !meta.deadline || !purchaseDate) return "";
    var rule = meta.deadline;
    if (rule.kind === "on_purchase_date") return purchaseDate;
    if (rule.kind === "from_day_after_purchase" && rule.days) {
      return addDaysLocal(purchaseDate, rule.days);
    }
    if (rule.kind === "from_purchase" && rule.days) {
      return addDaysLocal(purchaseDate, rule.days);
    }
    return "";
  }

  function addDaysLocal(iso, days) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(iso || "").trim());
    if (!m) return "";
    var dt = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
    if (dt.getFullYear() !== Number(m[1]) || dt.getMonth() !== Number(m[2]) - 1 || dt.getDate() !== Number(m[3])) return "";
    dt.setDate(dt.getDate() + days);
    var y = dt.getFullYear();
    var mo = String(dt.getMonth() + 1).padStart(2, "0");
    var d = String(dt.getDate()).padStart(2, "0");
    return y + "-" + mo + "-" + d;
  }

  function yenRound(n) {
    if (!Number.isFinite(n) || n < 0) return 0;
    return Math.round(n);
  }

  function pretaxOf(p) {
    var amount = Number(p.amount) || 0;
    var tax = Number(p.tax) || 0;
    var pre = amount - tax;
    return pre > 0 ? pre : 0;
  }

  function feeFromModel(model, p, tax, pre) {
    var min = 0;
    var max = 0;
    if (!model) return { known: false, min: 0, max: 0 };
    if (model.model === "none") return { known: true, min: 0, max: 0, approx: false, labelZh: model.labelZh, labelEn: model.labelEn };
    if (model.model === "percent_of_tax" && model.rate != null) {
      min = max = yenRound(tax * model.rate);
    } else if (model.model === "percent_of_tax_tier") {
      var rate = pre >= (model.thresholdPretax || Infinity) ? model.rateHighValue : model.rate;
      min = max = yenRound(tax * rate);
    } else if (model.model === "percent_of_pretax" && model.rate != null) {
      min = max = yenRound(pre * model.rate);
    } else if (model.model === "percent_of_pretax_upto" && model.rate != null) {
      min = 0;
      max = yenRound(pre * model.rate);
    } else if (model.model === "percent_of_tax_min") {
      min = max = Math.max(yenRound(tax * model.rate), model.minYen || 0);
    } else if (model.model === "compound_percent_of_pretax") {
      min = yenRound(pre * model.rateMin) + yenRound(pre * model.extraMin);
      max = yenRound(pre * model.rateMax) + yenRound(pre * model.extraMax);
    } else if (model.model === "percent_of_pretax_range") {
      min = yenRound(pre * model.rateMin);
      max = yenRound(pre * model.rateMax);
    } else if (model.model === "percent_of_tax_range_plus_eur") {
      min = yenRound(tax * model.rateMin);
      max = yenRound(tax * model.rateMax);
    } else if (model.model === "set_by_shop" || model.model === "unknown") {
      return { known: false, min: 0, max: 0, labelZh: model.labelZh, labelEn: model.labelEn, partial: !!model.partial };
    } else {
      return { known: false, min: 0, max: 0 };
    }
    if (max < min) max = min;
    return {
      known: true,
      min: min,
      max: max,
      approx: !!model.approx,
      partial: !!model.partial,
      extraEur: model.extraEur || 0,
      labelZh: model.labelZh,
      labelEn: model.labelEn
    };
  }

  function operatorFeeForPurchase(p) {
    var tax = Number(p.tax) || 0;
    var pre = pretaxOf(p);
    var meta = metaByPurchaseName(p.operator);
    if (!meta || !meta.fees) {
      return { known: false, min: 0, max: 0, labelZh: "費用未確認／估計", labelEn: "Fee unknown / estimate" };
    }
    var fees = meta.fees;
    var overrides = fees.storeOverrides || [];
    var i, ov, applied;
    for (i = 0; i < overrides.length; i++) {
      if (shopMatchesOverride(p.shop, overrides[i])) {
        applied = feeFromModel(overrides[i], p, tax, pre);
        applied.override = overrides[i].name;
        applied.labelZh = overrides[i].labelZh;
        applied.labelEn = overrides[i].labelEn;
        applied.approx = applied.approx || !!overrides[i].approx;
        return applied;
      }
    }
    return feeFromModel(fees, p, tax, pre);
  }

  function networkFeeYen(networkId, remainingMin, remainingMax, pretax) {
    var spec = NETWORK_FEES[networkId];
    if (!spec) return { known: false, min: 0, max: 0 };
    if (spec.model === "percent_of_remaining") {
      return {
        known: true,
        min: yenRound(remainingMin * spec.rate),
        max: yenRound(remainingMax * spec.rate),
        labelZh: spec.labelZh,
        labelEn: spec.labelEn,
        caveatZh: spec.caveatZh,
        caveatEn: spec.caveatEn,
        partial: !!(spec.caveatZh || spec.caveatEn)
      };
    }
    if (spec.model === "percent_of_pretax") {
      var v = yenRound(pretax * spec.rate);
      return { known: true, min: v, max: v, labelZh: spec.labelZh, labelEn: spec.labelEn, caveatZh: spec.caveatZh, caveatEn: spec.caveatEn, partial: true };
    }
    return { known: false, min: 0, max: 0 };
  }

  function networksForAirport(airportId) {
    var i;
    for (i = 0; i < AIRPORTS.length; i++) {
      if (AIRPORTS[i].id === airportId) return AIRPORTS[i].networks.slice();
    }
    return [];
  }

  function airportById(airportId) {
    var i;
    for (i = 0; i < AIRPORTS.length; i++) {
      if (AIRPORTS[i].id === airportId) return AIRPORTS[i];
    }
    return null;
  }

  /**
   * Estimate net refund in yen. Does not invent missing fees.
   * opts.method: "card" | "cash" | "other" overrides the purchase method.
   * opts.airport: checklist airport id, used only for cash network fees.
   * Manual feePercent (on the tax amount) replaces the operator/shop fee only.
   */
  function estimateNetRefund(p, opts) {
    opts = opts || {};
    var tax = Number(p.tax) || 0;
    var pre = pretaxOf(p);
    var method = opts.method || p.refundMethod || "card";
    if (method !== "cash" && method !== "other") method = "card";
    var notes = [];
    var feeMin = 0;
    var feeMax = 0;
    var known = true;
    var partial = false;
    var approx = false;
    var extraEur = 0;

    var manual = p.feePercent;
    if (manual === "" || manual === null || manual === undefined) manual = null;
    else {
      manual = Number(manual);
      if (!Number.isFinite(manual) || manual < 0) manual = null;
    }

    var opFee;
    if (manual != null) {
      opFee = { known: true, min: yenRound(tax * (manual / 100)), max: yenRound(tax * (manual / 100)), labelZh: "手動手續費 " + manual + "%（以稅額計）", labelEn: "Manual fee " + manual + "% of the tax" };
    } else {
      opFee = operatorFeeForPurchase(p);
    }
    if (!opFee.known) {
      known = false;
      notes.push({ zh: opFee.labelZh || "費用未確認／估計", en: opFee.labelEn || "Fee unknown / estimate" });
    } else {
      feeMin += opFee.min;
      feeMax += opFee.max;
      if (opFee.labelZh) notes.push({ zh: opFee.labelZh, en: opFee.labelEn || "" });
      approx = approx || !!opFee.approx;
      partial = partial || !!opFee.partial;
      extraEur += opFee.extraEur || 0;
    }

    var cashNote = null;
    var meta = metaByPurchaseName(p.operator);
    if (method === "cash") {
      if (!meta || meta.cashSupported === "no") {
        cashNote = { zh: "呢間退稅公司官方列明唔支援機場現金。", en: "This operator’s official material does not support airport cash." };
        known = false;
      } else if (meta.cashSupported === "unconfirmed" || !meta.cashNetworks || !meta.cashNetworks.length) {
        cashNote = { zh: "機場現金是否適用未確認，所以現金網絡費估唔到。", en: "Airport cash is unconfirmed, so a network fee cannot be estimated." };
        known = false;
      } else {
        var candidates = meta.cashNetworks.slice();
        var airportId = opts.airport || opts.airportId || "";
        var atAirport = airportId ? networksForAirport(airportId) : null;
        if (atAirport) {
          candidates = candidates.filter(function (n) { return atAirport.indexOf(n) !== -1; });
          if (!candidates.length) {
            cashNote = { zh: "呢個機場嘅公開名單，冇呢間退稅公司可用嘅現金網絡。", en: "This airport’s published lists have no cash network that pays this operator." };
            known = false;
          }
        }
        if (candidates.length) {
          var remainingMin = Math.max(0, tax - (opFee.known ? opFee.max : 0));
          var remainingMax = Math.max(0, tax - (opFee.known ? opFee.min : 0));
          if (!opFee.known) {
            notes.push({ zh: "退稅公司手續費未確認，現金網絡費亦無法準確估計。", en: "The operator fee is unknown, so the cash-network fee cannot be estimated accurately." });
            known = false;
          } else {
            var nMin = Infinity;
            var nMax = 0;
            var appliedNetwork = false;
            var ni, nf;
            for (ni = 0; ni < candidates.length; ni++) {
              nf = networkFeeYen(candidates[ni], remainingMin, remainingMax, pre);
              if (!nf.known) continue;
              appliedNetwork = true;
              if (nf.min < nMin) nMin = nf.min;
              if (nf.max > nMax) nMax = nf.max;
              notes.push({ zh: nf.labelZh, en: nf.labelEn });
              if (nf.caveatZh) notes.push({ zh: nf.caveatZh, en: nf.caveatEn || "" });
              partial = partial || !!nf.partial;
            }
            if (appliedNetwork && nMin !== Infinity) {
              feeMin += nMin;
              feeMax += nMax;
            } else {
              notes.push({
                zh: "現金網絡費未有已知計算方式，所以冇完整嘅估計淨額。",
                en: "No known cash-network fee model, so there is no complete estimated net."
              });
              known = false;
            }
          }
        }
      }
      if (cashNote) notes.push(cashNote);
    }

    if (extraEur) {
      partial = true;
      notes.push({ zh: "另加 €" + extraEur + "（冇換算日圓）。", en: "Plus €" + extraEur + " (not converted to yen)." });
    }

    var netMin = Math.max(0, tax - feeMax);
    var netMax = Math.max(0, tax - feeMin);
    if (netMax < netMin) netMax = netMin;
    var shownMin = known ? netMin : null;
    var shownMax = known ? netMax : null;
    var feeKnowledge = feeKnowledgeOf(known, partial, approx, extraEur, shownMin);
    return {
      known: known,
      partial: partial || feeKnowledge === "partial",
      approx: approx,
      feeKnowledge: feeKnowledge,
      method: method,
      feeMin: known ? feeMin : null,
      feeMax: known ? feeMax : null,
      netMin: shownMin,
      netMax: shownMax,
      tax: tax,
      extraEur: extraEur,
      notes: notes,
      labelZh: known ? (feeKnowledge === "partial" ? "估計（部分未確認）" : "估計") : "費用未確認／估計",
      labelEn: known ? (feeKnowledge === "partial" ? "Estimate (partly unconfirmed)" : "Estimate") : "Fee unknown / estimate"
    };
  }

  /** known = stated fee; partial = a number that omits an unstated part; unknown = no numeric net. */
  function feeKnowledgeOf(known, partial, approx, extraEur, netMin) {
    if (!known || netMin == null) return "unknown";
    if (partial || approx || extraEur) return "partial";
    return "known";
  }

  function formatNetLabel(est) {
    if (!est || !est.known || est.netMin == null) return { zh: "費用未確認／估計", en: "Fee unknown / estimate" };
    var a = "¥" + Number(est.netMin).toLocaleString("en-US");
    var b = "¥" + Number(est.netMax).toLocaleString("en-US");
    var range = est.netMin === est.netMax ? a : a + "–" + b;
    return { zh: range + " " + est.labelZh, en: range + " " + est.labelEn };
  }

  function sumEstimates(purchases, method, airport) {
    var i, est, known = 0, unknown = 0, partialCount = 0, min = 0, max = 0, approx = false;
    var useOwn = method == null || method === "";
    for (i = 0; i < purchases.length; i++) {
      est = estimateNetRefund(purchases[i], {
        method: useOwn ? (purchases[i].refundMethod || "card") : method,
        airport: purchases[i].airportOverride ?? (airport || "")
      });
      if (!est || est.feeKnowledge === "unknown" || !est.known || est.netMin == null) {
        unknown += 1;
      } else {
        known += 1;
        min += est.netMin;
        max += est.netMax;
        if (est.feeKnowledge === "partial") partialCount += 1;
        approx = approx || !!est.approx;
      }
    }
    var feeKnowledge = "unknown";
    if (known > 0 && unknown === 0 && partialCount === 0) feeKnowledge = "known";
    else if (known > 0) feeKnowledge = "partial";
    return {
      knownCount: known,
      partialCount: partialCount,
      unknownCount: unknown,
      excludedCount: unknown,
      netMin: known ? min : null,
      netMax: known ? max : null,
      partial: feeKnowledge === "partial",
      approx: approx,
      method: useOwn ? "" : method,
      feeKnowledge: feeKnowledge,
      complete: feeKnowledge === "known"
    };
  }

  function comparisonComplete(cardSum, cashSum) {
    return !!(cardSum && cashSum && cardSum.feeKnowledge === "known" && cashSum.feeKnowledge === "known");
  }



  function i18nApi() {
    return global.TaxFreeI18n || null;
  }

  function t(key, vars) {
    var api = i18nApi();
    if (api && typeof api.t === "function") return api.t(key, vars);
    return key;
  }

  function isEn() {
    var api = i18nApi();
    return !!(api && api.getLang && api.getLang() === "en");
  }

  function chipText(value) {
    if (value == null || value === "") return t("unconfirmed");
    if (typeof value === "string") return value;
    if (isEn()) return value.en || value.zh || t("unconfirmed");
    return value.zh || value.en || t("unconfirmed");
  }

  function metaChipsFor(op) {
    var meta = OPERATOR_META[op.id] || STORE_OPERATORS[op.id] || null;
    if (meta && meta.chips) return meta.chips;
    function shortVal(field) {
      if (!field) return { zh: "未確認", en: "Unconfirmed" };
      if (field.value === "yes") return { zh: "得", en: "Yes" };
      if (field.value === "no") return { zh: "唔得", en: "No" };
      return { zh: field.zh || "未確認", en: field.en || field.zh || "Unconfirmed" };
    }
    return {
      account: shortVal(op.account),
      cash: shortVal(op.cash),
      cardFee: shortVal(op.feeCard),
      cashFee: shortVal(op.feeCash),
      cvv: shortVal(op.cvv)
    };
  }

  function chipTone(value) {
    var v = String(value || "");
    if (/未確認|Unconfirmed|唔適用|N\/A|唔得|^(No)$/.test(v)) return " is-muted";
    if (/^得$|^Yes$|唔使|PPIH 唔收|官方唔使|Not required|charges none/.test(v)) return " is-ok";
    return "";
  }

  function renderChips(op) {
    var chips = metaChipsFor(op);
    var items = [
      { key: "account", label: t("chip.account"), value: chipText(chips.account) },
      { key: "cash", label: t("chip.cash"), value: chipText(chips.cash) },
      { key: "cardFee", label: t("chip.cardFee"), value: chipText(chips.cardFee) },
      { key: "cashFee", label: t("chip.cashFee"), value: chipText(chips.cashFee) },
      { key: "cvv", label: t("chip.cvv"), value: chipText(chips.cvv) }
    ];
    return '<ul class="op-chips">' + items.map(function (item) {
      return (
        '<li class="op-chip' + chipTone(item.value) + '" data-chip="' + escapeText(item.key) + '">' +
        '<span class="op-chip-label">' + escapeText(item.label) + "</span>" +
        '<span class="op-chip-value">' + escapeText(item.value) + "</span></li>"
      );
    }).join("") + "</ul>";
  }

  function sourceChip(field) {
    if (!field) return "";
    var type = field.sourceType || "operator";
    var row = SRC[type] || SRC.operator;
    var unconfirmed = field.confirmed === false || type === "thirdParty" || field.thirdPartyNote;
    var label = isEn() ? (row.en || row.zh) : (row.zh || row.en);
    if (field.thirdPartyNote && type !== "thirdParty") label += t("source.thirdPartyExtra");
    return '<span class="source-chip' + (unconfirmed ? " is-unconfirmed" : "") + '">' + escapeText(label) + "</span>";
  }

  function renderField(labelZh, labelEn, field) {
    var label = isEn() ? labelEn : labelZh;
    var body;
    if (i18nApi() && typeof i18nApi().fieldText === "function") {
      body = i18nApi().fieldText(field);
    } else {
      body = field && (isEn() ? field.en : field.zh) ? (isEn() ? field.en : field.zh) : t("unconfirmed");
    }
    return (
      '<div class="op-row"><div class="op-row-label">' + escapeText(label) +
      "</div>" +
      '<div class="op-row-value">' + escapeText(body) +
      sourceChip(field) + "</div></div>"
    );
  }

  function renderOperatorCard(op) {
    var kind = op.kind === "network" ? t("operators.kindNetwork") : t("operators.kindOperator");
    var links = (op.sources || []).map(function (s) {
      return '<a href="' + escapeText(s.url) + '" target="_blank" rel="noopener noreferrer">' + escapeText(s.label) + "</a>";
    }).join("");
    var name = isEn() ? (op.name || op.nameZh) : (op.nameZh || op.name);
    return (
      '<li class="operator-card" id="operator-card-' + escapeText(op.id) + '" data-id="' + escapeText(op.id) + '">' +
      '<div class="operator-card-head"><p class="operator-kicker">' + escapeText(kind) + "</p>" +
      "<h3>" + escapeText(name) + "</h3>" +
      (op.company ? '<p class="operator-company">' + escapeText(op.company) + "</p>" : "") +
      "</div>" +
      renderChips(op) +
      '<details class="op-details">' +
      "<summary>" + escapeText(t("operators.details")) + "</summary>" +
      '<div class="op-details-body">' +
      renderField(t("operators.rowAccount"), t("operators.rowAccount"), op.account) +
      renderField(t("operators.rowCash"), t("operators.rowCash"), op.cash) +
      renderField(t("operators.rowFee"), t("operators.rowFee"), op.feeGeneral) +
      renderField(t("operators.rowCardFee"), t("operators.rowCardFee"), op.feeCard) +
      renderField(t("operators.rowCashFee"), t("operators.rowCashFee"), op.feeCash) +
      renderField(t("operators.rowCvv"), t("operators.rowCvv"), op.cvv) +
      renderField(t("operators.rowMethods"), t("operators.rowMethods"), op.methods) +
      renderField(t("operators.rowDeadline"), t("operators.rowDeadline"), op.deadline) +
      renderRegistrationGuide(op) +
      renderField(t("operators.rowStores"), t("operators.rowStores"), op.stores) +
      '<div class="op-row"><div class="op-row-label">' + escapeText(t("operators.rowSources")) + "</div>" +
      '<div class="op-row-value"><div class="op-links">' + links + "</div></div></div>" +
      "</div></details></li>"
    );
  }

  function renderRegistrationGuide(op) {
    var name = op.kind === "network" ? op.id : (metaById(op.id) && metaById(op.id).purchaseName) || op.name;
    if (op.id === "donki" || /Don Quijote|PPIH/i.test(op.name || "")) name = "Don Quijote/PPIH";
    var g = registrationGuide(op.kind === "network" ? op.id : name);
    if (op.id === "cash-japan" || op.id === "glory") g = REGISTRATION_GUIDES[op.id];
    var en = isEn();
    var req = {
      required: en ? "Registration required" : "需要登記",
      optional_or_conditional: en ? "Optional or conditional" : "視情況而定",
      unverified: en ? "Unverified" : "未確認",
      not_required: en ? "No separate online registration" : "唔使另外網上登記"
    }[g.requirement] || g.requirement;
    var links = (g.entryPoints || []).map(function (ep) {
      var label = entryLabel(ep.type, en);
      if (!ep.url) return "<li>" + escapeText(label) + "</li>";
      return '<li><span class="entry-type" data-entry="' + escapeText(ep.type) + '">' + escapeText(label) + '</span> <a href="' + escapeText(ep.url) + '" target="_blank" rel="noopener noreferrer">' + escapeText(ep.url) + "</a></li>";
    }).join("");
    return (
      '<div class="op-row op-reg-guide"><div class="op-row-label">' + escapeText(en ? "Registration" : "登記") +
      "<small>2026-12-21</small></div><div class=\"op-row-value\">" +
      '<p class="reg-badge" data-requirement="' + escapeText(g.requirement) + '">' + escapeText(req) + "</p>" +
      "<p>" + escapeText(en ? g.deadlineText.en : g.deadlineText.zh) + "</p>" +
      "<p>" + escapeText(en ? g.nextStep.en : g.nextStep.zh) + "</p>" +
      "<p>" + escapeText(en ? g.confirmation.en : g.confirmation.zh) + "</p>" +
      "<p>" + escapeText(en ? g.collection.en : g.collection.zh) + "</p>" +
      "<p>" + escapeText(en ? g.support.en : g.support.zh) + "</p>" +
      '<ul class="op-entry-points">' + links + "</ul>" +
      '<p class="op-verified">Verified 2026-12-21</p></div></div>'
    );
  }

  function fillJumpSelect() {
    if (typeof document === "undefined") return;
    var sel = document.getElementById("op-jump");
    if (!sel) return;
    var current = sel.value || "";
    var html = '<option value="">' + escapeText(t("operators.jumpAll")) + "</option>";
    var operators = [];
    var networks = [];
    OPERATORS_COMPARISON.forEach(function (op) {
      if (op.kind === "network") networks.push(op);
      else operators.push(op);
    });
    function opts(list) {
      return list.map(function (op) {
        var name = isEn() ? (op.name || op.nameZh) : (op.nameZh || op.name);
        return '<option value="' + escapeText(op.id) + '">' + escapeText(name + (op.company ? " · " + op.company : "")) + "</option>";
      }).join("");
    }
    html += '<optgroup label="' + escapeText(t("operators.groupOperators")) + '">' + opts(operators) + "</optgroup>";
    html += '<optgroup label="' + escapeText(t("operators.groupNetworks")) + '">' + opts(networks) + "</optgroup>";
    sel.innerHTML = html;
    if (current) sel.value = current;
  }

  function bindOperatorControls() {
    if (typeof document === "undefined") return;
    var root = document.getElementById("view-operators");
    if (!root || root.getAttribute("data-op-bound") === "1") return;
    root.setAttribute("data-op-bound", "1");
    var search = document.getElementById("op-search");
    if (search) search.addEventListener("input", function () { mountList(); });
    var jump = document.getElementById("op-jump");
    if (jump) jump.addEventListener("change", function () { mountList({ scroll: true }); });
    root.addEventListener("click", function (ev) {
      var btn = ev.target.closest(".op-filter");
      if (!btn) return;
      var buttons = root.querySelectorAll(".op-filter");
      for (var i = 0; i < buttons.length; i++) {
        var on = buttons[i] === btn;
        buttons[i].classList.toggle("is-on", on);
        buttons[i].setAttribute("aria-pressed", on ? "true" : "false");
      }
      mountList();
    });
  }

  /** Render the Operators list. Honours search, chip filters, and the jump <select>. */
  function mountList(opts) {
    if (typeof document === "undefined") return;
    opts = opts || {};
    bindOperatorControls();
    fillJumpSelect();
    var listEl = document.getElementById("operator-list");
    var emptyEl = document.getElementById("op-empty");
    var researchedEl = document.getElementById("op-researched");
    if (researchedEl) {
      researchedEl.textContent = t("operators.researched", {
        date: isEn() ? RESEARCHED_ON_LABEL_EN : RESEARCHED_ON_LABEL_ZH
      });
    }
    if (!listEl) return;
    var query = "";
    var search = document.getElementById("op-search");
    if (search) query = search.value;
    var filter = "all";
    var on = document.querySelector("#view-operators .op-filter[aria-pressed='true'], #view-operators .op-filter.is-on, .op-filter[aria-pressed='true'], .op-filter.is-on");
    if (on) filter = on.getAttribute("data-filter") || "all";
    var jumpEl = document.getElementById("op-jump");
    var jump = jumpEl ? (jumpEl.value || "") : "";
    var list = filterOperators(OPERATORS_COMPARISON, query).filter(function (op) {
      if (jump && op.id !== jump) return false;
      if (filter === "network") return op.kind === "network";
      if (filter === "cash-yes") return op.cash && op.cash.value === "yes";
      if (filter === "account-yes") {
        return op.account && (op.account.value === "yes" || op.account.value === "email");
      }
      return true;
    });
    listEl.innerHTML = list.map(renderOperatorCard).join("");
    if (emptyEl) emptyEl.hidden = list.length > 0;
    if (opts.scroll && list.length === 1) {
      var card = document.getElementById("operator-card-" + list[0].id);
      if (card && typeof card.scrollIntoView === "function") {
        card.scrollIntoView({ block: "start", behavior: "smooth" });
      }
    }
  }

  var API = {
    RESEARCHED_ON: RESEARCHED_ON,
    RESEARCHED_ON_LABEL_ZH: RESEARCHED_ON_LABEL_ZH,
    RESEARCHED_ON_LABEL_EN: RESEARCHED_ON_LABEL_EN,
    SRC: SRC,
    OPERATORS_COMPARISON: OPERATORS_COMPARISON,
    OPERATOR_META: OPERATOR_META,
    STORE_OPERATORS: STORE_OPERATORS,
    AIRPORTS: AIRPORTS,
    NETWORK_FEES: NETWORK_FEES,
    filterOperators: filterOperators,
    mountList: mountList,
    chipText: chipText,
    matchOperatorFromUrl: matchOperatorFromUrl,
    hostFromText: hostFromText,
    metaByPurchaseName: metaByPurchaseName,
    metaById: metaById,
    registrationDeadline: registrationDeadline,
    registrationGuide: registrationGuide,
    entryLabel: entryLabel,
    REGISTRATION_GUIDES: REGISTRATION_GUIDES,
    estimateNetRefund: estimateNetRefund,
    operatorFeeForPurchase: operatorFeeForPurchase,
    formatNetLabel: formatNetLabel,
    sumEstimates: sumEstimates,
    comparisonComplete: comparisonComplete,
    networksForAirport: networksForAirport,
    airportById: airportById
  };

  if (typeof module !== "undefined" && module.exports) {
    module.exports = API;
  }
  global.TaxFreeOperators = API;
})(typeof window !== "undefined" ? window : globalThis);
