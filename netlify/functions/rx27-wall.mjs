// Rx27 goal wall and poll. Netlify Function (v2) backed by Netlify Blobs.
import { getStore } from '../vendor/netlify-blobs.mjs';
import { createHash, randomUUID } from 'node:crypto';

export const config = { path: '/api/rx27/wall' };

const KINDS = ['academic', 'health', 'personal'];
const LEVELS = ['100L', '200L', '300L', '400L', '500L', '600L', 'Alumni'];
const OPTIONS = ['eights', 'reports', 'stains', 'ghosts'];
const KEEP = 1500, HIDE_AT = 3, WINDOW = 10 * 60e3;
// Campus Wi-Fi and Nigerian mobile networks put hundreds of phones behind one IP, so the IP cap is loose and the per-device cap does the work.
const PER_DEVICE = 3, PER_IP = 120;

const json = (body, status = 200, headers = {}) => new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', ...headers } });
const fail = (error, status = 400) => json({ error }, status);
const sha = s => createHash('sha256').update(s).digest('base64url').slice(0, 16);
const clean = (s, n) => String(s ?? '').normalize('NFC').replace(/[\p{Cc}\p{Cf}]/gu, ' ').replace(/\s+/g, ' ').trim().slice(0, n);

const BAD = /\b(f+u+c+k\w*|sh[i1]t\w*|b[i1]tch\w*|c+u+n+t+s?|n[i1]gg\w+|fag\w*|wh?ore\w*|ashawo|olosho|slut\w*|dick|pussy|porn\w*|rap(e|ist|ed)|kill (yo)?ur?self|kys|oloshi|werey)\b/i;
export function problem(text) {
  if (text.length < 4) return 'Write your goal first. Even four words count.';
  if (BAD.test(text)) return 'Let’s keep the wall kind. Try that another way.';
  if (/(https?:|www\.|\b[\w-]+\.(com|ng|net|org|xyz|io|me|link|ly)\b|@\w{3,})/i.test(text)) return 'No links or handles on the wall, please.';
  if (/(\d[\s-]?){7,}/.test(text)) return 'Leave out phone and account numbers. This page is public.';
  if (/(.)\1{7,}/u.test(text)) return 'Write that out in normal words.';
  return null;
}

/** Read, change, write only if nobody else wrote in between. Retries with jitter. */
async function mutate(store, key, empty, fn) {
  for (let i = 0; i < 12; i++) {
    const cur = await store.getWithMetadata(key, { type: 'json', consistency: 'strong' });
    const doc = cur?.data ?? empty(), out = fn(doc);
    if (out?.skip) return out;
    const res = await store.setJSON(key, doc, cur ? { onlyIfMatch: cur.etag } : { onlyIfNew: true });
    if (res.modified) return out;
    await new Promise(r => setTimeout(r, 20 + Math.random() * 60 * (i + 1)));
  }
  throw new Error('busy');
}
const noGoals = () => ({ goals: [], rate: {} }), noPoll = () => ({ votes: {} });
const count = votes => Object.values(votes).reduce((a, v) => (a[v]++, a), Object.fromEntries(OPTIONS.map(o => [o, 0])));
const pub = g => ({ id: g.id, text: g.text, name: g.name, level: g.level, kind: g.kind, at: g.at, amens: g.am.length });

export async function handle(req, { store, ip = '', adminKey = '', now = Date.now() }) {
  if (req.method === 'GET') {
    const [g, p] = await Promise.all([store.get('goals', { type: 'json', consistency: 'strong' }), store.get('poll', { type: 'json', consistency: 'strong' })]);
    return json({ goals: (g ?? noGoals()).goals.filter(x => x.fl.length < HIDE_AT).slice(0, 300).map(pub), poll: count((p ?? noPoll()).votes) }, 200, { 'cache-control': 'public, max-age=0, must-revalidate', 'netlify-cdn-cache-control': 'public, s-maxage=3, stale-while-revalidate=10' });
  }
  if (req.method === 'DELETE') {
    if (!adminKey || sha(req.headers.get('x-admin-key') || '') !== sha(adminKey)) return fail('Not allowed.', 403);
    const id = new URL(req.url).searchParams.get('id');
    const r = await mutate(store, 'goals', noGoals, d => { const n = d.goals.length; d.goals = d.goals.filter(g => g.id !== id); return n === d.goals.length ? { skip: true } : { ok: true }; });
    return r.ok ? json({ ok: true }) : fail('No goal with that id.', 404);
  }
  if (req.method !== 'POST') return fail('Method not allowed.', 405);

  const raw = await req.text(); if (raw.length > 2000) return fail('That is too long.', 413);
  let b; try { b = JSON.parse(raw); } catch { return fail('Something was missing. Refresh and try again.'); }
  if (!b || typeof b.cid !== 'string' || !/^[\w-]{16,64}$/.test(b.cid)) return fail('Something was missing. Refresh and try again.');
  const who = sha('d' + b.cid);

  if (b.action === 'vote') {
    if (!OPTIONS.includes(b.option)) return fail('Pick one of the options.');
    return json(await mutate(store, 'poll', noPoll, d => { d.votes[who] = b.option; return { poll: count(d.votes) }; }));
  }
  if (b.action === 'goal') {
    const text = clean(b.text, 120), name = clean(b.name, 24), bad = problem(text) || (name && problem(name.padEnd(4, ' ')));
    if (bad) return fail(bad);
    if (!KINDS.includes(b.kind)) return fail('Choose academic, health or personal.');
    const net = 'n' + sha(ip + new Date(now).toISOString().slice(0, 10)); // changes daily, never stored raw
    const r = await mutate(store, 'goals', noGoals, d => {
      for (const k in d.rate) { d.rate[k] = d.rate[k].filter(t => now - t < WINDOW); if (!d.rate[k].length) delete d.rate[k]; }
      if ((d.rate[who]?.length ?? 0) >= PER_DEVICE || (ip && (d.rate[net]?.length ?? 0) >= PER_IP)) return { skip: true, slow: true };
      if (d.goals.some(g => g.by === who && g.text.toLowerCase() === text.toLowerCase())) return { skip: true, twice: true };
      (d.rate[who] ??= []).push(now); if (ip) (d.rate[net] ??= []).push(now);
      const goal = { id: randomUUID().slice(0, 13), text, name, level: LEVELS.includes(b.level) ? b.level : '', kind: b.kind, at: now, by: who, am: [], fl: [] };
      d.goals.unshift(goal); d.goals.length = Math.min(d.goals.length, KEEP); return { goal: pub(goal) };
    });
    if (r.slow) return fail('That’s a lot of goals. Give it ten minutes.', 429);
    if (r.twice) return fail('That one is already on the wall.', 409);
    return json(r, 201);
  }
  if (b.action === 'amen' || b.action === 'flag') {
    const key = b.action === 'amen' ? 'am' : 'fl';
    const r = await mutate(store, 'goals', noGoals, d => { const g = d.goals.find(g => g.id === b.id); if (!g) return { skip: true, gone: true }; if (g[key].includes(who)) return { skip: true, amens: g.am.length }; g[key].push(who); return { amens: g.am.length }; });
    return r.gone ? fail('That goal has been taken down.', 404) : json({ amens: r.amens });
  }
  return fail('Something was missing. Refresh and try again.');
}

export default async (req, context) => {
  try { return await handle(req, { store: getStore('rx27'), ip: context.ip, adminKey: process.env.RX27_ADMIN_KEY }); }
  catch (e) { console.error('rx27-wall', e); return fail('The wall is busy. Try again in a moment.', 503); }
};
