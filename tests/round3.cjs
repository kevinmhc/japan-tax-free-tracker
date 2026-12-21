// Round 3: tappable purchase cards and inline trip creation. Synthetic data only.
const {chromium} = require("playwright-core");
const assert = require("node:assert/strict");
const {createServer} = require("node:http");
const {readFileSync} = require("node:fs");
const {join, extname} = require("node:path");

const root = join(__dirname, "..");
const MIME = {".html":"text/html;charset=utf-8",".js":"application/javascript",".css":"text/css",".png":"image/png",".webmanifest":"application/manifest+json",".ico":"image/x-icon"};
const server = createServer((req, res) => {
  const rel = decodeURIComponent((req.url || "/").split("?")[0]);
  const name = rel === "/" ? "index.html" : rel.replace(/^\/+/, "");
  if (!/^[\w.-]+$/.test(name)) return res.writeHead(404).end();
  try {
    const body = readFileSync(join(root, name));
    res.writeHead(200, {"Content-Type": MIME[extname(name)] || "application/octet-stream", "Cache-Control": "no-store"}).end(body);
  } catch {
    if (!res.headersSent) res.writeHead(404).end();
  }
});

const SAMPLE = {
  version: 2,
  purchases: [
    {id:"p1", shop:"UNIQLO", date:"2026-12-18", amount:1800, tax:164, operator:"J-TaxRefund", operatorOther:"", registered:false, operatorDeadline:"2026-12-25", status:"not_registered", notes:"card note", trip:"", scannedUrl:"https://example.test/receipt", refundMethod:"card", feePercent:""},
    {id:"p2", shop:"Don Quijote", date:"2026-09-01", amount:12000, tax:1091, operator:"Other", operatorOther:"…", registered:false, operatorDeadline:"", status:"not_registered", notes:"unknown refund", trip:"", scannedUrl:"", refundMethod:"card", feePercent:""},
    {id:"p3", shop:"GU", date:"2026-12-10", amount:8200, tax:745, operator:"Global Blue", operatorOther:"", registered:true, operatorDeadline:"", status:"registered", notes:"", trip:"", scannedUrl:"", refundMethod:"cash", feePercent:""},
    {id:"p4", shop:"MUJI", date:"2026-12-11", amount:6400, tax:582, operator:"PIE VAT", operatorOther:"", registered:true, operatorDeadline:"", status:"registered", notes:"", trip:"", scannedUrl:"", refundMethod:"card", feePercent:""}
  ],
  checks: {},
  departureDate: "2026-12-28",
  airport: "kansai",
  groupBy: "date"
};

(async () => {
  await new Promise(resolve => server.listen(0, "127.0.0.1", resolve));
  const origin = "http://127.0.0.1:" + server.address().port + "/";
  const browser = await chromium.launch({
    executablePath: process.env.CHROME_PATH || "/usr/local/bin/google-chrome",
    args: ["--no-sandbox", "--disable-dev-shm-usage"]
  });

  async function withPage(fn, lang) {
    const context = await browser.newContext({viewport: {width: 390, height: 844}, isMobile: true, hasTouch: true});
    const page = await context.newPage();
    page.setDefaultTimeout(8000);
    page.on("dialog", async dialog => { await dialog.accept(); });
    await page.addInitScript(value => localStorage.setItem("japan-tax-free-ui-lang", value), lang || "zh");
    await page.goto(origin);
    await page.evaluate(store => localStorage.setItem("japan-tax-free-purchases-v1", JSON.stringify(store)), SAMPLE);
    await page.reload();
    try { await fn(page); }
    finally { await context.close(); }
  }

  const stored = page => page.evaluate(() => JSON.parse(localStorage.getItem("japan-tax-free-purchases-v1")));
  const tripNames = async page => ((await stored(page)).checks["jtf:trips"] || []).map(t => t.name);

  try {
    await withPage(async page => {
      await page.click("#tab-purchases");
      const card = page.locator(".purchase-card").filter({hasText: "UNIQLO"});
      assert.equal(await card.getAttribute("tabindex"), "0");
      assert.equal(await card.getAttribute("role"), "button");
      await card.click();
      await page.waitForSelector("#purchase-detail-root:not([hidden])");
      assert.match(await page.locator("#purchase-detail-body").innerText(), /card note/);
      await page.click("#purchase-detail-edit");
      await page.waitForSelector("#sheet-root:not([hidden])");
      await page.click("#btn-cancel");
      await page.waitForSelector("#sheet-root[hidden]", {state: "attached"});
      console.log("PASS purchase row opens the details modal and Edit still reaches the existing editor");
    });

    await withPage(async page => {
      await page.click("#tab-quick");
      await page.selectOption("#q-trip", "new");
      assert.equal(await page.locator("#q-new-trip").isVisible(), true);
      assert.match(await page.locator("#q-trip option:checked").innerText(), /新增行程/);
      const start = await page.locator("#q-new-trip-start").boundingBox();
      const end = await page.locator("#q-new-trip-end").boundingBox();
      assert.ok(start && end);
      assert.ok(Math.abs(start.y - end.y) <= 2, "Quick Add trip dates should sit side by side");
      assert.ok(Math.abs(start.width - end.width) <= 2);
      await page.fill("#q-shop", "Quick Trip Shop");
      await page.fill("#q-amount", "11000");
      await page.fill("#q-new-trip-name", "Kyoto");
      await page.fill("#q-new-trip-start", "2026-12-22");
      await page.fill("#q-new-trip-end", "2026-12-20");
      await page.click("#jc-quick section .jc-main");
      assert.equal(await page.locator("#q-new-trip-error").isVisible(), true);
      assert.match(await page.locator("#q-new-trip-error").innerText(), /結束日期/);
      assert.equal(await page.inputValue("#q-new-trip-name"), "Kyoto");
      assert.deepEqual(await tripNames(page), []);
      await page.selectOption("#q-trip", "auto");
      assert.equal(await page.locator("#q-new-trip").isHidden(), true);
      assert.deepEqual(await tripNames(page), []);

      await page.selectOption("#q-trip", "new");
      await page.fill("#q-new-trip-name", "Kyoto");
      await page.fill("#q-new-trip-start", "2026-12-18");
      await page.fill("#q-new-trip-end", "2026-12-22");
      await page.fill("#q-date", "2026-12-20");
      await page.click("#jc-quick section .jc-main");
      if (await page.locator("#reg-guide-root").isVisible()) await page.click("#reg-guide-later");
      await page.waitForSelector(".purchase-card");
      const afterQuick = await stored(page);
      assert.equal(afterQuick.purchases.find(p => p.shop === "Quick Trip Shop").trip, "Kyoto");
      const kyoto = afterQuick.checks["jtf:trips"].find(t => t.name === "Kyoto");
      assert.equal(kyoto.start, "2026-12-18");
      assert.equal(kyoto.departure, "2026-12-22");

      await page.click("#tab-quick");
      await page.fill("#q-date", "2026-12-21");
      assert.match(await page.locator("#q-trip option:checked").innerText(), /Kyoto|自動|Auto/);
      console.log("PASS Quick Add inline trip validates dates, creates trip and purchase together, and matches later dates");
    });

    await withPage(async page => {
      await page.click("#tab-purchases");
      await page.click("#btn-add");
      await page.waitForSelector("#view-quick:not([hidden])");
      if (!(await page.locator("#q-tools").evaluate(node => node.open))) await page.click("#q-tools > summary");
      await page.click('#q-tools [data-do="full"]');
      await page.waitForSelector("#sheet-root:not([hidden])");
      await page.selectOption("#field-trip", {label: "＋ 新增行程"});
      assert.equal(await page.locator("#new-trip-field").isVisible(), true);
      const start = await page.locator("#new-trip-start").boundingBox();
      const end = await page.locator("#new-trip-end").boundingBox();
      assert.ok(Math.abs(start.y - end.y) <= 2, "Full Add trip dates should sit side by side");
      const startLabel = await page.locator("#new-trip-start-label").boundingBox();
      const endLabel = await page.locator("#new-trip-end-label").boundingBox();
      assert.ok(startLabel && endLabel);
      assert.ok(Math.abs(startLabel.y - endLabel.y) <= 1, "Full Add trip date labels should share the same top");
      assert.equal(await page.locator("#new-trip-field .trip-dates .field").evaluateAll(nodes => nodes.every(n => getComputedStyle(n).borderTopWidth === "0px")), true);
      await page.fill("#field-shop", "Full Trip Shop");
      await page.fill("#field-amount", "9000");
      await page.fill("#field-tax", "818");
      await page.selectOption("#field-operator", "J-TaxRefund");
      await page.fill("#new-trip-name", "Nara");
      await page.fill("#new-trip-start", "2026-12-24");
      await page.fill("#new-trip-end", "2026-12-21");
      await page.click("#btn-save");
      assert.equal(await page.locator("#sheet-root").isVisible(), true);
      assert.match(await page.locator("#new-trip-error").innerText(), /結束日期/);
      assert.equal(await page.inputValue("#new-trip-name"), "Nara");
      assert.deepEqual(await tripNames(page), []);
      await page.click("#btn-cancel");
      await page.waitForSelector("#sheet-root[hidden]", {state: "attached"});
      assert.deepEqual(await tripNames(page), []);
      assert.equal((await stored(page)).purchases.some(p => p.shop === "Full Trip Shop"), false);

      await page.click("#tab-purchases");
      await page.click("#btn-add");
      await page.waitForSelector("#view-quick:not([hidden])");
      if (!(await page.locator("#q-tools").evaluate(node => node.open))) await page.click("#q-tools > summary");
      await page.click('#q-tools [data-do="full"]');
      await page.waitForSelector("#sheet-root:not([hidden])");
      await page.selectOption("#field-trip", {label: "＋ 新增行程"});
      await page.fill("#field-shop", "Full Trip Shop");
      await page.fill("#field-date", "2026-12-21");
      await page.fill("#field-amount", "9000");
      await page.fill("#field-tax", "818");
      await page.selectOption("#field-operator", "J-TaxRefund");
      await page.fill("#new-trip-name", "Nara");
      await page.click("#btn-save");
      await page.waitForSelector("#sheet-root[hidden]", {state: "attached"});
      const afterFull = await stored(page);
      assert.equal(afterFull.purchases.find(p => p.shop === "Full Trip Shop").trip, "Nara");
      assert.equal(afterFull.checks["jtf:trips"].some(t => t.name === "Nara"), true);

      const card = page.locator(".purchase-card").filter({hasText: "Full Trip Shop"});
      await card.click();
      await page.click("#purchase-detail-edit");
      await page.selectOption("#field-trip", {label: "＋ 新增行程"});
      await page.fill("#new-trip-name", "Osaka Day");
      await page.fill("#new-trip-start", "2026-12-21");
      await page.fill("#new-trip-end", "2026-12-21");
      await page.click("#btn-cancel");
      await page.waitForSelector("#sheet-root[hidden]", {state: "attached"});
      assert.equal((await tripNames(page)).includes("Osaka Day"), false);

      await card.click();
      await page.click("#purchase-detail-edit");
      await page.selectOption("#field-trip", {label: "＋ 新增行程"});
      await page.fill("#new-trip-name", "Osaka Day");
      await page.fill("#new-trip-start", "2026-12-21");
      await page.fill("#new-trip-end", "2026-12-21");
      await page.click("#btn-save");
      await page.waitForSelector("#sheet-root[hidden]", {state: "attached"});
      const afterEdit = await stored(page);
      assert.equal(afterEdit.purchases.find(p => p.shop === "Full Trip Shop").trip, "Osaka Day");
      assert.equal(afterEdit.checks["jtf:trips"].some(t => t.name === "Osaka Day"), true);
      console.log("PASS Full Add and Edit create trips inline, block invalid dates, and cancel without orphan trips");
    });

    await withPage(async page => {
      await page.click("#tab-quick");
      await page.selectOption("#q-trip", "new");
      assert.match(await page.locator("#q-trip option:checked").innerText(), /New trip/);
      await page.fill("#q-shop", "English Trip");
      await page.fill("#q-amount", "8000");
      await page.fill("#q-new-trip-name", "Hokkaido");
      await page.fill("#q-new-trip-start", "2026-12-25");
      await page.fill("#q-new-trip-end", "2026-12-20");
      await page.click("#jc-quick section .jc-main");
      assert.match(await page.locator("#q-new-trip-error").innerText(), /End date cannot be earlier/);
      assert.deepEqual(await tripNames(page), []);
      console.log("PASS English inline trip date error stays on the form and creates no trip");
    }, "en");
  } finally {
    await browser.close();
    server.close();
  }
})().catch(err => {
  console.error(err);
  process.exitCode = 1;
});
