/* Staging-only helper for Founder checks.
 * Injected into the Cloudflare Pages publish folder by staging/build.mjs.
 * It is not referenced from the repository root index.html.
 * It writes purchase keys only on a *.pages.dev host.
 */
(function (global) {
  "use strict";

  var PRIMARY = "japan-tax-free-purchases-v1";
  var LAST_GOOD = "japan-tax-free-purchases-v1-last-good";
  var CORRUPT = "japan-tax-free-purchases-v1-corrupt";
  var MARKER = "japan-tax-free-purchases-v1-cleanup-pending";

  function stagingHostAllowed(hostname) {
    var host = String(hostname || "").trim().toLowerCase().replace(/\.+$/, "");
    if (!host || host === "pages.dev") return false;
    if (host === "kevinmhc.github.io" || host.endsWith(".github.io")) return false;
    if (host.indexOf("github.io") !== -1) return false;
    return host.endsWith(".pages.dev");
  }

  function purchase(id, shop, notes) {
    return {
      id: id,
      shop: shop,
      date: "2026-11-01",
      amount: 11000,
      tax: 1000,
      operator: "J-TaxRefund",
      operatorOther: "",
      registered: false,
      operatorDeadline: "",
      status: "not_registered",
      notes: notes || "synthetic",
      trip: "",
      scannedUrl: "",
      refundMethod: "card",
      feePercent: ""
    };
  }

  function store(rows) {
    return {
      version: 2,
      purchases: rows,
      departureDate: "",
      airport: "",
      checks: {},
      groupBy: "date"
    };
  }

  function writeJson(key, value) {
    global.localStorage.setItem(key, JSON.stringify(value));
  }

  function emptyList() {
    writeJson(PRIMARY, store([]));
    global.localStorage.removeItem(LAST_GOOD);
    global.localStorage.removeItem(CORRUPT);
    global.localStorage.removeItem(MARKER);
  }

  function restoreWarning() {
    writeJson(LAST_GOOD, store([purchase("older", "Older Shop", "synthetic older copy")]));
    global.localStorage.setItem(PRIMARY, "{not-a-list");
    global.localStorage.removeItem(CORRUPT);
    global.localStorage.removeItem(MARKER);
  }

  function incompleteDeletion() {
    writeJson(MARKER, { version: 2, primaryCleared: true, quarantine: ["last-good", "corrupt"] });
    writeJson(LAST_GOOD, store([purchase("q-shop", "Quarantine Shop", "synthetic leftover")]));
    global.localStorage.setItem(CORRUPT, "{not-json-synthetic");
    writeJson(PRIMARY, store([purchase("kept", "Kept Shop", "synthetic")]));
  }

  var api = { stagingHostAllowed: stagingHostAllowed };

  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
  }

  var loc = global.location;
  if (!loc || !stagingHostAllowed(loc.hostname)) return;

  function reloadSoon() {
    global.setTimeout(function () { loc.reload(); }, 60);
  }

  function panel() {
    var root = global.document.getElementById("staging-uat");
    if (root) return;
    var style = global.document.createElement("style");
    style.textContent = [
      "#staging-uat{position:fixed;left:12px;right:72px;top:max(8px,calc(env(safe-area-inset-top) + 8px));z-index:44;",
      "background:#3b2a00;color:#fff8e8;border:2px solid #e6a100;border-radius:14px;padding:10px 12px;",
      "font:600 13px/1.35 -apple-system,BlinkMacSystemFont,sans-serif;box-shadow:0 8px 24px rgba(0,0,0,.25)}",
      "#staging-uat p{margin:0 0 8px}",
      "#staging-uat .staging-actions{display:flex;flex-wrap:wrap;gap:6px}",
      "#staging-uat button{appearance:none;border:0;border-radius:980px;background:#fff;color:#3b2a00;",
      "font:700 12px/1.2 -apple-system,BlinkMacSystemFont,sans-serif;padding:8px 10px;min-height:40px}"
    ].join("");
    global.document.head.appendChild(style);
    root = global.document.createElement("aside");
    root.id = "staging-uat";
    root.setAttribute("role", "region");
    root.setAttribute("aria-label", "Staging preview");
    root.innerHTML = [
      "<p>STAGING · synthetic data only · not the live site<br>預覽站 · 只可用假資料 · 不是正式網站</p>",
      "<div class=\"staging-actions\">",
      "<button type=\"button\" data-staging=\"empty\">Empty list<br>清空清單</button>",
      "<button type=\"button\" data-staging=\"restore\">Restore-warning sample<br>恢復警告樣本</button>",
      "<button type=\"button\" data-staging=\"incomplete\">Incomplete-deletion sample<br>未完成刪除樣本</button>",
      "</div>"
    ].join("");
    global.document.body.appendChild(root);
    root.addEventListener("click", function (ev) {
      var btn = ev.target.closest("button[data-staging]");
      if (!btn || !stagingHostAllowed(loc.hostname)) return;
      var action = btn.getAttribute("data-staging");
      if (action === "empty") emptyList();
      else if (action === "restore") restoreWarning();
      else if (action === "incomplete") incompleteDeletion();
      else return;
      reloadSoon();
    });
  }

  if (global.document && global.document.body) panel();
  else if (global.document) global.document.addEventListener("DOMContentLoaded", panel);
})(typeof window !== "undefined" ? window : globalThis);
