import test from 'node:test'; import assert from 'node:assert/strict'; import { blobs } from './server.mjs'; import { handle, problem } from '../functions/rx27-wall.mjs';
const cid = i => `device-000000000-${i}`;
const mk = async () => { const b = await blobs(); const go = (method, body, opt = {}) => handle(new Request('http://x/api/rx27/wall' + (opt.q || ''), { method, body: body && JSON.stringify(body), headers: opt.h }), { store: b.store, ip: opt.ip ?? '9.9.9.9', adminKey: 'secret', now: opt.now }); return { ...b, go }; };
const goal = (i, text = `Goal number ${i} for me`) => ({ action: 'goal', cid: cid(i), text, kind: 'academic', name: 'Ada', level: '300L' });

test('empty wall, then post, amen once, vote and change vote', async t => {
  const s = await mk(); t.after(s.stop);
  let r = await (await s.go('GET')).json(); assert.deepEqual(r.goals, []); assert.equal(r.poll.eights, 0);
  const p = await s.go('POST', goal(1, 'Ṣe gbogbo lab report same day')); assert.equal(p.status, 201); const { goal: g } = await p.json(); assert.equal(g.text, 'Ṣe gbogbo lab report same day'); assert.ok(!('by' in g));
  for (let i = 0; i < 2; i++) r = await (await s.go('POST', { action: 'amen', id: g.id, cid: cid(2) })).json(); assert.equal(r.amens, 1);
  await s.go('POST', { action: 'vote', option: 'eights', cid: cid(1) }); r = await (await s.go('POST', { action: 'vote', option: 'ghosts', cid: cid(1) })).json(); assert.deepEqual([r.poll.eights, r.poll.ghosts], [0, 1]);
});
// The local emulator checks the etag and writes in two steps, so it can lose races production can't. This store does both in one step.
const atomic = () => { const m = new Map(); let n = 0; const wait = () => new Promise(r => setTimeout(r, Math.random() * 8)); return {
  async get(k) { await wait(); return m.has(k) ? JSON.parse(m.get(k).v) : null; },
  async getWithMetadata(k) { await wait(); return m.has(k) ? { data: JSON.parse(m.get(k).v), etag: m.get(k).e } : null; },
  async setJSON(k, v, o) { await wait(); const c = m.get(k); if (o.onlyIfNew ? c : c?.e !== o.onlyIfMatch) return { modified: false }; m.set(k, { v: JSON.stringify(v), e: String(++n) }); return { modified: true }; } }; };
test('30 people posting and voting at once: nothing lost', async t => {
  const store = atomic(), s = { go: (method, body) => handle(new Request('http://x/', { method, body: body && JSON.stringify(body) }), { store, ip: '9.9.9.9' }) };
  const N = 30, go = async b => { for (let k = 0; k < 6; k++) { try { return (await s.go('POST', b)).status; } catch (e) { if (e.message !== 'busy') throw e; } } return 503; };
  const st = await Promise.all(Array.from({ length: N }, (_, i) => Promise.all([go(goal(i)), go({ action: 'vote', option: 'stains', cid: cid(i) })])));
  assert.ok(st.flat().every(x => x === 201 || x === 200), String(st));
  const r = await (await s.go('GET')).json(); assert.equal(r.goals.length, N); assert.equal(r.poll.stains, N);
});
test('limits, duplicates, reports, admin', async t => {
  const s = await mk(); t.after(s.stop); const now = Date.now();
  const codes = []; for (let i = 0; i < 4; i++) codes.push((await s.go('POST', goal(1, `Different goal ${i}`), { now })).status); assert.deepEqual(codes, [201, 201, 201, 429]);
  assert.equal((await s.go('POST', goal(1, 'different GOAL 0'), { now: now + 11 * 60e3 })).status, 409);
  let r = await (await s.go('GET')).json(); const id = r.goals[0].id; for (const i of [5, 5, 6]) await s.go('POST', { action: 'flag', id, cid: cid(i) }); r = await (await s.go('GET')).json(); assert.equal(r.goals.length, 3);
  await s.go('POST', { action: 'flag', id, cid: cid(7) }); r = await (await s.go('GET')).json(); assert.equal(r.goals.length, 2);
  const x = r.goals[0].id; assert.equal((await s.go('DELETE', null, { q: '?id=' + x })).status, 403); assert.equal((await s.go('DELETE', null, { q: '?id=' + x, h: { 'x-admin-key': 'secret' } })).status, 200); r = await (await s.go('GET')).json(); assert.equal(r.goals.length, 1);
});
test('bad input is refused with a reason', async t => {
  const s = await mk(); t.after(s.stop);
  for (const b of [null, {}, { action: 'goal', cid: 'x' }, { ...goal(1), kind: 'nope' }, { ...goal(1), text: '  ' }, { action: 'vote', option: '__proto__', cid: cid(1) }, { action: 'hack', cid: cid(1) }]) { const r = await s.go('POST', b); assert.equal(r.status, 400, JSON.stringify(b)); assert.ok((await r.json()).error); }
  for (const x of ['call me 0803 123 4567', 'visit bet9ja.com now', 'follow @someone_', 'aaaaaaaaaaaaa']) assert.ok(problem(x), x);
  for (const x of ['Get a 4.5 GPA by 2027', 'Pass PCH 211 and PCT 301', 'Assist my classmates', 'Read 10 pages a day, 365 days', 'Learn Scunthorpe dispensing']) assert.equal(problem(x), null, x);
});
