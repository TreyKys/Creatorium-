// Rx27 card engine. Plain canvas: works offline, exports the exact pixels you see.
import { PALETTES, FORMS, SIGS, URL_SHORT } from './data.js';

export const W = 1080;
export const SIZES = { story: 1920, post: 1350 };
const WIDTHS = [150, 125, 100, 80, 65, 50];
const M = 72; // side margin

let CAP = 0.7, seal = null, markPath = null;
let ready;
export function loadAssets() {
  return ready ??= (async () => {
    const sample = 'AỌỊṢÉ₦×0';
    await Promise.all([...WIDTHS.map(w => document.fonts.load(`900 100px Dose${w}`, sample)),
      document.fonts.load('500 40px Familjen', sample), document.fonts.load('700 40px Familjen', sample)]);
    const c = document.createElement('canvas').getContext('2d');
    c.font = '900 1000px Dose100';
    CAP = c.measureText('H').actualBoundingBoxAscent / 1000;
    const base = new URL('../img/', import.meta.url);
    const img = new Image(); img.src = new URL('pans.webp', base); await img.decode(); seal = img;
    const svg = await (await fetch(new URL('ndevl.svg', base))).text();
    markPath = new Path2D(svg.match(/ d="([^"]+)"/)[1]);
  })();
}

/* ---------- small helpers ---------- */
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ease = t => 1 - Math.pow(1 - clamp(t), 4);
const stage = (t, from, len) => ease((t - from) / len);
// Familjen has no precomposed ṣ, so let the combining dot do the work.
const body = s => s.replace(/[ṢṣǸǹ]/g, m => m.normalize('NFD'));
const upper = s => s.toLocaleUpperCase('en').normalize('NFC');
// strips and corners are narrow: long full names shorten to the first name there
const short = s => { s = s.trim(); const f = s.split(/\s+/)[0]; return s.length > 14 ? f : s; };
const hasMarks = s => /[\u0300-\u036f]/.test(s.normalize('NFD'));

const lengths = new Map();
function pathLen(d) {
  if (!lengths.has(d)) {
    const p = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    p.setAttribute('d', d); lengths.set(d, p.getTotalLength());
  }
  return lengths.get(d);
}

/** Nested "tubing": one path stroked again and again, thinner each time. */
function tube(ctx, d, colors, width, t = 1, { gap = null, scale = 1, cap = 'butt' } = {}) {
  if (t <= 0) return;
  const p = new Path2D(d), n = colors.length, L = pathLen(d);
  ctx.save(); ctx.lineJoin = 'round'; ctx.lineCap = cap;
  if (t < 1) ctx.setLineDash([L * t, L * 2]);
  if (gap) { ctx.strokeStyle = gap; ctx.lineWidth = (width * 1.16) / scale; ctx.stroke(p); }
  colors.forEach((c, i) => { ctx.strokeStyle = c; ctx.lineWidth = (width * (1 - i / n)) / scale; ctx.stroke(p); });
  ctx.restore();
}

export function pill(ctx, x, y, w, h, a, b, split = 0.5, shine = 'rgba(255,255,255,.55)') {
  const r = Math.min(h, w) / 2;
  ctx.save(); ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.clip();
  ctx.fillStyle = a; ctx.fillRect(x, y, w * split, h);
  ctx.fillStyle = b; ctx.fillRect(x + w * split, y, w * (1 - split) + 1, h);
  if (shine) { ctx.fillStyle = shine; ctx.beginPath(); ctx.roundRect(x + r * .8, y + h * .17, Math.max(0, w - r * 1.6), h * .1, h * .05); ctx.fill(); }
  ctx.restore();
}

/** Set one line so it spans the column: pick the real font width that fits, then fill any slack with a capsule. */
export function fitLine(ctx, text, x, y, w, capH, color, { fill = null, t = 1, align = 'left', measureOnly = false } = {}) {
  let size = capH / CAP, m = 0, lsb = 0;
  for (const f of WIDTHS) {
    ctx.font = `900 ${size}px Dose${f}`; const k = ctx.measureText(text); lsb = -k.actualBoundingBoxLeft; m = k.actualBoundingBoxRight - lsb;
    if (m <= w) break;
  }
  if (m > w) { lsb *= w / m; size *= w / m; ctx.font = `900 ${size}px Dose50`; m = w; }
  const h = size * CAP, slack = w - m;
  let sx = 1;
  if (slack < capH * .62 || !fill) sx = Math.min(w / m, fill ? 1.3 : 1.12);
  if (measureOnly) return h;
  ctx.save();
  if (t < 1) { ctx.beginPath(); ctx.rect(x - 40, y - h * .35, w + 80, h * 1.6); ctx.clip(); }
  const off = (1 - t) * h * 1.7;
  ctx.fillStyle = color; ctx.textBaseline = 'alphabetic';
  const drawn = m * sx, tx = align === 'center' ? x + (w - drawn) / 2 : x;
  ctx.save(); ctx.translate(tx, y + h + off); ctx.scale(sx, 1); ctx.fillText(text, -lsb, 0); ctx.restore();
  if (fill && w - drawn >= capH * .5) {
    const px = x + drawn + h * .18, pw = (x + w - px) * t;
    if (pw > h * .4) pill(ctx, px, y + h * .04, pw, h * .92, fill[0], fill[1], .5);
  }
  ctx.restore();
  return h;
}

/** Stack lines into a box, sharing height, tightest gaps the accents allow. */
export function fitBlock(ctx, lines, x, y, w, h, color, { fill, t = 1, gap = .13, maxCap = 330 } = {}) {
  const g = lines.some(hasMarks) ? .42 : gap;
  let cap = Math.min(maxCap, h / (lines.length + (lines.length - 1) * g));
  const hs = lines.map(l => fitLine(ctx, l, x, 0, w, cap, color, { measureOnly: true }));
  const total = hs.reduce((a, b) => a + b, 0) + cap * g * (lines.length - 1);
  let cy = y;
  lines.forEach((l, i) => {
    fitLine(ctx, l, x, cy, w, cap, color, { fill: fill?.[i % fill.length], t: stage(t, i * .09, .55) });
    cy += hs[i] + cap * g;
  });
  return total;
}

export function wrapDose(text, max = 10) {
  const out = []; let cur = '';
  for (const w of upper(text).trim().split(/\s+/)) {
    if (cur && (cur + ' ' + w).length > max) { out.push(cur); cur = w; } else cur = cur ? cur + ' ' + w : w;
  }
  if (cur) out.push(cur);
  return out;
}

function wrapText(ctx, text, w) {
  const out = []; let cur = '';
  for (const word of body(text).split(/\s+/)) {
    const next = cur ? cur + ' ' + word : word;
    if (ctx.measureText(next).width > w && cur) { out.push(cur); cur = word; } else cur = next;
  }
  if (cur) out.push(cur);
  return out;
}
function para(ctx, text, x, y, w, size, color, { weight = 700, lh = 1.18, align = 'left', alpha = 1 } = {}) {
  ctx.save(); ctx.font = `${weight} ${size}px Familjen, sans-serif`; ctx.fillStyle = color; ctx.globalAlpha = alpha;
  ctx.textAlign = align; ctx.textBaseline = 'alphabetic';
  const ls = wrapText(ctx, text, w), ax = align === 'center' ? x + w / 2 : align === 'right' ? x + w : x;
  ls.forEach((l, i) => ctx.fillText(l, ax, y + size * .78 + i * size * lh));
  ctx.restore();
  return ls.length * size * lh;
}
function oneLine(ctx, text, x, y, w, size, color, align = 'left', weight = 700) {
  ctx.save(); let s = size; const txt = body(text);
  do { ctx.font = `${weight} ${s}px Familjen, sans-serif`; s -= 1; } while (ctx.measureText(txt).width > w && s > 14);
  ctx.fillStyle = color; ctx.textAlign = align; ctx.fillText(txt, align === 'right' ? x + w : align === 'center' ? x + w / 2 : x, y); ctx.restore();
}

export function drawMark(ctx, x, y, w, color) {
  ctx.save(); ctx.translate(x, y); ctx.scale(w / 3480, w / 3480); ctx.fillStyle = color; ctx.fill(markPath, 'evenodd'); ctx.restore();
}
const markH = w => w * 1112 / 3480;

/** Both names on every card: IPSF-PANS LASU presents, NeuroDev Labs powers. */
function lockup(ctx, H, ink, { y = null } = {}) {
  const s = 104, by = y ?? H - (H > 1500 ? 196 : 158), cy = by + s / 2;
  ctx.drawImage(seal, M, by, s, s * 386 / 388);
  ctx.fillStyle = ink; ctx.textBaseline = 'alphabetic'; ctx.textAlign = 'left';
  ctx.font = '700 23px Familjen'; ctx.globalAlpha = .82; ctx.fillText('Presented by', M + s + 20, cy - 12); ctx.globalAlpha = 1;
  ctx.font = '900 35px Dose80'; ctx.fillText('IPSF-PANS LASU', M + s + 20, cy + 26);
  const mw = 190; drawMark(ctx, W - M - mw, cy - 18, mw, ink);
  ctx.textAlign = 'right'; ctx.font = '700 23px Familjen'; ctx.globalAlpha = .82; ctx.fillText('Powered by NeuroDev Labs', W - M, cy - 32); ctx.globalAlpha = 1;
  ctx.textAlign = 'left';
}
function topbar(ctx, left, right, ink, y) {
  ctx.fillStyle = ink; ctx.textBaseline = 'alphabetic';
  ctx.font = '900 38px Dose100'; ctx.textAlign = 'left'; ctx.fillText(left, M, y);
  ctx.font = '700 32px Familjen'; ctx.textAlign = 'right'; ctx.fillText(body(right), W - M, y); ctx.textAlign = 'left';
}
const topY = H => H > 1500 ? 168 : 108;
const botY = H => H - (H > 1500 ? 236 : 190);

/* ---------- digits as tubing, woven the way the ndevl. letters are ---------- */
export const DIGITS = {
  2: 'M12 44 C12 -4 88 -4 88 44 C88 84 12 88 12 134 L94 134',
  0: 'M50 8 C100 8 100 134 50 134 C0 134 0 8 50 8 Z',
  7: 'M8 10 L90 10 C70 48 44 84 40 140',
  6: 'M78 10 C30 20 8 62 10 96 C12 146 90 146 90 96 C90 52 26 52 12 90',
};
export function year(ctx, str, x, y, w, colors, bg, t = 1, wt = 30) {
  const step = 92, tot = step * (str.length - 1) + 100, s = w / tot;
  [...str].forEach((d, i) => {
    ctx.save(); ctx.translate(x + i * step * s, y); ctx.scale(s, s);
    const cs = colors.map((_, k) => colors[(k + i) % colors.length]);
    tube(ctx, DIGITS[d], [cs[0], cs[1], cs[2], cs[3]], wt, stage(t, i * .12, .7), { gap: bg });
    ctx.restore();
  });
  return s * 142;
}

/* ---------- big line art. Each fills the box (0,0)-(w,h) and may bleed off the sides ---------- */
const ART = {
  arch(ctx, w, h, p, t) {
    const cs = [p.c[0], p.c[1], p.c[2], p.c[3]];
    const r = Math.min(w * .5, h * .92);
    const bands = [...cs, ...cs.slice(0, 3)];
    const d = (cx, R) => `M${cx - R} ${h + 60} L${cx - R} ${h - R * .12} A${R} ${R} 0 0 1 ${cx + R} ${h - R * .12} L${cx + R} ${h + 60}`;
    bands.forEach((c, i) => { const R = r * (1 - i / (bands.length + .6)); tube(ctx, d(w * .5, R - r * .06), [c], r * .108, stage(t, .12 + i * .05, .6)); });
  },
  flask(ctx, w, h, p, t) {
    const s = h / 100, cx = w / 2;
    ctx.save(); ctx.translate(cx - 60 * s, 0); ctx.scale(s, s);
    const d = 'M44 -6 L44 30 L6 88 C0 98 6 106 18 106 L102 106 C114 106 120 98 114 88 L76 30 L76 -6';
    const liquid = new Path2D('M27 56 C42 48 56 66 74 56 C84 51 90 54 94 57 L114 88 C120 98 114 106 102 106 L18 106 C6 106 0 98 6 88 Z');
    ctx.save(); ctx.globalAlpha = 1; ctx.beginPath(); ctx.rect(-10, 110 - 64 * stage(t, .3, .6), 140, 70); ctx.clip(); ctx.fillStyle = p.c[0]; ctx.fill(liquid);
    [[34, 84, 7, p.c[1]], [58, 74, 4.5, p.c[2]], [74, 90, 9, p.c[2]], [52, 95, 4, p.c[1]], [90, 78, 4, p.c[1]]].forEach(([x, y, r, c]) => { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); });
    ctx.restore();
    tube(ctx, d, [p.ink, p.soft, p.c[2], p.soft], 11, stage(t, .08, .7));
    ctx.restore();
    // spill lines leaving both sides
    [[0, p.c[1]], [1, p.c[3]], [2, p.c[0]]].forEach(([i, c]) => {
      const y = h * (.97 - i * .105);
      tube(ctx, `M-20 ${y} L${w * .13 - i * 14} ${y}`, [c], h * .07, stage(t, .4 + i * .07, .4), { cap: 'round' });
      tube(ctx, `M${w + 20} ${y} L${w * .87 + i * 14} ${y}`, [c], h * .07, stage(t, .4 + i * .07, .4), { cap: 'round' });
    });
  },
  capsule(ctx, w, h, p, t) {
    const e = stage(t, .1, .7);
    ctx.save(); ctx.translate(w / 2, h * .54); ctx.rotate((h < 380 ? -.16 : -.36) - (1 - e) * .7); ctx.scale(.7 + .3 * e, .7 + .3 * e);
    const L = w * (h < 380 ? .8 : 1.02), T = Math.min(h * .68, 420);
    const rings = [[p.c[0], p.c[2]], [p.c[1], p.soft], [p.c[2], p.c[0]], [p.soft, p.c[1]], [p.c[3], p.c[2]]];
    rings.forEach(([a, b], i) => { const k = i * T * .1; pill(ctx, -L / 2 + k, -T / 2 + k, L - 2 * k, T - 2 * k, a, b, .5, null); });
    ctx.restore();
  },
  pages(ctx, w, h, p, t) {
    const cs = [p.c[2], p.c[0], p.c[1], p.c[3], p.soft];
    cs.forEach((c, i) => {
      const e = stage(t, .08 + i * .07, .55), pw = w * .56, ph = h * .98;
      ctx.save(); ctx.translate(w * (.26 + i * .125), h * (1.12 - i * .035) + (1 - e) * h); ctx.rotate((-14 + i * 8) * Math.PI / 180 * e);
      ctx.fillStyle = c; ctx.beginPath(); ctx.roundRect(-pw / 2, -ph, pw, ph * 1.4, 26); ctx.fill();
      ctx.strokeStyle = i === 4 ? p.ink : p.bg; ctx.lineWidth = 6; ctx.beginPath(); ctx.roundRect(-pw / 2, -ph, pw, ph * 1.4, 26); ctx.stroke();
      if (i === 4) {
        const col = [p.ink, p.c[0], p.c[1], p.c[2], p.ink, p.c[1]];
        for (let k = 0; k < 6; k++) { ctx.fillStyle = col[k]; ctx.beginPath(); ctx.roundRect(-pw * .36, -ph + 58 + k * 54, pw * [.42, .72, .66, .72, .3, .6][k] * stage(t, .45 + k * .04, .4), 24, 12); ctx.fill(); }
      }
      ctx.restore();
    });
  },
  hex(ctx, w, h, p, t) {
    const hexd = (cx, cy, r) => 'M' + [0, 1, 2, 3, 4, 5].map(k => { const a = Math.PI / 6 + k * Math.PI / 3; return `${cx + r * Math.cos(a)} ${cy + r * Math.sin(a)}`; }).join(' L') + ' Z';
    const R = h * .36, dx = R * Math.sqrt(3), cy = h * .4;
    const centers = [[w / 2 - dx, cy, 1], [w / 2 + dx, cy, 2], [w / 2 - dx / 2, cy + R * 1.5, 3], [w / 2 + dx / 2, cy + R * 1.5, 1], [w / 2 - dx * 1.5, cy + R * 1.5, 0], [w / 2 + dx * 1.5, cy + R * 1.5, 0], [w / 2, cy, 0]];
    centers.forEach(([x, y, k], i) => {
      const e = stage(t, .06 + i * .06, .5);
      [0, 1, 2, 3].forEach(j => { ctx.fillStyle = [p.c[k], p.c[(k + 1) % 4], p.c[(k + 2) % 4], p.soft][j]; ctx.fill(new Path2D(hexd(x, y, R * .97 * e * (1 - j * .245)))); });
    });
  },
  /* dosage forms */
  xr(ctx, w, h, p, t) {
    const e = stage(t, .1, .6), L = Math.min(w * .84, h * 1.6), T = L * .4;
    ctx.save(); ctx.translate(w / 2, h / 2); ctx.rotate(-.2 * e);
    ctx.fillStyle = p.c[0]; ctx.beginPath(); ctx.roundRect(-L / 2, -T / 2, L, T, T / 2); ctx.fill();
    ctx.save(); ctx.beginPath(); ctx.roundRect(-L / 2 + T * .09, -T * .41, L - T * .18, T * .82, T * .41); ctx.clip();
    ctx.fillStyle = p.soft; ctx.fillRect(0, -T, L, T * 2); ctx.fillStyle = p.c[2]; ctx.fillRect(-L, -T, L, T * 2);
    const r = T * .072; let n = 0;
    for (let row = 0; row < 6; row++) for (let col = 0; col < 7; col++) {
      const x = T * .1 + col * r * 2.35 + (row % 2) * r * 1.17, y = -T * .33 + row * r * 1.85;
      const k = stage(t, .3 + n++ * .008, .3); ctx.fillStyle = [p.c[0], p.c[1], p.ink, p.c[1], p.c[2]][(row * 3 + col) % 5];
      ctx.beginPath(); ctx.arc(x, y + (1 - k) * -T, r, 0, 7); ctx.fill();
    }
    ctx.fillStyle = 'rgba(255,255,255,.4)'; ctx.beginPath(); ctx.roundRect(-L * .4, -T * .3, L * .3, T * .08, 20); ctx.fill();
    ctx.restore(); ctx.restore();
  },
  bottle(ctx, w, h, p, t) {
    const s = h / 200, wob = Math.sin(clamp(t) * 18) * (1 - clamp(t)) * .14;
    ctx.save(); ctx.translate(w / 2, h); ctx.rotate(.1 + wob); ctx.scale(s, s); ctx.translate(-60, -196);
    ctx.fillStyle = p.c[2]; ctx.beginPath(); ctx.roundRect(28, 0, 64, 34, 8); ctx.fill();
    ctx.fillStyle = p.ink; for (let i = 0; i < 6; i++) ctx.fillRect(36 + i * 9, 4, 3, 26);
    const b = new Path2D('M40 34 L80 34 L80 46 C108 52 116 66 116 84 L116 176 C116 188 110 194 98 194 L22 194 C10 194 4 188 4 176 L4 84 C4 66 12 52 40 46 Z');
    ctx.fillStyle = p.soft; ctx.fill(b); ctx.save(); ctx.clip(b);
    [p.c[0], p.c[1], p.c[3], p.c[2]].forEach((c, i) => { const y = 78 + i * 30 + (1 - stage(t, .1 + i * .08, .6)) * 130; ctx.fillStyle = c; ctx.fill(new Path2D(`M-10 ${y} C20 ${y - 20} 44 ${y + 18} 66 ${y} S104 ${y - 16} 130 ${y} L130 220 L-10 220 Z`)); });
    ctx.restore(); ctx.strokeStyle = p.ink; ctx.lineWidth = 4; ctx.stroke(b);
    ctx.fillStyle = p.soft; ctx.beginPath(); ctx.roundRect(22, 104, 76, 48, 8); ctx.fill(); ctx.stroke();
    ctx.fillStyle = p.dark || p.ink; ctx.font = '900 23px Dose80'; ctx.textAlign = 'center'; ctx.fillText('SHAKE', 60, 136); ctx.restore();
    ctx.textAlign = 'left';
    [-1, 1].forEach(k => [0, 1, 2].forEach(i => tube(ctx, `M${w / 2 + k * (h * .4 + i * 46)} ${h * .3} q${k * 34} ${h * .16} 0 ${h * .34}`, [[p.c[0], p.c[1], p.c[2]][i]], 20, stage(t, .3 + i * .1, .4), { cap: 'round' })));
  },
  fizz(ctx, w, h, p, t) {
    const cx = w / 2, cy = h * .74, r = Math.min(w * .29, h * .46);
    [[p.c[0], 1.6], [p.c[1], 1.34], [p.c[2], 1.08]].forEach(([c, k], i) => { ctx.fillStyle = c; ctx.beginPath(); ctx.ellipse(cx, cy, r * k * stage(t, .1 + i * .08, .5), r * .52 * k * stage(t, .1 + i * .08, .5), 0, 0, 7); ctx.fill(); });
    ctx.fillStyle = p.dark || p.ink; ctx.beginPath(); ctx.ellipse(cx, cy + r * .06, r * .78, r * .36, 0, 0, 7); ctx.fill();
    ctx.fillStyle = p.soft; ctx.beginPath(); ctx.ellipse(cx, cy - r * .06, r * .78, r * .36, 0, 0, 7); ctx.fill();
    ctx.strokeStyle = p.dark || p.ink; ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(cx - r * .62, cy - r * .06); ctx.lineTo(cx + r * .62, cy - r * .06); ctx.stroke();
    let s = 7; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 34; i++) { const a = rnd(), b = rnd(), q = 9 + rnd() * 30, k = stage(t, .2 + b * .4, .45); const x = cx + (a - .5) * r * (1.3 + b * 2.4), y = Math.max(q, cy - r * .5 - b * h * .56); ctx.beginPath(); ctx.arc(x, y + (1 - k) * 200, q * k, 0, 7); if (i % 3) { ctx.fillStyle = [p.c[0], p.c[1], p.c[2], p.soft][i % 4]; ctx.fill(); } else { ctx.strokeStyle = p.ink; ctx.lineWidth = 7; ctx.stroke(); } }
  },
  drip(ctx, w, h, p, t) {
    const s = h / 200;
    ctx.save(); ctx.translate(w / 2 - 60 * s, 0); ctx.scale(s, s);
    const line = 'M60 118 L60 146 C60 184 106 188 106 160 C106 136 152 138 152 168 L152 214', left = 'M-160 178 C-110 178 -96 132 -60 132 C-24 132 -30 186 2 186 C34 186 60 170 60 140';
    tube(ctx, line, [p.ink, p.c[1], p.soft], 15, stage(t, .3, .6)); tube(ctx, left, [p.ink, p.c[2], p.c[0]], 15, stage(t, .3, .6), { gap: p.bg });
    const b = new Path2D('M22 6 L98 6 C108 6 112 12 112 20 L112 92 C112 108 98 118 84 118 L36 118 C22 118 8 108 8 92 L8 20 C8 12 12 6 22 6 Z');
    ctx.fillStyle = p.soft; ctx.fill(b); ctx.save(); ctx.clip(b);
    [p.c[0], p.c[1], p.c[2]].forEach((c, i) => { const y = 34 + i * 27 + (1 - stage(t, .08 + i * .08, .6)) * 90; ctx.fillStyle = c; ctx.fill(new Path2D(`M0 ${y} C30 ${y - 12} 60 ${y + 14} 120 ${y} L120 130 L0 130 Z`)); });
    ctx.restore(); ctx.strokeStyle = p.ink; ctx.lineWidth = 5; ctx.stroke(b);
    ctx.fillStyle = p.dark || p.ink; ctx.font = '900 36px Dose100'; ctx.textAlign = 'center'; ctx.fillText('100%', 60, 76, 90); ctx.restore(); ctx.textAlign = 'left';
  },
  coat(ctx, w, h, p, t) {
    const cs = [p.c[0], p.c[1], p.c[2], p.c[3], p.soft];
    cs.forEach((c, i) => { const e = stage(t, .06 + (4 - i) * .08, .5), k = (1 - i * .15) * e; ctx.fillStyle = c; ctx.beginPath(); ctx.ellipse(w / 2, h / 2, Math.min(w * .47, h * .82) * k, h * .5 * k, -.18, 0, 7); ctx.fill(); });
    ctx.save(); ctx.translate(w / 2, h / 2); ctx.rotate(-.18); ctx.fillStyle = p.dark || p.ink; const e = stage(t, .4, .4); ctx.globalAlpha = e; ctx.font = '900 86px Dose125'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('pH 1', 0, 4); ctx.restore(); ctx.textAlign = 'left';
  },
  tongue(ctx, w, h, p, t) {
    const cx = w / 2, R = Math.min(w * .46, h * .84);
    const by = h - R; const d = r => `M${cx - r} 0 L${cx - r} ${by} A${r} ${r} 0 0 0 ${cx + r} ${by} L${cx + r} 0`;
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, w, h + 4); ctx.clip();
    [p.c[2], p.c[1], p.c[0], p.c[3]].forEach((c, i) => tube(ctx, d(R * (.92 - i * .17)), [c], R * .172, stage(t, .08 + i * .08, .6)));
    const e = stage(t, .4, .5); pill(ctx, cx - R * .27, h * .22 - (1 - e) * h * .7, R * .54, R * .27, p.soft, p.ink, .5, null); ctx.restore();
  },
};

/* ---------- card templates ---------- */
const T = {
  milestone(ctx, H, d, p, t) {
    const y0 = topY(H), y1 = botY(H);
    topbar(ctx, 'MY 2026', d.level ? `Pharm.D, ${d.level}` : 'Pharm.D', p.ink, y0);
    const artH = H > 1500 ? 640 : 400;
    // story: text, art, credit. The art runs into the credit strip's top edge.
    const nameH = 118, textTop = y0 + 44, textH = y1 - artH - nameH - textTop - 24;
    const used = fitBlock(ctx, d.lines, M, textTop, W - 2 * M, textH, p.ink, { t, fill: [[p.c[0], p.c[2]], [p.c[1], p.soft], [p.c[2], p.c[0]]] });
    const sy = textTop + used + 38;
    para(ctx, d.sub, M, sy, W - 2 * M, H > 1500 ? 46 : 38, p.ink, { alpha: stage(t, .35, .4) });
    const artTop = Math.max(sy + 120, y1 - artH - nameH + 30);
    ctx.save(); ctx.beginPath(); ctx.rect(0, artTop - 10, W, y1 - nameH - artTop + 10); ctx.clip(); ctx.translate(0, artTop);
    ART[d.art](ctx, W, y1 - nameH - artTop, p, t); ctx.restore();
    ctx.fillStyle = p.ink; ctx.fillRect(0, y1 - nameH, W, nameH);
    fitLine(ctx, upper(short(d.name)), M, y1 - nameH + 34, W - 2 * M - 300, 50, p.bg, { t: stage(t, .5, .4) });
    oneLine(ctx, URL_SHORT, W - M - 290, y1 - nameH + 72, 290, 28, p.bg, 'right');
  },

  numbers(ctx, H, d, p, t) {
    const y0 = topY(H), y1 = botY(H);
    topbar(ctx, upper(short(d.name)), '2026 in numbers', p.ink, y0);
    const top = y0 + 38, h = y1 - top - 24, big = d.items[0], rest = d.items.slice(1);
    const cell = (x, y, w, hh, it, bg, fg, e, main) => {
      ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, hh); ctx.clip(); ctx.fillStyle = bg; ctx.fillRect(x, y + (1 - e) * hh, w, hh);
      if (e > .02) {
        const pad = main ? M : 40, lab = main ? 62 : 38, n = Math.round(it.n * e).toLocaleString('en');
        // concentric quarter rings: dissolution, going outwards
        const cs = it.rings; cs.forEach((c, i) => { ctx.strokeStyle = c; ctx.lineWidth = main ? 34 : 18; ctx.beginPath(); ctx.arc(x + w, y, (main ? 90 : 44) * 1 + i * (main ? 34 : 18), 0, 7); ctx.stroke(); });
        const capH = Math.min(hh * (main ? .5 : .42), main ? 420 : 190);
        const hUsed = fitLine(ctx, n, x + pad, 0, w - 2 * pad, capH, fg, { measureOnly: true }), comma = n.includes(',') ? hUsed * .16 : 0;
        const ny = y + hh - hUsed - comma - (main ? 190 : 104);
        fitLine(ctx, n, x + pad, ny, w - 2 * pad, capH, fg, {});
        fitLine(ctx, it.short, x + pad, ny + hUsed + comma + (main ? 34 : 26), w - 2 * pad, main ? 46 : 27, fg, {});
        if (main) oneLine(ctx, it.note, x + pad, ny + hUsed + comma + 142, w - 2 * pad, 38, fg);
        else oneLine(ctx, it.note, x + pad, ny + hUsed + comma + 84, w - 2 * pad, 25, fg);
      }
      ctx.restore();
    };
    const h1 = h * .46, h2 = h * .27, h3 = h - h1 - h2;
    const R = (...a) => a;
    cell(0, top, W, h1, { ...big, rings: R(p.c[1], p.c[2], p.bg, p.ink) }, p.c[0], onto(p.c[0], p), stage(t, 0, .6), true);
    cell(0, top + h1, W / 2, h2 + 1, { ...rest[0], rings: R(p.c[0], p.c[1], p.bg) }, p.c[2], onto(p.c[2], p), stage(t, .12, .6));
    cell(W / 2, top + h1, W / 2, h2 + 1, { ...rest[1], rings: R(p.c[0], p.c[2], p.soft) }, p.c[1], onto(p.c[1], p), stage(t, .2, .6));
    // last one runs wide
    const x = 0, y = top + h1 + h2, e = stage(t, .28, .6), it = rest[2];
    ctx.save(); ctx.beginPath(); ctx.rect(x, y, W, h3); ctx.clip(); ctx.fillStyle = p.ink; ctx.fillRect(0, y + (1 - e) * h3, W, h3);
    const fg = p.bg, ch = h3 * .5;
    fitLine(ctx, Math.round(it.n * e).toLocaleString('en'), M, y + (h3 - ch) / 2, W * .36, ch, fg, {});
    fitLine(ctx, it.short, W * .5, y + h3 * .27, W * .5 - M, 44, fg, {}); para(ctx, it.note, W * .5, y + h3 * .27 + 74, W * .5 - M, 34, fg);
    ctx.restore();
  },

  top5(ctx, H, d, p, t) {
    const y0 = topY(H), y1 = botY(H);
    topbar(ctx, upper(short(d.name)), 'Pharm.D 2026', p.ink, y0);
    const used = fitBlock(ctx, ['WHAT TRIED', 'TO FINISH ME'], M, y0 + 44, W - 2 * M, H > 1500 ? 330 : 220, p.ink, { t, fill: [[p.c[0], p.c[1]]] });
    const top = y0 + 44 + used + 48, h = y1 - top - 24, n = d.items.length, rh = h / n;
    const cols = [p.c[0], p.c[2], p.c[1], p.c[3], p.ink];
    d.items.forEach((it, i) => {
      const e = stage(t, .1 + i * .08, .5), bg = cols[i % 5], fg = onto(bg, p), y = top + i * rh, x0 = i * 52;
      ctx.save(); ctx.translate((1 - e) * W, 0);
      // stepped capsules, each ending off the right edge
      ctx.fillStyle = bg; ctx.beginPath(); ctx.roundRect(x0 - (i ? 0 : 120), y, W + 200, rh - 12, [rh / 2, 0, 0, rh / 2]); ctx.fill();
      const cap = Math.min(rh * .46, 118), nx = Math.max(M, x0 + rh * .3);
      fitLine(ctx, String(i + 1), nx, y + (rh - 12 - cap) / 2, cap * .95, cap, fg, {});
      const tx = nx + cap * 1.2; const hh = fitLine(ctx, upper(it), tx, 0, W - 48 - tx, cap, fg, { measureOnly: true });
      fitLine(ctx, upper(it), tx, y + (rh - 12 - hh) / 2, W - 48 - tx, cap, fg, {});
      ctx.restore();
    });
  },

  form(ctx, H, d, p, t) {
    const y0 = topY(H), y1 = botY(H), f = FORMS[d.form], story = H > 1500;
    topbar(ctx, upper(short(d.name)), 'My dosage form', p.ink, y0);
    const artH = story ? 690 : 420;
    ctx.save(); ctx.translate(0, y0 + 56); ART[f.art](ctx, W, artH, p, t); ctx.restore();
    const ty = y0 + 56 + artH + (story ? 64 : 40);
    const used = fitBlock(ctx, f.lines, M, ty, W - 2 * M, story ? 380 : 236, p.ink, { t, fill: [[p.c[0], p.c[1]], [p.c[2], p.soft]] });
    const ly = ty + used + (story ? 46 : 30);
    const ph = para(ctx, f.line, M, ly, W - 2 * M, story ? 48 : 38, p.ink, { alpha: stage(t, .35, .4) });
    const cy = Math.min(ly + ph + 24, y1 - 116), e = stage(t, .45, .4);
    ctx.save(); ctx.globalAlpha = e; ctx.fillStyle = p.ink; ctx.beginPath(); ctx.roundRect(M, cy, W - 2 * M, 88, 44); ctx.fill();
    oneLine(ctx, f.caution, M + 40, cy + 56, W - 2 * M - 80, 36, p.bg, 'center'); ctx.restore();
  },

  summary(ctx, H, d, p, t) {
    const y0 = topY(H), y1 = botY(H), story = H > 1500;
    topbar(ctx, 'PHARM.D WRAPPED', d.level || 'IPSF-PANS LASU', p.ink, y0);
    const yw = story ? W - 2 * M : 640, yh = year(ctx, '2026', M + 12, y0 + 64, yw - 24, [p.ink, p.c[0], p.c[1], p.c[2]], p.bg, t, 27);
    let y = y0 + 64 + yh + (story ? 54 : 34);
    if (!story) { // the seal of the year sits beside the smaller digits
      const f = FORMS[d.form]; ctx.save(); ctx.translate(W - M - 270, y0 + 50); ctx.scale(.3, .3); ART[f.art](ctx, 900, yh / .3, p, t); ctx.restore();
    }
    y += fitLine(ctx, upper(d.name), M, y, W - 2 * M, story ? 128 : 88, p.ink, { t: stage(t, .2, .5), fill: [p.c[0], p.c[2]] }) + (hasMarks(d.name) ? 56 : 34);
    const h = y1 - y - 24, rowA = h * .34, rowB = h * .3, rowC = h - rowA - rowB - 24, bw = (W - 2 * M - 12) / 2, r = 34;
    const box = (x, yy, w, hh, bg, label, fn, e) => { ctx.save(); ctx.globalAlpha = e; ctx.translate(0, (1 - e) * 60); ctx.fillStyle = bg; ctx.beginPath(); ctx.roundRect(x, yy, w, hh, r); ctx.fill(); const fg = onto(bg, p); if (label) oneLine(ctx, label, x + 32, yy + 50, w - 64, 28, fg); fn(x + 32, yy + (label ? 74 : 30), w - 64, hh - (label ? 104 : 60), fg); ctx.restore(); };
    const block = lines => (x, yy, w, hh, fg) => { const u = fitBlock(ctx, lines, x, yy, w, hh, fg, { gap: .16, maxCap: 120 }); return u; };
    box(M, y, W - 2 * M, rowA, p.c[0], 'Biggest flex', block(story ? (d.lines.length > 2 ? [d.lines.slice(0, 2).join(' '), d.lines.slice(2).join(' ')] : d.lines) : (d.lines.join(' ').length > 17 ? [d.lines.slice(0, -1).join(' '), d.lines.at(-1)] : [d.lines.join(' ')])), stage(t, .28, .4));
    box(M, y + rowA + 12, bw, rowB, p.c[2], d.items[0].label, block([d.items[0].n.toLocaleString('en')]), stage(t, .36, .4));
    box(M + bw + 12, y + rowA + 12, bw, rowB, p.c[1], d.items[1].label, block([d.items[1].n.toLocaleString('en')]), stage(t, .42, .4));
    box(M, y + rowA + rowB + 24, bw, rowC, p.ink, 'Top struggle', block(wrapDose(d.top, 9)), stage(t, .48, .4));
    box(M + bw + 12, y + rowA + rowB + 24, bw, rowC, p.soft, 'Dosage form', block(FORMS[d.form].lines), stage(t, .54, .4));
  },

  rx(ctx, H, d, p, t) {
    const y0 = topY(H), y1 = botY(H), story = H > 1500;
    topbar(ctx, '2027 PRESCRIPTION', d.level || 'Pharm.D', p.ink, y0);
    const yy = y0 + 40, rxS = story ? 330 : 210;
    // Rx drawn as tubing, crossing over itself
    ctx.save(); ctx.translate(M + 14, yy + 20); ctx.scale(rxS / 100, rxS / 100);
    tube(ctx, 'M12 104 L12 12 L40 12 C74 12 74 56 40 56 L12 56', [p.ink, p.c[0], p.c[1], p.c[2]], 19, stage(t, 0, .6));
    tube(ctx, 'M34 56 L92 122', [p.ink, p.c[1], p.c[2], p.c[0]], 19, stage(t, .2, .4), { gap: p.bg });
    tube(ctx, 'M92 66 L42 122', [p.ink, p.c[2], p.c[0], p.c[1]], 19, stage(t, .3, .4), { gap: p.bg }); ctx.restore();
    const nx = M + rxS * 1.16 + 40, nw = W - M - nx;
    para(ctx, 'Patient', nx, yy + 24, nw, 34, p.ink);
    const nm = wrapDose(d.name, 9).slice(0, 2), nh = fitBlock(ctx, nm, nx, yy + 74, nw, story ? 210 : 116, p.ink, { t, gap: .18, maxCap: 150, fill: [[p.c[0], p.c[2]], [p.c[1], p.soft]] });
    para(ctx, d.complaint, nx, yy + 74 + nh + 30, nw, story ? 34 : 28, p.ink);
    const top = yy + 20 + rxS * 1.32 + (story ? 34 : 16), foot = story ? 150 : 104, h = y1 - foot - top, n = d.items.length, rh = h / n;
    d.items.forEach((it, i) => {
      const e = stage(t, .22 + i * .09, .5), a = [p.c[0], p.c[2], p.c[1], p.dark || p.ink][i % 4], b = p.soft, y = top + i * rh, ph = rh - (story ? 20 : 14), x = M - 24, w = W - 2 * M + 48, split = .645;
      ctx.save(); ctx.translate((i % 2 ? 1 : -1) * (1 - e) * W, 0);
      pill(ctx, x, y, w, ph, a, b, split, null);
      const fg = onto(a, p), dk = p.dark || p.ink, lx = x + ph * .36, lw = w * split - ph * .36 - 30;
      const cap = Math.min(ph * .33, 74), hh = fitLine(ctx, it.drug, lx, 0, lw, cap, fg, { measureOnly: true });
      const sg = Math.min(ph * .17, 33), blockH = hh + 18 + sg; const ty = y + (ph - blockH) / 2;
      fitLine(ctx, it.drug, lx, ty, lw, cap, fg, {}); oneLine(ctx, it.sig, lx, ty + hh + 18 + sg * .85, lw, sg, fg);
      const rx = x + w * split + 26, rw = w * (1 - split) - 26 - ph * .34, rd = onto(b, p);
      const dh = fitLine(ctx, it.dose, rx, 0, rw, cap, rd, { measureOnly: true }), code = Object.keys(SIGS).find(k => it.dose.endsWith(k));
      const ry = y + (ph - (dh + (code ? 16 + sg : 0))) / 2; fitLine(ctx, it.dose, rx, ry, rw, cap, rd, {});
      if (code) oneLine(ctx, SIGS[code], rx, ry + dh + 16 + sg * .85, rw, sg, rd);
      ctx.restore();
    });
    const fy = y1 - foot + 12; ctx.fillStyle = p.ink;
    oneLine(ctx, 'Refills: unlimited. Valid until 31 December 2027.', M, fy + 38, W * .6, 33, p.ink);
    oneLine(ctx, `Get yours: ${URL_SHORT}`, M, fy + 80, W * .56, 33, p.ink);
    // the signature every pharmacist has had to decode
    tube(ctx, `M${W - 330} ${fy + 52} c20 -60 40 -50 30 0 s-20 30 10 -10 s30 -40 34 0 s16 4 26 -18 s20 -14 20 12 s22 -4 34 -26 s10 48 46 14 s40 -10 62 -16`, [p.ink], 7, stage(t, .6, .5), { cap: 'round' });
  },

  goal(ctx, H, d, p, t) {
    const y0 = topY(H), y1 = botY(H), story = H > 1500;
    topbar(ctx, upper(short(d.name || 'Anonymous')), `${d.kind} goal`, p.ink, y0);
    const yh = year(ctx, '2027', M + 12, y0 + 62, story ? W - 2 * M - 24 : 620, [p.ink, p.c[0], p.c[1], p.c[2]], p.bg, t, 27);
    const top = y0 + 62 + yh + (story ? 80 : 44), box = y1 - top - 110;
    let best = null; // choose the wrap that fills the box best
    for (let m = 7; m <= 24; m++) { const ls = wrapDose(d.goal, m); const g = ls.some(hasMarks) ? .42 : .15; const cap = Math.min(210, box / (ls.length * (1 + g))); const hs = ls.map(l => fitLine(ctx, l, M, 0, W - 2 * M, cap, p.ink, { measureOnly: true })); const min = Math.min(...hs); if (!best || min > best.min + .5) best = { min, ls }; }
    fitBlock(ctx, best.ls, M, top, W - 2 * M, box, p.ink, { t, gap: .15, maxCap: 210, fill: [[p.c[0], p.c[2]], [p.c[1], p.soft], [p.c[2], p.c[0]]] });
    oneLine(ctx, `Say it out loud: ${URL_SHORT}`, M, y1 - 44, W - 2 * M, 36, p.ink);
  },
};

const lum = hex => { const [r, g, b] = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255).map(v => v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4); return .2126 * r + .7152 * g + .0722 * b; };
const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m); return (x + .05) / (y + .05); };
/** Best-reading text colour on a given fill, chosen from the palette. */
export function onto(bg, p) { return [p.dark || p.ink, p.soft, p.ink].sort((a, b) => ratio(b, bg) - ratio(a, bg))[0]; }

/** Render a card. `t` runs 0 to 1 for the entrance; 1 is the finished poster. */
export function drawCard(canvas, kind, data, { palette = 'phenol', size = 'story', scale = 1, t = 1 } = {}) {
  const H = SIZES[size], p = PALETTES[palette], w = Math.round(W * scale), h = Math.round(H * scale);
  if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
  const ctx = canvas.getContext('2d');
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.fillStyle = p.bg; ctx.fillRect(0, 0, w, h);
  ctx.setTransform(scale, 0, 0, scale, 0, 0);
  T[kind](ctx, H, data, p, t);
  lockup(ctx, H, p.ink);
}

export function playCard(canvas, kind, data, opts = {}, ms = 1500) {
  let raf, start;
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (still || opts.still) { drawCard(canvas, kind, data, opts); return () => {}; }
  const tick = now => { start ??= now; const t = Math.min(1, (now - start) / ms); drawCard(canvas, kind, data, { ...opts, t }); if (t < 1) raf = requestAnimationFrame(tick); };
  raf = requestAnimationFrame(tick);
  return () => cancelAnimationFrame(raf);
}

export async function cardBlob(kind, data, opts) {
  const c = document.createElement('canvas'); drawCard(c, kind, data, { ...opts, scale: 1, t: 1 });
  return new Promise(r => c.toBlob(r, 'image/png'));
}
