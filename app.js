/* Japan Tax-Free Tracker
 * Static page. Data stays in this browser's localStorage only.
 * No network requests from the app. Operator source links are opened by you.
 * Do not enter passport, card, or bank numbers.
 */
(function (global) {
  "use strict";

  var STORAGE_KEY = "japan-tax-free-purchases-v1";
  var SCHEMA_VERSION = 1;
  var CUSTOMS_DAYS = 90;
  var SOON_DAYS = 14;
  var MIN_PRETAX = 5000;

  var OPERATORS = [
    "J-TaxRefund",
    "Global Blue",
    "JPrefund",
    "GTF-Planet",
    "PIE VAT",
    "JapanRefund",
    "SAMURAI TAX",
    "WAmazing",
    "Don Quijote/PPIH",
    "Other"
  ];

  var STATUSES = [
    { value: "not_registered", label: "Not registered", labelZh: "未登記" },
    { value: "registered", label: "Registered", labelZh: "已登記" },
    { value: "customs_done", label: "Customs done", labelZh: "已過海關" },
    { value: "refund_received", label: "Refund received", labelZh: "已退稅" }
  ];

  /* ---------- Date helpers (local calendar, no UTC ISO parsing) ---------- */

  function parseLocalDate(iso) {
    if (typeof iso !== "string") return null;
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso.trim());
    if (!m) return null;
    var y = Number(m[1]);
    var mo = Number(m[2]);
    var d = Number(m[3]);
    var dt = new Date(y, mo - 1, d);
    if (dt.getFullYear() !== y || dt.getMonth() !== mo - 1 || dt.getDate() !== d) {
      return null;
    }
    return dt;
  }

  function formatLocalDate(dt) {
    var y = dt.getFullYear();
    var m = String(dt.getMonth() + 1).padStart(2, "0");
    var d = String(dt.getDate()).padStart(2, "0");
    return y + "-" + m + "-" + d;
  }

  function todayIso(now) {
    return formatLocalDate(now || new Date());
  }

  function addDays(iso, days) {
    var dt = parseLocalDate(iso);
    if (!dt) return null;
    dt.setDate(dt.getDate() + days);
    return formatLocalDate(dt);
  }

  /** Customs check deadline: purchase date + 90 days
   *  (90 days counted from the day after purchase; bought 1 Nov → due 30 Jan).
   */
  function customsDeadline(purchaseDate) {
    return addDays(purchaseDate, CUSTOMS_DAYS);
  }

  function daysUntil(iso, now) {
    var target = parseLocalDate(iso);
    if (!target) return null;
    var n = now ? new Date(now.getTime()) : new Date();
    var start = Date.UTC(n.getFullYear(), n.getMonth(), n.getDate());
    var end = Date.UTC(target.getFullYear(), target.getMonth(), target.getDate());
    return Math.round((end - start) / 86400000);
  }

  function formatDisplayDate(iso) {
    var dt = parseLocalDate(iso);
    if (!dt) return iso || "—";
    return dt.toLocaleDateString("en-GB", {
      day: "numeric",
      month: "short",
      year: "numeric"
    });
  }

  /* ---------- Money helpers ---------- */

  function toYenInt(value) {
    if (value === "" || value === null || value === undefined) return null;
    var n = typeof value === "number" ? value : Number(String(value).replace(/,/g, ""));
    if (!Number.isFinite(n) || n < 0) return null;
    return Math.round(n);
  }

  /** Standard 10%: tax-incl. × 10 / 110. Reduced 8%: tax-incl. × 8 / 108. */
  function computeTax(amountIncl, ratePercent) {
    var amount = toYenInt(amountIncl);
    if (amount === null) return null;
    if (ratePercent === 10) return Math.round((amount * 10) / 110);
    if (ratePercent === 8) return Math.round((amount * 8) / 108);
    return null;
  }

  function formatYen(n) {
    var v = toYenInt(n);
    if (v === null) return "—";
    return "¥" + v.toLocaleString("en-US");
  }

  function statusLabel(value) {
    for (var i = 0; i < STATUSES.length; i++) {
      if (STATUSES[i].value === value) return STATUSES[i].label;
    }
    return value;
  }

  function operatorDisplay(p) {
    if (p.operator === "Other") {
      return p.operatorOther ? "Other · " + p.operatorOther : "Other";
    }
    return p.operator || "—";
  }

  function deadlineTone(days) {
    if (days === null || days === undefined) return "";
    if (days < 0) return "overdue";
    if (days === 0) return "today";
    if (days <= SOON_DAYS) return "soon";
    return "ok";
  }

  function formatDaysLeft(days) {
    if (days === null) return "";
    if (days < 0) {
      var n = Math.abs(days);
      return n === 1 ? "1 day overdue" : n + " days overdue";
    }
    if (days === 0) return "Due today";
    if (days === 1) return "1 day left";
    return days + " days left";
  }

  function newId() {
    if (global.crypto && typeof global.crypto.randomUUID === "function") {
      return global.crypto.randomUUID();
    }
    return "tf-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 10);
  }

  /* ---------- Storage ---------- */

  function emptyStore() {
    return { version: SCHEMA_VERSION, purchases: [] };
  }

  function loadStore() {
    try {
      var raw = global.localStorage.getItem(STORAGE_KEY);
      if (!raw) return emptyStore();
      var data = JSON.parse(raw);
      if (!data || typeof data !== "object" || !Array.isArray(data.purchases)) {
        return emptyStore();
      }
      var cleaned = [];
      for (var i = 0; i < data.purchases.length; i++) {
        var p = normalizePurchase(data.purchases[i], false);
        if (p) cleaned.push(p);
      }
      return { version: SCHEMA_VERSION, purchases: cleaned };
    } catch (err) {
      return emptyStore();
    }
  }

  function saveStore(store) {
    var payload = {
      version: SCHEMA_VERSION,
      purchases: store.purchases
    };
    global.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
  }

  function normalizePurchase(raw, strict) {
    if (!raw || typeof raw !== "object") return null;
    var shop = raw.shop != null ? String(raw.shop).trim() : "";
    var date = raw.date != null ? String(raw.date).trim() : "";
    var amount = toYenInt(raw.amount);
    var tax = toYenInt(raw.tax);
    var operator = raw.operator != null ? String(raw.operator).trim() : "";
    var operatorOther = raw.operatorOther != null ? String(raw.operatorOther).trim() : "";
    var registered = !!raw.registered;
    var operatorDeadline = raw.operatorDeadline ? String(raw.operatorDeadline).trim() : "";
    var status = raw.status != null ? String(raw.status).trim() : "not_registered";
    var notes = raw.notes != null ? String(raw.notes).trim() : "";
    var id = raw.id != null ? String(raw.id).trim() : "";

    var validStatus = false;
    for (var i = 0; i < STATUSES.length; i++) {
      if (STATUSES[i].value === status) validStatus = true;
    }
    var validOperator = OPERATORS.indexOf(operator) !== -1;

    if (!shop || !parseLocalDate(date) || amount === null || tax === null || !validOperator || !validStatus) {
      return null;
    }
    if (operatorDeadline && !parseLocalDate(operatorDeadline)) {
      if (strict) return null;
      operatorDeadline = "";
    }
    if (!id) id = newId();

    return {
      id: id,
      shop: shop,
      date: date,
      amount: amount,
      tax: tax,
      operator: operator,
      operatorOther: operator === "Other" ? operatorOther : "",
      registered: registered,
      operatorDeadline: operatorDeadline,
      status: status,
      notes: notes
    };
  }

  /* ---------- Totals & deadlines ---------- */

  function computeTotals(purchases) {
    var totalSpent = 0;
    var totalTax = 0;
    var taxRefunded = 0;
    var taxPending = 0;
    var byStatus = {};
    var byOperator = {};
    var i, p, key;

    for (i = 0; i < STATUSES.length; i++) byStatus[STATUSES[i].value] = 0;

    for (i = 0; i < purchases.length; i++) {
      p = purchases[i];
      totalSpent += p.amount;
      totalTax += p.tax;
      if (p.status === "refund_received") taxRefunded += p.tax;
      else taxPending += p.tax;
      byStatus[p.status] = (byStatus[p.status] || 0) + 1;
      key = operatorDisplay(p);
      if (!byOperator[key]) byOperator[key] = { count: 0, tax: 0, spent: 0 };
      byOperator[key].count += 1;
      byOperator[key].tax += p.tax;
      byOperator[key].spent += p.amount;
    }

    return {
      count: purchases.length,
      totalSpent: totalSpent,
      totalTax: totalTax,
      taxRefunded: taxRefunded,
      taxPending: taxPending,
      byStatus: byStatus,
      byOperator: byOperator
    };
  }

  function upcomingDeadlines(purchases, now) {
    var items = [];
    var i, p, days, due;

    for (i = 0; i < purchases.length; i++) {
      p = purchases[i];
      if (p.status !== "refund_received") {
        due = customsDeadline(p.date);
        days = daysUntil(due, now);
        items.push({
          id: p.id,
          shop: p.shop,
          kind: "customs",
          kindLabel: "Customs check",
          date: due,
          days: days,
          tone: deadlineTone(days)
        });
      }
      if (p.operatorDeadline && p.status !== "refund_received" && !p.registered) {
        days = daysUntil(p.operatorDeadline, now);
        items.push({
          id: p.id,
          shop: p.shop,
          kind: "operator",
          kindLabel: "Operator registration",
          date: p.operatorDeadline,
          days: days,
          tone: deadlineTone(days)
        });
      }
    }

    items.sort(function (a, b) {
      if (a.date < b.date) return -1;
      if (a.date > b.date) return 1;
      return a.shop.localeCompare(b.shop);
    });
    return items;
  }

  function exportPayload(purchases, now) {
    return {
      version: SCHEMA_VERSION,
      exportedAt: (now || new Date()).toISOString(),
      purchases: purchases
    };
  }

  function parseImport(text) {
    var data;
    try {
      data = JSON.parse(text);
    } catch (err) {
      return { ok: false, error: "That file is not valid JSON." };
    }
    var list = null;
    if (Array.isArray(data)) list = data;
    else if (data && typeof data === "object" && Array.isArray(data.purchases)) list = data.purchases;
    else return { ok: false, error: "The file must contain a purchases array." };

    var purchases = [];
    var skipped = 0;
    for (var i = 0; i < list.length; i++) {
      var p = normalizePurchase(list[i], true);
      if (p) purchases.push(p);
      else skipped += 1;
    }
    if (!purchases.length) {
      return { ok: false, error: "No valid purchases found in that file.", skipped: skipped };
    }
    return { ok: true, purchases: purchases, skipped: skipped };
  }

  var API = {
    OPERATORS: OPERATORS,
    STATUSES: STATUSES,
    STORAGE_KEY: STORAGE_KEY,
    parseLocalDate: parseLocalDate,
    formatLocalDate: formatLocalDate,
    addDays: addDays,
    customsDeadline: customsDeadline,
    daysUntil: daysUntil,
    computeTax: computeTax,
    formatYen: formatYen,
    computeTotals: computeTotals,
    upcomingDeadlines: upcomingDeadlines,
    normalizePurchase: normalizePurchase,
    exportPayload: exportPayload,
    parseImport: parseImport
  };

  if (typeof module !== "undefined" && module.exports) {
    module.exports = API;
  }
  global.TaxFreeTracker = API;

  /* ---------- UI (browser only) ---------- */

  if (typeof document === "undefined") return;

  var state = {
    store: emptyStore(),
    editingId: null,
    taxAutoRate: null,
    pendingImport: null,
    tab: "purchases",
    opQuery: "",
    opFilter: "all"
  };

  var el = {};

  function $(id) {
    return document.getElementById(id);
  }

  function qs(sel, root) {
    return (root || document).querySelector(sel);
  }

  function bindElements() {
    el.deadlineSection = $("deadlines-section");
    el.deadlineList = $("deadline-list");
    el.totalsGrid = $("totals-grid");
    el.statusCounts = $("status-counts");
    el.operatorTotals = $("operator-totals");
    el.emptyState = $("empty-state");
    el.purchaseList = $("purchase-list");
    el.btnAdd = $("btn-add");
    el.btnExport = $("btn-export");
    el.btnImport = $("btn-import");
    el.btnClear = $("btn-clear");
    el.importFile = $("import-file");
    el.sheetRoot = $("sheet-root");
    el.sheetBackdrop = $("sheet-backdrop");
    el.sheetTitle = $("sheet-title");
    el.form = $("purchase-form");
    el.btnCancel = $("btn-cancel");
    el.btnSave = $("btn-save");
    el.shop = $("field-shop");
    el.date = $("field-date");
    el.amount = $("field-amount");
    el.tax = $("field-tax");
    el.btnTax10 = $("btn-tax-10");
    el.btnTax8 = $("btn-tax-8");
    el.minWarn = $("min-warn");
    el.operator = $("field-operator");
    el.otherField = $("other-operator-field");
    el.operatorOther = $("field-operator-other");
    el.operatorDeadline = $("field-operator-deadline");
    el.customsPreview = $("customs-preview");
    el.status = $("field-status");
    el.notes = $("field-notes");
    el.formError = $("form-error");
    el.importModal = $("import-modal");
    el.importSummary = $("import-summary");
    el.btnImportCancel = $("btn-import-cancel");
    el.btnImportMerge = $("btn-import-merge");
    el.btnImportReplace = $("btn-import-replace");
    el.viewPurchases = $("view-purchases");
    el.viewOperators = $("view-operators");
    el.tabPurchases = $("tab-purchases");
    el.tabOperators = $("tab-operators");
    el.opSearch = $("op-search");
    el.opList = $("operator-list");
    el.opEmpty = $("op-empty");
    el.opResearched = $("op-researched");
  }

  function fillSelects() {
    var i, opt;
    for (i = 0; i < OPERATORS.length; i++) {
      opt = document.createElement("option");
      opt.value = OPERATORS[i];
      opt.textContent = OPERATORS[i];
      el.operator.appendChild(opt);
    }
    for (i = 0; i < STATUSES.length; i++) {
      opt = document.createElement("option");
      opt.value = STATUSES[i].value;
      opt.textContent = STATUSES[i].label + " · " + STATUSES[i].labelZh;
      el.status.appendChild(opt);
    }
  }

  function purchasesSorted() {
    return state.store.purchases.slice().sort(function (a, b) {
      if (a.date > b.date) return -1;
      if (a.date < b.date) return 1;
      return a.shop.localeCompare(b.shop);
    });
  }

  function findPurchase(id) {
    var list = state.store.purchases;
    for (var i = 0; i < list.length; i++) {
      if (list[i].id === id) return list[i];
    }
    return null;
  }

  function statCard(label, value) {
    return (
      '<div class="stat-card"><span class="label">' +
      escapeHtml(label) +
      '</span><span class="value">' +
      escapeHtml(value) +
      "</span></div>"
    );
  }


  function operatorsApi() {
    return global.TaxFreeOperators || {};
  }

  function sourceLabel(type) {
    var src = operatorsApi().SRC || {};
    var row = src[type] || src.operator || { zh: "業者", en: "Operator" };
    return row.zh + " · " + row.en;
  }

  function sourceChip(field) {
    if (!field) return "";
    var type = field.sourceType || "operator";
    var unconfirmed = field.confirmed === false || type === "thirdParty" || field.thirdPartyNote;
    var cls = "source-chip" + (unconfirmed ? " is-unconfirmed" : "");
    var label = sourceLabel(type);
    if (field.thirdPartyNote && type !== "thirdParty") {
      label += "；含第三方未確認";
    }
    return '<span class="' + cls + '">' + escapeHtml(label) + "</span>";
  }

  function renderFieldValue(field) {
    if (!field) {
      return '<div class="op-row-value">未確認<span class="en">Unconfirmed</span></div>';
    }
    return (
      '<div class="op-row-value">' +
      escapeHtml(field.zh || "未確認") +
      (field.en ? '<span class="en">' + escapeHtml(field.en) + "</span>" : "") +
      sourceChip(field) +
      "</div>"
    );
  }

  function renderOpRow(labelZh, labelEn, field) {
    return (
      '<div class="op-row">' +
      '<div class="op-row-label">' + escapeHtml(labelZh) +
      "<small>" + escapeHtml(labelEn) + "</small></div>" +
      renderFieldValue(field) +
      "</div>"
    );
  }

  function matchesOpFilter(op, filter) {
    if (!filter || filter === "all") return true;
    if (filter === "network") return op.kind === "network";
    if (filter === "cash-yes") return op.cash && op.cash.value === "yes";
    if (filter === "account-yes") {
      return op.account && (op.account.value === "yes" || op.account.value === "email");
    }
    return true;
  }

  function visibleOperators() {
    var api = operatorsApi();
    var list = api.OPERATORS_COMPARISON || [];
    var filtered = typeof api.filterOperators === "function"
      ? api.filterOperators(list, state.opQuery)
      : list.slice();
    return filtered.filter(function (op) {
      return matchesOpFilter(op, state.opFilter);
    });
  }

  function renderOperatorCard(op) {
    var kindZh = op.kind === "network" ? "機場現金網絡" : "退稅業者";
    var kindEn = op.kind === "network" ? "Airport cash network" : "Refund operator";
    var links = (op.sources || []).map(function (s) {
      return (
        '<a href="' + escapeHtml(s.url) + '" target="_blank" rel="noopener noreferrer">' +
        escapeHtml(s.label) + "</a>"
      );
    }).join("");
    return (
      '<li class="operator-card" data-id="' + escapeHtml(op.id) + '">' +
      '<div class="operator-card-head">' +
      '<p class="operator-kicker">' + escapeHtml(kindZh) + " · " + escapeHtml(kindEn) + "</p>" +
      "<h3>" + escapeHtml(op.nameZh || op.name) + "</h3>" +
      (op.company ? '<p class="operator-company">' + escapeHtml(op.company) + "</p>" : "") +
      "</div>" +
      renderOpRow("使唔使開戶", "Account", op.account) +
      renderOpRow("可唔可以退現金", "Cash", op.cash) +
      renderOpRow("手續費", "Fee", op.feeGeneral) +
      renderOpRow("信用卡手續費", "Card fee", op.feeCard) +
      renderOpRow("現金手續費", "Cash fee", op.feeCash) +
      renderOpRow("需唔需要 CVV", "CVV", op.cvv) +
      renderOpRow("其他退款方式", "Methods", op.methods) +
      renderOpRow("登記期限", "Deadline", op.deadline) +
      renderOpRow("已知店舖", "Known stores", op.stores) +
      '<div class="op-row"><div class="op-row-label">來源連結<small>Sources</small></div>' +
      '<div class="op-row-value"><div class="op-links">' + links + "</div></div></div>" +
      "</li>"
    );
  }

  function renderOperators() {
    var api = operatorsApi();
    if (el.opResearched) {
      el.opResearched.textContent =
        "資料查核日期 Last researched：" +
        (api.RESEARCHED_ON_LABEL_ZH || "") +
        " / " +
        (api.RESEARCHED_ON_LABEL_EN || "");
    }
    if (!el.opList) return;
    var list = visibleOperators();
    el.opList.innerHTML = list.map(renderOperatorCard).join("");
    if (el.opEmpty) el.opEmpty.hidden = list.length > 0;
  }

  function setTab(name, fromHash) {
    var tab = name === "operators" ? "operators" : "purchases";
    state.tab = tab;
    var onOps = tab === "operators";
    if (el.viewPurchases) el.viewPurchases.hidden = onOps;
    if (el.viewOperators) el.viewOperators.hidden = !onOps;
    if (el.tabPurchases) el.tabPurchases.setAttribute("aria-selected", onOps ? "false" : "true");
    if (el.tabOperators) el.tabOperators.setAttribute("aria-selected", onOps ? "true" : "false");
    if (onOps) renderOperators();
    if (!fromHash) {
      var next = "#" + tab;
      if (location.hash !== next) {
        if (global.history && history.replaceState) history.replaceState(null, "", next);
        else location.hash = tab;
      }
    }
  }
  API.setTab = setTab;

  function escapeHtml(s) {
    return String(s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function render() {
    var list = purchasesSorted();
    var totals = computeTotals(state.store.purchases);
    var deadlines = upcomingDeadlines(state.store.purchases);
    renderDeadlines(deadlines);
    renderTotals(totals);
    renderPurchases(list);
  }

  function renderDeadlines(items) {
    if (!items.length) {
      el.deadlineSection.hidden = true;
      el.deadlineList.innerHTML = "";
      return;
    }
    el.deadlineSection.hidden = false;
    var html = "";
    for (var i = 0; i < items.length; i++) {
      var d = items[i];
      var tone = d.tone === "ok" ? "" : d.tone;
      html +=
        '<li class="deadline-card ' +
        tone +
        '">' +
        '<span class="when">' +
        escapeHtml(formatDaysLeft(d.days)) +
        "</span>" +
        '<span class="date-line">' +
        escapeHtml(d.kindLabel) +
        " · " +
        escapeHtml(formatDisplayDate(d.date)) +
        "</span>" +
        '<span class="meta">' +
        escapeHtml(d.shop) +
        "</span>" +
        "</li>";
    }
    el.deadlineList.innerHTML = html;
  }

  function renderTotals(t) {
    el.totalsGrid.innerHTML =
      statCard("Total spent 消費總額", formatYen(t.totalSpent)) +
      statCard("Total tax 稅額合計", formatYen(t.totalTax)) +
      statCard("Tax refunded 已退稅", formatYen(t.taxRefunded)) +
      statCard("Tax pending 待退稅", formatYen(t.taxPending));

    var pills = "";
    for (var i = 0; i < STATUSES.length; i++) {
      var s = STATUSES[i];
      pills +=
        '<span class="pill"><strong>' +
        (t.byStatus[s.value] || 0) +
        "</strong> " +
        escapeHtml(s.label) +
        "</span>";
    }
    pills +=
      '<span class="pill"><strong>' + t.count + "</strong> purchases</span>";
    el.statusCounts.innerHTML = pills;

    var keys = Object.keys(t.byOperator).sort();
    var opHtml = "";
    for (var j = 0; j < keys.length; j++) {
      var k = keys[j];
      var o = t.byOperator[k];
      opHtml +=
        '<span class="pill">' +
        escapeHtml(k) +
        " · <strong>" +
        o.count +
        "</strong> · " +
        escapeHtml(formatYen(o.tax)) +
        " tax</span>";
    }
    el.operatorTotals.innerHTML = opHtml;
  }

  function renderPurchases(list) {
    el.emptyState.hidden = list.length > 0;
    var html = "";
    for (var i = 0; i < list.length; i++) {
      html += purchaseCardHtml(list[i]);
    }
    el.purchaseList.innerHTML = html;
  }

  function purchaseCardHtml(p) {
    var due = customsDeadline(p.date);
    var days = daysUntil(due);
    var tone = p.status === "refund_received" ? "" : deadlineTone(days);
    var dueClass = tone === "ok" ? "" : tone;
    var customsLine =
      p.status === "refund_received"
        ? '<div class="due-line">Customs check complete (refund received)</div>'
        : '<div class="due-line ' +
          dueClass +
          '">Customs check ' +
          escapeHtml(formatDisplayDate(due)) +
          " · " +
          escapeHtml(formatDaysLeft(days)) +
          "</div>";

    var opDue = "";
    if (p.operatorDeadline && !p.registered && p.status !== "refund_received") {
      var od = daysUntil(p.operatorDeadline);
      var ot = deadlineTone(od);
      opDue =
        '<div class="due-line ' +
        (ot === "ok" ? "" : ot) +
        '">Operator registration ' +
        escapeHtml(formatDisplayDate(p.operatorDeadline)) +
        " · " +
        escapeHtml(formatDaysLeft(od)) +
        "</div>";
    }

    var notes = p.notes
      ? '<p class="notes-preview">' + escapeHtml(p.notes) + "</p>"
      : "";

    return (
      '<li class="purchase-card" data-id="' +
      escapeHtml(p.id) +
      '">' +
      '<div class="purchase-top">' +
      "<div><h3>" +
      escapeHtml(p.shop) +
      "</h3>" +
      '<div class="meta">' +
      escapeHtml(formatDisplayDate(p.date)) +
      "</div></div></div>" +
      '<div class="amounts">' +
      escapeHtml(formatYen(p.amount)) +
      ' <span class="tax">incl. · tax ' +
      escapeHtml(formatYen(p.tax)) +
      "</span></div>" +
      '<div class="badge-row">' +
      '<span class="badge status-' +
      escapeHtml(p.status) +
      '">' +
      escapeHtml(statusLabel(p.status)) +
      "</span>" +
      '<span class="badge">' +
      escapeHtml(operatorDisplay(p)) +
      "</span>" +
      (p.registered ? '<span class="badge">Registered with operator</span>' : "") +
      "</div>" +
      customsLine +
      opDue +
      notes +
      '<div class="card-actions">' +
      '<button type="button" class="btn-icon" data-action="edit">Edit</button>' +
      '<button type="button" class="btn-icon danger" data-action="delete">Delete</button>' +
      "</div></li>"
    );
  }

  /* ---------- Form ---------- */

  function openSheet(purchase) {
    state.editingId = purchase ? purchase.id : null;
    state.taxAutoRate = null;
    el.form.reset();
    el.formError.hidden = true;
    el.formError.textContent = "";
    el.minWarn.hidden = true;
    el.sheetTitle.textContent = purchase ? "Edit purchase" : "Add purchase";
    el.btnTax10.setAttribute("aria-pressed", "false");
    el.btnTax8.setAttribute("aria-pressed", "false");

    if (purchase) {
      el.shop.value = purchase.shop;
      el.date.value = purchase.date;
      el.amount.value = String(purchase.amount);
      el.tax.value = String(purchase.tax);
      el.operator.value = purchase.operator;
      el.operatorOther.value = purchase.operatorOther || "";
      qs("#registered-yes").checked = !!purchase.registered;
      qs("#registered-no").checked = !purchase.registered;
      el.operatorDeadline.value = purchase.operatorDeadline || "";
      el.status.value = purchase.status;
      el.notes.value = purchase.notes || "";
    } else {
      el.date.value = todayIso();
      el.status.value = "not_registered";
      qs("#registered-no").checked = true;
    }

    toggleOtherOperator();
    updateCustomsPreview();
    updateMinWarn();
    el.sheetRoot.hidden = false;
    document.body.style.overflow = "hidden";
    setTimeout(function () {
      el.shop.focus();
    }, 50);
  }

  function closeSheet() {
    el.sheetRoot.hidden = true;
    document.body.style.overflow = "";
    state.editingId = null;
    el.form.reset();
  }

  function toggleOtherOperator() {
    var isOther = el.operator.value === "Other";
    el.otherField.hidden = !isOther;
    if (!isOther) el.operatorOther.value = el.operatorOther.value;
  }

  function updateCustomsPreview() {
    var due = customsDeadline(el.date.value);
    if (!due) {
      el.customsPreview.textContent = "Select a purchase date";
      return;
    }
    var days = daysUntil(due);
    el.customsPreview.textContent =
      formatDisplayDate(due) + " · " + formatDaysLeft(days);
  }

  function updateMinWarn() {
    var amount = toYenInt(el.amount.value);
    var tax = toYenInt(el.tax.value);
    if (amount === null || tax === null) {
      el.minWarn.hidden = true;
      return;
    }
    el.minWarn.hidden = amount - tax >= MIN_PRETAX;
  }

  function applyTaxHelper(rate) {
    var amount = toYenInt(el.amount.value);
    if (amount === null) {
      showFormError("Enter the tax-inclusive amount first.");
      return;
    }
    var tax = computeTax(amount, rate);
    el.tax.value = String(tax);
    state.taxAutoRate = rate;
    el.btnTax10.setAttribute("aria-pressed", rate === 10 ? "true" : "false");
    el.btnTax8.setAttribute("aria-pressed", rate === 8 ? "true" : "false");
    el.formError.hidden = true;
    updateMinWarn();
  }

  function showFormError(msg) {
    el.formError.hidden = !msg;
    el.formError.textContent = msg || "";
  }

  function readForm() {
    var registered = qs("#registered-yes").checked;
    return normalizePurchase(
      {
        id: state.editingId || newId(),
        shop: el.shop.value,
        date: el.date.value,
        amount: el.amount.value,
        tax: el.tax.value,
        operator: el.operator.value,
        operatorOther: el.operatorOther.value,
        registered: registered,
        operatorDeadline: el.operatorDeadline.value,
        status: el.status.value,
        notes: el.notes.value
      },
      true
    );
  }

  function saveForm(ev) {
    if (ev) ev.preventDefault();
    showFormError("");
    if (!el.shop.value.trim()) {
      showFormError("Please enter the shop name.");
      el.shop.focus();
      return;
    }
    if (!parseLocalDate(el.date.value)) {
      showFormError("Please enter a valid purchase date.");
      el.date.focus();
      return;
    }
    if (toYenInt(el.amount.value) === null) {
      showFormError("Please enter the tax-inclusive amount in yen.");
      el.amount.focus();
      return;
    }
    if (toYenInt(el.tax.value) === null) {
      showFormError("Please enter the tax amount, or use the 10% / 8% helper.");
      el.tax.focus();
      return;
    }
    if (!el.operator.value) {
      showFormError("Please choose the refund operator on the receipt.");
      el.operator.focus();
      return;
    }
    if (el.operator.value === "Other" && !el.operatorOther.value.trim()) {
      showFormError("Please enter the operator name, or pick one from the list.");
      el.operatorOther.focus();
      return;
    }
    var purchase = readForm();
    if (!purchase) {
      showFormError("Please check the fields and try again.");
      return;
    }

    var list = state.store.purchases.slice();
    var idx = -1;
    for (var i = 0; i < list.length; i++) {
      if (list[i].id === purchase.id) idx = i;
    }
    if (idx >= 0) list[idx] = purchase;
    else list.push(purchase);
    state.store.purchases = list;
    saveStore(state.store);
    closeSheet();
    render();
  }

  function deletePurchase(id) {
    var p = findPurchase(id);
    if (!p) return;
    var ok = global.confirm(
      'Delete the purchase at "' + p.shop + '" on ' + formatDisplayDate(p.date) + "?"
    );
    if (!ok) return;
    state.store.purchases = state.store.purchases.filter(function (x) {
      return x.id !== id;
    });
    saveStore(state.store);
    render();
  }

  /* ---------- Backup ---------- */

  function exportJson() {
    var payload = exportPayload(state.store.purchases);
    var blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: "application/json"
    });
    var url = URL.createObjectURL(blob);
    var a = document.createElement("a");
    a.href = url;
    a.download = "tax-free-backup-" + todayIso() + ".json";
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(function () {
      URL.revokeObjectURL(url);
    }, 500);
  }

  function openImportPicker() {
    el.importFile.value = "";
    el.importFile.click();
  }

  function onImportFile(ev) {
    var file = ev.target.files && ev.target.files[0];
    if (!file) return;
    var reader = new FileReader();
    reader.onload = function () {
      var result = parseImport(String(reader.result || ""));
      if (!result.ok) {
        global.alert(result.error);
        return;
      }
      state.pendingImport = result;
      var extra =
        result.skipped > 0
          ? " (" + result.skipped + " invalid record(s) skipped)"
          : "";
      el.importSummary.textContent =
        "Found " +
        result.purchases.length +
        " purchase(s)" +
        extra +
        ". Merge keeps your current list and adds these. Replace all deletes what is already on this device.";
      el.importModal.hidden = false;
    };
    reader.onerror = function () {
      global.alert("Could not read that file.");
    };
    reader.readAsText(file);
  }

  function closeImportModal() {
    el.importModal.hidden = true;
    state.pendingImport = null;
    el.importFile.value = "";
  }

  function applyImport(mode) {
    var incoming = state.pendingImport && state.pendingImport.purchases;
    if (!incoming) return;
    if (mode === "replace") {
      var ok = global.confirm(
        "Replace all purchases on this device with the " +
          incoming.length +
          " record(s) from the file?"
      );
      if (!ok) return;
      state.store.purchases = incoming.slice();
    } else {
      var existingIds = {};
      var merged = state.store.purchases.slice();
      var i;
      for (i = 0; i < merged.length; i++) existingIds[merged[i].id] = true;
      for (i = 0; i < incoming.length; i++) {
        var p = Object.assign({}, incoming[i]);
        if (existingIds[p.id]) p.id = newId();
        existingIds[p.id] = true;
        merged.push(p);
      }
      state.store.purchases = merged;
    }
    saveStore(state.store);
    closeImportModal();
    render();
  }

  function clearAll() {
    if (!state.store.purchases.length) {
      global.alert("There are no purchases to clear.");
      return;
    }
    var ok = global.confirm(
      "Delete all purchases stored on this device? This cannot be undone. Export a JSON backup first if you might need them."
    );
    if (!ok) return;
    state.store = emptyStore();
    saveStore(state.store);
    render();
  }

  /* ---------- Events ---------- */

  function onListClick(ev) {
    var btn = ev.target.closest("button[data-action]");
    if (!btn) return;
    var card = ev.target.closest(".purchase-card");
    if (!card) return;
    var id = card.getAttribute("data-id");
    if (btn.getAttribute("data-action") === "edit") {
      var p = findPurchase(id);
      if (p) openSheet(p);
    } else if (btn.getAttribute("data-action") === "delete") {
      deletePurchase(id);
    }
  }

  function onKeydown(ev) {
    if (ev.key === "Escape") {
      if (!el.importModal.hidden) {
        closeImportModal();
        ev.preventDefault();
      } else if (!el.sheetRoot.hidden) {
        closeSheet();
        ev.preventDefault();
      }
    }
  }

  function init() {
    bindElements();
    fillSelects();
    state.store = loadStore();

    el.btnAdd.addEventListener("click", function () {
      openSheet(null);
    });
    el.btnCancel.addEventListener("click", closeSheet);
    el.sheetBackdrop.addEventListener("click", closeSheet);
    el.btnSave.addEventListener("click", saveForm);
    el.form.addEventListener("submit", saveForm);
    el.operator.addEventListener("change", toggleOtherOperator);
    el.date.addEventListener("change", updateCustomsPreview);
    el.date.addEventListener("input", updateCustomsPreview);
    el.amount.addEventListener("input", function () {
      if (state.taxAutoRate) {
        var tax = computeTax(el.amount.value, state.taxAutoRate);
        if (tax !== null) el.tax.value = String(tax);
      }
      updateMinWarn();
    });
    el.tax.addEventListener("input", function () {
      state.taxAutoRate = null;
      el.btnTax10.setAttribute("aria-pressed", "false");
      el.btnTax8.setAttribute("aria-pressed", "false");
      updateMinWarn();
    });
    el.btnTax10.addEventListener("click", function () {
      applyTaxHelper(10);
    });
    el.btnTax8.addEventListener("click", function () {
      applyTaxHelper(8);
    });
    el.purchaseList.addEventListener("click", onListClick);
    el.btnExport.addEventListener("click", exportJson);
    el.btnImport.addEventListener("click", openImportPicker);
    el.importFile.addEventListener("change", onImportFile);
    el.btnClear.addEventListener("click", clearAll);
    el.btnImportCancel.addEventListener("click", closeImportModal);
    el.btnImportMerge.addEventListener("click", function () {
      applyImport("merge");
    });
    el.btnImportReplace.addEventListener("click", function () {
      applyImport("replace");
    });
    document.addEventListener("keydown", onKeydown);

    if (el.tabPurchases) {
      el.tabPurchases.addEventListener("click", function () { setTab("purchases"); });
    }
    if (el.tabOperators) {
      el.tabOperators.addEventListener("click", function () { setTab("operators"); });
    }
    if (el.opSearch) {
      el.opSearch.addEventListener("input", function () {
        state.opQuery = el.opSearch.value;
        renderOperators();
      });
    }
    document.querySelectorAll(".op-filter").forEach(function (btn) {
      btn.addEventListener("click", function () {
        state.opFilter = btn.getAttribute("data-filter") || "all";
        document.querySelectorAll(".op-filter").forEach(function (b) {
          var on = b === btn;
          b.classList.toggle("is-on", on);
          b.setAttribute("aria-pressed", on ? "true" : "false");
        });
        renderOperators();
      });
    });
    global.addEventListener("hashchange", function () {
      var h = (location.hash || "").replace(/^#/, "");
      if (h === "operators" || h === "purchases") setTab(h, true);
    });

    render();
    var initialTab = (location.hash || "").replace(/^#/, "");
    setTab(initialTab === "operators" ? "operators" : "purchases", true);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})(typeof window !== "undefined" ? window : globalThis);
