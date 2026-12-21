/**
 * Repository tests for the Japan Tax-Free Tracker.
 * The published site is this repository's root (index.html at /).
 *
 *   node tests/test-tracker.mjs --unit
 *   node tests/test-tracker.mjs
 *
 * Synthetic data only. Browser screenshots go to tests/artifacts/ (gitignored).
 * No hard-coded workstation paths. No passport, card, or bank fixtures.
 */
import { createRequire } from "node:module";
import { createServer } from "node:http";
import { readFileSync, statSync, existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { extname, join, dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { createHash } from "node:crypto";
import { spawnSync } from "node:child_process";
import { tmpdir } from "node:os";

const require = createRequire(import.meta.url);
const SITE_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const ARTIFACTS = join(SITE_ROOT, "tests", "artifacts");
/** Bump together with every cache-busted asset reference in index.html. */
const EXPECTED_ASSET_VERSION = "10";
const unitOnly = process.argv.includes("--unit");

const API = require(join(SITE_ROOT, "app.js"));
const OP = require(join(SITE_ROOT, "operators-data.js"));
const I18N = require(join(SITE_ROOT, "i18n.js"));

function artifact(name) {
  return join(ARTIFACTS, name);
}

const failures = [];

function assert(cond, msg) {
  if (!cond) {
    failures.push(msg);
    console.error("FAIL:", msg);
  } else {
    console.log("OK  :", msg);
  }
}

function eq(actual, expected, msg) {
  assert(actual === expected, `${msg} (expected ${JSON.stringify(expected)}, got ${JSON.stringify(actual)})`);
}

console.log("\n=== Deadline & helper unit tests ===\n");

eq(API.customsDeadline("2026-11-01"), "2027-01-30", "1 Nov 2026 → 30 Jan 2027");
eq(API.customsDeadline("2026-11-02"), "2027-01-31", "2 Nov 2026 → 31 Jan 2027");
eq(API.customsDeadline("2026-12-01"), "2027-03-01", "1 Dec 2026 → 1 Mar 2027");
eq(API.customsDeadline("2025-11-01"), "2026-01-30", "1 Nov 2025 → 30 Jan 2026 (non-leap Feb)");
eq(API.customsDeadline("2023-12-02"), "2024-03-01", "2 Dec 2023 → 1 Mar 2024 (leap Feb)");
eq(API.customsDeadline("2028-02-01"), "2028-05-01", "1 Feb 2028 + 90 (leap year) → 1 May 2028");
eq(API.customsDeadline("2026-01-31"), "2026-05-01", "31 Jan 2026 → 1 May 2026");
eq(API.customsDeadline("2026-10-31"), "2027-01-29", "31 Oct 2026 → 29 Jan 2027");
eq(API.customsDeadline("2027-01-01"), "2027-04-01", "1 Jan 2027 → 1 Apr 2027");
eq(API.addDays("2026-03-01", 0), "2026-03-01", "add 0 days");
assert(API.parseLocalDate("2026-02-31") === null, "rejects 31 Feb");
assert(API.parseLocalDate("2026-11-01T00:00:00Z") === null, "rejects ISO datetime (date-only only)");

const nov1 = API.parseLocalDate("2026-11-01");
assert(nov1.getFullYear() === 2026 && nov1.getMonth() === 10 && nov1.getDate() === 1, "parseLocalDate is local calendar 1 Nov");

const now = new Date(2026, 11, 1); // 1 Dec 2026 local
eq(API.daysUntil("2026-12-01", now), 0, "daysUntil today = 0");
eq(API.daysUntil("2026-12-02", now), 1, "daysUntil tomorrow = 1");
eq(API.daysUntil("2026-11-30", now), -1, "daysUntil yesterday = -1");
eq(API.daysUntil(API.customsDeadline("2026-11-01"), now), 60, "from 1 Dec 2026, 30 Jan 2027 is 60 days");

eq(API.computeTax(5500, 10), 500, "¥5,500 incl. at 10% → tax ¥500");
eq(API.computeTax(5400, 8), 400, "¥5,400 incl. at 8% → tax ¥400");
eq(API.computeTax(11000, 10), 1000, "¥11,000 incl. at 10% → tax ¥1,000");
eq(API.computeTax(1080, 8), 80, "¥1,080 incl. at 8% → tax ¥80");
eq(API.computeTax(1000, 10), 91, "¥1,000 incl. at 10% rounds to ¥91");

const totals = API.computeTotals([
  { amount: 11000, tax: 1000, status: "refund_received", operator: "J-TaxRefund", operatorOther: "" },
  { amount: 5500, tax: 500, status: "registered", operator: "Global Blue", operatorOther: "" }
]);
eq(totals.totalSpent, 16500, "total spent");
eq(totals.totalTax, 1500, "total tax");
eq(totals.grossTax, 1500, "gross tax is the entered tax, not a net refund");
assert(totals.confirmedActual == null, "refunded status does not create a confirmed actual");
eq(totals.confirmedCount, 0, "no confirmed actual was recorded");
assert(!Object.prototype.hasOwnProperty.call(totals, "taxRefunded"), "totals do not report tax on refunded rows as money received");

const deadlines = API.upcomingDeadlines([
  { id: "a", shop: "A", date: "2026-11-01", status: "registered", registered: true, operatorDeadline: "" },
  { id: "b", shop: "B", date: "2026-11-15", status: "refund_received", registered: true, operatorDeadline: "2026-12-01" }
], now);
assert(deadlines.length === 1 && deadlines[0].shop === "A", "skip customs (and typically operator) deadlines for refund received");
eq(deadlines[0].date, "2027-01-30", "remaining customs deadline is 30 Jan");

const badImport = API.parseImport("{not json");
assert(!badImport.ok, "import rejects invalid JSON");

const v1Record = {
  id: "x",
  shop: "Uniqlo",
  date: "2026-11-01",
  amount: 11000,
  tax: 1000,
  operator: "J-TaxRefund",
  operatorOther: "",
  registered: false,
  operatorDeadline: "",
  status: "not_registered",
  notes: ""
};
const goodImport = API.parseImport(JSON.stringify({ version: 1, purchases: [v1Record] }));
assert(goodImport.ok && goodImport.purchases.length === 1, "import accepts valid v1 backup");
const imported = goodImport.purchases[0];
eq(imported.shop, "Uniqlo", "v1 import keeps shop");
eq(imported.trip, "", "v1 import defaults trip to empty");
eq(imported.scannedUrl, "", "v1 import defaults scannedUrl to empty");
eq(imported.refundMethod, "card", "v1 import defaults refund method to card");
eq(imported.feePercent, "", "v1 import defaults feePercent to empty");
eq(API.SCHEMA_VERSION, 2, "schema version is 2");
eq(API.STORAGE_KEY, "japan-tax-free-purchases-v1", "storage key remains v1 for compatibility");
assert(API.OPERATORS.includes("Tourego") && API.OPERATORS.includes("InTaxFree") && API.OPERATORS.includes("Ocean"), "purchase operators include Tourego, InTaxFree, Ocean");

const grouped = API.groupPurchases([
  { shop: "A", date: "2026-11-01", tax: 1000, operator: "J-TaxRefund", operatorOther: "", trip: "Tokyo" },
  { shop: "B", date: "2026-11-01", tax: 400, operator: "Global Blue", operatorOther: "", trip: "Tokyo" },
  { shop: "C", date: "2026-11-20", tax: 200, operator: "J-TaxRefund", operatorOther: "", trip: "" }
], "date");
eq(grouped.length, 2, "group by date makes 2 groups");
assert(grouped.some((g) => g.count === 2 && g.tax === 1400), "same-date group totals tax and count");
eq(API.groupPurchases(grouped[0].purchases.concat(grouped[1].purchases), "trip").length, 2, "group by trip: Tokyo vs none");
eq(API.groupPurchases([
  { shop: "A", date: "2026-11-01", tax: 1, operator: "Other", operatorOther: "Foo", trip: "" },
  { shop: "B", date: "2026-11-02", tax: 1, operator: "Other", operatorOther: "Foo", trip: "" }
], "operator").length, 1, "group by operator uses Other · name");

console.log("\n=== Language & departure wording ===\n");

eq(I18N.normalizeLang(), "zh", "normalizeLang() defaults to zh");
eq(I18N.getLang(), "zh", "i18n default language is Chinese");
eq(I18N.t("tab.checklist"), "離境清單", "Chinese tab label is 離境清單");
eq(I18N.t("checklist.title"), "離境清單", "Chinese checklist heading is 離境清單");
eq(I18N.t("checklist.date"), "離境日期", "Chinese date label is 離境日期");
eq(I18N.t("checklist.airport"), "離境機場", "Chinese airport label is 離境機場");
assert(!Object.values(I18N.STRINGS.zh).some((s) => String(s).includes("出發清單")), "zh dictionary has no 出發清單");
assert(!Object.values(I18N.STRINGS.zh).some((s) => String(s).includes("出發日期")), "zh dictionary has no 出發日期");
assert(!Object.values(I18N.STRINGS.zh).some((s) => String(s).includes("出發機場")), "zh dictionary has no 出發機場");
assert(!Object.values(I18N.STRINGS.zh).some((s) => String(s).includes("出發當日")), "zh dictionary has no 出發當日");
I18N.setLang("en");
eq(I18N.t("tab.checklist"), "Checklist", "English tab label stays Checklist");
eq(I18N.t("checklist.title"), "Departure checklist", "English heading stays Departure checklist");
eq(I18N.t("checklist.date"), "Departure date", "English date label stays Departure date");
eq(I18N.t("checklist.airport"), "Departure airport", "English airport label stays Departure airport");
I18N.setLang("zh");
eq(I18N.t("tab.checklist"), "離境清單", "switching back restores Chinese");
eq(I18N.formatDate("2027-01-30"), "2027年1月30日", "Chinese date format");
I18N.setLang("en");
eq(I18N.formatDate("2027-01-30"), "30 Jan 2027", "English date format");
I18N.setLang("zh");

console.log("\n=== Operator comparison data ===\n");

eq(OP.RESEARCHED_ON, "2026-12-21", "researched-on date is 21 Dec 2026");
const requiredIds = [
  "j-taxrefund", "global-blue", "pie-vat", "jprefund", "gtf-planet",
  "tourego", "japanrefund", "wamazing", "intaxfree", "samurai-tax",
  "ocean", "donki", "cash-japan", "glory"
];
const ids = OP.OPERATORS_COMPARISON.map((o) => o.id);
requiredIds.forEach((id) => {
  assert(ids.includes(id), "includes operator " + id);
});
eq(OP.OPERATORS_COMPARISON.length, requiredIds.length, "expected operator count");

const fields = ["account", "cash", "feeGeneral", "feeCard", "feeCash", "cvv", "methods", "deadline", "stores"];
OP.OPERATORS_COMPARISON.forEach((op) => {
  fields.forEach((f) => {
    assert(op[f] && typeof op[f].zh === "string" && op[f].zh.length > 0, op.id + " has " + f + ".zh");
    assert(typeof op[f].en === "string" && op[f].en.length > 0, op.id + " has " + f + ".en");
    assert(op[f].sourceType, op.id + " " + f + " has sourceType");
  });
  assert(Array.isArray(op.sources) && op.sources.length > 0, op.id + " has sources");
  op.sources.forEach((s) => {
    assert(/^https:\/\//.test(s.url), op.id + " source is https: " + s.url);
  });
  const meta = OP.OPERATOR_META[op.id];
  assert(meta && meta.chips, op.id + " has structured chips");
  ["account", "cash", "cardFee", "cashFee", "cvv"].forEach((k) => {
    assert(meta.chips[k], op.id + " chip " + k);
    assert(typeof meta.chips[k] === "object" && meta.chips[k].zh && meta.chips[k].en, op.id + " chip " + k + " has zh/en");
  });
});
eq(OP.OPERATOR_META["pie-vat"].chips.cash.zh, "唔得", "PIE VAT Chinese cash chip is 唔得");
eq(OP.OPERATOR_META["ocean"].chips.cash.zh, "唔得", "Ocean Chinese cash chip is 唔得");
eq(OP.OPERATOR_META["j-taxrefund"].chips.cash.zh, "得", "J-TaxRefund Chinese cash chip is 得");
assert(OP.OPERATOR_META["pie-vat"].chips.cash.zh !== "唔得現金", "cash chip is not 唔得現金");

const glory = OP.filterOperators(OP.OPERATORS_COMPARISON, "glory");
assert(glory.some((o) => o.id === "glory"), "search glory finds Glory network");
const pie = OP.filterOperators(OP.OPERATORS_COMPARISON, "PIE VAT");
assert(pie.some((o) => o.id === "pie-vat"), "search PIE VAT includes PIE VAT");
assert(pie.length <= 2, "search PIE VAT is reasonably narrow: " + pie.length);
const none = OP.filterOperators(OP.OPERATORS_COMPARISON, "xyzzy-no-such-operator");
eq(none.length, 0, "unknown search returns none");
const all = OP.filterOperators(OP.OPERATORS_COMPARISON, "");
eq(all.length, OP.OPERATORS_COMPARISON.length, "empty search returns all");

assert(
  OP.OPERATORS_COMPARISON.some((o) => /未確認/.test([o.cvv.zh, o.feeGeneral.zh, o.cash.zh, o.feeCard.zh].join(" "))),
  "some fields use 未確認"
);

console.log("\n=== Domain match, deadlines, fee estimates ===\n");

function matchId(url) {
  const r = OP.matchOperatorFromUrl(url);
  return r.match ? r.id : r.reason;
}
eq(matchId("https://j-taxrefund.com/register?x=1"), "j-taxrefund", "j-taxrefund.com matches J-TaxRefund");
eq(matchId("https://www.j-taxfree.jp/service/j-taxrefund/"), "j-taxrefund", "j-taxfree.jp matches J-TaxRefund");
eq(matchId("https://www.globalblue.com/customer-services"), "global-blue", "globalblue.com matches");
eq(matchId("https://help.pievat.com/hc/en-us"), "pie-vat", "help.pievat.com matches PIE VAT");
eq(matchId("https://jpsmart.gtfetrs.com/en"), "gtf-planet", "jpsmart.gtfetrs.com matches GTF");
eq(matchId("https://refund.jptaxfree.net/foo"), "japanrefund", "refund.jptaxfree.net matches JapanRefund");
eq(matchId("https://www.wamazing.com/kaimono/how-to-shop"), "wamazing", "wamazing.com matches");
eq(matchId("https://intapay-payment.intasect.com/intaxfree-refund"), "intaxfree", "intasect payment host matches InTaxFree");
eq(matchId("https://app.ocean.inc/auth/login"), "ocean", "app.ocean.inc matches Ocean");
eq(matchId("https://taxfree.jp/anything"), "unrecognised", "taxfree.jp is not treated as an operator domain");
eq(matchId("https://faq.uniqlo.com/articles/Knowledge/100015857/"), "unrecognised", "store FAQ host is not guessed");
eq(matchId("https://intasect.com/"), "unrecognised", "bare intasect.com is not guessed");
eq(matchId("https://jptaxfree.net/"), "unrecognised", "bare jptaxfree.net is not guessed");
assert(!OP.matchOperatorFromUrl("https://taxfree.jp/x").match, "taxfree.jp match flag is false");

eq(OP.registrationDeadline("2026-11-01", "J-TaxRefund"), "2027-04-30", "J-TaxRefund: day after purchase + 180");
eq(OP.registrationDeadline("2026-11-01", "JPrefund"), "2027-05-20", "JPrefund: purchase + 200");
eq(OP.registrationDeadline("2026-11-01", "PIE VAT"), "2026-11-01", "PIE VAT deadline is the purchase date");
eq(OP.registrationDeadline("2026-11-01", "Global Blue"), "", "Global Blue period is not auto-filled");
eq(OP.registrationDeadline("2026-11-01", "GTF-Planet"), "", "GTF 6-month-from-Green is not auto-filled");

const uniqlo = { shop: "UNIQLO Shibuya", amount: 11000, tax: 1000, operator: "J-TaxRefund", refundMethod: "card" };
const uniqloCard = OP.estimateNetRefund(uniqlo, { method: "card" });
eq(uniqloCard.known, true, "UNIQLO card fee is known (~10%)");
eq(uniqloCard.feeKnowledge, "partial", "UNIQLO about-10% fee is only partly confirmed");
eq(uniqloCard.netMin, 900, "UNIQLO card net ¥900");
eq(uniqloCard.netMax, 900, "UNIQLO card net is a single value");

const cj = OP.estimateNetRefund(uniqlo, { method: "cash", airport: "kansai" });
eq(cj.known, true, "UNIQLO cash at Kansai (Cash Japan) is estimable");
eq(cj.feeKnowledge, "partial", "Cash Japan unstated min/max keeps the cash estimate partial");
eq(cj.netMin, 810, "Cash Japan remaining +10% → net ¥810");

const gloryEst = OP.estimateNetRefund(uniqlo, { method: "cash", airport: "haneda" });
eq(gloryEst.netMin, 790, "Glory Haneda 1.1% of pre-tax + shop fee → net ¥790");

const cashRange = OP.estimateNetRefund(uniqlo, { method: "cash" });
eq(cashRange.netMin, 790, "cash without airport: range min Glory ¥790");
eq(cashRange.netMax, 810, "cash without airport: range max Cash Japan ¥810");

const taka = OP.estimateNetRefund({ shop: "Takashimaya Kyoto", amount: 11000, tax: 1000, operator: "Global Blue", refundMethod: "card" });
eq(taka.netMin, 770, "Takashimaya 23% of tax → net ¥770");

const pieEst = OP.estimateNetRefund({ shop: "Some shop", amount: 11000, tax: 1000, operator: "PIE VAT", refundMethod: "card" });
assert(pieEst.netMin === 664 && pieEst.netMax === 822, "PIE VAT card range net ¥664–¥822 (got " + pieEst.netMin + "–" + pieEst.netMax + ")");

const wa300 = OP.estimateNetRefund({ shop: "X", amount: 11000, tax: 1000, operator: "WAmazing", refundMethod: "card" });
eq(wa300.netMin, 700, "WAmazing tax ¥1,000 fee min ¥300 → net ¥700");
const wa400 = OP.estimateNetRefund({ shop: "X", amount: 22000, tax: 2000, operator: "WAmazing", refundMethod: "card" });
eq(wa400.netMin, 1600, "WAmazing tax ¥2,000 fee 20% = ¥400 → net ¥1,600");

const jtrUnknown = OP.estimateNetRefund({ shop: "Random shop", amount: 11000, tax: 1000, operator: "J-TaxRefund", refundMethod: "card" });
eq(jtrUnknown.known, false, "J-TaxRefund without a store override is unknown");
eq(jtrUnknown.feeKnowledge, "unknown", "unknown shop fee is not a numeric net");
assert(jtrUnknown.netMin == null, "unknown fee does not become a ¥0 net");
assert(/未確認|unknown/i.test(jtrUnknown.labelZh + jtrUnknown.labelEn), "unknown fee labelled 費用未確認／估計");

const donki = OP.estimateNetRefund({ shop: "Don Quijote", amount: 11000, tax: 1000, operator: "Don Quijote/PPIH", refundMethod: "card" });
eq(donki.known, true, "Donki/PPIH card fee is stated as none");
eq(donki.feeKnowledge, "known", "a source that states no operator fee is known, not an assumed zero");
eq(donki.netMin, 1000, "Donki card: no operator fee, do not invent Cash Japan/Glory");
const donkiCash = OP.estimateNetRefund({ shop: "Don Quijote", amount: 11000, tax: 1000, operator: "Don Quijote/PPIH", refundMethod: "cash" }, { airport: "kansai" });
eq(donkiCash.known, false, "Donki cash network fee stays unconfirmed (operator for CJ/Glory unconfirmed)");
eq(donkiCash.feeKnowledge, "unknown", "unconfirmed airport-cash fee is unknown");
assert(donkiCash.netMin == null, "unconfirmed cash fee is not treated as ¥0");


I18N.setLang("zh");
eq(API.formatEstimate(uniqloCard), "¥900 估計", "zh badge is ¥900 估計");
assert(!/部分未確認|費用未確認|估計（|估計 ·/.test(API.formatEstimate(uniqloCard)), "zh known badge has no long qualifier");
assert(/部分未確認|約/.test(API.estimateNotes(uniqloCard).join(" ")), "zh notes still mention the unconfirmed or approx fee");
eq(API.formatEstimate(jtrUnknown), "估計", "zh unknown badge is just 估計");
assert(!/費用未確認|部分未確認/.test(API.formatEstimate(jtrUnknown)), "zh unknown badge has no fee-unknown wording");
assert(/費用未確認/.test(API.estimateNotes(jtrUnknown).join(" ")), "zh unknown notes mention 費用未確認");
I18N.setLang("en");
eq(API.formatEstimate(uniqloCard), "¥900 Estimate", "en badge is ¥900 Estimate");
assert(!/partly unconfirmed|fee unknown|Estimate \(/i.test(API.formatEstimate(uniqloCard)), "en known badge has no long qualifier");
assert(/partly unconfirmed|approx|about|~/i.test(API.estimateNotes(uniqloCard).join(" ")), "en notes still mention the unconfirmed or approx fee");
eq(API.formatEstimate(jtrUnknown), "Estimate", "en unknown badge is just Estimate");
assert(!/fee unknown|partly unconfirmed/i.test(API.formatEstimate(jtrUnknown)), "en unknown badge has no fee-unknown wording");
assert(/unknown/i.test(API.estimateNotes(jtrUnknown).join(" ")), "en unknown notes mention unknown fee");
I18N.setLang("zh");

const manual = OP.estimateNetRefund({ shop: "UNIQLO", amount: 11000, tax: 1000, operator: "J-TaxRefund", refundMethod: "card", feePercent: 5 });
eq(manual.netMin, 950, "manual 5% of tax replaces shop fee → net ¥950");
eq(manual.feeKnowledge, "known", "a manual percent replaces only the stated shop fee");

eq(API.parseImport(JSON.stringify({ version: 1, purchases: [v1Record] })).purchases[0].id, "x", "v1 import keeps id");

console.log("\n=== JTF-6 / JTF-7 / JTF-8 amount, status, transparency ===\n");

const refunded = {
  id: "rf",
  shop: "Sample Mart",
  date: "2026-11-01",
  amount: 11000,
  tax: 1000,
  operator: "Don Quijote/PPIH",
  operatorOther: "",
  registered: true,
  operatorDeadline: "",
  status: "refund_received",
  notes: "synthetic",
  refundMethod: "card",
  feePercent: ""
};
const refundedNorm = API.normalizePurchase(refunded, false);
eq(refundedNorm.status, "refund_received", "existing refunded status is kept");
assert(!Object.prototype.hasOwnProperty.call(refundedNorm, "actualRefundYen"), "load does not invent actualRefundYen from refunded status");
const refundedTotals = API.computeTotals([refundedNorm]);
assert(refundedTotals.confirmedActual == null, "dashboard confirmed actual stays empty when only the status says refunded");
eq(refundedTotals.grossTax, 1000, "gross tax stays the entered tax");
eq(refundedTotals.estimate.feeKnowledge, "known", "Donki card estimate is a stated fee");
eq(refundedTotals.estimate.netMin, 1000, "stated Donki card net is not copied into the confirmed actual");
assert(refundedTotals.confirmedActual !== refundedTotals.estimate.netMin, "confirmed actual is not the estimate");

[640, 0, 640.4, -1, Infinity, "640", "0", " ", ",", [], [0], [640], true, false, null, {}].forEach((rawActual) => {
  const normalized = API.normalizePurchase(Object.assign({}, refunded, { actualRefundYen: rawActual }), false);
  assert(normalized && !Object.prototype.hasOwnProperty.call(normalized, "actualRefundYen"), "actualRefundYen is not stored for " + JSON.stringify(rawActual));
  assert(JSON.stringify(normalized).indexOf("actualRefundYen") === -1, "normalized JSON has no actualRefundYen for " + JSON.stringify(rawActual));
});
eq(API.computeTotals([API.normalizePurchase(Object.assign({}, refunded, { actualRefundYen: 0 }), false)]).confirmedActual, null, "explicit zero is not a stored confirmed actual in this release");
const importedActual = API.parseImport(JSON.stringify({
  version: 2,
  purchases: [Object.assign({}, refunded, { actualRefundYen: 640, notes: "roundtrip" })]
}));
assert(importedActual.ok, "a backup that contains actualRefundYen still imports");
eq(importedActual.purchases[0].shop, "Sample Mart", "import keeps the shop when the actual field is deferred");
eq(importedActual.purchases[0].tax, 1000, "import keeps the tax when the actual field is deferred");
eq(importedActual.purchases[0].status, "refund_received", "import keeps refunded status without turning it into an amount");
eq(importedActual.purchases[0].notes, "roundtrip", "import keeps notes");
assert(!Object.prototype.hasOwnProperty.call(importedActual.purchases[0], "actualRefundYen"), "import does not keep actualRefundYen");
const exportedActual = API.exportPayload({ purchases: importedActual.purchases });
assert(!JSON.stringify(exportedActual).includes("actualRefundYen"), "export does not write actualRefundYen");
const reimported = API.parseImport(JSON.stringify(exportedActual));
assert(reimported.ok && reimported.purchases[0].tax === 1000 && reimported.purchases[0].notes === "roundtrip", "export/import roundtrip keeps the purchase");

const editorFilled = API.purchaseFromEditor(Object.assign({}, refunded, { tax: 1000, status: "refund_received" }));
assert(!Object.prototype.hasOwnProperty.call(editorFilled, "actualRefundYen"), "saving the form does not fill an actual refund from status or tax");
eq(editorFilled.registered, true, "editor derives registered from a later status");

const divergent = API.normalizePurchase({
  id: "div",
  shop: "Sample Mart",
  date: "2026-11-02",
  amount: 5500,
  tax: 500,
  operator: "J-TaxRefund",
  operatorOther: "",
  registered: false,
  operatorDeadline: "2026-12-01",
  status: "customs_done",
  notes: "",
  refundMethod: "card"
}, false);
eq(divergent.status, "customs_done", "divergent record keeps its status");
eq(divergent.registered, false, "divergent record keeps its registered flag on load");
assert(!API.needsRegistration(divergent), "checklist follows status, not the stale registered flag");
const divergentDeadlines = API.upcomingDeadlines([divergent], now);
assert(divergentDeadlines.every((item) => item.kind !== "operator"), "operator reminder is not shown once status is past registration");
assert(!divergentDeadlines.some((item) => item.kind === "customs"), "no customs reminder after customs confirmation");

const flagOnly = {
  id: "flag",
  shop: "Sample Mart",
  date: "2026-11-03",
  amount: 5500,
  tax: 500,
  operator: "J-TaxRefund",
  registered: true,
  operatorDeadline: "2026-12-15",
  status: "not_registered",
  refundMethod: "card"
};
const flagNorm = API.normalizePurchase(flagOnly, false);
eq(flagNorm.registered, true, "import keeps registered true when status is still not_registered");
eq(flagNorm.status, "not_registered", "import does not invent a registered status from the flag");
assert(API.needsRegistration(flagNorm), "not_registered still needs registration even if the flag says yes");
assert(API.upcomingDeadlines([flagNorm], now).some((item) => item.kind === "operator"), "operator deadline follows not_registered");
const editedFlag = API.purchaseFromEditor(flagNorm);
eq(editedFlag.status, "not_registered", "editor keeps the stored status");
eq(editedFlag.registered, false, "editor aligns the flag to that status when the user saves");

const v7Divergent = API.parseImport(JSON.stringify({
  version: 2,
  purchases: [divergent, flagNorm, refunded]
}));
assert(v7Divergent.ok, "v7 backup with divergent statuses imports");
eq(v7Divergent.purchases[0].status, "customs_done", "v7 import keeps customs_done");
eq(v7Divergent.purchases[0].registered, false, "v7 import does not rewrite registered");
eq(v7Divergent.purchases[1].status, "not_registered", "v7 import does not promote status from the flag");
assert(!Object.prototype.hasOwnProperty.call(v7Divergent.purchases[2], "actualRefundYen"), "v7 import does not add an actual refund");

const v1Imported = API.parseImport(JSON.stringify([v1Record]));
assert(v1Imported.ok, "legacy array backup still imports");
assert(!Object.prototype.hasOwnProperty.call(v1Imported.purchases[0], "actualRefundYen"), "legacy backup does not gain an actual refund");
eq(v1Imported.purchases[0].status, "not_registered", "legacy status is kept");
eq(v1Imported.purchases[0].registered, false, "legacy registered flag is kept");

const unknownShop = { shop: "Random shop", amount: 11000, tax: 1000, operator: "J-TaxRefund", refundMethod: "card", status: "registered", registered: true };
const mixed = API.computeTotals([
  { shop: "UNIQLO Shibuya", amount: 11000, tax: 1000, operator: "J-TaxRefund", refundMethod: "card", status: "registered", registered: true },
  unknownShop
]);
eq(mixed.estimate.knownCount, 1, "partial numeric estimate is included");
eq(mixed.estimate.excludedCount, 1, "unknown fee is excluded from the aggregate");
eq(mixed.estimate.netMin, 900, "excluded unknown fee is not added as tax or as ¥0");
assert(mixed.estimate.netMin !== 1900, "unknown fee is not treated as zero");
eq(mixed.estimate.feeKnowledge, "partial", "a mix of partial and unknown is an incomplete total");
assert(mixed.estimate.complete === false, "incomplete aggregate is not marked complete");

const donkiCardSum = OP.sumEstimates([{ shop: "Don Quijote", amount: 11000, tax: 1000, operator: "Don Quijote/PPIH", refundMethod: "card" }], "card", "kansai");
const donkiCashSum = OP.sumEstimates([{ shop: "Don Quijote", amount: 11000, tax: 1000, operator: "Don Quijote/PPIH", refundMethod: "cash" }], "cash", "kansai");
eq(donkiCardSum.feeKnowledge, "known", "stated card fee aggregate is known");
eq(donkiCashSum.feeKnowledge, "unknown", "unconfirmed cash aggregate has no numeric total");
assert(donkiCashSum.netMin == null, "cash aggregate does not become ¥0 when the network fee is unknown");
assert(OP.comparisonComplete(donkiCardSum, donkiCashSum) === false, "card versus cash is not a complete comparison when cash is unknown");

const uniqloCardSum = OP.sumEstimates([uniqlo], "card", "kansai");
const uniqloCashSum = OP.sumEstimates([uniqlo], "cash", "kansai");
eq(uniqloCardSum.feeKnowledge, "partial", "approximate card fee aggregate is partial");
eq(uniqloCashSum.feeKnowledge, "partial", "cash with an unstated bound stays partial");
assert(OP.comparisonComplete(uniqloCardSum, uniqloCashSum) === false, "partial fees are not a complete card-versus-cash comparison");
assert(OP.comparisonComplete(donkiCardSum, donkiCardSum) === true, "two fully stated sides can be compared");

const ocean = OP.estimateNetRefund({ shop: "Ocean Shop", amount: 11000, tax: 1000, operator: "Ocean", refundMethod: "card" });
eq(ocean.feeKnowledge, "partial", "Ocean's unstated withdrawal fee keeps the estimate partial");
assert(ocean.netMin != null && ocean.netMin < 1000, "the stated Ocean range is still shown");
assert(/未|unstated|not stated|not estimated/i.test((ocean.notes || []).map((n) => n.zh + " " + n.en).join(" ")), "Ocean notes say the extra fee is not stated");

const samurai = OP.estimateNetRefund({ shop: "Samurai Shop", amount: 11000, tax: 1000, operator: "SAMURAI TAX", refundMethod: "card" });
eq(samurai.extraEur, 1, "SAMURAI euro fee stays in euros");
eq(samurai.feeKnowledge, "partial", "SAMURAI yen figure omits the unconverted euro");
eq(samurai.netMax, 1000, "SAMURAI yen net does not subtract an invented yen value for €1");
assert(/冇換算|not converted/i.test((samurai.notes || []).map((n) => n.zh + " " + n.en).join(" ")), "SAMURAI notes say the euro is not converted");

const jtrMeta = OP.OPERATOR_META["j-taxrefund"];
const savedNets = jtrMeta.cashNetworks.slice();
jtrMeta.cashNetworks = ["no-such-network"];
try {
  const unknownNet = OP.estimateNetRefund(uniqlo, { method: "cash" });
  eq(unknownNet.known, false, "unknown cash-network model is not a complete estimate");
  eq(unknownNet.feeKnowledge, "unknown", "unknown cash-network model is unknown");
  assert(unknownNet.netMin == null, "unknown cash-network model does not produce a yen net");
} finally {
  jtrMeta.cashNetworks = savedNets;
}
const restoredCash = OP.estimateNetRefund(uniqlo, { method: "cash", airport: "kansai" });
eq(restoredCash.netMin, 810, "restoring the cash networks keeps the Cash Japan estimate");

I18N.setLang("zh");
const zhPartial = API.estimateNotes(uniqloCard).join(" ");
assert(/未確認額外費用之前/.test(zhPartial), "Chinese partial note says the figure is before unconfirmed fees");
assert(!/唔會當 ¥0|唔會顯示成 ¥0/.test(zhPartial), "Chinese partial note does not say the omitted fee was treated as zero");
const zhUnknown = API.estimateNotes(jtrUnknown).join(" ");
assert(/唔會顯示成 ¥0/.test(zhUnknown), "Chinese unknown estimate says it is not shown as ¥0");
I18N.setLang("en");
const enPartial = API.estimateNotes(uniqloCard).join(" ");
assert(/before unconfirmed additional fees/i.test(enPartial), "English partial note says before unconfirmed additional fees");
assert(!/not treated as ¥0|not shown as ¥0/i.test(enPartial), "English partial note does not say the omitted fee was treated as zero");
const enUnknown = API.estimateNotes(jtrUnknown).join(" ");
assert(/not shown as ¥0/i.test(enUnknown), "English unknown estimate says it is not shown as ¥0");
I18N.setLang("zh");

I18N.setLang("zh");
assert(I18N.t("stat.grossTax").includes("毛額"), "Chinese gross-tax label");
assert(I18N.t("stat.confirmedActual").includes("實收"), "Chinese confirmed-actual label");
assert(I18N.t("stat.notRecorded").includes("未記錄"), "Chinese not-recorded label");
assert(I18N.t("compare.incomplete").includes("唔係完整"), "Chinese comparison disclosure");
assert(I18N.t("est.notZero").includes("顯示成 ¥0"), "Chinese unknown-fee disclosure is for a missing figure");
assert(I18N.t("est.beforeFees").includes("未確認額外費用之前"), "Chinese partial label");
assert(I18N.t("stat.estimateExcluded").includes("未計入"), "Chinese excluded-transaction label");
assert(!/唔會當 ¥0/.test(I18N.t("stat.estimatePartial")), "Chinese partial total does not say omitted fees were treated as zero");
assert(I18N.t("est.knowledgeUnknown").includes("未確認"), "Chinese unknown-fee label uses 未確認");
I18N.setLang("en");
assert(/gross tax/i.test(I18N.t("stat.grossTax")), "English gross-tax label");
assert(/confirmed actual/i.test(I18N.t("stat.confirmedActual")), "English confirmed-actual label");
eq(I18N.t("stat.notRecorded"), "Not recorded", "English not-recorded label");
assert(/not a complete/i.test(I18N.t("compare.incomplete")), "English comparison disclosure");
assert(/not shown as ¥0/i.test(I18N.t("est.notZero")), "English unknown-fee disclosure is for a missing figure");
assert(/before unconfirmed additional fees/i.test(I18N.t("est.beforeFees")), "English partial label");
assert(/excluded from the estimated net/i.test(I18N.t("stat.estimateExcluded")), "English excluded-transaction label");
assert(!/not treated as ¥0/i.test(I18N.t("stat.estimatePartial")), "English partial total does not say omitted fees were treated as zero");
assert(/unconfirmed/i.test(I18N.t("est.knowledgeUnknown")), "English unknown-fee label");
["stat.grossTax", "stat.estimatedNet", "stat.confirmedActual", "stat.notRecorded", "stat.actualNote", "stat.estimateExcluded", "stat.estimatePartial", "compare.incomplete", "est.notZero", "est.beforeFees", "est.omittedFee", "est.excludedTx", "est.knowledgeKnown", "est.knowledgePartial", "est.knowledgeUnknown", "purchase.grossTax", "purchase.actualNone", "form.statusHelp", "form.estimateActual"].forEach((key) => {
  assert(I18N.STRINGS.zh[key] && I18N.STRINGS.en[key], "both languages have " + key);
  assert(I18N.STRINGS.zh[key] !== I18N.STRINGS.en[key], key + " is translated");
});
I18N.setLang("zh");

installMemoryStorage({
  [API.STORAGE_KEY]: JSON.stringify({
    version: 2,
    purchases: [Object.assign({}, divergent, { shop: "Stored Mart" })],
    departureDate: "",
    airport: "",
    checks: {},
    groupBy: "date"
  })
});
const storedBefore = globalThis.localStorage.getItem(API.STORAGE_KEY);
const loadedDivergent = API.loadStore();
eq(loadedDivergent.store.purchases[0].status, "customs_done", "stored status survives load");
eq(loadedDivergent.store.purchases[0].registered, false, "stored registered flag survives load");
assert(!Object.prototype.hasOwnProperty.call(loadedDivergent.store.purchases[0], "actualRefundYen"), "load does not add actualRefundYen");
eq(globalThis.localStorage.getItem(API.STORAGE_KEY), storedBefore, "opening the app does not rewrite the stored record");

const v7Show = spawnSync("git", ["show", "02fde256:app.js"], { cwd: SITE_ROOT, encoding: "utf8" });
assert(v7Show.status === 0 && v7Show.stdout.includes("function normalizePurchase"), "production v7 app.js can be read");
const v7File = join(tmpdir(), "jtf-v7-app.js");
writeFileSync(v7File, v7Show.stdout);
const v7 = require(v7File);
const v7Mem = {};
const v7Purchase = Object.assign({}, refunded, { notes: "rollback-safe", actualRefundYen: 640 });
v7Mem[v7.STORAGE_KEY] = JSON.stringify({
  version: 2,
  purchases: [v7Purchase],
  departureDate: "",
  airport: "",
  checks: { ["jtf:receipt:" + v7Purchase.id]: {actual: 640}, "jtf:trips": [{name:"Demo", airport:"kansai"}] },
  groupBy: "date"
});
globalThis.localStorage = {
  getItem(key) { return Object.prototype.hasOwnProperty.call(v7Mem, key) ? v7Mem[key] : null; },
  setItem(key, value) { v7Mem[key] = String(value); },
  removeItem(key) { delete v7Mem[key]; }
};
const v7Loaded = v7.loadStore();
eq(v7Loaded.store.purchases[0].shop, "Sample Mart", "v7 load keeps the shop");
eq(v7Loaded.store.purchases[0].tax, 1000, "v7 load keeps the tax");
eq(v7Loaded.store.purchases[0].notes, "rollback-safe", "v7 load keeps the notes");
eq(v7Loaded.store.purchases[0].status, "refund_received", "v7 load keeps the status");
assert(!Object.prototype.hasOwnProperty.call(v7Loaded.store.purchases[0], "actualRefundYen"), "v7 load does not understand actualRefundYen");
assert(v7Mem[v7.STORAGE_KEY].includes("actualRefundYen"), "v7 load does not rewrite storage");
v7.saveStore(v7Loaded.store);
const v7Saved = JSON.parse(v7Mem[v7.STORAGE_KEY]);
eq(v7Saved.checks["jtf:receipt:" + v7Purchase.id].actual, 640, "v7 save preserves actual in companion namespace");
eq(v7Saved.checks["jtf:trips"][0].airport, "kansai", "v7 save preserves trip settings");
eq(v7Saved.purchases[0].shop, "Sample Mart", "v7 save keeps the shop");
eq(v7Saved.purchases[0].tax, 1000, "v7 save keeps the tax");
eq(v7Saved.purchases[0].notes, "rollback-safe", "v7 save keeps the notes");
eq(v7Saved.purchases[0].status, "refund_received", "v7 save keeps the status");
assert(!Object.prototype.hasOwnProperty.call(v7Saved.purchases[0], "actualRefundYen"), "v7 save drops the unknown actual field");
assert(!v7Mem[v7.STORAGE_KEY].includes("actualRefundYen"), "v7 saved JSON does not contain actualRefundYen");

console.log("\n=== Recovery, import safety, rollback ===\n");

function installMemoryStorage(seed, hooks) {
  const mem = Object.assign({}, seed || {});
  const gate = hooks || {};
  globalThis.localStorage = {
    getItem(key) {
      if (gate.throwGet) throw new Error("get-failed");
      return Object.prototype.hasOwnProperty.call(mem, key) ? mem[key] : null;
    },
    setItem(key, value) {
      if (typeof gate.throwSet === "function" && gate.throwSet(key)) throw new Error("set-failed");
      mem[key] = String(value);
    },
    removeItem(key) {
      if (typeof gate.throwRemove === "function" && gate.throwRemove(key)) throw new Error("remove-failed");
      delete mem[key];
    }
  };
  return mem;
}

function samplePurchase(over) {
  return Object.assign({
    id: "sample-1",
    shop: "Sample Shop",
    date: "2026-11-01",
    amount: 11000,
    tax: 1000,
    operator: "J-TaxRefund",
    operatorOther: "",
    registered: false,
    operatorDeadline: "",
    status: "not_registered",
    notes: "synthetic",
    trip: "",
    scannedUrl: "",
    refundMethod: "card",
    feePercent: ""
  }, over || {});
}

function sampleStore(list) {
  return {
    version: 2,
    purchases: list || [samplePurchase()],
    departureDate: "2026-12-20",
    airport: "kansai",
    checks: { "customs-kiosk": true },
    groupBy: "date"
  };
}

/** Previous-version reader: accepts the primary JSON only and ignores side keys. */
function readPrimaryAsPreviousVersion(raw) {
  if (!raw) return { purchases: [] };
  let data;
  try {
    data = JSON.parse(raw);
  } catch (err) {
    return { purchases: [] };
  }
  if (!data || typeof data !== "object" || !Array.isArray(data.purchases)) return { purchases: [] };
  return {
    version: data.version,
    purchases: data.purchases.map((row) => API.normalizePurchase(row, false)).filter(Boolean)
  };
}

function assertNoSecretFields(value, label) {
  const keys = [];
  (function walk(node) {
    if (!node || typeof node !== "object") return;
    if (Array.isArray(node)) {
      node.forEach(walk);
      return;
    }
    Object.keys(node).forEach((key) => {
      keys.push(key);
      walk(node[key]);
    });
  })(value);
  ["passport", "passportNumber", "cardNumber", "pan", "cvv", "cvc", "bankAccount", "iban", "accountNumber"].forEach((secret) => {
    assert(!keys.some((key) => key.toLowerCase() === secret.toLowerCase()), label + " has no " + secret);
  });
}

eq(API.SCHEMA_VERSION, 2, "schema version stays 2");
eq(API.STORAGE_KEY, "japan-tax-free-purchases-v1", "primary key is not renamed");
eq(API.LAST_GOOD_KEY, "japan-tax-free-purchases-v1-last-good", "last-good key name");
eq(API.CORRUPT_KEY, "japan-tax-free-purchases-v1-corrupt", "corrupt key name");

installMemoryStorage({});
let loaded = API.loadStore();
eq(loaded.status, "empty", "missing key is an empty store");
assert(loaded.ok && !loaded.recovery.active, "missing key is not recovery");

installMemoryStorage({});
globalThis.localStorage.getItem = () => { throw new Error("denied"); };
loaded = API.loadStore();
eq(loaded.status, "storage-error", "storage-access failure is not a missing store");
assert(loaded.recovery.active && loaded.recovery.kind === "storage", "storage failure stays in recovery");

const good = sampleStore();
const rawGood = JSON.stringify({
  version: 2,
  purchases: good.purchases,
  departureDate: good.departureDate,
  airport: good.airport,
  checks: good.checks,
  groupBy: good.groupBy
});
let mem = installMemoryStorage({ [API.STORAGE_KEY]: rawGood });
loaded = API.loadStore();
eq(loaded.status, "ok", "valid v2 store loads");
eq(loaded.store.purchases[0].shop, "Sample Shop", "valid store keeps the shop");
eq(mem[API.STORAGE_KEY], rawGood, "loading a valid store does not rewrite it");

const broken = "{not-json";
mem = installMemoryStorage({ [API.STORAGE_KEY]: broken });
loaded = API.loadStore();
eq(loaded.status, "corrupt", "invalid JSON enters recovery");
assert(loaded.store.purchases.length === 0 && loaded.status !== "empty", "corrupt JSON is not presented as an empty store");
eq(mem[API.STORAGE_KEY], broken, "corrupt primary is not overwritten on load");
eq(mem[API.CORRUPT_KEY], broken, "corrupt raw string is retained");
let blocked = API.saveStore(sampleStore());
assert(!blocked.ok && blocked.code === "recovery-active", "normal writes are blocked during recovery");
eq(mem[API.STORAGE_KEY], broken, "blocked write leaves the original payload");
let unacked = API.discardRecovery(false);
assert(!unacked.ok && unacked.code === "ack-required", "discard requires acknowledgement");
eq(mem[API.STORAGE_KEY], broken, "unacknowledged discard does not overwrite");

const shaped = JSON.stringify({ version: 2, note: "no purchases array" });
mem = installMemoryStorage({ [API.STORAGE_KEY]: shaped });
loaded = API.loadStore();
eq(loaded.status, "corrupt", "object without a purchases array enters recovery");
eq(mem[API.CORRUPT_KEY], shaped, "ill-shaped raw string is retained");

const partialRaw = JSON.stringify({
  version: 2,
  purchases: [samplePurchase(), { shop: "" }, "not-a-record"],
  departureDate: "",
  airport: "",
  checks: {},
  groupBy: "date"
});
mem = installMemoryStorage({ [API.STORAGE_KEY]: partialRaw });
loaded = API.loadStore();
eq(loaded.status, "partial", "invalid rows are not silently dropped");
eq(loaded.recovery.invalidCount, 2, "invalid row count is disclosed");
eq(loaded.recovery.validCount, 1, "valid row count is disclosed");
eq(loaded.recovery.totalCount, 3, "total row count is disclosed");
eq(loaded.store.purchases.length, 0, "partial load does not install a cleaned list");
eq(mem[API.STORAGE_KEY], partialRaw, "partial load keeps the original payload");
unacked = API.acceptReadableRecords(false);
assert(!unacked.ok && unacked.code === "ack-required", "keeping readable rows requires acknowledgement");
eq(mem[API.STORAGE_KEY], partialRaw, "unacknowledged keep does not overwrite");
const kept = API.acceptReadableRecords(true);
assert(kept.ok && kept.kept === 1 && kept.dropped === 2, "acknowledged keep reports the dropped rows");
eq(JSON.parse(mem[API.STORAGE_KEY]).purchases.length, 1, "acknowledged keep writes only readable rows");
eq(JSON.parse(mem[API.STORAGE_KEY]).purchases[0].shop, "Sample Shop", "kept row is the valid synthetic shop");

mem = installMemoryStorage({ [API.STORAGE_KEY]: broken, [API.LAST_GOOD_KEY]: rawGood });
loaded = API.loadStore();
eq(loaded.status, "corrupt", "corrupt primary still enters recovery when last-good exists");
const restored = API.restoreLastGood();
assert(restored.ok, "last-good restore succeeds");
eq(restored.store.purchases[0].shop, "Sample Shop", "restore returns the snapshot");
eq(JSON.parse(mem[API.STORAGE_KEY]).purchases[0].shop, "Sample Shop", "restore writes the snapshot to the primary");
loaded = API.loadStore();
eq(loaded.status, "ok", "restored primary loads as a normal store");

const saveHooks = {};
mem = installMemoryStorage({ [API.STORAGE_KEY]: rawGood, [API.LAST_GOOD_KEY]: rawGood }, saveHooks);
API.loadStore();
saveHooks.throwSet = (key) => key === API.STORAGE_KEY;
const failedSave = API.saveStore(sampleStore([samplePurchase({ shop: "Should Not Persist", id: "nope" })]));
assert(!failedSave.ok && failedSave.code === "write-failed" && !failedSave.lastGoodUpdated, "primary write failure does not update last-good");
eq(JSON.parse(mem[API.STORAGE_KEY]).purchases[0].shop, "Sample Shop", "failed save leaves the stored shop");
eq(mem[API.LAST_GOOD_KEY], rawGood, "failed save leaves the previous last-good");
saveHooks.throwSet = (key) => key === API.LAST_GOOD_KEY;
const partialSnap = API.saveStore(sampleStore());
assert(partialSnap.ok && partialSnap.persisted && !partialSnap.lastGoodUpdated, "last-good write failure still keeps the primary save");
eq(JSON.parse(mem[API.STORAGE_KEY]).purchases[0].shop, "Sample Shop", "primary save stands when last-good cannot be written");

mem = installMemoryStorage({});
API.loadStore();
const saved = API.saveStore(sampleStore());
assert(saved.ok && saved.lastGoodUpdated, "successful save updates last-good");
eq(mem[API.LAST_GOOD_KEY], mem[API.STORAGE_KEY], "last-good matches the primary payload");
const primaryParsed = JSON.parse(mem[API.STORAGE_KEY]);
eq(Object.keys(primaryParsed).sort().join(","), "airport,checks,departureDate,groupBy,purchases,version", "saved primary keys stay compatible");
eq(primaryParsed.version, 2, "saved schema version is 2");
const previous = readPrimaryAsPreviousVersion(mem[API.STORAGE_KEY]);
eq(previous.purchases.length, 1, "previous version can read purchases saved by this version");
eq(previous.purchases[0].shop, "Sample Shop", "previous version keeps the shop");
assertNoSecretFields(primaryParsed, "primary");
assertNoSecretFields(JSON.parse(mem[API.LAST_GOOD_KEY]), "last-good");

const beforeImport = mem[API.STORAGE_KEY];
const badImportKey = API.parseImport("{not json");
assert(!badImportKey.ok && badImportKey.error === "import.errorJson", "invalid JSON import returns a message key");
eq(mem[API.STORAGE_KEY], beforeImport, "a failed import parse does not change stored records");
const shapeImport = API.parseImport(JSON.stringify({ version: 2 }));
assert(!shapeImport.ok && shapeImport.error === "import.errorShape", "missing purchases array is a message key");

const withLang = API.parseImport(JSON.stringify({ version: 2, uiLang: "en", purchases: [samplePurchase()], extra: true }));
assert(withLang.ok && withLang.extras.uiLang === "en", "v2 file with uiLang imports");
eq(API.languageFromImport("replace", withLang.extras), "en", "uiLang applies on replace");
eq(API.languageFromImport("merge", withLang.extras), "", "uiLang does not apply on merge");
const withoutLang = API.parseImport(JSON.stringify({ version: 2, purchases: [samplePurchase()] }));
assert(withoutLang.ok && !withoutLang.extras.uiLang, "v2 file without uiLang still imports");
const badLang = API.parseImport(JSON.stringify({ version: 2, uiLang: "fr", purchases: [samplePurchase()] }));
assert(badLang.ok && !badLang.extras.uiLang, "invalid uiLang is ignored");
const v1Array = API.parseImport(JSON.stringify([samplePurchase()]));
assert(v1Array.ok && v1Array.purchases.length === 1 && !v1Array.extras.uiLang, "v1 array backup still imports");
const exported = API.exportPayload(sampleStore(), new Date("2026-12-03T00:00:00.000Z"));
assert(exported.uiLang === "zh" || exported.uiLang === "en", "export may include uiLang");
assertNoSecretFields(exported, "export");
const legacyReadable = readPrimaryAsPreviousVersion(JSON.stringify(exported));
eq(legacyReadable.purchases.length, 1, "a backup that includes uiLang is still readable as purchases");

mem["japan-tax-free-ui-lang"] = "en";
const clearHooks = {};
const clearMem = installMemoryStorage({
  [API.STORAGE_KEY]: mem[API.STORAGE_KEY],
  [API.LAST_GOOD_KEY]: mem[API.LAST_GOOD_KEY],
  [API.CORRUPT_KEY]: broken,
  "japan-tax-free-ui-lang": "en"
}, clearHooks);
API.loadStore();
clearHooks.throwRemove = (key) => key === API.LAST_GOOD_KEY;
const incomplete = API.clearStoredData();
assert(incomplete.primaryCleared && incomplete.complete === false, "clear does not report completion when a recovery copy remains");
assert(clearMem[API.LAST_GOOD_KEY], "failed cleanup leaves the recovery copy");
eq(JSON.parse(clearMem[API.STORAGE_KEY]).purchases.length, 0, "primary list is emptied even when cleanup is incomplete");
eq(clearMem["japan-tax-free-ui-lang"], "en", "incomplete clear still keeps language");
clearHooks.throwRemove = null;
const completed = API.clearStoredData();
assert(completed.complete === true, "clear completes when recovery copies can be removed");
assert(!clearMem[API.LAST_GOOD_KEY] && !clearMem[API.CORRUPT_KEY], "complete clear removes both recovery copies");
eq(clearMem["japan-tax-free-ui-lang"], "en", "complete clear keeps the language preference");
assert(!clearMem[API.CLEANUP_PENDING_KEY], "complete clear removes the durable deletion marker");

console.log("\n=== Incomplete deletion survives reload ===\n");

const markerBlock = {};
const markerMem = installMemoryStorage({
  [API.STORAGE_KEY]: rawGood,
  [API.LAST_GOOD_KEY]: rawGood,
  "japan-tax-free-ui-lang": "zh"
}, markerBlock);
API.loadStore();
markerBlock.throwSet = (key) => key === API.CLEANUP_PENDING_KEY;
const markerFailed = API.clearStoredData();
assert(markerFailed.complete === false && markerFailed.primaryCleared === false, "clear aborts when the deletion marker cannot be saved");
eq(markerMem[API.STORAGE_KEY], rawGood, "a failed marker write does not empty the primary");
eq(markerMem[API.LAST_GOOD_KEY], rawGood, "a failed marker write does not remove last-good");

const keepMem = installMemoryStorage({ [API.STORAGE_KEY]: rawGood, [API.LAST_GOOD_KEY]: rawGood });
API.loadStore();
keepMem.__throw = false;
const originalGet = globalThis.localStorage.getItem;
globalThis.localStorage.getItem = (key) => {
  throw new Error("denied");
};
const storageDenied = API.loadStore();
eq(storageDenied.status, "storage-error", "a storage read failure stays a storage failure");
eq(keepMem[API.STORAGE_KEY], rawGood, "a storage read failure does not rewrite the primary");
eq(keepMem[API.LAST_GOOD_KEY], rawGood, "a storage read failure does not remove last-good");
globalThis.localStorage.getItem = originalGet;

installMemoryStorage({});
API.loadStore();
assert(!API.getRecoveryState().cleanupPending, "a clean store clears the in-memory deletion flag");
const reloadMem = installMemoryStorage({
  [API.STORAGE_KEY]: JSON.stringify(API.emptyStore()),
  [API.LAST_GOOD_KEY]: rawGood,
  [API.CLEANUP_PENDING_KEY]: JSON.stringify({ version: 2, primaryCleared: true, quarantine: ["last-good", "corrupt"] })
});
const reloaded = API.loadStore();
assert(reloaded.recovery.cleanupPending === true, "incomplete deletion is still visible after reload");
eq(reloaded.store.purchases.length, 0, "reload does not resurrect quarantined purchases into the list");
const refused = API.restoreLastGood();
assert(!refused.ok && refused.code === "cleanup-pending", "quarantined last-good is not restored");
eq(reloadMem[API.LAST_GOOD_KEY], rawGood, "a refused restore leaves the quarantined payload untouched");
eq(JSON.parse(reloadMem[API.STORAGE_KEY]).purchases.length, 0, "a refused restore does not write last-good over the primary");
assert(!API.peekLastGood().ok && API.peekLastGood().code === "cleanup-pending", "quarantined last-good is not offered");
const retried = API.retryDeletionCleanup();
assert(retried.complete === true, "retry finishes the deletion when removal works");
assert(!reloadMem[API.LAST_GOOD_KEY] && !reloadMem[API.CLEANUP_PENDING_KEY], "successful cleanup removes the recovery copy and the marker");
const afterRetry = API.loadStore();
assert(afterRetry.recovery.cleanupPending === false, "a finished cleanup is not pending after reload");

const newerMem = installMemoryStorage({
  [API.STORAGE_KEY]: JSON.stringify(sampleStore([samplePurchase({ id: "after", shop: "Added After", notes: "synthetic" })])),
  [API.LAST_GOOD_KEY]: rawGood,
  [API.CLEANUP_PENDING_KEY]: JSON.stringify({ version: 2, primaryCleared: true, quarantine: ["last-good", "corrupt"] })
});
API.loadStore();
const keptNewer = API.retryDeletionCleanup();
assert(keptNewer.complete === true, "retry can finish cleanup without discarding a newer primary");
eq(JSON.parse(newerMem[API.STORAGE_KEY]).purchases[0].shop, "Added After", "retry leaves purchases saved after the primary was cleared");
assert(!newerMem[API.LAST_GOOD_KEY], "retry still removes the quarantined last-good");

console.log("\n=== Actual v6 application files ===\n");

const v6AppPath = join(SITE_ROOT, "tests/fixtures/v6/app.js");
const v6Bytes = readFileSync(v6AppPath);
eq(
  createHash("sha256").update(v6Bytes).digest("hex"),
  "b63e3b7cf02ee64d78626fb351ea01d9a1776f9b67f67f192fa4087b2eabe4c9",
  "vendored v6 app.js matches production commit 5b1b4af"
);
assert(!v6Bytes.includes("CLEANUP_PENDING_KEY"), "v6 app.js has no deletion-marker code");
assert(v6Bytes.includes("japan-tax-free-purchases-v1"), "v6 app.js uses the same primary key");
assert(!v6Bytes.includes("removeItem"), "v6 app.js never removes storage keys");

console.log("\n=== v6 use during incomplete deletion ===\n");

function v6WritePrimary(mem, purchases) {
  mem[API.STORAGE_KEY] = JSON.stringify({
    version: 2,
    purchases: purchases,
    departureDate: "",
    airport: "",
    checks: {},
    groupBy: "date"
  });
}

function quarantineSnapshot(mem) {
  return {
    last: mem[API.LAST_GOOD_KEY],
    corrupt: mem[API.CORRUPT_KEY],
    marker: mem[API.CLEANUP_PENDING_KEY]
  };
}

function assertStillQuarantined(mem, before, label) {
  eq(mem[API.LAST_GOOD_KEY], before.last, label + ": last-good bytes unchanged");
  eq(mem[API.CORRUPT_KEY], before.corrupt, label + ": corrupt bytes unchanged");
  eq(mem[API.CLEANUP_PENDING_KEY], before.marker, label + ": cleanup marker unchanged");
  const loaded = API.loadStore();
  assert(loaded.recovery.cleanupPending === true, label + ": v7 still sees incomplete deletion");
  assert(!JSON.stringify(loaded.store).includes("Quarantine Shop"), label + ": v7 primary does not gain the quarantined shop");
  const refused = API.restoreLastGood();
  assert(!refused.ok && refused.code === "cleanup-pending", label + ": restore stays refused");
  assert(API.peekLastGood().code === "cleanup-pending", label + ": last-good is not offered");
  eq(mem[API.LAST_GOOD_KEY], before.last, label + ": refused restore did not rewrite last-good");
}

const quarantinePurchase = samplePurchase({ id: "q-shop", shop: "Quarantine Shop", notes: "leftover" });
const keptPurchase = samplePurchase({ id: "kept", shop: "Kept Shop", notes: "primary" });
const qMem = installMemoryStorage({
  [API.STORAGE_KEY]: JSON.stringify(sampleStore([keptPurchase])),
  [API.LAST_GOOD_KEY]: JSON.stringify(sampleStore([quarantinePurchase])),
  [API.CORRUPT_KEY]: "{\"quarantine\":true}",
  [API.CLEANUP_PENDING_KEY]: JSON.stringify({ version: 2, primaryCleared: true, quarantine: ["last-good", "corrupt"] })
});
const qBefore = quarantineSnapshot(qMem);
API.loadStore();
assertStillQuarantined(qMem, qBefore, "open v7 with marker already set");
v6WritePrimary(qMem, [samplePurchase({ id: "kept", shop: "Kept Shop", notes: "edited on v6" })]);
assertStillQuarantined(qMem, qBefore, "v6 save of the primary list");
v6WritePrimary(qMem, []);
assertStillQuarantined(qMem, qBefore, "v6 clear-all");
v6WritePrimary(qMem, [samplePurchase({ id: "imp", shop: "Imported Shop", notes: "from file" })]);
assertStillQuarantined(qMem, qBefore, "v6 replace import");
eq(API.loadStore().store.purchases[0].shop, "Imported Shop", "v7 shows the primary list v6 imported");

I18N.setLang("zh");
assert(I18N.t("import.errorJson").includes("JSON"), "Chinese invalid-JSON error is localised");
assert(I18N.t("recovery.corrupt").includes("未有紀錄"), "Chinese recovery copy distinguishes a missing store");
I18N.setLang("en");
assert(/not valid JSON/i.test(I18N.t("import.errorJson")), "English invalid-JSON error is localised");
assert(/could not be read/i.test(I18N.t("recovery.corrupt")), "English recovery copy says the data could not be read");
assert(/not the same as having no records/i.test(I18N.t("recovery.storage")), "English storage failure is not described as an empty store");
assert(/changes made after that save/i.test(I18N.t("recovery.honest")), "English copy says restore can drop later edits");
I18N.setLang("zh");
assert(I18N.t("recovery.honest").includes("先改"), "Chinese copy says restore can drop later edits");
I18N.setLang("en");
assert(!/icloud|google drive|dropbox/i.test(I18N.t("recovery.honest") + I18N.t("backup.honest")), "honesty copy does not name a cloud drive");
I18N.setLang("zh");

console.log("\n=== Staging host guard ===\n");

const rootIndex = readFileSync(join(SITE_ROOT, "index.html"), "utf8");
assert(!rootIndex.includes("staging-uat.js") && !rootIndex.includes("staging/uat.js"), "root index.html does not load the staging script");
const rootApp = readFileSync(join(SITE_ROOT, "app.js"), "utf8");
assert(!rootApp.includes("staging-uat.js") && !rootApp.includes("staging/uat.js"), "root app.js does not load the staging script");

const stagingScript = join(SITE_ROOT, "staging", "uat.js");
const stagingBuild = join(SITE_ROOT, "staging", "build.mjs");
if (!existsSync(stagingScript) || !existsSync(stagingBuild)) {
  console.log("SKIP: staging/ is not in this tree. Host-guard and staging-build checks are omitted. Root HTML and app.js still must not load a staging script.");
} else {
  const STAGING = require(stagingScript);
  assert(STAGING.stagingHostAllowed("japan-tax-free-tracker.pages.dev") === true, "pages.dev project host is allowed");
  assert(STAGING.stagingHostAllowed("a1b2c3d4.japan-tax-free-tracker.pages.dev") === true, "pages.dev preview host is allowed");
  assert(STAGING.stagingHostAllowed("kevinmhc.github.io") === false, "production github.io host is refused");
  assert(STAGING.stagingHostAllowed("kevinmhc.github.io.") === false, "github.io host with a trailing dot is refused");
  assert(STAGING.stagingHostAllowed("other.github.io") === false, "other github.io hosts are refused");
  assert(STAGING.stagingHostAllowed("localhost") === false, "localhost is refused");
  assert(STAGING.stagingHostAllowed("127.0.0.1") === false, "loopback is refused");
  assert(STAGING.stagingHostAllowed("pages.dev") === false, "the bare pages.dev host is refused");
  assert(STAGING.stagingHostAllowed("evilpages.dev") === false, "a lookalike that does not end in .pages.dev is refused");
  assert(STAGING.stagingHostAllowed("preview.pages.dev.example.com") === false, "pages.dev must be the host suffix");
  assert(STAGING.stagingHostAllowed("") === false, "an empty hostname is refused");
  const stagingOut = mkdtempSync(join(tmpdir(), "jtf-staging-"));
  const built = spawnSync(process.execPath, [stagingBuild, stagingOut], { cwd: SITE_ROOT, encoding: "utf8" });
  assert(built.status === 0, "staging build exits 0: " + (built.stderr || built.stdout));
  const builtIndex = readFileSync(join(stagingOut, "index.html"), "utf8");
  assert(builtIndex.includes('<script src="staging-uat.js"></script>'), "publish copy injects the staging script");
  assert(existsSync(join(stagingOut, "staging-uat.js")), "publish copy includes the staging script file");
  assert(existsSync(join(stagingOut, "jtr-qr.png")), "publish copy includes the synthetic QR fixture");
  assert(existsSync(join(stagingOut, "receipt-parser.js")), "publish copy includes receipt-parser.js");
  assert(existsSync(join(stagingOut, "companion.js")) && existsSync(join(stagingOut, "companion.css")) && existsSync(join(stagingOut, "sw.js")), "publish copy includes companion assets and the service worker");
  const rootAfterBuild = readFileSync(join(SITE_ROOT, "index.html"), "utf8");
  assert(!rootAfterBuild.includes("staging-uat.js"), "the build does not modify the repository root index.html");
  rmSync(stagingOut, { recursive: true, force: true });
}

console.log("\n=== Static file checks ===\n");

const iconFiles = [
  ["apple-touch-icon.png", 180],
  ["icon-192.png", 192],
  ["icon-512.png", 512],
  ["favicon.png", 32]
];
for (const [name, dim] of iconFiles) {
  const path = join(SITE_ROOT, name);
  assert(existsSync(path) && statSync(path).size > 200, "icon shipped: " + name);
}
assert(existsSync(join(SITE_ROOT, "favicon.ico")), "favicon.ico shipped");
assert(existsSync(join(SITE_ROOT, "manifest.webmanifest")), "manifest.webmanifest shipped");
const manifest = JSON.parse(readFileSync(join(SITE_ROOT, "manifest.webmanifest"), "utf8"));
eq(manifest.name, "Japan Tax-Free Tracker", "manifest name");
eq(manifest.short_name, "Tax-Free", "manifest short_name");
eq(manifest.display, "standalone", "manifest display standalone");
assert(manifest.start_url === "./" && manifest.scope === "./", "manifest start_url and scope are relative");
assert(typeof manifest.theme_color === "string" && typeof manifest.background_color === "string", "manifest has theme and background colors");
assert(manifest.icons.some((i) => i.src === "icon-192.png") && manifest.icons.some((i) => i.src === "icon-512.png"), "manifest icons use relative png paths");
const shipped = ["index.html", "styles.css", "app.js", "operators-data.js", "i18n.js", "README.md"].map((f) =>
  readFileSync(join(SITE_ROOT, f), "utf8")
).join("\n");
assert(!shipped.includes("Uniqlo Shibuya"), "shipped files have no Uniqlo test data");
assert(!shipped.includes("Don Quijote Shinjuku"), "shipped files have no Donki test data");
assert(!shipped.includes("Edited in test"), "shipped files have no edit test notes");
assert(!/passport\s*(number|no\b|#)/i.test(shipped) || shipped.includes("Do not enter passport"), "no passport-number field; privacy note present");
assert(!shipped.includes('name="passport"') && !shipped.includes("id=\"passport\""), "no passport input");
assert(!/id="(card|bank|passport)/.test(shipped), "no card/bank/passport field ids");
assert(!shipped.includes('name="cardNumber"') && !shipped.includes('name="bank"'), "no card/bank field names");

const indexHtml = readFileSync(join(SITE_ROOT, "index.html"), "utf8");
assert(indexHtml.includes("styles.css?v=" + EXPECTED_ASSET_VERSION), "index cache-busts styles.css?v=" + EXPECTED_ASSET_VERSION);
assert(indexHtml.includes("app.js?v=" + EXPECTED_ASSET_VERSION), "index cache-busts app.js?v=" + EXPECTED_ASSET_VERSION);
assert(indexHtml.includes("operators-data.js?v=" + EXPECTED_ASSET_VERSION), "index cache-busts operators-data.js?v=" + EXPECTED_ASSET_VERSION);
assert(indexHtml.includes("i18n.js?v=" + EXPECTED_ASSET_VERSION), "index cache-busts i18n.js?v=" + EXPECTED_ASSET_VERSION);
assert(indexHtml.includes("jsqr.js?v=" + EXPECTED_ASSET_VERSION), "index cache-busts jsqr.js?v=" + EXPECTED_ASSET_VERSION);
assert(indexHtml.includes("receipt-parser.js?v=" + EXPECTED_ASSET_VERSION), "index cache-busts receipt-parser.js?v=" + EXPECTED_ASSET_VERSION);
assert(indexHtml.indexOf("receipt-parser.js?v=" + EXPECTED_ASSET_VERSION) < indexHtml.indexOf("companion.js?v=" + EXPECTED_ASSET_VERSION), "receipt parser loads before companion UI");
assert(indexHtml.includes('rel="apple-touch-icon"') && indexHtml.includes("apple-touch-icon.png"), "index links apple-touch-icon with a relative path");
assert(indexHtml.includes('rel="manifest"') && indexHtml.includes("manifest.webmanifest"), "index links manifest.webmanifest with a relative path");
assert(indexHtml.includes("apple-mobile-web-app-capable") && indexHtml.includes("apple-mobile-web-app-status-bar-style") && indexHtml.includes("apple-mobile-web-app-title"), "index has iOS web-app meta tags");
assert(indexHtml.includes("viewport-fit=cover"), "viewport includes viewport-fit=cover");
assert(indexHtml.includes('apple-mobile-web-app-status-bar-style" content="black-translucent"'), "status bar stays black-translucent now that padding clears the island");
const stylesCss = readFileSync(join(SITE_ROOT, "styles.css"), "utf8");
assert(stylesCss.includes("--safe-top") && stylesCss.includes("env(safe-area-inset-top"), "styles define --safe-top from env(safe-area-inset-top)");
assert(stylesCss.includes("calc(64px + var(--safe-top) + var(--staging-banner-h, 0px))"), "page top padding includes safe-area plus spacing");
assert(stylesCss.includes("calc(128px + var(--safe-bottom))"), "page bottom padding clears the tab bar plus safe area");
assert(stylesCss.includes("max(8px, calc(var(--safe-top) + 8px))"), "gear top includes safe-area plus spacing");
assert(stylesCss.includes("max(12px, calc(var(--safe-bottom) + 12px))"), "tab bar uses safe-area-inset-bottom plus spacing");
assert(stylesCss.includes("max(16px, calc(var(--safe-left) + 16px))") && stylesCss.includes("max(16px, calc(var(--safe-right) + 16px))"), "page and chrome pad left/right safe areas for landscape");
assert(stylesCss.includes("display-mode: standalone"), "styles handle display-mode standalone");
assert(stylesCss.includes("html.simulate-safe-area"), "styles expose a simulate-safe-area hook for tests");
assert(!indexHtml.includes("href=\"http") && !indexHtml.includes("href='/"), "icon and manifest hrefs are relative, not absolute");
assert(!indexHtml.includes("panel-list") && !indexHtml.includes("purchases.title"), "purchases tab no longer uses an outer list panel or a redundant title");
assert(!indexHtml.includes('class="hero"') && !indexHtml.includes("Tax-Free Tracker</h1>"), "index has no page header/hero");
assert(indexHtml.includes("離境清單") && indexHtml.includes("離境日期"), "index default Chinese uses 離境清單 and 離境日期");
assert(!indexHtml.includes("出發清單") && !indexHtml.includes("出發日期"), "index has no 出發清單 or 出發日期");
assert(!indexHtml.includes("tab-label-en"), "index tab labels are not bilingual");
assert(indexHtml.includes("data-tab-boot") || indexHtml.includes("stale cached app.js"), "index has tab failsafe for stale app.js");
assert(!indexHtml.includes("cdn.") && !indexHtml.includes("unpkg") && !indexHtml.includes("jsdelivr"), "no CDN script tags");


if (failures.length) {
  console.error(`\n${failures.length} unit or static test(s) failed.`);
  process.exit(1);
}

if (unitOnly) {
  console.log("\nUnit and static checks passed.");
  process.exit(0);
}

console.log("\n=== Browser tests ===\n");
mkdirSync(ARTIFACTS, { recursive: true });


const MIME = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".md": "text/markdown; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".ico": "image/x-icon",
  ".webmanifest": "application/manifest+json"
};

function startServer() {
  return new Promise((resolve) => {
    const server = createServer((req, res) => {
      const url = new URL(req.url, "http://127.0.0.1");
      let rel = decodeURIComponent(url.pathname);
      if (rel === "/") rel = "/index.html";
      rel = rel.replace(/^\/+/, "");
      const file = join(SITE_ROOT, rel);
      const rootPrefix = SITE_ROOT.endsWith("/") ? SITE_ROOT : SITE_ROOT + "/";
      if (file !== SITE_ROOT && !file.startsWith(rootPrefix)) {
        res.writeHead(403);
        res.end();
        return;
      }
      try {
        const body = readFileSync(file);
        res.writeHead(200, { "Content-Type": MIME[extname(file)] || "application/octet-stream" });
        res.end(body);
      } catch {
        res.writeHead(404);
        res.end("not found");
      }
    });
    server.listen(0, "127.0.0.1", () => {
      const { port } = server.address();
      resolve({ server, origin: `http://127.0.0.1:${port}` });
    });
  });
}

const consoleErrors = [];
const pageErrors = [];
const failedRequests = [];

const { server, origin } = await startServer();

const { chromium } = await import("playwright-core");
const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH || "/usr/bin/google-chrome",
  args: ["--no-sandbox", "--disable-dev-shm-usage", "--disable-gpu"]
});

async function openFullAdd(page) {
  if (await page.locator("#view-purchases").isVisible()) await page.click("#btn-add");
  else await page.click("#tab-quick");
  await page.waitForSelector("#view-quick:not([hidden])");
  const tools = page.locator("#q-tools");
  if (!(await tools.evaluate((node) => node.open))) await page.click("#q-tools > summary");
  await page.click('#q-tools [data-do="full"]');
  await page.waitForSelector("#sheet-root:not([hidden])");
}

async function openPurchaseEdit(page, card) {
  await card.click();
  await page.waitForSelector("#purchase-detail-root:not([hidden])");
  await page.click("#purchase-detail-edit");
  await page.waitForSelector("#sheet-root:not([hidden])");
}

async function newMobilePage(colorScheme) {
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 2,
    isMobile: true,
    hasTouch: true,
    colorScheme: colorScheme || "light",
    userAgent:
      "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1"
  });
  const page = await context.newPage();
  page.on("console", (msg) => {
    if (msg.type() === "error") consoleErrors.push(msg.text());
  });
  page.on("pageerror", (err) => pageErrors.push(String(err)));
  page.on("requestfailed", (req) => failedRequests.push(req.url() + " " + req.failure()?.errorText));
  page.on("request", (req) => {
    const u = req.url();
    if (!u.startsWith(origin) && !u.startsWith("data:") && !u.startsWith("blob:")) {
      failedRequests.push("UNEXPECTED_NETWORK " + u);
    }
  });
  return { context, page };
}

async function seedDemo(page) {
  await page.evaluate((key) => {
    const data = {
      version: 2,
      departureDate: "2026-12-20",
      airport: "kansai",
      checks: {},
      groupBy: "date",
      purchases: [
        {
          id: "demo-uniqlo",
          shop: "UNIQLO Shibuya",
          date: "2026-11-01",
          amount: 11000,
          tax: 1000,
          operator: "J-TaxRefund",
          operatorOther: "",
          registered: false,
          operatorDeadline: "2027-04-30",
          status: "not_registered",
          notes: "Keep bag sealed",
          trip: "Tokyo Dec 2026",
          scannedUrl: "https://j-taxrefund.com/r/demo",
          refundMethod: "card",
          feePercent: ""
        },
        {
          id: "demo-donki",
          shop: "Don Quijote Dotonbori",
          date: "2026-11-20",
          amount: 5400,
          tax: 400,
          operator: "Don Quijote/PPIH",
          operatorOther: "",
          registered: true,
          operatorDeadline: "",
          status: "registered",
          notes: "",
          trip: "Tokyo Dec 2026",
          scannedUrl: "",
          refundMethod: "cash",
          feePercent: ""
        }
      ]
    };
    localStorage.setItem(key, JSON.stringify(data));
  }, API.STORAGE_KEY);
  await page.reload({ waitUntil: "networkidle" });
}

async function shootViews(page, suffix) {
  const tail = suffix ? `-${suffix}` : "";
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.screenshot({ path: artifact(`v2-purchases${tail}.png`), fullPage: false });
  await page.click("#tab-operators");
  await page.waitForSelector("#view-operators:not([hidden])");
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.screenshot({ path: artifact(`v2-operators${tail}.png`), fullPage: false });
  await page.click("#tab-checklist");
  await page.waitForSelector("#view-checklist:not([hidden])");
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.screenshot({ path: artifact(`v2-checklist${tail}.png`), fullPage: false });
  await page.click("#tab-purchases");
  await page.waitForSelector("#view-purchases:not([hidden])");
  await openFullAdd(page);
  await page.screenshot({ path: artifact(`v2-add-form${tail}.png`), fullPage: false });
  await page.click("#btn-cancel");
  await page.waitForSelector("#sheet-root[hidden]", { state: "attached" });
  await page.click("#tab-purchases");
}

try {
  const { context, page } = await newMobilePage("light");

  await page.goto(origin + "/", { waitUntil: "networkidle" });
  const title = await page.title();
  assert(title.includes("免稅") || title.includes("Tax-Free"), "page title loads: " + title);
  assert(await page.locator(".hero").count() === 0, "page header / hero is removed");
  assert(await page.locator("h1:visible").count() === 0, "no large h1 title header");
  assert(await page.locator("#btn-settings").isVisible(), "settings gear is visible");
  const tabChecklist = await page.locator("#tab-checklist .tab-label").innerText();
  eq(tabChecklist.trim(), "離境清單", "default Chinese tab is 離境清單");
  assert(!tabChecklist.includes("出發清單"), "Chinese tab does not say 出發清單");
  assert(!tabChecklist.includes("Checklist"), "default UI is not bilingual on the checklist tab");
  assert(!(await page.locator("#tab-purchases").innerText()).includes("Purchases"), "purchases tab is not bilingual");

  const emptyVisible = await page.locator("#empty-state").isVisible();
  assert(emptyVisible, "empty state visible on first load (no baked-in data)");

  // Operators tab
  await page.click("#tab-operators");
  await page.waitForSelector("#view-operators:not([hidden])");
  assert(await page.locator("#view-purchases").isHidden(), "purchases view hidden on operators tab");
  const opCount = await page.locator(".operator-card").count();
  eq(opCount, OP.OPERATORS_COMPARISON.length, "all operator cards render");

  assert(await page.locator("#op-jump").count() === 1, "operators jump dropdown is present");
  const jumpValues = await page.locator("#op-jump option").evaluateAll((opts) => opts.map((o) => o.value));
  assert(jumpValues[0] === "", "dropdown starts with All (empty value)");
  requiredIds.forEach((id) => {
    assert(jumpValues.includes(id), "dropdown lists " + id);
  });
  const jumpLabel = await page.locator("#op-jump option").first().innerText();
  assert(jumpLabel.includes("全部") && !jumpLabel.includes("All"), "Chinese All option is 全部 only");
  const firstChips = await page.locator(".operator-card .op-chips").first().innerText();
  assert(firstChips.includes("開戶"), "Chinese chip label 開戶 is visible");
  assert(firstChips.includes("現金"), "Chinese chip label 現金 is visible");
  assert(firstChips.includes("卡費"), "Chinese chip label 卡費 is visible");
  assert(firstChips.includes("現金費"), "Chinese chip label 現金費 is visible");
  assert(/CVV/i.test(firstChips), "chip label CVV is visible");
  assert(!/Account/i.test(firstChips), "Chinese chips are not bilingual with Account");
  const firstDetails = page.locator(".operator-card").first().locator("details.op-details");
  assert(await firstDetails.count() === 1, "operator card has collapsible details");
  assert(await firstDetails.evaluate((d) => d.open) === false, "details start collapsed");
  await firstDetails.locator("summary").click();
  assert(await firstDetails.evaluate((d) => d.open) === true, "details open on tap");
  const detailText = await firstDetails.innerText();
  assert(detailText.includes("使唔使開戶"), "expanded details show 使唔使開戶");
  assert(detailText.includes("可唔可以退現金"), "expanded details show 可唔可以退現金");
  assert(detailText.includes("信用卡手續費"), "expanded details show 信用卡手續費");
  assert(detailText.includes("現金手續費"), "expanded details show 現金手續費");
  assert(detailText.includes("需唔需要 CVV"), "expanded details show CVV label");
  assert(detailText.includes("未確認") || (await page.locator("#operator-list").textContent()).includes("未確認"), "unconfirmed label appears");
  const researched = await page.locator("#op-researched").innerText();
  assert(researched.includes("2026"), "last researched date visible: " + researched);

  await page.selectOption("#op-jump", "pie-vat");
  await page.waitForFunction(() => document.querySelectorAll(".operator-card").length === 1);
  eq(await page.locator(".operator-card").count(), 1, "jump dropdown shows only the chosen card");
  assert((await page.locator(".operator-card").innerText()).includes("PIE VAT"), "jumped card is PIE VAT");
  const pieChips = await page.locator(".operator-card .op-chips").innerText();
  assert(pieChips.includes("唔得"), "Chinese PIE cash chip says 唔得");
  assert(!pieChips.includes("唔得現金"), "Chinese cash chip is not 唔得現金");
  await page.selectOption("#op-jump", "");
  await page.waitForFunction((n) => document.querySelectorAll(".operator-card").length === n, OP.OPERATORS_COMPARISON.length);
  eq(await page.locator(".operator-card").count(), OP.OPERATORS_COMPARISON.length, "All resets the dropdown filter");

  await page.screenshot({ path: artifact("operators-tab-screenshot.png"), fullPage: false });
  assert(existsSync(artifact("operators-tab-screenshot.png")), "operators screenshot written");

  await page.fill("#op-search", "PIE VAT");
  await page.waitForFunction(() => document.querySelectorAll(".operator-card").length === 1);
  eq(await page.locator(".operator-card").count(), 1, "search narrows to PIE VAT");
  const pieText = await page.locator(".operator-card").innerText();
  assert(pieText.includes("PIE VAT"), "filtered card is PIE VAT");

  await page.fill("#op-search", "");
  await page.waitForFunction((n) => document.querySelectorAll(".operator-card").length === n, OP.OPERATORS_COMPARISON.length);
  await page.click('.op-filter[data-filter="cash-yes"]');
  const cashCount = await page.locator(".operator-card").count();
  assert(cashCount > 0 && cashCount < OP.OPERATORS_COMPARISON.length, "cash filter reduces list: " + cashCount);
  const cashText = await page.locator("#operator-list").innerText();
  assert(cashText.includes("Cash Japan") || cashText.includes("J-TaxRefund"), "cash filter still shows a cash operator");

  await page.selectOption("#op-jump", "ocean");
  const oceanVisible = await page.locator(".operator-card").count();
  eq(oceanVisible, 0, "jump ANDs with the cash filter (Ocean has no cash)");
  await page.selectOption("#op-jump", "");
  await page.click('.op-filter[data-filter="all"]');
  await page.waitForFunction((n) => document.querySelectorAll(".operator-card").length === n, OP.OPERATORS_COMPARISON.length);

  await page.click("#tab-purchases");
  await page.waitForSelector("#view-purchases:not([hidden])");
  assert(await page.locator("#view-operators").isHidden(), "operators view hidden after returning");
  assert(await page.locator("#empty-state").isVisible(), "purchases empty state still visible");
  assert(await page.locator("#tab-checklist").count() === 1, "checklist tab exists");
  assert(await page.locator("#group-by").count() === 1, "group-by control exists");

  // Add first purchase
  await openFullAdd(page);
  assert(await page.locator("#btn-scan").isVisible(), "scan button is on the add form");
  await page.fill("#field-shop", "Uniqlo Shibuya");
  await page.fill("#field-date", "2026-11-01");
  await page.selectOption("#field-trip", { label: "＋ 新增行程" });
  await page.fill("#new-trip-name", "Tokyo Dec 2026");
  await page.fill("#field-amount", "11000");
  await page.click("#btn-tax-10");
  const taxVal = await page.inputValue("#field-tax");
  eq(taxVal, "1000", "10% helper filled tax = 1000");
  await page.selectOption("#field-operator", "J-TaxRefund");
  eq(await page.inputValue("#field-operator-deadline"), "2027-04-30", "J-TaxRefund auto-fills registration deadline");
  assert((await page.locator("#operator-info").innerText()).includes("j-taxrefund.com") || (await page.locator("#operator-info").innerText()).includes("Cash"), "operator info shows link or cash networks");
  await page.click("#registered-no");
  await page.fill("#field-operator-deadline", "2027-04-30");
  await page.selectOption("#field-refund-method", "card");
  await page.selectOption("#field-status", "not_registered");
  await page.fill("#field-notes", "Keep bag sealed");
  const preview = await page.locator("#customs-preview").innerText();
  assert(preview.includes("30") && (preview.includes("1月") || preview.toLowerCase().includes("jan") || preview.includes("2027")), "customs preview shows 30 Jan 2027: " + preview);
  const formBadge = (await page.locator("#estimate-box .est-badge").innerText()).trim();
  assert(formBadge.includes("¥900") && formBadge.includes("估計"), "form estimate badge is ¥900 估計: " + formBadge);
  assert(!/部分未確認|費用未確認|估計（|估計 ·/.test(formBadge), "form estimate badge is short: " + formBadge);
  const formNotes = await page.locator("#estimate-box .est-details").innerText();
  assert(/部分未確認|約/.test(formNotes), "form estimate details keep unconfirmed or approx notes: " + formNotes.replace(/\s+/g, " "));
  await page.click("#btn-save");
  await page.waitForSelector("#sheet-root[hidden]", { state: "attached" });

  const card1 = page.locator(".purchase-card").first();
  assert(await card1.isVisible(), "first purchase card visible");
  const card1Text = await card1.innerText();
  assert(card1Text.includes("Uniqlo Shibuya"), "card shows shop");
  assert(card1Text.includes("¥11,000") || card1Text.includes("¥11000"), "card shows amount");
  assert(card1Text.includes("2026"), "card shows purchase date");
  await card1.click();
  await page.waitForSelector("#purchase-detail-root:not([hidden])");
  const purchaseDetailText = await page.locator("#purchase-detail-body").innerText();
  assert(purchaseDetailText.includes("J-TaxRefund"), "details show operator");
  const cardBadge = (await page.locator("#purchase-detail-body .est-badge").innerText()).trim();
  assert(cardBadge.includes("¥900") && cardBadge.includes("估計"), "details badge is ¥900 估計: " + cardBadge);
  assert(!/部分未確認|費用未確認|估計（|估計 ·/.test(cardBadge), "details badge is short, no 部分未確認: " + cardBadge);
  const cardNotes = await page.locator("#purchase-detail-body .est-details").evaluate((n) => n.textContent || "");
  assert(/部分未確認|約/.test(cardNotes), "details estimate notes keep unconfirmed or approx notes: " + cardNotes.replace(/\s+/g, " "));
  await page.click("#purchase-detail-close");
  await page.waitForSelector("#purchase-detail-root[hidden]", { state: "attached" });
  const groupMeta = (await page.locator(".group-meta").first().innerText()).trim();
  assert(groupMeta.includes("估計") && !/部分未確認|費用未確認/.test(groupMeta), "group net summary is short: " + groupMeta);
  if (await page.locator("#compare-card .est-badge").count()) {
    const comparison = page.locator("#compare-card > details > summary");
    assert(!await page.locator("#compare-card .est-badge").first().isVisible(), "comparison starts collapsed");
    await comparison.click();
    const compareBadges = await page.locator("#compare-card .est-badge").allInnerTexts();
    for (const b of compareBadges) {
      assert(!/部分未確認|費用未確認|估計（/.test(b), "compare badge is short: " + b.trim());
      assert(b.includes("估計"), "compare badge includes 估計: " + b.trim());
    }
  }

  // QR photo → operator match (on-device). Fixture is committed; no runtime QR library.
  const qrPath = join(SITE_ROOT, "tests/fixtures/jtr-qr.png");
  assert(existsSync(qrPath) && statSync(qrPath).size > 200, "synthetic QR fixture is in the repo");
  await openFullAdd(page);
  await page.click("#btn-scan");
  await page.waitForSelector("#scan-root:not([hidden])");
  await page.setInputFiles("#scan-file", qrPath);
  await page.waitForFunction(() => {
    const status = document.getElementById("scan-status");
    const url = document.getElementById("field-scanned-url");
    return (url && url.value.indexOf("j-taxrefund.com") !== -1) || (status && !status.hidden && status.textContent.length > 0);
  }, null, { timeout: 15000 });
  const scanned = await page.inputValue("#field-scanned-url");
  assert(scanned.includes("j-taxrefund.com"), "scanned URL stored: " + scanned);
  eq(await page.inputValue("#field-operator"), "J-TaxRefund", "QR domain pre-selects J-TaxRefund");
  await page.click("#btn-cancel");
  await page.waitForSelector("#sheet-root[hidden]", { state: "attached" });

  // Add second purchase (8%, Other operator, different status)
  await openFullAdd(page);
  await page.fill("#field-shop", "Don Quijote Shinjuku");
  await page.fill("#field-date", "2026-11-20");
  await page.fill("#field-amount", "5400");
  await page.click("#btn-tax-8");
  eq(await page.inputValue("#field-tax"), "400", "8% helper filled tax = 400");
  await page.selectOption("#field-operator", "Other");
  await page.waitForSelector("#other-operator-field:not([hidden])");
  await page.fill("#field-operator-other", "Tourego");
  await page.click("#registered-yes");
  await page.selectOption("#field-status", "registered");
  await page.click("#btn-save");
  await page.waitForSelector("#sheet-root[hidden]", { state: "attached" });

  const cards = page.locator(".purchase-card");
  eq(await cards.count(), 2, "two purchase cards after add");

  const spent = await page.locator(".stat-card").first().innerText();
  assert(spent.includes("16,400") || spent.includes("16400"), "total spent 16400: " + spent.replace(/\s+/g, " "));
  const totalsText = await page.locator("#totals-section").innerText();
  assert(totalsText.includes("稅額（毛額）"), "totals label gross tax: " + totalsText.replace(/\s+/g, " "));
  assert(totalsText.includes("估計淨退稅"), "totals label estimated net");
  assert(totalsText.includes("已確認實收"), "totals label confirmed actual");
  assert(totalsText.includes("未記錄"), "confirmed actual is not recorded");
  eq(await page.locator("#compare-card").getAttribute("data-comparison"), "incomplete", "card versus cash is not a complete comparison");
  assert(totalsText.includes("唔係完整"), "Chinese disclosure says the comparison is incomplete");
  assert(totalsText.includes("未確認額外費用之前"), "Chinese partial figure is labelled before unconfirmed fees");
  assert(totalsText.includes("未計入"), "Chinese totals distinguish excluded transactions");

  const deadlineText = await page.locator("#deadline-list").innerText();
  assert(deadlineText.includes("Uniqlo"), "deadlines include Uniqlo customs");
  assert(deadlineText.includes("Don Quijote"), "deadlines include Don Quijote customs");

  await page.locator('input[name="group-by"][value="operator"]').click();
  eq(await page.locator(".purchase-card").count(), 2, "group by operator still shows both cards");
  assert(await page.locator(".purchase-group").count() >= 2, "group by operator creates groups");
  await page.locator('input[name="group-by"][value="date"]').click();

  await page.click("#tab-checklist");
  await page.waitForSelector("#view-checklist:not([hidden])");
  const checklistHeading = await page.locator("#view-checklist h2.section-label").innerText();
  eq(checklistHeading.trim(), "離境清單", "checklist heading is 離境清單");
  const dateLabel = await page.locator("#view-checklist .field-label").first().innerText();
  eq(dateLabel.trim(), "離境日期", "date label is 離境日期");
  assert(!(await page.locator("#view-checklist").innerText()).includes("出發清單"), "checklist view has no 出發清單");
  assert(!(await page.locator("#view-checklist").innerText()).includes("出發日期"), "checklist view has no 出發日期");
  await page.fill("#field-departure", "2026-12-20");
  await page.selectOption("#field-airport", "kansai");
  const checkText = await page.locator("#checklist-list").innerText();
  assert(checkText.includes("Visit Japan Web") || checkText.includes("海關"), "checklist reminds to do the customs kiosk / VJW");
  assert(checkText.includes("Uniqlo"), "checklist lists the unregistered Uniqlo purchase");
  assert(checkText.includes("離境當日") || checkText.includes("寄艙"), "checklist uses 離境 wording in the kiosk reminder");

  await page.click("#tab-purchases");
  await page.waitForSelector("#view-purchases:not([hidden])");

  await page.screenshot({ path: artifact("tracker-screenshot.png"), fullPage: true });
  assert(existsSync(artifact("tracker-screenshot.png")), "screenshot written");
  const shotSize = statSync(artifact("tracker-screenshot.png")).size;
  assert(shotSize > 10000, "screenshot has reasonable size: " + shotSize);

  // Edit first card: change status
  await openPurchaseEdit(page, cards.nth(1));
  const notesBefore = await page.inputValue("#field-notes");
  const deadlineBefore = await page.inputValue("#field-operator-deadline");
  await page.fill("#field-notes", (notesBefore ? notesBefore + " " : "") + "Edited in test");
  await page.click("#btn-save");
  await page.waitForSelector("#sheet-root[hidden]", { state: "attached" });
  await cards.nth(1).click();
  await page.waitForSelector("#purchase-detail-root:not([hidden])");
  const allCardsText = await page.locator("#purchase-detail-body").innerText();
  assert(allCardsText.includes("Edited in test"), "edit persisted in details");
  await page.click("#purchase-detail-close");
  // Re-open to confirm edit did not wipe an existing deadline blindly
  await openPurchaseEdit(page, cards.nth(1));
  const deadlineAfterOpen = await page.inputValue("#field-operator-deadline");
  // We don't require a particular value, only that opening edit doesn't throw
  assert(deadlineAfterOpen === deadlineBefore || deadlineAfterOpen === "2027-04-30" || deadlineAfterOpen === "", "opening edit keeps a deadline value: " + deadlineAfterOpen);
  await page.click("#btn-cancel");
  await page.waitForSelector("#sheet-root[hidden]", { state: "attached" });

  // Export (backup controls live in Settings)
  await page.click("#btn-settings");
  await page.waitForSelector("#view-settings:not([hidden])");
  assert(await page.locator("#btn-export").isVisible(), "export control is in settings");
  assert(await page.locator("#btn-import").isVisible(), "import control is in settings");
  assert(await page.locator("#lang-select").isVisible(), "language setting is visible");
  const honest = await page.locator("#backup-honest").innerText();
  assert(honest.length > 20, "settings explain that last-good is not a portable backup");
  assert(!/icloud|google drive|dropbox/i.test(honest), "settings do not name a cloud drive");
  const downloadPromise = page.waitForEvent("download");
  await page.click("#btn-export");
  const download = await downloadPromise;
  const exportPath = "/tmp/tax-free-export-test.json";
  await download.saveAs(exportPath);
  const exported = JSON.parse(readFileSync(exportPath, "utf8"));
  assert(Array.isArray(exported.purchases) && exported.purchases.length === 2, "export has 2 purchases");
  eq(exported.version, 2, "export is schema v2");
  assert(exported.uiLang === "zh" || exported.uiLang === "en", "export includes uiLang");
  assert(exported.purchases.every((p) => "refundMethod" in p && "trip" in p && "scannedUrl" in p), "export includes v2 purchase fields");

  await page.click("#btn-settings-done");
  await page.waitForSelector("#view-purchases:not([hidden])");

  // Delete one
  page.once("dialog", (d) => d.accept());
  const countBefore = await cards.count();
  await page.locator(".purchase-card").first().click();
  await page.waitForSelector("#purchase-detail-root:not([hidden])");
  await page.click("#purchase-detail-delete");
  await page.waitForFunction((n) => document.querySelectorAll(".purchase-card").length === n - 1, countBefore);
  eq(await page.locator(".purchase-card").count(), 1, "one card remains after delete");

  page.once("dialog", () => {});
  await page.setInputFiles("#import-file", exportPath);
  await page.waitForSelector("#import-modal:not([hidden])");
  await page.click("#btn-import-merge");
  await page.waitForSelector("#import-modal[hidden]", { state: "attached" });
  eq(await page.locator(".purchase-card").count(), 3, "merge added exported records (1 existing + 2 imported)");

  const badMessage = await new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error("bad import dialog did not appear")), 5000);
    page.once("dialog", async (dialog) => {
      clearTimeout(timer);
      const message = dialog.message();
      await dialog.accept();
      resolve(message);
    });
    page.setInputFiles("#import-file", {
      name: "bad.json",
      mimeType: "application/json",
      buffer: Buffer.from("{not json")
    }).catch(reject);
  });
  assert(/JSON/.test(badMessage), "bad import error is localised: " + badMessage);
  eq(await page.locator(".purchase-card").count(), 3, "failed import keeps the existing cards");

  await page.setInputFiles("#import-file", exportPath);
  await page.waitForSelector("#import-modal:not([hidden])");
  await page.click("#btn-import-replace");
  await page.waitForSelector("#import-confirm:not([hidden])");
  assert(await page.locator("#btn-import-export").isVisible(), "replace offers export before overwrite");
  await page.click("#btn-import-replace-confirm");
  await page.waitForFunction(() => document.querySelectorAll(".purchase-card").length === 2);
  eq(await page.locator(".purchase-card").count(), 2, "replace restored the 2 exported records");

  await page.evaluate((key) => localStorage.setItem(key, "zh"), "japan-tax-free-ui-lang");
  await page.click("#btn-settings");
  await page.waitForSelector("#view-settings:not([hidden])");
  await page.click("#btn-clear");
  await page.waitForSelector("#clear-modal:not([hidden])");
  assert(await page.locator("#btn-clear-confirm").isDisabled(), "clear waits for acknowledgement");
  await page.check("#clear-ack");
  await page.click("#btn-clear-confirm");
  await page.waitForSelector("#clear-modal[hidden]", { state: "attached" });
  await page.click("#btn-settings-done");
  await page.waitForSelector("#view-purchases:not([hidden])");
  await page.waitForSelector("#empty-state:not([hidden])");
  assert(await page.locator("#empty-state").isVisible(), "empty after clear all");
  eq(await page.locator(".purchase-card").count(), 0, "no cards after clear");

  const stored = await page.evaluate((key) => localStorage.getItem(key), API.STORAGE_KEY);
  const parsed = stored ? JSON.parse(stored) : { purchases: [] };
  eq(parsed.purchases.length, 0, "localStorage has no purchases after clear");
  const langLeft = await page.evaluate((key) => localStorage.getItem(key), "japan-tax-free-ui-lang");
  eq(langLeft, "zh", "clear keeps the language preference");
  const lastLeft = await page.evaluate((key) => localStorage.getItem(key), API.LAST_GOOD_KEY);
  assert(!lastLeft, "clear removes the last-good copy");
  const corruptLeft = await page.evaluate((key) => localStorage.getItem(key), API.CORRUPT_KEY);
  assert(!corruptLeft, "clear removes the corrupt copy");

  assert(pageErrors.length === 0, "no page JS errors: " + JSON.stringify(pageErrors));
  assert(consoleErrors.length === 0, "no console errors: " + JSON.stringify(consoleErrors));
  const unexpected = failedRequests.filter((u) => u.includes("UNEXPECTED_NETWORK"));
  assert(unexpected.length === 0, "no unexpected network requests: " + JSON.stringify(unexpected));

  // Language switch + v3 screenshots
  await seedDemo(page);
  // Default Chinese operators
  await page.click("#tab-operators");
  await page.waitForSelector("#view-operators:not([hidden])");
  await page.locator(".operator-card").first().evaluate((node) => node.scrollIntoView({ block: "center" }));
  await page.waitForTimeout(200);
  await page.screenshot({ path: artifact("v3-zh.png"), fullPage: false });

  await page.click("#btn-settings");
  await page.waitForSelector("#view-settings:not([hidden])");
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(200);
  await page.screenshot({ path: artifact("v3-settings.png"), fullPage: false });

  await page.check("input[name='ui-lang'][value='en']");
  await page.waitForFunction(() => document.documentElement.lang === "en");
  const enTitle = await page.title();
  assert(enTitle.includes("Tax-Free"), "English title after language switch: " + enTitle);
  await page.click("#btn-settings-done");
  await page.click("#tab-checklist");
  await page.waitForSelector("#view-checklist:not([hidden])");
  const enChecklist = await page.locator("#view-checklist").innerText();
  assert(/departure checklist/i.test(enChecklist), "English checklist heading is Departure checklist");
  assert(/departure date/i.test(enChecklist), "English date label is Departure date");
  assert(!enChecklist.includes("離境清單"), "English UI does not keep 離境清單");
  eq((await page.locator("#tab-checklist .tab-label").innerText()).trim(), "Checklist", "English tab label is Checklist");

  await page.click("#tab-purchases");
  await page.waitForSelector("#view-purchases:not([hidden])");
  const enTotals = await page.locator("#totals-section").innerText();
  assert(/gross tax/i.test(enTotals), "English totals say gross tax");
  assert(/confirmed actual/i.test(enTotals), "English totals say confirmed actual");
  assert(/not recorded/i.test(enTotals), "English confirmed actual is not recorded");
  assert(/not a complete/i.test(enTotals), "English comparison is not described as complete");
  assert(/before unconfirmed additional fees/i.test(enTotals), "English partial figure is labelled before unconfirmed fees");
  assert(/excluded/i.test(enTotals), "English totals distinguish excluded transactions");
  await page.locator(".purchase-card").filter({ hasText: "UNIQLO" }).click();
  await page.waitForSelector("#purchase-detail-root:not([hidden])");
  const enBadge = (await page.locator("#purchase-detail-body .est-badge").innerText()).trim();
  assert(/estimate/i.test(enBadge) && enBadge.includes("¥900"), "English details badge is ¥900 Estimate: " + enBadge);
  assert(!/partly unconfirmed|fee unknown|Estimate \(/i.test(enBadge), "English details badge is short: " + enBadge);
  const enNotes = await page.locator("#purchase-detail-body .est-details").evaluate((n) => n.textContent || "");
  assert(/partly unconfirmed|approx|about|~/i.test(enNotes), "English estimate details keep unconfirmed or approx notes: " + enNotes.replace(/\s+/g, " "));
  await page.click("#purchase-detail-close");
  await page.locator(".purchase-card").filter({ hasText: "Don Quijote" }).click();
  await page.waitForSelector("#purchase-detail-root:not([hidden])");
  const donkiBadge = (await page.locator("#purchase-detail-body .est-badge").innerText()).trim();
  eq(donkiBadge, "Pending", "English unknown-fee badge is Pending, never ¥0");
  assert(!/¥0|^0$|fee unknown|partly unconfirmed/i.test(donkiBadge), "English unknown-fee badge has no zero or long qualifier");
  const donkiNotes = await page.locator("#purchase-detail-body .est-details").evaluate((n) => n.textContent || "");
  assert(/unknown/i.test(donkiNotes), "English unknown-fee details mention the unknown fee: " + donkiNotes.replace(/\s+/g, " "));
  await page.click("#purchase-detail-close");

  await page.click("#tab-operators");
  await page.waitForSelector("#view-operators:not([hidden])");
  const enChips = await page.locator(".operator-card .op-chips").first().innerText();
  assert(/account/i.test(enChips), "English chip label Account is visible");
  assert(/card fee/i.test(enChips), "English chip label Card fee is visible");
  assert(!enChips.includes("開戶"), "English chips are not bilingual with 開戶");
  const enJump = await page.locator("#op-jump option").first().innerText();
  assert(enJump.trim() === "All", "English All option is All");
  await page.locator(".operator-card").first().evaluate((node) => node.scrollIntoView({ block: "center" }));
  await page.waitForTimeout(200);
  await page.screenshot({ path: artifact("v3-en.png"), fullPage: false });
  await context.close();

  const recovery = await newMobilePage("light");
  await recovery.page.goto(origin + "/", { waitUntil: "networkidle" });
  await recovery.page.evaluate((keys) => {
    const lastGood = {
      version: 2,
      departureDate: "",
      airport: "",
      checks: {},
      groupBy: "date",
      purchases: [{
        id: "sample-1",
        shop: "Sample Shop",
        date: "2026-11-01",
        amount: 11000,
        tax: 1000,
        operator: "J-TaxRefund",
        operatorOther: "",
        registered: false,
        operatorDeadline: "",
        status: "not_registered",
        notes: "synthetic",
        trip: "",
        scannedUrl: "",
        refundMethod: "card",
        feePercent: ""
      }]
    };
    localStorage.setItem(keys.last, JSON.stringify(lastGood));
    localStorage.setItem(keys.primary, "{not-json");
    localStorage.setItem("japan-tax-free-ui-lang", "zh");
  }, { primary: API.STORAGE_KEY, last: API.LAST_GOOD_KEY });
  await recovery.page.reload({ waitUntil: "networkidle" });
  assert(await recovery.page.locator("#recovery-banner").isVisible(), "recovery banner is visible for a corrupt store");
  assert(await recovery.page.locator("#empty-state").isHidden(), "a corrupt store is not shown as an ordinary empty list");
  await recovery.page.click("#btn-recovery-open");
  await recovery.page.waitForSelector("#recovery-modal:not([hidden])");
  const zhDetail = await recovery.page.locator("#recovery-detail").innerText();
  assert(zhDetail.includes("未有紀錄"), "Chinese recovery copy distinguishes a missing store: " + zhDetail);
  const zhHonest = await recovery.page.locator("#recovery-honest").innerText();
  assert(!/icloud|google drive|dropbox/i.test(zhHonest), "recovery dialog does not name a cloud drive");
  await recovery.page.screenshot({ path: artifact("recovery-zh.png"), fullPage: false });
  await recovery.page.evaluate(() => window.TaxFreeTracker.applyLanguage("en"));
  const enDetail = await recovery.page.locator("#recovery-detail").innerText();
  assert(/could not be read/i.test(enDetail), "English recovery copy says the data could not be read: " + enDetail);
  await recovery.page.screenshot({ path: artifact("recovery-en.png"), fullPage: false });
  await recovery.page.click("#btn-recovery-restore");
  await recovery.page.waitForSelector("#recovery-modal[hidden]", { state: "attached" });
  await recovery.page.waitForSelector(".purchase-card");
  assert((await recovery.page.locator(".purchase-card").innerText()).includes("Sample Shop"), "restore shows the synthetic last-good shop");

  await recovery.page.evaluate((key) => {
    localStorage.setItem(key, JSON.stringify({
      version: 2,
      purchases: [
        {
          id: "sample-1",
          shop: "Sample Shop",
          date: "2026-11-01",
          amount: 11000,
          tax: 1000,
          operator: "J-TaxRefund",
          operatorOther: "",
          registered: false,
          operatorDeadline: "",
          status: "not_registered",
          notes: "",
          trip: "",
          scannedUrl: "",
          refundMethod: "card",
          feePercent: ""
        },
        { shop: "" }
      ],
      departureDate: "",
      airport: "",
      checks: {},
      groupBy: "date"
    }));
  }, API.STORAGE_KEY);
  await recovery.page.reload({ waitUntil: "networkidle" });
  assert(await recovery.page.locator("#recovery-banner").isVisible(), "partial corruption shows the banner");
  const partialText = await recovery.page.locator("#recovery-banner").innerText();
  assert(partialText.includes("1"), "partial banner discloses a count: " + partialText);
  await recovery.page.click("#btn-add");
  assert(await recovery.page.locator("#sheet-root").isHidden(), "add does not open the form during recovery");
  assert(await recovery.page.locator("#view-quick").isHidden(), "add does not open Quick Add during recovery");
  await recovery.page.check("#recovery-ack");
  await recovery.page.click("#btn-recovery-keep");
  await recovery.page.waitForSelector(".purchase-card");
  eq(await recovery.page.locator(".purchase-card").count(), 1, "acknowledged keep leaves the readable synthetic row");

  await recovery.page.evaluate((key) => {
    const orig = localStorage.setItem.bind(localStorage);
    localStorage.setItem = function (name, value) {
      if (name === key) throw new Error("quota");
      return orig(name, value);
    };
  }, API.STORAGE_KEY);
  await openFullAdd(recovery.page);
  await recovery.page.fill("#field-shop", "Should Not Persist");
  await recovery.page.fill("#field-date", "2026-11-02");
  await recovery.page.fill("#field-amount", "11000");
  await recovery.page.fill("#field-tax", "1000");
  await recovery.page.selectOption("#field-operator", "J-TaxRefund");
  await recovery.page.click("#btn-save");
  assert(await recovery.page.locator("#save-error").isVisible(), "failed save shows an error");
  assert(!(await recovery.page.locator("#purchase-list").innerText()).includes("Should Not Persist"), "failed save does not leave the new row on screen");
  const stillStored = await recovery.page.evaluate((key) => localStorage.getItem(key), API.STORAGE_KEY);
  assert(!String(stillStored).includes("Should Not Persist"), "failed save does not write the new row");
  await recovery.page.click("#btn-cancel");
  await recovery.page.waitForSelector("#sheet-root[hidden]", { state: "attached" });
  await recovery.page.evaluate(() => window.scrollTo(0, 0));
  await recovery.page.screenshot({ path: artifact("recovery-save-error.png"), fullPage: false });
  await recovery.context.close();

  const cleanup = await newMobilePage("light");
  await cleanup.page.goto(origin + "/", { waitUntil: "networkidle" });
  await cleanup.page.evaluate((keys) => {
    const purchase = {
      id: "sample-1",
      shop: "Sample Shop",
      date: "2026-11-01",
      amount: 11000,
      tax: 1000,
      operator: "J-TaxRefund",
      operatorOther: "",
      registered: false,
      operatorDeadline: "",
      status: "not_registered",
      notes: "synthetic",
      trip: "",
      scannedUrl: "",
      refundMethod: "card",
      feePercent: ""
    };
    const store = { version: 2, purchases: [purchase], departureDate: "", airport: "", checks: {}, groupBy: "date" };
    localStorage.setItem(keys.primary, JSON.stringify(store));
    localStorage.setItem(keys.last, JSON.stringify(store));
  }, { primary: API.STORAGE_KEY, last: API.LAST_GOOD_KEY });
  await cleanup.page.reload({ waitUntil: "networkidle" });
  await cleanup.page.evaluate((lastKey) => {
    const origRemove = localStorage.removeItem.bind(localStorage);
    localStorage.removeItem = function (name) {
      if (name === lastKey) throw new Error("remove-failed");
      return origRemove(name);
    };
  }, API.LAST_GOOD_KEY);
  await cleanup.page.click("#btn-settings");
  await cleanup.page.waitForSelector("#view-settings:not([hidden])");
  await cleanup.page.click("#btn-clear");
  await cleanup.page.waitForSelector("#clear-modal:not([hidden])");
  await cleanup.page.check("#clear-ack");
  await cleanup.page.click("#btn-clear-confirm");
  const incompleteText = await cleanup.page.locator("#clear-result").innerText();
  assert(/尚未完成|not complete/i.test(incompleteText), "clear tells the user deletion is not complete: " + incompleteText);
  await cleanup.page.reload({ waitUntil: "networkidle" });
  assert(await cleanup.page.locator("#cleanup-banner").isVisible(), "incomplete deletion banner is still visible after reload");
  assert(!(await cleanup.page.locator("#purchase-list").innerText()).includes("Sample Shop"), "reload does not show the quarantined shop");
  assert(await cleanup.page.locator("#recovery-modal").isHidden(), "quarantined data does not open the restore dialog");
  await cleanup.page.click("#btn-cleanup-retry");
  await cleanup.page.waitForSelector("#cleanup-banner[hidden]", { state: "attached" });
  const leftLast = await cleanup.page.evaluate((key) => localStorage.getItem(key), API.LAST_GOOD_KEY);
  const leftMarker = await cleanup.page.evaluate((key) => localStorage.getItem(key), API.CLEANUP_PENDING_KEY);
  assert(!leftLast && !leftMarker, "retry removes the recovery copy and the marker");
  await cleanup.context.close();

  const v6PageUrl = origin + "/tests/fixtures/v6/index.html";
  const round = await newMobilePage("light");
  async function editNotes(page, notes) {
    if (await page.locator("#purchase-detail-root").count()) {
      await page.locator(".purchase-card").first().click();
      await page.waitForSelector("#purchase-detail-root:not([hidden])");
      await page.click("#purchase-detail-edit");
    } else {
      await page.locator(".purchase-card button[data-action='edit']").first().click();
    }
    await page.waitForSelector("#sheet-root:not([hidden])");
    await page.fill("#field-notes", notes);
    await page.click("#btn-save");
    await page.waitForSelector("#sheet-root[hidden]", { state: "attached" });
  }
  await round.page.goto(v6PageUrl, { waitUntil: "networkidle" });
  await round.page.evaluate((key) => {
    localStorage.clear();
    localStorage.setItem(key, JSON.stringify({
      version: 2,
      purchases: [{
        id: "sample-1",
        shop: "Sample Shop",
        date: "2026-11-01",
        amount: 11000,
        tax: 1000,
        operator: "J-TaxRefund",
        operatorOther: "",
        registered: false,
        operatorDeadline: "",
        status: "not_registered",
        notes: "from v6",
        trip: "",
        scannedUrl: "",
        refundMethod: "card",
        feePercent: ""
      }],
      departureDate: "",
      airport: "",
      checks: {},
      groupBy: "date"
    }));
  }, API.STORAGE_KEY);
  await round.page.reload({ waitUntil: "networkidle" });
  assert((await round.page.locator("#purchase-list").innerText()).includes("from v6"), "v6 application shows the synthetic record");
  await editNotes(round.page, "from v6 again");
  await round.page.goto(origin + "/", { waitUntil: "networkidle" });
  await round.page.locator(".purchase-card").first().click();
  await round.page.waitForSelector("#purchase-detail-root:not([hidden])");
  assert((await round.page.locator("#purchase-detail-body").innerText()).includes("from v6 again"), "v7 reads the record saved by the v6 application");
  await round.page.click("#purchase-detail-close");
  await editNotes(round.page, "from v7");
  const sideKeys = await round.page.evaluate((key) => localStorage.getItem(key), API.LAST_GOOD_KEY);
  assert(sideKeys && sideKeys.includes("from v7"), "v7 wrote a last-good copy");
  await round.page.goto(v6PageUrl, { waitUntil: "networkidle" });
  const v6AfterV7 = await round.page.locator("#purchase-list").innerText();
  assert(v6AfterV7.includes("from v7"), "v6 application reads the record saved by v7");
  assert(!v6AfterV7.includes("from v6 again"), "v6 does not resurrect the older note");
  eq(await round.page.locator(".purchase-card").count(), 1, "v6 shows one card, not the last-good key as a second record");
  await round.page.evaluate((keys) => {
    localStorage.setItem(keys.last, JSON.stringify({
      version: 2,
      purchases: [{
        id: "other",
        shop: "Quarantine Shop",
        date: "2026-11-01",
        amount: 11000,
        tax: 1000,
        operator: "J-TaxRefund",
        operatorOther: "",
        registered: false,
        operatorDeadline: "",
        status: "not_registered",
        notes: "should not appear",
        trip: "",
        scannedUrl: "",
        refundMethod: "card",
        feePercent: ""
      }],
      departureDate: "",
      airport: "",
      checks: {},
      groupBy: "date"
    }));
    localStorage.setItem(keys.marker, JSON.stringify({ version: 2, primaryCleared: true }));
  }, { last: API.LAST_GOOD_KEY, marker: API.CLEANUP_PENDING_KEY });
  await round.page.reload({ waitUntil: "networkidle" });
  const v6Ignored = await round.page.locator("#purchase-list").innerText();
  assert(v6Ignored.includes("from v7") && !v6Ignored.includes("Quarantine Shop"), "v6 ignores last-good and the deletion marker");
  await editNotes(round.page, "from v6 return");
  await round.page.goto(origin + "/", { waitUntil: "networkidle" });
  await round.page.locator(".purchase-card").first().click();
  await round.page.waitForSelector("#purchase-detail-root:not([hidden])");
  assert((await round.page.locator("#purchase-detail-body").innerText()).includes("from v6 return"), "v7 reads the record the v6 application saved on the way back");
  await round.page.click("#purchase-detail-close");
  await round.context.close();

  const during = await newMobilePage("light");
  const quarantineStore = {
    version: 2,
    purchases: [{
      id: "q-shop",
      shop: "Quarantine Shop",
      date: "2026-11-01",
      amount: 11000,
      tax: 1000,
      operator: "J-TaxRefund",
      operatorOther: "",
      registered: false,
      operatorDeadline: "",
      status: "not_registered",
      notes: "leftover",
      trip: "",
      scannedUrl: "",
      refundMethod: "card",
      feePercent: ""
    }],
    departureDate: "",
    airport: "",
    checks: {},
    groupBy: "date"
  };
  const keptStore = {
    version: 2,
    purchases: [{
      id: "kept",
      shop: "Kept Shop",
      date: "2026-11-02",
      amount: 11000,
      tax: 1000,
      operator: "J-TaxRefund",
      operatorOther: "",
      registered: false,
      operatorDeadline: "",
      status: "not_registered",
      notes: "primary",
      trip: "",
      scannedUrl: "",
      refundMethod: "card",
      feePercent: ""
    }],
    departureDate: "",
    airport: "",
    checks: {},
    groupBy: "date"
  };
  await during.page.goto(v6PageUrl, { waitUntil: "networkidle" });
  await during.page.evaluate((keys) => {
    localStorage.clear();
    localStorage.setItem(keys.primary, JSON.stringify(keys.kept));
    localStorage.setItem(keys.last, JSON.stringify(keys.quarantine));
    localStorage.setItem(keys.corrupt, "{\"quarantine\":true}");
    localStorage.setItem(keys.marker, JSON.stringify({ version: 2, primaryCleared: true, quarantine: ["last-good", "corrupt"] }));
  }, {
    primary: API.STORAGE_KEY,
    last: API.LAST_GOOD_KEY,
    corrupt: API.CORRUPT_KEY,
    marker: API.CLEANUP_PENDING_KEY,
    kept: keptStore,
    quarantine: quarantineStore
  });
  await during.page.reload({ waitUntil: "networkidle" });
  const v6View = await during.page.locator("#purchase-list").innerText();
  assert(v6View.includes("Kept Shop") && !v6View.includes("Quarantine Shop"), "v6 shows the primary list and not the quarantined shop");
  await editNotes(during.page, "edited on v6");
  assert((await during.page.locator("#purchase-list").innerText()).includes("edited on v6"), "v6 save keeps the edited primary note");
  during.page.once("dialog", (dialog) => dialog.accept());
  await during.page.click("#btn-settings");
  await during.page.waitForSelector("#view-settings:not([hidden])");
  await during.page.click("#btn-clear");
  await during.page.click("#btn-settings-done");
  await during.page.waitForSelector("#view-purchases:not([hidden])");
  await during.page.waitForSelector("#empty-state:not([hidden])");
  eq(await during.page.locator(".purchase-card").count(), 0, "v6 clear empties the primary list");
  await during.page.click("#btn-settings");
  await during.page.waitForSelector("#view-settings:not([hidden])");
  await during.page.setInputFiles("#import-file", {
    name: "synthetic.json",
    mimeType: "application/json",
    buffer: Buffer.from(JSON.stringify({
      version: 2,
      purchases: [{
        id: "imp",
        shop: "Imported Shop",
        date: "2026-11-03",
        amount: 11000,
        tax: 1000,
        operator: "J-TaxRefund",
        operatorOther: "",
        registered: false,
        operatorDeadline: "",
        status: "not_registered",
        notes: "from file",
        trip: "",
        scannedUrl: "",
        refundMethod: "card",
        feePercent: ""
      }]
    }))
  });
  await during.page.waitForSelector("#import-modal:not([hidden])");
  during.page.once("dialog", (dialog) => dialog.accept());
  await during.page.click("#btn-import-replace");
  await during.page.waitForFunction(() => {
    const list = document.getElementById("purchase-list");
    return list && list.textContent.indexOf("Imported Shop") !== -1;
  });
  const sideBeforeReturn = await during.page.evaluate((keys) => ({
    last: localStorage.getItem(keys.last),
    corrupt: localStorage.getItem(keys.corrupt),
    marker: localStorage.getItem(keys.marker)
  }), { last: API.LAST_GOOD_KEY, corrupt: API.CORRUPT_KEY, marker: API.CLEANUP_PENDING_KEY });
  assert(sideBeforeReturn.last.includes("Quarantine Shop"), "v6 import left the quarantined last-good in place");
  assert(sideBeforeReturn.corrupt === "{\"quarantine\":true}", "v6 import left the corrupt copy in place");
  assert(sideBeforeReturn.marker && sideBeforeReturn.marker.includes("primaryCleared"), "v6 import left the cleanup marker in place");
  await during.page.goto(origin + "/", { waitUntil: "networkidle" });
  const v7After = await during.page.locator("#purchase-list").innerText();
  assert(v7After.includes("Imported Shop") && !v7After.includes("Quarantine Shop"), "v7 shows the imported primary list and not the quarantined shop");
  assert(await during.page.locator("#cleanup-banner").isVisible(), "v7 still shows the incomplete-deletion banner after v6 use");
  assert(await during.page.locator("#recovery-modal").isHidden(), "v7 does not offer the restore dialog for the quarantined copy");
  const offer = await during.page.evaluate(() => {
    const api = window.TaxFreeTracker;
    return { restore: api.restoreLastGood(), peek: api.peekLastGood() };
  });
  assert(offer.restore && offer.restore.ok === false && offer.restore.code === "cleanup-pending", "v7 restore stays refused after v6 edit, clear, and import");
  assert(offer.peek && offer.peek.code === "cleanup-pending", "v7 does not offer last-good after v6 edit, clear, and import");
  const sideAfter = await during.page.evaluate((keys) => ({
    primary: localStorage.getItem(keys.primary),
    last: localStorage.getItem(keys.last)
  }), { primary: API.STORAGE_KEY, last: API.LAST_GOOD_KEY });
  assert(!sideAfter.primary.includes("Quarantine Shop"), "v7 did not copy the quarantined shop onto the primary list");
  assert(sideAfter.last.includes("Quarantine Shop"), "the quarantined last-good payload is still the leftover copy");
  await during.context.close();

  // Flattened purchases screenshots (light + dark, default Chinese) and gear close-ups
  for (const scheme of ["light", "dark"]) {
    const shot = await newMobilePage(scheme);
    await shot.page.goto(origin + "/", { waitUntil: "networkidle" });
    await shot.page.evaluate((key) => {
      localStorage.setItem(key, JSON.stringify({
        version: 2,
        departureDate: "2026-12-20",
        airport: "kansai",
        checks: {},
        groupBy: "date",
        purchases: [{
          id: "demo-uniqlo",
          shop: "UNIQLO Shibuya",
          date: "2026-11-01",
          amount: 11960,
          tax: 1087,
          operator: "J-TaxRefund",
          operatorOther: "",
          registered: false,
          operatorDeadline: "2027-04-30",
          status: "not_registered",
          notes: "",
          trip: "",
          scannedUrl: "",
          refundMethod: "card",
          feePercent: ""
        }]
      }));
    }, API.STORAGE_KEY);
    await shot.page.reload({ waitUntil: "networkidle" });
    await shot.page.locator(".list-toolbar").evaluate((n) => n.scrollIntoView({ block: "start" }));
    await shot.page.waitForTimeout(200);
    if (scheme === "dark") {
      assert(await shot.page.locator(".purchase-group").count() >= 1, "dark purchases has section headers, not nested group cards");
      assert(await shot.page.locator(".panel-list").count() === 0, "dark purchases has no outer list panel");
    }
    await shot.page.screenshot({ path: artifact(`v4-purchases-${scheme}.png`), fullPage: false });
    await shot.page.locator("#btn-settings").screenshot({ path: artifact(`v4-gear-${scheme}.png`) });
    await shot.context.close();
  }

  // Home Screen standalone safe-area: iPhone Pro 402x874 with forced insets
  const safeCtx = await browser.newContext({
    viewport: { width: 402, height: 874 },
    deviceScaleFactor: 3,
    isMobile: true,
    hasTouch: true,
    colorScheme: "dark",
    userAgent:
      "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1"
  });
  const safePage = await safeCtx.newPage();
  await safePage.goto(origin + "/", { waitUntil: "networkidle" });
  await safePage.evaluate((key) => {
    localStorage.setItem(key, JSON.stringify({
      version: 2,
      departureDate: "2026-12-20",
      airport: "kansai",
      checks: {},
      groupBy: "date",
      purchases: [{
        id: "demo-uniqlo",
        shop: "UNIQLO Shibuya",
        date: "2026-11-01",
        amount: 11960,
        tax: 1087,
        operator: "J-TaxRefund",
        operatorOther: "",
        registered: false,
        operatorDeadline: "2027-04-30",
        status: "not_registered",
        notes: "",
        trip: "",
        scannedUrl: "",
        refundMethod: "card",
        feePercent: ""
      }]
    }));
    document.documentElement.classList.add("simulate-safe-area");
  }, API.STORAGE_KEY);
  await safePage.reload({ waitUntil: "networkidle" });
  await safePage.evaluate(() => {
    document.documentElement.classList.add("simulate-safe-area");
    window.scrollTo(0, 0);
  });
  await safePage.waitForTimeout(200);

  const metrics = await safePage.evaluate(() => {
    const gear = document.getElementById("btn-settings").getBoundingClientRect();
    const banner = document.querySelector(".banner");
    const first = (banner || document.querySelector(".page")).getBoundingClientRect();
    const tabs = document.querySelector(".tab-bar").getBoundingClientRect();
    const csPage = getComputedStyle(document.querySelector(".page"));
    const csGear = getComputedStyle(document.getElementById("btn-settings"));
    return {
      gearTop: gear.top,
      gearRight: gear.right,
      firstTop: first.top,
      bannerText: banner ? banner.textContent.trim().slice(0, 20) : "",
      tabBottom: tabs.bottom,
      viewportHeight: window.innerHeight,
      pagePadTop: csPage.paddingTop,
      gearTopCss: csGear.top
    };
  });
  const SAFE_TOP = 62;
  const SAFE_BOTTOM = 34;
  assert(metrics.gearTop >= SAFE_TOP + 8 - 0.5, "gear sits below the simulated status bar: " + metrics.gearTop + " css=" + metrics.gearTopCss);
  assert(metrics.firstTop >= SAFE_TOP + 8 - 0.5, "first content sits below the simulated status bar: " + metrics.firstTop + " pad=" + metrics.pagePadTop);
  assert(metrics.firstTop >= SAFE_TOP + 40, "page content starts well below the Dynamic Island: " + metrics.firstTop);
  assert(metrics.tabBottom <= 874 - SAFE_BOTTOM + 0.5, "tab bar is above the home indicator: " + metrics.tabBottom);

  // Overlay a stand-in status bar / Dynamic Island so the screenshot shows the clearance
  await safePage.evaluate((safeTop) => {
    const overlay = document.createElement("div");
    overlay.setAttribute("data-safe-overlay", "1");
    overlay.style.cssText = "position:fixed;inset:0;z-index:10000;pointer-events:none;";
    overlay.innerHTML =
      '<div style="position:absolute;top:0;left:0;right:0;height:' + safeTop + 'px;background:rgba(0,0,0,0.45);">' +
        '<div style="position:absolute;left:50%;top:11px;transform:translateX(-50%);width:126px;height:37px;border-radius:20px;background:#0a0a0c;box-shadow:0 0 0 1px rgba(255,255,255,0.12);"></div>' +
        '<div style="position:absolute;left:28px;top:16px;font:600 15px/1.2 -apple-system,sans-serif;color:#f5f5f7;letter-spacing:0.02em;">9:41</div>' +
      '</div>' +
      '<div style="position:absolute;left:50%;bottom:8px;transform:translateX(-50%);width:134px;height:5px;border-radius:980px;background:rgba(255,255,255,0.55);"></div>';
    document.body.appendChild(overlay);
  }, SAFE_TOP);
  await safePage.screenshot({ path: artifact("v5-safearea.png"), fullPage: false });
  await safeCtx.close();
} finally {
  await browser.close();
  server.close();
}

const v3Shots = ["v3-zh.png", "v3-en.png", "v3-settings.png"];
v3Shots.forEach((name) => {
  const path = join(ARTIFACTS, name);
  assert(existsSync(path) && statSync(path).size > 8000, "screenshot saved: " + name + (existsSync(path) ? " (" + statSync(path).size + " bytes)" : ""));
});

["v4-purchases-dark.png", "v4-purchases-light.png", "v4-gear-dark.png", "v4-gear-light.png"].forEach((name) => {
  const path = join(ARTIFACTS, name);
  assert(existsSync(path) && statSync(path).size > 1000, "screenshot saved: " + name + (existsSync(path) ? " (" + statSync(path).size + " bytes)" : ""));
});
assert(existsSync(artifact("v5-safearea.png")) && statSync(artifact("v5-safearea.png")).size > 8000, "safe-area screenshot saved");


console.log("\n=== Summary ===");
if (failures.length) {
  console.error(failures.length + " failure(s)");
  process.exit(1);
}
console.log("All tests passed.");
