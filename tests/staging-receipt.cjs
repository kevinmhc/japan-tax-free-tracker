// Staging build, service-worker host check, and receipt-photo privacy. Synthetic data only.
const {chromium} = require("playwright-core");
const assert = require("node:assert/strict");
const {createServer} = require("node:http");
const {createServer: createHttpsServer} = require("node:https");
const {execFileSync} = require("node:child_process");
const {readFileSync, existsSync, writeFileSync, mkdtempSync, rmSync} = require("node:fs");
const {join, extname} = require("node:path");
const {tmpdir} = require("node:os");
const {spawnSync} = require("node:child_process");
const {offlineHostAllowed} = require("../companion.js");

const root = join(__dirname, "..");
const MIME = {
  ".html": "text/html;charset=utf-8",
  ".js": "application/javascript",
  ".css": "text/css",
  ".png": "image/png",
  ".ico": "image/x-icon",
  ".webmanifest": "application/manifest+json",
  ".bmp": "image/bmp"
};
const PNG = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==", "base64");
const labelled = "店名：さくら店\n購入日 2026年12月20日\n合計 2180\n消費税 180円\n8%対象(税込) 1080円\n10%対象(税込) 1100円";

function noisyBmp(width, height) {
  const row = Math.ceil(width * 3 / 4) * 4;
  const pixels = Buffer.alloc(row * height);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const i = y * row + x * 3;
      pixels[i] = (x * 17 + y * 31) % 256;
      pixels[i + 1] = (x * 47 + y * 13) % 256;
      pixels[i + 2] = (x * 91 + y * 7) % 256;
    }
  }
  const header = Buffer.alloc(54);
  header.write("BM", 0);
  header.writeUInt32LE(54 + pixels.length, 2);
  header.writeUInt32LE(54, 10);
  header.writeUInt32LE(40, 14);
  header.writeInt32LE(width, 18);
  header.writeInt32LE(height, 22);
  header.writeUInt16LE(1, 26);
  header.writeUInt16LE(24, 28);
  header.writeUInt32LE(pixels.length, 34);
  return Buffer.concat([header, pixels]);
}

function serve(dir, pagesRedirect) {
  const server = createServer((req, res) => {
    const rel = decodeURIComponent((req.url || "/").split("?")[0]);
    if (pagesRedirect && (rel === "/index.html" || rel === "/index.html/")) {
      res.writeHead(308, {Location: "/"}).end();
      return;
    }
    const name = rel === "/" ? "index.html" : rel.replace(/^\/+/, "");
    if (!/^[\w.-]+$/.test(name)) return res.writeHead(404).end();
    try {
      const body = readFileSync(join(dir, name));
      res.writeHead(200, {"Content-Type": MIME[extname(name)] || "application/octet-stream", "Cache-Control": "no-store"}).end(body);
    } catch {
      res.writeHead(404).end();
    }
  });
  return new Promise(resolve => server.listen(0, "127.0.0.1", () => resolve(server)));
}

(async () => {
  assert.equal(offlineHostAllowed("japan-tax-free-tracker-staging.pages.dev"), true);
  assert.equal(offlineHostAllowed("47a1e3c4.japan-tax-free-tracker-staging.pages.dev"), true);
  assert.equal(offlineHostAllowed("japan-tax-free-tracker.pages.dev"), false);
  assert.equal(offlineHostAllowed("preview.other-project.pages.dev"), false);
  assert.equal(offlineHostAllowed("pages.dev"), false);
  assert.equal(offlineHostAllowed("kevinmhc.github.io"), true);
  assert.equal(offlineHostAllowed("127.0.0.1"), true);
  assert.equal(offlineHostAllowed("localhost"), true);
  console.log("PASS staging SW host check enables only the designated staging project");

  const built = spawnSync(process.execPath, [join(root, "staging", "build.mjs")], {cwd: root, encoding: "utf8"});
  assert.equal(built.status, 0, built.stderr || built.stdout);
  const dist = join(root, "staging", "dist");
  const required = [
    "index.html", "app.js", "receipt-parser.js", "companion.js", "companion.css", "sw.js",
    "i18n.js", "operators-data.js", "jsqr.js", "styles.css", "manifest.webmanifest",
    "favicon.ico", "favicon.png", "apple-touch-icon.png", "icon-192.png", "icon-512.png",
    "staging-uat.js", "jtr-qr.png"
  ];
  for (const name of required) assert.equal(existsSync(join(dist, name)), true, name);
  const distHtml = readFileSync(join(dist, "index.html"), "utf8");
  const distSw = readFileSync(join(dist, "sw.js"), "utf8");
  const rootHtml = readFileSync(join(root, "index.html"), "utf8");
  assert.equal(rootHtml.includes("staging-uat.js"), false);
  assert.equal(distHtml.includes("staging-uat.js"), true);
  assert.equal(distHtml.includes("receipt-parser.js?v=10"), true);
  assert.equal(distSw.includes("receipt-parser.js?v=10"), true);
  for (const match of distHtml.matchAll(/(?:href|src)="([^"]+)"/g)) {
    const name = match[1].split("?")[0];
    if (!name || name.startsWith("http")) continue;
    assert.equal(existsSync(join(dist, name)), true, "missing " + name);
  }
  console.log("PASS staging/dist contains every referenced asset and keeps root isolation");

  const server = await serve(dist);
  const origin = "http://127.0.0.1:" + server.address().port + "/";
  const browser = await chromium.launch({
    executablePath: process.env.CHROME_PATH || "/usr/local/bin/google-chrome",
    args: ["--no-sandbox", "--disable-dev-shm-usage"]
  });
  const context = await browser.newContext({viewport: {width: 390, height: 844}, isMobile: true, hasTouch: true});
  const page = await context.newPage();
  page.setDefaultTimeout(10000);
  const errors = [];
  const failed = [];
  page.on("pageerror", err => errors.push(err.message));
  page.on("console", msg => { if (msg.type() === "error") errors.push(msg.text()); });
  page.on("response", res => { if (res.status() >= 400) failed.push(res.status() + " " + res.url()); });
  page.on("dialog", async dialog => { await dialog.accept(); });
  const stored = () => page.evaluate(() => JSON.parse(localStorage.getItem("japan-tax-free-purchases-v1") || "null"));

  async function openReceipt() {
    await page.click("#tab-quick");
    await page.click("#q-read");
    await page.waitForSelector("#q-text", {state: "visible"});
  }

  try {
    await page.goto(origin);
    await page.waitForSelector("#tab-quick");
    assert.deepEqual(failed, []);
    assert.equal(await page.evaluate(() => typeof window.JTFReceipt.parseReceipt), "function");
    console.log("PASS staging/dist loads parser with no failed asset requests");

    await page.evaluate(() => {
      localStorage.setItem("japan-tax-free-purchases-v1", JSON.stringify({
        version: 2,
        purchases: [{
          id: "keep-1", shop: "Keep Shop", date: "2026-12-01", amount: 11000, tax: 1000,
          operator: "Other", operatorOther: "…", registered: false, operatorDeadline: "",
          status: "not_registered", notes: "", trip: "", scannedUrl: "", refundMethod: "card", feePercent: ""
        }],
        checks: {}, departureDate: "", airport: "", groupBy: "date"
      }));
    });
    await page.reload();
    assert.equal((await stored()).purchases[0].shop, "Keep Shop");

    await openReceipt();
    assert.match(await page.innerText("#q-photo-disclose"), /JSON/);
    await page.evaluate(() => localStorage.setItem("japan-tax-free-ui-lang", "en"));
    await page.reload();
    await openReceipt();
    assert.match(await page.innerText("#q-photo-disclose"), /JSON backups/);
    await page.evaluate(() => localStorage.setItem("japan-tax-free-ui-lang", "zh"));
    await page.reload();
    await openReceipt();
    assert.match(await page.innerText("#q-photo-disclose"), /JSON 備份/);
    console.log("PASS photo disclosure is bilingual and mentions JSON backups");

    await page.setInputFiles("#q-photo", {name: "receipt.png", mimeType: "image/png", buffer: PNG});
    await page.waitForSelector("#q-preview:not([hidden])");
    await page.fill("#q-text", labelled);
    await page.click('[data-do="read"]');
    assert.equal(await page.inputValue("#q-shop"), "さくら店");
    await openReceipt();
    await page.click('[data-do="clear-photo"]');
    await page.click('[data-do="receipt-close"]');
    assert.equal(await page.locator("#q-preview").isHidden(), true);
    await page.click("#jc-quick section .jc-main");
    if (await page.locator("#reg-guide-root").isVisible()) await page.click("#reg-guide-later");
    await page.waitForSelector(".purchase-card");
    let data = await stored();
    const removed = data.purchases.find(row => row.shop === "さくら店");
    assert.ok(removed);
    assert.equal(data.checks["jtf:receipt:" + removed.id]?.photo, undefined);
    await page.click("#btn-settings");
    const [downloadRemoved] = await Promise.all([page.waitForEvent("download"), page.click("#btn-export")]);
    const backupRemoved = JSON.parse(readFileSync(await downloadRemoved.path(), "utf8"));
    assert.equal(backupRemoved.checks["jtf:receipt:" + removed.id]?.photo, undefined);
    console.log("PASS removing a photo keeps parsed fields and omits the photo from save and backup");

    await openReceipt();
    await page.setInputFiles("#q-photo", {name: "receipt.png", mimeType: "image/png", buffer: PNG});
    await page.waitForSelector("#q-preview:not([hidden])");
    await page.click("#q-receipt-done");
    await page.fill("#q-shop", "Photo Shop");
    await page.fill("#q-amount", "11000");
    await page.fill("#q-date", "2026-12-02");
    await page.click("#jc-quick section .jc-main");
    if (await page.locator("#reg-guide-root").isVisible()) await page.click("#reg-guide-later");
    await page.waitForSelector(".purchase-card");
    data = await stored();
    const kept = data.purchases.find(row => row.shop === "Photo Shop");
    assert.match(data.checks["jtf:receipt:" + kept.id].photo, /^data:image\/jpeg/);
    await page.click("#btn-settings");
    const [downloadKept] = await Promise.all([page.waitForEvent("download"), page.click("#btn-export")]);
    const backupKept = JSON.parse(readFileSync(await downloadKept.path(), "utf8"));
    assert.match(backupKept.checks["jtf:receipt:" + kept.id].photo, /^data:image\/jpeg/);
    await page.evaluate(() => localStorage.removeItem("japan-tax-free-purchases-v1"));
    await page.reload();
    await page.click("#btn-settings");
    await page.setInputFiles("#import-file", {name: "backup.json", mimeType: "application/json", buffer: Buffer.from(JSON.stringify(backupKept))});
    await page.click("#btn-import-replace");
    await page.click("#btn-import-replace-confirm");
    data = await stored();
    assert.match(data.checks["jtf:receipt:" + data.purchases.find(row => row.shop === "Photo Shop").id].photo, /^data:image\/jpeg/);
    console.log("PASS retained photo survives JSON export and import");

    const huge = join(mkdtempSync(join(tmpdir(), "jtf-photo-")), "huge.bmp");
    writeFileSync(huge, noisyBmp(1280, 1280));
    await openReceipt();
    await page.setInputFiles("#q-photo", huge);
    await page.waitForSelector("#q-preview:not([hidden])");
    await page.waitForSelector("#q-photo-note:not([hidden])");
    assert.match(await page.innerText("#q-photo-note"), /too large|太大/);
    await page.click("#q-receipt-done");
    await page.fill("#q-shop", "Preview Only");
    await page.fill("#q-amount", "2200");
    await page.fill("#q-date", "2026-12-03");
    await page.click("#jc-quick section .jc-main");
    if (await page.locator("#reg-guide-root").isVisible()) await page.click("#reg-guide-later");
    await page.waitForSelector(".purchase-card");
    data = await stored();
    const previewOnly = data.purchases.find(row => row.shop === "Preview Only");
    assert.ok(previewOnly);
    assert.equal(data.checks["jtf:receipt:" + previewOnly.id]?.photo, undefined);
    rmSync(huge, {force: true});
    console.log("PASS oversized photo stays preview-only and Save still works");

    await page.evaluate(async () => { await navigator.serviceWorker.ready; });
    await page.reload();
    await page.waitForFunction(() => !!navigator.serviceWorker.controller);
    const cached = await page.evaluate(async () => {
      const name = (await caches.keys()).find(key => key.endsWith(":10-smart-receipt-staging-9"));
      if (!name) return false;
      const cache = await caches.open(name);
      return !!(await cache.match(new URL("receipt-parser.js?v=10", location.href).href));
    });
    assert.equal(cached, true);
    const beforeReload = await stored();
    await context.setOffline(true);
    await page.reload();
    await page.click("#tab-quick");
    await page.waitForSelector("#q-shop");
    assert.equal((await stored()).purchases.length, beforeReload.purchases.length);
    assert.equal((await stored()).purchases.some(row => row.shop === "Keep Shop"), true);
    console.log("PASS staging/dist service worker caches the parser and preserves localStorage offline");

    assert.deepEqual(errors, []);
    assert.deepEqual(failed, []);
    console.log("PASS staging receipt findings");
  } finally {
    await browser.close();
    server.close();
  }

  const pagesServer = await serve(dist, true);
  const pagesOrigin = "http://127.0.0.1:" + pagesServer.address().port + "/";
  const pagesBrowser = await chromium.launch({
    executablePath: process.env.CHROME_PATH || "/usr/local/bin/google-chrome",
    args: ["--no-sandbox", "--disable-dev-shm-usage"]
  });
  const pagesContext = await pagesBrowser.newContext({viewport: {width: 390, height: 844}, isMobile: true, hasTouch: true});
  const pagesPage = await pagesContext.newPage();
  pagesPage.setDefaultTimeout(10000);
  const pagesErrors = [];
  pagesPage.on("pageerror", err => pagesErrors.push(err.message));
  pagesPage.on("dialog", async dialog => { await dialog.accept(); });
  try {
    const redirected = await pagesPage.goto(pagesOrigin + "index.html");
    assert.equal(redirected.url(), pagesOrigin);
    await pagesPage.goto(pagesOrigin);
    await pagesPage.evaluate(() => {
      localStorage.setItem("japan-tax-free-purchases-v1", JSON.stringify({
        version: 2,
        purchases: [{
          id: "seed-308", shop: "Pages Shop", date: "2026-12-04", amount: 3300, tax: 300,
          operator: "Other", operatorOther: "…", registered: false, operatorDeadline: "",
          status: "not_registered", notes: "", trip: "", scannedUrl: "", refundMethod: "card", feePercent: ""
        }],
        checks: {}, departureDate: "", airport: "", groupBy: "date"
      }));
    });
    await pagesPage.evaluate(async () => { await navigator.serviceWorker.ready; });
    await pagesPage.reload();
    await pagesPage.waitForFunction(() => !!navigator.serviceWorker.controller);
    await pagesPage.reload();
    await pagesPage.waitForSelector("#tab-quick");
    assert.equal(await pagesPage.evaluate(() => JSON.parse(localStorage.getItem("japan-tax-free-purchases-v1")).purchases[0].shop), "Pages Shop");
    console.log("PASS Cloudflare-style 308 /index.html redirect still reloads online under the service worker");

    await pagesContext.setOffline(true);
    await pagesPage.reload();
    await pagesPage.waitForSelector("#tab-quick");
    assert.equal(await pagesPage.evaluate(() => JSON.parse(localStorage.getItem("japan-tax-free-purchases-v1")).purchases[0].shop), "Pages Shop");
    await pagesPage.click("#tab-quick");
    await pagesPage.click("#q-read");
    await pagesPage.waitForSelector("#q-text", {state: "visible"});
    await pagesPage.fill("#q-text", labelled);
    await pagesPage.click('[data-do="read"]');
    assert.equal(await pagesPage.inputValue("#q-shop"), "さくら店");
    assert.equal(await pagesPage.inputValue("#q-amount"), "2180");
    assert.deepEqual(pagesErrors, []);
    console.log("PASS offline reload after 308 redirect preserves purchases and parses a receipt");
  } finally {
    await pagesBrowser.close();
    pagesServer.close();
  }

  const certDir = mkdtempSync(join(tmpdir(), "jtf-cert-"));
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
  const bannerPort = bannerServer.address().port;
  const bannerBrowser = await chromium.launch({
    executablePath: process.env.CHROME_PATH || "/usr/local/bin/google-chrome",
    args: ["--no-sandbox", "--disable-dev-shm-usage", "--host-resolver-rules=MAP japan-tax-free-tracker-staging.pages.dev 127.0.0.1"]
  });
  try {
    for (const width of [320, 390]) {
      const context = await bannerBrowser.newContext({viewport: {width, height: 844}, isMobile: true, hasTouch: true, ignoreHTTPSErrors: true});
      const page = await context.newPage();
      page.setDefaultTimeout(10000);
      await page.goto("https://japan-tax-free-tracker-staging.pages.dev:" + bannerPort + "/");
      await page.waitForSelector("#staging-uat");
      await page.click("#tab-quick");
      await page.waitForSelector("#q-read");
      const banner = await page.locator("#staging-uat").boundingBox();
      const read = await page.locator("#q-read").boundingBox();
      const scan = await page.locator("#q-scan").boundingBox();
      assert.ok(banner && read && scan);
      const overlap = (a, b) => a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y;
      assert.equal(overlap(banner, read), false, width + " banner overlaps Read receipt");
      assert.equal(overlap(banner, scan), false, width + " banner overlaps Scan QR");
      await page.locator("#q-read").click();
      await page.waitForSelector("#q-receipt-root:not([hidden])");
      await page.waitForSelector("#q-text", {state: "visible"});
      await context.close();
    }
    console.log("PASS staging banner stays clear of Read receipt and Scan QR at 320px and 390px");
  } finally {
    await bannerBrowser.close();
    bannerServer.close();
    rmSync(certDir, {recursive: true, force: true});
  }
})().catch(err => {
  console.error(err);
  process.exitCode = 1;
});
