// Pure pharmacy maths. Every function returns the answer plus the working, line by line.
const n = (v, d = 2) => { const r = Number(v.toFixed(d)); return r.toLocaleString('en', { maximumFractionDigits: d }); };
export const fmt = n;

export const CALCS = [
  { id: 'dose', name: 'Dose by weight', formula: 'dose = mg/kg × weight', fields: [
      ['perKg', 'Dose', 'mg/kg', 15], ['kg', 'Weight', 'kg', 12], ['conc', 'Strength', 'mg/mL', 24]],
    run: ({ perKg, kg, conc }) => { const mg = perKg * kg, ml = mg / conc; return { answer: `${n(mg)} mg = ${n(ml)} mL`, value: ml,
      steps: [`${n(perKg)} mg/kg × ${n(kg)} kg = ${n(mg)} mg`, `${n(mg)} mg ÷ ${n(conc, 3)} mg/mL = ${n(ml)} mL`], note: 'Syrup labelled 120 mg/5 mL? That is 24 mg/mL. Always check the maximum single and daily dose.' }; } },
  { id: 'dilution', name: 'Dilution', formula: 'C₁V₁ = C₂V₂', fields: [
      ['c1', 'Stock strength', '%', 70], ['c2', 'Strength wanted', '%', 20], ['v2', 'Volume wanted', 'mL', 350]],
    check: ({ c1, c2 }) => c2 > c1 ? 'You can’t dilute up. The strength wanted must be lower than the stock.' : null,
    run: ({ c1, c2, v2 }) => { const v1 = c2 * v2 / c1; return { answer: `${n(v1)} mL stock + ${n(v2 - v1)} mL diluent`, value: v1,
      steps: [`V₁ = C₂V₂ ÷ C₁ = (${n(c2)} × ${n(v2)}) ÷ ${n(c1)}`, `V₁ = ${n(v1)} mL of stock`, `Diluent to make ${n(v2)} mL: ${n(v2 - v1)} mL`], note: 'Any units work, as long as both strengths match and both volumes match.' }; } },
  { id: 'percent', name: 'Percentage strength', formula: '% w/v = g in 100 mL', fields: [
      ['pct', 'Strength', '% w/v', 0.9], ['ml', 'Volume', 'mL', 500]],
    run: ({ pct, ml }) => { const g = pct * ml / 100; return { answer: `${n(g, 3)} g`, value: g,
      steps: [`${n(pct, 3)}% w/v = ${n(pct, 3)} g in 100 mL`, `(${n(pct, 3)} × ${n(ml)}) ÷ 100 = ${n(g, 3)} g`], note: '1% w/v is also 10 mg/mL. That one shortcut answers half the MCQs.' }; } },
  { id: 'alligation', name: 'Alligation', formula: 'parts = differences, crossed', fields: [
      ['hi', 'Higher strength', '%', 90], ['lo', 'Lower strength', '%', 50], ['want', 'Strength wanted', '%', 70], ['qty', 'Total quantity', 'mL', 500]],
    check: ({ hi, lo, want }) => !(hi > want && want > lo) ? 'The strength wanted must sit between the higher and the lower one.' : null,
    run: ({ hi, lo, want, qty }) => { const a = want - lo, b = hi - want, t = a + b, A = qty * a / t; return { answer: `${n(A)} mL of ${n(hi)}% + ${n(qty - A)} mL of ${n(lo)}%`, value: A,
      steps: [`Parts of ${n(hi)}%: ${n(want)} − ${n(lo)} = ${n(a)}`, `Parts of ${n(lo)}%: ${n(hi)} − ${n(want)} = ${n(b)}`, `${n(qty)} × ${n(a)}/${n(t)} = ${n(A)} mL of ${n(hi)}%`], note: 'Diluting with plain water or base? Its strength is 0%.' }; } },
  { id: 'drip', name: 'IV drip rate', formula: 'drops/min = (mL × gtt/mL) ÷ min', fields: [
      ['ml', 'Volume', 'mL', 500], ['hr', 'Over', 'hours', 4], ['gtt', 'Giving set', 'gtt/mL', 20]],
    run: ({ ml, hr, gtt }) => { const r = ml * gtt / (hr * 60); return { answer: `${Math.round(r)} drops/min`, value: r,
      steps: [`${n(hr)} h × 60 = ${n(hr * 60)} min`, `(${n(ml)} × ${n(gtt)}) ÷ ${n(hr * 60)} = ${n(r)}`, `Round to a whole drop: ${Math.round(r)} drops/min (${n(ml / hr)} mL/h)`], note: 'Common sets are 20 gtt/mL (standard), 15 (blood) and 60 (micro). Read the packet.' }; } },
  { id: 'crcl', name: 'Creatinine clearance', formula: 'Cockcroft–Gault', fields: [
      ['age', 'Age', 'years', 60], ['kg', 'Weight', 'kg', 72], ['scr', 'Serum creatinine', 'mg/dL', 1.2], ['sex', 'Sex', ['Male', 'Female'], 'Male']],
    check: ({ age }) => age < 18 ? 'Cockcroft–Gault is for adults. Use a paediatric equation instead.' : age >= 140 ? 'Check the age.' : null,
    run: ({ age, kg, scr, sex }) => { const f = sex === 'Female' ? .85 : 1, v = (140 - age) * kg / (72 * scr) * f; return { answer: `${n(v, 1)} mL/min`, value: v,
      steps: [`(140 − ${n(age)}) × ${n(kg)} = ${n((140 - age) * kg)}`, `72 × ${n(scr)} = ${n(72 * scr)}`, `${n((140 - age) * kg)} ÷ ${n(72 * scr)}${f < 1 ? ' × 0.85 (female)' : ''} = ${n(v, 1)} mL/min`], note: 'Result in µmol/L? Divide by 88.4 to get mg/dL first.' }; } },
  { id: 'bsa', name: 'Body surface area', formula: '√(cm × kg ÷ 3600)', fields: [['cm', 'Height', 'cm', 170], ['kg', 'Weight', 'kg', 70]],
    run: ({ cm, kg }) => { const v = Math.sqrt(cm * kg / 3600); return { answer: `${n(v)} m²`, value: v,
      steps: [`${n(cm)} × ${n(kg)} = ${n(cm * kg)}`, `${n(cm * kg)} ÷ 3600 = ${n(cm * kg / 3600, 3)}`, `√${n(cm * kg / 3600, 3)} = ${n(v)} m²`], note: 'This is the Mosteller formula. Cytotoxic doses are usually written per m².' }; } },
];

export function compute(id, raw) {
  const c = CALCS.find(c => c.id === id), v = {};
  for (const [k, label, unit] of c.fields) {
    if (Array.isArray(unit)) { v[k] = raw[k]; continue; }
    v[k] = Number(raw[k]);
    if (raw[k] === '' || !Number.isFinite(v[k])) return { error: `Enter a number for ${label.toLowerCase()}.` };
    if (v[k] < 0 || (v[k] === 0 && k !== 'lo')) return { error: `${label} must be more than zero.` };
  }
  const bad = c.check?.(v); return bad ? { error: bad } : c.run(v);
}
