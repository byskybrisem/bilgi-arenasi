// Temel akışlar: günlük tek hak + yarım kalan tur, internetsiz oyun, yeniden açılış, joker, zorluk, favori, yanlış tekrarı, sıfırlama. node akis.mjs [1|2|3]
import { ac, soruyuOku, cevapla } from './ortak.mjs';
const bolum = process.argv[2] ?? '1', o = await ac('webkit', 'promax', { olcek: 1, az: true }), { p, c } = o; let n = 0, k = 0;
const bak = (ad, x) => { n++; if (!x) k++; console.log(x ? 'ok ' : 'KALDI', ad); }, dug = (x) => p.getByRole('button', { name: x }), yazi = () => p.locator('body').innerText();
const oyna = async (kac, son = true, dogru = () => true) => { for (let i = 0; i < kac; i++) { const q = await soruyuOku(p); if (!q.id) throw Error('soru yok ' + JSON.stringify(q)); await cevapla(p, q, dogru(i)); await p.waitForTimeout(150); await dug(son && i === kac - 1 ? 'Sonucu gör' : 'Devam').click(); await p.waitForTimeout(120); } };
const ana = async () => { await dug('Ana ekran').click(); await p.waitForTimeout(200); };
if (bolum === '1') {
  await dug(/^Günün onu/).click(); await oyna(3, false); await soruyuOku(p); const once = (await p.getByRole('heading').first().innerText());
  await p.reload(); await dug(/^Günün onu/).waitFor(); await p.waitForTimeout(500); bak('yarım kalan günlük işaretli', (await yazi()).includes('Yarım kaldı'));
  await dug(/^Günün onu/).click(); await soruyuOku(p); const et = await p.locator('[aria-label^="Soru "]').first().getAttribute('aria-label'); bak('kaldığı yerden sürdü, açık soru boş sayıldı: ' + et, et === 'Soru 5 / 10' && (await p.getByRole('heading').first().innerText()) !== once);
  await oyna(6); await p.waitForTimeout(400); let y = await yazi(); bak('günlük sonuç 9/10', y.includes('9/10')); bak('günlükte tekrar düğmesi yok', !(await dug('Tekrar oyna').count()));
  await ana(); bak('oynandı ve sayaç görünüyor', /Yenisine/.test(await yazi())); await dug(/^Günün onu/).click(); await p.waitForTimeout(400); bak('ikinci hak yok, sıralama açılıyor', (await yazi()).includes('Bu telefondaki puanın'));
  await p.reload(); await dug(/^Günün onu/).waitFor(); await p.waitForTimeout(400); bak('yeniden açılınca da oynanmış', /Yenisine/.test(await yazi()));
} else if (bolum === '2') {
  await c.setOffline(true); await dug('Karışık tur oyna').click(); const q = await soruyuOku(p); if (q.t !== 'sira') { await dug(/Yarıla/).click(); await p.waitForTimeout(200); const s = await p.locator('[data-testid^=secenek-]').evaluateAll((l) => l.filter((x) => x.disabled || x.getAttribute('aria-disabled') === 'true').length); bak('yarıla iki yanlışı kapattı: ' + s, s === 2); }
  await oyna(10, true, (i) => i % 4 !== 1); await p.waitForTimeout(300); bak('internetsiz tur bitti', (await yazi()).includes('7/10')); await p.getByRole('switch', { name: 'Favoriye ekle' }).first().click();
  await dug('Tekrar oyna').click(); await oyna(10); bak('tek dokunuşla ikinci tur', (await yazi()).includes('10/10')); await ana(); await c.setOffline(false);
  await p.reload(); await p.getByRole('tab', { name: 'Ben' }).waitFor(); await p.getByRole('tab', { name: 'Ben' }).click(); await p.waitForTimeout(400); const y = await yazi(); bak('2 tur, 3 yanlış, 1 favori kalıcı', /2\s*\n?Tur/.test(y) && await dug('Yanlışlarım, 3 soru').count() === 1 && await dug('Favorilerim, 1 soru').count() === 1);
} else {
  await dug('Tarih turu').click(); let q = await soruyuOku(p); bak('kategori turu yalnız tarih', q.k === 'tarih'); await oyna(10, true, (i) => i > 1); bak('kategori turu sıralamada', (await yazi()).includes('Sıralama puanına işlendi')); await ana();
  await p.getByRole('radio', { name: 'Zor' }).click(); await dug('Zor karışık tur oyna').click(); q = await soruyuOku(p); bak('zor tur zorluk 3', q.z === 3); await oyna(10); bak('tek zorluk sıralama dışı', (await yazi()).includes('Tek zorluk turları sıralamaya girmez')); await ana();
  await p.getByRole('tab', { name: 'Ben' }).click(); await dug('Yanlışlarım, 2 soru').click(); await dug('2 soruluk tekrar').click(); await oyna(2); bak('yanlış tekrarı sıralama dışı', (await yazi()).includes('Tekrar turu')); await ana();
  await p.getByRole('tab', { name: 'Ben' }).click(); await dug('İlerlemeyi sıfırla').click(); await dug('Hepsini sil').click(); await p.waitForTimeout(300); bak('sıfırlandı', await dug('Yanlışlarım, 0 soru').count() === 1 || /0\s*\n?Tur/.test(await yazi()));
  await p.getByRole('tab', { name: 'Oyna' }).click(); await dug('Karışık tur oyna').click(); await soruyuOku(p); await dug('Turdan çık').click(); await p.getByRole('button', { name: 'Çık', exact: true }).click(); await p.waitForTimeout(300); bak('turdan çıkınca ana ekran', await dug('Karışık tur oyna').count() === 1);
}
bak('konsol hatası yok ' + o.hatalar.join('|').slice(0, 200), !o.hatalar.length); console.log('düşen istek', [...o.dusen].join(' ')); console.log(`${n - k}/${n} geçti`); await o.kapat(); process.exit(k ? 1 : 0);
