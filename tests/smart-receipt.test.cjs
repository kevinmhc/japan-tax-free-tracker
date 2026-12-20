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
