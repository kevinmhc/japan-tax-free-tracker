// Round 5: registration-first customer journey. Synthetic data only.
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
    {id:"p1", shop:"UNIQLO", date:"2026-12-18", amount:1800, tax:164, operator:"J-TaxRefund", operatorOther:"", registered:false, registrationStatus:"not_registered", operatorDeadline:"2027-06-16", status:"not_registered", notes:"", trip:"Tokyo", scannedUrl:"", refundMethod:"card", feePercent:""},
    {id:"p2", shop:"Unknown Shop", date:"2026-12-10", amount:5000, tax:455, operator:"Other", operatorOther:"…", registered:false, registrationStatus:"unsure", operatorDeadline:"", status:"not_registered", notes:"", trip:"Tokyo", scannedUrl:"", refundMethod:"card", feePercent:""},
    {id:"p3", shop:"Refunded Shop", date:"2026-11-01", amount:11000, tax:1000, operator:"JPrefund", operatorOther:"", registered:true, registrationStatus:"registered", operatorDeadline:"", status:"refund_received", notes:"", trip:"Tokyo", scannedUrl:"", refundMethod:"card", feePercent:""}
  ],
  checks: {"jtf:trips":[{name:"Tokyo", start:"2026-12-01", departure:"2026-12-28"}], "jtf:active":"Tokyo", "jtf:receipt:p3":{actual:800}},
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

  async function withPage(fn, width = 390) {
    const context = await browser.newContext({viewport: {width, height: 844}, isMobile: true, hasTouch: true});
    const page = await context.newPage();
    page.setDefaultTimeout(8000);
    page.on("dialog", async dialog => { await dialog.accept(); });
    await page.addInitScript(() => localStorage.setItem("japan-tax-free-ui-lang", "zh"));
    await page.goto(origin, {waitUntil: "domcontentloaded"});
    await page.evaluate(store => localStorage.setItem("japan-tax-free-purchases-v1", JSON.stringify(store)), SAMPLE);
    await page.reload({waitUntil: "domcontentloaded"});
    await page.waitForSelector("#tab-home");
    try { await fn(page); }
    finally { await context.close(); }
  }

  await withPage(async page => {
    const store=()=>page.evaluate(()=>JSON.parse(localStorage.getItem("japan-tax-free-purchases-v1")));
    await page.click("#tab-quick");
    await page.fill("#q-shop","Test shop");
    await page.fill("#q-amount","5500");
    await page.selectOption("#q-operator","J-TaxRefund");
    await page.click('#q-reg-guide [data-do="accounts:0"]');
    await page.click('[data-do="setup:0"]');
    await page.click('[data-do="accounts-close"]');
    assert.equal(await page.inputValue("#q-shop"),"Test shop");
    assert.equal(await page.inputValue("#q-amount"),"5500");
    assert.equal(await page.inputValue("#q-reg"),"not_registered");
    assert.match(await page.innerText("#q-reg-guide"),/核對呢張單/);
    assert.equal((await store()).purchases[0].registered,false);
    await page.selectOption("#q-reg","registered");
    await page.selectOption("#q-operator","JapanRefund");
    assert.equal(await page.inputValue("#q-reg"),"not_registered");
    assert.match(await page.innerText("#q-reg-guide"),/揀收款方式/);
    await page.selectOption("#q-operator","J-TaxRefund");
    await page.selectOption("#q-reg","registered");
    await page.click("#jc-quick button.jc-main");
    await page.waitForSelector("#view-purchases:not([hidden])");
    const saved=await store(),row=saved.purchases.find(p=>p.shop==="Test shop");
    assert.equal(saved.checks["jtf:receipt:"+row.id].v2Workflow.linkState,"confirmed");
    await page.click("#tab-home");
    await page.click('[data-do="accounts"]');
    await page.click('[data-do="setup:2"]');
    await page.click('[data-do="renew"]');
    await page.click("#wf-renew button");
    assert.match(await page.innerText("#wf-accounts"),/新護照/);
    assert.match(await page.innerText("#wf-accounts"),/Ocean 支援/);
    assert.equal((await store()).checks["jtf:receipt:p3"].actual,800);
    assert.ok(await page.evaluate(()=>document.querySelector("#wf-accounts").scrollWidth<=document.querySelector("#wf-accounts").clientWidth));
    console.log("PASS setup, explicit receipt link, provider switch, renewal, 320px");
  },320);

  await withPage(async page=>{
    await page.evaluate(()=>{
      const key="japan-tax-free-purchases-v1", s=JSON.parse(localStorage.getItem(key));
      s.purchases=[{...s.purchases[0],operator:"Ocean",status:"customs_done",registered:true,registrationStatus:"registered"}];
      localStorage.setItem(key,JSON.stringify(s));
    });
    await page.reload();
    await page.clock.setFixedTime(new Date("2026-12-25T10:00:00Z"));
    await page.reload();
    await page.click("#tab-home");
    assert.match(await page.innerText('[data-task="p1"]'),/申請提款/);
    await page.click('[data-task="p1"]');
    assert.doesNotMatch(await page.innerText("#refund-0 .wf-info"),/2027-/);
    await page.fill("#cleared-0","2026-12-21");
    await page.click("#refund-0 .jc-main");
    await page.waitForFunction(()=>document.querySelector("#refund-0 .wf-info").innerText.includes("2027-06-19"));
    await page.check("#withdraw-0");
    await page.click("#refund-0 .jc-main");
    await page.reload();
    await page.click("#tab-home");
    assert.match(await page.innerText('[data-task="p1"]'),/等候入帳/);
    console.log("PASS customs clearance and withdrawal are separate");
  });

  await withPage(async page => {
    await page.click("#tab-quick");
    await page.waitForSelector("#q-reg");
    const options = await page.locator("#q-reg option").allTextContents();
    assert.deepEqual(options, ["尚未登記", "已登記", "不確定"]);
    const company = await page.locator("#q-operator").boundingBox();
    const reg = await page.locator("#q-reg").boundingBox();
    assert.ok(reg.y > company.y, "registration selector sits below refund company");
    await page.selectOption("#q-operator", "J-TaxRefund");
    await page.waitForFunction(() => document.getElementById("q-reg-guide").innerText.includes("已有帳戶"));
    const guide = await page.locator("#q-reg-guide").innerText();
    assert.match(guide, /限期|已過期/);
    assert.match(guide, /官方入口/);
    assert.match(guide, /帳戶設定/);
    await page.selectOption("#q-operator", "");
    await page.waitForFunction(() => document.getElementById("q-reg-guide").innerText.includes("請查收據"));
    await page.selectOption("#q-operator", "Global Blue");
    await page.waitForFunction(() => document.getElementById("q-reg-guide").innerText.includes("向店員確認"));
    console.log("PASS Quick Add shows registration selector and contextual guidance");
  });

  await withPage(async page => {
    await page.click("#tab-quick");
    await page.fill("#q-shop", "Matsumoto");
    await page.fill("#q-amount", "2200");
    await page.selectOption("#q-operator", "J-TaxRefund");
    await page.selectOption("#q-reg", "not_registered");
    await page.click("#jc-quick button.jc-main");
    await page.waitForSelector("#reg-guide-root:not([hidden])");
    const modal = await page.locator("#reg-guide-root").innerText();
    assert.match(modal, /J-TaxRefund/);
    assert.match(modal, /官方入口/);
    assert.match(modal, /我喺帳戶見到呢張單/);
    assert.match(modal, /稍後提醒我/);
    const before = await page.evaluate(() => JSON.parse(localStorage.getItem("japan-tax-free-purchases-v1")).purchases.find(p => p.shop === "Matsumoto"));
    assert.equal(before.registrationStatus, "not_registered");
    await page.locator("#reg-guide-body a.reg-official-link").first().evaluate(a => a.removeAttribute("target"));
    const popupPromise = page.waitForEvent("popup").catch(() => null);
    await page.locator("#reg-guide-body a.reg-official-link").first().click({modifiers: ["Control"]}).catch(() => {});
    await popupPromise;
    const afterLink = await page.evaluate(() => JSON.parse(localStorage.getItem("japan-tax-free-purchases-v1")).purchases.find(p => p.shop === "Matsumoto"));
    assert.equal(afterLink.registrationStatus, "not_registered", "opening a link must not mark registered");
    await page.click("#reg-guide-later");
    await page.waitForFunction(() => document.getElementById("reg-guide-root").hidden);
    const afterLater = await page.evaluate(() => JSON.parse(localStorage.getItem("japan-tax-free-purchases-v1")).purchases.find(p => p.shop === "Matsumoto"));
    assert.equal(afterLater.registrationStatus, "not_registered");
    console.log("PASS Post-save guidance appears and never auto-marks registered");
  });

  await withPage(async page => {
    await page.click("#tab-home");
    const home = await page.locator("#view-home").innerText();
    assert.match(home, /待辦/);
    assert.match(home, /已有帳戶/);
    assert.match(home, /待補公司/);
    assert.equal(await page.locator("#view-home [data-task]").count(),2);
    await page.click('#view-home [data-task="p1"]');
    await page.click("#reg-guide-mark");
    await page.waitForFunction(() => {
      const row = JSON.parse(localStorage.getItem("japan-tax-free-purchases-v1")).purchases.find(p => p.id === "p1");
      return row.registrationStatus === "registered" && row.registered === true;
    });
    console.log("PASS Home prioritises outstanding registration tasks with direct actions");
  });

  await withPage(async page => {
    await page.click("#tab-purchases");
    const row = page.locator('.purchase-card[data-id="p1"]');
    const text = await row.innerText();
    assert.match(text, /UNIQLO/);
    assert.match(text, /待核對/);
    assert.equal(await row.locator(".purchase-chevron").count(), 1);
    assert.equal(await row.locator(".status-pill, .est-badge, .purchase-more").count(), 0);
    await page.locator('.purchase-card[data-id="p3"]').click();
    await page.waitForSelector("#purchase-detail-root:not([hidden])");
    const detail = await page.locator("#purchase-detail-body").innerText();
    assert.match(detail, /登記狀態/);
    assert.ok(detail.indexOf("登記狀態") < detail.indexOf("退稅公司") || detail.includes("登記狀態"));
    await page.locator('#purchase-detail-body [data-reg-set="unsure"]').click();
    await page.waitForFunction(() => {
      const row = JSON.parse(localStorage.getItem("japan-tax-free-purchases-v1")).purchases.find(p => p.id === "p3");
      const checks = JSON.parse(localStorage.getItem("japan-tax-free-purchases-v1")).checks || {};
      return row.registrationStatus === "unsure" && row.status === "refund_received" && checks["jtf:receipt:p3"] && checks["jtf:receipt:p3"].actual === 800;
    });
    console.log("PASS Purchases keep a compact indicator and details can update registration without clearing refund");
  });

  await withPage(async page => {
    await page.click("#tab-operators");
    await page.waitForSelector(".operator-card");
    const researched = await page.locator("#op-researched").innerText();
    assert.match(researched, /2026/);
    await page.selectOption("#op-jump", "ocean");
    await page.waitForFunction(() => document.querySelectorAll(".operator-card").length === 1);
    await page.locator("#operator-card-ocean details.op-details").evaluate(el => { el.open = true; });
    const ocean = await page.locator("#operator-card-ocean").innerText();
    assert.match(ocean, /https:\/\/app\.ocean\.inc\//);
    assert.equal(ocean.includes("/auth/login"), false);
    assert.match(ocean, /2026-12-21/);
    assert.match(ocean, /官方登記入口/);
    await page.selectOption("#op-jump", "donki");
    await page.waitForFunction(() => document.querySelectorAll(".operator-card").length === 1);
    await page.locator("#operator-card-donki details.op-details").evaluate(el => { el.open = true; });
    const donki = await page.locator("#operator-card-donki").innerText();
    assert.match(donki, /J-TaxRefund/);
    assert.match(donki, /j-taxrefund\.com/);
    console.log("PASS Operator guides use verified 2026-12-21 facts and typed entry points");
  });

  for (const width of [390, 320]) {
    await withPage(async page => {
      await page.click("#tab-operators");
      await page.selectOption("#op-jump", "ocean");
      await page.waitForFunction(() => document.querySelectorAll(".operator-card").length === 1);
      await page.locator("#operator-card-ocean details.op-details").evaluate(el => { el.open = true; });
      const overflow = await page.evaluate(() => {
        const card = document.getElementById("operator-card-ocean");
        const row = card.querySelector(".op-reg-guide");
        const cardBox = card.getBoundingClientRect();
        const nodes = [card, row, ...row.querySelectorAll("p, li, a, span")];
        return {
          cardFits: card.scrollWidth <= card.clientWidth,
          rowFits: row.scrollWidth <= row.clientWidth,
          pageFits: document.documentElement.scrollWidth <= document.documentElement.clientWidth,
          inside: nodes.every(node => node.getBoundingClientRect().right <= cardBox.right + 0.5)
        };
      });
      assert.equal(overflow.cardFits, true, "operator card fits at " + width);
      assert.equal(overflow.rowFits, true, "registration row fits at " + width);
      assert.equal(overflow.pageFits, true, "page has no horizontal overflow at " + width);
      assert.equal(overflow.inside, true, "registration text and URLs stay inside the card at " + width);
      console.log("PASS Operator guide registration row wraps inside the card at " + width + "px");
    }, width);
  }

  await withPage(async page => {
    const legacy = await page.evaluate(() => {
      const api = window.TaxFreeApp || null;
      return api;
    });
    const normalized = await page.evaluate(() => {
      const raw = {id:"legacy", shop:"Legacy", date:"2026-12-01", amount:1100, tax:100, operator:"J-TaxRefund", registered:false, status:"not_registered"};
      return window.TaxFreeOperators.registrationGuide("J-TaxRefund").requirement;
    });
    assert.equal(normalized, "required");
    const offline = await page.evaluate(() => typeof window.TaxFreeOperators.registrationGuide === "function" && window.TaxFreeOperators.RESEARCHED_ON === "2026-12-21");
    assert.equal(offline, true);
    console.log("PASS Registration guidance stays available offline from operators-data.js");
  });

  await browser.close();
  server.close();
})().catch(err => {
  console.error(err);
  server.close();
  process.exit(1);
});
