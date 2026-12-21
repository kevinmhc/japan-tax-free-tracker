const {chromium,devices}=require('playwright-core');
const fs=require('node:fs');
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROME_PATH||'/usr/bin/chromium'});
 try {
 const dir='tests/artifacts/'+(process.argv[2]||'after');
 fs.mkdirSync(dir,{recursive:true});
 for(const width of (process.env.WIDTHS||'390,320,360,430').split(',').map(Number)) for(const colorScheme of ['light','dark']){
 const p=await b.newPage({...devices[width===390||width===320?'iPhone 13':'Pixel 5'],deviceScaleFactor:1,viewport:{width,height:width===320?568:844},colorScheme,isMobile:true,hasTouch:true});
 p.on('pageerror',e=>{console.error(e);process.exitCode=1});
 await p.addInitScript(w=>{localStorage.setItem('japan-tax-free-ui-lang',w===360||w===430?'zh':'en')},width);
 await p.goto(process.env.TEST_URL||'http://127.0.0.1:8090/');
 if(width===390)await p.evaluate(()=>{
   // Force only the app's standalone CSS rules. This does not emulate Safari.
   document.documentElement.classList.add('simulate-safe-area');
   const standalone=[...document.styleSheets].flatMap(sheet=>[...sheet.cssRules])
     .filter(rule=>rule.media?.mediaText.includes('display-mode: standalone'));
   if(!standalone.length)throw Error('Missing standalone styles');
   for(const rule of standalone)rule.media.mediaText='all';
 });
 await p.click('#tab-quick');
 for(const [shop,date] of [['Kyoto Station','2026-12-01'],['MUJI','2026-12-02']]){
 await p.fill('#q-shop',shop);await p.fill('#q-amount','11000');await p.fill('#q-date',date);
 await p.click('#jc-quick section .jc-main');
 if (await p.locator("#reg-guide-root").isVisible()) await p.click("#reg-guide-later");
 await p.click('#tab-quick');
 }
 for(const tab of ['home','quick','purchases','checklist','inbox','operators','settings']){
 await p.click(tab==='settings'?'#btn-settings':'#tab-'+tab,{timeout:3000});
 await p.waitForTimeout(90);
 const issues=await p.evaluate(()=>[...document.querySelectorAll('body,button,select,.jc-box,.tab-label')].filter(el=>el.clientWidth&&el.scrollWidth>el.clientWidth+2).map(el=>el.id||el.className));
 if(issues.length){ console.log(width,tab,issues); process.exitCode=1; }
 await p.screenshot({path:dir+'/'+width+'-'+colorScheme+'-'+tab+'.png',animations:'disabled'});
 }
 const capture=tab=>p.screenshot({path:dir+'/'+width+'-'+colorScheme+'-'+tab+'.png',animations:'disabled'});
 await p.click('#tab-home');
 await p.click('#jc-scope'); await p.click('[data-do="new-trip"]');
 await capture('trip');
 await p.click('#tab-quick');
 await p.click('#q-tools > summary');
 await p.click('#q-calc summary');
 await p.locator('#q-calc').evaluate(el=>el.scrollIntoView({block:'start'}));
 await capture('calculator');
 await p.click('[data-do="full"]');
 await capture('editor');
 await p.context().close();
 }
 }finally{await b.close()}
})();
