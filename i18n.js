/* UI strings for the Japan Tax-Free Tracker.
 * Not personal data. Language is stored in localStorage as "zh" or "en".
 * Default is Traditional Chinese (Cantonese-friendly).
 */
(function (global) {
  "use strict";

  var LANG_KEY = "japan-tax-free-ui-lang";

  var STRINGS = {
    zh: {
      "app.title": "免稅退稅紀錄",
      "app.ariaTabs": "主要分頁",
      "app.settings": "設定",
      "app.settingsDone": "完成",
      "app.language": "語言",
      "app.backup": "備份",
      "app.export": "匯出 JSON",
      "app.import": "匯入 JSON",
      "app.clear": "全部清除",
      "app.privacy": "資料只儲存在此裝置，請勿輸入護照、信用卡或銀行帳號。",
      "app.footerNote": "海關核對：購買翌日計起 90 日內。每間店舖每日未稅滿 ¥5,000。2026 年 11 月 1 日起先付含稅價，海關確認出口後先至退稅。標「估計」嘅金額係按已公開手續費估算，唔係保證。",

      "tab.purchases": "購物紀錄",
      "tab.checklist": "離境清單",
      "tab.operators": "退稅公司",

      "banner": "托運行李前，先在海關機或 Visit Japan Web 完成核對。",

      "deadlines.title": "即將到期",
      "totals.title": "合計",
      "purchases.title": "購物紀錄",
      "purchases.add": "新增紀錄",
      "purchases.group": "分組",
      "purchases.groupDate": "日期",
      "purchases.groupOperator": "業者",
      "purchases.groupTrip": "行程",
      "purchases.empty": "未有購物紀錄。加入一筆免稅購物，就可以開始追蹤期限同退稅。",
      "purchases.groupAria": "分組",

      "checklist.title": "離境清單",
      "checklist.date": "離境日期",
      "checklist.airport": "離境機場",
      "checklist.select": "請選擇…",
      "checklist.kioskTitle": "過海關機／Visit Japan Web（托運行李前）",
      "checklist.kioskBody": "離境當日喺寄艙之前，先喺海關機或 Visit Japan Web 完成核對。",
      "checklist.unreg": "未登記 · {shop}",
      "checklist.deadline": "登記期限 {date}",
      "checklist.noDeadline": "未有自動登記期限",
      "checklist.noAirport": "未揀機場，唔能夠核對該場有冇 Cash Japan／Glory。",
      "checklist.airportNone": "{airport} 公開名單無 Cash Japan／Glory。",
      "checklist.airportHas": "呢個機場有 {networks}。",
      "checklist.opUnknown": "呢筆業者未有足夠資料確認可唔可以喺呢度領現（未確認）。",
      "checklist.opNo": "呢個業者官方列明唔支援機場現金。",
      "checklist.opUnconfirmed": "業者是否支援機場現金未確認。",
      "checklist.opYes": "呢個業者可以喺 {networks} 領現。",
      "checklist.opMismatch": "呢個業者支援嘅現金網絡（{networks}）呢個機場名單上冇。",
      "checklist.cashTitle": "現金退稅 · {shop}",
      "checklist.thisAirport": "此機場",

      "operators.disclaimer": "手續費好多時由店舖定，下表唔係政府規定。來源無寫嘅項目會標「未確認」。第三方數字一律當未確認。",
      "operators.researched": "資料查核日期：{date}",
      "operators.jump": "揀一間公司",
      "operators.jumpAll": "全部",
      "operators.groupOperators": "退稅業者",
      "operators.groupNetworks": "機場現金網絡",
      "operators.searchAria": "搜尋退稅公司",
      "operators.searchPh": "搜尋公司、店舖、現金、CVV…",
      "operators.filterAria": "篩選",
      "operators.filterAll": "全部",
      "operators.filterCash": "現金",
      "operators.filterAccount": "要開戶",
      "operators.filterNetwork": "機場現金網絡",
      "operators.empty": "搵唔到符合嘅公司。",
      "operators.details": "詳細資料",
      "operators.kindOperator": "退稅業者",
      "operators.kindNetwork": "機場現金網絡",
      "operators.rowAccount": "使唔使開戶",
      "operators.rowCash": "可唔可以退現金",
      "operators.rowFee": "手續費",
      "operators.rowCardFee": "信用卡手續費",
      "operators.rowCashFee": "現金手續費",
      "operators.rowCvv": "需唔需要 CVV",
      "operators.rowMethods": "其他退款方式",
      "operators.rowDeadline": "登記期限",
      "operators.rowStores": "已知店舖",
      "operators.rowSources": "來源連結",

      "chip.account": "開戶",
      "chip.cash": "現金",
      "chip.cardFee": "卡費",
      "chip.cashFee": "現金費",
      "chip.cvv": "CVV",

      "form.add": "新增紀錄",
      "form.edit": "編輯紀錄",
      "form.cancel": "取消",
      "form.save": "儲存",
      "form.scan": "掃描收據 QR",
      "form.shop": "店舖",
      "form.shopPh": "Uniqlo、Don Quijote…",
      "form.date": "購買日期",
      "form.trip": "行程",
      "form.tripPh": "2026年12月、東京…",
      "form.optional": "選填",
      "form.amount": "含稅金額",
      "form.tax": "稅額",
      "form.taxHelp": "自動填入只係幫手，你仍可改。10% = 金額 × 10 ÷ 110；減稅 8% = 金額 × 8 ÷ 108。",
      "form.minWarn": "未稅金額低過每間店舖每日 ¥5,000 嘅最低消費。",
      "form.operator": "退稅業者",
      "form.operatorOther": "其他業者名稱",
      "form.operatorOtherPh": "收據上嘅名稱",
      "form.registered": "已向業者登記",
      "form.yes": "係",
      "form.no": "唔係",
      "form.opDeadline": "業者登記期限",
      "form.deadlineHelp": "只有業者有寫明期限先會自動填上，你仍可改。",
      "form.deadlineHelpFilled": "已按業者公開期限自動填上，你仍可改。",
      "form.customs": "海關核對期限",
      "form.customsNeedDate": "請先揀購買日期",
      "form.method": "退稅方式",
      "form.feePercent": "手動手續費 %",
      "form.feeHelp": "若填寫，會用呢個稅額百分比取代業者／店舖手續費。選現金而且網絡費已知時，仍會加上網絡費。",
      "form.status": "退稅狀態",
      "form.scannedUrl": "掃描到嘅連結",
      "form.scannedPh": "https://…",
      "form.notes": "備註",
      "form.notesPh": "收據編號、要一齊保留嘅物品…",
      "form.errorRequired": "請填寫店舖、日期、金額、稅額同業者。",
      "form.errorOther": "請輸入業者名稱，或改喺名單揀一間。",
      "form.estimateNeedTax": "填咗稅額之後會顯示估計淨退稅。",
      "form.select": "請選擇…",

      "status.not_registered": "未登記",
      "status.registered": "已登記",
      "status.customs_done": "已過海關",
      "status.refund_received": "已退稅",
      "method.card": "信用卡",
      "method.cash": "現金",
      "method.other": "其他",

      "scan.title": "掃描 QR",
      "scan.help": "相或鏡頭只喺呢部裝置處理，唔會上傳。",
      "scan.close": "關閉",
      "scan.camera": "開鏡頭",
      "scan.photo": "從相簿揀",
      "scan.ready": "相或鏡頭只喺呢部裝置處理，唔會上傳。",
      "scan.noCamera": "呢個瀏覽器開唔到鏡頭，請改用相簿相片。",
      "scan.starting": "開緊鏡頭…",
      "scan.aimDetector": "對準收據上嘅 QR。",
      "scan.aimJsQR": "對準收據上嘅 QR（jsQR 後備）。呢個瀏覽器未有 BarcodeDetector，iOS Safari 好常見。",
      "scan.denied": "鏡頭權限被拒絕，請改用相簿相片。",
      "scan.matched": "已配對：{name}。",
      "scan.network": "呢個係機場現金網絡連結，唔能夠判斷店舖嘅退稅業者。未能識別，請自己揀。",
      "scan.unrecognised": "未能識別，請自己揀。",
      "scan.noQr": "相片度唔到 QR，請再試或自己揀業者。",
      "scan.badImage": "讀唔到呢張相。",

      "import.title": "匯入備份",
      "import.cancel": "取消",
      "import.merge": "合併",
      "import.replace": "全部取代",
      "import.summary": "檔案入面有 {count} 筆紀錄{skipped}。合併會保留此裝置現有紀錄；全部取代會覆蓋。",
      "import.skipped": "（略過 {n} 筆）",
      "import.bad": "無法匯入呢個檔案。",
      "import.replaceConfirm": "用檔案入面嘅 {count} 筆紀錄，取代此裝置上全部購物紀錄？",
      "import.clearEmpty": "而家無購物紀錄可以清除。",
      "import.clearConfirm": "刪除此裝置上全部購物紀錄？呢步唔可以還原。若你之後可能要用，請先匯出 JSON 備份。",
      "import.deleteConfirm": "刪除「{shop}」？呢步唔可以還原。",

      "stat.spent": "消費",
      "stat.tax": "稅額",
      "stat.pending": "未退",
      "stat.received": "已退",
      "compare.title": "估計淨退稅",
      "compare.card": "全部用卡",
      "compare.cash": "全部現金",
      "compare.note": "估計按已公開手續費計算，唔係保證金額。來源無寫嘅費用，詳情喺估計說明度。現金合計會用離境清單揀嘅機場（若已揀）。",
      "group.noTrip": "未分行程",
      "group.meta": "{count} 筆 · 稅額 {tax}",
      "group.net": "淨退 {net}",
      "est.label": "估計淨退稅",
      "est.unknown": "費用未確認／估計",
      "est.estimate": "估計",
      "est.partial": "估計（部分未確認）",
      "est.unknownCount": "（{n} 筆費用未確認）",
      "est.partialNote": "部分未確認",
      "est.details": "說明",

      "purchase.tax": "稅額 {tax}",
      "purchase.customs": "海關 {date}",
      "purchase.register": "登記 {date}",
      "purchase.edit": "編輯",
      "purchase.delete": "刪除",
      "purchase.noAirportCash": "唔得機場現金",
      "purchase.cashNetworks": "現金網絡 · {networks}",
      "purchase.cashUnconfirmed": "機場現金未確認",

      "deadline.customs": "海關核對",
      "deadline.operator": "業者登記",
      "days.overdueOne": "過期 1 日",
      "days.overdue": "過期 {n} 日",
      "days.today": "今日到期",
      "days.one": "剩 1 日",
      "days.n": "剩 {n} 日",

      "info.link": "登記連結：",
      "info.cashUnconfirmed": "機場現金未確認",
      "info.cashNo": "官方列明唔支援機場現金",
      "info.cashYes": "可退現金 · 現金網絡：{networks}",
      "info.cardFee": "卡費：{fee}",
      "info.cashFee": "現金費：{fee}",

      "unconfirmed": "未確認",
      "source.thirdPartyExtra": "；含第三方未確認"
    },
    en: {
      "app.title": "Japan Tax-Free Tracker",
      "app.ariaTabs": "Main tabs",
      "app.settings": "Settings",
      "app.settingsDone": "Done",
      "app.language": "Language",
      "app.backup": "Backup",
      "app.export": "Export JSON",
      "app.import": "Import JSON",
      "app.clear": "Clear all",
      "app.privacy": "Data stays on this device only. Do not enter passport, card, or bank numbers.",
      "app.footerNote": "Customs check: within 90 days, counted from the day after purchase. Minimum ¥5,000 before tax, per shop, per day. Since 1 Nov 2026 you pay the tax-inclusive price and claim the refund after customs confirms export. Figures marked as estimates use published fees and are not a guarantee.",

      "tab.purchases": "Purchases",
      "tab.checklist": "Checklist",
      "tab.operators": "Operators",

      "banner": "Do the customs kiosk or Visit Japan Web check before you drop your bags.",

      "deadlines.title": "Upcoming deadlines",
      "totals.title": "Totals",
      "purchases.title": "Purchases",
      "purchases.add": "Add purchase",
      "purchases.group": "Group",
      "purchases.groupDate": "Date",
      "purchases.groupOperator": "Operator",
      "purchases.groupTrip": "Trip",
      "purchases.empty": "No purchases yet. Add a tax-free purchase to start tracking deadlines and refunds.",
      "purchases.groupAria": "Group by",

      "checklist.title": "Departure checklist",
      "checklist.date": "Departure date",
      "checklist.airport": "Departure airport",
      "checklist.select": "Select…",
      "checklist.kioskTitle": "Customs kiosk / Visit Japan Web (before bag drop)",
      "checklist.kioskBody": "Do the customs kiosk or Visit Japan Web check before you drop your bags on departure day.",
      "checklist.unreg": "Not registered · {shop}",
      "checklist.deadline": "Registration deadline {date}",
      "checklist.noDeadline": "No automatic registration deadline",
      "checklist.noAirport": "Set a departure airport to check whether Cash Japan or Glory is listed there.",
      "checklist.airportNone": "{airport} is not on the published Cash Japan or Glory lists.",
      "checklist.airportHas": "This airport has {networks}.",
      "checklist.opUnknown": "There is not enough data to confirm whether this operator can pay cash here (unconfirmed).",
      "checklist.opNo": "This operator’s official material does not support airport cash.",
      "checklist.opUnconfirmed": "Whether this operator supports airport cash is unconfirmed.",
      "checklist.opYes": "This operator can pay cash via {networks}.",
      "checklist.opMismatch": "This operator’s cash networks ({networks}) are not on this airport’s published lists.",
      "checklist.cashTitle": "Cash refund · {shop}",
      "checklist.thisAirport": "This airport",

      "operators.disclaimer": "Fees are often set per shop, not by the government. Items a source does not state are marked Unconfirmed. Third-party figures stay unconfirmed.",
      "operators.researched": "Last researched: {date}",
      "operators.jump": "Jump to operator",
      "operators.jumpAll": "All",
      "operators.groupOperators": "Operators",
      "operators.groupNetworks": "Airport cash networks",
      "operators.searchAria": "Search operators",
      "operators.searchPh": "Search companies, shops, cash, CVV…",
      "operators.filterAria": "Filter",
      "operators.filterAll": "All",
      "operators.filterCash": "Cash",
      "operators.filterAccount": "Account",
      "operators.filterNetwork": "Networks",
      "operators.empty": "No matching operators.",
      "operators.details": "Details",
      "operators.kindOperator": "Refund operator",
      "operators.kindNetwork": "Airport cash network",
      "operators.rowAccount": "Account",
      "operators.rowCash": "Cash",
      "operators.rowFee": "Fee",
      "operators.rowCardFee": "Card fee",
      "operators.rowCashFee": "Cash fee",
      "operators.rowCvv": "CVV",
      "operators.rowMethods": "Other methods",
      "operators.rowDeadline": "Deadline",
      "operators.rowStores": "Known stores",
      "operators.rowSources": "Sources",

      "chip.account": "Account",
      "chip.cash": "Cash",
      "chip.cardFee": "Card fee",
      "chip.cashFee": "Cash fee",
      "chip.cvv": "CVV",

      "form.add": "Add purchase",
      "form.edit": "Edit purchase",
      "form.cancel": "Cancel",
      "form.save": "Save",
      "form.scan": "Scan receipt QR",
      "form.shop": "Shop",
      "form.shopPh": "Uniqlo, Don Quijote…",
      "form.date": "Purchase date",
      "form.trip": "Trip",
      "form.tripPh": "Dec 2026, Tokyo…",
      "form.optional": "optional",
      "form.amount": "Amount, tax incl.",
      "form.tax": "Tax amount",
      "form.taxHelp": "Auto-fill is a helper only and stays editable. 10% = amount × 10 ÷ 110; 8% reduced = amount × 8 ÷ 108.",
      "form.minWarn": "Pre-tax amount is under the ¥5,000 per shop per day minimum.",
      "form.operator": "Refund operator",
      "form.operatorOther": "Operator name",
      "form.operatorOtherPh": "Name on the receipt",
      "form.registered": "Registered with operator",
      "form.yes": "Yes",
      "form.no": "No",
      "form.opDeadline": "Operator registration deadline",
      "form.deadlineHelp": "Only auto-filled when that operator states a period. You can still edit it.",
      "form.deadlineHelpFilled": "Auto-filled from the period that operator states; you can still edit it.",
      "form.customs": "Customs-check deadline",
      "form.customsNeedDate": "Select a purchase date",
      "form.method": "Refund method",
      "form.feePercent": "Manual fee %",
      "form.feeHelp": "If set, this % of the tax replaces the operator/shop fee in the estimate. Cash-network fees are still added when the method is cash and known.",
      "form.status": "Refund status",
      "form.scannedUrl": "Scanned receipt URL",
      "form.scannedPh": "https://…",
      "form.notes": "Notes",
      "form.notesPh": "Receipt ID, items to keep together…",
      "form.errorRequired": "Please fill shop, date, amount, tax and operator.",
      "form.errorOther": "Please enter the operator name, or pick one from the list.",
      "form.estimateNeedTax": "The estimated net refund appears after you enter the tax.",
      "form.select": "Select…",

      "status.not_registered": "Not registered",
      "status.registered": "Registered",
      "status.customs_done": "Customs done",
      "status.refund_received": "Refund received",
      "method.card": "Card",
      "method.cash": "Cash",
      "method.other": "Other",

      "scan.title": "Scan QR",
      "scan.help": "The photo is processed on this device only and is never uploaded.",
      "scan.close": "Close",
      "scan.camera": "Start camera",
      "scan.photo": "Pick photo",
      "scan.ready": "The photo is processed on this device only and is never uploaded.",
      "scan.noCamera": "Camera is not available; pick a photo instead.",
      "scan.starting": "Starting camera…",
      "scan.aimDetector": "Point at the QR on the receipt.",
      "scan.aimJsQR": "Point at the QR on the receipt (jsQR fallback). BarcodeDetector is not available in this browser; this is common in iOS Safari.",
      "scan.denied": "Camera permission was denied; pick a photo instead.",
      "scan.matched": "Matched: {name}.",
      "scan.network": "This is an airport cash-network link, so the shop’s refund operator cannot be determined. Unrecognised, please choose yourself.",
      "scan.unrecognised": "Unrecognised, please choose yourself.",
      "scan.noQr": "No QR could be read from that photo. Try again or choose the operator yourself.",
      "scan.badImage": "Could not read that image.",

      "import.title": "Import backup",
      "import.cancel": "Cancel",
      "import.merge": "Merge",
      "import.replace": "Replace all",
      "import.summary": "Found {count} purchase(s){skipped}. Merge keeps what is already on this device; Replace all overwrites it.",
      "import.skipped": " ({n} skipped)",
      "import.bad": "Could not import that file.",
      "import.replaceConfirm": "Replace all purchases on this device with the {count} record(s) from the file?",
      "import.clearEmpty": "There are no purchases to clear.",
      "import.clearConfirm": "Delete all purchases stored on this device? This cannot be undone. Export a JSON backup first if you might need them.",
      "import.deleteConfirm": "Delete “{shop}”? This cannot be undone.",

      "stat.spent": "Spent",
      "stat.tax": "Tax",
      "stat.pending": "Pending",
      "stat.received": "Received",
      "compare.title": "Estimated net",
      "compare.card": "All to card",
      "compare.cash": "All in cash",
      "compare.note": "Estimates use published fees and are not a guarantee. Fees a source does not state are explained in the estimate notes. Cash totals use the departure airport from the checklist when one is set.",
      "group.noTrip": "No trip",
      "group.meta": "{count} · tax {tax}",
      "group.net": "Net {net}",
      "est.label": "Estimated net",
      "est.unknown": "Fee unknown / estimate",
      "est.estimate": "Estimate",
      "est.partial": "Estimate (partly unconfirmed)",
      "est.unknownCount": "({n} with unknown fees)",
      "est.partialNote": "Partly unconfirmed",
      "est.details": "Notes",

      "purchase.tax": "Tax {tax}",
      "purchase.customs": "Customs {date}",
      "purchase.register": "Register by {date}",
      "purchase.edit": "Edit",
      "purchase.delete": "Delete",
      "purchase.noAirportCash": "No airport cash",
      "purchase.cashNetworks": "Cash networks · {networks}",
      "purchase.cashUnconfirmed": "Airport cash unconfirmed",

      "deadline.customs": "Customs check",
      "deadline.operator": "Operator registration",
      "days.overdueOne": "1 day overdue",
      "days.overdue": "{n} days overdue",
      "days.today": "Due today",
      "days.one": "1 day left",
      "days.n": "{n} days left",

      "info.link": "Registration:",
      "info.cashUnconfirmed": "Airport cash unconfirmed",
      "info.cashNo": "Official material: no airport cash",
      "info.cashYes": "Cash possible · Networks: {networks}",
      "info.cardFee": "Card fee: {fee}",
      "info.cashFee": "Cash fee: {fee}",

      "unconfirmed": "Unconfirmed",
      "source.thirdPartyExtra": "; includes unconfirmed third-party reports"
    }
  };

  var lang = "zh";

  function normalizeLang(value) {
    return value === "en" ? "en" : "zh";
  }

  function loadLang() {
    try {
      if (global.localStorage) return normalizeLang(global.localStorage.getItem(LANG_KEY));
    } catch (err) {}
    return "zh";
  }

  function saveLang(next) {
    try {
      if (global.localStorage) global.localStorage.setItem(LANG_KEY, next);
    } catch (err) {}
  }

  function t(key, vars) {
    var dict = STRINGS[lang] || STRINGS.zh;
    var s = dict[key];
    if (s == null) s = STRINGS.zh[key];
    if (s == null) s = key;
    if (vars) {
      Object.keys(vars).forEach(function (k) {
        s = String(s).replace(new RegExp("\\{" + k + "\\}", "g"), vars[k]);
      });
    }
    return s;
  }

  function fieldText(field) {
    if (!field) return t("unconfirmed");
    if (lang === "en") return field.en || field.zh || t("unconfirmed");
    return field.zh || field.en || t("unconfirmed");
  }

  function pick(obj) {
    if (!obj || typeof obj !== "object") return obj == null ? "" : String(obj);
    if (lang === "en") return obj.en || obj.zh || "";
    return obj.zh || obj.en || "";
  }

  function formatDate(iso) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(iso || "").trim());
    if (!m) return iso || "—";
    var y = Number(m[1]);
    var mo = Number(m[2]);
    var d = Number(m[3]);
    if (lang === "en") {
      var months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
      return d + " " + months[mo - 1] + " " + y;
    }
    return y + "年" + mo + "月" + d + "日";
  }

  function applyStatic(root) {
    var scope = root || document;
    if (!scope || !scope.querySelectorAll) return;
    var nodes = scope.querySelectorAll("[data-i18n]");
    var i, el, key;
    for (i = 0; i < nodes.length; i++) {
      el = nodes[i];
      key = el.getAttribute("data-i18n");
      if (key) el.textContent = t(key);
    }
    nodes = scope.querySelectorAll("[data-i18n-placeholder]");
    for (i = 0; i < nodes.length; i++) {
      el = nodes[i];
      key = el.getAttribute("data-i18n-placeholder");
      if (key) el.setAttribute("placeholder", t(key));
    }
    nodes = scope.querySelectorAll("[data-i18n-aria]");
    for (i = 0; i < nodes.length; i++) {
      el = nodes[i];
      key = el.getAttribute("data-i18n-aria");
      if (key) el.setAttribute("aria-label", t(key));
    }
    if (scope === document || (document.documentElement && scope.contains(document.documentElement))) {
      document.documentElement.lang = lang === "en" ? "en" : "zh-Hant";
      document.title = t("app.title");
    }
  }

  function setLang(next) {
    lang = normalizeLang(next);
    saveLang(lang);
    if (typeof document !== "undefined") applyStatic(document);
    return lang;
  }

  lang = loadLang();

  var API = {
    LANG_KEY: LANG_KEY,
    STRINGS: STRINGS,
    t: t,
    getLang: function () { return lang; },
    setLang: setLang,
    loadLang: loadLang,
    fieldText: fieldText,
    pick: pick,
    formatDate: formatDate,
    applyStatic: applyStatic,
    normalizeLang: normalizeLang
  };

  if (typeof module !== "undefined" && module.exports) {
    module.exports = API;
  }
  global.TaxFreeI18n = API;
})(typeof window !== "undefined" ? window : globalThis);
