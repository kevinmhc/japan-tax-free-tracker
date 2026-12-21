// Run from the repo root with the main v7 and previous preview commits available.
const {chromium,devices}=require("playwright-core");
const assert=require("node:assert/strict");
const {createServer}=require("node:http");
const {execFileSync}=require("node:child_process");
const {readFileSync}=require("node:fs");
const v7="02fde256e15d93e8b86182be6c802675c2f514df";
const preview="3900799eb33ad6b736853abe8f107b4f781f7d38";
let rev=preview;
const server=createServer((req,res)=>{
  const file=req.url.split("?")[0].slice(1)||"index.html";
  if(!/^[\w.-]+$/.test(file))return res.writeHead(404).end();
  try {
    const body=rev?execFileSync("git",["show",rev+":"+file]):readFileSync(file);
    const mime={html:"text/html;charset=utf-8",js:"application/javascript",css:"text/css",png:"image/png",webmanifest:"application/manifest+json"};
    res.writeHead(200,{"Content-Type":mime[file.split(".").pop()]||"application/octet-stream","Cache-Control":"no-store"}).end(body);
  }catch{res.writeHead(404).end()}
});
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||"/usr/bin/chromium"});
 try{
  await new Promise(resolve=>server.listen(0,"127.0.0.1",resolve));
  const url="http://127.0.0.1:"+server.address().port+"/";
  const ctx=await browser.newContext({...devices["Pixel 5"]});
  const old=await ctx.newPage();
  await old.goto(url);
  await old.evaluate(async()=>{await navigator.serviceWorker.ready});
  rev=null;
  await old.evaluate(async()=>{await (await navigator.serviceWorker.ready).update()});
  await old.waitForFunction(async()=> (await caches.keys()).some(k=>k.endsWith(":10-smart-receipt-staging-9")));
  await old.close();
  const p=await ctx.newPage();
  p.setDefaultTimeout(7000);
  const errors=[];
  p.on("pageerror",e=>errors.push(e.message));
  p.on("dialog",async d=>{if(d.type()!=="confirm")errors.push(d.message());await d.accept()});
  await p.goto(url);
  await p.waitForFunction(async()=> (await caches.keys()).some(k=>k.endsWith(":10-smart-receipt-staging-9")));
  assert.equal(await p.evaluate(async()=> (await caches.keys()).some(k=>k.endsWith(":9-quick-company"))),false);
  assert.equal(await p.evaluate(async()=>{
    const cache=await caches.open((await caches.keys()).find(k=>k.endsWith(":10-smart-receipt-staging-9")));
    return !!(await cache.match(new URL("receipt-parser.js?v=10", location.href).href));
  }),true);
  await ctx.setOffline(true);
  await p.reload();
  for(const [dest,selector] of [["trip","[data-do=new-trip]"],["price","#q-net"],["receipt","#q-text"],["settings","#btn-export"],["purchases","#view-purchases"]]){
    await p.click("#menu-open");
    await p.click(`[data-destination="${dest}"]`);
    await p.waitForSelector(selector);
    assert.equal(await p.isVisible("#jc-menu"),false);
    if(dest==="receipt") await p.click("#q-receipt-done");
  }
  await p.reload();
  await p.click("#tab-home");
  await p.click('#view-home .welcome [data-do="quick"]');
  assert.equal(await p.isVisible("#q-options-tax"),false);
  assert.equal(await p.isVisible("#q-calc"),false);
  assert.match(await p.innerText("#q-day-label"),/\d{4}/);
  await p.fill("#q-shop","Test shop");
  await p.fill("#q-date","2026-11-30");
  assert.match(await p.innerText("#q-day-label"),/2026/);
  await p.fill("#q-amount","2180");
  await p.click("#q-toggle");
  await p.selectOption("#q-rate","mixed");
  await p.fill("#q-eight","1080");
  await p.click("#q-toggle");
  assert.match(await p.innerText("#q-tax-label"),/180/);
  await p.click("#q-scan");
  await p.click("#btn-scan-close");
  assert.equal(await p.isVisible("#sheet-root"),false);
  assert.equal(await p.inputValue("#q-shop"),"Test shop");
  await p.click("#q-scan");
  await p.setInputFiles("#scan-file","tests/fixtures/jtr-qr.png");
  await p.waitForSelector("#scan-root",{state:"hidden"});
  for(const [field,value] of Object.entries({shop:"Test shop",date:"2026-11-30",amount:"2180",tax:"180",operator:"J-TaxRefund"})){
    assert.equal(await p.inputValue("#field-"+field),value);
  }
  await p.click("#btn-cancel");
  console.log("PASS offline quick scan, cancel, QR photo and draft transfer");
  await p.click("#tab-home");
  await p.click('[data-do="plan"]');
  await p.fill("#jc-name","Osaka");
  await p.selectOption("#jc-port","kansai");
  await p.click("#jc-plan .jc-main");
  assert.equal(await p.locator(".welcome").count(),0);
  await p.click('[data-do="calculator"]');
  await p.click("#q-read");
  await p.fill("#q-text","小計 10000\n合計 ￥１１，０００");
  await p.fill("#q-amount","");
  await p.click('[data-do="read"]');
  assert.equal(await p.inputValue("#q-amount"),"11000");
  await p.fill("#q-net","800");
  await p.fill("#q-fx","0.05");
  assert.match(await p.innerText("#q-cost"),/510.00/);
  await p.selectOption("#q-currency","TWD");
  assert.equal(await p.inputValue("#q-fx"),"");
  for(const [shop,date] of [["First","2026-12-01"],["Latest","2026-12-02"]]){
    await p.click("#tab-quick");
    await p.fill("#q-shop",shop);await p.fill("#q-date",date);await p.fill("#q-amount","11000");
    if(shop==="First") await p.selectOption("#q-operator","Global Blue");
    await p.click("#jc-quick section .jc-main");
    if (await p.locator("#reg-guide-root").isVisible()) await p.click("#reg-guide-later");
  }
  await p.locator(".purchase-card").filter({hasText:"First"}).click();
  await p.click("#purchase-detail-edit");
  assert.equal(await p.inputValue("#field-operator"),"Global Blue");
  await p.click("#btn-cancel");
  await p.click("#tab-home");
  await p.click('[data-do="review:0"]');
  assert.equal(await p.inputValue("#field-shop"),"Latest");
  await p.selectOption("#field-operator","PIE VAT");
  await p.click("#btn-save");
  await p.click("#tab-checklist");
  await p.click('[data-do="customs:0"]');
  await p.click("#tab-inbox");
  await p.uncheck("#pending-0");
  await p.fill("#due-1","2027-01-01");
  await p.fill("#actual-0","800");
  await p.click("#refund-0 .jc-main");
  assert.equal(await p.inputValue("#due-1"),"2027-01-01");
  const data=()=>p.evaluate(()=>JSON.parse(localStorage.getItem("japan-tax-free-purchases-v1")));
  const saved=await data();
  assert.equal(saved.purchases[0].status,"not_registered");
  assert.equal(saved.purchases[1].status,"refund_received");
  const key="jtf:receipt:"+saved.purchases[1].id;
  assert.equal(saved.checks[key].actual,800);
  await p.click("#btn-settings");
  const [download]=await Promise.all([p.waitForEvent("download"),p.click("#btn-export")]);
  await p.setInputFiles("#import-file",{name:"backup.json",mimeType:"application/json",buffer:readFileSync(await download.path())});
  await p.click("#btn-import-merge");
  const merged=await data();
  assert.equal(merged.purchases.length,4);
  assert.equal(merged.checks["jtf:receipt:"+merged.purchases[3].id].actual,800);
  console.log("PASS worker upgrade, offline reload, OCR paste, currency, trip, receipt order, reconciliation, JSON merge");
  await ctx.setOffline(false);
  await p.evaluate(async()=>{await (await navigator.serviceWorker.ready).unregister()});
  await p.goto("about:blank");
  rev=v7;
  await p.goto(url);
  await p.click('input[name="group-by"][value="operator"]');
  assert.equal((await data()).checks[key].actual,800);
  rev=null;
  await p.reload();
  await p.click("#tab-inbox");
  assert.equal(await p.inputValue("#actual-0"),"800");
  assert.deepEqual(errors,[]);
  console.log("PASS v9 → v7 save → v9 with actual refund intact");
 }finally{await browser.close();server.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
