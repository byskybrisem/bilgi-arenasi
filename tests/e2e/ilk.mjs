import { ac, soruyuOku, cevapla } from './ortak.mjs';
for (const ekran of ['promax', 'se']) {
  const o = await ac('webkit', ekran); const { p } = o; await o.foto(`${ekran}-1-ana`);
  await p.getByRole('button', { name: 'Karışık tur oyna' }).click();
  for (let i = 0; i < 10; i++) {
    const q = await soruyuOku(p); if (!q.id) { console.log('bulunamadı', q); break; }
    await p.waitForTimeout(700); if (i < 4 || q.t !== 'coktan') await o.foto(`${ekran}-2-soru${i}-${q.t}`);
    await cevapla(p, q, i % 4 !== 2); await p.waitForTimeout(350); if (i < 3 || q.t === 'sira') await o.foto(`${ekran}-3-cevap${i}`);
    await p.getByRole('button', { name: /Devam|Sonucu gör/ }).click(); await p.waitForTimeout(i === 9 ? 1300 : 300);
  }
  await o.foto(`${ekran}-4-sonuc`); await p.getByRole('button', { name: 'Ana ekran' }).click();
  await p.getByRole('tab', { name: 'Sıralama' }).click(); await p.waitForTimeout(300); await o.foto(`${ekran}-5-lig`);
  await p.getByRole('tab', { name: 'Ben' }).click(); await p.waitForTimeout(300); await o.foto(`${ekran}-6-ben`);
  console.log(ekran, 'hatalar', o.hatalar); await o.kapat();
}
