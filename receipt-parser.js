/* Offline receipt suggestion parser. Never auto-saves, logs, or stores input. */
(function (root) {
  "use strict";

  const FIELDS = ["shop", "date", "total", "tax", "gross8", "gross10"];
  const SHOP_MAX = 80;
  const YEN = "(\\d{1,3}(?:,\\d{3})+|\\d+)";
  const SHOP_LABEL = /^(?:店名|店舗名|店舗|ショップ|store|shop|merchant)\s*:?\s*(.*)$/i;
  const DATE_LABEL = /(?:購入日|お買い?上げ日|取引日時|取引日|売上日|ご利用日|会計日|purchase\s*date|\bdate\b)/i;
  const EXPIRY = /(?:有効期限|賞味期限|消費期限|期限|クーポン|expiry|expiration|valid\s*until|best\s*before|use\s*by)/i;
  const TOTAL_LABEL = /^(?:総合計|合計|お買上げ?金額|total)(?:\s|:|$)/i;
  const TAX_LABEL = /(?:内消費税|消費税合計|消費税等|消費税|税額|consumption\s*tax|\btax\b)/i;
  const EXCLUSIVE = /(?:税抜|税別|外税|tax\s*excl(?:usive)?|excl(?:uding)?\s*tax)/i;
  const INCLUSIVE = /(?:税込|税込み|tax\s*incl(?:usive)?|incl(?:uding)?\s*tax)/i;
  const WEEKDAY = "(?:\\(?(?:月|火|水|木|金|土|日|mon(?:day)?|tue(?:sday)?|wed(?:nesday)?|thu(?:rsday)?|fri(?:day)?|sat(?:urday)?|sun(?:day)?)\\)?)";
  const TIME = "(?:\\s+\\d{1,2}:\\d{2}(?::\\d{2})?)?";
  const DATE_JP = new RegExp("(\\d{4})年(\\d{1,2})月(\\d{1,2})日(?:\\s*" + WEEKDAY + ")?" + TIME, "i");
  const DATE_SLASH = new RegExp("(\\d{4})/(\\d{1,2})/(\\d{1,2})(?:\\s*" + WEEKDAY + ")?" + TIME, "i");
  const DATE_DASH = new RegExp("(\\d{4})-(\\d{1,2})-(\\d{1,2})(?:\\s*" + WEEKDAY + ")?" + TIME, "i");
  const HEADER_SKIP = /^(?:領収書|領収証|レシート|receipt|領\s*収|明細|お客様控え|customer\s*copy)$/i;

  function emptyResult() {
    const confidence = {};
    for (const key of FIELDS) confidence[key] = "missing";
    return {
      shop: null,
      date: null,
      total: null,
      tax: null,
      gross8: null,
      gross10: null,
      confidence: confidence,
      warnings: []
    };
  }

  function addWarning(warnings, code) {
    if (!warnings.includes(code)) warnings.push(code);
  }

  function normalizeText(text) {
    if (typeof text !== "string") return "";
    return text.normalize("NFKC").replace(/\r\n/g, "\n").replace(/\r/g, "\n");
  }

  function linesOf(text) {
    return normalizeText(text).split("\n").map(line => line.replace(/[ \t\u00a0\u3000]+/g, " ").trim()).filter(Boolean);
  }

  function parseYen(raw) {
    if (typeof raw !== "string") return null;
    const match = raw.trim().match(new RegExp("^¥?\\s*" + YEN + "\\s*円?$"));
    if (!match) return null;
    const amount = Number(match[1].replace(/,/g, ""));
    if (!Number.isSafeInteger(amount) || amount < 0) return null;
    return amount;
  }

  function yenAfterLabel(line, labelRe) {
    const match = line.match(labelRe);
    if (!match) return {found: false, amount: null};
    const rest = line.slice(match.index + match[0].length).replace(/^[:\s]*/, "");
    return {found: true, amount: parseYen(rest)};
  }

  function uniqueOrConflict(values) {
    const uniq = [...new Set(values)];
    if (uniq.length === 0) return {value: null, conflict: false};
    if (uniq.length > 1) return {value: null, conflict: true};
    return {value: uniq[0], conflict: false};
  }

  function isPrivateOrMeta(value) {
    const s = String(value || "").trim();
    if (!s) return true;
    if (/@/.test(s)) return true;
    if (/https?:\/\/|www\./i.test(s)) return true;
    if (/(?:\btel\b|\bphone\b|\bfax\b|電話|℡|e-?mail|メール)/i.test(s)) return true;
    if (/\d{2,4}-\d{2,4}-\d{3,4}/.test(s)) return true;
    if (/\*{2,}\s*\d{2,}|\d{4}[-\s]?\d{4}[-\s]?\d{4}[-\s]?\d{4}/.test(s)) return true;
    if (/(?:カード|card(?:\s*(?:no|number|#))?|visa|mastercard|jcb|amex)/i.test(s)) return true;
    if (/(?:パスポート|passport)/i.test(s)) return true;
    if (/\b[A-Z]{1,2}\d{7}\b/.test(s)) return true;
    if (/\bT\d{13}\b/.test(s)) return true;
    if (/〒|\b\d{3}-\d{4}\b/.test(s)) return true;
    if (/(?:丁目|番地|号室)|(?:都|道|府|県).{0,12}(?:市|区|町|村)/.test(s)) return true;
    if (/(?:合計|小計|消費税|税額|対象|領収|レシート|お預|お釣り|釣銭|total|subtotal|receipt|tax)/i.test(s)) return true;
    if (/\d{4}(?:年|\/|-)\d{1,2}/.test(s)) return true;
    if (/^[\d\s\-*#]+$/.test(s)) return true;
    return false;
  }

  function cleanShop(value) {
    const shop = String(value || "").replace(/^[:\s]+|[:\s]+$/g, "");
    if (!shop || isPrivateOrMeta(shop)) return null;
    return shop.length > SHOP_MAX ? shop.slice(0, SHOP_MAX) : shop;
  }

  function looksLikeHeader(line) {
    if (!line || HEADER_SKIP.test(line) || SHOP_LABEL.test(line) || DATE_LABEL.test(line)) return false;
    if (TOTAL_LABEL.test(line) || TAX_LABEL.test(line) || EXPIRY.test(line)) return false;
    if (DATE_JP.test(line) || DATE_SLASH.test(line) || DATE_DASH.test(line)) return false;
    if (/[¥円%]/.test(line) || /\d{3,}/.test(line)) return false;
    if (line.length < 2 || line.length > SHOP_MAX) return false;
    return !isPrivateOrMeta(line) && /[A-Za-z\u3040-\u30ff\u3400-\u9fff]/.test(line);
  }

  function extractShop(lines, warnings) {
    const labelled = [];
    let sawLabel = false;
    for (const line of lines) {
      const match = line.match(SHOP_LABEL);
      if (!match) continue;
      sawLabel = true;
      const shop = cleanShop(match[1]);
      if (shop) labelled.push(shop);
    }
    if (sawLabel) {
      const picked = uniqueOrConflict(labelled);
      if (picked.conflict) {
        addWarning(warnings, "shop_conflict");
        return {value: null, confidence: "missing"};
      }
      if (picked.value) return {value: picked.value, confidence: "high"};
      return {value: null, confidence: "missing"};
    }
    for (const line of lines.slice(0, 6)) {
      if (looksLikeHeader(line)) return {value: line, confidence: "review"};
    }
    return {value: null, confidence: "missing"};
  }

  function pad2(n) {
    return String(n).padStart(2, "0");
  }

  function validIso(year, month, day) {
    if (!Number.isInteger(year) || !Number.isInteger(month) || !Number.isInteger(day)) return null;
    if (month < 1 || month > 12 || day < 1 || day > 31) return null;
    const utc = new Date(Date.UTC(year, month - 1, day));
    if (utc.getUTCFullYear() !== year || utc.getUTCMonth() !== month - 1 || utc.getUTCDate() !== day) return null;
    return year + "-" + pad2(month) + "-" + pad2(day);
  }

  function findDate(line) {
    for (const re of [DATE_JP, DATE_SLASH, DATE_DASH]) {
      const match = line.match(re);
      if (!match) continue;
      return {
        iso: validIso(Number(match[1]), Number(match[2]), Number(match[3])),
        raw: match[0]
      };
    }
    return null;
  }

  function extractDate(lines, warnings) {
    const labelled = [];
    const unlabelled = [];
    let sawInvalidLabelled = false;
    for (const line of lines) {
      if (EXPIRY.test(line)) continue;
      const found = findDate(line);
      if (!found) continue;
      if (DATE_LABEL.test(line)) {
        if (found.iso) labelled.push(found.iso);
        else sawInvalidLabelled = true;
      } else if (found.iso && (line === found.raw || DATE_JP.test(line) || DATE_SLASH.test(line) || DATE_DASH.test(line))) {
        unlabelled.push(found.iso);
      }
    }
    if (labelled.length) {
      const picked = uniqueOrConflict(labelled);
      if (picked.conflict) {
        addWarning(warnings, "date_conflict");
        return {value: null, confidence: "missing"};
      }
      return {value: picked.value, confidence: "high"};
    }
    if (sawInvalidLabelled && !unlabelled.length) return {value: null, confidence: "missing"};
    const picked = uniqueOrConflict(unlabelled);
    if (picked.conflict) {
      addWarning(warnings, "date_conflict");
      return {value: null, confidence: "missing"};
    }
    if (picked.value) return {value: picked.value, confidence: "review"};
    return {value: null, confidence: "missing"};
  }

  function hasTotalLabel(lines) {
    return lines.some(line => TOTAL_LABEL.test(line));
  }

  function resolveTotal(text, lines, readTotal, warnings) {
    let total = null;
    if (typeof readTotal === "function") {
      try {
        const resolved = readTotal(typeof text === "string" ? text : "");
        if (Number.isSafeInteger(resolved) && resolved >= 0) total = resolved;
      } catch (_) {
        total = null;
      }
    }
    if (total === null && hasTotalLabel(lines)) addWarning(warnings, "total_unresolved");
    return total;
  }

  function extractTax(lines, warnings) {
    const values = [];
    for (const line of lines) {
      if (EXCLUSIVE.test(line) && !TAX_LABEL.test(line)) continue;
      if (/対象/.test(line) && /[810]0?\s*%/.test(line)) continue;
      const found = yenAfterLabel(line, TAX_LABEL);
      if (found.found && found.amount !== null) values.push(found.amount);
    }
    const picked = uniqueOrConflict(values);
    if (picked.conflict) {
      addWarning(warnings, "tax_conflict");
      return null;
    }
    return picked.value;
  }

  function rateLabel(rate) {
    return new RegExp("(?:^|[^\\d])" + rate + "\\s*%\\s*(?:対象(?:額)?|課税対象|税込対象)?");
  }

  function extractGross(lines, rate, warnings, code) {
    const values = [];
    const label = rateLabel(rate);
    for (const line of lines) {
      if (!label.test(line)) continue;
      if (EXCLUSIVE.test(line) || !INCLUSIVE.test(line)) continue;
      const rest = line.replace(/^.*?(?:税込|税込み|tax\s*incl(?:usive)?|incl(?:uding)?\s*tax)\s*\)?\s*/i, "");
      const amount = parseYen(rest);
      if (amount !== null) values.push(amount);
    }
    const picked = uniqueOrConflict(values);
    if (picked.conflict) {
      addWarning(warnings, code);
      return null;
    }
    return picked.value;
  }

  function parseReceipt(text, readTotal) {
    const result = emptyResult();
    const lines = linesOf(text);
    const shop = extractShop(lines, result.warnings);
    const date = extractDate(lines, result.warnings);
    result.shop = shop.value;
    result.date = date.value;
    result.confidence.shop = shop.value === null ? "missing" : shop.confidence;
    result.confidence.date = date.value === null ? "missing" : date.confidence;

    result.total = resolveTotal(text, lines, readTotal, result.warnings);
    result.confidence.total = result.total === null ? "missing" : "high";

    result.tax = extractTax(lines, result.warnings);
    result.gross8 = extractGross(lines, 8, result.warnings, "gross8_conflict");
    result.gross10 = extractGross(lines, 10, result.warnings, "gross10_conflict");

    if (result.tax !== null && result.total !== null && result.tax > result.total) {
      result.tax = null;
      addWarning(result.warnings, "tax_invalid");
    }
    if (result.gross8 !== null && result.gross10 !== null && result.total !== null &&
        result.gross8 + result.gross10 !== result.total) {
      result.gross8 = null;
      result.gross10 = null;
      addWarning(result.warnings, "split_mismatch");
    }

    result.confidence.tax = result.tax === null ? "missing" : "high";
    result.confidence.gross8 = result.gross8 === null ? "missing" : "high";
    result.confidence.gross10 = result.gross10 === null ? "missing" : "high";
    return result;
  }

  if (typeof module !== "undefined" && module.exports) module.exports = {parseReceipt};
  if (root) root.JTFReceipt = {parseReceipt};
})(typeof window === "undefined" ? (typeof globalThis === "undefined" ? this : globalThis) : window);
