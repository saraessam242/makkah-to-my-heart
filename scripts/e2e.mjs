// End-to-end test of the digital journal in headless Chrome (phone size).
// Usage: npm run build && node scripts/e2e.mjs [shotsDir]
import puppeteer from 'puppeteer-core';
import { createServer } from 'node:http';
import { readFile, readdir, stat, mkdir } from 'node:fs/promises';
import { extname, join, resolve } from 'node:path';

const shots = resolve(process.argv[2] || 'qa-shots');
const dl = join(shots, 'downloads');
await mkdir(dl, { recursive: true });
const dist = resolve('dist');
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.woff2': 'font/woff2', '.woff': 'font/woff' };
const server = createServer(async (req, res) => {
  const p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  try {
    const f = join(dist, p === '/' ? 'index.html' : p);
    res.writeHead(200, { 'content-type': types[extname(f)] || 'application/octet-stream' });
    res.end(await readFile(f));
  } catch { res.writeHead(404); res.end(); }
}).listen(0);
const BASE = process.env.E2E_URL || `http://127.0.0.1:${server.address().port}/index.html`;

const results = [];
const check = (name, ok, info = '') => { results.push({ name, ok: !!ok, info }); console.log(`${ok ? '✓' : '✗'} ${name}${info ? ' — ' + info : ''}`); };

const browser = await puppeteer.launch({ executablePath: process.env.CHROME_PATH || '/usr/bin/google-chrome', args: ['--no-sandbox', '--autoplay-policy=no-user-gesture-required'] });
const page = await browser.newPage();
await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
const errors = [];
page.on('pageerror', (e) => errors.push(e.message));
page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
const cdp = await browser.target().createCDPSession();
await cdp.send('Browser.setDownloadBehavior', { behavior: 'allow', downloadPath: dl, eventsEnabled: true });

// count audio contexts created (no autoplay allowed)
await page.evaluateOnNewDocument(() => {
  window.__audioCtx = 0;
  const A = window.AudioContext;
  window.AudioContext = class extends A { constructor(...a) { super(...a); window.__audioCtx++; } };
});

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const go = async (hash) => { await page.evaluate((h) => { window.location.hash = h; }, hash); await sleep(450); };
const shot = (n) => page.screenshot({ path: join(shots, n + '.png') });
const text = () => page.evaluate(() => document.body.innerText);
const noOverflow = () => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1);
const typeIn = async (sel, txt) => { await page.focus(sel); await page.keyboard.type(txt, { delay: 2 }); };
const clickTest = async (id) => { await page.click(`[data-testid="${id}"]`); await sleep(350); };

await page.goto(BASE, { waitUntil: 'networkidle0' });
await page.evaluate(() => localStorage.clear());
await page.reload({ waitUntil: 'networkidle0' });
await sleep(600);

// 1. Opening screen — the plain link opens on Settings (teacher); the cover is one tap away
check('Plain link (no ?s=) opens on Settings', (await page.evaluate(() => window.location.hash)) === '#/settings' && (await text()).includes('التخصيص والإعدادات'));
check('Student-link button on Settings', !!(await page.$('[data-testid="copy-student-link"]')));
await go('/');
let t = await text();
check('Empty name → no dedication line on the cover', !(await page.$('[data-testid="home-name"]')) && !t.includes('إهداء خاص إلى'));
check('Back-to-course button links to the Umrah course', (await page.$eval('[data-testid="back-to-course"]', (e) => e.href)) === 'https://saraessam242.github.io/umrah-journey/');
check('Opening screen: Arabic title', t.includes('من مكة إلى قلبي'));
check('Opening screen: My Umrah Journal', /My Umrah Journal/i.test(t));
check('Opening screen: subtitle', t.includes('رحلتي الإيمانية في شهر رجب'));
check('Opening screen: teacher + academy defaults', t.includes('Teacher Sara Essam') && t.includes('Cordoba World Academy') && !/Cordoba Academy/.test(t));
check('Opening screen: begin button (AR + EN)', t.includes('ابدئي رحلتك') && t.includes('Begin My Journey'));
check('Arabic RTL by default', (await page.evaluate(() => document.querySelector('.app').dir)) === 'rtl');
check('Home fits phone width', await noOverflow());
check('No audio on load', (await page.evaluate(() => window.__audioCtx)) === 0);
await shot('01-home-ar');

// 2. Personalization
await go('/settings');
await typeIn('[data-setting="studentName"]', 'مريم');
await clickTest('save-settings');
await go('/');
t = await text();
check('Student name on cover (dedication line appears with the name)', (await page.$eval('[data-testid="home-name"]', (e) => e.innerText)).includes('مريم') && (await text()).includes('إهداء خاص إلى'));
await shot('02-home-named');

// 3. Begin → dedication shows name
await clickTest('begin');
await sleep(300);
t = await text();
check('Begin opens dedication', t.includes('أسأل الله أن يجعل رحلتك'));
check('Name in dedication', t.includes('إلى') && t.includes('مريم'));
check('Progress indicator', /القسم 1 من \d+/.test(t));
check('Section screen fits phone width', await noOverflow());
check('No audio after clicks while sound off', (await page.evaluate(() => window.__audioCtx)) === 0);
await shot('03-dedication');

// 4. Next / previous buttons
await clickTest('next');
check('Next button → "This journal is yours"', (await text()).includes('هذا الدفتر لكِ'));
await clickTest('next');
check('Next button → "Before I begin"', (await text()).includes('قبل أن أبدأ'));
await clickTest('prev');
check('Previous button works', (await text()).includes('هذا الدفتر لكِ'));
await clickTest('next');

// 5. Writing + autosave
const why = 'لأني أحب الله وأريد أن أقترب منه 🤍';
await typeIn('[data-field="before.why"]', why);
await sleep(1200);
const savedLS = await page.evaluate(() => JSON.parse(localStorage.getItem('makkah-to-my-heart.v1')).entries['before.why']);
check('Autosave to device storage', savedLS === why);
check('Saved status shown', (await page.$eval('[data-testid="save-status"]', (e) => e.innerText)).includes('محفوظ'));
await typeIn('[data-field="before.dua"]', 'اللهم اجعلني من الصالحات');
await clickTest('save');
check('Manual save + confirmation', (await text()).includes('تم الحفظ'));
await shot('04-writing');

// 6. Preservation after navigation
await go('/s/duas');
await typeIn('[data-field="duas.parents"]', 'اللهم احفظ أمي وأبي');
await go('/s/before');
check('Writing kept after navigation', (await page.$eval('[data-field="before.why"]', (e) => e.value)) === why);

// 7. Edit an existing entry
await page.focus('[data-field="before.why"]');
await page.keyboard.press('End');
await page.keyboard.type(' — وأشكره', { delay: 2 });
await sleep(1000);

// 8. Reload (close & reopen)
await page.reload({ waitUntil: 'networkidle0' });
await sleep(700);
const afterReload = await page.$eval('[data-field="before.why"]', (e) => e.value);
check('Writing kept after closing/reopening', afterReload === why + ' — وأشكره');
check('Edited entry saved', afterReload.endsWith('وأشكره'));

// 9. Open any section in any order via the menu
await clickTest('menu');
await clickTest('nav-day3');
t = await text();
check('Menu opens any section (Day 3)', t.includes('بداية جديدة'));
await typeIn('[data-testid="day-title"]', 'يوم الطواف');
await typeIn('[data-field="day3.best"]', 'رأيت الكعبة لأول مرة وشعرت بسكينة كبيرة.');
await typeIn('[data-field="day3.grateful"]', '١. الحمد لله على الوصول\n٢. على أهلي');
await sleep(900);
check('Custom day title shown', (await page.$eval('.s-title', (e) => e.innerText)) === 'يوم الطواف');

// 10. Photo
const [fc] = await Promise.all([page.waitForFileChooser(), page.click('.photos .ghost-btn')]);
await fc.accept(['/tmp/fx/photo1.jpg']);
await sleep(1500);
const nPhotos = await page.$$eval('.thumb img', (els) => els.length);
check('Photo added to a day', nPhotos === 1);
await shot('05-day3');

// 11. Memories
await go('/s/memories');
await clickTest('add-memory');
await typeIn('[data-testid="memory-text"]', 'صلاة الفجر في الحرم مع أمي.');
const [fc2] = await Promise.all([page.waitForFileChooser(), page.click('.memory-card .text-btn')]);
await fc2.accept(['/tmp/fx/photo2.jpg']);
await sleep(1500);
check('Memory with photo', (await page.$$eval('.memory-card .mem-img', (e) => e.length)) === 1);
await typeIn('[data-field="memories.story"]', 'أجمل ذكرى: النظر إلى الكعبة بعد صلاة العشاء.');
await sleep(900);
await shot('06-memories');

// 12. Language switch never alters writing
await clickTest('lang-toggle');
await sleep(400);
t = await text();
check('English interface', t.includes('My Favourite Makkah Memory') || t.includes('My Makkah Memories'));
check('English is LTR', (await page.evaluate(() => document.querySelector('.app').dir)) === 'ltr');
check('Writing unchanged after switching language', (await page.$eval('[data-field="memories.story"]', (e) => e.value)).startsWith('أجمل ذكرى'));
await go('/s/rajab');
t = await text();
check('EN: verse kept in Arabic + translation + reference', t.includes('فَلَا تَظْلِمُوا فِيهِنَّ أَنْفُسَكُمْ') && t.includes('So do not wrong yourselves during them') && t.includes('9:36'));
await go('/s/noor');
t = await text();
check('EN: hadith Arabic + translation + sources', t.includes('العمرة إلى العمرة كفارة لما بينهما') && /expiation/.test(t) && t.includes('1773') && t.includes('1349'));
await go('/s/closing');
check('EN: name in closing message', (await text()).includes('Dear') && (await text()).includes('مريم'));
await shot('07-closing-en');
await go('/s/before');
check('EN: prompts translated', (await text()).includes('Why am I going to the House of Allah?'));
check('EN fits phone width', await noOverflow());
await clickTest('lang-toggle');
await sleep(300);
check('Back to Arabic, writing intact', (await page.$eval('[data-field="before.why"]', (e) => e.value)).endsWith('وأشكره'));

// 13. Sound controls
await go('/settings');
check('Sound off by default', (await page.$eval('[data-testid="sound-toggle"]', (e) => e.getAttribute('aria-pressed'))) === 'false');
check('Volume disabled while sound is off', await page.$eval('[data-testid="volume"]', (e) => e.disabled));
check('Still no audio context', (await page.evaluate(() => window.__audioCtx)) === 0);
await clickTest('sound-on');
check('Sound can be enabled', (await page.$eval('[data-testid="sound-toggle"]', (e) => e.getAttribute('aria-pressed'))) === 'true');
await page.$eval('[data-testid="volume"]', (e) => { const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set; set.call(e, '0.3'); e.dispatchEvent(new Event('input', { bubbles: true })); });
await sleep(300);
await go('/s/intention');
await clickTest('next');
check('Sound plays only after user action', (await page.evaluate(() => window.__audioCtx)) >= 1);
check('Volume saved', (await page.evaluate(() => JSON.parse(localStorage.getItem('makkah-to-my-heart.v1')).settings.volume)) === 0.3);
await clickTest('sound-toggle');
check('Sound can be muted from the top bar', (await page.$eval('[data-testid="sound-toggle"]', (e) => e.getAttribute('aria-pressed'))) === 'false');

// 14. Privacy text
await go('/privacy');
t = await text();
check('Privacy explanation (device only, no cloud)', t.includes('هذا الجهاز') && t.includes('لا توجد مزامنة سحابية'));
await shot('08-privacy');

// 15. Backup download
await clickTest('backup');
await sleep(1200);
let files = await readdir(dl);
const backupFile = files.find((f) => f.endsWith('.json'));
check('Backup file downloaded', !!backupFile, backupFile);

// 16. PDF export (direct download) with real writing
await go('/export');
await clickTest('mode-full');
await clickTest('export-download');
await page.waitForFunction(() => window.__lastExport, { timeout: 180000 });
const ex = await page.evaluate(() => window.__lastExport);
await sleep(1500);
files = await readdir(dl);
const pdfFile = files.find((f) => f.endsWith('.pdf'));
const pdfSize = pdfFile ? (await stat(join(dl, pdfFile))).size : 0;
check('PDF downloaded (complete journal)', !!pdfFile && pdfSize > 100000, `${ex.pages} pages, ${(pdfSize / 1048576).toFixed(1)} MB`);
await shot('09-export');

await clickTest('mode-days');
await page.evaluate(() => { window.__lastExport = null; });
await clickTest('export-download');
await page.waitForFunction(() => window.__lastExport, { timeout: 180000 });
const ex2 = await page.evaluate(() => window.__lastExport);
check('PDF export: daily entries only', ex2.pages >= 3 && ex2.pages < ex.pages, `${ex2.pages} pages`);
await sleep(1200);

// 17. Print / Save-as-PDF view contains the actual writing (vector text)
await go('/print?mode=full&lang=ar&photos=1');
await page.waitForFunction(() => document.body.dataset.ready === '1', { timeout: 60000 });
await sleep(500);
t = await text();
check('Print view contains her writing', t.includes('لأني أحب الله') && t.includes('رأيت الكعبة لأول مرة') && t.includes('يوم الطواف'));
check('Print view has her photos', (await page.$$eval('.page .photo img', (e) => e.length)) >= 2);
await page.pdf({ path: join(shots, 'print-full-ar.pdf'), preferCSSPageSize: true, printBackground: true });
const nPages = await page.$$eval('.page', (e) => e.length);
const clipped = await page.evaluate(() => [...document.querySelectorAll('.page-inner')].filter((el) => el.scrollHeight > el.clientHeight + 2).length);
check('No clipped content on any page', clipped === 0, `${nPages} pages`);

await go('/print?mode=full&lang=en&photos=1');
await page.waitForFunction(() => document.body.dataset.ready === '1', { timeout: 60000 });
await sleep(500);
await page.pdf({ path: join(shots, 'print-full-en.pdf'), preferCSSPageSize: true, printBackground: true });
check('English PDF view renders', (await text()).includes('From Makkah to My Heart'));

// 18. Delete with confirmation
await go('/privacy');
await clickTest('delete-writing');
check('Delete needs typed confirmation', await page.$eval('[data-testid="confirm-yes"]', (e) => e.disabled));
await clickTest('confirm-cancel');
let st = await page.evaluate(() => JSON.parse(localStorage.getItem('makkah-to-my-heart.v1')));
check('Cancel keeps writing', !!st.entries['before.why']);
await clickTest('delete-writing');
await typeIn('[data-testid="confirm-input"]', 'حذف');
await clickTest('confirm-yes');
await sleep(500);
st = await page.evaluate(() => JSON.parse(localStorage.getItem('makkah-to-my-heart.v1')));
check('Delete writing works, keeps name', Object.keys(st.entries).length === 0 && st.memories.length === 0 && st.settings.studentName === 'مريم');

// 19. Restore backup
const [fc3] = await Promise.all([page.waitForFileChooser(), page.evaluate(() => document.querySelector('[data-testid="restore-input"]').click())]);
page.once('dialog', (d) => d.accept());
await fc3.accept([join(dl, backupFile)]);
await sleep(1500);
st = await page.evaluate(() => JSON.parse(localStorage.getItem('makkah-to-my-heart.v1')));
check('Backup restore brings writing back', (st.entries['before.why'] || '').startsWith('لأني'));

// 20. Delete everything
await clickTest('delete-all');
await typeIn('[data-testid="confirm-input"]', 'حذف');
await clickTest('confirm-yes');
await sleep(500);
check('Delete everything', (await page.evaluate(() => localStorage.getItem('makkah-to-my-heart.v1'))) === null);

// 20b. Student link (?s=) — carries every setting, opens on the cover
await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
await go('/settings');
await page.$eval('[data-setting="studentName"]', (e) => e.select());
await page.keyboard.type('مريم', { delay: 2 });
await page.$eval('[data-setting="teacherName"]', (e) => e.select());
await page.keyboard.type('الأستاذة سارة', { delay: 2 });
await page.$eval('[data-setting="travelDate"]', (e) => e.select());
await page.keyboard.type('١٠ رجب ١٤٤٨', { delay: 2 });
await page.$eval('[data-setting="teacherPin"]', (e) => e.select());
await page.keyboard.type('1357', { delay: 2 });
await clickTest('copy-student-link');
const link = await page.$eval('[data-testid="student-link"]', (e) => e.value);
const code = new URL(link.replace('#/?', '?')).searchParams.get('s');
const packed = JSON.parse(Buffer.from(code.replace(/-/g, '+').replace(/_/g, '/'), 'base64').toString('utf8'));
check('Student link format #/?s=<base64 JSON>', /#\/\?s=[A-Za-z0-9_-]+$/.test(link), link.slice(0, 80));
check('Link carries all settings', packed.studentName === 'مريم' && packed.teacherName === 'الأستاذة سارة' && packed.academyName === 'Cordoba World Academy' && packed.travelDate === '١٠ رجب ١٤٤٨' && packed.teacherPin === '1357' && 'lang' in packed && 'sound' in packed && 'volume' in packed, JSON.stringify(packed));
// open the link on a "new device"
const ctx2 = await browser.createBrowserContext();
const sp = await ctx2.newPage();
await sp.setViewport({ width: 360, height: 780, isMobile: true, hasTouch: true });
sp.on('pageerror', (e) => errors.push(e.message));
const local = link.replace(/^.*#/, BASE.replace(/#.*$/, '') + '#');
await sp.goto(local, { waitUntil: 'networkidle0' }); await sleep(500);
let st2 = await sp.evaluate(() => document.body.innerText);
check('Student link opens straight on the cover', (await sp.evaluate(() => window.location.hash)) === '#/' && !!(await sp.$('[data-testid="begin"]')));
check('Cover uses the link values', st2.includes('مريم') && st2.includes('الأستاذة سارة') && st2.includes('Cordoba World Academy'));
const saved2 = await sp.evaluate(() => JSON.parse(localStorage.getItem('makkah-to-my-heart.v1')).settings);
check('Link values saved on the device', saved2.studentName === 'مريم' && saved2.travelDate === '١٠ رجب ١٤٤٨');
await sp.reload({ waitUntil: 'networkidle0' }); await sleep(400);
check('After reload: still the cover, still the values', (await sp.evaluate(() => window.location.hash)) === '#/' && (await sp.evaluate(() => document.body.innerText)).includes('مريم'));
await sp.click('[data-testid="menu"]'); await sleep(300);
check('Student mode: Settings not in the menu', !(await sp.$('[data-testid="nav-settings"]')) && !!(await sp.$('[data-testid="nav-course"]')));
await sp.keyboard.press('Escape'); await sleep(200);
check('Student mode: small settings icon', !!(await sp.$('[data-testid="settings-icon"]')));
await sp.click('[data-testid="settings-icon"]'); await sleep(400);
check('Settings locked by the teacher code', !!(await sp.$('[data-testid="pin-gate"]')) && !(await sp.$('[data-setting="studentName"]')));
await sp.type('[data-testid="pin-input"]', '0000'); await sp.click('[data-testid="pin-open"]'); await sleep(250);
check('Wrong code is refused', !!(await sp.$('[data-testid="pin-gate"]')) && (await sp.evaluate(() => document.body.innerText)).includes('الرمز غير صحيح'));
await sp.$eval('[data-testid="pin-input"]', (e) => e.select()); await sp.type('[data-testid="pin-input"]', '1357'); await sp.click('[data-testid="pin-open"]'); await sleep(300);
check('Right code opens Settings', !!(await sp.$('[data-setting="studentName"]')));
// broken / partial links fall back to the saved settings
for (const bad of ['%%%', 'bm90IGpzb24', 'eyJzdHVkZW50TmFtZSI6', 'W10']) {
  await sp.goto('about:blank');
  await sp.goto(BASE.replace(/#.*$/, '') + '#/?s=' + bad, { waitUntil: 'networkidle0' }); await sleep(350);
  const s3 = await sp.evaluate(() => JSON.parse(localStorage.getItem('makkah-to-my-heart.v1')).settings);
  check(`Broken link "${bad}" keeps saved settings, page works`, s3.studentName === 'مريم' && !!(await sp.$('.app')));
}
// a partial link only changes what it carries
const part = Buffer.from(JSON.stringify({ studentName: 'فاطمة' })).toString('base64');
await sp.evaluate((p) => { window.location.hash = '/?s=' + p; }, part); await sleep(400);
check('Link opened in an already-open tab is applied too', (await sp.evaluate(() => document.body.innerText)).includes('فاطمة') && (await sp.evaluate(() => window.location.hash)) === '#/');
const s4 = await sp.evaluate(() => JSON.parse(localStorage.getItem('makkah-to-my-heart.v1')).settings);
check('Partial link updates its field and keeps the rest', s4.studentName === 'فاطمة' && s4.travelDate === '١٠ رجب ١٤٤٨', JSON.stringify(s4));
// renamed academy migrates
await sp.evaluate(() => { const s = JSON.parse(localStorage.getItem('makkah-to-my-heart.v1')); s.settings.academyName = 'Cordoba Academy'; localStorage.setItem('makkah-to-my-heart.v1', JSON.stringify(s)); });
await sp.reload({ waitUntil: 'networkidle0' }); await sleep(300);
check('Saved "Cordoba Academy" becomes "Cordoba World Academy"', (await sp.evaluate(() => document.body.innerText)).includes('Cordoba World Academy'));
// every screen at 360 / 390 / 1280 px: no sideways scroll, no overlapping text
const overlaps = (pg) => pg.evaluate(() => {
  const nodes = [];
  const w = document.createTreeWalker(document.querySelector('.app') || document.body, NodeFilter.SHOW_TEXT);
  while (w.nextNode()) {
    const n = w.currentNode; if (!n.textContent.trim()) continue;
    const el = n.parentElement; if (el.closest('svg, .drawer-wrap, .toast, .export-stage')) continue;
    const r = document.createRange(); r.selectNodeContents(n);
    for (const b of r.getClientRects()) if (b.width > 1 && b.height > 1) nodes.push({ b, el });
  }
  const bad = [];
  for (let i = 0; i < nodes.length; i++) for (let j = i + 1; j < nodes.length; j++) {
    const a = nodes[i].b, c = nodes[j].b;
    const ox = Math.min(a.right, c.right) - Math.max(a.left, c.left), oy = Math.min(a.bottom, c.bottom) - Math.max(a.top, c.top);
    if (ox > 3 && oy > Math.min(a.height, c.height) * 0.4 && nodes[i].el !== nodes[j].el) bad.push(`${nodes[i].el.className || nodes[i].el.tagName}/${nodes[j].el.className || nodes[j].el.tagName}`);
  }
  return bad;
});
for (const w of [360, 390, 1280]) {
  await sp.setViewport({ width: w, height: 820 });
  for (const lng of ['ar', 'en']) {
    await sp.evaluate((l) => { const s = JSON.parse(localStorage.getItem('makkah-to-my-heart.v1')); s.settings.lang = l; localStorage.setItem('makkah-to-my-heart.v1', JSON.stringify(s)); }, lng);
    for (const h of ['/', '/settings', '/privacy', '/export', '/s/dedication', '/s/before', '/s/day1', '/s/memories', '/s/closing']) {
      await sp.goto(BASE.replace(/#.*$/, '') + '#' + h, { waitUntil: 'networkidle0' }); await sleep(250);
      const ox = await sp.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      const ov = await overlaps(sp);
      check(`${w}px ${lng} ${h}: no overlap, no sideways scroll`, ox <= 1 && ov.length === 0, (ox > 1 ? `overflow ${ox} ` : '') + ov.slice(0, 3).join(' | '));
    }
  }
}
await sp.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true });
await sp.goto(BASE.replace(/#.*$/, '') + '#/', { waitUntil: 'networkidle0' }); await sleep(400);
await sp.screenshot({ path: join(shots, 'final-mobile-cover.png') });
await sp.setViewport({ width: 1280, height: 860 });
await sp.goto(BASE.replace(/#.*$/, '') + '#/', { waitUntil: 'networkidle0' }); await sleep(400);
await sp.screenshot({ path: join(shots, 'final-laptop-cover.png') });
await ctx2.close();

// 21. Tablet / desktop widths
for (const w of [768, 1280]) {
  await page.setViewport({ width: w, height: 900 });
  await go('/s/before');
  check(`Layout OK at ${w}px`, await noOverflow());
}
check('No JavaScript errors', errors.length === 0, errors.slice(0, 3).join(' | '));

await browser.close();
server.close();
const failed = results.filter((r) => !r.ok);
console.log(`\n${results.length - failed.length}/${results.length} checks passed`);
await (await import('node:fs/promises')).writeFile(join(shots, 'results.json'), JSON.stringify(results, null, 1));
process.exit(failed.length ? 1 : 0);
