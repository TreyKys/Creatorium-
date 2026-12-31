// Local stand-in for Netlify: static files plus the real function against the real Blobs library.
import { createServer } from 'node:http'; import { readFile, mkdtemp } from 'node:fs/promises'; import { tmpdir } from 'node:os'; import { join, extname, normalize } from 'node:path';
import { BlobsServer } from '@netlify/blobs/server'; import { getStore } from '@netlify/blobs'; import { handle } from '../functions/rx27-wall.mjs';
const MT = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.woff2': 'font/woff2', '.webmanifest': 'application/manifest+json' };
export async function blobs() { const dir = await mkdtemp(join(tmpdir(), 'rx27-')), token = 't', s = new BlobsServer({ directory: dir, token }), { port } = await s.start(); return { store: getStore({ name: 'rx27', siteID: 's', token, edgeURL: `http://localhost:${port}`, uncachedEdgeURL: `http://localhost:${port}` }), stop: () => s.stop() }; }
export async function serve(port = 0, root = new URL('../site/', import.meta.url).pathname) {
  const b = await blobs();
  const srv = createServer(async (q, r) => {
    const u = new URL(q.url, 'http://localhost');
    if (u.pathname === '/api/rx27/wall') { const body = []; for await (const c of q) body.push(c); const res = await handle(new Request(u, { method: q.method, headers: q.headers, body: ['GET', 'HEAD'].includes(q.method) ? undefined : Buffer.concat(body) }), { store: b.store, ip: '1.2.3.4', adminKey: 'k' }).catch(e => (console.error(e), new Response('{"error":"x"}', { status: 503 }))); r.writeHead(res.status, Object.fromEntries(res.headers)); return r.end(await res.text()); }
    let p = normalize(u.pathname); if (p.endsWith('/')) p += 'index.html';
    try { const f = await readFile(join(root, p)); r.writeHead(200, { 'content-type': MT[extname(p)] || 'application/octet-stream' }); r.end(f); } catch { r.writeHead(404); r.end('not found'); }
  });
  await new Promise(k => srv.listen(port, k)); return { port: srv.address().port, store: b.store, stop: async () => { srv.close(); srv.closeAllConnections(); await b.stop(); } };
}
if (process.argv[1] === new URL(import.meta.url).pathname) { const s = await serve(+process.argv[2] || 8027); console.log(`http://localhost:${s.port}/rx27/`); }
