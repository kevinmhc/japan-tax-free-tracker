// Tax auto-calc, photo button geometry, and Quick Add receipt entry. Synthetic data only.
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

function centerDelta(box, inner) {
  return {
    dx: Math.abs((inner.x + inner.width / 2) - (box.x + box.width / 2)),
    dy: Math.abs((inner.y + inner.height / 2) - (box.y + box.height / 2))
  };
}

(async () => {
  await new Promise(resolve => server.listen(0, "127.0.0.1", resolve));
  const origin = "http://127.0.0.1:" + server.address().port + "/";
  const browser = await chromium.launch({
    executablePath: process.env.CHROME_PATH || "/usr/local/bin/google-chrome",
    args: ["--no-sandbox", "--disable-dev-shm-usage"]
  });

  async function withPage(opts, fn) {
    const context = await browser.newContext({
      viewport: {width: opts.width || 390, height: 844},
      isMobile: true, hasTouch: true, colorScheme: opts.scheme || "light"
    });
    const page = await context.newPage();
    page.setDefaultTimeout(8000);
    page.on("dialog", async dialog => { await dialog.accept(); });
    await page.addInitScript(lang => localStorage.setItem("japan-tax-free-ui-lang", lang), opts.lang || "en");
    await page.goto(origin);
    await page.evaluate(() => localStorage.removeItem("japan-tax-free-purchases-v1"));
    await page.reload();
    try { await fn(page); }
    finally { await context.close(); }
  }

  try {
    await withPage({lang: "en"}, async page => {
      await page.click("#tab-quick");
      await page.fill("#q-amount", "1800");
      assert.equal(await page.inputValue("#q-tax"), "164");
      await page.click("#q-toggle");
      await page.selectOption("#q-rate", "8%");
      assert.equal(await page.inputValue("#q-tax"), "133");
      await page.selectOption("#q-rate", "mixed");
      await page.fill("#q-eight", "1080");
      await page.fill("#q-amount", "2180");
      assert.equal(await page.inputValue("#q-tax"), "180");
      await page.fill("#q-tax", "200");
      await page.fill("#q-amount", "3000");
      assert.equal(await page.inputValue("#q-tax"), "200");
      assert.equal(await page.locator("#q-tax-auto").isVisible(), true);
      await page.click("#q-tax-auto");
      assert.equal(await page.inputValue("#q-tax"), "255");
      assert.equal(await page.locator("#q-tax-auto").isHidden(), true);
      await page.fill("#q-tax", "150");
      await page.fill("#q-tax", "");
      assert.equal(await page.inputValue("#q-tax"), "255");
      await page.fill("#q-amount", "");
      assert.equal(await page.inputValue("#q-tax"), "");
      console.log("PASS Quick Add recalculates tax, preserves manual override, and resumes auto-calc");
    });

    await withPage({lang: "en"}, async page => {
      await page.click("#tab-quick");
      await page.click("#q-tools > summary");
      await page.click('#q-tools [data-do="full"]');
      await page.waitForSelector("#sheet-root:not([hidden])");
      await page.fill("#field-amount", "1800");
      assert.equal(await page.inputValue("#field-tax"), "164");
      await page.click("#btn-tax-8");
      assert.equal(await page.inputValue("#field-tax"), "133");
      await page.click("#btn-tax-10");
      await page.fill("#field-amount", "10000");
      assert.equal(await page.inputValue("#field-tax"), "909");
      await page.fill("#field-tax", "500");
      await page.fill("#field-amount", "11000");
      assert.equal(await page.inputValue("#field-tax"), "500");
      assert.match(await page.innerText("#btn-tax-auto"), /Auto-calc ¥1000/);
      await page.click("#btn-tax-auto");
      assert.equal(await page.inputValue("#field-tax"), "1000");
      await page.click("#btn-cancel");
      console.log("PASS Full Add recalculates tax and supports one-tap auto-calc resume");
    });

    await withPage({lang: "en"}, async page => {
      await page.evaluate(() => {
        localStorage.setItem("japan-tax-free-purchases-v1", JSON.stringify({
          version: 2,
          purchases: [
            {id:"match-1", shop:"Match Shop", date:"2026-12-01", amount:1800, tax:164, operator:"Other", operatorOther:"…", registered:false, operatorDeadline:"", status:"not_registered", notes:"", trip:"", scannedUrl:"", refundMethod:"card", feePercent:""},
            {id:"custom-1", shop:"Custom Shop", date:"2026-12-02", amount:1800, tax:150, operator:"Other", operatorOther:"…", registered:false, operatorDeadline:"", status:"not_registered", notes:"", trip:"", scannedUrl:"", refundMethod:"card", feePercent:""}
          ],
          checks: {}, departureDate: "", airport: "", groupBy: "date"
        }));
      });
      await page.reload();
      await page.click("#tab-purchases");
      const matchCard = page.locator(".purchase-card").filter({hasText: "Match Shop"});
      await matchCard.click();
      await page.click("#purchase-detail-edit");
      await page.fill("#field-amount", "10000");
      assert.equal(await page.inputValue("#field-tax"), "909");
      await page.click("#btn-cancel");
      const customCard = page.locator(".purchase-card").filter({hasText: "Custom Shop"});
      await customCard.click();
      await page.click("#purchase-detail-edit");
      await page.fill("#field-amount", "10000");
      assert.equal(await page.inputValue("#field-tax"), "150");
      assert.equal(await page.locator("#btn-tax-auto").isVisible(), true);
      await page.click("#btn-cancel");
      console.log("PASS Edit recalculates formula-matching tax and preserves custom tax");
    });

    await withPage({lang: "en"}, async page => {
      await page.click("#tab-quick");
      await page.click("#q-read");
      await page.fill("#q-text", "店名：さくら店\n購入日 2026-12-20\n合計 1800\n消費税 164円");
      await page.click('[data-do="read"]');
      assert.equal(await page.inputValue("#q-tax"), "164");
      await page.fill("#q-amount", "10000");
      assert.equal(await page.inputValue("#q-tax"), "909");
      await page.click("#q-read");
      await page.fill("#q-text", "店名：さくら店\n購入日 2026-12-20\n合計 1800\n消費税 150円");
      await page.click('[data-do="read"]');
      await page.fill("#q-amount", "10000");
      assert.equal(await page.inputValue("#q-tax"), "150");
      assert.equal(await page.locator("#q-tax-auto").isVisible(), true);
      console.log("PASS receipt import recalculates matching tax and keeps custom receipt tax");
    });

    await withPage({lang: "en"}, async page => {
      await page.click("#tab-quick");
      await page.fill("#q-shop", "Draft Shop");
      await page.fill("#q-amount", "2180");
      await page.click("#q-read");
      await page.fill("#q-text", "合計 9999");
      await page.click('[data-do="receipt-close"]');
      assert.equal(await page.inputValue("#q-shop"), "Draft Shop");
      assert.equal(await page.inputValue("#q-amount"), "2180");
      assert.equal(await page.locator("#q-receipt-root").isHidden(), true);
      assert.equal(await page.locator("#q-tools #q-receipt").count(), 0);
      assert.equal(await page.locator(".quick-head #q-scan").count(), 0);
      console.log("PASS receipt sheet preserves Quick Add draft and is not duplicated in More tools");
    });

    for (const width of [320, 360, 390, 430]) {
      for (const scheme of ["light", "dark"]) {
        for (const lang of ["zh", "en"]) {
          await withPage({width, scheme, lang}, async page => {
            await page.click("#tab-quick");
            const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
            assert.equal(overflow, 0, width + " overflow");
            const read = await page.locator("#q-read").boundingBox();
            const scan = await page.locator("#q-scan").boundingBox();
            assert.ok(read && scan);
            assert.ok(Math.abs(read.width - scan.width) <= 2);
            await page.click("#q-read");
            const btn = await page.locator("#q-photo-btn").boundingBox();
            const fill = await page.locator('#q-receipt [data-do="read"]').boundingBox();
            assert.ok(btn && fill);
            assert.ok(Math.abs(btn.height - fill.height) <= 2);
            const label = await page.locator("#q-photo-btn").evaluate(el => {
              const range = document.createRange();
              range.selectNodeContents(el);
              const text = range.getBoundingClientRect();
              const box = el.getBoundingClientRect();
              return {box: {x: box.x, y: box.y, width: box.width, height: box.height}, text: {x: text.x, y: text.y, width: text.width, height: text.height}};
            });
            const delta = centerDelta(label.box, label.text);
            assert.ok(delta.dx <= 2, width + " " + lang + " photo label dx " + delta.dx);
            assert.ok(delta.dy <= 2, width + " " + lang + " photo label dy " + delta.dy);
            if ((width === 320 || width === 390) && (lang === "zh" || lang === "en")) {
              const close = await page.locator("#q-receipt-close").boundingBox();
              const title = await page.locator("#q-receipt-title").boundingBox();
              const done = await page.locator("#q-receipt-done").boundingBox();
              assert.ok(close && title && done);
              const overlap = (a, b) => a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y;
              assert.equal(overlap(close, title), false, width + " " + lang + " close overlaps title");
              assert.equal(overlap(title, done), false, width + " " + lang + " title overlaps done");
              assert.equal(overlap(close, done), false, width + " " + lang + " close overlaps done");
            }
          });
        }
      }
    }
    console.log("PASS attach photo label is centered and entry buttons fit 320-430 in ZH/EN light/dark");
    console.log("PASS tax and layout regressions");
  } finally {
    await browser.close();
    server.close();
  }
})().catch(err => {
  console.error(err);
  process.exitCode = 1;
});
