// Run with node tests/workflow.test.cjs from a checkout with v9 history.
const {test} = require("node:test");
const assert = require("node:assert/strict");
const {execFileSync} = require("node:child_process");
const vm = require("node:vm");
const app = require("../app.js");
const {setProfile, renewPassport, mergeSetup, forPurchase} = require("../workflow-engine.js");
const today = "2026-12-21";
const profiles = "jtf:operator-profiles", receipt = "jtf:receipt:one";
const row = {id:"one", operator:"J-TaxRefund", shop:"Demo", date:"2026-12-20",
  amount:2180, tax:180, status:"not_registered", registered:false};
const next = (patch={}, checks={}) => forPurchase({...row,...patch}, checks, today);
const ready = setProfile({}, "j-taxrefund", {accountStatus:"ready",lastTrackerConfirmedAt:today});
const customs = {status:"customs_done", operator:"Ocean"};
const workflow = w => ({[receipt]:{v2Workflow:w}});

test("explicit zero is received and missing actual is a separate prompt",()=>{
  const p={status:"refund_received"};
  assert.deepEqual(next(p,{[receipt]:{actual:0}}),{kind:"complete",actual:0,due:null,linkState:"unverified"});
  for (const value of [null,"0",true,-1,[],1.2]) assert.equal(next(p,{[receipt]:{actual:value}}).kind,"record_amount");
});
test("legacy status, passport setup and portal confirmation remain distinct",()=>{
  for(const status of ["registered","customs_done"])
    assert.equal(next({status},ready).linkState,"legacy_marked_registered");
  assert.equal(next().kind,"check_setup");
  assert.equal(next({},ready).kind,"check_purchase_link");
  const linked={...ready,...workflow({operator:row.operator,linkState:"confirmed"})};
  assert.equal(next({},linked).kind,"complete_customs");
  assert.equal(next({operator:"JapanRefund"},linked).linkState,"unverified");
  assert.equal(next({}, {...ready,...workflow({linkState:"not_found"})}).kind,"find_purchase");
});
test("legacy array import assigns IDs and JapanRefund requires a method on each receipt",()=>{
  const result=app.parseImport(JSON.stringify([{...row,id:undefined,operator:"JapanRefund"}]));
  assert.ok(result.ok && result.purchases[0].id);
  assert.equal(result.purchases[0].refundMethod,"card");
  assert.equal(next(result.purchases[0],setProfile({},"japanrefund",{accountStatus:"ready"})).kind,"choose_receipt_method");
  assert.equal(next(result.purchases[0],{["jtf:receipt:"+result.purchases[0].id]:{v2Workflow:{txRegState:"completed"}}}).kind,"complete_customs");
});
test("renewal only affects applicable providers on new purchases",()=>{
  let c={...ready,[receipt]:{actual:1800},"jtf:trips":[{name:"Tokyo"}]};
  for(const id of ["jprefund","ocean","japanrefund"]) c=setProfile(c,id,{accountStatus:"ready"});
  const copy=structuredClone(c), updated=renewPassport(c,today);
  assert.deepEqual(c,copy);
  assert.equal(updated[receipt],c[receipt]);
  assert.equal(updated["jtf:trips"],c["jtf:trips"]);
  assert.equal(next({status:"refund_received"},updated).actual,1800);
  assert.equal(next({},updated).kind,"check_purchase_link");
  for(const [operator,action] of [["J-TaxRefund","create_new_account"],["Ocean","contact_support_no_duplicate"],
    ["JPrefund","update_in_account"],["JapanRefund","choose_receipt_method"]])
    assert.equal(next({operator,date:today},updated).kind,action);
  assert.equal(renewPassport(updated,today),updated);
});
test("tracker confirmation does not backfill external login or infer expiry",()=>{
  assert.equal(ready[profiles]["j-taxrefund"].lastProviderLoginAt,null);
  const old=setProfile(ready,"j-taxrefund",{lastTrackerConfirmedAt:"2024-12-21"});
  assert.equal(next({},old).kind,"check_account_activity");
  assert.equal(next({},setProfile(old,"j-taxrefund",{lastProviderLoginAt:today})).kind,"check_purchase_link");
});
test("manual withdrawals need their own events and a known trigger for countdowns",()=>{
  assert.equal(next(customs).kind,"request_withdrawal");
  assert.equal(next(customs).due,null);
  for(const customsDoneAt of ["2026-12-22","2026-12-19","2026-02-30",null])
    assert.equal(next(customs,workflow({customsDoneAt})).due,null);
  assert.equal(next(customs,workflow({customsDoneAt:today})).due,"2027-06-19");
  assert.equal(next(customs,workflow({withdrawnAt:today})).kind,"track_refund");
  assert.equal(next(customs,{[receipt]:{failed:true}}).kind,"resolve_failed_refund");
  assert.equal(next({...customs,operator:"PIE VAT",date:"2026-08-31"},workflow({customsDoneAt:"2026-08-31"})).due,"2028-02-29");
});
test("deadlines stay scoped to the provider",()=>{
  assert.equal(next({operator:"PIE VAT",date:today}).kind,"submit_in_store");
  assert.equal(next({operator:"PIE VAT"}).kind,"check_missed_submission");
  assert.equal(next({operator:"JPrefund",date:"2026-11-01"}).due,"2027-05-20");
  assert.equal(next({date:"2026-11-01"}).due,"2027-04-30");
  assert.equal(next({...customs,operator:"Global Blue"},workflow({customsDoneAt:today})).due,"2027-03-21");
  for(const operator of ["Other","Cash Japan","Glory","constructor","Unknown"]) {
    const r=next({operator});
    assert.equal(r.kind,"check_receipt");assert.equal(r.due,null);
  }
});
test("merge keeps local setup on conflict and imports only approved fields",()=>{
  const merged=mergeSetup(ready,{[profiles]:{"j-taxrefund":{accountStatus:"not_set_up"},
    ocean:{accountStatus:"ready",password:"discard",card:"discard",passport:"discard"}}});
  assert.deepEqual(merged[profiles]["j-taxrefund"],ready[profiles]["j-taxrefund"]);
  assert.equal(merged[profiles].ocean.accountStatus,"ready");
  assert.ok(!JSON.stringify(merged).includes("discard"));
  assert.throws(()=>setProfile({},"__proto__",{}));
});

test("v9 edit and re-export preserves the new data without restoring stale values",()=>{
  const rev="e81047d7f174676fa39295fe63945579b3df61c4";
  const v9={module:{exports:{}}};
  vm.runInNewContext(execFileSync("git",["show",rev+":app.js"],{encoding:"utf8"}),v9);
  const old=v9.module.exports;
  const p={...row,gross8:1080,gross10:1100,registrationStatus:"unsure",feePercent:10,
    trip:"Osaka",operatorDeadline:"2027-01-31"};
  const meta={photo:"data:image/jpeg;base64,AAAA",v2Workflow:{linkState:"unverified"}};
  const checks={...ready,[receipt]:meta,"jtf:trips":[{name:"Osaka"}],"jtf:receipt:paid":{actual:0}};
  const backup=app.exportPayload({purchases:[p,{...row,id:"paid",status:"refund_received"}],checks});
  assert.equal(backup.version,2);
  assert.equal(meta.v9Bridge,undefined);
  const parsed=old.parseImport(JSON.stringify(backup));
  assert.equal(parsed.purchases[0].gross8,undefined);
  const back=patch=>{
    const edited=old.purchaseFromEditor({...parsed.purchases[0],shop:"Example",...patch});
    const saved=old.exportPayload({...parsed.extras,purchases:[edited,parsed.purchases[1]]});
    return app.parseImport(JSON.stringify(saved));
  };
  const result=back({});
  assert.ok(result.ok);
  const [first,paid]=result.purchases;
  for(const k of ["registrationStatus","gross8","gross10","feePercent","trip","operatorDeadline"])
    assert.equal(first[k],p[k]);
  assert.equal(result.extras.checks[receipt].photo,meta.photo);
  assert.deepEqual(result.extras.checks[profiles],ready[profiles]);
  assert.equal(forPurchase(paid,result.extras.checks,today).actual,0);
  assert.equal(back({amount:2200}).purchases[0].gross8,undefined);
  assert.equal(back({status:"registered"}).purchases[0].registrationStatus,"registered");
});

test("newer renewal survives merge in either direction without undoing a later confirmation",()=>{
  const old=setProfile(ready,"j-taxrefund",{lastTrackerConfirmedAt:"2026-12-18"});
  const renewal=renewPassport({},"2026-12-19");
  for (const checks of [mergeSetup(old,renewal),mergeSetup(renewal,old)])
    assert.equal(next({},checks).kind,"create_new_account");
  for (const checks of [mergeSetup(ready,renewal),mergeSetup(renewal,ready)])
    assert.equal(next({},checks).kind,"check_purchase_link");
});

test("Don Quijote uses the same account but a separate purchase confirmation",()=>{
  assert.equal(next({operator:"Don Quijote/PPIH"},ready).kind,"check_purchase_link");
  assert.equal(next({operator:"Don Quijote/PPIH"},workflow({operator:"J-TaxRefund",linkState:"confirmed"})).kind,"check_setup");
});
test("setup-only backups import without requiring a first trip or receipt",()=>{
  const original=global.JTFWorkflow;
  try {
    global.JTFWorkflow=require("../workflow-engine.js");
    const backup=app.exportPayload({purchases:[],checks:ready});
    const imported=app.parseImport(JSON.stringify(backup));
    assert.ok(imported.ok);
    assert.deepEqual(imported.extras.checks,ready);
    assert.equal(app.parseImport('{"purchases":[],"checks":{}}').ok,false);
  } finally {global.JTFWorkflow=original;}
});
