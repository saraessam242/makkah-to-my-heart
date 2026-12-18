// Generates the print-ready PDFs with headless Chrome from the built app.
// Usage: node scripts/make-print.mjs [outDir] [studentName]
//   (run `npm run build` first; CHROME_PATH can point to Chrome/Chromium)
import puppeteer from 'puppeteer-core';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, resolve } from 'node:path';
import { mkdirSync } from 'node:fs';

const out = resolve(process.argv[2] || 'print');
const name = process.argv[3] ?? '';
mkdirSync(out, { recursive: true });
const dist = resolve('dist');
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.woff2': 'font/woff2', '.woff': 'font/woff', '.json': 'application/json' };
const server = createServer(async (req, res) => {
  const p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  try {
    const f = join(dist, p === '/' ? 'index.html' : p);
    res.writeHead(200, { 'content-type': types[extname(f)] || 'application/octet-stream' });
    res.end(await readFile(f));
  } catch { res.writeHead(404); res.end(); }
}).listen(0);
const base = `http://127.0.0.1:${server.address().port}/`;
const browser = await puppeteer.launch({ executablePath: process.env.CHROME_PATH || '/usr/bin/google-chrome', args: ['--no-sandbox', '--font-render-hinting=none'] });
const page = await browser.newPage();
const n = encodeURIComponent(name);
async function pdf(hash, file) {
  await page.goto(base + 'index.html#' + hash, { waitUntil: 'networkidle0' });
  await page.waitForFunction(() => document.body.dataset.ready === '1', { timeout: 60000 });
  await new Promise((r) => setTimeout(r, 500));
  await page.pdf({ path: join(out, file), preferCSSPageSize: true, printBackground: true, tagged: false });
  console.log('✓', file);
}
await pdf(`/print?mode=blank&lang=ar&name=${n}`, 'journal-A5-print.pdf');
await pdf(`/envelope?name=${n}`, 'envelope-letter-instructions-A4.pdf');
await browser.close();
server.close();
