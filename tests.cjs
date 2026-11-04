'use strict';
// Run: node tests.cjs
const assert = require('assert');
const fs = require('fs');
const PD = require('./app.js');

let count = 0;
const test = (name, fn) => { fn(); count++; };

const base = {mode:'start',modality:'capd','urgent-reviewed':'yes',indication:'yes',urine:'1000','baseline-urine':'1100',rkf:'adequate',symptoms:'controlled',volume:'controlled',nutrition:'controlled',event:'no',potassium:'4.6',bicarb:'23',phosphate:'4.8',metabolic:'controlled',adherence:'yes',agreement:'yes',ktv:'1.85',collection:'yes',egfr:'7'};
const level = o => PD.evaluate({...base, ...o}).level;

// Markup: every select option must parse, which the v1.0 "</option value=...>" typo broke.
const html = fs.readFileSync(__dirname + '/index.html', 'utf8');
test('no malformed closing option tags', () => assert.ok(!/<\/option\s+value/.test(html)));
for (const [id, value] of [['modality','capd'],['urgent-reviewed','yes'],['indication','no']]) {
  test(`${id} offers ${value}`, () => {
    const select = html.match(new RegExp(`<select id="${id}">(.*?)</select>`))[1];
    assert.ok(select.includes(`<option value="${value}">`));
  });
}

// The six demonstration cases.
test('case: no indication prepares', () => assert.strictEqual(level({indication:'no',ktv:'',collection:''}), 'prepare'));
test('case: planned start is a candidate', () => assert.strictEqual(level({}), 'candidate'));
test('case: persistent symptoms escalate despite Kt/V', () => assert.strictEqual(level({mode:'follow',modality:'apd',ktv:'1.90',symptoms:'persistent'}), 'increment'));
test('case: falling urine and Kt/V reviews', () => assert.strictEqual(level({mode:'follow',urine:'700','baseline-urine':'1000',ktv:'1.55',rkf:'declining'}), 'review'));
test('case: refractory volume escalates', () => assert.strictEqual(level({mode:'follow',modality:'apd-less',urine:'400',volume:'persistent',rkf:'declining'}), 'increment'));
test('case: K 6.3 with blanks is urgent', () => assert.strictEqual(PD.evaluate({mode:'follow',potassium:'6.3'}).level, 'urgent'));

test('stable follow-up maintains', () => assert.strictEqual(level({mode:'follow'}), 'maintain'));
test('blank form is incomplete', () => assert.strictEqual(PD.evaluate({mode:'start'}).level, 'incomplete'));
for (const id of ['pulmonary','uremic-emergency','metabolic-emergency'])
  test(`${id} is urgent`, () => assert.strictEqual(level({[id]:true}), 'urgent'));

// Potassium boundaries and typos.
test('K 6.0 is urgent', () => assert.strictEqual(level({potassium:'6'}), 'urgent'));
test('K 5.9 reviews', () => assert.strictEqual(level({potassium:'5.9'}), 'review'));
test('K 5.5 reviews', () => assert.strictEqual(level({potassium:'5.5'}), 'review'));
test('K 46 is a typo, not an emergency', () => {
  const r = PD.evaluate({...base, potassium:'46'});
  assert.strictEqual(r.level, 'review');
  assert.ok(r.reasons[0].startsWith('血鉀'));
});
test('out-of-range Kt/V is named correctly', () => {
  const r = PD.evaluate({...base, ktv:'11'});
  assert.ok(r.reasons[0].startsWith('總每週Kt/V'));
});
test('out-of-range baseline urine is named correctly', () => {
  const r = PD.evaluate({...base, 'baseline-urine':'20000'});
  assert.ok(r.reasons[0].startsWith('先前穩定尿量'));
});

// Warning thresholds.
test('urine 499 reviews', () => assert.strictEqual(level({urine:'499','baseline-urine':''}), 'review'));
test('urine 500 does not warn', () => assert.strictEqual(level({urine:'500','baseline-urine':''}), 'candidate'));
test('25% urine fall reviews', () => assert.strictEqual(level({urine:'750','baseline-urine':'1000'}), 'review'));
test('24% urine fall does not warn', () => assert.strictEqual(level({urine:'760','baseline-urine':'1000'}), 'candidate'));
test('Kt/V 1.69 reviews', () => assert.strictEqual(level({ktv:'1.69'}), 'review'));
test('Kt/V 1.70 does not warn', () => assert.strictEqual(level({ktv:'1.70'}), 'candidate'));
test('Kt/V without reliable collection reviews', () => assert.strictEqual(level({collection:''}), 'review'));
test('HCO3 19.9 reviews', () => assert.strictEqual(level({bicarb:'19.9'}), 'review'));
test('P 6.1 reviews', () => assert.strictEqual(level({phosphate:'6.1'}), 'review'));
test('P 2.4 reviews', () => assert.strictEqual(level({phosphate:'2.4'}), 'review'));
test('K 3.4 reviews', () => assert.strictEqual(level({potassium:'3.4'}), 'review'));

// Unresolved emergencies must stay visible on every result.
test('unresolved emergency shows on the escalation result', () => {
  const r = PD.evaluate({...base, mode:'follow', symptoms:'persistent', 'urgent-reviewed':'no'});
  assert.strictEqual(r.level, 'increment');
  assert.ok(r.reasons.some(x => x.includes('急症尚未明確排除')));
});
test('unresolved emergency blocks candidate', () => assert.strictEqual(level({'urgent-reviewed':'no'}), 'review'));
test('prepare result lists what was not assessed', () => {
  const r = PD.evaluate({mode:'start', indication:'no'});
  assert.strictEqual(r.level, 'prepare');
  assert.ok(r.actions.some(x => x.includes('急症排除')));
});

// Clearance calculator.
const calc = {urine:1000,bun:60,uun:240,v:35,scr:8,ucr:45,drain:6.5,dun:45,days:7,representative:'yes'};
const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-6, `${a} != ${b}`);
test('worked example', () => {
  const r = PD.calculate(calc);
  near(r.kru, 240 / 60 * 1000 / 1440);
  near(r.renal, r.kru * 10.08 / 35);
  near(r.peritoneal, 45 / 60 * 6.5 * 7 / 35);
  near(r.total, r.renal + r.peritoneal);
  near(r.residual, (r.kru + 45 / 8 * 1000 / 1440) / 2);
  assert.deepStrictEqual(r.warnings, []);
});
test('non-daily PD scales only the peritoneal part', () => {
  const r = PD.calculate({...calc, days:5});
  near(r.peritoneal, 45 / 60 * 6.5 * 5 / 35);
  near(r.renal, PD.calculate(calc).renal);
});
test('anuria computes with urine assays blank', () => {
  const r = PD.calculate({...calc, urine:0, uun:'', ucr:'', scr:''});
  assert.strictEqual(r.renal, 0);
  assert.strictEqual(r.residual, null);
  near(r.total, r.peritoneal);
});
test('anuria with serum Cr gives zero residual GFR', () => assert.strictEqual(PD.calculate({...calc, urine:0, uun:'', ucr:''}).residual, 0));
test('unknown urine volume is refused', () => assert.throws(() => PD.calculate({...calc, urine:''})));
test('blank UUN with urine present is refused', () => assert.throws(() => PD.calculate({...calc, uun:''})));
test('only one Cr is refused', () => assert.throws(() => PD.calculate({...calc, ucr:''})));
test('non-integer days are refused', () => assert.throws(() => PD.calculate({...calc, days:2.5})));
test('unconfirmed representativeness is refused', () => assert.throws(() => PD.calculate({...calc, representative:'no'})));
test('D/P above 1 warns', () => assert.strictEqual(PD.calculate({...calc, dun:70}).warnings.length, 1));

console.log(`${count} tests passed`);
