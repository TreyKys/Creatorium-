// Ships Rx27 onto the existing NeuroDev Labs Netlify site without touching anything else on it.
//   node deploy.mjs            build a full copy of the live site + Rx27 in dist/ and deploy it as a private preview
//   node deploy.mjs --prod     the same, published
// Needs NETLIFY_AUTH_TOKEN and netlify-cli (NETLIFY_BIN to point at it).
import { mkdir, writeFile, rm, cp, readFile } from 'node:fs/promises'; import { createHash } from 'node:crypto'; import { dirname, join } from 'node:path'; import { execFileSync } from 'node:child_process';
import { patch } from './homepage.mjs';
const API = 'https://api.netlify.com/api/v1', here = new URL('.', import.meta.url).pathname, out = join(here, 'dist/site');
const H = { authorization: `Bearer ${process.env.NETLIFY_AUTH_TOKEN || 'set-by-proxy'}`, 'user-agent': 'rx27-deploy' };
const get = async (p, h = {}) => { for (let i = 0; ; i++) { const r = await fetch(API + p, { headers: { ...H, ...h } }); if (r.ok) return r; if (i > 3 || ![429, 500, 502, 503].includes(r.status)) throw new Error(`${r.status} ${p}`); await new Promise(k => setTimeout(k, 1500 * (i + 1))); } };
const sites = await (await get('/sites?per_page=100')).json(), site = sites.find(s => /(^|\.)neurodevlabs\.cloud$/.test(s.custom_domain || '') || s.name === 'neurodevlabs');
if (!site) throw new Error('This token cannot see the neurodevlabs.cloud site.');
const live = await (await get(`/deploys/${site.published_deploy.id}`)).json(), fns = (live.available_functions || []).map(f => f.n);
console.log(JSON.stringify({ site: site.name, domain: site.custom_domain, live: live.id, repo: site.build_settings?.repo_url || null, functions: fns, edge: live.edge_functions_present || false, rules: live.summary?.messages?.map(m => m.title) }, null, 1));
if (site.build_settings?.repo_url) throw new Error('This site builds from ' + site.build_settings.repo_url + '. Put Rx27 in that repository, or the next push will erase it.');
if (fns.some(f => f !== 'rx27-wall') || live.edge_functions_present) throw new Error('The live site has functions this script would drop: ' + fns.join(', '));
await rm(join(here, 'dist'), { recursive: true, force: true });
const files = await (await get(`/deploys/${live.id}/files`)).json(); let n = 0; const todo = files.filter(f => !f.path.startsWith('/rx27/') && !f.path.startsWith('/.netlify/'));
await Promise.all(Array.from({ length: 6 }, async () => { for (let f; (f = todo[n++]);) {
  const buf = Buffer.from(await (await get(`/sites/${site.id}/files${encodeURI(f.path)}`, { 'content-type': 'application/vnd.bitballoon.v1.raw', accept: 'application/vnd.bitballoon.v1.raw' })).arrayBuffer());
  if (createHash('sha1').update(buf).digest('hex') !== f.sha) throw new Error('Copy does not match live: ' + f.path);
  const p = join(out, f.path); if (!p.startsWith(out + '/')) throw new Error('Bad path ' + f.path); await mkdir(dirname(p), { recursive: true }); await writeFile(p, buf); } }));
console.log(`copied ${todo.length} live files, all checksums match`);
await writeFile(join(out, 'index.html'), patch(await readFile(join(out, 'index.html'), 'utf8'))); await cp(join(here, 'site/rx27'), join(out, 'rx27'), { recursive: true });
const args = ['deploy', '--no-build', '--dir', out, '--functions', join(here, 'functions'), '--site', site.id, '--json', '--message', 'Rx27 New Year drop', ...(process.argv.includes('--prod') ? ['--prod'] : [])];
const d = JSON.parse(execFileSync(process.env.NETLIFY_BIN || 'netlify', args, { cwd: here, encoding: 'utf8', env: { ...process.env, NETLIFY_AUTH_TOKEN: process.env.NETLIFY_AUTH_TOKEN || 'set-by-proxy' }, maxBuffer: 1e8 }));
console.log(JSON.stringify({ deploy: d.deploy_id, url: d.deploy_url, previous: live.id }, null, 1));
