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

      "banner": "托運行李前，先在海關機完成核對。",

      "deadlines.title": "即將到期",
      "totals.title": "合計",
      "purchases.title": "購物紀錄",
      "purchases.add": "新增紀錄",
      "purchases.group": "分組",
      "purchases.groupDate": "日期",
      "purchases.groupOperator": "退稅公司",
      "purchases.groupTrip": "行程",
      "purchases.empty": "未有購物紀錄。",
      "purchases.groupAria": "分組",

      "checklist.title": "離境清單",
      "checklist.date": "離境日期",
      "checklist.airport": "離境機場",
      "checklist.select": "請選擇…",
      "checklist.kioskTitle": "過海關機（托運行李前）",
      "checklist.kioskBody": "離境當日喺寄艙之前，先喺海關機完成核對。",
      "checklist.unreg": "未登記 · {shop}",
      "checklist.deadline": "登記期限 {date}",
      "checklist.noDeadline": "未有自動登記期限",
      "checklist.noAirport": "未揀機場，唔能夠核對該場有冇 Cash Japan／Glory。",
      "checklist.airportNone": "{airport} 公開名單無 Cash Japan／Glory。",
      "checklist.airportHas": "呢個機場有 {networks}。",
      "checklist.opUnknown": "呢筆交易嘅退稅公司未有足夠資料確認可唔可以喺呢度領現（未確認）。",
      "checklist.opNo": "呢間退稅公司官方列明唔支援機場現金。",
      "checklist.opUnconfirmed": "退稅公司是否支援機場現金未確認。",
      "checklist.opYes": "呢間退稅公司可以喺 {networks} 領現。",
      "checklist.opMismatch": "呢間退稅公司支援嘅現金網絡（{networks}）呢個機場名單上冇。",
      "checklist.cashTitle": "現金退稅 · {shop}",
      "checklist.thisAirport": "此機場",

      "operators.disclaimer": "收費因店舖而異，第三方資料未確認。",
      "operators.researched": "資料查核日期：{date}",
      "operators.jump": "揀一間公司",
      "operators.jumpAll": "全部",
      "operators.groupOperators": "退稅公司",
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
      "operators.kindOperator": "退稅公司",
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
      "form.eight": "當中 8% 含稅額",
      "form.taxAuto": "自動計算",
      "form.taxMixed": "混合",
      "form.minWarn": "未稅金額低過每間店舖每日 ¥5,000 嘅最低消費。",
      "form.operator": "退稅公司",
      "form.operatorOther": "其他公司名稱",
      "form.operatorOtherPh": "收據上嘅名稱",
      "form.registered": "已向退稅公司登記",
      "form.yes": "係",
      "form.no": "唔係",
      "form.opDeadline": "退稅公司登記期限",
      "form.deadlineHelp": "只有退稅公司有寫明期限先會自動填上，你仍可改。",
      "form.deadlineHelpFilled": "已按退稅公司公開期限自動填上，你仍可改。",
      "form.customs": "海關核對期限",
      "form.customsNeedDate": "請先揀購買日期",
      "form.method": "退稅方式",
      "form.feePercent": "手動手續費 %",
      "form.feeHelp": "若填寫，會用呢個稅額百分比取代退稅公司／店舖手續費。選現金而且網絡費已知時，仍會加上網絡費。",
      "form.status": "退稅狀態",
      "form.scannedUrl": "掃描到嘅連結",
      "form.scannedPh": "https://…",
      "form.notes": "備註",
      "form.notesPh": "收據編號、要一齊保留嘅物品…",
      "form.errorRequired": "請填寫店舖、日期、金額、稅額同退稅公司。",
      "form.errorOther": "請輸入退稅公司名稱，或改喺名單揀一間。",
      "form.estimateNeedTax": "填咗稅額之後會顯示估計淨退稅。",
      "form.estimateActual": "到「退款」記錄實收。估計唔係實收金額。",
      "form.statusHelp": "已過海關後仍可獨立更新登記狀態。已退稅唔係實收金額。",
      "form.select": "請選擇…",

      "status.not_registered": "未登記",
      "status.registered": "已登記",
      "reg.title": "登記狀態",
      "reg.notRegistered": "未登記",
      "reg.registered": "已登記",
      "reg.unsure": "不確定",
      "reg.needCompany": "待補公司",
      "reg.deadline": "登記期限",
      "reg.checkReceipt": "未有官方公布 — 請查收據",
      "reg.mark": "標記為已登記",
      "reg.later": "稍後提醒我",
      "reg.next": "下一步",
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
      "scan.network": "呢個係機場現金網絡連結，唔能夠判斷店舖嘅退稅公司。未能識別，請自己揀。",
      "scan.unrecognised": "未能識別，請自己揀。",
      "scan.noQr": "相片度唔到 QR，請再試或自己揀退稅公司。",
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
      "import.errorJson": "呢個檔案唔係有效嘅 JSON。",
      "import.duplicateId": "檔案內有重複收據編號，無法配對退款資料。請核對備份。",
      "import.errorShape": "檔案必須包含購物紀錄陣列。",
      "import.errorNone": "檔案入面冇有效嘅購物紀錄。",
      "import.notApplied": "匯入未完成。此裝置上原有紀錄仍然保留。",
      "import.replaceWarning": "全部取代會覆蓋此裝置上嘅購物紀錄。如果你之後可能要用，請先匯出 JSON，然後先確認取代。",
      "import.back": "返回",
      "import.exportFirst": "先匯出現有紀錄",
      "import.replaceConfirmBtn": "確認取代",

      "backup.honest": "換機前請匯出 JSON。本機只保留最近一次儲存，清除網站資料會一併刪除。",
      "save.failed": "未能寫入此裝置。畫面已改回實際儲存到嘅紀錄。",
      "save.blocked": "未處理恢復之前，唔可以新增、修改或匯入，以免覆蓋未能讀取嘅資料。",

      "clear.title": "全部清除",
      "clear.body": "呢步會刪除此裝置上嘅購物紀錄，以及本機恢復副本（上次成功儲存，同未能讀取嘅原文）。語言設定會保留。未匯出嘅資料將無法在此裝置還原。",
      "clear.honest": "本機恢復副本唔係完整歷史，亦唔可以搬去另一部手機。唯一可以帶走嘅副本係你匯出嘅 JSON 檔。",
      "clear.ack": "我明白未匯出嘅紀錄會從此裝置刪除，包括本機恢復副本。",
      "clear.needAck": "請先剔選確認，先可以刪除。",
      "clear.confirm": "刪除",
      "clear.export": "先匯出 JSON",
      "clear.cancel": "取消",
      "clear.empty": "而家無購物紀錄同本機恢復副本可以清除。",
      "clear.incomplete": "主紀錄已清空，但本機恢復副本未能刪除。刪除尚未完成，請再試。唔好當資料已經全部刪除。",
      "clear.failed": "未能清除。此裝置上嘅紀錄仍然保留。",

      "recovery.title": "此裝置上嘅紀錄需要檢查",
      "recovery.review": "檢查恢復",
      "recovery.download": "下載原始資料",
      "recovery.restore": "恢復上次成功儲存",
      "recovery.retry": "再試讀取",
      "recovery.keep": "保留讀到嘅紀錄",
      "recovery.discard": "放棄並清空",
      "recovery.close": "關閉",
      "recovery.ack": "我明白未下載嘅資料可能無法還原，確認後會覆蓋此裝置上嘅原文。",
      "recovery.needAck": "請先剔選確認，先可以執行會覆蓋資料嘅操作。",
      "recovery.honest": "「上次成功儲存」只係呢部裝置上一次寫入成功嘅副本，唔係完整歷史，亦唔可以搬去另一部手機。恢復會用呢份副本取代此裝置而家嘅清單，所以上次成功儲存之後先改嘅內容會唔見。如果瀏覽器入面呢個網站嘅資料被清走，呢份副本都會冇。唯一可以自己保存嘅，係你下載或匯出嘅 JSON 檔。",
      "cleanup.banner": "刪除尚未完成。今次刪除留下嘅本機恢復副本唔會用嚟恢復紀錄。請再試一次完成刪除。",
      "cleanup.retry": "再試完成刪除",
      "cleanup.blockedRestore": "呢份恢復副本屬於未完成嘅刪除，唔會用佢嚟恢復紀錄。",
      "recovery.corrupt": "此裝置上嘅購物紀錄讀取失敗，呢個唔等於未有紀錄。原始資料已保留。在你處理之前，新增同修改已暫停。",
      "recovery.partial": "讀到 {valid} 筆有效紀錄，另外 {invalid} 筆未能讀取（共 {total} 筆）。原始資料已保留，未有刪除任何紀錄。新增同修改已暫停。",
      "recovery.storage": "未能讀取此裝置嘅儲存空間。呢個唔等於未有紀錄。新增同修改已暫停。請再試。如果仍然失敗，可以恢復上次成功儲存（如果有）。",
      "recovery.noLastGood": "此裝置沒有可用嘅上次成功儲存。",
      "recovery.stashFailed": "原始資料仍在主紀錄入面，但未能另外再存一份。請先下載原始資料。",
      "recovery.actionFailed": "呢個操作未能完成。原有資料未有被覆蓋。",
      "recovery.downloadEmpty": "沒有可以下載嘅原始資料。",
      "recovery.bannerCorrupt": "購物紀錄讀取失敗。原始資料已保留，編輯已暫停。",
      "recovery.bannerPartial": "{invalid} 筆紀錄未能讀取（共 {total} 筆）。原始資料已保留，編輯已暫停。",
      "recovery.bannerStorage": "未能讀取此裝置嘅儲存空間。呢個唔等於未有紀錄。編輯已暫停。",
      "recovery.kept": "已保留 {valid} 筆讀到嘅紀錄，並覆蓋咗未能讀取嘅 {invalid} 筆。",
      "recovery.discardedIncomplete": "主清單已清空，但有部份本機恢復副本未能刪除。刪除尚未完成。",

      "stat.spent": "消費",
      "stat.tax": "稅額",
      "stat.grossTax": "稅額（毛額）",
      "stat.estimatedNet": "估計淨退稅",
      "stat.confirmedActual": "已確認實收",
      "stat.notRecorded": "未記錄",
      "stat.actualNote": "實收只計已填金額。",
      "stat.actualExcluded": "{n} 筆未有已確認實收，唔會當 ¥0。",
      "stat.estimateExcluded": "{n} 筆費用未確認，未計入。",
      "stat.estimatePartial": "估計為扣除未確認額外費用之前嘅金額。",
      "stat.estimateUnknown": "費用未確認，暫無估算。",
      "stat.pending": "未退",
      "stat.received": "已退",
      "compare.title": "比較信用卡同現金",
      "compare.card": "全部用卡",
      "compare.cash": "全部現金",
      "compare.incomplete": "費用未齊，唔係完整比較。",
      "compare.note": "現金估算按離境機場計算，實收以退稅公司為準。",
      "group.noTrip": "未分行程",
      "group.meta": "{count} 筆 · 稅額（毛額） {tax}",
      "group.net": "估計淨退 {net}",
      "est.label": "估計淨退稅",
      "est.unknown": "費用未確認／估計",
      "est.estimate": "估計",
      "est.partial": "估計（部分未確認）",
      "est.unknownCount": "（{n} 筆費用未確認）",
      "est.partialNote": "部分未確認",
      "est.notZero": "未確認嘅費用唔會顯示成 ¥0。",
      "est.beforeFees": "呢個數字係未確認額外費用之前，只扣咗已列明嘅手續費。",
      "est.omittedFee": "未確認嘅額外費用冇計入上面嘅數字。",
      "est.excludedTx": "{n} 筆未計入（費用未確認，冇當 ¥0）。",
      "est.knowledgeKnown": "費用已列明",
      "est.knowledgePartial": "部分未確認",
      "est.knowledgeUnknown": "費用未確認",
      "est.details": "說明",
      "est.pending": "待定",

      "purchase.tax": "稅額 {tax}",
      "purchase.grossTax": "稅額（毛額） {tax}",
      "purchase.actual": "已確認實收 {amount}",
      "purchase.actualNone": "已確認實收 未記錄",
      "purchase.customs": "海關 {date}",
      "purchase.register": "登記 {date}",
      "purchase.needRegister": "需要登記",
      "purchase.minSpend": "未滿 ¥5,000",
      "purchase.details": "詳情",
      "purchase.close": "關閉",
      "purchase.operator": "退稅公司",
      "purchase.status": "狀態",
      "purchase.more": "更多操作",
      "purchase.photo": "收據相片",
      "purchase.edit": "編輯",
      "purchase.delete": "刪除",
      "purchase.noAirportCash": "唔得機場現金",
      "purchase.cashNetworks": "現金網絡 · {networks}",
      "purchase.cashUnconfirmed": "機場現金未確認",

      "deadline.customs": "海關核對",
      "deadline.operator": "退稅公司登記",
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

      "banner": "Do the customs kiosk check before you drop your bags.",

      "deadlines.title": "Upcoming deadlines",
      "totals.title": "Totals",
      "purchases.title": "Purchases",
      "purchases.add": "Add purchase",
      "purchases.group": "Group",
      "purchases.groupDate": "Date",
      "purchases.groupOperator": "Operator",
      "purchases.groupTrip": "Trip",
      "purchases.empty": "No purchases yet.",
      "purchases.groupAria": "Group by",

      "checklist.title": "Departure checklist",
      "checklist.date": "Departure date",
      "checklist.airport": "Departure airport",
      "checklist.select": "Select…",
      "checklist.kioskTitle": "Customs kiosk (before bag drop)",
      "checklist.kioskBody": "Do the customs kiosk check before you drop your bags on departure day.",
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

      "operators.disclaimer": "Fees vary by shop. Third-party figures are unconfirmed.",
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
      "form.eight": "8% portion incl. tax",
      "form.taxAuto": "Auto-calc",
      "form.taxMixed": "Mixed",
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
      "form.estimateActual": "Record confirmed amounts in Refunds. The estimate is not the amount received.",
      "form.statusHelp": "After customs, registration can still be updated separately. Refund received is not the amount received.",
      "form.select": "Select…",

      "status.not_registered": "Not registered",
      "status.registered": "Registered",
      "reg.title": "Registration",
      "reg.notRegistered": "Not registered",
      "reg.registered": "Registered",
      "reg.unsure": "Unsure",
      "reg.needCompany": "Add company",
      "reg.deadline": "Registration deadline",
      "reg.checkReceipt": "Not officially published — check receipt",
      "reg.mark": "Mark as registered",
      "reg.later": "Remind me later",
      "reg.next": "Next step",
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
      "import.errorJson": "That file is not valid JSON.",
      "import.duplicateId": "Duplicate receipt IDs in this file. Check the backup before importing refund data.",
      "import.errorShape": "The file must contain a purchases array.",
      "import.errorNone": "No valid purchases were found in that file.",
      "import.notApplied": "The import did not finish. Purchases already on this device are unchanged.",
      "import.replaceWarning": "Replace all overwrites the purchases on this device. Export a JSON file first if you might need them, then confirm.",
      "import.back": "Back",
      "import.exportFirst": "Export current records",
      "import.replaceConfirmBtn": "Confirm replace",

      "backup.honest": "Export JSON before switching devices. Clearing site data removes the last local save too.",
      "save.failed": "Could not save on this device. The list has been put back to what is actually stored.",
      "save.blocked": "Adding, editing, and importing are paused until recovery is resolved, so unreadable data is not overwritten.",

      "clear.title": "Delete everything",
      "clear.body": "This deletes the purchases on this device and the on-device recovery copies (the last successful save, and any unreadable original). The language setting is kept. Anything you have not exported cannot be restored on this device.",
      "clear.honest": "The on-device recovery copy is not a history and does not move to another phone. The only copy you can take with you is a JSON file you export.",
      "clear.ack": "I understand that records I have not exported will be deleted from this device, including on-device recovery copies.",
      "clear.needAck": "Tick the confirmation before deleting.",
      "clear.confirm": "Delete",
      "clear.export": "Export JSON first",
      "clear.cancel": "Cancel",
      "clear.empty": "There are no purchases or on-device recovery copies to clear.",
      "clear.incomplete": "The main list was cleared, but an on-device recovery copy could not be removed. Deletion is not complete. Try again. Do not treat the data as fully deleted.",
      "clear.failed": "Could not clear. Records on this device are unchanged.",

      "recovery.title": "Records on this device need attention",
      "recovery.review": "Review recovery",
      "recovery.download": "Download original data",
      "recovery.restore": "Restore last successful save",
      "recovery.retry": "Try reading again",
      "recovery.keep": "Keep the readable records",
      "recovery.discard": "Discard and empty",
      "recovery.close": "Close",
      "recovery.ack": "I understand that data I have not downloaded may be unrecoverable, and that confirming overwrites the original on this device.",
      "recovery.needAck": "Tick the confirmation before an action that overwrites data.",
      "recovery.honest": "“Last successful save” is only the last write that worked on this device. It is not a history, and it does not move to another phone. Restoring it replaces the list on this device, so changes made after that save will be missing. If this site’s saved data is removed, that copy goes with it. The only copy you can keep yourself is a JSON file you download or export.",
      "cleanup.banner": "Deletion is not complete. A recovery copy left by that deletion will not be used to restore records. Try the deletion again.",
      "cleanup.retry": "Try the deletion again",
      "cleanup.blockedRestore": "That recovery copy belongs to a deletion that did not finish. It will not be used to restore records.",
      "recovery.corrupt": "The purchases on this device could not be read. That is not the same as having no records. The original data has been kept. Adding and editing are paused until you deal with this.",
      "recovery.partial": "{valid} record(s) could be read. {invalid} could not (of {total}). The original data has been kept and nothing has been deleted. Adding and editing are paused.",
      "recovery.storage": "The storage on this device could not be read. That is not the same as having no records. Adding and editing are paused. Try again. If it still fails, you can restore the last successful save when one is available.",
      "recovery.noLastGood": "There is no usable last successful save on this device.",
      "recovery.stashFailed": "The original is still in the main record, but an extra copy could not be stored. Download the original first.",
      "recovery.actionFailed": "That action did not finish. The existing data was not overwritten.",
      "recovery.downloadEmpty": "There is no original data to download.",
      "recovery.bannerCorrupt": "Purchases could not be read. The original has been kept and editing is paused.",
      "recovery.bannerPartial": "{invalid} record(s) could not be read (of {total}). The original has been kept and editing is paused.",
      "recovery.bannerStorage": "Storage on this device could not be read. That is not the same as having no records. Editing is paused.",
      "recovery.kept": "Kept {valid} readable record(s) and overwrote {invalid} that could not be read.",
      "recovery.discardedIncomplete": "The main list is now empty, but an on-device recovery copy could not be removed. Deletion is not complete.",

      "stat.spent": "Spent",
      "stat.tax": "Tax",
      "stat.grossTax": "Gross tax",
      "stat.estimatedNet": "Estimated net",
      "stat.confirmedActual": "Confirmed actual",
      "stat.notRecorded": "Not recorded",
      "stat.actualNote": "Only recorded amounts count as received.",
      "stat.actualExcluded": "{n} have no confirmed actual refund and are not treated as ¥0.",
      "stat.estimateExcluded": "{n} excluded from the estimated net due to unknown fees.",
      "stat.estimatePartial": "Estimate before unconfirmed additional fees.",
      "stat.estimateUnknown": "Fees unknown. No estimate yet.",
      "stat.pending": "Pending",
      "stat.received": "Received",
      "compare.title": "Compare card and cash",
      "compare.card": "All to card",
      "compare.cash": "All in cash",
      "compare.incomplete": "Missing fees. Not a complete comparison.",
      "compare.note": "Cash estimates use your departure airport. The provider confirms the payout.",
      "group.noTrip": "No trip",
      "group.meta": "{count} · gross tax {tax}",
      "group.net": "Estimated net {net}",
      "est.label": "Estimated net",
      "est.unknown": "Fee unknown / estimate",
      "est.estimate": "Estimate",
      "est.partial": "Estimate (partly unconfirmed)",
      "est.unknownCount": "({n} with unknown fees)",
      "est.partialNote": "Partly unconfirmed",
      "est.notZero": "An unconfirmed fee is not shown as ¥0.",
      "est.beforeFees": "Before unconfirmed additional fees. Only stated fees are subtracted.",
      "est.omittedFee": "Unconfirmed additional fees are not included in the figure above.",
      "est.excludedTx": "{n} excluded (fee unconfirmed; not added as ¥0).",
      "est.knowledgeKnown": "Fee stated",
      "est.knowledgePartial": "Partly unconfirmed",
      "est.knowledgeUnknown": "Fee unconfirmed",
      "est.details": "Notes",
      "est.pending": "Pending",

      "purchase.tax": "Tax {tax}",
      "purchase.grossTax": "Gross tax {tax}",
      "purchase.actual": "Confirmed actual {amount}",
      "purchase.actualNone": "Confirmed actual not recorded",
      "purchase.customs": "Customs {date}",
      "purchase.register": "Register by {date}",
      "purchase.needRegister": "Registration needed",
      "purchase.minSpend": "Under ¥5,000",
      "purchase.details": "View details",
      "purchase.close": "Close",
      "purchase.operator": "Refund company",
      "purchase.status": "Status",
      "purchase.more": "More actions",
      "purchase.photo": "Receipt photo",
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
