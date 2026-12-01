/* Japan Tax-Free Tracker
 * Static page. Data stays in this browser's localStorage only.
 * No network requests from the app. Operator source links are opened by you.
 * Do not enter passport, card, or bank numbers.
 */
(function (global) {
  "use strict";

  var STORAGE_KEY = "japan-tax-free-purchases-v1";
  var SCHEMA_VERSION = 2;
  var CUSTOMS_DAYS = 90;
  var SOON_DAYS = 14;
  var MIN_PRETAX = 5000;

  var OPERATORS = [
    "J-TaxRefund",
    "Global Blue",
    "PIE VAT",
    "JPrefund",
    "GTF-Planet",
    "Tourego",
    "JapanRefund",
    "WAmazing",
    "InTaxFree",
    "SAMURAI TAX",
    "Ocean",
    "Don Quijote/PPIH",
    "Other"
  ];

  var STATUSES = [
    { value: "not_registered", label: "Not registered", labelZh: "未登記" },
    { value: "registered", label: "Registered", labelZh: "已登記" },
    { value: "customs_done", label: "Customs done", labelZh: "已過海關" },
    { value: "refund_received", label: "Refund received", labelZh: "已退稅" }
  ];

  var REFUND_METHODS = [
    { value: "card", label: "Card", labelZh: "信用卡" },
    { value: "cash", label: "Cash", labelZh: "現金" },
    { value: "other", label: "Other", labelZh: "其他" }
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
    var api = i18n();
    if (typeof api.formatDate === "function") return api.formatDate(iso);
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

  function formatYenRange(min, max) {
    if (min == null || max == null) return "—";
    if (min === max) return formatYen(min);
    return formatYen(min) + "–" + formatYen(max);
  }

  function statusLabel(value) {
    for (var i = 0; i < STATUSES.length; i++) {
      if (STATUSES[i].value === value) {
        return t("status." + value);
      }
    }
    return value;
  }

  function methodLabel(value) {
    for (var i = 0; i < REFUND_METHODS.length; i++) {
      if (REFUND_METHODS[i].value === value) {
        return t("method." + value);
      }
    }
    return value || t("method.card");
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
      return n === 1 ? t("days.overdueOne") : t("days.overdue", { n: String(n) });
    }
    if (days === 0) return t("days.today");
    if (days === 1) return t("days.one");
    return t("days.n", { n: String(days) });
  }

  function newId() {
    if (global.crypto && typeof global.crypto.randomUUID === "function") {
      return global.crypto.randomUUID();
    }
    return "tf-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 10);
  }

  function operatorsApi() {
    return global.TaxFreeOperators || {};
  }

  function i18n() {
    return global.TaxFreeI18n || {};
  }

  function t(key, vars) {
    var api = i18n();
    if (typeof api.t === "function") return api.t(key, vars);
    return key;
  }

  function isEn() {
    return i18n().getLang && i18n().getLang() === "en";
  }

  function locText(zh, en) {
    return isEn() ? (en || zh || "") : (zh || en || "");
  }

  function chipValue(chips, key) {
    var api = operatorsApi();
    if (!chips) return t("unconfirmed");
    if (typeof api.chipText === "function") return api.chipText(chips[key]);
    var v = chips[key];
    if (v && typeof v === "object") return locText(v.zh, v.en);
    return v || t("unconfirmed");
  }

  function networkName(id) {
    if (id === "cash-japan") return "Cash Japan";
    if (id === "glory") return "Glory";
    return id;
  }

  /* ---------- Storage ---------- */

  function emptyStore() {
    return {
      version: SCHEMA_VERSION,
      purchases: [],
      departureDate: "",
      airport: "",
      checks: {},
      groupBy: "date"
    };
  }

  function normalizeFeePercent(raw) {
    if (raw === "" || raw === null || raw === undefined) return "";
    var n = typeof raw === "number" ? raw : Number(String(raw).trim());
    if (!Number.isFinite(n) || n < 0 || n > 100) return "";
    return n;
  }

  function normalizeRefundMethod(raw) {
    var v = raw != null ? String(raw).trim() : "";
    if (v === "card" || v === "cash" || v === "other") return v;
    return "card";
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
    var trip = raw.trip != null ? String(raw.trip).trim() : "";
    var scannedUrl = raw.scannedUrl != null ? String(raw.scannedUrl).trim() : "";
    var refundMethod = normalizeRefundMethod(raw.refundMethod);
    var feePercent = normalizeFeePercent(raw.feePercent);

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
    if (scannedUrl.length > 500) scannedUrl = scannedUrl.slice(0, 500);
    if (trip.length > 80) trip = trip.slice(0, 80);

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
      notes: notes,
      trip: trip,
      scannedUrl: scannedUrl,
      refundMethod: refundMethod,
      feePercent: feePercent
    };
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
      var groupBy = data.groupBy === "operator" || data.groupBy === "trip" ? data.groupBy : "date";
      var checks = data.checks && typeof data.checks === "object" ? data.checks : {};
      var departureDate = data.departureDate && parseLocalDate(String(data.departureDate)) ? String(data.departureDate) : "";
      var airport = data.airport != null ? String(data.airport) : "";
      return {
        version: SCHEMA_VERSION,
        purchases: cleaned,
        departureDate: departureDate,
        airport: airport,
        checks: checks,
        groupBy: groupBy
      };
    } catch (err) {
      return emptyStore();
    }
  }

  function saveStore(store) {
    var payload = {
      version: SCHEMA_VERSION,
      purchases: store.purchases,
      departureDate: store.departureDate || "",
      airport: store.airport || "",
      checks: store.checks || {},
      groupBy: store.groupBy || "date"
    };
    global.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
  }

  /* ---------- Totals, estimates, grouping ---------- */

  function estimateFor(p, method) {
    var api = operatorsApi();
    if (!api.estimateNetRefund) {
      return { known: false, netMin: null, netMax: null, labelZh: t("est.unknown"), labelEn: t("est.unknown") };
    }
    var airport = (state && state.store && state.store.airport) || "";
    return api.estimateNetRefund(p, { method: method || p.refundMethod || "card", airport: airport });
  }

  /** Short badge only: "¥900 估計" / "¥900 Estimate", or just 估計 / Estimate if the fee is unknown. */
  function formatEstimate(est) {
    if (!est || !est.known || est.netMin == null) return t("est.estimate");
    return formatYenRange(est.netMin, est.netMax) + " " + t("est.estimate");
  }

  function estimateNotes(est) {
    var parts = [];
    if (!est || !est.known || est.netMin == null) {
      parts.push(t("est.unknown"));
    } else if (est.partial || est.approx) {
      parts.push(t("est.partialNote"));
    }
    var notes = (est && est.notes) || [];
    var i, line;
    for (i = 0; i < notes.length; i++) {
      line = locText(notes[i].zh, notes[i].en);
      if (line && parts.indexOf(line) === -1) parts.push(line);
    }
    return parts;
  }

  function estimateDetailsHtml(est) {
    var parts = estimateNotes(est);
    if (!parts.length) return "";
    return (
      '<details class="est-details"><summary>' + escapeHtml(t("est.details")) + "</summary>" +
      parts.map(function (line) { return "<p>" + escapeHtml(line) + "</p>"; }).join("") +
      "</details>"
    );
  }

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
      return 0;
    });
    return items;
  }

  function groupPurchases(list, groupBy) {
    var groups = [];
    var map = {};
    var i, p, key, title, g;
    for (i = 0; i < list.length; i++) {
      p = list[i];
      if (groupBy === "operator") {
        key = "op:" + operatorDisplay(p);
        title = operatorDisplay(p);
      } else if (groupBy === "trip") {
        key = "trip:" + (p.trip || "");
        title = p.trip || "";
      } else {
        key = "date:" + p.date;
        title = formatDisplayDate(p.date);
      }
      if (!map[key]) {
        g = { key: key, title: title, purchases: [], tax: 0, count: 0 };
        map[key] = g;
        groups.push(g);
      }
      map[key].purchases.push(p);
      map[key].tax += p.tax;
      map[key].count += 1;
    }
    return groups;
  }

  function exportPayload(purchasesOrStore, now) {
    var purchases;
    var extras = { departureDate: "", airport: "", checks: {}, groupBy: "date" };
    if (purchasesOrStore && !Array.isArray(purchasesOrStore) && Array.isArray(purchasesOrStore.purchases)) {
      purchases = purchasesOrStore.purchases;
      extras.departureDate = purchasesOrStore.departureDate || "";
      extras.airport = purchasesOrStore.airport || "";
      extras.checks = purchasesOrStore.checks || {};
      extras.groupBy = purchasesOrStore.groupBy || "date";
    } else {
      purchases = purchasesOrStore || [];
    }
    return {
      version: SCHEMA_VERSION,
      exportedAt: (now || new Date()).toISOString(),
      purchases: purchases,
      departureDate: extras.departureDate,
      airport: extras.airport,
      checks: extras.checks,
      groupBy: extras.groupBy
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
    var extras = {};
    if (data && typeof data === "object" && !Array.isArray(data)) {
      extras.departureDate = data.departureDate && parseLocalDate(String(data.departureDate)) ? String(data.departureDate) : "";
      extras.airport = data.airport != null ? String(data.airport) : "";
      extras.checks = data.checks && typeof data.checks === "object" ? data.checks : {};
      extras.groupBy = data.groupBy === "operator" || data.groupBy === "trip" || data.groupBy === "date" ? data.groupBy : "";
    }
    return { ok: true, purchases: purchases, skipped: skipped, extras: extras };
  }

  var API = {
    OPERATORS: OPERATORS,
    STATUSES: STATUSES,
    STORAGE_KEY: STORAGE_KEY,
    SCHEMA_VERSION: SCHEMA_VERSION,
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
    parseImport: parseImport,
    groupPurchases: groupPurchases,
    t: t,
    formatEstimate: formatEstimate,
    estimateNotes: estimateNotes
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
    allowDeadlineAutofill: false,
    tab: "purchases",
    scan: { stream: null, timer: 0, running: false }
  };

  var el = {};

  function $(id) {
    return document.getElementById(id);
  }

  function escapeHtml(s) {
    return String(s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function bindElements() {
    el.viewPurchases = $("view-purchases");
    el.viewChecklist = $("view-checklist");
    el.viewOperators = $("view-operators");
    el.tabPurchases = $("tab-purchases");
    el.tabChecklist = $("tab-checklist");
    el.tabOperators = $("tab-operators");
    el.deadlineSection = $("deadlines-section");
    el.deadlineList = $("deadline-list");
    el.totalsGrid = $("totals-grid");
    el.compareCard = $("compare-card");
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
    el.btnCancel = $("btn-cancel");
    el.btnSave = $("btn-save");
    el.form = $("purchase-form");
    el.shop = $("field-shop");
    el.date = $("field-date");
    el.trip = $("field-trip");
    el.amount = $("field-amount");
    el.tax = $("field-tax");
    el.btnTax10 = $("btn-tax-10");
    el.btnTax8 = $("btn-tax-8");
    el.minWarn = $("min-warn");
    el.operator = $("field-operator");
    el.otherOperatorField = $("other-operator-field");
    el.operatorOther = $("field-operator-other");
    el.operatorInfo = $("operator-info");
    el.registeredNo = $("registered-no");
    el.registeredYes = $("registered-yes");
    el.operatorDeadline = $("field-operator-deadline");
    el.deadlineHelp = $("deadline-help");
    el.customsPreview = $("customs-preview");
    el.refundMethod = $("field-refund-method");
    el.feePercent = $("field-fee-percent");
    el.estimateBox = $("estimate-box");
    el.status = $("field-status");
    el.scannedUrl = $("field-scanned-url");
    el.notes = $("field-notes");
    el.formError = $("form-error");
    el.btnScan = $("btn-scan");
    el.scanFile = $("scan-file");
    el.scanStatus = $("scan-status");
    el.scanRoot = $("scan-root");
    el.scanBackdrop = $("scan-backdrop");
    el.btnScanClose = $("btn-scan-close");
    el.btnScanCamera = $("btn-scan-camera");
    el.btnScanPhoto = $("btn-scan-photo");
    el.scanVideo = $("scan-video");
    el.scanCanvas = $("scan-canvas");
    el.scanLiveStatus = $("scan-live-status");
    el.importModal = $("import-modal");
    el.importSummary = $("import-summary");
    el.btnImportCancel = $("btn-import-cancel");
    el.btnImportMerge = $("btn-import-merge");
    el.btnImportReplace = $("btn-import-replace");
    el.fieldDeparture = $("field-departure");
    el.fieldAirport = $("field-airport");
    el.airportNote = $("airport-note");
    el.checklistList = $("checklist-list");
    el.groupBy = $("group-by");
    el.viewSettings = $("view-settings");
    el.btnSettings = $("btn-settings");
    el.btnSettingsDone = $("btn-settings-done");
    el.langSelect = $("lang-select");
  }

  function fillSelects() {
    var i, opt;
    el.operator.innerHTML = '<option value="">' + t("form.select") + "</option>";
    for (i = 0; i < OPERATORS.length; i++) {
      opt = document.createElement("option");
      opt.value = OPERATORS[i];
      opt.textContent = OPERATORS[i];
      el.operator.appendChild(opt);
    }
    el.status.innerHTML = "";
    for (i = 0; i < STATUSES.length; i++) {
      opt = document.createElement("option");
      opt.value = STATUSES[i].value;
      opt.textContent = t("status." + STATUSES[i].value);
      el.status.appendChild(opt);
    }
    if (el.refundMethod) {
      var methods = el.refundMethod.querySelectorAll("option");
      for (i = 0; i < methods.length; i++) {
        methods[i].textContent = t("method." + methods[i].value);
      }
    }
    var api = operatorsApi();
    var airports = api.AIRPORTS || [];
    if (el.fieldAirport) {
      var keepAirport = el.fieldAirport.value;
      el.fieldAirport.innerHTML = '<option value="">' + t("checklist.select") + "</option>";
      for (i = 0; i < airports.length; i++) {
        opt = document.createElement("option");
        opt.value = airports[i].id;
        opt.textContent = isEn() ? airports[i].name : (airports[i].nameZh || airports[i].name);
        el.fieldAirport.appendChild(opt);
      }
      if (keepAirport) el.fieldAirport.value = keepAirport;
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

  function setTab(name, fromHash) {
    if (name !== "operators" && name !== "checklist" && name !== "settings") name = "purchases";
    if (name === "settings" && state.tab && state.tab !== "settings") state.prevTab = state.tab;
    state.tab = name;
    if (el.viewPurchases) el.viewPurchases.hidden = name !== "purchases";
    if (el.viewChecklist) el.viewChecklist.hidden = name !== "checklist";
    if (el.viewOperators) el.viewOperators.hidden = name !== "operators";
    if (el.viewSettings) el.viewSettings.hidden = name !== "settings";
    if (el.tabPurchases) el.tabPurchases.setAttribute("aria-selected", name === "purchases" ? "true" : "false");
    if (el.tabChecklist) el.tabChecklist.setAttribute("aria-selected", name === "checklist" ? "true" : "false");
    if (el.tabOperators) el.tabOperators.setAttribute("aria-selected", name === "operators" ? "true" : "false");
    if (el.btnSettings) el.btnSettings.setAttribute("aria-pressed", name === "settings" ? "true" : "false");
    if (name === "operators") {
      var api = operatorsApi();
      if (typeof api.mountList === "function") api.mountList();
    }
    if (name === "checklist") renderChecklist();
    if (!fromHash) {
      var hash = name === "purchases" ? "" : "#" + name;
      if ((location.hash || "") !== hash) {
        if (hash) location.hash = hash;
        else if (location.hash) history.replaceState(null, "", location.pathname + location.search);
      }
    }
  }

  API.setTab = setTab;
  API.applyLanguage = applyLanguage;

  function render() {
    var list = purchasesSorted();
    var totals = computeTotals(list);
    renderDeadlines(upcomingDeadlines(list));
    renderTotals(totals, list);
    renderPurchases(list);
    if (el.fieldDeparture) el.fieldDeparture.value = state.store.departureDate || "";
    if (el.fieldAirport) el.fieldAirport.value = state.store.airport || "";
    if (el.groupBy) {
      var radios = el.groupBy.querySelectorAll("input[name='group-by']");
      for (var i = 0; i < radios.length; i++) {
        radios[i].checked = radios[i].value === (state.store.groupBy || "date");
      }
    }
    if (state.tab === "checklist") renderChecklist();
    if (state.tab === "operators") {
      var api = operatorsApi();
      if (typeof api.mountList === "function") api.mountList();
    }
  }

  function renderDeadlines(items) {
    if (!el.deadlineSection || !el.deadlineList) return;
    if (!items.length) {
      el.deadlineSection.hidden = true;
      el.deadlineList.innerHTML = "";
      return;
    }
    el.deadlineSection.hidden = false;
    el.deadlineList.innerHTML = items.map(function (item) {
      return (
        '<li class="is-' + escapeHtml(item.tone || "ok") + '">' +
        "<div><strong>" + escapeHtml(item.shop) + "</strong>" +
        '<div class="purchase-meta">' + escapeHtml(t("deadline." + (item.kind || "customs"))) + " · " +
        escapeHtml(formatDisplayDate(item.date)) + "</div></div>" +
        '<span class="tone tone-' + escapeHtml(item.tone || "ok") + '">' +
        escapeHtml(formatDaysLeft(item.days)) + "</span></li>"
      );
    }).join("");
  }

  function renderTotals(totals, list) {
    if (!el.totalsGrid) return;
    el.totalsGrid.innerHTML =
      statCard(t("stat.spent"), formatYen(totals.totalSpent)) +
      statCard(t("stat.tax"), formatYen(totals.totalTax)) +
      statCard(t("stat.pending"), formatYen(totals.taxPending)) +
      statCard(t("stat.received"), formatYen(totals.taxRefunded));

    var api = operatorsApi();
    var airport = state.store.airport || "";
    var cardSum = api.sumEstimates ? api.sumEstimates(list, "card", airport) : null;
    var cashSum = api.sumEstimates ? api.sumEstimates(list, "cash", airport) : null;
    if (el.compareCard) {
      if (!list.length || !cardSum) {
        el.compareCard.hidden = true;
        el.compareCard.innerHTML = "";
      } else {
        el.compareCard.hidden = false;
        el.compareCard.innerHTML =
          "<h3>" + escapeHtml(t("compare.title")) + "</h3>" +
          '<div class="compare-row"><span>' + escapeHtml(t("compare.card")) + '</span><strong class="est-badge">' +
          escapeHtml(summarizeSum(cardSum)) + "</strong></div>" +
          '<div class="compare-row"><span>' + escapeHtml(t("compare.cash")) + '</span><strong class="est-badge">' +
          escapeHtml(summarizeSum(cashSum)) + "</strong></div>" +
          ((summarizeSumNotes(cardSum) || summarizeSumNotes(cashSum))
            ? '<details class="est-details"><summary>' + escapeHtml(t("est.details")) + "</summary>" +
              (summarizeSumNotes(cardSum) ? "<p>" + escapeHtml(t("compare.card")) + " · " + escapeHtml(summarizeSumNotes(cardSum)) + "</p>" : "") +
              (summarizeSumNotes(cashSum) ? "<p>" + escapeHtml(t("compare.cash")) + " · " + escapeHtml(summarizeSumNotes(cashSum)) + "</p>" : "") +
              "</details>"
            : "") +
          '<p class="compare-note">' + escapeHtml(t("compare.note")) + "</p>";
      }
    }

    if (el.statusCounts) {
      el.statusCounts.innerHTML = STATUSES.map(function (s) {
        var n = totals.byStatus[s.value] || 0;
        return '<span class="status-pill">' + escapeHtml(t("status." + s.value)) + " " + n + "</span>";
      }).join("");
    }
    if (el.operatorTotals) {
      var keys = Object.keys(totals.byOperator);
      el.operatorTotals.innerHTML = keys.map(function (k) {
        var row = totals.byOperator[k];
        return '<span class="op-total-pill">' + escapeHtml(k) + " · " + row.count + " · " + formatYen(row.tax) + "</span>";
      }).join("");
    }
  }

  function summarizeSum(sum) {
    if (!sum) return "—";
    if (!sum.knownCount) return t("est.estimate");
    return formatYenRange(sum.netMin, sum.netMax) + " " + t("est.estimate");
  }

  function summarizeSumNotes(sum) {
    var parts = [];
    if (!sum) return "";
    if (!sum.knownCount || sum.unknownCount) parts.push(t("est.unknown"));
    else if (sum.partial || sum.approx) parts.push(t("est.partialNote"));
    if (sum.unknownCount) parts.push(t("est.unknownCount", { n: String(sum.unknownCount) }));
    return parts.join(" ");
  }

  function renderPurchases(list) {
    if (!el.purchaseList || !el.emptyState) return;
    el.emptyState.hidden = list.length > 0;
    if (!list.length) {
      el.purchaseList.innerHTML = "";
      return;
    }
    var groups = groupPurchases(list, state.store.groupBy || "date");
    el.purchaseList.innerHTML = groups.map(function (g) {
      var nets = g.purchases.map(function (p) { return estimateFor(p); });
      var known = nets.filter(function (e) { return e.known && e.netMin != null; });
      var netLabel = t("est.estimate");
      var groupNotes = [];
      if (known.length) {
        var min = 0, max = 0, i;
        for (i = 0; i < known.length; i++) {
          min += known[i].netMin;
          max += known[i].netMax;
        }
        netLabel = formatYenRange(min, max) + " " + t("est.estimate");
        if (known.length !== nets.length) groupNotes.push(t("est.unknown"));
        if (known.some(function (e) { return e.partial || e.approx; })) groupNotes.push(t("est.partialNote"));
      } else {
        groupNotes.push(t("est.unknown"));
      }
      var title = g.title || t("group.noTrip");
      return (
        '<section class="purchase-group">' +
        '<header class="group-head">' +
        '<div class="group-head-main"><h3>' + escapeHtml(title) + "</h3>" +
        '<p class="group-meta">' + escapeHtml(t("group.meta", { count: String(g.count), tax: formatYen(g.tax) })) +
        " · " + escapeHtml(t("group.net", { net: netLabel })) + "</p></div>" +
        (groupNotes.length
          ? '<details class="est-details group-info"><summary>' + escapeHtml(t("est.details")) + "</summary><p>" +
            escapeHtml(groupNotes.join(" · ")) + "</p></details>"
          : "") +
        "</header>" +
        '<div class="group-cards">' + g.purchases.map(purchaseCardHtml).join("") +
        "</div></section>"
      );
    }).join("");
  }

  function purchaseCardHtml(p) {
    var est = estimateFor(p);
    var net = formatEstimate(est);
    var meta = operatorsApi().metaByPurchaseName ? operatorsApi().metaByPurchaseName(p.operator) : null;
    var cashLine = "";
    if (meta) {
      if (meta.cashSupported === "no") cashLine = t("purchase.noAirportCash");
      else if (meta.cashNetworks && meta.cashNetworks.length) {
        cashLine = t("purchase.cashNetworks", { networks: meta.cashNetworks.map(networkName).join(" / ") });
      } else if (meta.cashSupported === "unconfirmed") {
        cashLine = t("purchase.cashUnconfirmed");
      }
    }
    return (
      '<article class="purchase-card" data-id="' + escapeHtml(p.id) + '">' +
      '<div class="purchase-card-top">' +
      "<div><h3>" + escapeHtml(p.shop) + "</h3>" +
      '<p class="purchase-meta">' + escapeHtml(formatDisplayDate(p.date)) +
      (p.trip ? " · " + escapeHtml(p.trip) : "") + "</p></div>" +
      '<div class="purchase-amount">' + escapeHtml(formatYen(p.amount)) + "</div></div>" +
      '<p class="purchase-line">' + escapeHtml(operatorDisplay(p)) + " · " +
      escapeHtml(statusLabel(p.status)) + " · " + escapeHtml(methodLabel(p.refundMethod)) + "</p>" +
      (cashLine ? '<p class="purchase-line purchase-line-quiet">' + escapeHtml(cashLine) + "</p>" : "") +
      '<p class="purchase-line">' + escapeHtml(t("purchase.tax", { tax: formatYen(p.tax) })) +
      " · " + escapeHtml(t("purchase.customs", { date: formatDisplayDate(customsDeadline(p.date)) })) +
      (p.operatorDeadline ? " · " + escapeHtml(t("purchase.register", { date: formatDisplayDate(p.operatorDeadline) })) : "") + "</p>" +
      '<div class="estimate-line"><span class="est-badge">' + escapeHtml(net) + "</span>" +
      estimateDetailsHtml(est) + "</div>" +
      (p.scannedUrl ? '<p class="purchase-line purchase-line-quiet purchase-qr">' + escapeHtml(p.scannedUrl) + "</p>" : "") +
      (p.notes ? '<p class="purchase-line">' + escapeHtml(p.notes) + "</p>" : "") +
      '<div class="purchase-actions">' +
      '<button type="button" class="btn-text" data-action="edit">' + escapeHtml(t("purchase.edit")) + "</button>" +
      '<button type="button" class="btn-text" data-action="delete">' + escapeHtml(t("purchase.delete")) + "</button>" +
      "</div></article>"
    );
  }

  function selectedOperatorName() {
    var name = el.operator.value;
    if (name === "Other") return el.operatorOther.value.trim();
    return name;
  }

  function toggleOtherOperator() {
    var isOther = el.operator.value === "Other";
    el.otherOperatorField.hidden = !isOther;
    updateOperatorInfo();
  }

  function updateOperatorInfo() {
    var api = operatorsApi();
    var name = el.operator.value === "Other" ? "" : el.operator.value;
    var meta = name && api.metaByPurchaseName ? api.metaByPurchaseName(name) : null;
    if (!el.operatorInfo) return;
    if (!meta) {
      el.operatorInfo.hidden = true;
      el.operatorInfo.innerHTML = "";
      return;
    }
    var cash = t("info.cashUnconfirmed");
    if (meta.cashSupported === "no") cash = t("info.cashNo");
    else if (meta.cashNetworks && meta.cashNetworks.length) {
      cash = t("info.cashYes", { networks: meta.cashNetworks.map(networkName).join(", ") });
    }
    var fee = "";
    if (meta.chips && meta.chips.cardFee) fee += t("info.cardFee", { fee: chipValue(meta.chips, "cardFee") });
    if (meta.chips && meta.chips.cashFee) fee += (fee ? " · " : "") + t("info.cashFee", { fee: chipValue(meta.chips, "cashFee") });
    var link = meta.registerUrl
      ? "<p>" + escapeHtml(t("info.link")) + ' <a href="' + escapeHtml(meta.registerUrl) + '" target="_blank" rel="noopener noreferrer">' +
        escapeHtml(meta.registerUrl) + "</a></p>"
      : "";
    el.operatorInfo.hidden = false;
    el.operatorInfo.innerHTML = link + "<p>" + escapeHtml(cash) + "</p>" + (fee ? "<p>" + escapeHtml(fee) + "</p>" : "");
  }

  function updateCustomsPreview() {
    var due = customsDeadline(el.date.value);
    if (!due) {
      el.customsPreview.textContent = t("form.customsNeedDate");
      return;
    }
    el.customsPreview.textContent = formatDisplayDate(due);
  }

  function maybeAutofillDeadline() {
    if (!state.allowDeadlineAutofill) return;
    var api = operatorsApi();
    if (!api.registrationDeadline) return;
    var name = el.operator.value === "Other" ? "" : el.operator.value;
    var due = api.registrationDeadline(el.date.value, name);
    el.operatorDeadline.value = due || "";
    if (el.deadlineHelp) {
      el.deadlineHelp.textContent = due ? t("form.deadlineHelpFilled") : t("form.deadlineHelp");
    }
  }

  function updateMinWarn() {
    var amount = toYenInt(el.amount.value);
    var tax = toYenInt(el.tax.value);
    var pretax = amount !== null && tax !== null ? amount - tax : null;
    if (el.minWarn) el.minWarn.hidden = !(pretax !== null && pretax < MIN_PRETAX);
  }

  function updateEstimateBox() {
    if (!el.estimateBox) return;
    var draft = {
      shop: el.shop.value,
      date: el.date.value,
      amount: toYenInt(el.amount.value) || 0,
      tax: toYenInt(el.tax.value) || 0,
      operator: el.operator.value || "Other",
      operatorOther: el.operatorOther.value,
      refundMethod: el.refundMethod.value || "card",
      feePercent: normalizeFeePercent(el.feePercent.value)
    };
    if (!draft.tax) {
      el.estimateBox.innerHTML = "<p>" + escapeHtml(t("form.estimateNeedTax")) + "</p>";
      return;
    }
    var est = estimateFor(draft);
    var net = formatEstimate(est);
    var extra = estimateNotes(est).map(function (line) {
      return "<p>" + escapeHtml(line) + "</p>";
    }).join("");
    el.estimateBox.innerHTML =
      '<p><strong class="est-badge">' + escapeHtml(net) + "</strong></p>" +
      (extra ? '<details class="est-details" open><summary>' + escapeHtml(t("est.details")) + "</summary>" + extra + "</details>" : "");
  }

  function applyTaxHelper(rate) {
    var tax = computeTax(el.amount.value, rate);
    if (tax === null) return;
    el.tax.value = String(tax);
    state.taxAutoRate = rate;
    el.btnTax10.setAttribute("aria-pressed", rate === 10 ? "true" : "false");
    el.btnTax8.setAttribute("aria-pressed", rate === 8 ? "true" : "false");
    updateMinWarn();
    updateEstimateBox();
  }

  function showFormError(msg) {
    el.formError.hidden = !msg;
    el.formError.textContent = msg || "";
  }

  function showScanStatus(msg, tone) {
    if (!el.scanStatus) return;
    el.scanStatus.hidden = !msg;
    el.scanStatus.textContent = msg || "";
    el.scanStatus.classList.toggle("is-ok", tone === "ok");
    el.scanStatus.classList.toggle("is-warn", tone === "warn");
  }

  function openSheet(purchase) {
    state.editingId = purchase ? purchase.id : null;
    state.taxAutoRate = null;
    state.allowDeadlineAutofill = !purchase;
    el.sheetTitle.textContent = purchase ? t("form.edit") : t("form.add");
    el.form.reset();
    showFormError("");
    showScanStatus("");
    el.shop.value = purchase ? purchase.shop : "";
    el.date.value = purchase ? purchase.date : todayIso();
    el.trip.value = purchase ? (purchase.trip || "") : "";
    el.amount.value = purchase ? String(purchase.amount) : "";
    el.tax.value = purchase ? String(purchase.tax) : "";
    el.operator.value = purchase ? purchase.operator : "";
    el.operatorOther.value = purchase ? (purchase.operatorOther || "") : "";
    el.registeredYes.checked = !!(purchase && purchase.registered);
    el.registeredNo.checked = !(purchase && purchase.registered);
    el.operatorDeadline.value = purchase ? (purchase.operatorDeadline || "") : "";
    el.refundMethod.value = purchase ? (purchase.refundMethod || "card") : "card";
    el.feePercent.value = purchase && purchase.feePercent !== "" && purchase.feePercent != null ? String(purchase.feePercent) : "";
    el.status.value = purchase ? purchase.status : "not_registered";
    el.scannedUrl.value = purchase ? (purchase.scannedUrl || "") : "";
    el.notes.value = purchase ? (purchase.notes || "") : "";
    toggleOtherOperator();
    updateCustomsPreview();
    updateMinWarn();
    updateEstimateBox();
    if (!purchase) maybeAutofillDeadline();
    el.sheetRoot.hidden = false;
    el.shop.focus();
  }

  function closeSheet() {
    el.sheetRoot.hidden = true;
    state.editingId = null;
    closeScan();
  }

  function readForm() {
    return normalizePurchase({
      id: state.editingId || newId(),
      shop: el.shop.value,
      date: el.date.value,
      amount: el.amount.value,
      tax: el.tax.value,
      operator: el.operator.value,
      operatorOther: el.operatorOther.value,
      registered: el.registeredYes.checked,
      operatorDeadline: el.operatorDeadline.value,
      status: el.status.value,
      notes: el.notes.value,
      trip: el.trip.value,
      scannedUrl: el.scannedUrl.value,
      refundMethod: el.refundMethod.value,
      feePercent: el.feePercent.value
    }, true);
  }

  function saveForm(ev) {
    if (ev) ev.preventDefault();
    var p = readForm();
    if (!p) {
      showFormError(t("form.errorRequired"));
      return;
    }
    if (p.operator === "Other" && !p.operatorOther) {
      showFormError(t("form.errorOther"));
      return;
    }
    var list = state.store.purchases.slice();
    var idx = -1;
    for (var i = 0; i < list.length; i++) {
      if (list[i].id === p.id) idx = i;
    }
    if (idx >= 0) list[idx] = p;
    else list.push(p);
    state.store.purchases = list;
    saveStore(state.store);
    closeSheet();
    render();
  }

  function deletePurchase(id) {
    var p = findPurchase(id);
    if (!p) return;
    var ok = global.confirm(t("import.deleteConfirm", { shop: p.shop }));
    if (!ok) return;
    state.store.purchases = state.store.purchases.filter(function (row) { return row.id !== id; });
    saveStore(state.store);
    render();
  }

  function exportJson() {
    var payload = exportPayload(state.store);
    var blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    var a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "japan-tax-free-backup.json";
    document.body.appendChild(a);
    a.click();
    setTimeout(function () {
      URL.revokeObjectURL(a.href);
      a.remove();
    }, 500);
  }

  function openImportPicker() {
    el.importFile.click();
  }

  function onImportFile(ev) {
    var file = ev.target.files && ev.target.files[0];
    if (!file) return;
    var reader = new FileReader();
    reader.onload = function () {
      var result = parseImport(String(reader.result || ""));
      if (!result.ok) {
        global.alert(result.error || t("import.bad"));
        el.importFile.value = "";
        return;
      }
      state.pendingImport = result;
      el.importSummary.textContent = t("import.summary", {
        count: String(result.purchases.length),
        skipped: result.skipped ? t("import.skipped", { n: String(result.skipped) }) : ""
      });
      el.importModal.hidden = false;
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
      var ok = global.confirm(t("import.replaceConfirm", { count: String(incoming.length) }));
      if (!ok) return;
      state.store.purchases = incoming.slice();
      var extras = state.pendingImport.extras || {};
      if (extras.departureDate) state.store.departureDate = extras.departureDate;
      if (extras.airport) state.store.airport = extras.airport;
      if (extras.checks) state.store.checks = extras.checks;
      if (extras.groupBy) state.store.groupBy = extras.groupBy;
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
      global.alert(t("import.clearEmpty"));
      return;
    }
    var ok = global.confirm(t("import.clearConfirm"));
    if (!ok) return;
    state.store = emptyStore();
    saveStore(state.store);
    render();
  }

  function onListClick(ev) {
    var btn = ev.target.closest("button[data-action]");
    if (!btn) return;
    var card = ev.target.closest(".purchase-card");
    if (!card) return;
    var id = card.getAttribute("data-id");
    if (btn.getAttribute("data-action") === "edit") openSheet(findPurchase(id));
    if (btn.getAttribute("data-action") === "delete") deletePurchase(id);
  }

  function onKeydown(ev) {
    if (ev.key === "Escape") {
      if (el.scanRoot && !el.scanRoot.hidden) {
        closeScan();
        ev.preventDefault();
      } else if (el.sheetRoot && !el.sheetRoot.hidden) {
        closeSheet();
        ev.preventDefault();
      } else if (el.importModal && !el.importModal.hidden) {
        closeImportModal();
        ev.preventDefault();
      }
    }
  }

  /* ---------- Checklist ---------- */

  function renderChecklist() {
    if (!el.checklistList) return;
    var api = operatorsApi();
    var airportId = state.store.airport || "";
    var airport = api.airportById ? api.airportById(airportId) : null;
    if (el.airportNote) {
      if (airport && (airport.noteZh || airport.noteEn)) {
        el.airportNote.hidden = false;
        el.airportNote.textContent = locText(airport.noteZh, airport.noteEn);
      } else {
        el.airportNote.hidden = true;
        el.airportNote.textContent = "";
      }
    }

    var items = [];
    items.push({
      id: "customs-kiosk",
      title: t("checklist.kioskTitle"),
      body: t("checklist.kioskBody")
    });

    var list = purchasesSorted();
    var i, p, meta, nets, supported, atAirport, msg;
    for (i = 0; i < list.length; i++) {
      p = list[i];
      if (!p.registered && p.status === "not_registered") {
        items.push({
          id: "unreg:" + p.id,
          title: t("checklist.unreg", { shop: p.shop }),
          body: operatorDisplay(p) + " · " + formatDisplayDate(p.date) +
            " · " + (p.operatorDeadline ? t("checklist.deadline", { date: formatDisplayDate(p.operatorDeadline) }) : t("checklist.noDeadline"))
        });
      }
    }
    for (i = 0; i < list.length; i++) {
      p = list[i];
      if (p.refundMethod !== "cash") continue;
      meta = api.metaByPurchaseName ? api.metaByPurchaseName(p.operator) : null;
      nets = airport && api.networksForAirport ? api.networksForAirport(airportId) : (airportId ? [] : null);
      msg = "";
      if (!airportId) {
        msg = t("checklist.noAirport");
      } else if (!nets || !nets.length) {
        msg = t("checklist.airportNone", { airport: airport ? locText(airport.nameZh, airport.name) : t("checklist.thisAirport") });
      } else {
        msg = t("checklist.airportHas", { networks: nets.map(networkName).join(" / ") });
        if (!meta) {
          msg += " " + t("checklist.opUnknown");
        } else if (meta.cashSupported === "no") {
          msg += " " + t("checklist.opNo");
        } else if (!meta.cashNetworks || !meta.cashNetworks.length || meta.cashSupported === "unconfirmed") {
          msg += " " + t("checklist.opUnconfirmed");
        } else {
          atAirport = meta.cashNetworks.filter(function (n) { return nets.indexOf(n) !== -1; });
          if (atAirport.length) {
            supported = atAirport.map(networkName).join(" / ");
            msg += " " + t("checklist.opYes", { networks: supported });
          } else {
            msg += " " + t("checklist.opMismatch", { networks: meta.cashNetworks.map(networkName).join(" / ") });
          }
        }
      }
      items.push({
        id: "cash:" + p.id,
        title: t("checklist.cashTitle", { shop: p.shop }),
        body: msg
      });
    }

    var checks = state.store.checks || {};
    el.checklistList.innerHTML = items.map(function (item) {
      var on = !!checks[item.id];
      return (
        '<li class="checklist-item' + (on ? " is-done" : "") + '">' +
        '<label><input type="checkbox" data-check-id="' + escapeHtml(item.id) + '"' +
        (on ? " checked" : "") + ">" +
        "<div><div class=\"check-title\">" + escapeHtml(item.title) + "</div>" +
        '<div class="check-body">' + escapeHtml(item.body) + "</div></div></label></li>"
      );
    }).join("");
  }

  function saveChecklistMeta() {
    if (el.fieldDeparture) state.store.departureDate = el.fieldDeparture.value || "";
    if (el.fieldAirport) state.store.airport = el.fieldAirport.value || "";
    saveStore(state.store);
    renderChecklist();
    render();
  }

  /* ---------- QR scan (on-device only) ---------- */

  function stopCamera() {
    if (state.scan.timer) {
      clearInterval(state.scan.timer);
      state.scan.timer = 0;
    }
    state.scan.running = false;
    if (state.scan.stream) {
      state.scan.stream.getTracks().forEach(function (t) { t.stop(); });
      state.scan.stream = null;
    }
    if (el.scanVideo) el.scanVideo.srcObject = null;
  }

  function closeScan() {
    stopCamera();
    if (el.scanRoot) el.scanRoot.hidden = true;
  }

  function openScan() {
    if (!el.scanRoot) return;
    el.scanRoot.hidden = false;
    if (el.scanLiveStatus) el.scanLiveStatus.textContent = t("scan.ready");
  }

  function applyDecodedText(text) {
    var raw = String(text || "").trim();
    if (!raw) return false;
    if (el.scannedUrl) el.scannedUrl.value = raw.slice(0, 500);
    var api = operatorsApi();
    var match = api.matchOperatorFromUrl ? api.matchOperatorFromUrl(raw) : { match: false };
    if (match && match.match && match.purchaseName && OPERATORS.indexOf(match.purchaseName) !== -1) {
      el.operator.value = match.purchaseName;
      toggleOtherOperator();
      state.allowDeadlineAutofill = true;
      maybeAutofillDeadline();
      updateEstimateBox();
      showScanStatus(t("scan.matched", { name: match.purchaseName }), "ok");
    } else if (match && match.match && match.kind === "network") {
      showScanStatus(t("scan.network"), "warn");
    } else {
      showScanStatus(t("scan.unrecognised"), "warn");
    }
    closeScan();
    return true;
  }

  function decodeImageData(imageData) {
    if (!imageData || !global.jsQR) return null;
    try {
      var result = global.jsQR(imageData.data, imageData.width, imageData.height, { inversionAttempts: "attemptBoth" });
      return result && result.data ? result.data : null;
    } catch (err) {
      return null;
    }
  }

  function detectFromCanvas(canvas) {
    var ctx = canvas.getContext("2d", { willReadFrequently: true });
    var imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    return decodeImageData(imageData);
  }

  function tickDetect() {
    if (!state.scan.running || !el.scanVideo || !el.scanCanvas) return;
    var video = el.scanVideo;
    if (!video.videoWidth) return;
    var canvas = el.scanCanvas;
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    var ctx = canvas.getContext("2d", { willReadFrequently: true });
    ctx.drawImage(video, 0, 0);
    var text = null;
    if (global.BarcodeDetector && state.scan.detector) {
      state.scan.detector.detect(canvas).then(function (codes) {
        if (codes && codes[0] && codes[0].rawValue) applyDecodedText(codes[0].rawValue);
      }).catch(function () { /* fall through on next tick via jsQR */ });
    }
    text = detectFromCanvas(canvas);
    if (text) applyDecodedText(text);
  }

  function startCamera() {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      if (el.scanLiveStatus) el.scanLiveStatus.textContent = t("scan.noCamera");
      return;
    }
    stopCamera();
    if (el.scanLiveStatus) el.scanLiveStatus.textContent = t("scan.starting");
    navigator.mediaDevices.getUserMedia({
      audio: false,
      video: { facingMode: { ideal: "environment" }, width: { ideal: 1280 }, height: { ideal: 720 } }
    }).then(function (stream) {
      state.scan.stream = stream;
      el.scanVideo.srcObject = stream;
      return el.scanVideo.play();
    }).then(function () {
      state.scan.running = true;
      if (global.BarcodeDetector) {
        try {
          state.scan.detector = new global.BarcodeDetector({ formats: ["qr_code"] });
        } catch (err) {
          state.scan.detector = null;
        }
      }
      if (el.scanLiveStatus) {
        el.scanLiveStatus.textContent = state.scan.detector ? t("scan.aimDetector") : t("scan.aimJsQR");
      }
      state.scan.timer = setInterval(tickDetect, 250);
    }).catch(function () {
      if (el.scanLiveStatus) el.scanLiveStatus.textContent = t("scan.denied");
    });
  }

  function decodePhotoFile(file) {
    if (!file) return;
    var url = URL.createObjectURL(file);
    var img = new Image();
    img.onload = function () {
      var canvas = el.scanCanvas;
      var max = 1600;
      var w = img.naturalWidth || img.width;
      var h = img.naturalHeight || img.height;
      var scale = Math.min(1, max / Math.max(w, h));
      canvas.width = Math.max(1, Math.round(w * scale));
      canvas.height = Math.max(1, Math.round(h * scale));
      var ctx = canvas.getContext("2d", { willReadFrequently: true });
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      URL.revokeObjectURL(url);
      var finish = function (text) {
        if (text) applyDecodedText(text);
        else showScanStatus(t("scan.noQr"), "warn");
      };
      if (global.BarcodeDetector) {
        try {
          var detector = new global.BarcodeDetector({ formats: ["qr_code"] });
          detector.detect(canvas).then(function (codes) {
            if (codes && codes[0] && codes[0].rawValue) finish(codes[0].rawValue);
            else finish(detectFromCanvas(canvas));
          }).catch(function () { finish(detectFromCanvas(canvas)); });
          return;
        } catch (err) { /* jsQR below */ }
      }
      finish(detectFromCanvas(canvas));
    };
    img.onerror = function () {
      URL.revokeObjectURL(url);
      showScanStatus(t("scan.badImage"), "warn");
    };
    img.src = url;
  }

  /* ---------- Init ---------- */

  function applyLanguage(next) {
    if (i18n().setLang) i18n().setLang(next);
    else if (i18n().applyStatic) i18n().applyStatic(document);
    if (el.langSelect) {
      var radios = el.langSelect.querySelectorAll("input[name='ui-lang']");
      for (var i = 0; i < radios.length; i++) radios[i].checked = radios[i].value === (i18n().getLang ? i18n().getLang() : "zh");
    }
    fillSelects();
    if (state.store) {
      if (el.fieldDeparture) el.fieldDeparture.value = state.store.departureDate || "";
      if (el.fieldAirport) el.fieldAirport.value = state.store.airport || "";
    }
    render();
    if (el.sheetRoot && !el.sheetRoot.hidden) {
      updateOperatorInfo();
      updateCustomsPreview();
      maybeAutofillDeadline();
      updateEstimateBox();
      el.sheetTitle.textContent = state.editingId ? t("form.edit") : t("form.add");
    }
  }

  function init() {
    bindElements();
    if (i18n().applyStatic) i18n().applyStatic(document);
    if (el.langSelect) {
      var current = i18n().getLang ? i18n().getLang() : "zh";
      var radios = el.langSelect.querySelectorAll("input[name='ui-lang']");
      for (var i = 0; i < radios.length; i++) radios[i].checked = radios[i].value === current;
    }
    fillSelects();
    state.store = loadStore();

    el.btnAdd.addEventListener("click", function () { openSheet(null); });
    el.btnCancel.addEventListener("click", closeSheet);
    el.sheetBackdrop.addEventListener("click", closeSheet);
    el.btnSave.addEventListener("click", saveForm);
    el.form.addEventListener("submit", saveForm);
    el.operator.addEventListener("change", function () {
      state.allowDeadlineAutofill = true;
      toggleOtherOperator();
      maybeAutofillDeadline();
      updateEstimateBox();
    });
    el.operatorOther.addEventListener("input", updateEstimateBox);
    el.date.addEventListener("change", function () {
      state.allowDeadlineAutofill = true;
      updateCustomsPreview();
      maybeAutofillDeadline();
    });
    el.date.addEventListener("input", updateCustomsPreview);
    el.amount.addEventListener("input", function () {
      if (state.taxAutoRate) {
        var tax = computeTax(el.amount.value, state.taxAutoRate);
        if (tax !== null) el.tax.value = String(tax);
      }
      updateMinWarn();
      updateEstimateBox();
    });
    el.tax.addEventListener("input", function () {
      state.taxAutoRate = null;
      el.btnTax10.setAttribute("aria-pressed", "false");
      el.btnTax8.setAttribute("aria-pressed", "false");
      updateMinWarn();
      updateEstimateBox();
    });
    el.shop.addEventListener("input", updateEstimateBox);
    el.refundMethod.addEventListener("change", updateEstimateBox);
    el.feePercent.addEventListener("input", updateEstimateBox);
    el.btnTax10.addEventListener("click", function () { applyTaxHelper(10); });
    el.btnTax8.addEventListener("click", function () { applyTaxHelper(8); });
    el.purchaseList.addEventListener("click", onListClick);
    el.btnExport.addEventListener("click", exportJson);
    el.btnImport.addEventListener("click", openImportPicker);
    el.importFile.addEventListener("change", onImportFile);
    el.btnClear.addEventListener("click", clearAll);
    el.btnImportCancel.addEventListener("click", closeImportModal);
    el.btnImportMerge.addEventListener("click", function () { applyImport("merge"); });
    el.btnImportReplace.addEventListener("click", function () { applyImport("replace"); });
    document.addEventListener("keydown", onKeydown);

    if (el.btnScan) el.btnScan.addEventListener("click", openScan);
    if (el.btnScanClose) el.btnScanClose.addEventListener("click", closeScan);
    if (el.scanBackdrop) el.scanBackdrop.addEventListener("click", closeScan);
    if (el.btnScanCamera) el.btnScanCamera.addEventListener("click", startCamera);
    if (el.btnScanPhoto) el.btnScanPhoto.addEventListener("click", function () { el.scanFile.click(); });
    if (el.scanFile) {
      el.scanFile.addEventListener("change", function (ev) {
        var file = ev.target.files && ev.target.files[0];
        ev.target.value = "";
        if (file) decodePhotoFile(file);
      });
    }

    if (el.fieldDeparture) el.fieldDeparture.addEventListener("change", saveChecklistMeta);
    if (el.fieldAirport) el.fieldAirport.addEventListener("change", saveChecklistMeta);
    if (el.checklistList) {
      el.checklistList.addEventListener("change", function (ev) {
        var box = ev.target.closest("input[data-check-id]");
        if (!box) return;
        if (!state.store.checks) state.store.checks = {};
        if (box.checked) state.store.checks[box.getAttribute("data-check-id")] = true;
        else delete state.store.checks[box.getAttribute("data-check-id")];
        saveStore(state.store);
        renderChecklist();
      });
    }
    if (el.groupBy) {
      el.groupBy.addEventListener("change", function (ev) {
        var input = ev.target.closest("input[name='group-by']");
        if (!input) return;
        state.store.groupBy = input.value;
        saveStore(state.store);
        render();
      });
    }

    if (el.tabPurchases) el.tabPurchases.addEventListener("click", function () { setTab("purchases"); });
    if (el.tabChecklist) el.tabChecklist.addEventListener("click", function () { setTab("checklist"); });
    if (el.tabOperators) el.tabOperators.addEventListener("click", function () { setTab("operators"); });
    if (el.btnSettings) el.btnSettings.addEventListener("click", function () { setTab("settings"); });
    if (el.btnSettingsDone) el.btnSettingsDone.addEventListener("click", function () { setTab(state.prevTab || "purchases"); });
    if (el.langSelect) {
      el.langSelect.addEventListener("change", function (ev) {
        var input = ev.target.closest("input[name='ui-lang']");
        if (input) applyLanguage(input.value);
      });
    }

    global.addEventListener("hashchange", function () {
      var h = (location.hash || "").replace(/^#/, "");
      if (h === "operators" || h === "purchases" || h === "checklist" || h === "settings") setTab(h, true);
    });

    render();
    var initialTab = (location.hash || "").replace(/^#/, "");
    setTab(initialTab === "operators" || initialTab === "checklist" || initialTab === "settings" ? initialTab : "purchases", true);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})(typeof window !== "undefined" ? window : globalThis);
