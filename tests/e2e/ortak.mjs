import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
import * as pw from 'playwright';
export const WEB = process.env.WEB ?? '/web', SS = process.env.SS ?? '/ss';
export const banka = JSON.parse(fs.readFileSync(process.env.BANKA ?? '/app/content/banka.tr.json', 'utf8'));
const tip = { '.html': 'text/html', '.js': 'text/javascript', '.ttf': 'font/ttf', '.json': 'application/json' };
export const sunucu = () => new Promise((r) => { const s = http.createServer((q, c) => { let f = path.join(WEB, decodeURIComponent(q.url.split('?')[0])); if (process.env.ALT && !q.url.startsWith('/alt/')) { c.statusCode = 404; return c.end(); } if (process.env.ALT) f = path.join(WEB, decodeURIComponent(q.url.split('?')[0]).slice(4)); if (path.extname(f) && !fs.existsSync(f)) { c.statusCode = 404; return c.end(); } if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) f = path.join(WEB, 'index.html'); c.setHeader('content-type', tip[path.extname(f)] ?? 'application/octet-stream'); c.setHeader('cache-control', 'max-age=3600'); fs.createReadStream(f).pipe(c); }).listen(0, () => r({ url: `http://127.0.0.1:${s.address().port}/`, kapat: () => s.close() })); });
export const EKRAN = { promax: { width: 440, height: 956 }, normal: { width: 393, height: 852 }, se: { width: 375, height: 667 }, safari: { width: 440, height: 800 }, mini: { width: 375, height: 812 } };
export async function ac(motor = 'webkit', ekran = 'promax', ek = {}) {
  const s = await sunucu(), b = await pw[motor].launch(), c = await b.newContext({ viewport: EKRAN[ekran] ?? EKRAN.promax, deviceScaleFactor: ek.olcek ?? 2, hasTouch: true, reducedMotion: ek.az ? 'reduce' : 'no-preference', locale: 'tr-TR', timezoneId: ek.saat ?? 'Europe/Istanbul' });
  const p = await c.newPage(), hatalar = []; const dusen = new Set(); p.on('requestfailed', (r) => dusen.add(r.url().split('/').pop())); p.on('pageerror', (e) => hatalar.push('sayfa: ' + e.message)); p.on('console', (m) => m.type() === 'error' && hatalar.push('konsol: ' + m.text().slice(0, 300)));
  if (ek.kayit) await p.addInitScript((k) => { if (!localStorage.getItem('__k')) { for (const [a, v] of Object.entries(k)) localStorage.setItem(a, v); localStorage.setItem('__k', '1'); } }, ek.kayit);
  await p.goto(s.url + (process.env.ALT ? 'alt/' : '')); await p.getByText('Oyna', { exact: true }).first().waitFor({ timeout: 20000 }); await p.waitForTimeout(400);
  return { p, c, hatalar, dusen, foto: (ad) => p.screenshot({ path: `${SS}/${ad}.png` }), kapat: async () => { await b.close(); s.kapat(); } };
}
const kisa = (m) => m.replace(/\s+/g, ' ').trim();
/** Ekrandaki soruyu bankada bulur (harita/bayrak sorularında seçenek kümesinden). */
export async function soruyuOku(p) {
  await p.waitForFunction(() => document.querySelectorAll('[data-testid^=secenek-]').length >= 4 && [...document.querySelectorAll('[role=heading]')].some((h) => h.innerText.trim()), null, { timeout: 12000 });
  const met = kisa(await p.locator('[role=heading]').first().innerText());
  const dug = (await p.locator('[role=button],button').evaluateAll((l) => l.map((x) => x.getAttribute('aria-label')))).filter(Boolean);
  return banka.sorular.find((q) => kisa(q.s) === met && [].concat(q.d, q.y).every((o) => dug.includes(o))) ?? { met, dug };
}
export async function cevapla(p, q, dogru = true) {
  const bas = (x) => p.getByRole('button', { name: x, exact: true }).first().click();
  if (q.t === 'sira') { const l = dogru ? q.d : [q.d[1], q.d[0], q.d[2], q.d[3]]; for (const x of l.slice(0, 3)) { await bas(x); await p.waitForTimeout(60); } await p.getByRole('button', { name: 'Sıralamayı onayla' }).click(); }
  else await bas(dogru ? q.d : q.y[0]);
}
