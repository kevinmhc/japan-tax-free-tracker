// Run against a local test server in a fresh mobile browser context.
const {chromium}=require("playwright-core");
const assert=require("node:assert/strict");
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||"/usr/bin/chromium"});
  try {
    const p=await browser.newPage({viewport:{width:390,height:760},isMobile:true,hasTouch:true,colorScheme:"dark"});
    p.setDefaultTimeout(6000);
    const errors=[];
    p.on("pageerror",e=>errors.push(e.message));
    await p.goto(process.env.TEST_URL||"http://127.0.0.1:8090/#trips");
    const action=id=>p.click('[data-do="'+id+'"]');
    const snap=async name=>{
      if(process.env.SHOTS) await p.screenshot({path:process.env.SHOTS+"/"+name+".png"});
    };
    const stored=()=>p.evaluate(()=>JSON.parse(localStorage.getItem("japan-tax-free-purchases-v1")));
    async function create(name,start,end){
      await action("new-trip");
      assert.equal(await p.inputValue("#jc-name"),"");
      await p.fill("#jc-name",name);
      await p.fill("#jc-start",start);
      await p.fill("#jc-end",end);
      await snap("create-trip");
      await p.click("#jc-plan .jc-main");
      await p.waitForSelector("#view-home");
      await p.click("#jc-scope");
    }
    await create("東京賞櫻","2027-03-25","2027-03-30");
    await create("大阪美食之旅","2027-03-30","2027-04-04");
    await snap("folders");
    await p.click("#tab-quick");
    await p.fill("#q-shop","MUJI");
    await p.fill("#q-amount","11000");
    await p.fill("#q-date","2027-03-25");
    assert.match(await p.innerText("#q-trip option:checked"),/東京/);
    await snap("auto-trip");
    await p.click("#jc-quick section .jc-main");
    if (await p.locator("#reg-guide-root").isVisible()) await p.click("#reg-guide-later");
    assert.equal((await stored()).purchases[0].trip,"東京賞櫻");
    assert.equal(await p.locator(".purchase-card").count(),1);
    await p.click("#tab-quick");
    await p.fill("#q-date","2027-04-04");
    assert.match(await p.innerText("#q-trip option:checked"),/大阪/);
    await p.fill("#q-date","2027-03-30");
    assert.equal(await p.locator("#q-trip").evaluate(s=>s.validity.valueMissing),true);
    await p.selectOption("#q-trip",":東京賞櫻");
    await p.fill("#q-date","2027-04-01");
    assert.equal(await p.inputValue("#q-trip"),":東京賞櫻");
    await p.click("#q-tools > summary");
    await action("full");
    assert.equal(await p.inputValue("#field-trip"),"東京賞櫻");
    await p.click("#btn-cancel");
    await p.click("#tab-purchases");
    await p.click("#btn-add");
    await p.waitForSelector("#view-quick:not([hidden])");
    await p.selectOption("#q-trip","auto");
    if (!(await p.locator("#q-tools").evaluate(node => node.open))) await p.click("#q-tools > summary");
    await p.click('#q-tools [data-do="full"]');
    await p.waitForSelector("#sheet-root:not([hidden])");
    await p.fill("#field-date","2027-04-01");
    assert.equal(await p.inputValue("#field-trip"),"大阪美食之旅");
    await p.fill("#field-date","2027-04-05");
    assert.equal(await p.inputValue("#field-trip"),"");
    await p.click("#btn-cancel");
    await p.click("#tab-purchases");
    await p.click(".purchase-card");
    await p.click("#purchase-detail-edit");
    assert.equal(await p.inputValue("#field-trip"),"東京賞櫻");
    await p.selectOption("#field-trip","大阪美食之旅");
    await p.fill("#field-date","2027-03-26");
    assert.equal(await p.inputValue("#field-trip"),"大阪美食之旅");
    await snap("edit-folder");
    await p.click("#btn-save");
    await p.waitForSelector("#sheet-root",{state:"hidden"});
    const moved=await stored();
    assert.equal(moved.purchases[0].trip,"大阪美食之旅");
    assert.equal(moved.checks["jtf:receipt:"+moved.purchases[0].id].draft,true);
    await p.reload();
    await p.click("#tab-purchases");
    await p.click(".purchase-card");
    await p.click("#purchase-detail-edit");
    assert.equal(await p.inputValue("#field-trip"),"大阪美食之旅");
    await p.selectOption("#field-trip","");
    await p.click("#btn-save");
    await p.waitForSelector("#sheet-root",{state:"hidden"});
    assert.equal((await stored()).purchases[0].trip,"");
    await p.click("#jc-scope");
    await action("all-trips");
    await p.click("#tab-quick");
    await p.fill("#q-date","2027-04-02");
    assert.match(await p.innerText("#q-trip option:checked"),/大阪/);
    // Simulate a pre-existing backup with no assignment metadata.
    await p.evaluate(()=>{
      const key="japan-tax-free-purchases-v1";
      const store=JSON.parse(localStorage.getItem(key));
      store.checks={};
      store.purchases=["2027-03-24","2027-03-25","2027-03-30","2027-04-04","2027-03-27"].map((date,i)=>({
        ...store.purchases[0],id:"row"+i,date,trip:i===4?"Other":""
      }));
      store.checks["jtf:receipt:row1"]={actual:321,missing:true};
      localStorage.setItem(key,JSON.stringify(store));
    });
    await p.goto(new URL("#trips",p.url()).href);
    await p.reload();
    await create("Tokyo","2027-03-25","2027-03-30");
    const labels=async()=> (await stored()).purchases.map(row=>row.trip);
    assert.deepEqual(await labels(),["","Tokyo","Tokyo","","Other"]);
    await create("Osaka","2027-03-30","2027-04-04");
    assert.deepEqual(await labels(),["","Tokyo","","Osaka","Other"]);
    await p.locator(".folder").filter({hasText:"Tokyo"}).locator("[data-do^='edit-trip']").click();
    await p.fill("#jc-start","2027-03-24");
    await p.fill("#jc-end","2027-03-29");
    await p.click("#jc-plan .jc-main");
    assert.deepEqual(await labels(),["Tokyo","Tokyo","Osaka","Osaka","Other"]);
    const meta=(await stored()).checks["jtf:receipt:row1"];
    assert.equal(meta.actual,321);
    assert.equal(meta.missing,true);
    // Existing profiles should match on load without a startup write.
    await p.evaluate(()=>{
      const key="japan-tax-free-purchases-v1";
      const data=JSON.parse(localStorage.getItem(key));
      data.purchases[0].trip="";
      delete data.checks["jtf:receipt:row0"];
      localStorage.setItem(key,JSON.stringify(data));
    });
    await p.reload();
    assert.equal(await p.innerText("#jc-scope"),"Tokyo");
    await p.click("#tab-purchases");
    assert.equal(await p.locator(".purchase-card").count(),2);
    assert.equal((await labels())[0],"");
    assert.deepEqual(errors,[]);
    console.log("PASS folders, inclusive dates, overlaps, manual override, full editor and all trips");
  } finally {await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
