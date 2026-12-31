import { loadAssets, drawCard, playCard, wrapDose, DIGITS } from './cards.js';
import { PALETTES, LEVELS, MILESTONES, NUMBERS, STRUGGLES, QUIZ, FORMS, REMEDIES, BASE_RX } from './data.js';
import { $, $$, esc, cap, store, toast, fit, fitted, confetti, controls, bindControls } from './ui.js';
import { CAL } from './kitdata.js';
import { wallView, wallPreview } from './wall.js';
import { kitView } from './kit.js';

const main = $('#main');
let cleanup = [];
export const onLeave = fn => cleanup.push(fn);

/* ---------- time ---------- */
const NY = Date.parse('2027-01-01T00:00:00+01:00');
const day = d => Date.parse(d + 'T00:00:00+01:00');
const DAY = 864e5;
function countdown(now = Date.now()) {
  if (now < NY) { const s = Math.floor((NY - now) / 1000), d = Math.floor(s / 86400), p = v => String(v).padStart(2, '0');
    return [(d ? d + 'd ' : '') + [s / 3600 % 24, s / 60 % 60, s % 60].map(v => p(Math.floor(v))).join(':'), 'until 2027']; }
  for (const e of CAL.filter(c => c.k === 'exam')) {
    const a = day(e.d), z = e.e ? day(e.e) + DAY : a + 21 * DAY, sem = e.t.split(' ')[0].toLowerCase();
    if (now < a) { const n = Math.ceil((a - now) / DAY); return [`${n} ${n === 1 ? 'day' : 'days'}`, e.tbc ? `to ${fmtDate(e)}, the rumoured start of exams` : `to ${sem} semester exams at LASU`]; }
    if (now < z && !e.e) return ['Exam season', 'you’ve got this'];
    if (now < z) { const n = Math.ceil((z - now) / DAY); return [`${n} ${n === 1 ? 'day' : 'days'}`, 'of exams left. You’ve got this']; }
  }
  return ['2027', 'you’re doing better than you think'];
}

function yearSVG(str) {
  const cols = ['#1C1300', '#FF2F7D', '#00A24F', '#2036FF'], wt = 30;
  return `<svg class="hero__year tubes" viewBox="-4 -10 384 164" role="img" aria-label="${str}">${[...str].map((d, i) => `<g transform="translate(${i * 92} 0)">${[wt * 1.18, wt, wt * .75, wt * .5, wt * .25].map((w, k) => `<path pathLength="1" d="${DIGITS[d]}" stroke="${k ? cols[(k - 1 + i) % 4] : '#FFD60A'}" stroke-width="${w}" style="--i:${i}"/>`).join('')}</g>`).join('')}</svg>`;
}

/* ---------- home ---------- */
const sampleNumbers = [[47, 'Lab reports written', 'LAB REPORTS'], [1240, 'PDFs downloaded', 'PDFs DOWNLOADED'], [88, '8am lectures made', '8AMs MADE'], [7, 'Group works carried', 'GROUPS CARRIED']].map(([n, label, short]) => ({ n, label, short, note: '' }));
function home() {
  const today = new Date().toISOString().slice(0, 10), next = CAL.filter(c => (c.e || c.d) >= today).slice(0, 4), c0 = countdown();
  main.innerHTML = `
  <section class="wrap hero">
    ${yearSVG('2027')}
    <div class="hero__grid">
      ${fitted('h1', ['New year.', 'New dose.'], { max: 170, rel: .3 })}
      <div class="hero__copy">
        <p class="hero__from">From your friends at NeuroDev Labs</p>
        <p class="lead">Wrap your 2026 in pharmacy school. Then collect your prescription for 2027.</p>
        ${cap('Start my Wrapped', { href: '#/wrapped' })}
        <p class="tick"><b id="cd">${c0[0]}</b><span id="cdl">${c0[1]}</span></p>
      </div>
    </div>
  </section>

  <section class="panel p-pink"><div class="wrap panel__in">
    <div class="panel__copy">${fitted('h2', ['Pharm.D', 'Wrapped'], { max: 150, rel: .3 })}
      <p class="lead">Your biggest flex, your numbers, your top five struggles and the dosage form you became. Five posters, all yours to post.</p>
      ${cap('Wrap my 2026', { href: '#/wrapped' })}</div>
    <div class="fan" id="fan" role="img" aria-label="Three sample Wrapped cards"></div>
  </div></section>

  <section class="panel panel--flip p-blue"><div class="wrap panel__in">
    <div class="panel__copy">${fitted('h2', ['2027 Rx'], { max: 170, rel: .4 })}
      <p class="lead">One name, one tap. Four things to take this year, each with a study tip that holds up on a real Tuesday.</p>
      <form class="oneTap" id="oneTap"><label class="sr" for="on">Your name</label><input class="in" id="on" name="n" maxlength="24" autocomplete="given-name" placeholder="Your name" value="${esc(store.get('me', {}).name || '')}">${cap('Fill my prescription', { type: 'submit', cls: 'cap--wide' })}</form></div>
    <div class="solo" id="solo" role="img" aria-label="Sample 2027 prescription card"></div>
  </div></section>

  <section class="panel p-green"><div class="wrap panel__in">
    <div class="panel__copy">${fitted('h2', ['Say it', 'out loud'], { max: 150, rel: .3 })}
      <p class="lead">Put one goal for 2027 on the wall. Say amen to somebody else’s. Then vote on what stays behind in 2026.</p>
      ${cap('Open the wall', { href: '#/wall' })}</div>
    <ul class="stream" id="stream"></ul>
  </div></section>

  <section class="panel panel--flip p-orange"><div class="wrap panel__in">
    <div class="panel__copy">${fitted('h2', ['Survival', 'kit'], { max: 150, rel: .3 })}
      <p class="lead">LASU dates, dosing calculators that show their working, counselling pearls and a lab report skeleton. Open it once and it works without data.</p>
      ${cap('Get the kit', { href: '#/kit' })}</div>
    <ul class="next">${next.map(e => `<li><b>${fmtDate(e)}</b><span>${esc(e.t)}</span></li>`).join('')}</ul>
  </div></section>

  <section class="panel p-soft"><div class="wrap" style="padding-block:clamp(44px,8vw,92px);display:grid;gap:40px">
    <h2 class="h2">It’s not just you.</h2>
    <div class="facts">
      <div style="--k:#E0115F"><b>58%</b><p>of 740 pharmacy students at one Nigerian university scored high on perceived stress.</p><a href="https://doi.org/10.46542/pe.2024.241.598607">UNN study, 2024</a></div>
      <div style="--k:#2036FF"><b>64%</b><p>of 219 pharmacy students at another had taken at least one resit. It is not only you, and it is not the end.</p><a href="https://doi.org/10.46542/pe.2024.241.238247">OAU study, 2024</a></div>
      <div style="--k:#00854A"><b>57%</b><p>of that same group had also scored a distinction in at least one course. Both things can be true of one person.</p><a href="https://doi.org/10.46542/pe.2024.241.238247">OAU study, 2024</a></div>
    </div>
  </div></section>`;

  const tick = setInterval(() => { const [a, b] = countdown(); if ($('#cd')) { $('#cd').textContent = a; $('#cdl').textContent = b; } }, 1000); onLeave(() => clearInterval(tick));
  $('#oneTap').onsubmit = e => { e.preventDefault(); const name = cleanName(new FormData(e.target).get('n')); if (!name) { toast('Type your name first'); $('#on').focus(); return; } const me = store.get('me', {}); store.set('me', { ...me, name }); rxAuto = true; location.hash = '#/rx'; };
  wallPreview($('#stream'));
  loadAssets().then(() => {
    if (!$('#fan')) return;
    const mk = (kind, data, palette, css) => { const c = document.createElement('canvas'); drawCard(c, kind, data, { palette, scale: .55 }); c.setAttribute('style', css || ''); return c; };
    const ms = MILESTONES.find(m => m.id === 'exams');
    $('#fan').append(
      mk('top5', { name: 'Tobi', items: ['A million PDFs', 'Lab reports', 'Tests on tests', 'Group work ghosts', 'Sapa'] }, 'iodine', '--x:-36;--r:-9deg'),
      mk('form', { name: 'Tobi', form: 'xr' }, 'copper', '--x:36;--r:8deg'),
      mk('milestone', { name: 'Tobi', level: '300L', lines: ms.lines, sub: ms.sub, art: ms.art }, 'methylene', '--x:0;--r:-1deg'));
    $('#solo').append(mk('rx', { name: 'Tobi Adebayo', level: '300L', complaint: complaintText(['reports', 'pdfs']), items: buildRx('Tobi', ['reports', 'pdfs'], 0) }, 'picric'));
  });
}
const cleanName = s => String(s || '').replace(/\s+/g, ' ').trim().slice(0, 24);
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
export function fmtDate({ d, e }) { const [, m, a] = d.split('-').map(Number); if (!e) return `${a} ${MON[m - 1]}`; const [, n, b] = e.split('-').map(Number); return m === n ? `${a}–${b} ${MON[m - 1]}` : `${a} ${MON[m - 1]} – ${b} ${MON[n - 1]}`; }

const levelChips = (cur, name = 'level') => `<fieldset><legend>Level</legend><div class="chips" data-group="${name}">${LEVELS.map(l => `<button type="button" class="chip" aria-pressed="${l === cur}" data-v="${l}">${l}</button>`).join('')}</div></fieldset>`;
function bindLevel(root, cb) { $$('[data-group=level] .chip', root).forEach(b => b.onclick = () => { const on = b.getAttribute('aria-pressed') !== 'true'; $$('[data-group=level] .chip', root).forEach(x => x.setAttribute('aria-pressed', x === b && on)); cb(on ? b.dataset.v : ''); }); }

/* ---------- Pharm.D Wrapped ---------- */
const blank = () => ({ name: '', level: '', milestone: '', custom: '', nums: Object.fromEntries(NUMBERS.map(n => [n.id, ''])), top: [], quiz: [] });
function noteFor(id, n) {
  if (id === 'reports') { if (!n) return 'We’re telling your lab supervisor.'; const d = Math.round(365 / n); return d <= 1 ? 'More than one a day. Rest.' : `One every ${d} days, all year.`; }
  if (id === 'pdfs') return n >= 1000 ? 'Opened? Next question.' : n >= 500 ? 'Storage full. Brain, less so.' : n ? 'Read? Some of them.' : 'Hard copy only. Respect.';
  if (id === 'eights') return n >= 100 ? 'You opened the hall yourself.' : n ? 'Awake for most.' : 'Consistent, at least.';
  return n > 4 ? 'Your back must hurt.' : n ? 'You did your part. And theirs.' : 'You were carried. Say thank you.';
}
const pickForm = quiz => { const s = {}; quiz.forEach((a, i) => Object.entries(QUIZ[i].a[a][1]).forEach(([k, v]) => s[k] = (s[k] || 0) + v + i * .01)); return Object.keys(FORMS).reduce((b, k) => (s[k] || 0) > (s[b] || 0) ? k : b, Object.keys(FORMS)[0]); };

function wrapped() {
  const st = { ...blank(), ...store.get('me', {}), ...store.get('wrapped', {}) }; if (store.get('me')) Object.assign(st, store.get('me'));
  let step = 0; const TOTAL = 5; const save = () => { store.set('wrapped', st); store.set('me', { name: st.name, level: st.level }); };
  const frame = (title, body, next = 'Next') => {
    main.innerHTML = `<form class="wrap tool" id="f" novalidate><div class="steps"><a class="back" href="#/">Back to Rx27</a><div class="dots" role="img" aria-label="Step ${step + 1} of ${TOTAL}">${Array.from({ length: TOTAL }, (_, i) => `<i class="${i <= step ? 'on' : ''}"></i>`).join('')}</div>
      <h1 class="h2" tabindex="-1">${title}</h1>${body}<p class="err" id="err" role="alert"></p><div class="go">${step ? '<button type="button" class="line" id="bk">Back</button>' : '<span></span>'}${next ? cap(next, { type: 'submit' }) : ''}</div></div></form>`;
    scrollTo(0, 0); if (step) $('h1', main).focus({ preventScroll: true });
    if ($('#bk')) $('#bk').onclick = () => { step--; steps[step](); };
  };
  const submit = check => { $('#f').onsubmit = e => { e.preventDefault(); const bad = check(); if (bad) { $('#err').textContent = bad; return; } save(); step++; step < TOTAL ? steps[step]() : deck(); }; };
  const steps = [
    () => { frame('Who survived 2026?', `<label class="field"><b>Your name</b><input class="in" id="nm" maxlength="24" autocomplete="given-name" value="${esc(st.name)}" placeholder="As it should look on the poster"></label>${levelChips(st.level)}`);
      bindLevel(main, v => st.level = v); submit(() => (st.name = cleanName($('#nm').value)) ? '' : 'We need a name for the poster. A nickname is fine.'); },
    () => { frame('What was your biggest flex?', `<div class="stack">${MILESTONES.map(m => `<button type="button" class="opt" aria-pressed="${st.milestone === m.id}" data-m="${m.id}">${m.label}</button>`).join('')}</div><label class="field" id="cw" ${st.milestone === 'custom' ? '' : 'hidden'}><b>Your flex, in six words or fewer</b><input class="in" id="cu" maxlength="34" value="${esc(st.custom)}" placeholder="Made my mum proud"></label>`);
      $$('[data-m]').forEach(b => b.onclick = () => { st.milestone = b.dataset.m; $$('[data-m]').forEach(x => x.setAttribute('aria-pressed', x === b)); $('#cw').hidden = st.milestone !== 'custom'; $('#err').textContent = ''; if (st.milestone === 'custom') $('#cu').focus(); });
      submit(() => { if (!st.milestone) return 'Pick one. You earned at least one.'; if (st.milestone === 'custom' && !(st.custom = $('#cu').value.trim())) return 'Write your flex first.'; return ''; }); },
    () => { frame('Your 2026 in numbers', `<p>Tap your best guess. Nobody is auditing.</p><div class="stack">${NUMBERS.map(n => `<div class="num" role="group" aria-labelledby="l-${n.id}"><div class="num__top"><b id="l-${n.id}">${n.label}</b><input type="text" inputmode="numeric" maxlength="4" autocomplete="off" enterkeyhint="done" aria-label="${n.label}, exact number" placeholder="Type it" data-n="${n.id}" value="${st.nums[n.id] ?? ''}"></div><div class="num__p">${n.picks.map(v => `<button type="button" data-p="${v}" aria-pressed="false">${v === 1000 ? '1k' : v}</button>`).join('')}</div><p class="num__s" aria-live="polite"></p></div>`).join('')}</div>`);
      $$('.num').forEach((el, k) => { const n = NUMBERS[k], i = $('input', el);
        const paint = () => { const v = i.value; $$('button', el).forEach(b => b.setAttribute('aria-pressed', v !== '' && +b.dataset.p === +v)); $('.num__s', el).textContent = v === '' ? '' : +v > n.max ? `Be honest. ${n.max.toLocaleString('en')} at most.` : noteFor(n.id, +v); $('#err').textContent = ''; };
        $$('button', el).forEach(b => b.onclick = () => { i.value = b.dataset.p; paint(); }); i.oninput = () => { i.value = i.value.replace(/\D/g, ''); paint(); }; i.onfocus = () => i.select(); paint(); });
      submit(() => { for (const n of NUMBERS) { const i = $(`[data-n=${n.id}]`), v = Number(i.value), bad = i.value === '' ? `Pick a number for “${n.label}”.` : v > n.max ? `${n.label}: ${n.max.toLocaleString('en')} at most.` : ''; if (bad) { i.closest('.num').scrollIntoView({ block: 'center' }); toast(bad); return bad; } st.nums[n.id] = v; } return ''; }); },
    () => { frame('What tried to finish you?', `<p>Pick five, worst first.</p><div class="chips">${STRUGGLES.map(s => `<button type="button" class="chip" data-s="${s.id}" aria-pressed="false">${s.label}</button>`).join('')}</div>`);
      const paint = () => $$('[data-s]').forEach(b => { const i = st.top.indexOf(b.dataset.s), l = STRUGGLES.find(s => s.id === b.dataset.s).label; b.setAttribute('aria-pressed', i >= 0); b.innerHTML = i >= 0 ? `<em>${i + 1}</em>${l}` : l; });
      $$('[data-s]').forEach(b => b.onclick = () => { const i = st.top.indexOf(b.dataset.s); if (i >= 0) st.top.splice(i, 1); else if (st.top.length < 5) st.top.push(b.dataset.s); else toast('That’s five. Remove one to swap'); $('#err').textContent = ''; paint(); }); paint();
      submit(() => st.top.length === 5 ? '' : `Pick ${5 - st.top.length} more.`); },
    () => { st.quiz = []; let q = 0; const ask = () => { frame(QUIZ[q].q, `<div class="stack">${QUIZ[q].a.map((a, i) => `<button type="button" class="opt" data-a="${i}">${a[0]}</button>`).join('')}</div>`, '');
        $('#f').onsubmit = e => e.preventDefault(); $('#bk').onclick = () => { if (q) { q--; st.quiz.pop(); ask(); } else { step--; steps[step](); } };
        $$('[data-a]').forEach(b => b.onclick = () => { st.quiz.push(+b.dataset.a); if (++q < QUIZ.length) ask(); else { save(); step++; deck(); } }); }; ask(); },
  ];

  function deck() {
    const ms = MILESTONES.find(m => m.id === st.milestone), lines = ms.lines || wrapDose(st.custom, 10), form = pickForm(st.quiz);
    const items = NUMBERS.map(n => ({ n: st.nums[n.id], label: n.label, short: n.short, note: noteFor(n.id, st.nums[n.id]) })), top = st.top.map(id => STRUGGLES.find(s => s.id === id).card);
    const cards = [
      { kind: 'milestone', palette: 'phenol', data: { name: st.name, level: st.level, lines, sub: ms.sub, art: ms.art }, text: 'My biggest flex of 2026. What’s yours?' },
      { kind: 'numbers', palette: 'methylene', data: { name: st.name, items }, text: 'Pharmacy school, by the numbers.' },
      { kind: 'top5', palette: 'iodine', data: { name: st.name, items: top }, text: 'What tried to finish me in 2026. It failed.' },
      { kind: 'form', palette: 'chloro', data: { name: st.name, form }, text: `Turns out I’m ${/^[AEIOU]/.test(FORMS[form].lines[0]) ? 'an' : 'a'} ${FORMS[form].lines.join(' ').replace('- ', '').toLowerCase().replace(/^iv/, 'IV')}. Which dosage form are you?` },
      { kind: 'summary', palette: 'picric', data: { name: st.name, level: st.level, items, lines, form, top: top[0] }, text: 'My Pharm.D Wrapped 2026.' },
    ];
    let i = 0, stop = () => {}; const ui = { palette: cards[0].palette, size: 'story' };
    main.innerHTML = `<section class="wrap tool"><h1 class="sr" tabindex="-1">Your Pharm.D Wrapped</h1><div class="deck"><div class="phone"><div class="phone__bars" aria-hidden="true">${cards.map(() => '<i></i>').join('')}</div><canvas id="card" role="img"></canvas><button class="tap tap--l" type="button" aria-label="Previous card"></button><button class="tap tap--r" type="button" aria-label="Next card"></button></div>
      <div class="ctl"><p id="where" style="font-weight:700" aria-live="polite"></p><div id="cx">${controls(ui)}</div><div class="go"><a class="line" href="#/rx" style="display:inline-flex;align-items:center">Now get my 2027 Rx</a><button class="line" id="again" type="button">Start over</button></div></div></div></section>`;
    scrollTo(0, 0); $('h1', main).focus({ preventScroll: true });
    const c = $('#card'); $('#cx').style.cssText = 'display:grid;gap:20px';
    const show = (animate = true) => { stop(); const k = cards[i]; ui.palette = k.palette; stop = playCard(c, k.kind, k.data, { palette: k.palette, size: ui.size, scale: .7, still: !animate });
      $$('.phone__bars i').forEach((b, n) => b.classList.toggle('on', n <= i)); $('#where').textContent = `Card ${i + 1} of ${cards.length}. ${i < cards.length - 1 ? 'Tap the card for the next one.' : 'That’s your year. Post it.'}`; c.setAttribute('aria-label', `${st.name}: ${k.text}`);
      $$('[data-pal]').forEach(b => b.setAttribute('aria-checked', b.dataset.pal === k.palette)); $('#swn').textContent = PALETTES[k.palette].name;
      const p = PALETTES[k.palette]; document.body.style.setProperty('--bg', mix(p.bg)); document.body.style.setProperty('--fg', p.ink); document.body.style.setProperty('--hot', p.c[0]); };
    const move = d => { const n = i + d; if (n < 0 || n >= cards.length) return; i = n; show(); if (i === cards.length - 1) confetti(); };
    $('.tap--r').onclick = () => move(1); $('.tap--l').onclick = () => move(-1);
    const key = e => { if (e.target.matches('input,[role=radio]')) return; if (e.key === 'ArrowRight') move(1); if (e.key === 'ArrowLeft') move(-1); }; addEventListener('keydown', key);
    onLeave(() => { stop(); removeEventListener('keydown', key); ['--bg', '--fg', '--hot'].forEach(v => document.body.style.removeProperty(v)); });
    bindControls($('.ctl'), ui, () => { cards[i].palette = ui.palette; show(false); }, () => cards[i]);
    $('#again').onclick = () => { Object.assign(st, blank(), { name: st.name, level: st.level }); store.set('wrapped', {}); leave(); step = 0; steps[0](); };
    loadAssets().then(() => { if ($('#card')) { show(); confetti(); } });
  }
  st.quiz?.length === QUIZ.length && st.top.length === 5 && st.milestone && st.name ? (step = TOTAL, deck()) : steps[0]();
}
// page sits one shade deeper than the poster so the poster still has an edge
const mix = hex => '#' + [1, 3, 5].map(i => Math.round(parseInt(hex.slice(i, i + 2), 16) * .9).toString(16).padStart(2, '0')).join('');

/* ---------- 2027 Rx ---------- */
let rxAuto = false;
const hash = s => { let h = 2166136261; for (const c of s) { h ^= c.codePointAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
export function buildRx(name, picks, refill) {
  const out = picks.map(id => REMEDIES[id]), pool = [...BASE_RX]; let seed = hash(name.toLowerCase()) + refill * 7919;
  if (!picks.length) pool.push(...['pdfs', 'reports', 'manuals', 'tests', 'sleep'].map(k => REMEDIES[k]));
  while (out.length < 4) out.push(pool.splice(seed % pool.length, 1)[0]), seed = Math.imul(seed ^ (seed >>> 13), 1540483477) >>> 0;
  return out;
}
export function complaintText(ids) {
  if (!ids.length) return 'Presenting with a whole new year.';
  const l = ids.map(id => STRUGGLES.find(s => s.id === id).label).map(s => /^(Lagos|Pharm|8am)/.test(s) ? s : s[0].toLowerCase() + s.slice(1));
  return `Presenting with ${l.length > 1 ? l.slice(0, -1).join(', ') + ' and ' + l.at(-1) : l[0]}.`;
}
function rx() {
  const me = store.get('me', {}), st = { name: me.name || '', level: me.level || '', picks: [], ...store.get('rx', {}), ...me };
  const auto = rxAuto; rxAuto = false;
  const form = () => {
    main.innerHTML = `<form class="wrap tool" id="f" novalidate><div class="form2"><a class="back" href="#/">Back to Rx27</a>${fitted('h1', ['2027 Rx'], { max: 180, rel: .4 })}
      <label class="field"><b>Patient’s name</b><input class="in" id="nm" maxlength="24" autocomplete="given-name" value="${esc(st.name)}" placeholder="That’s you"></label>${levelChips(st.level)}
      <fieldset><legend>Presenting complaints (optional, up to three)</legend><div class="chips">${STRUGGLES.map(s => `<button type="button" class="chip" data-s="${s.id}" aria-pressed="${st.picks.includes(s.id)}">${s.label}</button>`).join('')}</div></fieldset>
      <p class="err" id="err" role="alert"></p>${cap('Fill my prescription', { type: 'submit', cls: 'cap--wide' })}</div></form>`;
    fit(main); scrollTo(0, 0); bindLevel(main, v => st.level = v);
    $$('[data-s]').forEach(b => b.onclick = () => { const i = st.picks.indexOf(b.dataset.s); if (i >= 0) st.picks.splice(i, 1); else if (st.picks.length < 3) st.picks.push(b.dataset.s); else return toast('Three complaints per visit'); b.setAttribute('aria-pressed', i < 0); });
    $('#f').onsubmit = e => { e.preventDefault(); st.name = cleanName($('#nm').value); if (!st.name) { $('#err').textContent = 'We can’t dispense without a name.'; $('#nm').focus(); return; } result(); };
  };
  const result = () => {
    store.set('rx', { picks: st.picks }); store.set('me', { name: st.name, level: st.level });
    let refill = 0, stop = () => {}; const ui = { palette: 'methylene', size: 'story' }, card = { kind: 'rx', text: 'My 2027 prescription. Collect yours.' };
    main.innerHTML = `<section class="wrap tool"><h1 class="sr" tabindex="-1">Your 2027 prescription</h1><div class="deck"><div class="phone"><canvas id="card" role="img"></canvas></div><div class="ctl"><div id="cx" style="display:grid;gap:20px">${controls(ui)}</div><div class="go"><button class="line" id="refill" type="button">${st.picks.length < 3 ? 'Refill with something else' : 'Refill the last one'}</button><button class="line" id="edit" type="button">Change complaints</button></div></div></div>
      <div class="tips"><h2 class="h2">Counselling points</h2><ol class="tips" id="tips" style="margin:0"></ol></div></section>`;
    scrollTo(0, 0); $('h1', main).focus({ preventScroll: true });
    const show = (anim = true) => { stop(); const items = buildRx(st.name, st.picks, refill); card.data = { name: st.name, level: st.level, complaint: complaintText(st.picks), items }; stop = playCard($('#card'), 'rx', card.data, { ...ui, scale: .7, still: !anim });
      const p = PALETTES[ui.palette]; document.body.style.setProperty('--bg', mix(p.bg)); document.body.style.setProperty('--fg', p.ink); document.body.style.setProperty('--hot', p.c[0]);
      $('#card').setAttribute('aria-label', `Prescription for ${st.name}: ${items.map(x => `${x.drug} ${x.dose}`).join(', ')}`);
      $('#tips').innerHTML = items.map(x => `<li><h3 class="h3">${esc(x.drug)} ${esc(x.dose)}</h3><p class="lead">${esc(x.tip)}</p></li>`).join(''); };
    onLeave(() => { stop(); ['--bg', '--fg', '--hot'].forEach(v => document.body.style.removeProperty(v)); });
    bindControls($('.ctl'), ui, () => show(false), () => card);
    $('#refill').onclick = () => { refill++; show(); }; $('#edit').onclick = () => { leave(); form(); };
    loadAssets().then(() => { if ($('#card')) { show(); confetti(); } });
  };
  auto && st.name ? result() : form();
}

/* ---------- router ---------- */
const VIEWS = { '': home, wrapped, rx, wall: () => wallView(main, onLeave), kit: () => kitView(main, onLeave) };
const TITLES = { '': 'Rx27: the pharmacy student’s New Year drop', wrapped: 'Pharm.D Wrapped 2026 · Rx27', rx: '2027 Rx · Rx27', wall: 'The goal wall · Rx27', kit: 'First-week survival kit · Rx27' };
const leave = () => { cleanup.forEach(f => f()); cleanup = []; };
let current = null;
function route() {
  const [v, sub] = location.hash.replace(/^#\/?/, '').split('/'), view = v in VIEWS ? v : '';
  if (current === 'kit' && view === 'kit' && sub) { document.getElementById(sub)?.scrollIntoView(); return; }
  leave(); document.body.dataset.view = view || 'home'; document.title = TITLES[view];
  document.querySelector('meta[name=theme-color]').content = getComputedStyle(document.body).getPropertyValue('--bg').trim();
  const first = current === null; current = view; VIEWS[view](); fit(main);
  if (view === 'kit' && sub) document.getElementById(sub)?.scrollIntoView(); else scrollTo(0, 0);
  if (!first && !main.contains(document.activeElement)) main.focus({ preventScroll: true });
}
addEventListener('hashchange', route);
let rw = innerWidth; addEventListener('resize', () => { if (innerWidth !== rw) { rw = innerWidth; fit(); } });
route(); loadAssets().then(() => fit());
if ('serviceWorker' in navigator && location.protocol === 'https:' || location.hostname === 'localhost') navigator.serviceWorker?.register('sw.js').catch(() => {});
