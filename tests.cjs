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

// Teaching content.
const TEACH = require('./teach.js');
test('eight teaching cases', () => assert.strictEqual(TEACH.cases.length, 8));
for (const c of TEACH.cases) {
  test(`case "${c.title}" matches the engine`, () => assert.strictEqual(PD.evaluate(c.s).level, c.level));
  test(`case "${c.title}" is complete`, () => assert.ok(c.stem && c.answer && c.why.length && c.trap && c.data.length));
}
const byId = id => TEACH.cases.find(c => c.id === id);
test('case 2 figures', () => {
  const r = PD.calculate(byId('c2').calc);
  assert.strictEqual(r.renal.toFixed(2), '1.03');
  assert.strictEqual(r.peritoneal.toFixed(2), '1.00');
  assert.strictEqual(r.total.toFixed(2), byId('c2').s.ktv);
});
test('case 3 figures, and the 7-day error it warns about', () => {
  const c = byId('c3').calc, r = PD.calculate(c);
  assert.strictEqual(r.renal.toFixed(2), '0.71');
  assert.strictEqual(r.peritoneal.toFixed(2), '0.83');
  assert.strictEqual(r.total.toFixed(2), byId('c3').s.ktv);
  assert.strictEqual(PD.calculate({...c, days:7}).total.toFixed(2), '1.87');
});
test('case 1 uses a value the tool treats as no indication', () => assert.strictEqual(byId('c1').s.indication, 'no'));

test('twenty questions, ten at each level', () => {
  assert.strictEqual(TEACH.quiz.length, 20);
  assert.strictEqual(TEACH.quiz.filter(q => q.level === '基礎').length, 10);
  assert.strictEqual(TEACH.quiz.filter(q => q.level === '高階').length, 10);
});
test('answers are spread evenly across A-D', () => {
  const n = [0, 0, 0, 0];
  TEACH.quiz.forEach(q => n[q.a]++);
  assert.deepStrictEqual(n, [5, 5, 5, 5]);
});
TEACH.quiz.forEach((q, i) => {
  test(`Q${i + 1} has four distinct options and an explanation`, () => {
    assert.strictEqual(new Set(q.o).size, 4);
    assert.ok(q.why.length > 5);
  });
});
test('the correct option is rarely the longest', () => {
  const longest = TEACH.quiz.filter(q => q.o.every((t, j) => j === q.a || t.length < q.o[q.a].length));
  assert.ok(longest.length <= 5, `correct option strictly longest in ${longest.length} questions`);
});
// Quiz arithmetic and thresholds recomputed from the engine.
test('Q11 renal Kt/V', () => {
  const r = PD.calculate({urine:1000,bun:60,uun:240,v:35,drain:0,dun:0,days:7,representative:'yes'});
  assert.strictEqual(r.renal.toFixed(2), TEACH.quiz[10].o[TEACH.quiz[10].a]);
});
test('Q12 peritoneal Kt/V, and the 7-day distractor', () => {
  const c = {urine:0,bun:60,v:40,drain:8,dun:45,representative:'yes'};
  assert.strictEqual(PD.calculate({...c, days:5}).peritoneal.toFixed(2), TEACH.quiz[11].o[TEACH.quiz[11].a]);
  assert.ok(TEACH.quiz[11].o.includes(PD.calculate({...c, days:7}).peritoneal.toFixed(2)));
});
test('Q3 and Q4 match the engine', () => {
  assert.strictEqual(PD.evaluate(byId('c1').s).title, TEACH.quiz[2].o[TEACH.quiz[2].a]);
  assert.strictEqual(PD.evaluate({mode:'follow',potassium:'6.3'}).title, TEACH.quiz[3].o[TEACH.quiz[3].a]);
});

const walk = n => typeof n === 'string' ? [n] : [n.t, ...n.c.flatMap(walk)];
test('mind map covers the main branches', () => {
  assert.strictEqual(TEACH.map.length, 8);
  assert.ok(TEACH.map.flatMap(walk).length > 60);
});
test('bracket citations stay inside the nine references', () => {
  const texts = [
    ...TEACH.map.flatMap(walk),
    ...TEACH.quiz.map(q => q.why),
    ...TEACH.cases.flatMap(c => c.why)
  ];
  assert.strictEqual((html.match(/id="references">(.*?)<\/ol>/)[1].match(/<li>/g) || []).length, 9);
  for (const t of texts) for (const m of t.matchAll(/\[(\d(?:,\d)*)\]/g))
    for (const d of m[1].split(',')) assert.ok(+d >= 1 && +d <= 9, t);
});
test('new tabs are wired to panels', () => {
  for (const id of ['quiz', 'map']) {
    assert.ok(html.includes(`data-tab="${id}"`));
    assert.ok(html.includes(`<section id="${id}"`));
  }
  assert.ok(/<script src="teach\.js\?v=/.test(html));
});

console.log(`${count} tests passed`);
