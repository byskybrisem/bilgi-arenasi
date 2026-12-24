// Bütün ekranları gezip gerçek görüntü alır, bir turu bitirir. Kullanım: node gez.mjs [ekran] [ölçek]
import { ac, soruyuOku, cevapla } from './ortak.mjs';
const e = process.argv[2] ?? 'promax', o = await ac('webkit', e, { olcek: +(process.argv[3] ?? 1.5) }), { p } = o; await p.waitForTimeout(1200); await o.foto(e + '-ana');
await p.getByRole('button', { name: 'Karışık tur oyna' }).click(); const al = new Set();
for (let i = 0; i < 10; i++) {
  const q = await soruyuOku(p); if (!q.id) { console.log('SORU BULUNAMADI', JSON.stringify(q)); break; }
  if (!al.has(q.t) && i !== 2 && i !== 3) { await p.waitForTimeout(700); await o.foto(`${e}-soru-${q.t}`); al.add(q.t); }
  const dogru = i !== 3; await cevapla(p, q, dogru); await p.waitForTimeout(500);
  if (i === 2 || i === 3) await o.foto(`${e}-${dogru ? 'dogru' : 'yanlis'}`);
  // Doğru cevapta oyun 1,3 sn sonra kendiliğinden ilerler; görüntü almak uzun sürdüyse düğme artık yoktur.
  await p.getByRole('button', { name: i === 9 ? 'Sonucu gör' : 'Devam' }).click({ timeout: 900 }).catch(() => {}); await p.waitForTimeout(150);
}
await p.getByText('Tekrar oyna').waitFor({ timeout: 8000 }); await p.waitForTimeout(1500); await o.foto(e + '-sonuc');
await p.getByRole('button', { name: 'Ana ekran' }).click(); await p.getByRole('tab', { name: 'Sıralama' }).click(); await p.waitForTimeout(900); await o.foto(e + '-lig');
await p.getByRole('tab', { name: 'Ben' }).click(); await p.waitForTimeout(900); await o.foto(e + '-ben'); console.log('hatalar', o.hatalar); await o.kapat();
