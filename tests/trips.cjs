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
    await p.fill("#field-date","2027-04-01");
    assert.equal(await p.inputValue("#field-trip"),"大阪美食之旅");
    await p.fill("#field-date","2027-04-05");
    assert.equal(await p.inputValue("#field-trip"),"");
    await p.click("#btn-cancel");
    await p.click("#jc-scope");
    await action("all-trips");
    await p.click("#tab-quick");
    await p.fill("#q-date","2027-04-02");
    assert.match(await p.innerText("#q-trip option:checked"),/大阪/);
    assert.deepEqual(errors,[]);
    console.log("PASS folders, inclusive dates, overlaps, manual override, full editor and all trips");
  } finally {await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
