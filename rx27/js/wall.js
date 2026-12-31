import { loadAssets, playCard } from './cards.js';
import { PALETTES, POLL, GOAL_KINDS, LEVELS } from './data.js';
import { $, $$, esc, cap, store, toast, fitted, fit, confetti, controls, bindControls } from './ui.js';

export const API = '/api/rx27/wall';
const cid = () => { let c = store.get('cid'); if (!c) { c = crypto.randomUUID?.() || Array.from(crypto.getRandomValues(new Uint8Array(16)), b => b.toString(16).padStart(2, '0')).join(''); store.set('cid', c); } return c; };
async function call(body) {
  let r; try { r = await fetch(API, body ? { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ ...body, cid: cid() }) } : { headers: { accept: 'application/json' } }); }
  catch { throw new Error('You’re offline. Try again when you have data.'); }
  const j = await r.json().catch(() => null);
  if (!r.ok || !j) throw new Error(j?.error || 'The wall isn’t answering right now. Try again in a minute.');
  return j;
}
const SKIN = [['#D7FF3E', '#04251A'], ['#FF8FC7', '#04251A'], ['#FFF8DF', '#04251A'], ['#FFB000', '#04251A'], ['#04251A', '#D7FF3E']];
const skin = g => SKIN[[...g.id].reduce((a, c) => a + c.charCodeAt(0), 0) % 5];
const by = g => [g.name || 'Anonymous', g.level].filter(Boolean).join(', ');
function ago(t) { const m = Math.max(0, Math.round((Date.now() - t) / 6e4)); return m < 1 ? 'just now' : m < 60 ? `${m} min ago` : m < 1440 ? `${Math.round(m / 60)} h ago` : `${Math.round(m / 1440)} d ago`; }

export async function wallPreview(ul) {
  const li = (t, [c, k]) => `<li style="--c:${c};--t:${k}">${esc(t)}</li>`;
  const prompts = () => ul.innerHTML = [['One academic goal.', 0], ['One for your health.', 1], ['Or one that is just yours.', 3]].map(([t, i]) => li(t, SKIN[i])).join('');
  prompts();
  try { const { goals } = await call(); if (ul.isConnected && goals.length >= 3) ul.innerHTML = goals.slice(0, 4).map((g, i) => li(g.text, SKIN[i % 4])).join(''); } catch { /* prompts stay */ }
}

export function wallView(main, onLeave) {
  const me = store.get('me', {}); let data = null, kind = 'academic', filter = 'all', level = me.level || '', shown = 24;
  const amens = new Set(store.get('amens', [])), flags = new Set(store.get('flags', []));
  main.innerHTML = `<section class="wrap tool"><a class="back" href="#/">Back to Rx27</a>${fitted('h1', ['Say it', 'out loud'], { max: 170, rel: .27 })}
    <div class="two" style="margin-top:40px">
      <form id="gf" class="stack" style="gap:22px" novalidate><h2 class="h2">One goal for 2027</h2>
        <div class="chips" role="radiogroup" aria-label="What kind of goal">${Object.entries(GOAL_KINDS).map(([k, l]) => `<button type="button" class="chip" role="radio" aria-checked="${k === kind}" data-k="${k}">${l}</button>`).join('')}</div>
        <label class="field"><b>In 2027, I will…</b><textarea class="in" id="gt" maxlength="120" rows="3" placeholder="finish every lab report the same day"></textarea></label>
        <label class="field"><b>Name or nickname (optional)</b><input class="in" id="gn" maxlength="24" value="${esc(me.name || '')}" autocomplete="nickname" placeholder="Leave empty to stay anonymous"></label>
        <p class="fine">This is public. Anyone can read it, so leave out phone numbers and private health details.</p>
        <p class="err" id="ge" role="alert"></p>${cap('Put it on the wall', { type: 'submit', id: 'gb', cls: 'cap--wide' })}</form>
      <section aria-labelledby="pq"><h2 class="h2" id="pq" style="margin-bottom:22px">${POLL.q}</h2><div class="poll" id="poll"></div><p id="pn" style="margin-top:14px;font-weight:700" aria-live="polite"></p></section>
    </div>
    <div id="mine"></div>
    <section class="gap" aria-labelledby="wh"><h2 class="h2" id="wh">On the wall</h2><div class="chips" role="radiogroup" aria-label="Show goals">${[['all', 'Everything'], ...Object.entries(GOAL_KINDS)].map(([k, l]) => `<button type="button" class="chip" role="radio" aria-checked="${k === 'all'}" data-f="${k}">${l}</button>`).join('')}</div><div id="feed" aria-live="polite"></div></section></section>`;

  const feed = $('#feed');
  const paintPoll = () => {
    const v = store.get('vote'), p = data?.poll || {}, tot = Object.values(p).reduce((a, b) => a + b, 0);
    $('#poll').classList.toggle('done', !!v && !!data);
    $('#poll').innerHTML = POLL.options.map(([id, l], i) => { const pc = v && tot ? Math.round((p[id] || 0) / tot * 100) : 0; return `<button type="button" data-v="${id}" aria-pressed="${v === id}" ${data ? '' : 'disabled'} style="--w:0%;--c:${['#B3005A', '#0B4FBF', '#A24A00', '#04251A'][i]}" data-w="${pc}"><i></i><span>${l}</span>${v && data ? `<span>${pc}%</span>` : ''}</button>`; }).join('');
    requestAnimationFrame(() => $$('#poll [data-w]').forEach(b => b.style.setProperty('--w', b.dataset.w + '%')));
    $('#pn').textContent = !data ? '' : v ? `${tot.toLocaleString('en')} ${tot === 1 ? 'vote' : 'votes'}. Tap another to change yours.` : 'Vote to see what everyone else said.';
    $$('#poll [data-v]').forEach(b => b.onclick = async () => { if (b.dataset.v === store.get('vote')) return; $$('#poll button').forEach(x => x.disabled = true); try { const r = await call({ action: 'vote', option: b.dataset.v }); data.poll = r.poll; store.set('vote', b.dataset.v); } catch (e) { toast(e.message); } paintPoll(); });
  };
  const paint = () => {
    const list = data.goals.filter(g => (filter === 'all' || g.kind === filter) && !flags.has(g.id));
    if (!list.length) { feed.innerHTML = `<div class="state"><p>${filter === 'all' ? 'The wall is empty. Yours will be the first thing everyone reads.' : `No ${GOAL_KINDS[filter].toLowerCase()} goals yet. Add the first.`}</p></div>`; return; }
    feed.innerHTML = `<ul class="wall">${list.slice(0, shown).map(g => { const [c, t] = skin(g); return `<li class="goal" style="--c:${c};--t:${t}"><p>${esc(g.text)}</p><span class="goal__by">${esc(by(g))}, ${ago(g.at)}</span><div class="goal__act"><button type="button" class="amen" data-am="${esc(g.id)}" aria-pressed="${amens.has(g.id)}">Amen${g.amens ? ' ' + g.amens : ''}</button><button type="button" class="flag" data-fl="${esc(g.id)}">Report</button></div></li>`; }).join('')}</ul>${list.length > shown ? '<button type="button" class="line" id="more">Show more</button>' : ''}`;
    if ($('#more')) $('#more').onclick = () => { shown += 24; paint(); };
    $$('[data-am]', feed).forEach(b => b.onclick = async () => { const id = b.dataset.am; if (amens.has(id)) return; amens.add(id); store.set('amens', [...amens].slice(-400)); const g = data.goals.find(g => g.id === id); g.amens++; b.setAttribute('aria-pressed', 'true'); b.textContent = `Amen ${g.amens}`; try { const r = await call({ action: 'amen', id }); g.amens = r.amens; b.textContent = `Amen ${g.amens}`; } catch (e) { amens.delete(id); store.set('amens', [...amens]); g.amens--; b.setAttribute('aria-pressed', 'false'); b.textContent = g.amens ? `Amen ${g.amens}` : 'Amen'; toast(e.message); } });
    $$('[data-fl]', feed).forEach(b => b.onclick = async () => { if (!confirm('Report this goal? It will be hidden for you, and removed for everyone if others report it too.')) return; try { await call({ action: 'flag', id: b.dataset.fl }); flags.add(b.dataset.fl); store.set('flags', [...flags]); paint(); toast('Reported. Thank you'); } catch (e) { toast(e.message); } });
  };
  const load = async quiet => {
    if (!quiet) feed.innerHTML = '<div class="state"><p>Reading the wall…</p></div>';
    try { const d = await call(); if (!feed.isConnected) return; const same = data && JSON.stringify(d) === JSON.stringify(data); data = d; if (!same) { paint(); paintPoll(); } }
    catch (e) { if (quiet || !feed.isConnected) return; feed.innerHTML = `<div class="state"><p>${esc(e.message)}</p><button type="button" class="line" id="rt">Try again</button></div>`; $('#rt').onclick = () => load(); paintPoll(); }
  };
  $$('[data-k]').forEach(b => b.onclick = () => { kind = b.dataset.k; $$('[data-k]').forEach(x => x.setAttribute('aria-checked', x === b)); });
  $$('[data-f]').forEach(b => b.onclick = () => { filter = b.dataset.f; shown = 24; $$('[data-f]').forEach(x => x.setAttribute('aria-checked', x === b)); if (data) paint(); });

  let stopCard = () => {};
  const card = (g) => {
    const ui = { palette: 'copper', size: 'story' }, k = { kind: 'goal', data: { name: g.name, kind: GOAL_KINDS[g.kind], goal: g.text }, text: 'I said it out loud. Your turn.' };
    $('#mine').innerHTML = `<section class="gap"><h2 class="h2" tabindex="-1">It’s on the wall. Now make them hold you to it.</h2><div class="deck"><div class="phone"><canvas id="card" role="img" aria-label="Goal card: ${esc(g.text)}"></canvas></div><div class="ctl">${controls(ui)}</div></div></section>`;
    const show = (still = true) => { stopCard(); stopCard = playCard($('#card'), 'goal', k.data, { ...ui, scale: .7, still }); };
    bindControls($('#mine .ctl'), ui, () => show(), () => k); loadAssets().then(() => { show(false); confetti(); const h = $('#mine h2'); h.scrollIntoView({ block: 'start' }); h.focus({ preventScroll: true }); });
  };
  $('#gf').onsubmit = async e => {
    e.preventDefault(); const text = $('#gt').value.replace(/\s+/g, ' ').trim(), name = $('#gn').value.replace(/\s+/g, ' ').trim(), err = $('#ge'); err.textContent = '';
    if (text.length < 4) { err.textContent = 'Write your goal first. Even four words count.'; $('#gt').focus(); return; }
    const b = $('#gb'); b.disabled = true;
    try { const { goal } = await call({ action: 'goal', text, name, kind, level }); $('#gt').value = ''; if (data) { data.goals.unshift(goal); paint(); } else load(true); card(goal); }
    catch (x) { err.textContent = x.message; } finally { b.disabled = false; }
  };
  paintPoll(); load(); const iv = setInterval(() => document.visibilityState === 'visible' && load(true), 20000);
  onLeave(() => { clearInterval(iv); stopCard(); });
}
