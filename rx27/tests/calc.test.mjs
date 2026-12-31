import test from 'node:test'; import assert from 'node:assert/strict'; import { compute, CALCS } from '../site/rx27/js/calc.js'; import { CAL } from '../site/rx27/js/kitdata.js';
const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-6 * Math.max(1, Math.abs(b)), `${a} vs ${b}`);
test('calculators match hand-worked answers', () => {
  near(compute('dose', { perKg: 15, kg: 12, conc: 24 }).value, 7.5);          // 180 mg paracetamol = 7.5 mL of 120/5
  near(compute('dilution', { c1: 70, c2: 20, v2: 350 }).value, 100);
  near(compute('percent', { pct: .9, ml: 500 }).value, 4.5);                    // normal saline
  near(compute('alligation', { hi: 90, lo: 50, want: 70, qty: 500 }).value, 250);
  near(compute('alligation', { hi: 95, lo: 0, want: 70, qty: 950 }).value, 700);
  near(compute('drip', { ml: 500, hr: 4, gtt: 20 }).value, 41.6666667);
  near(compute('crcl', { age: 60, kg: 72, scr: 1.2, sex: 'Male' }).value, 66.6666667);
  near(compute('crcl', { age: 60, kg: 72, scr: 1.2, sex: 'Female' }).value, 56.6666667);
  near(compute('bsa', { cm: 180, kg: 80 }).value, 2);
});
test('nonsense gets a message, never NaN', () => {
  for (const c of CALCS) for (const bad of ['', '0', '-3', 'x']) { const v = Object.fromEntries(c.fields.map(([k, , , d]) => [k, d])); v[c.fields[0][0]] = bad; assert.ok(compute(c.id, v).error, c.id + bad); }
  assert.ok(compute('dilution', { c1: 10, c2: 50, v2: 5 }).error); assert.ok(compute('crcl', { age: 9, kg: 30, scr: 1, sex: 'Male' }).error);
});
test('calendar is sorted, real, and starts/ends on the weekday LASU published', () => {
  for (let i = 0; i < CAL.length; i++) { const c = CAL[i]; assert.equal(new Date(c.d + 'T00:00Z').toISOString().slice(0, 10), c.d); if (i) assert.ok(CAL[i - 1].d <= c.d, c.d); if (c.e) assert.ok(c.e > c.d); if (c.k === 'exam') { assert.equal(new Date(c.d).getUTCDay(), 1); if (!c.tbc) assert.equal(new Date(c.e).getUTCDay(), 5); } }
});
