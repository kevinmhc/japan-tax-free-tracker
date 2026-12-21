const {test} = require('node:test');
const assert = require('node:assert/strict');
const {readTotal} = require('../companion.js');

const cases = [
  ['Japanese and English disagree', '合計 2,180円\nTOTAL 218円', null],
  ['reverse order', 'TOTAL 218円\n合計 2,180円', null],
  ['multiple receipts', '合計 500\n合計 700\n合計 500', null],
  ['same value repeated', '合計 ２，１８０円\r\nTotal: ¥2180', 2180],
  ['subtotal and cash are irrelevant', '小計 2000\n総合計 2180\nお預り 5000\nお釣り 2820', 2180],
  ['English subtotal only', 'SUBTOTAL 2000', null],
  ['separate tax lines', '8%対象 1080\n10%対象 1100\n合計 2,180\n消費税 180', 2180],
  ['full width', 'お買上げ金額：￥１２，３４５円', 12345],
  ['OCR letter', 'TOTAL 2O00', null],
  ['invalid grouping', '合計 2,18', null],
  ['fraction', 'Total 21.80', null],
  ['overflow', '合計 9007199254740992', null],
  ['valid amount before overflow', '合計 2180\nTOTAL 9007199254740992', null],
  ['overflow before valid amount', 'TOTAL 9007199254740992\n合計 2180', null],
  ['empty', '', null],
  ['multiple equivalent labels and formats', '合計 ２，１８０円\n総合計 ¥2180\nお買上げ金額 2180円\nTotal: 2,180', 2180],
  ['max safe integer', '合計 9007199254740991', Number.MAX_SAFE_INTEGER],
  ['max safe integer with equivalent format', 'TOTAL: ¥9,007,199,254,740,991\n合計 9007199254740991円', Number.MAX_SAFE_INTEGER],
  ['unmatched OCR line beside a valid total', 'TOTAL 2O00\n合計 2180', 2180],
];
for (const [name,input,expected] of cases) {
  test(name, () => assert.equal(readTotal(input), expected));
}
