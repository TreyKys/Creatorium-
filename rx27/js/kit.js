import { CAL, CAL_KINDS, CODES, PEARLS, REPORT, REPORT_PLAN } from './kitdata.js';
import { CALCS, compute } from './calc.js';
import { $, $$, esc, cap, toast, fitted, DOWN } from './ui.js';
import { fmtDate } from './app.js';

const pad = v => String(v).padStart(2, '0');
export function ics() {
  const plus = d => { const x = new Date(d + 'T12:00:00Z'); x.setUTCDate(x.getUTCDate() + 1); return x.toISOString().slice(0, 10).replace(/-/g, ''); };
  const e = s => s.replace(/([,;\\])/g, '\\$1');
  return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//NeuroDev Labs//Rx27//EN', 'X-WR-CALNAME:Pharmacy 2027 (LASU)',
    ...CAL.flatMap((c, i) => ['BEGIN:VEVENT', `UID:rx27-${i}@neurodevlabs.cloud`, 'DTSTAMP:20261231T000000Z', `DTSTART;VALUE=DATE:${c.d.replace(/-/g, '')}`, `DTEND;VALUE=DATE:${plus(c.e || c.d)}`, `SUMMARY:${e(c.t)}`, ...(c.k === 'exam' ? ['BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${e(c.t)} in one week`, 'TRIGGER:-P7D', 'END:VALARM'] : []), 'END:VEVENT']), 'END:VCALENDAR', ''].join('\r\n');
}

export function kitView(main, onLeave) {
  const jump = [['dates', 'Dates'], ['maths', 'Dosing maths'], ['codes', 'Sig codes'], ['pearls', 'Counselling'], ['report', 'Lab report'], ['help', 'Need help?']];
  main.innerHTML = `<div class="wrap tool"><a class="back" href="#/">Back to Rx27</a>${fitted('h1', ['First-week', 'survival kit'], { max: 150, rel: .25 })}
    <p id="off" style="font-weight:700;margin-top:18px"></p>
    <div class="greet" style="margin-top:28px"><p>To every pharmacy student: you made it through 2026, one practical, one report and one long queue at a time. Rest today.</p><p>This year, ask for help early. Share your notes. Check on the person who has gone quiet in the group chat. We’re glad you’re here. Happy New Year.</p><div class="greet__sig"><img src="img/pans.webp" width="56" height="56" alt=""><span>IPSF-PANS LASU</span></div></div>
    <nav class="jump" aria-label="In this kit" style="margin-top:28px">${jump.map(([k, l]) => `<a class="chip" href="#/kit/${k}">${l}</a>`).join('')}</nav>

    <section class="sec" id="dates"><h2 class="h2">Dates for 2027</h2><div class="chips" role="radiogroup" aria-label="Show dates">${[['all', 'All'], ...Object.entries(CAL_KINDS)].map(([k, l]) => `<button type="button" class="chip" role="radio" aria-checked="${k === 'all'}" data-c="${k}">${l}</button>`).join('')}</div><ul class="cal" id="cal"></ul>${cap('Add to my phone', { id: 'ics', icon: DOWN })}<p class="fine">Nobody has confirmed when first semester exams start. 15 February is the word going round, so plan for it and check with your class rep. Other school dates are from LASU’s published 2026/2027 calendar and may shift too.</p></section>

    <section class="sec" id="maths"><h2 class="h2">Dosing maths, with the working</h2><div class="chips" role="radiogroup" aria-label="Calculator">${CALCS.map((c, i) => `<button type="button" class="chip" role="radio" aria-checked="${!i}" data-calc="${c.id}">${c.name}</button>`).join('')}</div><div class="calc" id="calc"></div><p class="fine">For learning and checking your own work. Don’t dose a real patient from this page.</p></section>

    <section class="sec" id="codes"><div class="go"><h2 class="h2">Sig codes</h2><button type="button" class="chip" id="qz" aria-pressed="false">Test me</button></div><div class="codes" id="cd2">${CODES.map(([a, b, c]) => `<button type="button" title="${esc(c)}" aria-label="${esc(a)}: ${esc(b)}"><b>${a}</b><span>${b}</span></button>`).join('')}</div></section>

    <section class="sec" id="pearls"><h2 class="h2">Counselling pearls</h2><ul class="pearls">${PEARLS.map(([a, b]) => `<li><h3 class="h3">${esc(a)}</h3><p>${esc(b)}</p></li>`).join('')}</ul><p class="fine">Revision notes for adults unless stated. Check a current formulary (EMDEX, BNF) and the product leaflet before counselling a patient.</p></section>

    <section class="sec" id="report"><h2 class="h2">The lab report, in two hours</h2><ol class="plan">${REPORT_PLAN.map(([a, b, c]) => `<li><b>${a}</b><em>${c}</em><span>${b}</span></li>`).join('')}</ol><pre id="rp" tabindex="0" aria-label="Lab report skeleton">${esc(REPORT)}</pre>${cap('Copy the skeleton', { id: 'cp' })}</section>

    <section class="sec help" id="help"><h2 class="h2">If it gets heavy</h2><p class="lead">Tell one person today: a friend, your level adviser, a PANS exec. You can also talk to someone trained, for free. Mentally Aware Nigeria (MANI) answers calls on 0809 111 6264 and messages on WhatsApp.</p><div class="lines">${cap('Call MANI', { href: 'tel:+2348091116264' })}${cap('WhatsApp MANI', { href: 'https://wa.me/2349168417413', attr: 'rel="noopener"' })}</div><p style="font-weight:700">In immediate danger, call <a href="tel:112">112</a>.</p></section></div>`;

  const today = new Date(Date.now() + 36e5).toISOString().slice(0, 10);
  const cal = k => $('#cal').innerHTML = CAL.filter(c => k === 'all' || c.k === k).map(c => `<li class="${c.k === 'exam' ? 'exam' : ''} ${(c.e || c.d) < today ? 'past' : ''}"><time datetime="${c.d}">${fmtDate(c)}${c.tbc ? '?' : ''}</time><span>${esc(c.t)}</span></li>`).join('');
  cal('all'); $$('[data-c]').forEach(b => b.onclick = () => { $$('[data-c]').forEach(x => x.setAttribute('aria-checked', x === b)); cal(b.dataset.c); });
  $('#ics').onclick = () => { const u = URL.createObjectURL(new Blob([ics()], { type: 'text/calendar' })); const a = Object.assign(document.createElement('a'), { href: u, download: 'pharmacy-2027.ics' }); a.click(); setTimeout(() => URL.revokeObjectURL(u), 9e3); toast('Open the file to add the dates'); };

  const calc = id => {
    const c = CALCS.find(c => c.id === id);
    $('#calc').innerHTML = `<div class="calc__f"><p class="h3">${c.formula}</p>${c.fields.map(([k, l, u, v]) => Array.isArray(u) ? `<label class="field"><b>${l}</b><select class="in" data-in="${k}">${u.map(o => `<option>${o}</option>`).join('')}</select></label>` : `<label class="field"><b>${l}</b><span class="unit"><input class="in" data-in="${k}" type="number" inputmode="decimal" step="any" min="0" value="${v}"><span>${u}</span></span></label>`).join('')}</div><output aria-live="polite"></output>`;
    const run = () => { const r = compute(id, Object.fromEntries($$('[data-in]').map(i => [i.dataset.in, i.value]))); $('#calc output').innerHTML = r.error ? `<p class="h3">${esc(r.error)}</p>` : `<p class="ans">${esc(r.answer)}</p><ol class="work">${r.steps.map(s => `<li>${esc(s)}</li>`).join('')}</ol><p>${esc(r.note)}</p>`; };
    $$('[data-in]').forEach(i => i.oninput = run); run();
  };
  calc('dose'); $$('[data-calc]').forEach(b => b.onclick = () => { $$('[data-calc]').forEach(x => x.setAttribute('aria-checked', x === b)); calc(b.dataset.calc); });

  $('#qz').onclick = e => { const on = e.currentTarget.getAttribute('aria-pressed') !== 'true'; e.currentTarget.setAttribute('aria-pressed', on); $('#cd2').classList.toggle('quiz', on); $$('#cd2 button').forEach((b, i) => { b.classList.remove('open'); b.setAttribute('aria-label', on ? `${CODES[i][0]}. Show meaning` : `${CODES[i][0]}: ${CODES[i][1]}`); }); };
  $$('#cd2 button').forEach((b, i) => b.onclick = () => { b.classList.toggle('open'); b.setAttribute('aria-label', `${CODES[i][0]}: ${CODES[i][1]}`); });
  $('#cp').onclick = async () => { try { await navigator.clipboard.writeText(REPORT); toast('Copied. Paste it into your notes'); } catch { getSelection().selectAllChildren($('#rp')); toast('Selected. Press copy'); } };

  const off = $('#off'), say = async () => { const c = 'caches' in window && await caches.keys().then(k => k.some(x => x.startsWith('rx27-'))).catch(() => false); if (off.isConnected) off.textContent = !navigator.onLine ? 'You’re offline, and this still works.' : c ? 'Saved on this phone. It opens without data now.' : 'Keep this open for a few seconds to save it for offline.'; };
  say(); const t = setInterval(say, 4000); addEventListener('offline', say); addEventListener('online', say);
  onLeave(() => { clearInterval(t); removeEventListener('offline', say); removeEventListener('online', say); });
}
