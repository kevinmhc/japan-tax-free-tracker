// Founder UAT Round 2: tax control geometry, nav overlap, and purchases list.
const {chromium} = require("playwright-core");
const assert = require("node:assert/strict");
const {createServer} = require("node:http");
const {createServer: createHttpsServer} = require("node:https");
const {execFileSync, spawnSync} = require("node:child_process");
const {readFileSync, mkdtempSync, rmSync} = require("node:fs");
const {join, extname} = require("node:path");
const {tmpdir} = require("node:os");

const root = join(__dirname, "..");
const MIME = {".html":"text/html;charset=utf-8",".js":"application/javascript",".css":"text/css",".png":"image/png",".webmanifest":"application/manifest+json",".ico":"image/x-icon"};

function serve(dir) {
  return createServer((req, res) => {
    const rel = decodeURIComponent((req.url || "/").split("?")[0]);
    const name = rel === "/" ? "index.html" : rel.replace(/^\/+/, "");
    if (!/^[\w.-]+$/.test(name)) return res.writeHead(404).end();
    try {
      const body = readFileSync(join(dir, name));
      res.writeHead(200, {"Content-Type": MIME[extname(name)] || "application/octet-stream", "Cache-Control": "no-store"}).end(body);
    } catch {
      if (!res.headersSent) res.writeHead(404).end();
    }
  });
}

const SAMPLE = {
  version: 2,
  purchases: [
    {id:"p-pending", shop:"Don Quijote", date:"2026-09-01", amount:12000, tax:1091, operator:"Other", operatorOther:"…", registered:false, operatorDeadline:"", status:"not_registered", notes:"unknown refund note", trip:"", scannedUrl:"", refundMethod:"card", feePercent:""},
    {id:"p-warn", shop:"UNIQLO", date:"2026-12-18", amount:1800, tax:164, operator:"J-TaxRefund", operatorOther:"", registered:false, operatorDeadline:"2026-12-25", status:"not_registered", notes:"", trip:"", scannedUrl:"", refundMethod:"card", feePercent:""},
    {id:"p-ok", shop:"GU", date:"2026-12-10", amount:8200, tax:745, operator:"Global Blue", operatorOther:"", registered:true, operatorDeadline:"", status:"registered", notes:"", trip:"", scannedUrl:"", refundMethod:"cash", feePercent:""}
  ],
  checks: {},
  departureDate: "2026-12-28",
  airport: "kansai",
  groupBy: "date"
};

async function seed(page) {
  await page.evaluate(store => localStorage.setItem("japan-tax-free-purchases-v1", JSON.stringify(store)), SAMPLE);
  await page.reload();
}

async function headerBottom(page) {
  const boxes = await Promise.all([
    page.locator(".jc-top").boundingBox(),
    page.locator("#btn-settings").boundingBox()
  ]);
  return Math.max(...boxes.filter(Boolean).map(b => b.y + b.height));
}

async function firstContentTop(page) {
  return page.evaluate(() => {
    const view = document.querySelector(".view:not([hidden])");
    if (!view) return null;
    const nodes = [...view.querySelectorAll("h1, h2, .banner, .jc-hero, .section-label, .quick-head")];
    for (const el of nodes) {
      const style = getComputedStyle(el);
      const box = el.getBoundingClientRect();
      if (style.display === "none" || style.visibility === "hidden" || box.height < 1) continue;
      return box.top;
    }
    return view.getBoundingClientRect().top;
  });
}

(async () => {
  const server = serve(root);
  await new Promise(resolve => server.listen(0, "127.0.0.1", resolve));
  const origin = "http://127.0.0.1:" + server.address().port + "/";
  const browser = await chromium.launch({
    executablePath: process.env.CHROME_PATH || "/usr/local/bin/google-chrome",
    args: ["--no-sandbox", "--disable-dev-shm-usage"]
  });

  async function withPage(opts, fn) {
    const context = await browser.newContext({
      viewport: {width: opts.width || 390, height: opts.height || 844},
      isMobile: true, hasTouch: true, colorScheme: opts.scheme || "light"
    });
    const page = await context.newPage();
    page.setDefaultTimeout(8000);
    page.on("dialog", async dialog => { await dialog.accept(); });
    await page.addInitScript(lang => localStorage.setItem("japan-tax-free-ui-lang", lang), opts.lang || "zh");
    await page.goto(opts.origin || origin);
    await seed(page);
    try { await fn(page); }
    finally { await context.close(); }
  }

  try {
    for (const width of [320, 360, 390, 430]) {
      for (const lang of ["zh", "en"]) {
        await withPage({width, lang}, async page => {
          await page.click("#tab-quick");
          await page.fill("#q-amount", "1800");
          await page.click("#q-toggle");
          const rate = await page.locator("#q-rate").boundingBox();
          const tax = await page.locator("#q-tax").boundingBox();
          assert.ok(rate && tax, width + " tax controls missing");
          assert.ok(Math.abs(rate.width - tax.width) <= 1, width + " " + lang + " tax widths " + rate.width + " vs " + tax.width);
          assert.ok(Math.abs(rate.height - 48) <= 1, width + " rate height " + rate.height);
          assert.ok(Math.abs(tax.height - 48) <= 1, width + " tax height " + tax.height);
          assert.ok(Math.abs(rate.y - tax.y) <= 1, width + " tax tops " + rate.y + " vs " + tax.y);
        });
      }
    }
    console.log("PASS tax rate and consumption tax are a 50/50 48px grid at 320-430");

    const screens = [
      ["home", "#tab-home", "#view-home"],
      ["purchases", "#tab-purchases", "#view-purchases"],
      ["quick", "#tab-quick", "#view-quick"],
      ["checklist", "#tab-checklist", "#view-checklist"],
      ["refunds", "#tab-inbox", "#view-inbox"]
    ];

    async function assertHeaderClear(page, label) {
      const header = await headerBottom(page);
      const top = await firstContentTop(page);
      assert.ok(top != null, label + " missing title");
      assert.ok(header <= top + 0.5, label + " header " + header + " overlaps title " + top);
    }

    for (const height of [844, 640, 420]) {
      await withPage({width: 390, height}, async page => {
        for (const [name, tab] of screens) {
          await page.click(tab);
          await page.waitForSelector("#view-" + (name === "refunds" ? "inbox" : name) + ":not([hidden])");
          await assertHeaderClear(page, name + " " + height);
        }
        await page.click("#tab-quick");
        await page.locator("#jc-quick section .jc-main").scrollIntoViewIfNeeded();
        await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
        const save = await page.locator("#jc-quick section .jc-main").boundingBox();
        const nav = await page.locator(".tab-bar").boundingBox();
        assert.ok(save && nav);
        assert.ok(nav.y >= save.y + save.height - 0.5, "quick save covered at 390x" + height + " save=" + (save.y + save.height) + " nav=" + nav.y);

        for (const [name, tab, view] of screens) {
          if (name === "quick") continue;
          await page.click(tab);
          await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
          const last = await page.locator(view + " .purchase-card, " + view + " .jc-box, " + view + " .jc-hero, " + view + " .checklist li, " + view + " #totals-section").last().boundingBox();
          const bar = await page.locator(".tab-bar").boundingBox();
          if (last && bar) {
            assert.ok(bar.y >= last.y + last.height - 0.5, name + " last content covered at 390x" + height);
          }
        }
      });
    }
    console.log("PASS header and bottom nav stay clear on standard and short viewports");

    await withPage({width: 390, lang: "zh"}, async page => {
      await page.click("#tab-purchases");
      const cards = page.locator(".purchase-card");
      assert.equal(await cards.count(), 3);
      const pending = cards.filter({hasText: "Don Quijote"});
      const pendingText = await pending.innerText();
      assert.match(pendingText, /待定/);
      assert.equal(/¥0(?!\d)|(?:^|\s)0(?:\s|$)/.test((await pending.locator(".est-badge").innerText()).trim()), false);
      assert.equal((await pending.locator(".est-badge").innerText()).trim(), "待定");
      const warn = await cards.filter({hasText: "UNIQLO"}).innerText();
      assert.match(warn, /未滿 ¥5,000|海關|登記/);
      const dates = pendingText.match(/2026/g) || [];
      assert.ok(dates.length <= 1, "collapsed pending card repeats dates: " + pendingText);
      assert.equal((pendingText.match(/估計淨退稅/g) || []).length, 0);
      assert.equal(await pending.locator(".purchase-notes").isVisible(), false);
      await pending.locator(".purchase-details > summary").click();
      assert.equal(await pending.locator(".purchase-notes").isVisible(), true);
      assert.match(await pending.locator(".purchase-details").innerText(), /unknown refund note/);
      const more = pending.locator(".purchase-more");
      assert.equal(await more.getAttribute("aria-haspopup"), "menu");
      assert.equal(await more.getAttribute("aria-expanded"), "false");
      await more.click();
      assert.equal(await more.getAttribute("aria-expanded"), "true");
      assert.equal(await pending.locator('[data-action="edit"]').isVisible(), true);
      assert.equal(await pending.locator('[data-action="delete"]').isVisible(), true);
      await page.keyboard.press("Escape");
      assert.equal(await more.getAttribute("aria-expanded"), "false");
      await more.click();
      await page.locator("#totals-section").click();
      assert.equal(await more.getAttribute("aria-expanded"), "false");
    });
    console.log("PASS purchases list hides clutter, never shows unknown refunds as zero, and exposes details plus overflow actions");

    const built = spawnSync(process.execPath, [join(root, "staging", "build.mjs")], {cwd: root, encoding: "utf8"});
    assert.equal(built.status, 0, built.stderr || built.stdout);
    const dist = join(root, "staging", "dist");
    const certDir = mkdtempSync(join(tmpdir(), "jtf-ui-"));
    const keyPath = join(certDir, "key.pem");
    const certPath = join(certDir, "cert.pem");
    execFileSync("openssl", ["req", "-x509", "-newkey", "rsa:2048", "-keyout", keyPath, "-out", certPath, "-days", "1", "-nodes", "-subj", "/CN=japan-tax-free-tracker-staging.pages.dev"]);
    const bannerServer = createHttpsServer({key: readFileSync(keyPath), cert: readFileSync(certPath)}, (req, res) => {
      const rel = decodeURIComponent((req.url || "/").split("?")[0]);
      const name = rel === "/" ? "index.html" : rel.replace(/^\/+/, "");
      if (!/^[\w.-]+$/.test(name)) return res.writeHead(404).end();
      try {
        const body = readFileSync(join(dist, name));
        res.writeHead(200, {"Content-Type": MIME[extname(name)] || "application/octet-stream", "Cache-Control": "no-store"}).end(body);
      } catch {
        res.writeHead(404).end();
      }
    });
    await new Promise(resolve => bannerServer.listen(0, "127.0.0.1", resolve));
    const bannerBrowser = await chromium.launch({
      executablePath: process.env.CHROME_PATH || "/usr/local/bin/google-chrome",
      args: ["--no-sandbox", "--disable-dev-shm-usage", "--host-resolver-rules=MAP japan-tax-free-tracker-staging.pages.dev 127.0.0.1"]
    });
    try {
      const context = await bannerBrowser.newContext({viewport: {width: 390, height: 844}, isMobile: true, hasTouch: true, ignoreHTTPSErrors: true});
      const page = await context.newPage();
      page.setDefaultTimeout(10000);
      await page.addInitScript(() => localStorage.setItem("japan-tax-free-ui-lang", "zh"));
      await page.goto("https://japan-tax-free-tracker-staging.pages.dev:" + bannerServer.address().port + "/");
      await page.waitForSelector("#staging-uat");
      await seed(page);
      await page.waitForSelector("#staging-uat");
      for (const expanded of [false, true]) {
        if (expanded) await page.click(".staging-toggle");
        for (const [name, tab] of screens) {
          await page.click(tab);
          await assertHeaderClear(page, "staging " + (expanded ? "expanded " : "collapsed ") + name);
        }
      }
      await context.close();
      console.log("PASS staging banner collapsed and expanded keeps titles below the header");
    } finally {
      await bannerBrowser.close();
      bannerServer.close();
      rmSync(certDir, {recursive: true, force: true});
    }
  } finally {
    await browser.close();
    server.close();
  }
})().catch(err => {
  console.error(err);
  process.exitCode = 1;
});
