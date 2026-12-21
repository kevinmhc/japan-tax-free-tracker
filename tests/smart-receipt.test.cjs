const test = require('node:test');
const assert = require('node:assert/strict');
const {readTotal} = require('../companion.js');
const {parseReceipt} = require('../receipt-parser.js');
const fields = ['shop','date','total','tax','gross8','gross10'];
function check(name, input, expected, warning) {
  test(name, () => {
    const r = parseReceipt(input, readTotal);
    assert.deepEqual(Object.keys(r).sort(), [...fields,'confidence','warnings'].sort());
    assert.deepEqual(Object.keys(r.confidence).sort(), [...fields].sort());
    assert.ok(Array.isArray(r.warnings));
    assert.equal(new Set(r.warnings).size, r.warnings.length);
    for (const k of fields) {
      if (r[k] === null) assert.equal(r.confidence[k], 'missing');
      else assert.ok(['high','review'].includes(r.confidence[k]));
      if (k in expected) assert.equal(r[k], expected[k], k);
    }
    if (warning) assert.ok(r.warnings.includes(warning));
  });
}
check('blank','',Object.fromEntries(fields.map(k=>[k,null])));
check('labelled Japanese receipt','店名：さくら店\r\n購入日 ２０２６年１２月２０日 13:20\r\n合計 ￥２，１８０\r\n消費税 １８０円\r\n８％対象（税込） 1,080円\r\n10%対象(税込) 1100円',
  {shop:'さくら店',date:'2026-12-20',total:2180,tax:180,gross8:1080,gross10:1100});
check('tender','小計 2000\nお預り 5000\nお釣り 2820',{total:null,tax:null});
check('conflict','合計 2180\nTOTAL 218',{total:null},'total_unresolved');
check('overflow','TOTAL 9007199254740992\n合計 2180',{total:null},'total_unresolved');
check('reprint','TOTAL 2,180\n合計 2180',{total:2180});
check('expiry','有効期限 2027/01/01\n購入日 2024/02/29',{date:'2024-02-29'});
check('invalid leap day','購入日 2026-02-29',{date:null});
check('two purchase dates','購入日 2026-11-01\n購入日 2026-11-02',{date:null},'date_conflict');
check('zero tax','合計 100\n消費税 0円',{total:100,tax:0});
check('impossible tax','合計 100\n消費税 110円',{tax:null},'tax_invalid');
check('tax exclusive','8%対象(税抜) 1000円\n10%対象(税抜) 1000円',{gross8:null,gross10:null});
check('split mismatch','合計 2180\n8%対象(税込) 1080円\n10%対象(税込) 2000円',{total:2180,gross8:null,gross10:null},'split_mismatch');
check('unlabelled private data','TEL 000-0000-0000\nカード ****1234\n合計 1000',{shop:null,total:1000});
test('clear total uses injected resolver',()=>{
  let called=false;
  const r=parseReceipt('合計 2180',text=>{called=true;return readTotal(text)});
  assert.ok(called);
  assert.equal(r.total,2180);
  assert.equal(r.confidence.total,'high');
});

check('conflicting taxes','合計 2180\n消費税 180円\n消費税 200円',{total:2180,tax:null},'tax_conflict');
check('suspicious merchant contact','店名 TEL 03-0000-0000\n合計 1000',{shop:null,total:1000});
check('suspicious merchant card','Shop ****1234\n合計 1000',{shop:null,total:1000});
check('suspicious merchant passport','Merchant AB1234567\n合計 1000',{shop:null,total:1000});
check('suspicious merchant invoice','店舗 T1234567890123\n合計 1000',{shop:null,total:1000});
check('conflicting shop labels','店名 さくら店\n店舗名 もみじ店\n合計 1000',{shop:null,total:1000},'shop_conflict');
check('mixed rates valid match','合計 2180\n8%対象(税込) 1080円\n10%対象(税込) 1100円',
  {total:2180,gross8:1080,gross10:1100,tax:null});
check('mixed rates exclusive ignored','合計 2180\n8%対象(税抜) 1000円\n10%対象(税込) 1100円',
  {total:2180,gross8:null,gross10:1100});
check('mixed rates only one base','合計 1100\n10%対象(税込) 1100円',{total:1100,gross8:null,gross10:1100});
check('repeated identical labels','店名 さくら店\n店名 さくら店\n購入日 2026-12-20\n購入日 2026/12/20\n合計 2180\n消費税 180\n税額 180\n8%対象(税込) 1080\n8%対象(税込) 1,080',
  {shop:'さくら店',date:'2026-12-20',total:2180,tax:180,gross8:1080});
check('malformed OCR letter O','店名 さくら店\n購入日 2026-12-20\n合計 2O00\n消費税 1O0\n8%対象(税込) 1O80',
  {shop:'さくら店',date:'2026-12-20',total:null,tax:null,gross8:null},'total_unresolved');
check('malformed OCR bad grouping','合計 2,18\n消費税 1,8\n10%対象(税込) 1,10',
  {total:null,tax:null,gross10:null},'total_unresolved');
check('malformed OCR invalid date','購入日 2026-13-40\n合計 100',{date:null,total:100});
check('conservative shop header','さくら店\n2026/12/20\n合計 2180',{shop:'さくら店',date:'2026-12-20',total:2180});
check('zero remains distinct from missing','合計 0\n消費税 0円\n8%対象(税込) 0\n10%対象(税込) 0',
  {total:0,tax:0,gross8:0,gross10:0});
check('non-string input is safe',null,Object.fromEntries(fields.map(k=>[k,null])));
test('header and unlabelled date stay review',()=>{
  const r=parseReceipt('さくら店\n2026/12/20\n合計 2180',readTotal);
  assert.equal(r.confidence.shop,'review');
  assert.equal(r.confidence.date,'review');
  assert.equal(r.confidence.total,'high');
});
test('warnings never echo private receipt text',()=>{
  const r=parseReceipt('店名 TEL 03-0000-0000\nカード ****1234\nパスポート AB1234567\n合計 2180\nTOTAL 218',readTotal);
  assert.equal(r.shop,null);
  assert.ok(r.warnings.includes('total_unresolved'));
  for (const warning of r.warnings) {
    assert.equal(typeof warning,'string');
    assert.doesNotMatch(warning,/03-0000-0000|\*{4}1234|AB1234567|TEL|カード|パスポート/);
  }
});
test('offline browser export matches CommonJS',()=>{
  const vm=require('node:vm');
  const {readFileSync}=require('node:fs');
  const {join}=require('node:path');
  const sandbox={window:{}};
  vm.createContext(sandbox);
  vm.runInContext(readFileSync(join(__dirname,'..','receipt-parser.js'),'utf8'),sandbox);
  assert.equal(typeof sandbox.window.JTFReceipt.parseReceipt,'function');
  const text='店名：さくら店\n購入日 2026年12月20日 13:20\n合計 2180\n消費税 180円\n8%対象(税込) 1080円\n10%対象(税込) 1100円';
  const browser=sandbox.window.JTFReceipt.parseReceipt(text,readTotal);
  const common=parseReceipt(text,readTotal);
  assert.equal(JSON.stringify(browser),JSON.stringify(common));
  assert.equal(browser.shop,'さくら店');
  assert.equal(browser.total,2180);
  assert.equal(browser.confidence.shop,'high');
});
