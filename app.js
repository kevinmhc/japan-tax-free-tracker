/* Japan Tax-Free Tracker
 * Static page. Data stays in this browser's localStorage only.
 * No network requests from the app. Operator source links are opened by you.
 * Do not enter passport, card, or bank numbers.
 */
(function (global) {
  "use strict";

  var STORAGE_KEY = "japan-tax-free-purchases-v1";
  // Keep v2. The companion uses namespaced checklist entries preserved by v7.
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

  function registrationStatusOf(p) {
    if (!p) return "not_registered";
    if (p.registrationStatus === "unsure" || p.registrationStatus === "registered" || p.registrationStatus === "not_registered") {
      return p.registrationStatus;
    }
    if (p.registered || (p.status && p.status !== "not_registered")) return "registered";
    return "not_registered";
  }

  function unknownProvider(p) {
    if (!p) return true;
    if (!p.operator || p.operator === "Other") return !p.operatorOther || p.operatorOther === "…";
    return false;
  }

  function needsRegistration(p) {
    if (!p) return false;
    if (p.pendingRegistration === true) return true;
    if (p.registrationStatus === "unsure") return true;
    if (p.registrationExplicit) return p.registrationStatus === "not_registered";
    return p.status === "not_registered";
  }

  function registeredForStatus(status) {
    return status !== "not_registered";
  }

  function registrationLabel(p) {
    if (unknownProvider(p)) return t("reg.needCompany");
    var reg = registrationStatusOf(p);
    if (reg === "registered") return t("reg.registered");
    if (reg === "unsure") return t("reg.unsure");
    return t("reg.notRegistered");
  }

  function normalizePurchase(raw, strict) {
    if (!raw || typeof raw !== "object") return null;
    var shop = raw.shop != null ? String(raw.shop).trim() : "";
    var date = raw.date != null ? String(raw.date).trim() : "";
    var amount = toYenInt(raw.amount);
    var tax = toYenInt(raw.tax);
    var gross8 = raw.gross8 == null || raw.gross8 === "" ? null : toYenInt(raw.gross8);
    var gross10 = raw.gross10 == null || raw.gross10 === "" ? null : toYenInt(raw.gross10);
    var operator = raw.operator != null ? String(raw.operator).trim() : "";
    var operatorOther = raw.operatorOther != null ? String(raw.operatorOther).trim() : "";
    var registered = !!raw.registered;
    var operatorDeadline = raw.operatorDeadline ? String(raw.operatorDeadline).trim() : "";
    var status = raw.status != null ? String(raw.status).trim() : "not_registered";
    var registrationStatus = raw.registrationStatus != null ? String(raw.registrationStatus).trim() : "";
    var registrationExplicit = registrationStatus === "not_registered" || registrationStatus === "registered" || registrationStatus === "unsure";
    if (!registrationExplicit) {
      registrationStatus = status === "not_registered" ? "not_registered" : (registered ? "registered" : "not_registered");
    } else {
      registered = registrationStatus === "registered";
    }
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

    var purchase = {
      id: id,
      shop: shop,
      date: date,
      amount: amount,
      tax: tax,
      operator: operator,
      operatorOther: operator === "Other" ? operatorOther : "",
      registered: registered,
      registrationStatus: registrationStatus,
      registrationExplicit: registrationExplicit,
      operatorDeadline: operatorDeadline,
      status: status,
      notes: notes,
      trip: trip,
      scannedUrl: scannedUrl,
      refundMethod: refundMethod,
      feePercent: feePercent
    };
    if (gross8 !== null && Number.isSafeInteger(gross8) && gross8 <= amount) purchase.gross8 = gross8;
    if (gross10 !== null && Number.isSafeInteger(gross10) && gross10 <= amount) purchase.gross10 = gross10;
    if (purchase.gross8 != null && purchase.gross10 != null && purchase.gross8 + purchase.gross10 !== amount) {
      delete purchase.gross8;
      delete purchase.gross10;
    }
    return purchase;
  }

  /** Editor save only. Import and load keep a stored registered flag as it is. */
  function purchaseFromEditor(raw) {
    var copy = {};
    var key;
    if (raw && typeof raw === "object") {
      for (key in raw) {
        if (Object.prototype.hasOwnProperty.call(raw, key)) copy[key] = raw[key];
      }
    }
    var status = copy.status != null ? String(copy.status).trim() : "not_registered";
    copy.status = status;
    if (copy.registrationStatus !== "unsure" && copy.registrationStatus !== "registered" && copy.registrationStatus !== "not_registered") {
      copy.registrationStatus = status === "not_registered" ? "not_registered" : "registered";
    }
    if (status === "registered") copy.registrationStatus = "registered";
    if (status === "not_registered" && copy.registrationStatus === "registered") copy.registrationStatus = "not_registered";
    copy.registered = copy.registrationStatus === "registered";
    delete copy.actualRefundYen;
    return normalizePurchase(copy, true);
  }

  var LAST_GOOD_KEY = "japan-tax-free-purchases-v1-last-good";
  var CORRUPT_KEY = "japan-tax-free-purchases-v1-corrupt";
  var CLEANUP_PENDING_KEY = "japan-tax-free-purchases-v1-cleanup-pending";

  var recoveryState = {
    active: false,
    kind: "",
    raw: "",
    invalidCount: 0,
    validCount: 0,
    totalCount: 0,
    corruptStashed: false,
    readableStore: null
  };
  var recoveryCleanupPending = false;

  function blankRecovery() {
    recoveryState.active = false;
    recoveryState.kind = "";
    recoveryState.raw = "";
    recoveryState.invalidCount = 0;
    recoveryState.validCount = 0;
    recoveryState.totalCount = 0;
    recoveryState.corruptStashed = false;
    recoveryState.readableStore = null;
  }

  function getRecoveryState() {
    return {
      active: recoveryState.active,
      kind: recoveryState.kind,
      raw: recoveryState.raw,
      invalidCount: recoveryState.invalidCount,
      validCount: recoveryState.validCount,
      totalCount: recoveryState.totalCount,
      corruptStashed: recoveryState.corruptStashed,
      cleanupPending: recoveryCleanupPending
    };
  }

  function storageGet(key) {
    try {
      if (!global.localStorage) return { ok: false, code: "storage-error", value: null };
      return { ok: true, value: global.localStorage.getItem(key) };
    } catch (err) {
      return { ok: false, code: "storage-error", value: null };
    }
  }

  function storageSet(key, value) {
    try {
      if (!global.localStorage) return { ok: false, code: "write-failed" };
      global.localStorage.setItem(key, value);
      return { ok: true };
    } catch (err) {
      return { ok: false, code: "write-failed" };
    }
  }

  function storageRemove(key) {
    try {
      if (!global.localStorage) return { ok: false, code: "write-failed" };
      global.localStorage.removeItem(key);
      return { ok: true };
    } catch (err) {
      return { ok: false, code: "write-failed" };
    }
  }

  // v9 strips unknown purchase fields when saving but passes checks through.
  // Mirror only data that v9 cannot represent. Never override a current field
  // or revive an obsolete split after the user edits the amount in v9.
  function portableChecks(rows, checks) {
    var out = Object.assign(Object.create(null), checks);
    for (var p of rows) {
      var key = "jtf:receipt:" + p.id;
      var old = out[key];
      var split = Number.isSafeInteger(p.gross8) && Number.isSafeInteger(p.gross10);
      var unsure = p.registrationStatus === "unsure";
      if (!split && !unsure && !old?.v9Bridge) continue;
      var meta = Object.assign(Object.create(null), old);
      delete meta.v9Bridge;
      if (split || unsure) {
        var bridge = {};
        if (split) Object.assign(bridge, {amount:p.amount, tax:p.tax, gross8:p.gross8});
        if (unsure) Object.assign(bridge, {operator:p.operator, status:p.status, unsure:true});
        meta.v9Bridge = bridge;
      }
      if (Object.keys(meta).length) out[key] = meta;
      else delete out[key];
    }
    return out;
  }

  function readStoredPurchase(raw, checks, strict) {
    var p = normalizePurchase(raw, strict);
    if (!p) return null;
    var bridge = checks?.["jtf:receipt:" + p.id]?.v9Bridge;
    if (!bridge) return p;
    if (raw.gross8 == null && raw.gross10 == null && bridge.amount === p.amount &&
        bridge.tax === p.tax && Number.isSafeInteger(bridge.gross8) &&
        bridge.gross8 >= 0 && bridge.gross8 <= p.amount) {
      p.gross8 = bridge.gross8;
      p.gross10 = p.amount - bridge.gross8;
    }
    if (raw.registrationStatus == null && bridge.unsure === true && !p.registered &&
        bridge.status === p.status && bridge.operator === p.operator) {
      p.registrationStatus = "unsure";
      p.registrationExplicit = true;
    }
    return p;
  }

  function storePayload(store) {
    var groupBy = store && (store.groupBy === "operator" || store.groupBy === "trip") ? store.groupBy : "date";
    return {
      version: SCHEMA_VERSION,
      purchases: (store && store.purchases) || [],
      departureDate: (store && store.departureDate) || "",
      airport: (store && store.airport) || "",
      checks: portableChecks(store?.purchases || [], store?.checks || {}),
      groupBy: groupBy
    };
  }

  function storeFromData(data, purchases) {
    var groupBy = data.groupBy === "operator" || data.groupBy === "trip" ? data.groupBy : "date";
    var checks = data.checks && typeof data.checks === "object" && !Array.isArray(data.checks) ? data.checks : {};
    var departureDate = data.departureDate && parseLocalDate(String(data.departureDate)) ? String(data.departureDate) : "";
    var airport = data.airport != null ? String(data.airport) : "";
    return {
      version: SCHEMA_VERSION,
      purchases: purchases,
      departureDate: departureDate,
      airport: airport,
      checks: checks,
      groupBy: groupBy
    };
  }

  function classifyRaw(raw) {
    if (raw === null || raw === "") return { kind: "missing" };
    var data;
    try {
      data = JSON.parse(raw);
    } catch (err) {
      return { kind: "corrupt", raw: raw, reason: "json" };
    }
    if (!data || typeof data !== "object" || Array.isArray(data) || !Array.isArray(data.purchases)) {
      return { kind: "corrupt", raw: raw, reason: "shape" };
    }
    var valid = [];
    var invalid = 0;
    var i;
    for (i = 0; i < data.purchases.length; i++) {
      var p = readStoredPurchase(data.purchases[i], data.checks, false);
      if (p) valid.push(p);
      else invalid += 1;
    }
    var store = storeFromData(data, valid);
    if (invalid > 0) {
      return {
        kind: "partial",
        raw: raw,
        store: store,
        invalidCount: invalid,
        validCount: valid.length,
        totalCount: data.purchases.length
      };
    }
    return { kind: "ok", raw: raw, store: store };
  }

  function enterRecovery(kind, raw, counts, readable) {
    var stashed = false;
    if (typeof raw === "string" && raw) stashed = storageSet(CORRUPT_KEY, raw).ok;
    recoveryState.active = true;
    recoveryState.kind = kind;
    recoveryState.raw = typeof raw === "string" ? raw : "";
    recoveryState.invalidCount = counts ? counts.invalidCount : 0;
    recoveryState.validCount = counts ? counts.validCount : 0;
    recoveryState.totalCount = counts ? counts.totalCount : 0;
    recoveryState.corruptStashed = stashed;
    recoveryState.readableStore = readable || null;
  }

  function loadResult(status, store) {
    return {
      ok: status === "ok" || status === "empty",
      status: status,
      store: store,
      recovery: getRecoveryState()
    };
  }

  function readCleanupMarker() {
    var read = storageGet(CLEANUP_PENDING_KEY);
    if (!read.ok) return { ok: false, code: "storage-error", pending: true, primaryCleared: false };
    if (read.value === null || read.value === "") {
      return { ok: true, pending: false, primaryCleared: false };
    }
    var primaryCleared = true;
    try {
      var data = JSON.parse(read.value);
      primaryCleared = !!(data && data.primaryCleared === true);
    } catch (err) {
      primaryCleared = true;
    }
    return { ok: true, pending: true, primaryCleared: primaryCleared };
  }

  function writeCleanupMarker(primaryCleared) {
    var payload = JSON.stringify({
      version: SCHEMA_VERSION,
      primaryCleared: !!primaryCleared,
      quarantine: ["last-good", "corrupt"]
    });
    var wrote = storageSet(CLEANUP_PENDING_KEY, payload);
    if (!wrote.ok) return { ok: false, code: "write-failed" };
    recoveryCleanupPending = true;
    return { ok: true };
  }

  function clearCleanupMarker() {
    var removed = storageRemove(CLEANUP_PENDING_KEY);
    var left = storageGet(CLEANUP_PENDING_KEY);
    return removed.ok && left.ok && !left.value;
  }

  function removeRecoveryCopies() {
    var lastRemoved = storageRemove(LAST_GOOD_KEY);
    var corruptRemoved = storageRemove(CORRUPT_KEY);
    var lastLeft = storageGet(LAST_GOOD_KEY);
    var corruptLeft = storageGet(CORRUPT_KEY);
    return lastRemoved.ok && corruptRemoved.ok &&
      lastLeft.ok && corruptLeft.ok &&
      !lastLeft.value && !corruptLeft.value;
  }

  function finishQuarantine() {
    if (!removeRecoveryCopies()) {
      recoveryCleanupPending = true;
      return false;
    }
    var markerGone = clearCleanupMarker();
    recoveryCleanupPending = !markerGone;
    return markerGone;
  }

  function restoreBlockedReason() {
    var marker = readCleanupMarker();
    if (!marker.ok) return "storage-error";
    if (marker.pending || recoveryCleanupPending) return "cleanup-pending";
    return "";
  }

  function performDeletion(options) {
    var preserve = !!(options && options.preserveClearedPrimary);
    var marker = readCleanupMarker();
    if (!marker.ok) {
      return { ok: false, code: "storage-error", complete: false, primaryCleared: false, recoveryCleared: false };
    }
    var alreadyCleared = marker.pending && marker.primaryCleared;
    if (!(preserve && alreadyCleared)) {
      if (!marker.pending || marker.primaryCleared) {
        var started = writeCleanupMarker(false);
        if (!started.ok) {
          return { ok: false, code: "write-failed", complete: false, primaryCleared: false, recoveryCleared: false };
        }
      }
      var json = JSON.stringify(storePayload(emptyStore()));
      var primary = storageSet(STORAGE_KEY, json);
      if (!primary.ok) {
        return { ok: false, code: "write-failed", complete: false, primaryCleared: false, recoveryCleared: false };
      }
      var marked = writeCleanupMarker(true);
      if (!marked.ok) {
        blankRecovery();
        recoveryCleanupPending = true;
        return {
          ok: false,
          code: "write-failed",
          complete: false,
          primaryCleared: true,
          recoveryCleared: false,
          store: emptyStore()
        };
      }
    }
    blankRecovery();
    if (!finishQuarantine()) {
      return {
        ok: false,
        code: "recovery-cleanup-failed",
        complete: false,
        primaryCleared: true,
        recoveryCleared: false,
        store: emptyStore()
      };
    }
    var after = storageGet(STORAGE_KEY);
    var classified = after.ok ? classifyRaw(after.value) : { kind: "missing" };
    var store = classified.kind === "ok" ? classified.store : emptyStore();
    return {
      ok: true,
      code: "ok",
      complete: true,
      primaryCleared: true,
      recoveryCleared: true,
      store: store
    };
  }

  function loadStore() {
    var marker = readCleanupMarker();
    var read = storageGet(STORAGE_KEY);
    if (!read.ok || !marker.ok) {
      enterRecovery("storage", "", null, null);
      recoveryState.corruptStashed = false;
      if (!marker.ok) recoveryCleanupPending = true;
      else recoveryCleanupPending = !!marker.pending;
      return loadResult("storage-error", emptyStore());
    }
    recoveryCleanupPending = !!marker.pending;
    if (marker.pending) {
      blankRecovery();
      recoveryCleanupPending = true;
      var pendingClass = classifyRaw(read.value);
      if (pendingClass.kind === "ok") return loadResult("ok", pendingClass.store);
      if (pendingClass.kind === "missing") return loadResult("empty", emptyStore());
      return loadResult("cleanup-pending", emptyStore());
    }
    var classified = classifyRaw(read.value);
    if (classified.kind === "missing") {
      blankRecovery();
      return loadResult("empty", emptyStore());
    }
    if (classified.kind === "ok") {
      blankRecovery();
      return loadResult("ok", classified.store);
    }
    if (classified.kind === "partial") {
      enterRecovery("partial", classified.raw, {
        invalidCount: classified.invalidCount,
        validCount: classified.validCount,
        totalCount: classified.totalCount
      }, classified.store);
      return loadResult("partial", emptyStore());
    }
    enterRecovery("corrupt", classified.raw, null, null);
    return loadResult("corrupt", emptyStore());
  }

  function saveStore(store, options) {
    var force = options && options.force;
    if (recoveryState.active && !force) {
      return {
        ok: false,
        code: "recovery-active",
        persisted: false,
        lastGoodUpdated: false,
        recoveryCleanupPending: recoveryCleanupPending
      };
    }
    var json = JSON.stringify(storePayload(store));
    var primary = storageSet(STORAGE_KEY, json);
    if (!primary.ok) {
      return {
        ok: false,
        code: "write-failed",
        persisted: false,
        lastGoodUpdated: false,
        recoveryCleanupPending: recoveryCleanupPending
      };
    }
    if (recoveryCleanupPending) finishQuarantine();
    if (recoveryCleanupPending) {
      return {
        ok: true,
        code: "ok",
        persisted: true,
        lastGoodUpdated: false,
        recoveryCleanupPending: true
      };
    }
    var last = storageSet(LAST_GOOD_KEY, json);
    return {
      ok: true,
      code: "ok",
      persisted: true,
      lastGoodUpdated: last.ok,
      recoveryCleanupPending: false
    };
  }

  function peekLastGood() {
    var blocked = restoreBlockedReason();
    if (blocked) return { ok: false, code: blocked };
    var read = storageGet(LAST_GOOD_KEY);
    if (!read.ok) return { ok: false, code: "storage-error" };
    if (!read.value) return { ok: false, code: "no-last-good" };
    var classified = classifyRaw(read.value);
    if (classified.kind !== "ok") return { ok: false, code: "last-good-invalid" };
    return { ok: true, code: "ok", store: classified.store, raw: read.value };
  }

  function restoreLastGood() {
    var blocked = restoreBlockedReason();
    if (blocked) return { ok: false, code: blocked, persisted: false };
    if (!recoveryState.active) return { ok: false, code: "no-recovery" };
    var snap = peekLastGood();
    if (!snap.ok) return { ok: false, code: snap.code || "no-last-good", persisted: false };
    var written = storageSet(STORAGE_KEY, snap.raw);
    if (!written.ok) return { ok: false, code: "write-failed", persisted: false };
    storageRemove(CORRUPT_KEY);
    blankRecovery();
    return { ok: true, code: "ok", store: snap.store };
  }

  function acceptReadableRecords(ack) {
    if (!recoveryState.active || recoveryState.kind !== "partial") {
      return { ok: false, code: "not-partial" };
    }
    if (!ack) return { ok: false, code: "ack-required" };
    if (!recoveryState.readableStore || !recoveryState.validCount) {
      return { ok: false, code: "nothing-readable" };
    }
    var next = recoveryState.readableStore;
    var dropped = recoveryState.invalidCount;
    var kept = recoveryState.validCount;
    var saved = saveStore(next, { force: true });
    if (!saved.ok) return { ok: false, code: saved.code || "write-failed", persisted: false };
    var corruptRemoved = storageRemove(CORRUPT_KEY);
    var corruptLeft = storageGet(CORRUPT_KEY);
    var corruptCleared = corruptRemoved.ok && corruptLeft.ok && !corruptLeft.value;
    blankRecovery();
    return {
      ok: true,
      code: "ok",
      store: next,
      kept: kept,
      dropped: dropped,
      corruptCleared: corruptCleared,
      lastGoodUpdated: saved.lastGoodUpdated
    };
  }

  function discardRecovery(ack) {
    if (!ack) return { ok: false, code: "ack-required" };
    if (!recoveryState.active) return { ok: false, code: "no-recovery" };
    return performDeletion();
  }

  function clearStoredData() {
    return performDeletion();
  }

  function retryDeletionCleanup() {
    var marker = readCleanupMarker();
    if (!marker.ok) {
      return { ok: false, code: "storage-error", complete: false, primaryCleared: false, recoveryCleared: false };
    }
    if (!marker.pending) {
      recoveryCleanupPending = false;
      var current = storageGet(STORAGE_KEY);
      var classified = current.ok ? classifyRaw(current.value) : { kind: "missing" };
      return {
        ok: true,
        code: "nothing-pending",
        complete: true,
        primaryCleared: true,
        recoveryCleared: true,
        store: classified.kind === "ok" ? classified.store : emptyStore()
      };
    }
    return performDeletion({ preserveClearedPrimary: true });
  }

  function hasRecoveryResidue() {
    if (recoveryState.active || recoveryCleanupPending) return true;
    var marker = readCleanupMarker();
    if (!marker.ok || marker.pending) return true;
    var last = storageGet(LAST_GOOD_KEY);
    var corrupt = storageGet(CORRUPT_KEY);
    if (!last.ok || !corrupt.ok) return true;
    return !!(last.value || corrupt.value);
  }

  function languageFromImport(mode, extras) {
    if (mode !== "replace" || !extras) return "";
    if (extras.uiLang === "zh" || extras.uiLang === "en") return extras.uiLang;
    return "";
  }

  function currentUiLang() {
    var api = i18n();
    if (!api.getLang) return "";
    var lang = api.getLang();
    if (lang === "zh" || lang === "en") return lang;
    return "";
  }

  function exportPayload(purchasesOrStore, now) {
    var purchases;
    var extras = { departureDate: "", airport: "", checks: {}, groupBy: "date" };
    var explicitLang = "";
    if (purchasesOrStore && !Array.isArray(purchasesOrStore) && Array.isArray(purchasesOrStore.purchases)) {
      purchases = purchasesOrStore.purchases;
      extras.departureDate = purchasesOrStore.departureDate || "";
      extras.airport = purchasesOrStore.airport || "";
      extras.checks = portableChecks(purchases, purchasesOrStore.checks || {});
      extras.groupBy = purchasesOrStore.groupBy || "date";
      if (purchasesOrStore.uiLang === "zh" || purchasesOrStore.uiLang === "en") explicitLang = purchasesOrStore.uiLang;
    } else {
      purchases = purchasesOrStore || [];
    }
    var payload = {
      version: SCHEMA_VERSION,
      exportedAt: (now || new Date()).toISOString(),
      purchases: purchases,
      departureDate: extras.departureDate,
      airport: extras.airport,
      checks: extras.checks,
      groupBy: extras.groupBy
    };
    var lang = explicitLang || currentUiLang();
    if (lang === "zh" || lang === "en") payload.uiLang = lang;
    return payload;
  }

  function parseImport(text) {
    var data;
    try {
      data = JSON.parse(text);
    } catch (err) {
      return { ok: false, error: "import.errorJson" };
    }
    var list = null;
    if (Array.isArray(data)) list = data;
    else if (data && typeof data === "object" && Array.isArray(data.purchases)) list = data.purchases;
    else return { ok: false, error: "import.errorShape" };

    var purchases = [];
    var skipped = 0;
    var ids = new Set();
    for (var i = 0; i < list.length; i++) {
      var p = readStoredPurchase(list[i], data.checks, true);
      // Metadata is keyed by ID. A repeated ID inside one file is ambiguous.
      if (p && ids.has(p.id)) return { ok: false, error: "import.duplicateId" };
      if (p) {
        ids.add(p.id);
        purchases.push(p);
      }
      else skipped += 1;
    }
    if (!purchases.length && !(list.length === 0 && data.checks && Array.isArray(data.checks["jtf:trips"]) && data.checks["jtf:trips"].length)) {
      return { ok: false, error: "import.errorNone", skipped: skipped };
    }
    var extras = {};
    if (data && typeof data === "object" && !Array.isArray(data)) {
      extras.departureDate = data.departureDate && parseLocalDate(String(data.departureDate)) ? String(data.departureDate) : "";
      extras.airport = data.airport != null ? String(data.airport) : "";
      extras.checks = data.checks && typeof data.checks === "object" && !Array.isArray(data.checks) ? data.checks : {};
      extras.groupBy = data.groupBy === "operator" || data.groupBy === "trip" || data.groupBy === "date" ? data.groupBy : "";
      if (data.uiLang === "zh" || data.uiLang === "en") extras.uiLang = data.uiLang;
    }
    return { ok: true, purchases: purchases, skipped: skipped, extras: extras };
  }

  /* ---------- Totals, estimates, grouping ---------- */

  function estimateFor(p, method) {
    var api = operatorsApi();
    if (!api.estimateNetRefund) {
      return { known: false, netMin: null, netMax: null, labelZh: t("est.unknown"), labelEn: t("est.unknown") };
    }
    var airport = (state && state.store && state.store.airport) || "";
    return api.estimateNetRefund(p, { method: method || p.refundMethod || "card", airport: p.airportOverride ?? airport });
  }

  /** Short badge only: "¥900 估計" / "¥900 Estimate", or just 估計 / Estimate if the fee is unknown. */
  function formatEstimate(est) {
    if (!est || !est.known || est.netMin == null) return t("est.estimate");
    return formatYenRange(est.netMin, est.netMax) + " " + t("est.estimate");
  }

  function refundUnknown(est) {
    return !est || !est.known || est.netMin == null || est.feeKnowledge === "unknown";
  }

  function formatCardRefund(est) {
    if (refundUnknown(est)) return t("est.pending");
    return formatYenRange(est.netMin, est.netMax) + " " + t("est.estimate");
  }

  function receiptPhoto(id) {
    var checks = state && state.store && state.store.checks;
    var meta = checks && checks["jtf:receipt:" + id];
    var photo = meta && typeof meta.photo === "string" ? meta.photo : "";
    return /^data:image\/(jpeg|jpg|png|webp|gif);/i.test(photo) ? photo : "";
  }

  function estimateNotes(est) {
    var parts = [];
    if (!est || est.feeKnowledge === "unknown" || !est.known || est.netMin == null) {
      parts.push(t("est.unknown"));
      parts.push(t("est.notZero"));
    } else if (est.feeKnowledge === "partial" || est.partial || est.approx) {
      parts.push(t("est.partialNote"));
      parts.push(t("est.beforeFees"));
      parts.push(t("est.omittedFee"));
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

  function computeTotals(purchases, airport) {
    var totalSpent = 0;
    var totalTax = 0;
    var byStatus = {};
    var byOperator = Object.create(null);
    var i, p, key;
    var list = purchases || [];

    for (i = 0; i < STATUSES.length; i++) byStatus[STATUSES[i].value] = 0;

    for (i = 0; i < list.length; i++) {
      p = list[i];
      totalSpent += p.amount;
      totalTax += p.tax;
      byStatus[p.status] = (byStatus[p.status] || 0) + 1;
      key = operatorDisplay(p);
      if (!byOperator[key]) byOperator[key] = { count: 0, tax: 0, spent: 0 };
      byOperator[key].count += 1;
      byOperator[key].tax += p.tax;
      byOperator[key].spent += p.amount;
    }

    var api = operatorsApi();
    var actuals = list.map(function (p) { return p.receivedYen; }).filter(Number.isSafeInteger);
    var estimate = api.sumEstimates ? api.sumEstimates(list, null, airport || "") : null;

    return {
      count: list.length,
      totalSpent: totalSpent,
      totalTax: totalTax,
      grossTax: totalTax,
      confirmedActual: actuals.length ? actuals.reduce(function (a, b) { return a + b; }, 0) : null,
      confirmedCount: actuals.length,
      unrecordedCount: list.length - actuals.length,
      estimate: estimate,
      byStatus: byStatus,
      byOperator: byOperator
    };
  }

  function upcomingDeadlines(purchases, now) {
    var items = [];
    var i, p, days, due;

    for (i = 0; i < purchases.length; i++) {
      p = purchases[i];
      if (p.status !== "refund_received" && p.status !== "customs_done") {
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
      if (p.operatorDeadline && needsRegistration(p)) {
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


  var API = {
    OPERATORS: OPERATORS,
    STATUSES: STATUSES,
    STORAGE_KEY: STORAGE_KEY,
    LAST_GOOD_KEY: LAST_GOOD_KEY,
    CORRUPT_KEY: CORRUPT_KEY,
    CLEANUP_PENDING_KEY: CLEANUP_PENDING_KEY,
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
    purchaseFromEditor: purchaseFromEditor,
    needsRegistration: needsRegistration,
    registeredForStatus: registeredForStatus,
    registrationStatusOf: registrationStatusOf,
    applyRegistrationStatus: applyRegistrationStatus,
    exportPayload: exportPayload,
    parseImport: parseImport,
    groupPurchases: groupPurchases,
    loadStore: loadStore,
    saveStore: saveStore,
    emptyStore: emptyStore,
    getRecoveryState: getRecoveryState,
    restoreLastGood: restoreLastGood,
    peekLastGood: peekLastGood,
    acceptReadableRecords: acceptReadableRecords,
    discardRecovery: discardRecovery,
    clearStoredData: clearStoredData,
    retryDeletionCleanup: retryDeletionCleanup,
    hasRecoveryResidue: hasRecoveryResidue,
    languageFromImport: languageFromImport,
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
    taxAutoRate: 10,
    taxManual: false,
    taxRate: 10,
    pendingImport: null,
    allowDeadlineAutofill: false,
    tab: "purchases",
    scan: { stream: null, timer: 0, running: false }
  };

  var el = {};
  var companion = global.createCompanion({
    state, el, $, isEn, escapeHtml, cloneStore, commitStore, render, setTab, newId,
    openSheet, openScan, todayIso, computeTax, customsDeadline, daysUntil, formatYen,
    formatYenRange, estimateFor, estimateNotes, operatorsApi, statusLabel, needsRegistration,
    normalizePurchase, updateEstimateBox, updateMinWarn, updateOperatorInfo, toggleOtherOperator, syncEditorTax,
    applyRegistrationStatus, registrationStatusOf
  });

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
    el.totalsNote = $("totals-note");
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
    el.btnTaxMixed = $("btn-tax-mixed");
    el.btnTaxAuto = $("btn-tax-auto");
    el.eight = $("field-eight");
    el.eightWrap = $("field-eight-wrap");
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
    el.recoveryBanner = $("recovery-banner");
    el.recoveryBannerText = $("recovery-banner-text");
    el.cleanupBanner = $("cleanup-banner");
    el.cleanupBannerText = $("cleanup-banner-text");
    el.btnCleanupRetry = $("btn-cleanup-retry");
    el.btnRecoveryOpen = $("btn-recovery-open");
    el.saveError = $("save-error");
    el.recoveryModal = $("recovery-modal");
    el.recoveryDetail = $("recovery-detail");
    el.recoveryError = $("recovery-error");
    el.recoveryAck = $("recovery-ack");
    el.btnRecoveryDownload = $("btn-recovery-download");
    el.btnRecoveryRestore = $("btn-recovery-restore");
    el.btnRecoveryRetry = $("btn-recovery-retry");
    el.btnRecoveryKeep = $("btn-recovery-keep");
    el.btnRecoveryDiscard = $("btn-recovery-discard");
    el.btnRecoveryClose = $("btn-recovery-close");
    el.clearModal = $("clear-modal");
    el.clearAck = $("clear-ack");
    el.clearResult = $("clear-result");
    el.btnClearExport = $("btn-clear-export");
    el.btnClearCancel = $("btn-clear-cancel");
    el.btnClearConfirm = $("btn-clear-confirm");
    el.importChoose = $("import-choose");
    el.importConfirm = $("import-confirm");
    el.btnImportBack = $("btn-import-back");
    el.btnImportExport = $("btn-import-export");
    el.btnImportReplaceConfirm = $("btn-import-replace-confirm");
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
    return companion.rows().sort(function (a, b) {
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
    if (!companion.tab(name) && name !== "operators" && name !== "checklist" && name !== "settings") name = "purchases";
    if (name === "settings" && state.tab && state.tab !== "settings") state.prevTab = state.tab;
    if (state.tab !== name) global.scrollTo(0, 0);
    state.tab = name;
    companion.show(name);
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
    var totals = computeTotals(list, state.store.airport || "");
    companion.draw(list);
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
    renderRecovery();
    renderCleanup();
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

  function formatAggregateEstimate(sum) {
    if (!sum || !sum.knownCount || sum.netMin == null) return t("est.knowledgeUnknown");
    return formatYenRange(sum.netMin, sum.netMax) + " " + t("est.estimate");
  }

  function formatConfirmedActual(totals) {
    if (!totals || !totals.confirmedCount || totals.confirmedActual == null) return t("stat.notRecorded");
    return formatYen(totals.confirmedActual);
  }

  function totalsNoteText(totals) {
    var lines = [];
    var est = totals && totals.estimate;
    if (!est || !est.knownCount) lines.push(t("stat.estimateUnknown"));
    else {
      if (est.unknownCount) lines.push(t("stat.estimateExcluded", { n: String(est.unknownCount) }));
      if (est.partialCount) lines.push(t("stat.estimatePartial"));
    }
    if (totals && totals.confirmedCount && totals.unrecordedCount) {
      lines.push(t("stat.actualExcluded", { n: String(totals.unrecordedCount) }));
    }
    return lines.join(" ");
  }

  function renderTotals(totals, list) {
    if (!el.totalsGrid) return;
    el.totalsGrid.innerHTML =
      statCard(t("stat.spent"), formatYen(totals.totalSpent)) +
      statCard(t("stat.grossTax"), formatYen(totals.grossTax)) +
      statCard(t("stat.estimatedNet"), formatAggregateEstimate(totals.estimate)) +
      statCard(t("stat.confirmedActual"), formatConfirmedActual(totals));
    if (el.totalsNote) el.totalsNote.textContent = list.length ? totalsNoteText(totals) : "";

    var api = operatorsApi();
    var airport = state.store.airport || "";
    var cardSum = api.sumEstimates ? api.sumEstimates(list, "card", airport) : null;
    var cashSum = api.sumEstimates ? api.sumEstimates(list, "cash", airport) : null;
    if (el.compareCard) {
      if (!list.length || !cardSum || !cashSum) {
        el.compareCard.hidden = true;
        el.compareCard.innerHTML = "";
        el.compareCard.removeAttribute("data-comparison");
      } else {
        var complete = api.comparisonComplete ? api.comparisonComplete(cardSum, cashSum) : false;
        el.compareCard.hidden = false;
        el.compareCard.setAttribute("data-comparison", complete ? "complete" : "incomplete");
        el.compareCard.innerHTML =
          "<details><summary>" + escapeHtml(t("compare.title")) +
          (complete ? "" : '<span class="compare-note"> · ' + escapeHtml(t("compare.incomplete")) + "</span>") + "</summary>" +
          '<div class="compare-row" data-fee-knowledge="' + escapeHtml(cardSum.feeKnowledge || "unknown") + '"><span>' + escapeHtml(t("compare.card")) + '</span><strong class="est-badge">' +
          escapeHtml(summarizeSum(cardSum)) + "</strong></div>" +
          '<div class="compare-row" data-fee-knowledge="' + escapeHtml(cashSum.feeKnowledge || "unknown") + '"><span>' + escapeHtml(t("compare.cash")) + '</span><strong class="est-badge">' +
          escapeHtml(summarizeSum(cashSum)) + "</strong></div>" +
          ((summarizeSumNotes(cardSum) || summarizeSumNotes(cashSum))
            ? '<details class="est-details"><summary>' + escapeHtml(t("est.details")) + "</summary>" +
              (summarizeSumNotes(cardSum) ? "<p>" + escapeHtml(t("compare.card")) + " · " + escapeHtml(summarizeSumNotes(cardSum)) + "</p>" : "") +
              (summarizeSumNotes(cashSum) ? "<p>" + escapeHtml(t("compare.cash")) + " · " + escapeHtml(summarizeSumNotes(cashSum)) + "</p>" : "") +
              "</details>"
            : "") +
          '<p class="compare-note">' + escapeHtml(t("compare.note")) + "</p></details>";
      }
    }

    if (el.statusCounts) {
      el.statusCounts.innerHTML = STATUSES.map(function (s) {
        var n = totals.byStatus[s.value] || 0;
        if (!n) return "";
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
    if (!sum || !sum.knownCount || sum.netMin == null) return t("est.estimate");
    return formatYenRange(sum.netMin, sum.netMax) + " " + t("est.estimate");
  }

  function summarizeSumNotes(sum) {
    var parts = [];
    if (!sum) return "";
    if (!sum.knownCount) {
      parts.push(t("est.unknown"));
      parts.push(t("est.notZero"));
    } else {
      if (sum.unknownCount) parts.push(t("est.excludedTx", { n: String(sum.unknownCount) }));
      if (sum.partialCount || sum.partial || sum.approx) {
        parts.push(t("est.beforeFees"));
        parts.push(t("est.omittedFee"));
      }
    }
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
      var known = nets.filter(function (e) { return e.known && e.netMin != null && e.feeKnowledge !== "unknown"; });
      var netLabel = t("est.pending");
      if (known.length) {
        var min = 0, max = 0, i;
        for (i = 0; i < known.length; i++) {
          min += known[i].netMin;
          max += known[i].netMax;
        }
        netLabel = formatYenRange(min, max) + " " + t("est.estimate");
      }
      var title = g.title || t("group.noTrip");
      return (
        '<section class="purchase-group">' +
        '<header class="group-head">' +
        '<div class="group-head-main"><h3>' + escapeHtml(title) + "</h3>" +
        '<p class="group-meta">' + escapeHtml(String(g.count)) +
        " · " + escapeHtml(netLabel) +
        "</p></div>" +
        "</header>" +
        '<div class="group-cards">' + g.purchases.map(function (p) { return purchaseCardHtml(p); }).join("") +
        "</div></section>"
      );
    }).join("");
  }

  function purchaseCardHtml(p) {
    return (
      '<article class="purchase-card" data-id="' + escapeHtml(p.id) + '" tabindex="0" role="button" aria-label="' + escapeHtml(p.shop + " " + formatYen(p.amount)) + '">' +
      '<div class="purchase-row-main"><h3>' + escapeHtml(p.shop) + "</h3>" +
      '<p class="purchase-date">' + escapeHtml(formatDisplayDate(p.date)) +
      ' · <span class="purchase-reg" data-reg="' + escapeHtml(unknownProvider(p) ? "need_company" : registrationStatusOf(p)) + '">' +
      escapeHtml(registrationLabel(p)) + "</span></p></div>" +
      '<div class="purchase-amount">' + escapeHtml(formatYen(p.amount)) + "</div>" +
      '<svg class="purchase-chevron" width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 4 4 4-4 4"/></svg>' +
      "</article>"
    );
  }

  function purchaseDetailHtml(p) {
    var est = estimateFor(p);
    var net = formatCardRefund(est);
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
    var pretax = p.amount != null && p.tax != null ? p.amount - p.tax : null;
    var warnings = [];
    if (pretax !== null && pretax < MIN_PRETAX) warnings.push(t("purchase.minSpend"));
    if (p.status !== "customs_done" && p.status !== "refund_received") {
      warnings.push(t("purchase.customs", { date: formatDisplayDate(customsDeadline(p.date)) }));
    }
    if (needsRegistration(p)) {
      warnings.push(p.operatorDeadline
        ? t("purchase.register", { date: formatDisplayDate(p.operatorDeadline) })
        : t("purchase.needRegister"));
    }
    var photo = receiptPhoto(p.id);
    var rows = [];
    rows.push('<div class="purchase-detail-hero"><strong>' + escapeHtml(formatYen(p.amount)) + "</strong><span>" + escapeHtml(formatDisplayDate(p.date)) + (p.trip ? " · " + escapeHtml(p.trip) : "") + "</span></div>");
    rows.push(registrationBlockHtml(p));
    rows.push('<p class="purchase-line"><span>' + escapeHtml(t("purchase.operator")) + "</span> " + escapeHtml(operatorDisplay(p)) + "</p>");
    rows.push('<p class="purchase-line"><span>' + escapeHtml(t("purchase.status")) + '</span> <span class="status-pill purchase-status">' + escapeHtml(statusLabel(p.status)) + "</span></p>");
    rows.push('<p class="purchase-line">' + escapeHtml(t("purchase.tax", { tax: formatYen(p.tax) })) + "</p>");
    rows.push('<p class="purchase-line"><span class="est-badge">' + escapeHtml(net) + "</span></p>");
    rows.push(estimateDetailsHtml(est));
    rows.push('<p class="purchase-line purchase-line-quiet">' + escapeHtml(p.receivedYen == null ? t("purchase.actualNone") : t("purchase.actual", { amount: formatYen(p.receivedYen) })) + "</p>");
    rows.push('<p class="purchase-line">' + escapeHtml(methodLabel(p.refundMethod)) + "</p>");
    if (cashLine) rows.push('<p class="purchase-line purchase-line-quiet">' + escapeHtml(cashLine) + "</p>");
    if (warnings.length) rows.push('<p class="purchase-warn">' + escapeHtml(warnings.join(" · ")) + "</p>");
    if (p.scannedUrl) rows.push('<p class="purchase-line purchase-line-quiet purchase-qr">' + escapeHtml(p.scannedUrl) + "</p>");
    if (p.notes) rows.push('<p class="purchase-line purchase-notes">' + escapeHtml(p.notes) + "</p>");
    if (photo) rows.push('<img class="purchase-photo" alt="' + escapeHtml(t("purchase.photo")) + '" src="' + escapeHtml(photo) + '">');
    return rows.join("");
  }

  function registrationGuideFor(p) {
    var api = operatorsApi();
    var name = unknownProvider(p) ? "Other" : (p.operator === "Other" ? (p.operatorOther || "Other") : p.operator);
    if (api.registrationGuide) return api.registrationGuide(p.operator === "Don Quijote/PPIH" ? "Don Quijote/PPIH" : name);
    return null;
  }

  function registrationDeadlineText(p) {
    var api = operatorsApi();
    var guide = registrationGuideFor(p);
    var due = api.registrationDeadline ? api.registrationDeadline(p.date, unknownProvider(p) ? "" : p.operator) : "";
    if (due) return formatDisplayDate(due);
    if (guide && guide.deadlineText) return isEn() ? guide.deadlineText.en : guide.deadlineText.zh;
    return t("reg.checkReceipt");
  }

  function registrationLinksHtml(p) {
    var api = operatorsApi();
    var guide = registrationGuideFor(p);
    if (!guide || !guide.entryPoints) return "";
    return guide.entryPoints.map(function (ep) {
      var label = api.entryLabel ? api.entryLabel(ep.type, isEn()) : ep.type;
      if (!ep.url) return '<p class="purchase-line"><span class="entry-type" data-entry="' + escapeHtml(ep.type) + '">' + escapeHtml(label) + "</span></p>";
      return '<p class="purchase-line"><span class="entry-type" data-entry="' + escapeHtml(ep.type) + '">' + escapeHtml(label) +
        '</span> <a class="reg-official-link" href="' + escapeHtml(ep.url) + '" target="_blank" rel="noopener noreferrer">' + escapeHtml(ep.url) + "</a></p>";
    }).join("");
  }

  function registrationBlockHtml(p) {
    var guide = registrationGuideFor(p);
    var reg = registrationStatusOf(p);
    var next = guide ? (isEn() ? guide.nextStep.en : guide.nextStep.zh) : t("reg.checkReceipt");
    return (
      '<section class="purchase-reg-block" data-reg="' + escapeHtml(reg) + '">' +
      "<h3>" + escapeHtml(t("reg.title")) + "</h3>" +
      '<p class="purchase-reg" data-reg="' + escapeHtml(unknownProvider(p) ? "need_company" : reg) + '">' + escapeHtml(registrationLabel(p)) + "</p>" +
      '<div class="reg-status-row" role="group" aria-label="' + escapeHtml(t("reg.title")) + '">' +
      '<button type="button" class="btn-chip' + (reg === "not_registered" ? " is-on" : "") + '" data-reg-set="not_registered">' + escapeHtml(t("reg.notRegistered")) + "</button>" +
      '<button type="button" class="btn-chip' + (reg === "registered" ? " is-on" : "") + '" data-reg-set="registered">' + escapeHtml(t("reg.registered")) + "</button>" +
      '<button type="button" class="btn-chip' + (reg === "unsure" ? " is-on" : "") + '" data-reg-set="unsure">' + escapeHtml(t("reg.unsure")) + "</button>" +
      "</div>" +
      '<p class="purchase-line">' + escapeHtml(t("reg.deadline")) + " · " + escapeHtml(registrationDeadlineText(p)) + "</p>" +
      '<p class="purchase-line">' + escapeHtml(next) + "</p>" +
      registrationLinksHtml(p) +
      "</section>"
    );
  }

  function applyRegistrationStatus(id, nextStatus) {
    if (nextStatus !== "not_registered" && nextStatus !== "registered" && nextStatus !== "unsure") return;
    var p = findPurchase(id);
    if (!p) return;
    var next = cloneStore(state.store);
    next.purchases = next.purchases.map(function (row) {
      if (row.id !== id) return row;
      var copy = {};
      var key;
      for (key in row) if (Object.prototype.hasOwnProperty.call(row, key)) copy[key] = row[key];
      copy.registrationStatus = nextStatus;
      copy.registrationExplicit = true;
      copy.registered = nextStatus === "registered";
      if (copy.status === "not_registered" && nextStatus === "registered") copy.status = "registered";
      if (copy.status === "registered" && nextStatus !== "registered") copy.status = "not_registered";
      return copy;
    });
    if (!commitStore(next)) return;
    render();
    if ($("purchase-detail-root") && !$("purchase-detail-root").hidden) openPurchaseDetails(id);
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
    var folder = companion.profileFor(companion.editorTrip());
    if (folder) draft.airportOverride = folder.airport || "";
    var est = estimateFor(draft);
    var net = formatEstimate(est);
    var extra = estimateNotes(est).map(function (line) {
      return "<p>" + escapeHtml(line) + "</p>";
    }).join("");
    el.estimateBox.innerHTML =
      '<p class="field-help">' + escapeHtml(t("est.label")) + "</p>" +
      '<p><strong class="est-badge">' + escapeHtml(net) + "</strong></p>" +
      '<p class="field-help">' + escapeHtml(t("form.estimateActual")) + "</p>" +
      (extra ? '<details class="est-details" open><summary>' + escapeHtml(t("est.details")) + "</summary>" + extra + "</details>" : "");
  }

  function editorExpectedTax() {
    var amount = toYenInt(el.amount.value);
    if (amount === null || amount <= 0) return null;
    if (state.taxRate === "mixed") {
      var eight = toYenInt(el.eight && el.eight.value);
      if (eight === null || eight > amount) return null;
      return computeTax(eight, 8) + computeTax(amount - eight, 10);
    }
    return computeTax(amount, state.taxRate === 8 ? 8 : 10);
  }

  function paintEditorTaxRate() {
    if (el.btnTax10) el.btnTax10.setAttribute("aria-pressed", state.taxRate === 10 ? "true" : "false");
    if (el.btnTax8) el.btnTax8.setAttribute("aria-pressed", state.taxRate === 8 ? "true" : "false");
    if (el.btnTaxMixed) el.btnTaxMixed.setAttribute("aria-pressed", state.taxRate === "mixed" ? "true" : "false");
    if (el.eightWrap) el.eightWrap.hidden = state.taxRate !== "mixed";
  }

  function paintEditorTaxAuto() {
    if (!el.btnTaxAuto) return;
    var expected = editorExpectedTax();
    el.btnTaxAuto.hidden = !state.taxManual;
    if (!state.taxManual) return;
    var label = t("form.taxAuto");
    el.btnTaxAuto.textContent = expected !== null ? label + " ¥" + expected : label;
  }

  function applyEditorTaxAuto() {
    var amount = toYenInt(el.amount.value);
    if (!state.taxManual) {
      if (amount === null || amount <= 0) el.tax.value = "";
      else {
        var tax = editorExpectedTax();
        el.tax.value = tax === null ? "" : String(tax);
      }
    }
    paintEditorTaxRate();
    paintEditorTaxAuto();
    updateMinWarn();
    updateEstimateBox();
  }

  function inferEditorTaxState(purchase) {
    state.taxRate = 10;
    state.taxManual = false;
    state.taxAutoRate = 10;
    if (purchase && purchase.gross8 != null && purchase.gross10 != null) state.taxRate = "mixed";
    if (el.eight) el.eight.value = purchase && purchase.gross8 != null ? String(purchase.gross8) : "";
    var amount = toYenInt(el.amount.value);
    var tax = toYenInt(el.tax.value);
    if (amount && tax !== null) {
      var mixed = purchase && purchase.gross8 != null ? computeTax(purchase.gross8, 8) + computeTax(amount - purchase.gross8, 10) : null;
      if (mixed !== null && tax === mixed) state.taxRate = "mixed";
      else if (tax === computeTax(amount, 8)) state.taxRate = 8;
      else if (tax === computeTax(amount, 10)) state.taxRate = 10;
      else state.taxManual = true;
    }
    state.taxAutoRate = state.taxRate;
    paintEditorTaxRate();
    paintEditorTaxAuto();
  }

  function applyTaxHelper(rate) {
    state.taxRate = rate;
    state.taxManual = false;
    state.taxAutoRate = rate;
    applyEditorTaxAuto();
  }

  function syncEditorTax() {
    inferEditorTaxState({
      gross8: el.eight && el.eight.value !== "" ? toYenInt(el.eight.value) : null,
      gross10: null
    });
    if (!state.taxManual) applyEditorTaxAuto();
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

  function openSheet(purchase, fromScan) {
    if (recoveryState.active) {
      openRecoveryModal();
      return;
    }
    state.editingId = purchase ? purchase.id : null;
    state.taxAutoRate = 10;
    state.taxManual = false;
    state.taxRate = 10;
    state.allowDeadlineAutofill = !purchase;
    el.sheetTitle.textContent = purchase ? t("form.edit") : t("form.add");
    el.form.reset();
    showFormError("");
    showScanStatus("");
    el.shop.value = purchase ? purchase.shop : "";
    el.date.value = purchase ? purchase.date : todayIso();
    companion.fillEditorTrip(purchase);
    el.amount.value = purchase ? String(purchase.amount) : "";
    el.tax.value = purchase ? String(purchase.tax) : "";
    inferEditorTaxState(purchase);
    el.operator.value = purchase ? purchase.operator : "";
    el.operatorOther.value = purchase && purchase.operatorOther !== "…" ? (purchase.operatorOther || "") : "";
    el.operatorDeadline.value = purchase ? (purchase.operatorDeadline || "") : "";
    el.refundMethod.value = purchase ? (purchase.refundMethod || "card") : "card";
    el.feePercent.value = purchase && purchase.feePercent !== "" && purchase.feePercent != null ? String(purchase.feePercent) : "";
    el.status.value = purchase ? purchase.status : "not_registered";
    syncRegisteredFromStatus();
    el.scannedUrl.value = purchase ? (purchase.scannedUrl || "") : "";
    el.notes.value = purchase ? (purchase.notes || "") : "";
    toggleOtherOperator();
    updateCustomsPreview();
    updateMinWarn();
    updateEstimateBox();
    if (!purchase) maybeAutofillDeadline();
    el.sheetRoot.hidden = false;
    if (!fromScan) el.shop.focus();
  }

  function closeSheet() {
    el.sheetRoot.hidden = true;
    state.editingId = null;
    closeScan();
  }

  function syncRegisteredFromStatus() {
    if (!el.status || !el.registeredYes || !el.registeredNo) return;
    var registered = registeredForStatus(el.status.value);
    if (el.status.value === "customs_done" && companion.pending(state.editingId)) registered = false;
    el.registeredYes.checked = registered;
    el.registeredNo.checked = !registered;
  }

  function onRegisteredChoice() {
    if (!el.status) return;
    if (el.registeredYes.checked) {
      if (el.status.value === "not_registered") el.status.value = "registered";
    } else if (el.status.value === "registered") {
      el.status.value = "not_registered";
    } else if (el.status.value === "refund_received") {
      el.registeredYes.checked = true;
      el.registeredNo.checked = false;
    }
  }

  function readForm() {
    return purchaseFromEditor({
      id: state.editingId || newId(),
      shop: el.shop.value,
      date: el.date.value,
      amount: el.amount.value,
      tax: el.tax.value,
      operator: el.operator.value,
      operatorOther: el.operatorOther.value,
      operatorDeadline: el.operatorDeadline.value,
      status: el.status.value,
      registrationStatus: (function () {
        var existing = state.editingId ? findPurchase(state.editingId) : null;
        return existing ? registrationStatusOf(existing) : (el.status.value === "not_registered" ? "not_registered" : "registered");
      })(),
      notes: el.notes.value,
      trip: companion.editorTrip(),
      scannedUrl: el.scannedUrl.value,
      refundMethod: el.refundMethod.value,
      feePercent: el.feePercent.value,
      gross8: state.taxRate === "mixed" && el.eight ? el.eight.value : "",
      gross10: state.taxRate === "mixed" && el.eight && toYenInt(el.amount.value) !== null && toYenInt(el.eight.value) !== null
        ? toYenInt(el.amount.value) - toYenInt(el.eight.value) : ""
    });
  }

  function saveForm(ev) {
    if (ev) ev.preventDefault();
    if (companion.newTripSelected()) {
      var tripCheck = companion.validateNewTrip("editor");
      if (!tripCheck.ok) {
        showFormError(tripCheck.message);
        return;
      }
    }
    var p = readForm();
    if (!p) {
      showFormError(t("form.errorRequired"));
      return;
    }
    if (p.operator === "Other" && (!p.operatorOther || p.operatorOther === "…")) {
      // Moving a Quick Add draft must not require a provider or complete the draft.
      var original = findPurchase(state.editingId);
      if (!original || original.operatorOther !== "…" || !companion.isDraft(original.id) ||
          p.status !== original.status) {
        showFormError(t("form.errorOther"));
        return;
      }
      p.operatorOther = original.operatorOther;
    }
    var next = cloneStore(state.store);
    var list = next.purchases.slice();
    var idx = -1;
    for (var i = 0; i < list.length; i++) {
      if (list[i].id === p.id) idx = i;
    }
    if (!companion.beforeEdit(next, list[idx], p)) return;
    companion.keepReceiptExtras(p, list[idx] || null);
    if (idx >= 0) list[idx] = p;
    else list.push(p);
    if (companion.newTripSelected()) companion.applyNewTrip(next, companion.readNewTrip("editor"));
    companion.revealPurchase(next, p.trip);
    next.purchases = list;
    if (!commitStore(next)) return;
    var created = !state.editingId;
    closeSheet();
    render();
    if (created) setTab("purchases");
  }

  function deletePurchase(id) {
    if (recoveryState.active) {
      openRecoveryModal();
      return;
    }
    var p = findPurchase(id);
    if (!p) return;
    var ok = global.confirm(t("import.deleteConfirm", { shop: p.shop }));
    if (!ok) return;
    var next = cloneStore(state.store);
    companion.remove(next, id);
    next.purchases = next.purchases.filter(function (row) { return row.id !== id; });
    if (!commitStore(next)) return;
    closePurchaseDetails();
    render();
  }

  function cloneStore(store) {
    return {
      version: SCHEMA_VERSION,
      purchases: (store.purchases || []).slice(),
      departureDate: store.departureDate || "",
      airport: store.airport || "",
      checks: Object.assign(Object.create(null), store.checks || {}),
      groupBy: store.groupBy || "date"
    };
  }

  function showSaveBanner(message) {
    if (!el.saveError) return;
    el.saveError.hidden = false;
    el.saveError.textContent = message;
  }

  function hideSaveBanner() {
    if (!el.saveError) return;
    el.saveError.hidden = true;
    el.saveError.textContent = "";
  }

  function applyLoadResult(result) {
    if (result.status === "ok" || result.status === "empty" || result.status === "cleanup-pending") {
      state.store = result.store || emptyStore();
      // Show existing matches immediately without rewriting storage on startup.
      if (result.status === "ok") companion.fileReceipts(state.store);
    } else state.store = emptyStore();
    return result;
  }

  function commitStore(nextStore) {
    companion.fileReceipts(nextStore);
    var result = saveStore(nextStore);
    if (!result.ok) {
      if (result.code === "recovery-active") {
        showSaveBanner(t("save.blocked"));
        openRecoveryModal();
        return false;
      }
      var again = loadStore();
      applyLoadResult(again);
      showSaveBanner(t("save.failed"));
      render();
      return false;
    }
    state.store = nextStore;
    if (result.recoveryCleanupPending) showSaveBanner(t("clear.incomplete"));
    else hideSaveBanner();
    return true;
  }

  function downloadText(filename, text) {
    var blob = new Blob([text], { type: "application/json" });
    var a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    setTimeout(function () {
      URL.revokeObjectURL(a.href);
      a.remove();
    }, 500);
  }

  function exportJson() {
    if (recoveryState.active) {
      openRecoveryModal();
      return;
    }
    downloadText("japan-tax-free-backup.json", JSON.stringify(exportPayload(state.store), null, 2));
  }

  function setRecoveryError(message) {
    if (!el.recoveryError) return;
    el.recoveryError.hidden = !message;
    el.recoveryError.textContent = message || "";
  }

  function recoveryCounts() {
    return {
      invalid: String(recoveryState.invalidCount),
      valid: String(recoveryState.validCount),
      total: String(recoveryState.totalCount)
    };
  }

  function renderRecovery() {
    if (!el.recoveryBanner) return;
    if (!recoveryState.active) {
      el.recoveryBanner.hidden = true;
      return;
    }
    el.recoveryBanner.hidden = false;
    var key = "recovery.bannerCorrupt";
    if (recoveryState.kind === "partial") key = "recovery.bannerPartial";
    else if (recoveryState.kind === "storage") key = "recovery.bannerStorage";
    if (el.recoveryBannerText) el.recoveryBannerText.textContent = t(key, recoveryCounts());
    if (el.emptyState) el.emptyState.hidden = true;
    if (el.recoveryModal && !el.recoveryModal.hidden) fillRecoveryModal();
  }

  function renderCleanup() {
    if (!el.cleanupBanner) return;
    var show = !!recoveryCleanupPending && !recoveryState.active;
    el.cleanupBanner.hidden = !show;
    if (show && el.cleanupBannerText) el.cleanupBannerText.textContent = t("cleanup.banner");
  }

  function fillRecoveryModal() {
    if (!el.recoveryDetail) return;
    var key = "recovery.corrupt";
    if (recoveryState.kind === "partial") key = "recovery.partial";
    else if (recoveryState.kind === "storage") key = "recovery.storage";
    var detail = t(key, recoveryCounts());
    if (recoveryState.kind !== "storage" && recoveryState.raw && !recoveryState.corruptStashed) {
      detail += " " + t("recovery.stashFailed");
    }
    var snap = peekLastGood();
    if (!snap.ok && snap.code === "cleanup-pending") detail += " " + t("cleanup.blockedRestore");
    else if (!snap.ok) detail += " " + t("recovery.noLastGood");
    el.recoveryDetail.textContent = detail;
    if (el.btnRecoveryRestore) el.btnRecoveryRestore.disabled = !snap.ok;
    if (el.btnRecoveryKeep) {
      el.btnRecoveryKeep.hidden = !(recoveryState.kind === "partial" && recoveryState.validCount > 0);
    }
    if (el.btnRecoveryDownload) el.btnRecoveryDownload.hidden = !recoveryState.raw;
  }

  function openRecoveryModal() {
    if (!el.recoveryModal) return;
    if (el.recoveryAck) el.recoveryAck.checked = false;
    setRecoveryError("");
    fillRecoveryModal();
    el.recoveryModal.hidden = false;
  }

  function closeRecoveryModal() {
    if (el.recoveryModal) el.recoveryModal.hidden = true;
    setRecoveryError("");
  }

  function finishRecovery(result, successMessage) {
    if (!result || !result.ok) {
      if (result && result.code === "ack-required") setRecoveryError(t("recovery.needAck"));
      else if (result && result.primaryCleared === false) setRecoveryError(t("recovery.actionFailed"));
      else if (result && result.complete === false) {
        state.store = (result && result.store) || emptyStore();
        closeRecoveryModal();
        showSaveBanner(t("recovery.discardedIncomplete"));
        render();
      } else setRecoveryError(t("recovery.actionFailed"));
      return;
    }
    state.store = result.store || emptyStore();
    closeRecoveryModal();
    if (successMessage) showSaveBanner(successMessage);
    else hideSaveBanner();
    render();
  }

  function onRecoveryDownload() {
    if (!recoveryState.raw) {
      setRecoveryError(t("recovery.downloadEmpty"));
      return;
    }
    downloadText("japan-tax-free-unreadable.json", recoveryState.raw);
  }

  function onRecoveryRestore() {
    var result = restoreLastGood();
    finishRecovery(result, "");
  }

  function onRecoveryRetry() {
    var result = loadStore();
    applyLoadResult(result);
    if (!recoveryState.active) {
      closeRecoveryModal();
      hideSaveBanner();
    } else {
      fillRecoveryModal();
    }
    render();
  }

  function onRecoveryKeep() {
    var result = acceptReadableRecords(!!(el.recoveryAck && el.recoveryAck.checked));
    finishRecovery(result, result && result.ok ? t("recovery.kept", { valid: String(result.kept), invalid: String(result.dropped) }) : "");
  }

  function onRecoveryDiscard() {
    var result = discardRecovery(!!(el.recoveryAck && el.recoveryAck.checked));
    finishRecovery(result, "");
  }

  function openImportPicker() {
    if (recoveryState.active) {
      openRecoveryModal();
      return;
    }
    el.importFile.click();
  }

  function showImportChoose() {
    if (el.importChoose) el.importChoose.hidden = false;
    if (el.importConfirm) el.importConfirm.hidden = true;
  }

  function showImportConfirm() {
    if (el.importChoose) el.importChoose.hidden = true;
    if (el.importConfirm) el.importConfirm.hidden = false;
  }

  function onImportFile(ev) {
    var file = ev.target.files && ev.target.files[0];
    if (!file) return;
    var reader = new FileReader();
    reader.onload = function () {
      var result = parseImport(String(reader.result || ""));
      if (!result.ok) {
        global.alert(t(result.error || "import.bad"));
        el.importFile.value = "";
        return;
      }
      state.pendingImport = result;
      el.importSummary.textContent = t("import.summary", {
        count: String(result.purchases.length),
        skipped: result.skipped ? t("import.skipped", { n: String(result.skipped) }) : ""
      });
      showImportChoose();
      el.importModal.hidden = false;
    };
    reader.readAsText(file);
  }

  function closeImportModal() {
    el.importModal.hidden = true;
    state.pendingImport = null;
    if (el.importFile) el.importFile.value = "";
    showImportChoose();
  }

  function applyImport(mode) {
    var pending = state.pendingImport;
    var incoming = pending && pending.purchases;
    if (!incoming) return;
    if (recoveryState.active) {
      global.alert(t("save.blocked"));
      openRecoveryModal();
      return;
    }
    var extras = pending.extras || {};
    var next = cloneStore(state.store);
    if (mode === "replace") {
      next.purchases = incoming.slice();
      next.departureDate = extras.departureDate || "";
      next.airport = extras.airport || "";
      next.checks = extras.checks || {};
      if (extras.groupBy) next.groupBy = extras.groupBy;
    } else {
      next.checks = global.JTFWorkflow.mergeSetup(next.checks, extras.checks);
      companion.mergeTrips(next, extras.checks);
      var existingIds = Object.create(null);
      var merged = next.purchases.slice();
      var i;
      for (i = 0; i < merged.length; i++) existingIds[merged[i].id] = true;
      for (i = 0; i < incoming.length; i++) {
        var row = Object.assign({}, incoming[i]);
        if (existingIds[row.id]) row.id = newId();
        companion.mergeRow(next, extras.checks, incoming[i].id, row.id);
        existingIds[row.id] = true;
        merged.push(row);
      }
      next.purchases = merged;
    }
    if (!commitStore(next)) {
      global.alert(t("import.notApplied"));
      return;
    }
    var lang = languageFromImport(mode, extras);
    closeImportModal();
    if (lang) applyLanguage(lang);
    else render();
  }

  function openClearModal() {
    if (recoveryState.active) {
      openRecoveryModal();
      return;
    }
    if (!state.store.purchases.length && !state.store.checks["jtf:trips"] && !hasRecoveryResidue()) {
      global.alert(t("clear.empty"));
      return;
    }
    if (el.clearAck) el.clearAck.checked = false;
    if (el.btnClearConfirm) el.btnClearConfirm.disabled = true;
    if (el.clearResult) {
      el.clearResult.hidden = true;
      el.clearResult.textContent = "";
    }
    if (el.clearModal) el.clearModal.hidden = false;
  }

  function closeClearModal() {
    if (el.clearModal) el.clearModal.hidden = true;
  }

  function onCleanupRetry() {
    var result = retryDeletionCleanup();
    var loaded = loadStore();
    applyLoadResult(loaded);
    if (!result.complete) showSaveBanner(t("clear.incomplete"));
    else hideSaveBanner();
    render();
  }

  function confirmClear() {
    if (!el.clearAck || !el.clearAck.checked) {
      if (el.clearResult) {
        el.clearResult.hidden = false;
        el.clearResult.textContent = t("clear.needAck");
      }
      return;
    }
    var result = clearStoredData();
    if (!result.primaryCleared) {
      if (el.clearResult) {
        el.clearResult.hidden = false;
        el.clearResult.textContent = t("clear.failed");
      }
      return;
    }
    state.store = result.store || emptyStore();
    if (!result.complete) {
      if (el.clearResult) {
        el.clearResult.hidden = false;
        el.clearResult.textContent = t("clear.incomplete");
      }
      showSaveBanner(t("clear.incomplete"));
      render();
      return;
    }
    hideSaveBanner();
    closeClearModal();
    render();
  }

  var purchaseDetailScrollY = 0;
  var purchaseDetailId = "";

  function restorePurchaseScroll() {
    window.scrollTo(0, purchaseDetailScrollY);
    if (typeof requestAnimationFrame === "function") {
      requestAnimationFrame(function () { window.scrollTo(0, purchaseDetailScrollY); });
    }
  }

  function openPurchaseDetails(id) {
    var p = findPurchase(id);
    var root = $("purchase-detail-root");
    if (!p || !root) return;
    purchaseDetailScrollY = window.scrollY;
    purchaseDetailId = id;
    $("purchase-detail-title").textContent = p.shop;
    $("purchase-detail-body").innerHTML = purchaseDetailHtml(p);
    $("purchase-detail-close").setAttribute("aria-label", t("purchase.close"));
    $("purchase-detail-edit").textContent = t("purchase.edit");
    $("purchase-detail-delete").textContent = t("purchase.delete");
    root.hidden = false;
    $("purchase-detail-close").focus();
    restorePurchaseScroll();
  }

  function closePurchaseDetails() {
    var root = $("purchase-detail-root");
    if (!root || root.hidden) return;
    root.hidden = true;
    purchaseDetailId = "";
    restorePurchaseScroll();
  }

  function onListClick(ev) {
    var card = ev.target.closest(".purchase-card");
    if (card) openPurchaseDetails(card.getAttribute("data-id"));
  }

  function onListKeydown(ev) {
    var card = ev.target.closest(".purchase-card");
    if (card && ev.target === card && (ev.key === "Enter" || ev.key === " ")) {
      ev.preventDefault();
      openPurchaseDetails(card.getAttribute("data-id"));
    }
  }

  function onPurchaseDetailClick(ev) {
    var regBtn = ev.target.closest("button[data-reg-set]");
    if (regBtn && purchaseDetailId) {
      applyRegistrationStatus(purchaseDetailId, regBtn.getAttribute("data-reg-set"));
      return;
    }
    var btn = ev.target.closest("button[data-action]");
    if (!btn || !purchaseDetailId) return;
    var id = purchaseDetailId;
    if (btn.getAttribute("data-action") === "edit") {
      closePurchaseDetails();
      openSheet(findPurchase(id));
    }
    if (btn.getAttribute("data-action") === "delete") deletePurchase(id);
  }

  function onKeydown(ev) {
    if (ev.key === "Escape") {
      var detailRoot = $("purchase-detail-root");
      if (detailRoot && !detailRoot.hidden) {
        closePurchaseDetails();
        ev.preventDefault();
        return;
      }
      if (el.scanRoot && !el.scanRoot.hidden) {
        closeScan();
        ev.preventDefault();
      } else if (el.sheetRoot && !el.sheetRoot.hidden) {
        closeSheet();
        ev.preventDefault();
      } else if (el.importModal && !el.importModal.hidden) {
        closeImportModal();
        ev.preventDefault();
      } else if (el.clearModal && !el.clearModal.hidden) {
        closeClearModal();
        ev.preventDefault();
      } else if (el.recoveryModal && !el.recoveryModal.hidden) {
        closeRecoveryModal();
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
      if (needsRegistration(p)) {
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
      if (p.refundMethod !== "cash" || p.status === "refund_received") continue;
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
      var on = !!checks[companion.checkKey(item.id)];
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
    if (recoveryState.active) {
      openRecoveryModal();
      render();
      return;
    }
    var next = cloneStore(state.store);
    if (el.fieldDeparture) next.departureDate = el.fieldDeparture.value || "";
    if (el.fieldAirport) next.airport = el.fieldAirport.value || "";
    companion.syncTrip(next);
    if (!commitStore(next)) return;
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
    state.scan.beforeApply = null;
    if (el.scanRoot) el.scanRoot.hidden = true;
  }

  function openScan(beforeApply) {
    if (!el.scanRoot) return;
    if (recoveryState.active) {
      openRecoveryModal();
      return;
    }
    state.scan.beforeApply = typeof beforeApply === "function" ? beforeApply : null;
    el.scanRoot.hidden = false;
    if (el.scanLiveStatus) el.scanLiveStatus.textContent = t("scan.ready");
  }

  function applyDecodedText(text) {
    var raw = String(text || "").trim();
    if (!raw || el.scanRoot.hidden) return false;
    // A cancelled quick scan never opens the editor or discards typed values.
    if (state.scan.beforeApply) state.scan.beforeApply();
    if (el.sheetRoot.hidden) { closeScan(); return false; }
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
        else el.scanLiveStatus.textContent = t("scan.noQr");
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
      el.scanLiveStatus.textContent = t("scan.badImage");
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
    if (recoveryState.active && el.recoveryModal && !el.recoveryModal.hidden) fillRecoveryModal();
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
    companion.bind();
    if (i18n().applyStatic) i18n().applyStatic(document);
    if (el.langSelect) {
      var current = i18n().getLang ? i18n().getLang() : "zh";
      var radios = el.langSelect.querySelectorAll("input[name='ui-lang']");
      for (var i = 0; i < radios.length; i++) radios[i].checked = radios[i].value === current;
    }
    fillSelects();
    applyLoadResult(loadStore());

    el.btnAdd.addEventListener("click", function () {
      if (recoveryState.active) {
        openRecoveryModal();
        return;
      }
      setTab("quick");
    });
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
      companion.updateEditorTrip();
      updateEstimateBox();
      state.allowDeadlineAutofill = true;
      updateCustomsPreview();
      maybeAutofillDeadline();
    });
    el.date.addEventListener("input", updateCustomsPreview);
    el.amount.addEventListener("input", applyEditorTaxAuto);
    el.amount.addEventListener("change", applyEditorTaxAuto);
    if (el.eight) {
      el.eight.addEventListener("input", applyEditorTaxAuto);
      el.eight.addEventListener("change", applyEditorTaxAuto);
    }
    el.tax.addEventListener("input", function () {
      if (!el.tax.value) {
        state.taxManual = false;
        applyEditorTaxAuto();
        return;
      }
      state.taxManual = true;
      state.taxAutoRate = null;
      paintEditorTaxAuto();
      updateMinWarn();
      updateEstimateBox();
    });
    el.tax.addEventListener("change", function () {
      if (!el.tax.value) {
        state.taxManual = false;
        applyEditorTaxAuto();
      }
    });
    el.shop.addEventListener("input", updateEstimateBox);
    el.refundMethod.addEventListener("change", updateEstimateBox);
    el.feePercent.addEventListener("input", updateEstimateBox);
    if (el.status) el.status.addEventListener("change", function () {
      if (el.status.value !== "customs_done") syncRegisteredFromStatus();
    });
    if (el.registeredYes) el.registeredYes.addEventListener("change", onRegisteredChoice);
    if (el.registeredNo) el.registeredNo.addEventListener("change", onRegisteredChoice);
    el.btnTax10.addEventListener("click", function () { applyTaxHelper(10); });
    el.btnTax8.addEventListener("click", function () { applyTaxHelper(8); });
    if (el.btnTaxMixed) el.btnTaxMixed.addEventListener("click", function () { applyTaxHelper("mixed"); });
    if (el.btnTaxAuto) el.btnTaxAuto.addEventListener("click", function () {
      state.taxManual = false;
      applyEditorTaxAuto();
    });
    el.purchaseList.addEventListener("click", onListClick);
    el.purchaseList.addEventListener("keydown", onListKeydown);
    if ($("purchase-detail-close")) $("purchase-detail-close").addEventListener("click", closePurchaseDetails);
    if ($("purchase-detail-backdrop")) $("purchase-detail-backdrop").addEventListener("click", closePurchaseDetails);
    if ($("purchase-detail-root")) $("purchase-detail-root").addEventListener("click", onPurchaseDetailClick);
    el.btnExport.addEventListener("click", exportJson);
    el.btnImport.addEventListener("click", openImportPicker);
    el.importFile.addEventListener("change", onImportFile);
    el.btnClear.addEventListener("click", openClearModal);
    el.btnImportCancel.addEventListener("click", closeImportModal);
    el.btnImportMerge.addEventListener("click", function () { applyImport("merge"); });
    el.btnImportReplace.addEventListener("click", showImportConfirm);
    if (el.btnImportBack) el.btnImportBack.addEventListener("click", showImportChoose);
    if (el.btnImportExport) el.btnImportExport.addEventListener("click", exportJson);
    if (el.btnImportReplaceConfirm) el.btnImportReplaceConfirm.addEventListener("click", function () { applyImport("replace"); });
    if (el.btnRecoveryOpen) el.btnRecoveryOpen.addEventListener("click", openRecoveryModal);
    if (el.btnCleanupRetry) el.btnCleanupRetry.addEventListener("click", onCleanupRetry);
    if (el.btnRecoveryClose) el.btnRecoveryClose.addEventListener("click", closeRecoveryModal);
    if (el.btnRecoveryDownload) el.btnRecoveryDownload.addEventListener("click", onRecoveryDownload);
    if (el.btnRecoveryRestore) el.btnRecoveryRestore.addEventListener("click", onRecoveryRestore);
    if (el.btnRecoveryRetry) el.btnRecoveryRetry.addEventListener("click", onRecoveryRetry);
    if (el.btnRecoveryKeep) el.btnRecoveryKeep.addEventListener("click", onRecoveryKeep);
    if (el.btnRecoveryDiscard) el.btnRecoveryDiscard.addEventListener("click", onRecoveryDiscard);
    if (el.btnClearCancel) el.btnClearCancel.addEventListener("click", closeClearModal);
    if (el.btnClearExport) el.btnClearExport.addEventListener("click", exportJson);
    if (el.btnClearConfirm) el.btnClearConfirm.addEventListener("click", confirmClear);
    if (el.clearAck) {
      el.clearAck.addEventListener("change", function () {
        if (el.btnClearConfirm) el.btnClearConfirm.disabled = !el.clearAck.checked;
      });
    }
    var recoveryBackdrop = $("recovery-backdrop");
    var clearBackdrop = $("clear-backdrop");
    if (recoveryBackdrop) recoveryBackdrop.addEventListener("click", closeRecoveryModal);
    if (clearBackdrop) clearBackdrop.addEventListener("click", closeClearModal);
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
        if (recoveryState.active) {
          openRecoveryModal();
          render();
          return;
        }
        var next = cloneStore(state.store);
        if (!next.checks) next.checks = {};
        if (box.checked) next.checks[companion.checkKey(box.getAttribute("data-check-id"))] = true;
        else delete next.checks[companion.checkKey(box.getAttribute("data-check-id"))];
        if (!commitStore(next)) return;
        renderChecklist();
      });
    }
    if (el.groupBy) {
      el.groupBy.addEventListener("change", function (ev) {
        var input = ev.target.closest("input[name='group-by']");
        if (!input) return;
        if (recoveryState.active) {
          openRecoveryModal();
          render();
          return;
        }
        var next = cloneStore(state.store);
        next.groupBy = input.value;
        if (!commitStore(next)) return;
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
      if (!h) setTab("purchases", true);
      else if (companion.tab(h) || h === "operators" || h === "purchases" || h === "checklist" || h === "settings") setTab(h, true);
    });

    render();
    var initialTab = (location.hash || "").replace(/^#/, "");
    setTab(companion.tab(initialTab) || initialTab === "operators" || initialTab === "checklist" || initialTab === "settings" ? initialTab : "purchases", true);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})(typeof window !== "undefined" ? window : globalThis);
