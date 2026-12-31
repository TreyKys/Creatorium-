import { drawCard, cardBlob } from './cards.js';
import { PALETTES, URL_SHORT } from './data.js';

export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
export const ARROW = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12h15M13 5l7 7-7 7"/></svg>';
export const DOWN = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v13M5 10l7 7 7-7M4 21h16"/></svg>';
export const UP = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 16V3M6 9l6-6 6 6M4 14v7h16v-7"/></svg>';
export const cap = (label, { id = '', icon = ARROW, href = '', cls = '', type = 'button', attr = '' } = {}) => href
  ? `<a class="cap ${cls}" href="${href}" ${attr}><span>${label}</span><i>${icon}</i></a>`
  : `<button class="cap ${cls}" type="${type}" ${id && `id="${id}"`} ${attr}><span>${label}</span><i>${icon}</i></button>`;

const mem = {};
export const store = {
  get(k, d) { try { return JSON.parse(localStorage.getItem('rx27:' + k)) ?? d; } catch { return mem[k] ?? d; } },
  set(k, v) { mem[k] = v; try { localStorage.setItem('rx27:' + k, JSON.stringify(v)); } catch { /* private mode: keep it for this visit */ } },
};

let tt;
export function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => t.classList.remove('on'), 3200); }

/** DOM twin of the cards' fitLine: each line takes the real font width that fills its column. */
const meas = document.createElement('canvas').getContext('2d');
export function fit(root = document) {
  for (const box of $$('.fit', root)) {
    const w = box.clientWidth, max = Math.min(+box.dataset.max || 190, w * (+box.dataset.rel || .34)); if (!w) continue;
    for (const s of box.children) {
      const txt = s.textContent.toUpperCase(); let f, m;
      for (f of [150, 125, 100, 80, 65, 50]) { meas.font = `900 ${max}px Dose${f}`; m = meas.measureText(txt).width; if (m <= w) break; }
      s.style.fontFamily = `Dose${f}`; s.style.fontSize = Math.floor(Math.min(max * (w / m) * .995, max * 1.25) * 10) / 10 + 'px';
    }
  }
}
export const fitted = (tag, lines, { max = 190, rel = .34, id = '' } = {}) =>
  `<${tag} class="fit" data-max="${max}" data-rel="${rel}" ${id && `id="${id}"`} aria-label="${esc(lines.join(' '))}">${lines.map(l => `<span aria-hidden="true">${esc(l)}</span>`).join('')}</${tag}>`;

export function confetti() {
  if (still()) return;
  const c = document.createElement('canvas'); c.className = 'confetti'; document.body.append(c);
  const d = Math.min(2, devicePixelRatio || 1), w = c.width = innerWidth * d, h = c.height = innerHeight * d, x = c.getContext('2d');
  const cols = ['#FF2F7D', '#FFD60A', '#2036FF', '#00A24F', '#FF6A13', '#12C4D6', '#FFF3E4', '#C6FF3D'];
  const ps = Array.from({ length: 90 }, (_, i) => ({ x: w * (i % 2 ? 1 : 0), y: h * .78, vx: (i % 2 ? -1 : 1) * (4 + Math.random() * 15) * d, vy: -(12 + Math.random() * 20) * d, r: Math.random() * 6, s: (.14 + Math.random() * .2) * (Math.random() < .5 ? -1 : 1), l: (18 + Math.random() * 20) * d, a: cols[i % 8], b: cols[(i * 3 + 1) % 8] }));
  let n = 0; (function f() {
    x.clearRect(0, 0, w, h);
    for (const p of ps) { p.x += p.vx; p.y += p.vy; p.vy += .55 * d; p.vx *= .985; p.r += p.s; const t = p.l * .42; x.save(); x.translate(p.x, p.y); x.rotate(p.r); x.beginPath(); x.roundRect(-p.l / 2, -t / 2, p.l, t, t / 2); x.clip(); x.fillStyle = p.a; x.fillRect(-p.l, -t, p.l, t * 2); x.fillStyle = p.b; x.fillRect(0, -t, p.l, t * 2); x.restore(); }
    if (++n < 150) requestAnimationFrame(f); else c.remove();
  })();
}

/* ---------- saving and sharing ---------- */
function overlay(url, name) {
  const o = document.createElement('div'); o.className = 'over'; o.setAttribute('role', 'dialog'); o.setAttribute('aria-modal', 'true'); o.setAttribute('aria-label', 'Your card');
  o.innerHTML = `<div><span>Press and hold the picture to save it.</span><button class="line" type="button">Close</button></div><img alt="${esc(name)}" src="${url}">`;
  const prev = document.activeElement, close = () => { o.remove(); URL.revokeObjectURL(url); removeEventListener('keydown', k); prev?.focus?.(); }, k = e => { if (e.key === 'Escape') close(); };
  o.querySelector('button').onclick = close; addEventListener('keydown', k); document.body.append(o); o.querySelector('button').focus();
}
// WhatsApp, Instagram and friends open links in a browser that blocks downloads.
const inApp = () => /Instagram|FBAN|FBAV|FB_IAB|WhatsApp|Snapchat|TikTok|musical_ly|Twitter|; wv\)/i.test(navigator.userAgent);
const fileName = kind => `rx27-${kind}.png`;

export async function saveCard(kind, data, opts) {
  const blob = await cardBlob(kind, data, opts), url = URL.createObjectURL(blob);
  if (inApp()) return overlay(url, fileName(kind));
  const a = Object.assign(document.createElement('a'), { href: url, download: fileName(kind) }); document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 30000); toast('Saved. Now go and post it');
}
export async function shareCard(kind, data, opts, text) {
  const blob = await cardBlob(kind, data, opts), file = new File([blob], fileName(kind), { type: 'image/png' });
  const msg = `${text} https://www.${URL_SHORT}/`;
  if (navigator.canShare?.({ files: [file] })) {
    try { await navigator.share({ files: [file], text: msg }); return; } catch (e) { if (e.name === 'AbortError') return; }
  }
  if (inApp()) return overlay(URL.createObjectURL(blob), fileName(kind));
  await saveCard(kind, data, opts);
  toast('Picture saved. Add it to your status from your gallery');
}

/** Shared controls under any card: share, save, reagent (palette), size. */
export function controls({ palette, size }) {
  return `<div class="ctl__row">${cap('Share', { id: 'share', icon: UP })}${cap('Save', { id: 'save', icon: DOWN })}</div>
  <div><b id="swl">Pick your reagent: <span id="swn">${PALETTES[palette].name}</span></b><div class="sw" role="radiogroup" aria-labelledby="swl" style="margin-top:12px">${Object.entries(PALETTES).map(([k, p]) => `<button type="button" role="radio" aria-checked="${k === palette}" aria-label="${p.name}" data-pal="${k}" style="--s1:${p.bg};--s2:${p.c[0]}"></button>`).join('')}</div></div>
  <div class="chips" role="radiogroup" aria-label="Picture size"><button type="button" class="chip" role="radio" aria-checked="${size === 'story'}" data-size="story">Status / story</button><button type="button" class="chip" role="radio" aria-checked="${size === 'post'}" data-size="post">Feed post</button></div>`;
}
export function bindControls(root, st, redraw, current) {
  $$('[data-pal]', root).forEach(b => b.onclick = () => { st.palette = b.dataset.pal; $$('[data-pal]', root).forEach(x => x.setAttribute('aria-checked', x === b)); $('#swn', root).textContent = PALETTES[st.palette].name; redraw(); });
  $$('[data-size]', root).forEach(b => b.onclick = () => { st.size = b.dataset.size; $$('[data-size]', root).forEach(x => x.setAttribute('aria-checked', x === b)); redraw(true); });
  const act = fn => async e => { const b = e.currentTarget; b.disabled = true; try { const c = current(); await fn(c.kind, c.data, { palette: st.palette, size: st.size }, c.text); } catch (err) { console.error(err); toast('That didn’t work. Take a screenshot instead'); } finally { b.disabled = false; } };
  $('#share', root).onclick = act(shareCard); $('#save', root).onclick = act(saveCard);
}
export { drawCard };
