// Run with node --test tests/companion.test.cjs. Synthetic data only.
const { test } = require("node:test");
const assert = require("node:assert/strict");
const { truePrice, readTotal } = require("../companion.js");
const app = require("../app.js");
const op = require("../operators-data.js");
const {readFileSync} = require("node:fs");
const {join} = require("node:path");
test("Price after fees and rewards, with signed comparison",()=>{
  assert.equal(truePrice(11000,850,0.052,1.95,3.6).toFixed(2),"518.36");
  assert.equal(truePrice(11000,0,1,0,0),11000);
});
test("Japanese and English totals, with no subtotal fallback",()=>{
  assert.equal(readTotal("小計 ２５００\n合計 ￥２，７５０"),2750);
  assert.equal(readTotal("Subtotal 100\nTOTAL: ¥110"),110);
  assert.equal(readTotal("小計 4500\n税 450"),null);
});
test("Offline shell contains all versioned scripts and styles",()=>{
  const read=p=>readFileSync(join(__dirname,"..",p),"utf8");
  const urls=[...read("index.html").matchAll(/(?:href|src)="([^"]+\?v=\d+)"/g)].map(m=>m[1]);
  assert.equal(urls.length,9);
  assert.ok(urls.includes("workflow-engine.js?v=10"));
  assert.ok(urls.includes("receipt-parser.js?v=10"));
  for(const url of urls) assert.ok(read("sw.js").includes('"'+url+'"'));
});
test("A post-customs registration can remain outstanding",()=>{
  const row={status:"customs_done",pendingRegistration:true,date:"2026-11-01",operatorDeadline:"2026-12-01"};
  assert.deepEqual(app.upcomingDeadlines([row]).map(d=>d.kind),["operator"]);
  assert.deepEqual(app.upcomingDeadlines([{...row,pendingRegistration:false}]),[]);
});
test("Trip, purchase, departure, reconciliation, backup and merge",()=>{
  // Exercise the event handlers without requiring a browser or a real storage origin.
  global.JTFWorkflow=require("../workflow-engine.js");
  const nodes=new Map(),handlers={};
  const get=id=>{
    if(!nodes.has(id))nodes.set(id,{id,value:"",innerHTML:"",querySelector:()=>({}),setAttribute(){},closest:()=>true,hasAttribute:()=>false});
    return nodes.get(id);
  };
  const state={store:{purchases:[],checks:{},airport:"",departureDate:""}};
  const call=(type,target)=>handlers[type]({target,preventDefault(){}});
  const click=action=>call("click",{closest:()=>({dataset:{do:action}})});
  const submit=id=>call("submit",get(id));
  const input=(id,v)=>{get(id).value=v;call("input",get(id));};
  let en=false,view;
  const render=()=>view.draw(view.rows());
  const before=global.document;
  global.document={querySelectorAll:()=>[],addEventListener:(type,fn)=>{handlers[type]=fn;}};
  global.confirm=()=>true;
  try {
    view=global.createCompanion({...app,state,el:{operator:{options:[{value:"PIE VAT"},{value:"Other"}]},fieldAirport:get("airport")},$:get,
      isEn:()=>en,escapeHtml:s=>String(s).replaceAll("<","&lt;"),cloneStore:structuredClone,
      commitStore:next=>{state.store=next;return true;},render,setTab:()=>{},newId:()=>"demo",
      todayIso:()=>"2026-12-01",operatorsApi:()=>op,estimateNotes:()=>[],statusLabel:p=>p,
      estimateFor:p=>op.estimateNetRefund(p,{method:p.refundMethod,airport:state.store.airport})});
    Object.assign(get("q-reg"),{options:[{},{},{}],previousElementSibling:{}});
    view.bind();render();
    get("jc-name").value="Kyoto";get("jc-port").value="kansai";get("jc-end").value="2026-12-08";
    submit("jc-plan");
    assert.equal(view.active(),"Kyoto");
    assert.match(get("airport-guide").innerHTML,/Visit Japan Web/);
    get("q-shop").value="Demo";get("q-rate").value="mixed";get("q-date").value="2026-12-01";
    input("q-amount","2180");input("q-eight","1080");
    assert.equal(+get("q-tax").value,180);
    get("q-tax").value="180";
    input("q-net","151");input("q-currency","HKD");input("q-fx","0.05");
    submit("jc-quick");
    assert.match(view.rows()[0].notes,/HKD 101.45/);
    assert.equal(view.rows()[0].receivedYen,null);
    assert.equal(view.rows().length,1);
    assert.equal(view.rows()[0].trip,"Kyoto");
    click("customs:0");
    assert.equal(view.rows()[0].status,"customs_done");
    assert.equal(view.rows()[0].pendingRegistration,true);
    const form=get("refund-0");
    form.hasAttribute=()=>true;form.dataset={refund:"0"};
    get("pending-0").checked=false;get("actual-0").value="0";
    submit("refund-0");
    assert.equal(app.computeTotals(view.rows()).confirmedActual,0);
    get("actual-0").value="151";submit("refund-0");
    assert.equal(app.computeTotals(view.rows()).confirmedActual,151);
    const backup=app.parseImport(JSON.stringify(app.exportPayload(state.store)));
    assert.equal(backup.extras.checks["jtf:receipt:demo"].actual,151);
    const merged={checks:{}};
    view.mergeTrips(merged,backup.extras.checks);
    view.mergeRow(merged,backup.extras.checks,"demo","other");
    assert.equal(merged.checks["jtf:receipt:other"].actual,151);
    view.remove(merged,"other");
    assert.ok(!merged.checks["jtf:receipt:other"]);
    en=true;get("jc-name").value="Kobe";get("jc-port").value="kobe";submit("jc-plan");
    assert.doesNotMatch(get("airport-guide").innerHTML,/Visit Japan Web/);
    assert.equal(view.rows().length,0);
    click("folder:0");
    assert.equal(state.store.airport,"kansai");
    assert.equal(view.rows()[0].receivedYen,151);
    assert.match(get("view-home").innerHTML,/Received/);
  } finally { global.document=before;delete global.confirm; }
});
test("Receipt parser never truncates malformed yen totals",()=>{
  for(const text of ["Total 2,4", "合計 98.50","TOTAL 500O","合計 ２ １００","Total 99999999999999999"])
    assert.equal(readTotal(text),null);
  assert.equal(readTotal("合計： １２，３４５ 円"),12345);
});
test("Ambiguous receipt metadata cannot be applied to two purchases",()=>{
  const row={id:"same",shop:"Demo",date:"2026-12-01",amount:11000,tax:1000,operator:"PIE VAT"};
  assert.equal(app.parseImport(JSON.stringify([row,row])).error,"import.duplicateId");
  const est=op.estimateNetRefund(row,{method:"card"});
  assert.deepEqual([est.netMin,est.netMax],[664,822]);
});
test("Method and merchant dependent fees stay qualified",()=>{
  for(const operator of ["WAmazing","Tourego","Ocean"]) {
    const price=op.estimateNetRefund({shop:"Demo",amount:11000,tax:1000,operator},{method:"card"});
    assert.equal(price.feeKnowledge,"partial");
  }
});
test("File legacy receipts without changing stored rows or manual choices",()=>{
  const view=global.createCompanion({daysUntil:app.daysUntil});
  const rows=["first","last","kept","manual","outside"].map(id=>({
    id,trip:id==="manual"?"Custom":"",
    date:id==="last"?"2027-01-03":id==="outside"?"2027-01-04":"2026-12-31"
  }));
  const original=structuredClone(rows);
  const store={purchases:rows,checks:{
    "jtf:trips":[{name:"Tokyo",start:"2026-12-31",departure:"2027-01-03"},
      {name:"Missing dates"},{name:"Bad",start:"2026-02-31",departure:"2027-01-03"}],
    "jtf:receipt:kept":{unassignedOn:"2026-12-31"},
    "jtf:receipt:first":{actual:0,draft:true}
  }};
  view.fileReceipts(store);
  assert.deepEqual(store.purchases.map(p=>p.trip),["Tokyo","Tokyo","","Custom",""]);
  assert.deepEqual(rows,original);
  const filed=structuredClone(store);
  view.fileReceipts(store);
  assert.deepEqual(store,filed);
  store.checks["jtf:trips"][0].departure="2027-01-01";
  view.fileReceipts(store);
  assert.equal(store.purchases[1].trip,"");
  assert.equal(store.checks["jtf:receipt:first"].actual,0);
  assert.equal(store.checks["jtf:receipt:first"].draft,true);
});
