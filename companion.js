/* Trip-scoped views. v7 preserves the entire checks dictionary on save and export.
 * Use a separate namespace so no unknown fields on purchase rows are required. */
(function (root) {
  "use strict";
  const TRIPS = "jtf:trips", ACTIVE = "jtf:active";
  const key = id => "jtf:receipt:" + id;
  const valid = n => Number.isSafeInteger(n) && n >= 0;
  const names = ["home", "quick", "inbox", "trips"];
  const ports = ["narita","haneda","kansai","chubu","new-chitose","fukuoka","naha"];
  const guide = "https://www.mlit.go.jp/kankocho/tax-free/page01_000001_00054.html";
  const profiles = c => Array.isArray(c?.[TRIPS]) ? c[TRIPS].filter(p =>
    p && typeof p.name === "string" && p.name.length <= 80) : [];
  const receipt = (c,id) => {
    const m = c?.[key(id)];
    return m && typeof m === "object" && !Array.isArray(m) ? m : {};
  };
  function truePrice(amount,refund,rate,fee,reward) {
    return (amount - refund + amount * (fee - reward) / 100) * rate;
  }
  function readTotal(text) {
    let total = null;
    for (const line of text.normalize("NFKC").split(/\r?\n/)) {
      const match = line.trim().match(/^(?:総合計|合計|お買上げ?金額|total)\s*:?\s*¥?\s*(\d{1,3}(?:,\d{3})+|\d+)\s*円?$/i);
      if (!match) continue;
      const amount = Number(match[1].replace(/,/g,""));
      if (!valid(amount) || (total !== null && total !== amount)) return null;
      total = amount;
    }
    return total;
  }
  function offlineHostAllowed(hostname) {
    const host = String(hostname || "").trim().toLowerCase().replace(/\.$/, "");
    if (!host) return false;
    if (host === "japan-tax-free-tracker-staging.pages.dev") return true;
    if (host.endsWith(".japan-tax-free-tracker-staging.pages.dev")) return true;
    return !host.endsWith(".pages.dev") && host !== "pages.dev";
  }
  if (typeof module !== "undefined") module.exports = {truePrice,readTotal,offlineHostAllowed};
  root.createCompanion = function (api) {
    const {state,el,$,isEn,escapeHtml:e,cloneStore,commitStore,render,setTab,newId,
      openSheet,openScan,todayIso,computeTax,customsDeadline,daysUntil,formatYen:yen,
      formatYenRange:range,estimateFor,estimateNotes,operatorsApi,statusLabel,needsRegistration,
      normalizePurchase,updateEstimateBox,updateMinWarn,updateOperatorInfo,toggleOtherOperator,syncEditorTax,
      applyRegistrationStatus,registrationStatusOf} = api;
    const regOf = p => registrationStatusOf ? registrationStatusOf(p) : (p.registrationStatus || (p.registered || p.status!=="not_registered" ? "registered" : "not_registered"));
    const unknownOp = p => !p.operator || p.operator==="Other" && (!p.operatorOther || p.operatorOther==="…");
    function guideFor(name) {
      const apiOp = operatorsApi();
      return apiOp.registrationGuide ? apiOp.registrationGuide(name || "Other") : null;
    }
    const wf = root.JTFWorkflow;
    const accountNames = ["J-TaxRefund","JPrefund","Ocean"];
    const jpDay = () => new Date(Date.now()+9*3600000).toISOString().slice(0,10);
    const accountName = name => name==="Don Quijote/PPIH" ? "J-TaxRefund" : name;
    const account = name => checks()["jtf:operator-profiles"]?.[wf.providerId(name)];
    const decision = p => wf.forPurchase(p,checks(),jpDay());
    const companyTitle = () => l("我的退稅公司","My refund companies");
    function guidance(kind) {
      const copy = {
        check_setup:["首次使用？開戶並設定收款方式。已有帳戶可直接確認設定。","Set up your account and payout method, or confirm your existing setup."],
        check_purchase_link:["登入核對呢張單，已列出就唔使再登記。","Check your purchases. No need to register again if listed."],
        check_account_activity:["登入確認帳戶仍可用，再核對收據。","Check that your account is active and look for this receipt."],
        check_or_add_purchase:["登入查收據。搵唔到就掃收據 QR 或輸入交易編號。","Look for this receipt. If missing, scan its QR or enter the transaction ID."],
        choose_receipt_method:["登入為呢張單揀收款方式，確認前請核對。","Choose and check a payout method for this receipt."],
        check_store_method:["向店員確認收款方式，未設定就跟收據指示。","Check the payout method with the store or follow the receipt."],
        submit_in_store:["今日喺店內用 PIE VAT 提交收據。","Submit in PIE VAT at the store today."],
        check_missed_submission:["已過即日提交時間。如當日未提交，請聯絡店舖。","If you missed same-day submission, contact the store."],
        request_withdrawal:["海關已放行，請到退稅公司申請提款。","Customs cleared. Request a withdrawal with the provider."],
        complete_customs:["離境時帶齊貨品及護照辦理海關核對。","Bring your goods and passport to customs on departure."],
        track_refund:["等候入帳，收到後記低實收金額。","Record the actual amount when the refund arrives."],
        record_amount:["補回實收金額。","Enter the amount received."],
        complete:["已記錄實收金額。","Refund recorded."],
        check_cash_collection:["核對現金櫃位同領取安排。","Check the cash counter and collection instructions."],
        resolve_failed_refund:["退款失敗，請聯絡退稅公司。","Refund failed. Contact the provider."],
        check_refund_application:["按收據指示查核退稅申請。","Check the refund application using your receipt."],
        check_receipt:["請查收據上嘅退稅公司或掃描收據 QR。","Check the provider on the receipt or scan its QR."],
        check_wallet:["按收據指示確認電子錢包領款安排。","Check wallet claim instructions on the receipt."],
        check_order:["到 WAmazing 訂單查看退稅安排。","Check your WAmazing order for refund instructions."],
        create_new_account:["已換護照，請用新護照開新帳戶。","Create a new account with your renewed passport."],
        update_in_account:["請登入原有帳戶更新護照。","Update your passport in your existing account."],
        contact_support_no_duplicate:["換護照後請聯絡 Ocean 支援，唔好重複開戶。","Contact Ocean support after renewal. Do not open a duplicate account."],
        find_purchase:["核對收據同店舖資料，仍搵唔到就聯絡退稅公司。","Check the store and receipt, then contact the provider if still missing."]
      };
      return l(...(copy[kind]||copy.check_receipt));
    }
    function portal(name) {
      const entries=guideFor(name)?.entryPoints || [];
      const url=(entries.find(x=>x.type==="registration_portal") || entries.find(x=>x.url))?.url;
      if(!/^https:\/\//.test(url) || !name || name==="Other") return "";
      return `<a class="reg-official-link" href="${e(url)}" target="_blank" rel="noopener noreferrer">${l("官方入口","Official site")}</a>`;
    }
    function dueText(due) {
      return due ? (due<jpDay()?l("已過期","Overdue"):l("限期","Due"))+" · "+due : "";
    }
    function workflowInfo(p,quick=false) {
      const a=decision(p);
      const setup=accountNames.includes(accountName(p.operator));
      const ready=account(p.operator)?.accountStatus==="ready" && !account(p.operator)?.passportActionNeeded;
      const external=!["complete","complete_customs","record_amount","track_refund"].includes(a.kind);
      return `<div class="wf-info"><strong>${e(guidance(a.kind))}</strong>
        ${a.due?`<small>${e(dueText(a.due))}</small>`:""}
        <div>${external?portal(p.operator):""}
        ${setup && (quick || external)?btn("accounts:"+accountNames.indexOf(accountName(p.operator)),ready?l("已設定帳戶","Account set up"):l("帳戶設定","Account setup"),"wf-link"):""}</div></div>`;
    }
    function openAccounts(index) {
      const dialog=$("wf-accounts");
      const cards=accountNames.map((name,i)=>{
        const p=account(name)||{};
        const ready=p.accountStatus==="ready" && !p.passportActionNeeded;
        return `<section><b>${name}</b>
          <p>${p.passportActionNeeded?e(guidance(p.passportActionNeeded)):ready?l("已設定帳戶及收款方式","Account and payout set up"):l("尚未確認設定","Setup not confirmed")}</p>
          <div>${portal(name)}${btn("setup:"+i,ready?l("取消確認","Reset"):l("我已完成設定","I’m set up"),"btn-chip")}</div></section>`;
      });
      if(cards[index]) cards.unshift(...cards.splice(index,1));
      dialog.innerHTML=`<header><h2 id="wf-title">${companyTitle()}</h2>${btn("accounts-close",l("完成","Done"),"wf-link")}</header>
        <small>${l("完成護照驗證同收款設定後先確認。只記喺本機，跨行程使用。","Confirm after checking your passport and payout setup. Saved across trips on this device.")}</small>
        ${cards.join("")}${btn("renew",l("我換咗護照","I renewed my passport"),"wf-link")}
        <form id="wf-renew" hidden>${field(l("換證日期","Renewal date"),"wf-date",jpDay(),`type="date" required max="${jpDay()}"`)}
        <button class="btn-primary">${l("確認換證日期","Confirm renewal date")}</button></form>`;
      if(!dialog.open) dialog.showModal();
      dialog.scrollTop=0;
    }
    function updateAccounts(nextChecks,index) {
      const next=cloneStore(state.store);
      next.checks=nextChecks;
      const drafts=Array.from(document.querySelectorAll("[data-refund] [data-dirty]"))
        .map(input=>({id:input.id,value:input.value,checked:input.checked}));
      if(!save(next)) return;
      for(const field of drafts) {
        const input=$(field.id);
        if(input) { input.value=field.value; input.checked=field.checked; input.dataset.dirty=""; }
      }
      openAccounts(index);
      if(guidePurchaseId) showRegGuide(state.store.purchases.find(p=>p.id===guidePurchaseId));
    }
    function workflowQueue(list) {
      const tasks=list.map((p,i)=>({p,i,a:decision(p)})).filter(({a})=>a.kind!=="complete");
      const priority=({a})=>a.kind==="submit_in_store"?"0":a.kind==="resolve_failed_refund"?"1":a.due|| (a.kind==="request_withdrawal"?"3":"9");
      tasks.sort((x,y)=>priority(x).localeCompare(priority(y)));
      const cards=tasks.map(({p,i,a})=>{
        const missing=unknownOp(p)&&a.kind==="check_receipt";
        const label=missing?l("待補公司","Add provider"):guidance(a.kind);
        const action=missing?"reg-company":a.kind==="complete_customs"?"checklist":
          ["record_amount","track_refund","request_withdrawal","resolve_failed_refund"].includes(a.kind)?"refund-row":"reg-guide";
        return `<button type="button" class="wf-task" data-task="${e(p.id)}" data-do="${action}:${i}">
          <b>${e(p.shop)}${missing?"":" · "+e(p.operatorOther||p.operator)}</b>
          <span>${e(label)}</span>${a.due?`<small>${e(dueText(a.due))}</small>`:""}</button>`;
      });
      return (cards.length?panel(l("待辦","To do")+" · "+cards.length,cards.slice(0,3).join("")+
        (cards.length>3?`<details><summary>${l("其餘","More")} · ${cards.length-3}</summary>${cards.slice(3).join("")}</details>`:"")):"")+
        btn("accounts",companyTitle()+"  ›","wf-hub");
    }
    let guidePurchaseId = "";
    function closeRegGuide() {
      const rootEl=$("reg-guide-root");
      if(rootEl) rootEl.hidden=true;
      guidePurchaseId="";
    }
    function showRegGuide(p) {
      const rootEl=$("reg-guide-root"), body=$("reg-guide-body");
      if(!rootEl || !body || !p) return;
      guidePurchaseId=p.id;
      const name = unknownOp(p) ? "" : (p.operator==="Other"?p.operatorOther:p.operator);
      $("reg-guide-title").textContent = name || l("未知退稅公司","Unknown provider");
      body.innerHTML = `<p>${e(p.shop)} · ${yen(p.amount)}</p>` + workflowInfo(p);
      const mark=$("reg-guide-mark");
      const kind=decision(p).kind;
      mark.hidden=["check_receipt","check_cash_collection","check_order","check_wallet","resolve_failed_refund","create_new_account","contact_support_no_duplicate","update_in_account","complete_customs","track_refund","record_amount","complete","request_withdrawal"].includes(kind);
      mark.textContent=autoLink(p.operator)?l("我喺帳戶見到呢張單","I see this receipt in my account"):l("呢張單已辦妥","I've completed this receipt");
      if($("reg-guide-later")) $("reg-guide-later").textContent=l("稍後提醒我","Remind me later");
      rootEl.hidden=false;
    }
    const autoLink = name => accountName(name)==="J-TaxRefund" || name==="Ocean";
    function shouldGuide(p) {
      return unknownOp(p) || regOf(p)==="not_registered" || regOf(p)==="unsure";
    }
    const l = (z,en) => isEn()?en:z;
    const checks = () => state.store.checks || {};
    const active = () => typeof checks()[ACTIVE] === "string" ? checks()[ACTIVE] : "";
    const current = () => all() ? {} : profiles(checks()).find(t=>t.name===active()) || {};
    const all = () => !Object.hasOwn(checks(),ACTIVE);
    const checkKey = id => id==="customs-kiosk" && !all() ? "jtf:customs:"+active() : id;
    const tripNames = () => [...new Set([...profiles(checks()).map(t=>t.name),...state.store.purchases.map(p=>p.trip||"")])];
    const rows = () => state.store.purchases.filter(p=>all()||p.trip===active()).map(p=>{
      const m=receipt(checks(),p.id);
      return {...p, airportOverride:all()?profiles(checks()).find(t=>t.name===p.trip)?.airport:undefined, pendingRegistration:p.status==="customs_done" && m.pending===true,
        receivedYen:p.status==="refund_received" && valid(m.actual) ? m.actual : null};
    });
    const edit = (p) => openSheet(state.store.purchases.find(r=>r.id===p.id));
    const save = next => { if (!commitStore(next)) return false; render(); return true; };
    const upsert = (next,profile) => {
      next.checks[TRIPS]=[...profiles(next.checks).filter(p=>p.name!==profile.name),profile];
    };
    function syncTrip(next) {
      if (!all()) upsert(next,{...current(),name:active(),airport:next.airport,departure:next.departureDate});
    }
    function setScope(next,profile) {
      if (all()) next.checks["jtf:all"]={airport:next.airport,departure:next.departureDate};
      else syncTrip(next);
      if (profile) {
        upsert(next,profile);
        next.checks[ACTIVE]=profile.name;
      } else delete next.checks[ACTIVE];
      const meta=profile||next.checks["jtf:all"]||{};
      next.airport=typeof meta.airport==="string"?meta.airport:"";
      next.departureDate=typeof meta.departure==="string"?meta.departure:"";
    }
    function switchTrip(profile) {
      const next=cloneStore(state.store);
      setScope(next,profile);
      if(save(next)) setTab("home");
    }
    const profileFor=name=>profiles(checks()).find(t=>t.name===name);
    function revealPurchase(next,name) {
      if(!all() && name!==active()) setScope(next,profileFor(name)||null);
    }
    // ISO date strings compare by calendar day without converting time zones.
    function datedTrips(c) {
      return profiles(c).filter(t=>t.name && daysUntil(t.start)!==null &&
        daysUntil(t.departure)!==null && t.start<=t.departure);
    }
    function dateMatch(date,trips) {
      const matches=trips.filter(t=>t.start<=date && date<=t.departure);
      if(matches.length>1) return null;
      return matches.length?matches[0].name:"";
    }
    function suggestedTrip(date) {
      const match=dateMatch(date,datedTrips(checks()));
      if(match!=="") return match;
      // A selected legacy folder may have no dates or only one boundary.
      const t=current();
      return (!t.start || t.start<=date) && (!t.departure || date<=t.departure) ? active() : "";
    }
    // Only automatic assignments follow date changes. Treat legacy labels as manual.
    function markAssignment(meta,p,manual) {
      delete meta.autoTrip;
      delete meta.unassignedOn;
      if(manual && !p.trip) meta.unassignedOn=p.date;
      if(!manual && p.trip && dateMatch(p.date,datedTrips(checks()))===p.trip) meta.autoTrip=p.trip;
    }
    function fileReceipts(store) {
      const trips=datedTrips(store.checks);
      store.purchases=store.purchases.map(p=>{
        const meta=receipt(store.checks,p.id);
        if(p.trip && meta.autoTrip!==p.trip) return p;
        if(!p.trip && meta.unassignedOn===p.date) return p;
        const trip=dateMatch(p.date,trips)||"";
        if(trip===p.trip) return p;
        const updated={...meta};
        delete updated.unassignedOn;
        if(trip) updated.autoTrip=trip;
        else delete updated.autoTrip;
        store.checks[key(p.id)]=updated;
        return {...p,trip};
      });
    }
    function mergeTrips(next,c) {
      for(const p of profiles(c)) {
        if(!profiles(next.checks).some(t=>t.name===p.name)) {
          upsert(next,p);
          if(c["jtf:customs:"+p.name]===true) next.checks["jtf:customs:"+p.name]=true;
        }
      }
    }
    function mergeRow(next,c,from,to) {
      if(c?.[key(from)]) next.checks[key(to)]=receipt(c,from);
      for(const prefix of ["cash:","unreg:"]) if(c?.[prefix+from]===true) next.checks[prefix+to]=true;
    }
    function remove(next,id) {
      for(const k of [key(id),"cash:"+id,"unreg:"+id]) delete next.checks[k];
    }
    function beforeEdit(next,old,p) {
      if(p.tax>p.amount) { alert(l("稅額唔可以大過總額","Tax cannot exceed the total"));return false; }
      if(p.scannedUrl && next.purchases.some(r=>r.id!==p.id && r.scannedUrl===p.scannedUrl)
         && !confirm(l("已有相同 QR 網址。仍然儲存？","Same QR URL found. Save anyway?"))) return false;
      const m={...receipt(next.checks,p.id)};
      if(m.v2Workflow) m.v2Workflow={...m.v2Workflow};
      markAssignment(m,p,manualTrip||unassignedDate===p.date);
      if(old?.status==="refund_received" && p.status!=="refund_received" && valid(m.actual)) {
        if(!confirm(l("改狀態會清除已記錄嘅實收。繼續？","Changing status clears the recorded amount. Continue?"))) return false;
        delete m.actual;
      }
      if(old?.status==="customs_done" && !done(p) && m.v2Workflow) {
        delete m.v2Workflow.customsDoneAt;
        delete m.v2Workflow.withdrawalState;
        delete m.v2Workflow.withdrawnAt;
      }
      if(old && (old.operator!==p.operator || old.operatorOther!==p.operatorOther)) {
        delete m.v2Workflow;
        if(p.status!=="refund_received") {
          p.registrationStatus="unsure";
          p.registrationExplicit=true;
          p.registered=false;
          if(p.status==="registered") p.status="not_registered";
        }
      }
      if(!old && receiptPhoto) m.photo=receiptPhoto;
      if(p.status==="customs_done") {
        m.pending=old && old.operator!==p.operator ? true : el.registeredNo.checked;
        p.registered=!m.pending;
      } else delete m.pending;
      if(p.operator!=="Other" || p.operatorOther!=="…") delete m.draft;
      if(old && old.status!==p.status) delete m.failed;
      if(Object.keys(m).length || next.checks[key(p.id)]) next.checks[key(p.id)]=m;
      return true;
    }
    const field=(label,id,v="",attrs='type="text"')=>`<label>${e(label)}<input id="${id}" ${attrs} value="${e(v??"")}"></label>`;
    const number=(label,id,v="",extra="")=>field(label,id,v,`type="number" inputmode="decimal" min="0" step="any" ${extra}`);
    const btn=(action,label,cls="")=>`<button type="button" class="${cls}" data-do="${action}">${e(label)}</button>`;
    const panel=(title,body)=>`<section class="jc-box"><h2>${e(title)}</h2>${body}</section>`;
    const link=(url,title)=>`<a href="${e(url)}" target="_blank" rel="noopener noreferrer">${e(title)} ↗</a>`;
    const val=id=>String($(id).value).trim();
    const text=(id,s)=>{$(id).textContent=s;};
    const option=(v,label,selected)=>`<option value="${e(v)}" ${selected?"selected":""}>${e(label)}</option>`;
    const tripTitle=()=>all()?l("全部行程","All trips"):active()||l("未分類","Unassigned");
    const firstVisit=()=>!state.store.purchases.length&&!profiles(checks()).length;
    function welcome(action="plan") {
      return `<section class="jc-hero welcome">
        <span>JAPAN &nbsp; / &nbsp; TAX FREE</span>
        <h2>${l("開始記錄免稅購物","Track your tax-free shopping")}</h2>
        ${btn("quick",l("記低第一張單","Add first receipt"),"jc-main")}
        ${btn(action,l("先開行程","Plan a trip first"))}
      </section>`;
    }
    let editingTrip=null;
    function trips() {
      const counts=new Map();
      for(const p of state.store.purchases) counts.set(p.trip||"",(counts.get(p.trip||"")||0)+1);
      const cards=tripNames().map((name,i)=>{
        const t=profileFor(name)||{};
        const dates=[t.start,t.departure].filter(Boolean).join(" – ");
        const label=name||l("未分類","Unassigned");
        return `<section class="folder">
          <button type="button" data-do="folder:${i}" aria-current="${!all()&&name===active()}">
            <b>${e(label)}</b><small>${e(dates)}${dates?" · ":""}${counts.get(name)||0} ${l("張收據","receipts")}</small>
          </button>
          ${name?btn("edit-trip:"+i,l("編輯","Edit")):""}
        </section>`;
      }).join("");
      return `<h1>${l("我的行程","My trips")}</h1>
        ${btn("new-trip",l("＋ 新增行程","＋ New trip"),"jc-main")}
        <div id="plan-slot"></div>
        ${cards?btn("all-trips",l("全部行程","All trips"))+cards:""}`;
    }
    function openPlan(name=null) {
      setTab("trips");
      editingTrip=name;
      const t=profileFor(name)||{};
      $("plan-slot").innerHTML=`<form id="jc-plan" class="jc-box">
        ${field(l("行程名稱","Trip name"),"jc-name",name||"",name===null?'maxlength="80" required':'readonly')}
        <div class="jc-grid">${field(l("抵達","Arrival"),"jc-start",t.start,'type="date"')}
        ${field(l("離境","Departure"),"jc-end",t.departure,'type="date"')}
        </div><small>${l("填齊日期，期間內嘅新收據同未分類收據會自動加入。","Set both dates to include new and unassigned receipts in this period.")}</small>
        <label>${l("離境機場","Airport")}<select id="jc-port">${el.fieldAirport.innerHTML}</select></label>
        <details><summary>${l("航班、預算及匯率","Flight, budget & currency")}</summary>
        <div class="jc-grid">${field(l("起飛時間（日本）","Flight (Japan)"),"jc-time",t.time,'type="time"')}
        ${number(l("預留分鐘","Buffer (min)"),"jc-buffer",t.buffer,'max="1439"')}
        ${number(l("購物預算 ¥","Budget ¥"),"jc-budget",t.budget)}
        <label>${l("本地貨幣","Currency")}<select id="jc-currency">${["HKD","TWD"].map(c=>option(c,c,c===t.currency)).join("")}</select></label>
        ${number(l("每 ¥1 匯率","Rate per ¥1"),"jc-fx",t.fx)}
        ${number(l("海外簽賬費 %","FX fee %"),"jc-fee",t.fee,'max="100"')}
        ${number(l("回贈 %","Reward %"),"jc-reward",t.reward,'max="100"')}</div></details>
        <div class="jc-grid">${btn("cancel-trip",l("取消","Cancel"))}<button class="jc-main">${l("儲存並切換","Save and switch")}</button></div></form>`;
      $("jc-port").value=t.airport||"";
      $("jc-plan").scrollIntoView({block:"start"});

    }
    function saveTrip() {
      const name=val("jc-name"),start=val("jc-start"),departure=val("jc-end");
      if(!name || (start && departure && start>departure)) return alert(l("請檢查行程名稱及日期","Check trip name and dates"));
      if(name!==editingTrip && tripNames().includes(name)) return alert(l("已有同名行程，請先切換","Select the existing trip first"));
      switchTrip({name,start,departure,airport:val("jc-port"),time:val("jc-time"),buffer:val("jc-buffer"),
        currency:val("jc-currency"),budget:val("jc-budget"),fx:val("jc-fx"),fee:val("jc-fee"),reward:val("jc-reward")});
    }
    const done=p=>["customs_done","refund_received"].includes(p.status);
    function risks(p) {
      const m=receipt(checks(),p.id),out=[];
      const trip=all()?profiles(checks()).find(t=>t.name===p.trip):null;
      const dep=trip?trip.departure:state.store.departureDate;
      if(p.status==="refund_received") return valid(m.actual)?[]:[l("補實收金額","Enter amount received")];
      if(!done(p) && dep && dep<p.date) out.push(l("離境早過購買日","Departure before purchase"));
      if(!done(p)&&daysUntil(customsDeadline(p.date))>=0 && daysUntil(customsDeadline(p.date))<=14) out.push(l("海關期限","Customs due")+" · "+customsDeadline(p.date));
      if(m.failed) out.push(l("退款失敗，聯絡退稅公司","Failed · contact provider"));
      if(m.draft) out.push(l("補退稅公司","Add provider"));
      if(m.missing) out.push(l("商品不齊，整單有風險","Missing goods · entire receipt at risk"));

      if(!done(p) && ((dep && dep>customsDeadline(p.date)) || daysUntil(customsDeadline(p.date))<0))
        out.push(l("超出海關期限","Outside customs window"));
      if(typeof m.due==="string" && daysUntil(m.due)<0) out.push(l("已過跟進日","Follow-up overdue"));
      const op=operatorsApi(),meta=op.metaByPurchaseName(p.operator);
      if(p.refundMethod==="cash" && !meta?.cashNetworks?.some(n=>op.networksForAirport(trip?trip.airport:state.store.airport)?.includes(n)))
        out.push(l("核實機場現金支援","Verify airport cash"));
      if(!done(p) && !m.draft && !needsRegistration(p)) out.push(l("離境時核對","Check at departure"));
      const est=estimateFor(p);
      if(!est.known || est.partial || est.approx) out.push(l("費用有待確認","Verify fees"));
      return out;
    }
    function summary(list) {
      const net=list.map(p=>estimateFor(p)).filter(x=>x.known&&x.netMin!=null);
      const sum=k=>net.reduce((s,x)=>s+x[k],0);
      const partial=net.some(x=>x.partial||x.approx||x.feeKnowledge==="partial");
      if(!list.length) return "—<small>"+l("暫時未有交易","No purchases yet")+"</small>";
      if(!net.length) return "—<small>"+l("未有足夠費用資料","Fees not yet confirmed")+"</small>";
      return range(sum("netMin"),sum("netMax"))+
        `<small>${l("可估算","Estimated")} ${net.length}/${list.length} · ${l("未計未知費用","Excludes unknown fees")}${partial?l("，含概約金額"," · partial"):""}</small>`;
    }
    function home(list) {
      if(firstVisit()) return welcome()+workflowQueue([]);
      const spent=list.reduce((a,p)=>a+p.amount,0),budget=Number(current().budget);
      const actual=list.filter(p=>p.receivedYen!=null);
      const actions=list.map((p,i)=>({p,i,w:risks(p)})).filter(x=>x.w.length);
      const shops=new Map();
      list.forEach(p=>shops.set(p.shop,(shops.get(p.shop)||0)+p.amount));
      const tasks=workflowQueue(list);
      return tasks+`<section class="jc-hero"><span>JAPAN &nbsp; / &nbsp; TAX FREE</span>
        <h2>${l("預計退款","Estimated refunds")}</h2><strong>${summary(list)}</strong>
        <div class="jc-grid"><div>${l("總消費","Spent")}<b>${yen(spent)}</b></div><div>${l("確認實收","Received")} · ${actual.length}/${list.length}<b>${actual.length?yen(actual.reduce((a,p)=>a+p.receivedYen,0)):"—"}</b></div></div></section>
        <div class="jc-grid">${btn("quick",l("＋ 快速記錄","＋ Quick add"),"jc-main")}${btn("calculator",l("計實付價","True price"))}</div>`+
        panel(l("其他提醒","Other reminders")+(actions.length?" · "+actions.length:""),actions.length?actions.map(({p,i,w})=>btn("review:"+i,p.shop+" · "+w.slice(0,2).join(" · "),"jc-line")).join(""):
          (list.length?btn("checklist",l("查看離境清單","Review departure")):l("先開行程，或者直接記低第一張收據。","Plan a trip or enter your first receipt.")))+
        panel(l("購物分析","Spending"),(budget>0?`<progress max="${budget}" value="${spent}"></progress><b>${l("預算","Budget")} ${yen(budget)} · ${spent>budget?l("超支","Over"):l("餘額","Left")} ${yen(Math.abs(budget-spent))}</b>`:"")+
          [...shops].sort((a,b)=>b[1]-a[1]).map(([n,v])=>`<div class="jc-row"><span>${e(n)}</span><b>${yen(v)}</b></div>`).join("")+
          btn("operators",l("比較退稅公司","Compare providers")))+
        `<small id="jc-offline"></small>`;
    }
    function dateCaption(iso) {
      if(!iso) return l("選日期","Pick date");
      const prefix=iso===todayIso()?l("今日 · ","Today · "):"";
      return prefix+new Date(iso+"T12:00:00").toLocaleDateString(isEn()?"en-GB":"zh-HK",
        {year:"numeric",month:"short",day:"numeric"});
    }
    const unassigned=()=>l("未分類","Unassigned");
    function tripOptions(date,choice="") {
      const match=suggestedTrip(date);
      const label=match===null?l("日期重疊，請揀行程","Overlapping trips · choose one"):
        l("自動 · ","Auto · ")+(match||unassigned());
      return option(match===null?"":"auto",label,!choice||choice==="auto")+
        ["",...tripNames().filter(Boolean)].map(n=>option(":"+n,n||unassigned(),choice===":"+n)).join("")+
        option(NEW_TRIP_QUICK,newTripLabel(),choice===NEW_TRIP_QUICK);
    }
    function quickTrip() {
      const choice=val("q-trip");
      if(choice===NEW_TRIP_QUICK) return val("q-new-trip-name");
      return choice.startsWith(":")?choice.slice(1):suggestedTrip(val("q-date"));
    }
    // Labels are trimmed on save, so this option cannot collide with a saved name.
    const NEW_TRIP=" ";
    const NEW_TRIP_QUICK="new";
    const newTripLabel=()=>l("＋ 新增行程","+ New trip");
    const newTripSelected=()=>el.trip.value===NEW_TRIP;
    const tripFieldIds=scope=>scope==="quick"
      ? {name:"q-new-trip-name",start:"q-new-trip-start",end:"q-new-trip-end",error:"q-new-trip-error",wrap:"q-new-trip"}
      : {name:"new-trip-name",start:"new-trip-start",end:"new-trip-end",error:"new-trip-error",wrap:"new-trip-field"};
    function readNewTrip(scope) {
      const ids=tripFieldIds(scope);
      return {name:$(ids.name)?val(ids.name):"", start:$(ids.start)?$(ids.start).value:"", end:$(ids.end)?$(ids.end).value:""};
    }
    function tripDateMessage(start,end) {
      return start && end && end<start ? l("結束日期唔可以早過開始日期。","End date cannot be earlier than start date.") : "";
    }
    function showTripError(scope,message) {
      const ids=tripFieldIds(scope), box=$(ids.error);
      if(!box) return;
      box.hidden=!message;
      box.textContent=message||"";
    }
    function validateNewTrip(scope) {
      const draft=readNewTrip(scope);
      if(!draft.name) {
        const message=l("請填寫行程名稱。","Enter a trip name.");
        showTripError(scope,message);
        $(tripFieldIds(scope).name)?.focus();
        return {ok:false,message};
      }
      const dateErr=tripDateMessage(draft.start,draft.end);
      if(dateErr) {
        showTripError(scope,dateErr);
        $(tripFieldIds(scope).end)?.focus();
        return {ok:false,message:dateErr};
      }
      if(profiles(checks()).some(t=>t.name===draft.name)) {
        const message=l("已有同名行程，請先揀現有行程。","A trip with this name already exists. Choose it instead.");
        showTripError(scope,message);
        $(tripFieldIds(scope).name)?.focus();
        return {ok:false,message};
      }
      showTripError(scope,"");
      return {ok:true,draft};
    }
    function applyNewTrip(next,draft) {
      if(!draft || !draft.name) return;
      upsert(next,{name:draft.name,start:draft.start||"",departure:draft.end||""});
    }
    function syncQuickNewTrip() {
      const wrap=$("q-new-trip");
      if(!wrap) return;
      const open=$("q-trip") && val("q-trip")===NEW_TRIP_QUICK;
      wrap.hidden=!open;
      if(!open) showTripError("quick","");
    }
    let manualTrip=false, unassignedDate="";
    const dirtyFields=new Set();
    let applyingReceipt=false, lastParsed=null, receiptPhoto="", receiptPreview="", photoPreviewOnly=false, quickManualTrip=false, pendingSplit=null, quickDraft=null, skipQuickCapture=false, taxManual=false;
    const PHOTO_STORE_MAX=300000;
    const WARN_TEXT={
      shop_conflict:["店名互相矛盾","Shop names conflict"],
      date_conflict:["購買日期互相矛盾","Purchase dates conflict"],
      total_unresolved:["合計未能確認","Total could not be confirmed"],
      tax_conflict:["稅額互相矛盾","Tax amounts conflict"],
      tax_invalid:["稅額大過總額","Tax exceeds the total"],
      gross8_conflict:["8%含稅額互相矛盾","8% amounts conflict"],
      gross10_conflict:["10%含稅額互相矛盾","10% amounts conflict"],
      split_mismatch:["8%同10%含稅額與合計不符","8% and 10% amounts do not match the total"]
    };
    function parseReceiptText(text) {
      const api=root.JTFReceipt;
      if(api && typeof api.parseReceipt==="function") return api.parseReceipt(text, readTotal);
      const total=readTotal(text);
      return {shop:null,date:null,total,tax:null,gross8:null,gross10:null,
        confidence:{shop:"missing",date:"missing",total:total==null?"missing":"high",tax:"missing",gross8:"missing",gross10:"missing"},
        warnings:total==null && /(?:総合計|合計|お買上げ?金額|total)/i.test(String(text||""))?["total_unresolved"]:[]};
    }
    function markDirty(id) {
      if(!applyingReceipt && id) dirtyFields.add(id);
    }
    function canFill(id, current) {
      if(id==="q-date") return !dirtyFields.has(id);
      return !String(current||"").trim();
    }
    function setField(id, value) {
      const node=$(id);
      if(!node || value==null || value==="") return;
      node.value=String(value);
    }
    function paintReview(parsed) {
      const map={shop:"q-shop",date:"q-date",total:"q-amount",tax:"q-tax",gross8:"q-eight"};
      for(const [field,id] of Object.entries(map)) {
        const node=$(id);
        if(!node?.classList) continue;
        node.classList.toggle("q-review", parsed?.confidence?.[field]==="review");
        node.classList.toggle("q-filled", parsed?.confidence?.[field]==="high");
      }
      $("q-day")?.classList?.toggle("q-review", parsed?.confidence?.date==="review");
      const box=$("q-warn");
      if(!box) return;
      const notes=(parsed?.warnings||[]).map(code=>WARN_TEXT[code]).filter(Boolean).map(([zh,en])=>l(zh,en));
      if(parsed?.confidence?.shop==="review") notes.unshift(l("請核對店名","Check the shop name"));
      if(parsed?.confidence?.date==="review") notes.unshift(l("請核對購買日","Check the purchase date"));
      box.hidden=!notes.length;
      box.innerHTML=notes.map(note=>`<span class="q-badge">${e(note)}</span>`).join("");
    }
    function showPhoto() {
      const img=$("q-preview"), clear=$("q-photo-clear"), note=$("q-photo-note");
      if(!img || typeof img!=="object") return;
      if(receiptPreview) {
        img.src=receiptPreview;
        img.hidden=false;
        if(clear) clear.hidden=false;
      } else {
        img.removeAttribute?.("src");
        img.hidden=true;
        if(clear) clear.hidden=true;
      }
      if(note) {
        note.hidden=!photoPreviewOnly;
        note.textContent=photoPreviewOnly?l("相片太大，只作預覽，唔會儲存或寫入備份。","Photo is too large to store. Preview only; it will not be saved or backed up."):"";
      }
    }
    function clearPhoto() {
      receiptPhoto="";
      photoPreviewOnly=false;
      if(receiptPreview && receiptPreview.startsWith("blob:")) URL.revokeObjectURL(receiptPreview);
      receiptPreview="";
      if($("q-photo")) $("q-photo").value="";
      showPhoto();
    }
    function currentSplit() {
      const amount=+val("q-amount"), eight=+val("q-eight");
      if(val("q-rate")!=="mixed" || !valid(amount) || !val("q-eight") || !valid(eight) || eight>amount) return null;
      return {amount, gross8:eight, gross10:amount-eight};
    }
    function captureQuickDraft() {
      if(skipQuickCapture || !$("q-shop")) return;
      quickDraft={
        shop:val("q-shop"), amount:val("q-amount"), tax:$("q-tax")?val("q-tax"):"",
        rate:$("q-rate")?val("q-rate"):"10%", eight:$("q-eight")?val("q-eight"):"", taxManual,
        date:val("q-date"), trip:$("q-trip")?val("q-trip"):"", operator:$("q-operator")?val("q-operator"):"",
        reg:$("q-reg")?val("q-reg"):"not_registered",
        newTripName:$("q-new-trip-name")?val("q-new-trip-name"):"", newTripStart:$("q-new-trip-start")?$("q-new-trip-start").value:"", newTripEnd:$("q-new-trip-end")?$("q-new-trip-end").value:"",
        other:$("q-other")?val("q-other"):"", text:$("q-text")?$("q-text").value:"",
        toolsOpen:!!$("q-tools")?.open, receiptOpen:!!$("q-receipt-root") && !$("q-receipt-root").hidden,
        taxOpen:$("q-options-tax") && !$("q-options-tax").hidden,
        calcOpen:!!$("q-calc")?.open
      };
    }
    function restoreQuickDraft() {
      if(!quickDraft || !$("q-shop")) {
        showPhoto();
        paintReview(lastParsed);
        paintQuickGuide();
        return;
      }
      applyingReceipt=true;
      setField("q-shop", quickDraft.shop);
      setField("q-amount", quickDraft.amount);
      setField("q-date", quickDraft.date);
      if($("q-trip") && quickDraft.trip) {
        $("q-trip").innerHTML=tripOptions(quickDraft.date, quickDraft.trip);
        $("q-trip").value=quickDraft.trip;
      }
      if($("q-new-trip-name")) $("q-new-trip-name").value=quickDraft.newTripName||"";
      if($("q-new-trip-start")) $("q-new-trip-start").value=quickDraft.newTripStart||"";
      if($("q-new-trip-end")) $("q-new-trip-end").value=quickDraft.newTripEnd||"";
      syncQuickNewTrip();
      if($("q-operator")) $("q-operator").value=quickDraft.operator;
      if($("q-reg") && quickDraft.reg) $("q-reg").value=quickDraft.reg;
      paintQuickGuide();
      if($("q-other")) {
        $("q-other").value=quickDraft.other;
        $("q-other").hidden=quickDraft.operator!=="Other";
      }
      if($("q-text")) $("q-text").value=quickDraft.text;
      if($("q-tools") && "open" in $("q-tools")) $("q-tools").open=quickDraft.toolsOpen;
      if($("q-receipt-root")) $("q-receipt-root").hidden=!quickDraft.receiptOpen;
      if($("q-calc") && "open" in $("q-calc")) $("q-calc").open=quickDraft.calcOpen;
      if(quickDraft.taxOpen && $("q-options-tax")) {
        $("q-options-tax").hidden=false;
        $("q-toggle")?.setAttribute("aria-expanded","true");
      }
      if($("q-rate")) $("q-rate").value=quickDraft.rate||"10%";
      setField("q-eight", quickDraft.eight);
      if(quickDraft.tax) setField("q-tax", quickDraft.tax);
      taxManual=!!quickDraft.taxManual;
      applyingReceipt=false;
      text("q-day-label", dateCaption(val("q-date")));
      calculate(quickDraft.rate==="mixed"?"q-eight":"q-amount");
      if($("q-rate")) $("q-rate").value=quickDraft.rate||"10%";
      if(quickDraft.eight) setField("q-eight", quickDraft.eight);
      if(quickDraft.tax) setField("q-tax", quickDraft.tax);
      if($("q-mixed")) $("q-mixed").hidden=val("q-rate")!=="mixed";
      paintQuickTaxAuto();
      showPhoto();
      paintReview(lastParsed);
    }
    function applyParsedReceipt(parsed) {
      lastParsed=parsed;
      applyingReceipt=true;
      if(parsed.shop && canFill("q-shop", val("q-shop"))) setField("q-shop", parsed.shop);
      if(parsed.date && canFill("q-date", val("q-date"))) {
        setField("q-date", parsed.date);
        text("q-day-label", dateCaption(parsed.date));
        if($("q-trip") && !quickManualTrip) $("q-trip").innerHTML=tripOptions(parsed.date, "auto");
      }
      if(parsed.total!=null && canFill("q-amount", val("q-amount"))) setField("q-amount", parsed.total);
      const mixed=parsed.gross8!=null && parsed.gross10!=null;
      if(mixed && canFill("q-eight", val("q-eight"))) {
        $("q-rate").value="mixed";
        setField("q-eight", parsed.gross8);
        $("q-options-tax").hidden=false;
        $("q-toggle").setAttribute("aria-expanded","true");
      }
      if(parsed.tax!=null && canFill("q-tax", val("q-tax"))) {
        setField("q-tax", parsed.tax);
        $("q-options-tax").hidden=false;
        $("q-toggle").setAttribute("aria-expanded","true");
      }
      applyingReceipt=false;
      const expected=quickExpectedTax();
      taxManual=parsed.tax!=null && expected!=null && parsed.tax!==expected;
      calculate(mixed?"q-eight":"q-amount");
      if(mixed && !dirtyFields.has("q-eight")) {
        $("q-rate").value="mixed";
        setField("q-eight", parsed.gross8);
        $("q-mixed").hidden=false;
      }
      if(parsed.tax!=null && !dirtyFields.has("q-tax")) setField("q-tax", parsed.tax);
      paintQuickTaxAuto();
      updateQuickTrip("q-date");
      paintReview(parsed);
    }
    function keepReceiptExtras(p, old) {
      if(p.gross8!=null || p.gross10!=null) return;
      if(old && old.amount===p.amount) {
        if(old.gross8!=null) p.gross8=old.gross8;
        if(old.gross10!=null) p.gross10=old.gross10;
      } else if(!old && pendingSplit && pendingSplit.amount===p.amount) {
        p.gross8=pendingSplit.gross8;
        p.gross10=pendingSplit.gross10;
      }
    }
    function clearReceiptDraft() {
      dirtyFields.clear();
      lastParsed=null;
      receiptPhoto="";
      photoPreviewOnly=false;
      if(receiptPreview && receiptPreview.startsWith("blob:")) URL.revokeObjectURL(receiptPreview);
      receiptPreview="";
      quickManualTrip=false;
      pendingSplit=null;
      quickDraft=null;
      taxManual=false;
    }
    function fillEditorTrip(purchase,override) {
      const folders=tripNames().filter(Boolean);
      el.trip.innerHTML=option("",unassigned(),false)+folders.map(name=>option(name,name,false)).join("")+
        option(NEW_TRIP,newTripLabel(),false);
      text("new-trip-label",l("行程名稱","Trip name"));
      if($("new-trip-start-label")) text("new-trip-start-label",l("開始日期","Start date"));
      if($("new-trip-end-label")) text("new-trip-end-label",l("結束日期","End date"));
      $("new-trip-name").value="";
      if($("new-trip-start")) $("new-trip-start").value="";
      if($("new-trip-end")) $("new-trip-end").value="";
      showTripError("editor","");
      const meta=purchase?receipt(checks(),purchase.id):{};
      unassignedDate=purchase && !purchase.trip ? meta.unassignedOn||"" : "";
      manualTrip=purchase ? !!purchase.trip && meta.autoTrip!==purchase.trip : override!==undefined;
      el.trip.value=purchase?purchase.trip||"":override||"";
      updateEditorTrip();
    }
    function editorTrip() {
      return newTripSelected()?val("new-trip-name"):el.trip.value;
    }
    function updateEditorTrip() {
      const match=state.editingId ? dateMatch(el.date.value,datedTrips(checks())) : suggestedTrip(el.date.value);
      if(!manualTrip) el.trip.value=unassignedDate===el.date.value?"":match||"";
      $("new-trip-field").hidden=!newTripSelected();
      if(!newTripSelected()) showTripError("editor","");
      $("trip-warning").hidden=manualTrip||match!==null;
      text("trip-warning",l("日期重疊，請揀行程或保留「未分類」。","Trips overlap. Choose a trip or keep Unassigned."));
    }
    function quick() {
      const t=profileFor(suggestedTrip(todayIso()))||{},shops=[...new Set([...state.store.purchases.map(p=>p.shop),"UNIQLO","GU","Don Quijote","Takashimaya","MUJI"])];
      return `<header class="quick-head"><h1>${l("快速記錄","Quick add")}</h1></header>
      <div class="q-entry">
        <button id="q-read" type="button" data-do="receipt-open">
          <svg width="20" height="20" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round">
            <path d="M7 3h10v18l-2-1.4L13 21l-2-1.4L9 21l-2-1.4L5 21V3z"/><path d="M9 8h6M9 12h6M9 16h4"/>
          </svg>${l("讀取收據","Read receipt")}
        </button>
        <button id="q-scan" type="button" data-do="scan" aria-haspopup="dialog">
          <svg width="20" height="20" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round">
            <path d="M2 7V2h5m10 0h5v5m0 10v5h-5M7 22H2v-5M6 6h4v4H6zM14 6h4v4h-4zM6 14h4v4H6zM14 13v3h4v3m-4-1v1"/>
          </svg>${l("掃描 QR","Scan QR")}
        </button>
      </div>
      <form id="jc-quick"><section class="jc-box">
      ${field(l("店舖","Shop"),"q-shop","","list=q-shops maxlength=120 required")}<datalist id="q-shops">${shops.map(n=>option(n,n,false)).join("")}</datalist>
      <div class="q-options">
        <label for="q-amount">${l("含稅總額 ¥","Total incl. tax ¥")}</label>
        <button type="button" id="q-toggle" data-do="tax" aria-expanded="false" aria-controls="q-options-tax">
          <span id="q-tax-label">${l("稅率 10%","Tax 10%")}</span> ⌄
        </button>
      </div>
      <input id="q-amount" type="number" inputmode="numeric" min="1" step="1" required>
      <div id="q-options-tax" hidden>
      <div class="jc-grid"><label>${l("稅率","Tax rate")}<select id="q-rate"><option>10%</option><option>8%</option>
      <option value="mixed">${l("混合","Mixed")}</option><option value="manual">${l("手動","Manual")}</option></select></label>
      ${number(l("消費稅 ¥","Tax ¥"),"q-tax","","required")}</div>
      <button type="button" id="q-tax-auto" data-do="tax-auto" hidden>${l("自動計算","Auto-calc")}</button>
      <div id="q-mixed" hidden>${number(l("當中 8% 含稅額 ¥","8% portion incl. tax ¥"),"q-eight")}</div>
      <small>${l("估算稅額，以收據為準。","Check tax against your receipt.")}</small>
      </div>
      <label class="q-day" id="q-day">
        <svg aria-hidden="true" width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 3v4m10-4v4M3 10h18"/></svg>
        <span>${l("購買日","Purchase date")}</span>
        <strong id="q-day-label">${dateCaption(todayIso())}</strong>
        <svg width="16" height="16" aria-hidden="true" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2"><path d="m4 6 4 4 4-4"/></svg>
        <input id="q-date" type="date" required aria-label="${l("購買日","Purchase date")}" value="${todayIso()}">
      </label>
      <select id="q-trip" aria-label="${l("儲存至行程","Save to trip")}" required>${tripOptions(todayIso())}</select>
      <div id="q-new-trip" class="q-new-trip" hidden>
        <label>${l("行程名稱","Trip name")}<input id="q-new-trip-name" maxlength="80" autocomplete="off"></label>
        <div class="trip-dates">
          <label>${l("開始日期","Start date")}<input id="q-new-trip-start" type="date"></label>
          <label>${l("結束日期","End date")}<input id="q-new-trip-end" type="date"></label>
        </div>
        <p id="q-new-trip-error" class="trip-error" hidden></p>
      </div>
      <label class="q-company"><span>${l("退稅公司","Refund provider")}</span>
        <select id="q-operator">
          <option value="">${l("稍後補填","Add later")}</option>
          ${Array.from(el.operator.options).filter(o=>o.value).map(o=>`<option value="${e(o.value)}">${o.value==="Other"?l("其他","Other"):e(o.value)}</option>`).join("")}
        </select>
      </label>
      <input id="q-other" hidden maxlength="80" autocomplete="off" aria-label="${l("其他公司名稱","Company name")}" placeholder="${l("收據上嘅公司名稱","Company on receipt")}">
      <label class="q-reg"><span>${l("登記狀態","Registration status")}</span>
        <select id="q-reg">
          <option value="not_registered">${l("尚未登記","Not registered")}</option>
          <option value="registered">${l("已登記","Registered")}</option>
          <option value="unsure">${l("不確定","Unsure")}</option>
        </select>
      </label>
      <div id="q-reg-guide" class="q-reg-guide"></div>
      <div id="q-warn" class="q-warn" hidden></div>
      <button class="jc-main">${l("儲存","Save")}</button>
      </section>
      <details id="q-tools"><summary>${l("更多工具","More tools")}</summary>
      ${btn("full",l("完整資料","Full details"))}
      <details class="jc-box" id="q-calc"><summary>${l("實付價計算機","True price calculator")}</summary>
      ${number(l("預計淨退款 ¥（扣除所有退稅費用）","Expected refund ¥ after all fees"),"q-net")}
      <div class="jc-grid"><label>${l("貨幣","Currency")}<select id="q-currency">${["HKD","TWD"].map(c=>option(c,c,c===t.currency)).join("")}</select></label>
      ${number(l("每 ¥1 匯率","Rate per ¥1"),"q-fx",t.fx)}
      ${number(l("海外簽賬費 %","FX fee %"),"q-fee",t.fee)}
      ${number(l("回贈 %","Reward %"),"q-reward",t.reward)}</div>
      ${number(l("本地售價","Local retail price"),"q-local")}
      <output id="q-cost" aria-live="polite"></output>
      <button class="jc-main">${l("記錄交易及估價備註","Save purchase with price note")}</button>
      <small>${l("按原簽賬額計費及回贈，空白當 0%。未計退款匯差或回贈扣回。計價假設唔會當成實收。","Fees and rewards use gross spend, blank = 0%. Excludes refund FX differences and reward reversals. Estimates are never receipts.")}</small></details>
      </details></form>
      <div id="q-receipt-root" hidden>
        <div class="sheet-backdrop" data-do="receipt-close"></div>
        <div class="sheet q-receipt-sheet" role="dialog" aria-modal="true" aria-labelledby="q-receipt-title">
          <div class="sheet-grab" aria-hidden="true"></div>
          <div class="sheet-bar">
            <button type="button" class="btn-text" id="q-receipt-close" data-do="receipt-close">${l("關閉","Close")}</button>
            <h2 id="q-receipt-title">${l("讀取收據","Read receipt")}</h2>
            <button type="button" class="btn-text btn-text-strong" id="q-receipt-done" data-do="receipt-close">${l("完成","Done")}</button>
          </div>
          <div class="q-receipt-body" id="q-receipt">
            <small id="q-photo-disclose">${l("相片只留喺呢部裝置，可能會儲存喺本機並寫入 JSON 備份。可以隨時移除，唔保留相片都可以貼上文字讀取。","The photo stays on this device. It may be stored locally and included in JSON backups. You can remove it anytime and still paste text to read the receipt.")}</small>
            <div class="q-photo-row">
              <button type="button" class="q-photo-btn" id="q-photo-btn">${l("附加相片","Attach photo")}</button>
              <input id="q-photo" type="file" accept="image/*" hidden>
              <button type="button" id="q-photo-clear" data-do="clear-photo" hidden>${l("移除相片","Remove photo")}</button>
            </div>
            <img id="q-preview" class="q-preview" alt="${l("收據預覽","Receipt preview")}" hidden>
            <small id="q-photo-note" hidden></small>
            <textarea id="q-text" aria-label="${l("收據文字","Receipt text")}" placeholder="${l("貼上收據文字","Paste receipt text")}"></textarea>
            ${btn("read",l("帶入建議","Fill suggestions"))}
          </div>
        </div>
      </div>`;
    }
    function quickExpectedTax() {
      const a=+val("q-amount"), r=val("q-rate"), eight=+val("q-eight");
      if(!valid(a)||!a) return null;
      if(r==="mixed") return valid(eight)&&eight<=a&&val("q-eight")?computeTax(eight,8)+computeTax(a-eight,10):null;
      if(r==="8%") return computeTax(a,8);
      return computeTax(a,10);
    }
    function paintQuickTaxAuto() {
      const chip=$("q-tax-auto");
      if(!chip) return;
      const expected=quickExpectedTax();
      chip.hidden=!taxManual;
      chip.textContent=expected!=null?l("自動計算","Auto-calc")+" ¥"+expected:l("自動計算","Auto-calc");
    }
    function openReceiptSheet() {
      const rootEl=$("q-receipt-root");
      if(rootEl) rootEl.hidden=false;
    }
    function closeReceiptSheet() {
      const rootEl=$("q-receipt-root");
      if(rootEl) rootEl.hidden=true;
    }
    function calculate(id) {
      const a=+val("q-amount"),r=val("q-rate"),eight=+val("q-eight");
      if(id==="q-tax") {
        if(!val("q-tax")) taxManual=false;
        else taxManual=true;
      }
      if(id==="q-rate") {
        if(r==="manual") taxManual=true;
        else taxManual=false;
      }
      if(id==="q-currency") {
        const t=profileFor(quickTrip())||{};
        $("q-fx").value=val(id)===(t.currency||"HKD")?(t.fx||""):"";
      }
      $("q-mixed").hidden=val("q-rate")!=="mixed";
      if(!taxManual && ["q-rate","q-amount","q-eight","q-tax"].includes(id)) {
        const expected=quickExpectedTax();
        $("q-tax").value=expected==null?"":expected;
      }
      paintQuickTaxAuto();
      const rate=val("q-rate");
      const rateText=rate==="manual"?l("手動","Manual"):rate==="mixed"?l("混合","Mixed"):rate;
      text("q-tax-label", (val("q-tax")?rateText+" · "+(rate==="manual"?"":"≈")+yen(+val("q-tax")):l("稅率 ","Tax ")+rateText));
      const net=+val("q-net"),fx=+val("q-fx"),fee=+val("q-fee"),reward=+val("q-reward"),local=+val("q-local");
      if(!valid(a)||!val("q-tax")||!valid(+val("q-tax"))||+val("q-tax")>a||!val("q-net")||!valid(net)||net>+val("q-tax")||fx<=0||a<=0||Math.max(fee,reward)>100||Math.min(fee,reward)<0) {
        text("q-cost",l("輸入售價、有效淨退款及匯率","Enter price, valid net refund and rate"));return;
      }
      const cost=truePrice(a,net,fx,fee,reward);
      const money=v=>val("q-currency")+" "+v.toFixed(2);
      text("q-cost",money(cost)+(local>0?" · "+(local>=cost?l("慳 ","Save "):l("貴 ","Extra "))+money(Math.abs(local-cost))+" ("+(100*Math.abs(local-cost)/local).toFixed(1)+"%)":""));
    }
    function priceNote() {
      const refund=+val("q-net"),fx=+val("q-fx"),fee=+val("q-fee"),reward=+val("q-reward");
      if(!val("q-tax") || !valid(+val("q-tax")) || +val("q-tax")>+val("q-amount") || !val("q-net") || !valid(refund) || refund>+val("q-tax") || !val("q-amount")) return "";
      const note=l("自訂預計退款 ","My estimated refund ")+yen(refund);
      if(!(fx>0) || Math.min(fee,reward)<0 || Math.max(fee,reward)>100) return note;
      const total=truePrice(+val("q-amount"),refund,fx,fee,reward);
      return note+" · "+l("預計實付 ","Estimated cost ")+val("q-currency")+" "+total.toFixed(2)+
        " (FX "+fx+", "+l("費用 ","fee ")+fee+"%, "+l("回贈 ","reward ")+reward+"%)";
    }
    function add(full,withPrice=false,scanned=false) {
      const creatingTrip=$("q-trip") && val("q-trip")===NEW_TRIP_QUICK;
      if(creatingTrip) {
        const tripCheck=validateNewTrip("quick");
        if(!tripCheck.ok) return;
      }
      const trip=quickTrip();
      if(!scanned && trip===null) return $("q-trip").reportValidity();
      const amount=+val("q-amount"),tax=+val("q-tax"),shop=val("q-shop");
      if(!scanned && val("q-rate")==="mixed" && (!val("q-eight") || !valid(+val("q-eight")) || +val("q-eight")>amount))
        return alert(l("請核對 8% 含稅額","Check the 8% portion"));
      const operator=val("q-operator"),operatorOther=operator==="Other"?val("q-other"):"";
      if(full) {
        pendingSplit=currentSplit();
        openSheet(null,scanned);
        if(!el.sheetRoot.hidden) {
          el.operator.value=operator;
          el.operatorOther.value=operatorOther;
          el.operator.dispatchEvent(new Event("change"));
          el.notes.value=priceNote(); el.shop.value=shop; el.amount.value=val("q-amount"); el.tax.value=val("q-tax");
          el.date.value=val("q-date"); fillEditorTrip(null,val("q-trip").startsWith(":")?trip:undefined); el.date.dispatchEvent(new Event("change"));
          if(creatingTrip) {
            el.trip.value=NEW_TRIP;
            updateEditorTrip();
            $("new-trip-name").value=val("q-new-trip-name");
            if($("new-trip-start")) $("new-trip-start").value=$("q-new-trip-start").value;
            if($("new-trip-end")) $("new-trip-end").value=$("q-new-trip-end").value;
          }
          if(val("q-rate")==="mixed" && $("field-eight")) $("field-eight").value=val("q-eight");
          if(typeof syncEditorTax==="function") syncEditorTax();
          updateEstimateBox();updateMinWarn();
        }
        return;
      }
      if(withPrice &&
        (!val("q-net") || !(+val("q-fx")>0) || Math.max(+val("q-fee"),+val("q-reward"))>100))
        return alert(l("請先填寫淨退款、匯率同有效百分比","Enter the net refund, rate and valid percentages"));
      if(val("q-net") && (!valid(+val("q-net")) || +val("q-net")>tax))
        return alert(l("淨退款應為介乎零同稅額嘅整數","Enter a whole net refund between zero and tax"));
      if(!shop || !val("q-tax") || !valid(amount)||!amount||!valid(tax)||tax>amount) return alert(l("請核對金額同店名","Check the amounts and shop"));
      if(operator==="Other" && (!operatorOther || operatorOther==="…")) {
        $("q-other").focus();
        return alert(l("請輸入公司名稱","Enter the company name"));
      }
      const date=val("q-date"),operatorDeadline=operatorsApi().registrationDeadline(date,operator==="Other"?"":operator);
      const split=currentSplit();
      const registrationStatus=["registered","unsure","not_registered"].includes(val("q-reg"))?val("q-reg"):"not_registered";
      const p=normalizePurchase({id:newId(),shop,amount,tax,notes:priceNote(),date,trip,operator:operator||"Other",operatorOther:operator?operatorOther:"…",operatorDeadline,status:registrationStatus==="registered"?"registered":"not_registered",registrationStatus,registered:registrationStatus==="registered",gross8:split?.gross8,gross10:split?.gross10},true);
      if(!p) return alert(l("請核對資料","Check details"));
      if(state.store.purchases.some(r=>r.shop===shop&&r.date===p.date&&r.amount===amount) &&
        !confirm(l("已有相同店舖、日期及金額，仍然加入？","Same shop, date and price. Add anyway?"))) return;
      const next=cloneStore(state.store);
      if(creatingTrip) applyNewTrip(next,readNewTrip("quick"));
      revealPurchase(next,p.trip);
      next.purchases.push(p);
      next.checks[key(p.id)]=operator?{}:{draft:true};
      if(receiptPhoto) next.checks[key(p.id)].photo=receiptPhoto;
      if(autoLink(operator) && registrationStatus==="registered")
        next.checks[key(p.id)].v2Workflow={operator,linkState:"confirmed"};
      markAssignment(next.checks[key(p.id)],p,val("q-trip").startsWith(":")||creatingTrip||quickManualTrip);
      if(save(next)) {
        clearReceiptDraft();
        skipQuickCapture=true;
        render();
        skipQuickCapture=false;
        setTab("purchases");
        if(shouldGuide(p)) showRegGuide(p);
      }
    }
    function paintQuickGuide() {
      const box=$("q-reg-guide");
      if(!box) return;
      const operator=val("q-operator");
      const automatic=autoLink(operator);
      const select=$("q-reg");
      const labels=automatic?[l("未核對","Not checked"),l("帳戶已列出","Listed in account"),l("不確定","Unsure")]:
        [l("尚未登記","Not registered"),l("已登記","Registered"),l("不確定","Unsure")];
      Array.from(select.options).forEach((opt,i)=>opt.textContent=labels[i]);
      select.previousElementSibling.textContent=automatic?l("呢張單","This receipt"):l("登記狀態","Registration status");
      const p={operator,date:val("q-date")||todayIso(),registrationStatus:select.value};
      box.innerHTML=!operator?l("請查收據上嘅退稅公司。","Check the provider on your receipt."):
        automatic && select.value==="registered"?l("已核對，離境時記得辦理海關手續。","Checked. Complete customs on departure."):workflowInfo(p,true);
    }
    function inbox(list) {
      const outstanding=list.filter(p=>p.status!=="refund_received" && !receipt(checks(),p.id).failed);
      return `<h1>${l("退款","Refunds")}</h1><div class="jc-hero">${l("待收估算","Estimated outstanding")} · ${outstanding.length}<strong>${outstanding.length?summary(outstanding):l("暫無待收退款","Nothing pending")}</strong></div>`+
        (list.length?list.map((p,i)=>{
          const m=receipt(checks(),p.id),est=estimateFor(p),a=p.receivedYen;
          const url=operatorsApi().metaByPurchaseName(p.operator)?.registerUrl;
          const delta=x=>(x<0?"−":"+")+yen(Math.abs(x));
          const gap=a!=null&&est.known&&est.netMin!=null ? l("差額 ","Difference ")+delta(a-est.netMax)+(est.netMax!==est.netMin?" … "+delta(a-est.netMin):""):"";
          const pending=p.status==="customs_done";
          const withdrawal=pending && ["Ocean","PIE VAT"].includes(p.operator);
          return `<form id="refund-${i}" class="jc-box" data-refund="${i}">
            <h2>${e(p.shop)} · ${e(m.failed?l("退款失敗","Failed"):statusLabel(p.status))}</h2>
            <small>${e(p.date)} · ${e(p.trip)} · ${e(m.draft?l("待補退稅公司","Add provider"):(p.operatorOther||p.operator))} · ${yen(p.amount)}</small>
            ${p.status==="refund_received"?"":workflowInfo(p)}
            ${withdrawal?`${field(l("海關放行日（選填）","Customs cleared on (optional)"),"cleared-"+i,m.v2Workflow?.customsDoneAt,`type="date" min="${e(p.date)}" max="${jpDay()}"`)}
            <label class="jc-check"><input type="checkbox" id="withdraw-${i}" ${m.v2Workflow?.withdrawalState==="submitted"?"checked":""}>${l("已向退稅公司申請提款","Withdrawal requested")}</label>`:""}
            <p>${l("預計","Estimate")} ${est.known?range(est.netMin,est.netMax):"—"} ${e(gap)}</p>
            <details><summary>${l("費用詳情","Fee details")}</summary><small>${e(estimateNotes(est).join(" "))}</small></details>
            <b>${e(risks(p).join(" · "))}</b>
            ${number(l("確認實收 ¥（留空代表未知）","Received ¥ · blank if unknown"),"actual-"+i,a)}
            <div class="jc-grid">${field(l("申請日","Requested"),"since-"+i,m.since,'type="date"')}
            ${field(l("跟進日","Follow up"),"due-"+i,m.due,'type="date"')}</div>
            ${typeof m.since==="string" && m.since && p.status!=="refund_received" && daysUntil(m.since)<=0?`<small>${l("已等候","Waiting")} ${-daysUntil(m.since)} ${l("日","days")}</small>`:""}
            ${[[pending,"pending",l("已過海關，仍待登記","Customs done, registration pending")],[true,"missing",l("有商品已用或不齊","Goods used or missing")],[true,"failed",l("退款失敗，需跟進","Failed, follow up")]].map(([show,k,label])=>show?`<label class="jc-check"><input type="checkbox" id="${k}-${i}" ${m[k]===true?"checked":""}>${label}</label>`:"").join("")}
            <div class="jc-grid">${btn("edit:"+i,l("編輯交易","Edit purchase"))}<button class="jc-main">${l("儲存","Save")}</button></div>
            ${/^https:\/\//.test(url)?link(url,l("退稅公司網站","Provider website")):btn("operators",l("查退稅公司","Providers"))}</form>`;
        }).join(""):btn("quick",l("新增第一筆","Add first purchase")));
    }
    function reconcile(i) {
      const p=visibleRows[i],next=cloneStore(state.store);
      const m={...receipt(next.checks,p.id),since:val("since-"+i),due:val("due-"+i),
        pending:!!$("pending-"+i)?.checked,missing:$("missing-"+i).checked,failed:$("failed-"+i).checked};
      if(p.status==="customs_done" && $("withdraw-"+i) && ["Ocean","PIE VAT"].includes(p.operator)) {
        const submitted=$("withdraw-"+i).checked;
        m.v2Workflow={...m.v2Workflow,operator:p.operator,customsDoneAt:val("cleared-"+i)||null,
          withdrawalState:submitted?"submitted":"pending"};
        if(!submitted) delete m.v2Workflow.withdrawnAt;
      }
      const a=val("actual-"+i);
      if((m.since && m.due && m.since>m.due) || (a && (!valid(+a)||m.failed||m.pending)) || (m.failed&&p.status==="refund_received"))
        return alert(l("請檢查日期、退款狀態及實收整數","Check dates, status and whole yen amount"));
      if(p.status==="customs_done" && m.pending!==!!receipt(checks(),p.id).pending) {
        next.purchases=next.purchases.map(x=>x.id===p.id?{...x,registered:!m.pending,
          registrationExplicit:true,registrationStatus:m.pending?"not_registered":"registered"}:x);
      }
      if(a) {
        m.actual=+a;
        next.purchases=next.purchases.map(x=>x.id===p.id?{...x,status:"refund_received",registered:true}:x);
      } else {
        if(valid(m.actual)&&!confirm(l("清除實收金額？","Clear recorded amount?"))) return;
        delete m.actual;
      }
      next.checks[key(p.id)]=m;
      // Keep other receipts’ unsaved fields while committing this one.
      const drafts=Array.from(document.querySelectorAll("[data-refund] [data-dirty]"))
        .filter(field=>field.form.id!=="refund-"+i)
        .map(field=>({id:field.id,value:field.value,checked:field.checked}));
      if(save(next)) {
        $("refund-"+i).querySelector("button.jc-main").textContent=l("已儲存 ✓","Saved ✓");
        for(const field of drafts) {
          const input=$(field.id);
          input.value=field.value;
          input.checked=field.checked;
          input.dataset.dirty="";
        }
      }
    }
    // Cash collection points, separate from the required customs check.
    // Provider location pages checked 2026-12-20. Recheck before travelling.
    function counters(port) {
      const cash = {
        narita:"T1 / T2 3F 06:00–23:00 · T3 3F 06:00–22:00",
        kansai:"T1 3F 07:00–24:00 · T2 1F 24h",
        kobe:"T2 1F 06:00–24:00", fukuoka:"INTL 3F 07:00–21:00",
        "new-chitose":"INTL 3F "+l("櫃位","Counter")+" 07:00–19:40 · "+l("自助機","Kiosk")+" 07:00–19:30",
        chubu:"T1 3F 07:00–22:15 · T2 2F 24h"
      };
      const glory = {haneda:"T2 INTL 06:45–01:30 (+1) · T3 24h",narita:"T1 / T2 06:00–24:00",naha:"06:45–21:30"};
      const lines=[];
      if(Object.hasOwn(cash,port)) lines.push(link("https://www.cashjapan.com/get-your-refund/","Cash Japan")+e(cash[port]));
      if(Object.hasOwn(glory,port)) lines.push(link("https://www.glory.co.jp/selftaxrefund/en/","Glory")+e(glory[port]));
      if(!lines.length) return "";
      return '<details><summary>'+l("現金退款地點及時間","Cash collection locations and hours")+'</summary>'+
        lines.join("<br>")+'<small>JST · 2026-12-20 · '+l("現金點唔等同海關機。服務視乎退稅公司，出發前請覆核。","Separate from customs. Check provider compatibility and hours before travel.")+'</small></details>';
    }
    function departure(list) {
      const t=current(),port=state.store.airport;
      let timing="";
      if(/^\d\d:\d\d$/.test(t.time)&&+t.buffer>0&&+t.buffer<1440) {
        const [h,m]=String(t.time).split(":").map(Number),minutes=h*60+m-Math.round(+t.buffer);
        timing=l("自訂到達時間","Planned arrival")+" · "+(minutes<0?l("前一日 ","Previous day "):"")+
          new Date((minutes+1440)*60000).toISOString().slice(11,16)+" JST";
      }
      return panel(tripTitle()+" · "+list.filter(done).length+"/"+list.length+l(" 已確認"," confirmed"),
        `${all()&&tripNames().length>1?btn("home",l("正顯示所有行程，請先揀離境行程","All trips shown · select your trip first")):""}<b>${e(timing)}</b><p>${l("喺日本最後離境機場，寄艙前帶齊護照同貨品。","Bring your passport and goods before bag drop at your final airport in Japan.")}</p>
        <p>${l("貨品不齊可能全單不退。已用商品請先向海關申報。","Missing goods risk the whole refund. Report used goods directly to customs.")}</p>
        <details><summary>${l("轉機及海關指引","Connections and customs")}</summary>
        <p>${l("轉國際線請先同航空公司確認行李安排。","Check baggage arrangements with your airline for connections.")}</p>
        ${ports.includes(port)?"<p>"+l("合資格旅客可於國際離境大堂安檢前，連接指定 Wi-Fi 使用 Visit Japan Web。日本國籍旅客請用終端機。","Eligible travellers can use Visit Japan Web on dedicated Wi-Fi before security in international departures. Japanese nationals must use a terminal.")+"</p>":""}
        ${link(guide,l("日本觀光廳 · 2026-12-20","Japan Tourism Agency · 2026-12-20"))}</details>
        ${counters(port)}
        ${list.map((p,i)=>done(p)?"":btn("customs:"+i,p.shop+" · "+p.date+" · "+yen(p.amount)+" · "+l("標記已核對","Mark confirmed"))).join("")}`);
    }
    function confirmCustoms(i) {
      const p=visibleRows[i];
      if(!p||done(p)||!confirm(l("確認已完成呢張單嘅海關核對？","Confirm customs clearance for this receipt?")))return;
      const next=cloneStore(state.store);
      next.checks[key(p.id)]={...receipt(checks(),p.id),pending:needsRegistration(p)};
      next.purchases=next.purchases.map(r=>r.id===p.id?{...r,status:"customs_done"}:r);
      save(next);
    }
    let visibleRows=[], offline=false;
    function drawMenu() {
      const title=l("功能選單","Menu");
      text("menu-title",title);
      text("guide-title",l("免稅規則及私隱","Tax-free rules and privacy"));
      $("menu-open").setAttribute("aria-label",title);
      $("menu-close").setAttribute("aria-label",l("關閉","Close"));
      const pages=["home","quick","purchases","checklist","inbox","operators","settings"];
      const shortcuts=[
        ["trip",l("我的行程","My trips")],
        ["price",l("實付價計算機","True price calculator")],
        ["receipt",l("讀取收據","Read receipt")]
      ];
      const item=([name,label])=>`<button type="button" data-destination="${name}">${e(label)}</button>`;
      $("menu-links").innerHTML='<div class="menu-tools">'+shortcuts.map(item).join("")+'</div>'+
        pages.map(name=>item([name,name==="settings"?l("設定及備份","Settings & backup"):
          $("tab-"+name).querySelector(".tab-label").textContent])).join("");
    }
    function draw(list) {
      visibleRows=list;
      ["home","quick","inbox"].forEach((n,i)=>{$("tab-"+n).querySelector("span").textContent=
        [l("首頁","Home"),l("新增","Add"),l("退款","Refunds")][i];});
      $("view-home").innerHTML=home(list);
      $("view-trips").innerHTML=trips();
      captureQuickDraft();
      $("view-quick").innerHTML=quick();
      restoreQuickDraft();
      lastFolder=suggestedTrip(val("q-date")||todayIso());
      $("view-inbox").innerHTML=inbox(visibleRows);
      $("airport-guide").innerHTML=departure(visibleRows);
      text("jc-scope",all()?l("我的行程","My trips"):tripTitle());
      drawMenu();
      $("first-actions").innerHTML=firstVisit()?welcome("start-trip"):"";
      offlineNote();
    }
    function offlineNote() {
      if($("jc-offline")) text("jc-offline",offline?l("離線版已就緒 · 外部連結需連線","Offline ready · external links need internet"):l("離線版尚未就緒","Offline copy not ready"));
    }
    async function photo(file) {
      if(!file) return;
      const target=$("q-text");
      let bitmap;
      try {
        bitmap=await createImageBitmap(file);
        if(receiptPreview && receiptPreview.startsWith("blob:")) URL.revokeObjectURL(receiptPreview);
        receiptPreview=URL.createObjectURL(file);
        const canvas=document.createElement("canvas");
        const scale=Math.min(1, 1280/Math.max(bitmap.width, bitmap.height));
        canvas.width=Math.max(1, Math.round(bitmap.width*scale));
        canvas.height=Math.max(1, Math.round(bitmap.height*scale));
        canvas.getContext("2d").drawImage(bitmap,0,0,canvas.width,canvas.height);
        const data=canvas.toDataURL("image/jpeg",0.72);
        photoPreviewOnly=data.length>PHOTO_STORE_MAX;
        receiptPhoto=photoPreviewOnly?"":data;
        showPhoto();
        if(typeof root.TextDetector==="function") {
          const parts=await new root.TextDetector().detect(bitmap);
          if(!target?.isConnected) return;
          const result=parts.map(p=>p.rawValue).join("\n").trim();
          if(result && !target.value.trim()) target.value=result;
        }
      } catch { alert(l("請改用貼上文字","Paste receipt text instead")); }
      finally { bitmap?.close(); }
    }
    let lastFolder;
    function updateQuickTrip(id) {
      if(id==="q-date") {
        text("q-day-label",dateCaption(val(id)));
        $("q-trip").innerHTML=tripOptions(val(id),val("q-trip"));
      }
      const folder=quickTrip();
      if(folder!==lastFolder) {
        const t=profileFor(folder)||{};
        $("q-currency").value=t.currency==="TWD"?"TWD":"HKD";
        for(const k of ["fx","fee","reward"]) $("q-"+k).value=t[k]??"";
        lastFolder=folder;
        calculate(id);
      }
    }
    function bind() {
      document.addEventListener("invalid",ev=>{
        if(ev.target.closest("#q-options-tax")) {
          $("q-options-tax").hidden=false;
          $("q-toggle").setAttribute("aria-expanded","true");
        }
      },true);
      document.addEventListener("submit",ev=>{
        const f=ev.target;
        if(f.id==="wf-renew") {
          ev.preventDefault();
          const date=val("wf-date");
          if(date && date<=jpDay() && confirm(l("確認更新換證日期？舊交易會保留。","Update renewal date? Existing purchases will be kept.")))
            updateAccounts(wf.renewPassport(checks(),date));
          return;
        }
        if(!f.closest(".jc")) return;
        ev.preventDefault();
        if(f.id==="jc-plan") saveTrip();
        if(f.id==="jc-quick") add(false,!!ev.submitter?.closest("#q-calc"));
        if(f.hasAttribute("data-refund")) reconcile(+f.dataset.refund);
      });
      if($("reg-guide-mark")?.addEventListener) $("reg-guide-mark").addEventListener("click",()=>{
        if(guidePurchaseId && applyRegistrationStatus) applyRegistrationStatus(guidePurchaseId,"registered",true);
        closeRegGuide();
      });
      if($("reg-guide-later")?.addEventListener) $("reg-guide-later").addEventListener("click",closeRegGuide);
      if($("reg-guide-backdrop")?.addEventListener) $("reg-guide-backdrop").addEventListener("click",closeRegGuide);
      document.addEventListener("change",ev=>{
        if(ev.target.id==="q-operator") { $("q-reg").value="not_registered"; $("q-other").hidden=ev.target.value!=="Other"; paintQuickGuide(); }
        if(ev.target.id==="q-reg" || ev.target.id==="q-date") paintQuickGuide();
        if(ev.target.id==="q-trip") {
          quickManualTrip=String(ev.target.value).startsWith(":")||ev.target.value===NEW_TRIP_QUICK;
          syncQuickNewTrip();
        }
        if(["q-date","q-trip"].includes(ev.target.id)) updateQuickTrip(ev.target.id);
        if(["new-trip-start","new-trip-end"].includes(ev.target.id)) showTripError("editor",tripDateMessage($("new-trip-start")?.value,$("new-trip-end")?.value));
        if(["q-new-trip-start","q-new-trip-end"].includes(ev.target.id)) showTripError("quick",tripDateMessage($("q-new-trip-start")?.value,$("q-new-trip-end")?.value));
        if(ev.target.id==="q-date") markDirty("q-date");
        if(["q-rate","q-amount","q-eight","q-tax"].includes(ev.target.id)) calculate(ev.target.id);
        if(ev.target.id==="field-trip") { manualTrip=true; updateEditorTrip(); updateEstimateBox(); }
        if(ev.target.id==="q-photo") photo(ev.target.files[0]);
      });
      document.addEventListener("input",ev=>{
        if(ev.target.id==="new-trip-name") updateEstimateBox();
        if(["q-fx","q-fee","q-reward","q-currency"].includes(ev.target.id)) lastFolder=quickTrip();
        if(ev.target.closest("#jc-quick")) {
          if(["q-shop","q-amount","q-tax","q-eight","q-rate","q-date"].includes(ev.target.id)) markDirty(ev.target.id);
          calculate(ev.target.id);
        }
        const form=ev.target.form;
        if(form?.hasAttribute("data-refund")) {
          ev.target.dataset.dirty="";
          form.querySelector(".jc-main").textContent=l("儲存","Save");
        }
      });
      document.addEventListener("click",ev=>{
        if(ev.target.closest("#menu-open")?.id==="menu-open") {
          const menu=$("jc-menu");
          for(const button of menu.querySelectorAll("[data-destination]")) {
            if(button.dataset.destination===state.tab) button.setAttribute("aria-current","page");
            else button.removeAttribute("aria-current");
          }
          menu.showModal();
          return;
        }
        const dest=ev.target.closest("[data-destination]")?.dataset.destination;
        if(dest) {
          $("jc-menu").close();
          if(dest==="trip") {
            setTab("trips");
          } else         if(dest==="price"||dest==="receipt") {
            setTab("quick");
            if(dest==="price") {
              $("q-tools").open=true;
              $("q-calc").open=true;
              $("q-calc").scrollIntoView({block:"start"});
            } else openReceiptSheet();
          } else {
            setTab(dest);
            root.scrollTo(0,0);
          }
          return;
        }
        if(ev.target.id==="q-photo-btn" || ev.target.closest?.("#q-photo-btn")?.id==="q-photo-btn") {
          if(typeof $("q-photo")?.click==="function") $("q-photo").click();
          return;
        }
        const action=ev.target.closest("[data-do]")?.dataset.do;
        if(!action) return;
        const [a,k]=action.split(":"),p=visibleRows[+k];
        if(a==="accounts") return openAccounts(+k);
        if(a==="accounts-close") return $("wf-accounts").close();
        if(a==="renew") { $("wf-renew").hidden=false; $("wf-date").focus(); return; }
        if(a==="setup") {
          const name=accountNames[+k],profile=account(name);
          const ready=profile?.accountStatus==="ready" && !profile.passportActionNeeded;
          const values={accountStatus:ready?"unknown":"ready",passportVerified:ready?null:true,
            refundDestinationReady:ready?null:true,lastTrackerConfirmedAt:ready?null:jpDay(),passportActionNeeded:null};
          return updateAccounts(wf.setProfile(checks(),wf.providerId(name),values),+k);
        }
        if(a==="refund-row") { setTab("inbox"); $("refund-"+k).scrollIntoView({block:"center"}); return; }
        if(a==="trips") setTab("trips");
        if(a==="plan"||a==="start-trip"||a==="new-trip") openPlan();
        if(a==="cancel-trip") $("plan-slot").innerHTML="";
        if(a==="all-trips") switchTrip(null);
        if(a==="edit-trip") openPlan(tripNames()[+k]);
        if(a==="folder") {
          const name=tripNames()[+k];
          switchTrip(profileFor(name)||{name});
        }
        if(a==="tax") {
          const options=$("q-options-tax");
          options.hidden=!options.hidden;
          $("q-toggle").setAttribute("aria-expanded",String(!options.hidden));
        }
        if(a==="edit") edit(p);
        if(a==="customs") confirmCustoms(+k);
        if(a==="reg-guide") { showRegGuide(p); return; }

        if(a==="reg-company") { edit(p); return; }
        if(a==="review") {
          if(receipt(checks(),p.id).draft && p.status!=="refund_received") edit(p);
          else if(!done(p) && !needsRegistration(p)) {
            setTab("checklist");
            document.querySelector('[data-do="customs:'+k+'"]')?.scrollIntoView({block:"center"});
          }
          else { setTab("inbox"); $("refund-"+k).scrollIntoView({block:"center"}); }
        }
        if(a==="scan") openScan(()=>add(true,false,true));
        if(a==="full") add(true);
        if(a==="calculator") {
          setTab("quick");
          $("q-tools").open=true;
          $("q-calc").open=true;
          $("q-amount").focus();
        }
        if(a==="receipt-open") openReceiptSheet();
        if(a==="receipt-close") closeReceiptSheet();
        if(a==="tax-auto") {
          taxManual=false;
          if($("q-rate") && val("q-rate")==="manual") $("q-rate").value="10%";
          calculate("q-amount");
        }
        if(a==="clear-photo") clearPhoto();
        if(a==="read") {
          const parsed=parseReceiptText($("q-text")?$("q-text").value:"");
          applyParsedReceipt(parsed);
          if(parsed.total==null && parsed.shop==null && parsed.date==null && parsed.tax==null && parsed.gross8==null && parsed.gross10==null && !parsed.warnings.length)
            return alert(l("搵唔到可用資料，請手動輸入","No usable fields found. Enter them manually."));
          closeReceiptSheet();
          ($("q-shop")||$("q-amount")).focus();
        }
        if(["quick","operators","checklist","home"].includes(a)) setTab(a);
      });
      if("serviceWorker" in navigator && /^https?:$/.test(location.protocol) && offlineHostAllowed(location.hostname)) {
        navigator.serviceWorker.register("./sw.js").then(reg=>{
          reg.update().catch(()=>{});
          return navigator.serviceWorker.ready;
        }).then(()=>{offline=true;offlineNote();}).catch(()=>{offline=false;offlineNote();});
      }
    }
    function show(name) {
      for(const n of names) {
        $("view-"+n).hidden=name!==n;
        if(n!=="trips") $("tab-"+n).setAttribute("aria-selected",String(name===n));
      }
    }
    return {workflowInfo,decision,autoLink,fileReceipts,isDraft:id=>receipt(checks(),id).draft===true,newTripSelected,editorTrip,suggestedTrip,fillEditorTrip,updateEditorTrip,revealPurchase,profileFor,pending:id=>receipt(checks(),id).pending===true,tab:name=>names.includes(name),bind,show,draw,rows,active,checkKey,syncTrip,mergeTrips,mergeRow,remove,beforeEdit,keepReceiptExtras,validateNewTrip,readNewTrip,applyNewTrip};
  };
})(typeof window==="undefined"?globalThis:window);
