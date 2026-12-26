// Quick Add smart receipt integration. Synthetic data only. No network OCR.
const {chromium} = require("playwright-core");
const assert = require("node:assert/strict");
const {createServer} = require("node:http");
const {readFileSync} = require("node:fs");
const {join, extname} = require("node:path");

const root = join(__dirname, "..");
const MIME = {".html":"text/html;charset=utf-8",".js":"application/javascript",".css":"text/css",".png":"image/png",".webmanifest":"application/manifest+json",".ico":"image/x-icon"};
const server = createServer((req, res) => {
  const file = decodeURIComponent((req.url || "/").split("?")[0]);
  const rel = file === "/" ? "index.html" : file.replace(/^\/+/, "");
  if (!/^[\w.-]+$/.test(rel)) return res.writeHead(404).end();
  try {
    const body = readFileSync(join(root, rel));
    res.writeHead(200, {"Content-Type": MIME[extname(rel)] || "application/octet-stream", "Cache-Control": "no-store"}).end(body);
  } catch {
    res.writeHead(404).end();
  }
});

const PNG = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==", "base64");
const labelled = [
  "店名：さくら店",
  "購入日 2026年12月20日 13:20",
  "合計 ￥2,180",
  "消費税 180円",
  "8%対象(税込) 1,080円",
  "10%対象(税込) 1100円"
].join("\n");

(async () => {
  await new Promise(resolve => server.listen(0, "127.0.0.1", resolve));
  const origin = "http://127.0.0.1:" + server.address().port + "/";
  const browser = await chromium.launch({
    executablePath: process.env.CHROME_PATH || "/usr/local/bin/google-chrome",
    args: ["--no-sandbox", "--disable-dev-shm-usage"]
  });
  const context = await browser.newContext({viewport:{width:390,height:844}, isMobile:true, hasTouch:true, colorScheme:"light"});
  const page = await context.newPage();
  page.setDefaultTimeout(8000);
  const errors = [];
  const requests = [];
  page.on("pageerror", err => errors.push(err.message));
  page.on("request", req => requests.push(req.url()));
  page.on("dialog", async dialog => { await dialog.accept(); });
  const stored = () => page.evaluate(() => JSON.parse(localStorage.getItem("japan-tax-free-purchases-v1") || "null"));

    async function openReceipt() {
    await page.click("#tab-quick");
    await page.click("#q-read");
    await page.waitForSelector("#q-text", {state:"visible"});
  }

  try {
    await page.goto(origin);
    await page.evaluate(() => localStorage.clear());
    await page.reload();
    await page.waitForSelector("#tab-quick");

    await page.evaluate(() => {
      const store = {
        version: 2,
        purchases: [],
        departureDate: "",
        airport: "",
        groupBy: "date",
        checks: {
          "jtf:trips": [
            {name:"Tokyo", start:"2026-12-18", departure:"2026-12-22"},
            {name:"Osaka", start:"2026-12-23", departure:"2026-12-28"}
          ],
          "jtf:active": "Tokyo"
        }
      };
      localStorage.setItem("japan-tax-free-purchases-v1", JSON.stringify(store));
    });
    await page.reload();

    await openReceipt();
    await page.fill("#q-text", labelled);
    await page.click('[data-do="read"]');
    assert.equal(await page.inputValue("#q-shop"), "さくら店");
    assert.equal(await page.inputValue("#q-date"), "2026-12-20");
    assert.equal(await page.inputValue("#q-amount"), "2180");
    assert.equal(await page.inputValue("#q-tax"), "180");
    assert.equal(await page.inputValue("#q-eight"), "1080");
    assert.equal(await page.inputValue("#q-rate"), "mixed");
    assert.equal((await stored())?.purchases?.length || 0, 0, "parse must not auto-save");
    console.log("PASS pasted OCR fills shop, date, total, tax, gross8, gross10 without saving");

    await openReceipt();
    await page.setInputFiles("#q-photo", {name:"receipt.png", mimeType:"image/png", buffer:PNG});
    await page.waitForSelector("#q-preview:not([hidden])");
    assert.equal(await page.locator("#q-preview").isVisible(), true);
    assert.equal(requests.some(url => /ocr|googleapis|vision|upload/i.test(url)), false);
    await page.click('[data-do="read"]');
    assert.equal((await stored())?.purchases?.length || 0, 0);
    console.log("PASS photo attachment stays local and parse still does not save");

    await page.fill("#q-shop", "Manual Shop");
    await page.selectOption("#q-trip", ":Osaka");
    await openReceipt();
    await page.fill("#q-text", labelled);
    await page.click('[data-do="read"]');
    assert.equal(await page.inputValue("#q-shop"), "Manual Shop");
    assert.equal(await page.inputValue("#q-trip"), ":Osaka");
    console.log("PASS manually typed shop and manual trip selection are preserved");

    await page.reload();
    await openReceipt();
    await page.fill("#q-text", "さくら店\n2026/12/20\n合計 2180");
    await page.click('[data-do="read"]');
    assert.equal(await page.locator("#q-shop").evaluate(el => el.classList.contains("q-review")), true);
    assert.equal(await page.locator("#q-date").evaluate(el => el.classList.contains("q-review")), true);
    assert.match(await page.innerText("#q-warn"), /Check the shop name|請核對店名/);
    console.log("PASS review-confidence fields and notes are highlighted");

    await openReceipt();
    await page.fill("#q-text", "合計 2180\nTOTAL 218\n購入日 2026-11-01\n購入日 2026-11-02\n消費税 180\n消費税 200");
    await page.click('[data-do="read"]');
    const warn = await page.innerText("#q-warn");
    assert.match(warn, /Total could not be confirmed|合計未能確認/);
    assert.match(warn, /Purchase dates conflict|購買日期互相矛盾/);
    assert.match(warn, /Tax amounts conflict|稅額互相矛盾/);
    assert.doesNotMatch(warn, /2180|さくら|TEL|passport/i);
    console.log("PASS conflict warnings stay bilingual codes without raw receipt text");

    await page.reload();
    await openReceipt();
    await page.setInputFiles("#q-photo", {name:"receipt.png", mimeType:"image/png", buffer:PNG});
    await page.waitForSelector("#q-preview:not([hidden])");
    await page.fill("#q-text", labelled);
    await page.click('[data-do="read"]');
    assert.match(await page.innerText("#q-trip option:checked"), /Tokyo|自動|Auto/);
    await page.click("#jc-quick section .jc-main");
    if (await page.locator("#reg-guide-root").isVisible()) await page.click("#reg-guide-later");
    await page.waitForSelector(".purchase-card");
    const saved = await stored();
    assert.equal(saved.purchases.length, 1);
    assert.equal(saved.purchases[0].shop, "さくら店");
    assert.equal(saved.purchases[0].date, "2026-12-20");
    assert.equal(saved.purchases[0].amount, 2180);
    assert.equal(saved.purchases[0].tax, 180);
    assert.equal(saved.purchases[0].gross8, 1080);
    assert.equal(saved.purchases[0].gross10, 1100);
    assert.equal(saved.purchases[0].trip, "Tokyo");
    const photo = saved.checks["jtf:receipt:" + saved.purchases[0].id]?.photo;
    assert.equal(typeof photo, "string");
    assert.match(photo, /^data:image\/jpeg/);
    console.log("PASS confirmed date auto-matches trip and save stores mixed rates plus local photo");

    await page.click("#tab-purchases");
    await page.click(".purchase-card");
    await page.click("#purchase-detail-edit");
    assert.equal(await page.inputValue("#field-shop"), "さくら店");
    await page.fill("#field-shop", "さくら本店");
    await page.click("#btn-save");
    await page.waitForSelector("#sheet-root", {state:"hidden"});
    const edited = await stored();
    assert.equal(edited.purchases[0].shop, "さくら本店");
    assert.equal(edited.purchases[0].gross8, 1080);
    assert.equal(edited.purchases[0].gross10, 1100);
    console.log("PASS existing purchase editing keeps mixed-rate fields");

    await page.click("#btn-settings");
    const [download] = await Promise.all([page.waitForEvent("download"), page.click("#btn-export")]);
    const backup = JSON.parse(readFileSync(await download.path(), "utf8"));
    assert.equal(backup.purchases[0].gross8, 1080);
    assert.equal(backup.purchases[0].gross10, 1100);
    assert.match(backup.checks["jtf:receipt:" + backup.purchases[0].id].photo, /^data:image\/jpeg/);
    await page.evaluate(() => localStorage.removeItem("japan-tax-free-purchases-v1"));
    await page.reload();
    await page.click("#btn-settings");
    await page.setInputFiles("#import-file", {name:"backup.json", mimeType:"application/json", buffer:Buffer.from(JSON.stringify(backup))});
    await page.click("#btn-import-replace");
    await page.click("#btn-import-replace-confirm");
    const imported = await stored();
    assert.equal(imported.purchases[0].gross8, 1080);
    assert.equal(imported.purchases[0].gross10, 1100);
    assert.match(imported.checks["jtf:receipt:" + imported.purchases[0].id].photo, /^data:image\/jpeg/);

    const legacy = {
      version: 2,
      purchases: [{
        id: "legacy-1", shop: "MUJI", date: "2026-11-01", amount: 11000, tax: 1000,
        operator: "Other", operatorOther: "…", registered: false, operatorDeadline: "",
        status: "not_registered", notes: "", trip: "", scannedUrl: "", refundMethod: "card", feePercent: ""
      }],
      checks: {}
    };
    await page.click("#btn-settings");
    await page.setInputFiles("#import-file", {name:"legacy.json", mimeType:"application/json", buffer:Buffer.from(JSON.stringify(legacy))});
    await page.click("#btn-import-replace");
    await page.click("#btn-import-replace-confirm");
    const legacyStore = await stored();
    assert.equal(legacyStore.purchases[0].shop, "MUJI");
    assert.equal(legacyStore.purchases[0].gross8, undefined);
    console.log("PASS backup round-trip keeps new fields and v9 rows still import");

    await page.evaluate(async () => { await navigator.serviceWorker.ready; });
    await page.reload();
    await page.waitForFunction(() => !!navigator.serviceWorker.controller);
    const cached = await page.evaluate(async () => {
      const keys = await caches.keys();
      const name = keys.find(k => k.endsWith(":10-workflow-p0"));
      if (!name) return false;
      const cache = await caches.open(name);
      return !!(await cache.match(new URL("receipt-parser.js?v=10", location.href).href));
    });
    assert.equal(cached, true);
    await context.setOffline(true);
    await page.reload();
    assert.equal(await page.evaluate(() => typeof window.JTFWorkflow.forPurchase), "function");
    await page.click("#tab-quick");
    await page.waitForSelector("#q-shop");
    assert.equal(await page.evaluate(() => typeof window.JTFReceipt.parseReceipt), "function");
    console.log("PASS offline reload serves cached receipt-parser.js");

    assert.deepEqual(errors, []);
    console.log("PASS smart receipt Quick Add integration");
  } finally {
    await browser.close();
    server.close();
  }
})().catch(err => {
  console.error(err);
  process.exitCode = 1;
});
