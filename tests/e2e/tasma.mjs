// Bankadaki her soru, açıklama ve seçenek gerçek ekranda ölçülür: panodan taşan var mı? node tasma.mjs [ekran]
import { ac, banka, soruyuOku, cevapla } from './ortak.mjs';
const e = process.argv[2] ?? 'promax', o = await ac('webkit', e, { olcek: 1, az: true }), { p } = o, h = p.viewportSize().height, dar = h < 700;
await p.getByRole('button', { name: 'Karışık tur oyna' }).click(); let q = await soruyuOku(p);
while (q.t !== 'coktan') { await cevapla(p, q); await p.waitForTimeout(300); await p.getByRole('button', { name: 'Devam' }).click(); q = await soruyuOku(p); }
const olc = (l, tur, dar) => { // panonun içerik alanı, metnin kendisinden kısa kalıyor mu?
  const b = document.querySelector('[role=heading]'), kap = b.parentElement, r = [], eski = b.innerText;
  for (const q of l) { b.textContent = q.s; const u = q.s.length, f = (u > 125 ? 20 : u > 85 ? 22 : u > 50 ? 25 : 28) - (dar ? 3 : 0); b.style.fontSize = f + 'px'; b.style.lineHeight = Math.round(f * 1.25) + 'px'; const ek = q.t === 'sira' ? 28 : 0, ic = b.offsetHeight + ek + 12; if (ic > kap.offsetHeight) r.push([q.id, ic, kap.offsetHeight]); }
  b.textContent = eski; return r; };
const s1 = await p.evaluate(`(${olc})(${JSON.stringify(banka.sorular.filter((q) => !q.g).map(({ id, s, t }) => ({ id, s, t })))}, 's', ${dar})`);
const s2 = await p.evaluate((l) => { const k = document.querySelector('[data-testid=secenek-0]'), y = [...k.querySelectorAll('div')].filter((x) => x.children.length === 0 && x.innerText.trim()).pop(), r = []; for (const x of l) { y.style.webkitLineClamp = 'unset'; const f = x.length > 34 ? 17 : 20; y.style.fontSize = f + 'px'; y.style.lineHeight = Math.round(f * 1.25) + 'px'; y.textContent = x; if (y.offsetHeight > k.clientHeight || y.offsetHeight > f * 1.25 * 2 + 2) r.push(x); } return r; }, [...new Set(banka.sorular.flatMap((q) => [].concat(q.d, q.y)))]);
q = await soruyuOku(p).catch(() => null); if (!q?.id) { console.log('okunamadı'); }
await p.locator('[data-testid=secenek-0]').click(); await p.waitForTimeout(400);
const s3 = await p.evaluate(({ l, dar }) => { const b = [...document.querySelectorAll('div')].filter((x) => x.children.length === 0 && l.some((q) => q.a === x.innerText)).pop(); if (!b) return 'açıklama yok'; const kap = b.parentElement, diger = [...kap.children].filter((x) => x !== b).reduce((a, x) => a + x.offsetHeight + parseFloat(getComputedStyle(x).marginTop), 0) + (dar ? 8 : 14) + 12, r = []; const ek = kap.children.length < 3 ? 23 : 0; for (const q of l) { b.textContent = q.a; if (b.offsetHeight + diger + ek > kap.offsetHeight) r.push([q.id, b.offsetHeight + diger + ek, kap.offsetHeight]); } return r; }, { l: banka.sorular.map(({ id, a }) => ({ id, a })), dar });
console.log(e, 'soru taşan', s1.length, JSON.stringify(s1.slice(0, 6)), 'seçenek', s2.length, JSON.stringify(s2.slice(0, 8)), 'açıklama', s3.length, JSON.stringify(s3.slice(0, 6)), o.hatalar); await o.kapat();
