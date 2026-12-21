// Round 4: unified Add, banking-style list, and purchase details modal. Synthetic data only.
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
    {id:"p1", shop:"UNIQLO", date:"2026-12-18", amount:1800, tax:164, operator:"J-TaxRefund", operatorOther:"", registered:false, operatorDeadline:"2026-12-25", status:"not_registered", notes:"card note", trip:"Tokyo", scannedUrl:"https://example.test/receipt", refundMethod:"card", feePercent:""},
    {id:"p2", shop:"Don Quijote", date:"2026-09-01", amount:12000, tax:1091, operator:"Other", operatorOther:"…", registered:false, operatorDeadline:"", status:"not_registered", notes:"unknown refund", trip:"Tokyo", scannedUrl:"", refundMethod:"card", feePercent:""},
    {id:"p3", shop:"GU", date:"2026-12-10", amount:8200, tax:745, operator:"Global Blue", operatorOther:"", registered:true, operatorDeadline:"", status:"registered", notes:"", trip:"Tokyo", scannedUrl:"", refundMethod:"cash", feePercent:""},
    {id:"p4", shop:"MUJI", date:"2026-12-11", amount:6400, tax:582, operator:"PIE VAT", operatorOther:"", registered:true, operatorDeadline:"", status:"registered", notes:"", trip:"Tokyo", scannedUrl:"", refundMethod:"card", feePercent:""},
    {id:"p5", shop:"Takashimaya", date:"2026-12-12", amount:15000, tax:1364, operator:"J-TaxRefund", operatorOther:"", registered:false, operatorDeadline:"", status:"not_registered", notes:"", trip:"Tokyo", scannedUrl:"", refundMethod:"card", feePercent:""}
  ],
  checks: {"jtf:trips":[{name:"Tokyo", start:"2026-12-01", departure:"2026-12-28"}], "jtf:active":"Tokyo"},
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

  async function withPage(fn, opts) {
    const context = await browser.newContext({viewport: {width: 390, height: 844}, isMobile: true, hasTouch: true});
    const page = await context.newPage();
    page.setDefaultTimeout(8000);
    page.on("dialog", async dialog => {
      if (opts && opts.dismissDelete && dialog.type() === "confirm") await dialog.dismiss();
      else await dialog.accept();
    });
    await page.addInitScript(() => localStorage.setItem("japan-tax-free-ui-lang", "zh"));
    await page.goto(origin);
    if (!opts || opts.seed !== false) {
      await page.evaluate(store => localStorage.setItem("japan-tax-free-purchases-v1", JSON.stringify(store)), SAMPLE);
      await page.reload();
    }
    try { await fn(page); }
    finally { await context.close(); }
  }

  try {
    await withPage(async page => {
      await page.click("#tab-quick");
      await page.fill("#q-shop", "Draft Shop");
      await page.fill("#q-amount", "2180");
      await page.click("#tab-purchases");
      await page.click("#btn-add");
      await page.waitForSelector("#view-quick:not([hidden])");
      assert.equal(await page.inputValue("#q-shop"), "Draft Shop");
      assert.equal(await page.inputValue("#q-amount"), "2180");
      assert.match(await page.locator("#jc-scope").innerText(), /Tokyo/);
      await page.click("#tab-home");
      await page.click("#tab-quick");
      assert.equal(await page.inputValue("#q-shop"), "Draft Shop");
      console.log("PASS Purchases plus opens Quick Add and keeps the draft and trip context");
    });

    await withPage(async page => {
      await page.evaluate(() => localStorage.removeItem("japan-tax-free-purchases-v1"));
      await page.reload();
      await page.click("#tab-home");
      await page.click('#view-home .welcome [data-do="quick"]');
      await page.waitForSelector("#view-quick:not([hidden])");
      await page.click("#tab-purchases");
      await page.click('#first-actions [data-do="quick"]');
      await page.waitForSelector("#view-quick:not([hidden])");
      await page.click("#tab-quick");
      await page.waitForSelector("#view-quick:not([hidden])");
      console.log("PASS Home CTA, Purchases empty CTA, and bottom Add all open Quick Add");
    }, {seed: false});

    await withPage(async page => {
      await page.click("#tab-purchases");
      const row = page.locator(".purchase-card").filter({hasText: "UNIQLO"});
      const text = await row.innerText();
      assert.match(text, /UNIQLO/);
      assert.match(text, /¥1,800|¥1800/);
      assert.match(text, /2026/);
      assert.equal(await row.locator(".purchase-chevron").count(), 1);
      assert.equal(await row.locator(".status-pill, .est-badge, .purchase-more, .purchase-warn, .purchase-tax").count(), 0);
      assert.equal(await row.locator(".purchase-reg").count(), 1);
      assert.equal(/待定|稅額|海關|⋯/.test(text), false);
      assert.equal(await page.locator("#group-by").isVisible(), true);
      await page.locator('input[name="group-by"][value="operator"]').click();
      assert.ok(await page.locator(".purchase-group").count() >= 2);
      await page.locator('input[name="group-by"][value="trip"]').click();
      assert.match(await page.locator(".group-head").first().innerText(), /Tokyo/);
      console.log("PASS Purchases rows show only shop, amount, date, and chevron while grouping stays available");
    });

    await withPage(async page => {
      await page.click("#tab-purchases");
      await page.evaluate(() => window.scrollTo(0, 220));
      const before = await page.evaluate(() => window.scrollY);
      const row = page.locator('.purchase-card[data-id="p1"]');
      await page.evaluate(() => document.querySelector('.purchase-card[data-id="p1"]').click());
      const modal = page.locator("#purchase-detail-root");
      await page.waitForSelector("#purchase-detail-root:not([hidden])");
      const box = await page.locator(".purchase-detail-modal").boundingBox();
      const radius = await page.locator(".purchase-detail-modal").evaluate(el => getComputedStyle(el).borderRadius);
      const backdrop = await page.locator("#purchase-detail-backdrop").evaluate(el => getComputedStyle(el).backgroundColor);
      assert.ok(box && parseFloat(radius) >= 16);
      assert.match(backdrop, /rgba?\(/);
      assert.equal(await page.locator("#purchase-detail-close").isVisible(), true);
      const overflow = await page.locator(".purchase-detail-body").evaluate(el => getComputedStyle(el).overflowY);
      assert.match(overflow, /auto|scroll/);
      const details = await page.locator("#purchase-detail-body").innerText();
      for (const bit of ["¥1,800", "2026", "Tokyo", "J-TaxRefund", "未登記", "稅額", "信用卡", "card note", "example.test"]) {
        assert.match(details, new RegExp(bit.replace(".", "\\.")));
      }
      await page.locator("#purchase-detail-body .est-details summary").click();
      assert.match(await page.locator("#purchase-detail-body .est-details").innerText(), /說明|部分|費用|約/);
      await page.keyboard.press("Escape");
      await page.waitForSelector("#purchase-detail-root[hidden]", {state: "attached"});
      assert.equal(await page.evaluate(() => window.scrollY), before);

      await row.focus();
      await page.keyboard.press("Enter");
      await page.waitForSelector("#purchase-detail-root:not([hidden])");
      await page.click("#purchase-detail-backdrop", {position: {x: 8, y: 8}});
      await page.waitForSelector("#purchase-detail-root[hidden]", {state: "attached"});
      await row.focus();
      await page.keyboard.press(" ");
      await page.waitForSelector("#purchase-detail-root:not([hidden])");
      await page.click("#purchase-detail-close");
      await page.waitForSelector("#purchase-detail-root[hidden]", {state: "attached"});

      await page.locator('.purchase-card[data-id="p2"]').click();
      assert.equal((await page.locator("#purchase-detail-body .est-badge").innerText()).trim(), "待定");
      assert.equal(/¥0/.test(await page.locator("#purchase-detail-body .est-badge").innerText()), false);
      await page.click("#purchase-detail-close");

      await row.click();
      await page.click("#purchase-detail-edit");
      await page.waitForSelector("#sheet-root:not([hidden])");
      await page.fill("#field-shop", "UNIQLO Edited");
      await page.click("#btn-save");
      await page.waitForSelector("#sheet-root[hidden]", {state: "attached"});
      assert.equal(await page.locator(".purchase-card").filter({hasText: "UNIQLO Edited"}).count(), 1);
      console.log("PASS details modal opens from tap and keyboard, preserves scroll, and Edit saves");
    });

    await withPage(async page => {
      await page.click("#tab-purchases");
      const before = await page.locator(".purchase-card").count();
      await page.locator('.purchase-card[data-id="p3"]').click();
      await page.click("#purchase-detail-delete");
      assert.equal(await page.locator(".purchase-card").count(), before);
      console.log("PASS Delete confirmation can be dismissed without removing the purchase");
    }, {dismissDelete: true});

    await withPage(async page => {
      await page.click("#tab-purchases");
      const before = await page.locator(".purchase-card").count();
      await page.locator('.purchase-card[data-id="p3"]').click();
      await page.click("#purchase-detail-delete");
      await page.waitForFunction(n => document.querySelectorAll(".purchase-card").length === n - 1, before);
      assert.equal(await page.locator("#purchase-detail-root").isHidden(), true);
      console.log("PASS confirmed Delete removes the purchase and closes the details modal");
    });
  } finally {
    await browser.close();
    server.close();
  }
})().catch(err => {
  console.error(err);
  process.exitCode = 1;
});
