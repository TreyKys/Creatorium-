// node flyers/make.mjs  (needs Playwright). Writes the fliers and the link-preview image.
import { createRequire } from 'node:module'; import { writeFile, readFile } from 'node:fs/promises'; import { serve } from '../tests/server.mjs';
const { chromium } = createRequire(import.meta.url)(process.env.PW || 'playwright'); const here = new URL('.', import.meta.url).pathname;
const s = await serve(), b = await chromium.launch(), p = await b.newPage(); p.on('pageerror', e => console.log(e.message));
await p.route('**/flyers.js', async r => r.fulfill({ contentType: 'text/javascript', body: await readFile(here + 'flyers.js', 'utf8') })); await p.goto(`http://localhost:${s.port}/rx27/css/`).catch(() => {});
await p.setContent(`<base href="http://localhost:${s.port}/"><link rel="stylesheet" href="/rx27/css/fonts.css">`); await p.waitForTimeout(200);
for (const [id, f] of [['1', 'flyer-1-new-year-drop.png'], ['1-status', 'flyer-1-new-year-drop-status.png'], ['2', 'flyer-2-prove-it.png'], ['2-status', 'flyer-2-prove-it-status.png'], ['og', '../site/rx27/img/og.jpg']]) { const u = await p.evaluate(async id => (await import('/flyers.js')).make(id), id); await writeFile(here + f, Buffer.from(u.split(',')[1], 'base64')); }
await b.close(); await s.stop();
