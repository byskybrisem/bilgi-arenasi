import assert from 'node:assert/strict'; import fs from 'node:fs'; import { test } from 'node:test';
import { Depo } from '../src/core/depo'; import { bosDurum, coz, gunSerisi, haftaBasiMs, saatSupheli, turuIsle, type Durum } from '../src/core/durum';
import { bekleyenler, esitle, LIGLER, ligPuani, HAFTALIK_TUR } from '../src/core/lig'; import { enYuksekTur, soruPuani, turuHesapla } from '../src/core/puan';
import { cakisir, DESEN, gunlukSorular, turKur, SURE } from '../src/core/tur'; import { KATEGORILER, type Banka, type Cevap, type Mod, type Soru, type Tur, type Zorluk } from '../src/core/types';
import { gunAnahtari, gunBitimi, haftaAnahtari, haftaBitimi } from '../src/core/zaman'; import { siraDuzelt } from '../src/core/siralama';

// Seçim kuralları içerikten bağımsız sınanır: 700 yapay soru
const yapay: Banka = { surum: 1, dil: 'tr', kaynaklar: [{ ad: 'x', url: 'x', tarih: '' }], sorular: Array.from({ length: 700 }, (_, i): Soru => ({
  id: 'q' + String(i).padStart(4, '0'), k: KATEGORILER[i % 7], z: ([1, 1, 2, 2, 3] as Zorluk[])[Math.floor(i / 7) % 5], t: i % 23 === 0 ? 'sira' : i % 19 === 0 ? 'harita' : 'coktan',
  s: `Yapay soru numarası ${i}?`, d: i % 23 === 0 ? [`a${i}`, `b${i}`, `c${i}`, `e${i}`] : `Doğru${i}x`, y: i % 23 === 0 ? [] : [`Y1-${i}`, `Y2-${i}`, `Y3-${i}`], a: 'x', n: 0, ...(i % 19 === 0 && i % 23 ? { g: 'G' + i } : {}) })) };
const T0 = Date.parse('2026-12-24T12:00:00Z');
const kur = (mod: Mod, id = 'tur-1', ek: Partial<Parameters<typeof turKur>[0]> = {}) => turKur({ banka: yapay, mod, id, simdi: T0, gorulme: {}, haftaBasi: haftaBasiMs(T0), ...ek });
const hepsi = (t: Tur, ms = 1000, dogru: (i: number) => boolean = () => true): Cevap[] => t.sorular.map(({ soru }, i) => ({ soruId: soru.id, secim: dogru(i) ? soru.d : soru.t === 'sira' ? [...(soru.d as string[])].reverse() : soru.y[0], ms, yarila: false }));

test('puan: taban, hız, seri, final çarpanı ve tavan', () => {
  const s = yapay.sorular.find((x) => x.z === 2 && x.t === 'coktan')!, c = (ms: number, ek = {}) => ({ soruId: s.id, secim: s.d, ms, yarila: false, ...ek });
  assert.deepEqual(soruPuani(s, c(1500), 10000, 0, 1), { dogru: true, taban: 150, hiz: 75, seri: 0, toplam: 225, zincir: 1 });
  assert.equal(soruPuani(s, c(0), 10000, 0, 1).toplam, 225, '1,5 sn altı ek kazandırmaz');
  assert.equal(soruPuani(s, c(10000), 10000, 0, 1).hiz, 0); assert.equal(soruPuani(s, c(10001), 10000, 3, 1).toplam, 0, 'süre aşımı');
  assert.equal(soruPuani(s, c(1500, { yarila: true }), 10000, 0, 1).hiz, 0); assert.equal(soruPuani(s, c(1500), 10000, 9, 2).toplam, (150 + 75 + 75) * 2);
  assert.equal(soruPuani(s, c(1500, { secim: s.y[0] }), 10000, 9, 2).zincir, 0); assert.equal(soruPuani(s, c(-5000), 10000, 0, 1).toplam, 225, 'eksi süre avantaj sağlamaz');
});
test('sıralama sorusu: yalnız tam doğru sıra puan alır', () => {
  const s = yapay.sorular.find((x) => x.t === 'sira')!, d = s.d as string[];
  assert.ok(soruPuani(s, { soruId: s.id, secim: d, ms: 5000, yarila: false }, 15000, 0, 1).dogru);
  assert.ok(!soruPuani(s, { soruId: s.id, secim: [d[1], d[0], d[2], d[3]], ms: 5000, yarila: false }, 15000, 0, 1).dogru);
  assert.ok(!soruPuani(s, { soruId: s.id, secim: d.slice(0, 3), ms: 5000, yarila: false }, 15000, 0, 1).dogru);
});
test('her sıralamalı turun tavanı aynı ve kusursuz tur ona eşit', () => {
  for (let i = 0; i < 60; i++) { const t = kur({ tur: 'karisik' }, 'a' + i); assert.equal(turuHesapla(t, hepsi(t), T0).sonuc.puan, enYuksekTur(DESEN)); }
  for (const k of KATEGORILER) { const t = kur({ tur: 'kategori', k }, 'k' + k); assert.equal(turuHesapla(t, hepsi(t), T0).sonuc.puan, enYuksekTur(DESEN)); assert.ok(t.sorular.every((x) => x.soru.k === k)); }
});
test('tur kurma: 10 farklı soru, desen, kategori yayılımı, tür sınırı, çakışma yok', () => {
  for (let i = 0; i < 200; i++) {
    const t = kur({ tur: 'karisik' }, 'r' + i), q = t.sorular.map((x) => x.soru);
    assert.equal(new Set(q.map((x) => x.id)).size, 10); assert.deepEqual(q.map((x) => x.z), [...DESEN]);
    assert.ok(new Set(q.map((x) => x.k)).size >= 6); assert.ok(q.filter((x) => x.t === 'sira').length <= 1); assert.ok(q.filter((x) => x.t === 'harita').length <= 2);
    q.forEach((a, j) => q.slice(j + 1).forEach((b) => assert.ok(!cakisir(a, b))));
    t.sorular.forEach((x) => { assert.equal(new Set(x.secenekler).size, 4); if (x.soru.t === 'sira') assert.notDeepEqual(x.secenekler, x.soru.d); else assert.ok(x.secenekler.includes(x.soru.d as string)); });
  }
});
test('doğru seçeneğin yeri dengeli dağılır', () => {
  const n = [0, 0, 0, 0]; for (let i = 0; i < 400; i++) kur({ tur: 'karisik' }, 'y' + i).sorular.forEach((x) => { if (x.soru.t !== 'sira') n[x.secenekler.indexOf(x.soru.d as string)]++; });
  const top = n.reduce((a, b) => a + b); n.forEach((x) => assert.ok(Math.abs(x / top - 0.25) < 0.03, n.join()));
});
test('önce görülmemiş sorular gelir; hafta içinde çok görülmüş tur sıralamaya girmez', () => {
  const g: Record<string, { son: number; adet: number }> = {}; const gorulen = new Set<string>(); let sayilan = 0;
  for (let i = 0; i < 80; i++) { const t = kur({ tur: 'karisik' }, 's' + i, { gorulme: g }); if (i < 20) { assert.ok(t.siralamali); t.sorular.forEach((x) => assert.ok(!gorulen.has(x.soru.id))); } t.sorular.forEach((x) => { gorulen.add(x.soru.id); g[x.soru.id] = { son: T0 + i, adet: 1 }; }); if (t.siralamali) sayilan++; }
  assert.ok(sayilan < 80 && sayilan >= 60); assert.equal(kur({ tur: 'karisik' }, 'son', { gorulme: g }).neden, 'cok-gorulmus');
});
test('günlük: herkese aynı sorular ve seçenek sırası, günler farklı, bir haftada tekrar yok', () => {
  const a = kur({ tur: 'gunluk', gun: '2026-12-24' }, 'x1'), b = kur({ tur: 'gunluk', gun: '2026-12-24' }, 'baska', { gorulme: { q0001: { son: T0, adet: 9 } } });
  assert.deepEqual(a.sorular, b.sorular); const g: string[][] = [];
  for (let i = 0; i < 120; i++) { const q = gunlukSorular(yapay, gunAnahtari(T0 + i * 864e5)); assert.equal(q.length, 10); assert.deepEqual(q.map((x) => x.z), [...DESEN]); if (i % 70 >= 7) q.forEach((x) => assert.ok(!g.slice(-6).flat().includes(x.id), x.id + ' gün ' + i)); g.push(q.map((x) => x.id)); }
  assert.equal(kur({ tur: 'gunluk', gun: '2026-12-24' }, 'z', { gunlukOynandi: true }).siralamali, false);
});
test('zaman: lig sınırları Türkiye saatine göre', () => {
  assert.equal(gunAnahtari(Date.parse('2026-12-24T20:59:59Z')), '2026-12-24'); assert.equal(gunAnahtari(Date.parse('2026-12-24T21:00:00Z')), '2026-12-25');
  assert.equal(haftaAnahtari(Date.parse('2026-12-27T20:59:00Z')), 'H2026-12-21'); assert.equal(haftaAnahtari(Date.parse('2026-12-27T21:00:00Z')), 'H2026-12-28');
  assert.equal(new Date(gunBitimi(T0)).toISOString(), '2026-12-24T21:00:00.000Z'); assert.equal(new Date(haftaBitimi(T0)).toISOString(), '2026-12-27T21:00:00.000Z');
  assert.equal(haftaAnahtari(Date.parse('2027-01-01T10:00:00Z')), 'H2026-12-28', 'yıl geçişi');
});
const oyna = (d: Durum, i: string, mod: Mod, t = T0, ok: (n: number) => boolean = () => true, ms = 1000, ek = {}) => { const tur = kur(mod, i, { gorulme: d.gorulme, ...ek }); return { tur, ...turuIsle(d, tur, hepsi(tur, ms, ok), t) }; };
test('aynı tur iki kez işlenirse durum değişmez', () => {
  const a = oyna(bosDurum(), 'bir', { tur: 'karisik' }), b = turuIsle(a.durum, a.tur, hepsi(a.tur), T0 + 5); assert.equal(b.kayitli, false); assert.equal(b.durum, a.durum);
});
test('ligler: en iyi 5 tur, kategori, günlük, sıralamasız turlar dışarıda', () => {
  let d = bosDurum(); const p: number[] = [];
  for (let i = 0; i < 8; i++) { const r = oyna(d, 'h' + i, { tur: 'karisik' }, T0, (n) => n >= i); d = r.durum; p.push(r.sonuc.puan); }
  assert.equal(ligPuani(d.sonuclar, 'haftalik', T0), p.sort((a, b) => b - a).slice(0, HAFTALIK_TUR).reduce((a, b) => a + b));
  const once = ligPuani(d.sonuclar, 'haftalik', T0); d = oyna(d, 'z1', { tur: 'zorluk', z: 1 }).durum; d = oyna(d, 'rh', { tur: 'karisik' }, T0, () => true, 1000, { rahat: true }).durum;
  assert.equal(ligPuani(d.sonuclar, 'haftalik', T0), once); assert.equal(ligPuani([...d.sonuclar, ...d.sonuclar], 'haftalik', T0), once, 'çift kayıt şişirmez');
  assert.equal(ligPuani(d.sonuclar, 'haftalik', T0 + 7 * 864e5), 0); assert.ok(ligPuani(d.sonuclar, 'tum', T0 + 7 * 864e5) > 0); assert.equal(ligPuani(d.sonuclar, 'gunluk', T0), 0);
  d = oyna(d, 'g', { tur: 'gunluk', gun: '2026-12-24' }).durum; assert.equal(ligPuani(d.sonuclar, 'gunluk', T0), enYuksekTur(DESEN)); assert.ok(LIGLER.every((l) => ligPuani(d.sonuclar, l.lig, T0) <= l.enFazla));
});
test('eşitleme: idempotent, kısmi hata, çevrimdışı sonra gönderim, eski dönem gönderilmez', async () => {
  let d = oyna(bosDurum(), 'e1', { tur: 'karisik' }).durum; d = oyna(d, 'e2', { tur: 'gunluk', gun: '2026-12-24' }).durum;
  const git: string[] = []; const gonder = async (g: { id: string; puan: number }) => { git.push(g.id + ':' + g.puan); };
  const dusuk = await esitle(d.sonuclar, {}, () => T0, 1, async () => { throw new Error('ağ yok'); }); assert.equal(dusuk.gonderilen, 0); assert.equal(dusuk.hata, 'ağ yok'); assert.deepEqual(dusuk.defter, {});
  const r1 = await esitle(d.sonuclar, dusuk.defter, () => T0, 1, gonder); assert.equal(r1.gonderilen, 3); const r2 = await esitle(d.sonuclar, r1.defter, () => T0, 1, gonder); assert.equal(r2.gonderilen, 0); assert.equal(git.length, 3);
  const r3 = await esitle(d.sonuclar, {}, () => T0, 1, async (g) => { if (g.id === 'sipbil.haftalik') throw new Error('x'); }); assert.equal(r3.gonderilen, 2); assert.deepEqual(bekleyenler(d.sonuclar, r3.defter, T0, 1).map((x) => x.id), ['sipbil.haftalik']);
  assert.deepEqual(bekleyenler(d.sonuclar, {}, T0 + 8 * 864e5, 1).map((x) => x.id), ['sipbil.tumzamanlar'], 'geçmiş gün/hafta yeni döneme yazılmaz');
  let t = T0; const donen = await esitle(d.sonuclar, {}, () => t, 1, async () => { t = haftaBitimi(T0) + 1; }); assert.ok(donen.gonderilen <= 2, 'gönderirken dönem dönerse kalanı atlar');
});
test('kurcalanmış aşırı puan ligin üst sınırını geçerse gönderilmez', () => {
  const r = oyna(bosDurum(), 'hile', { tur: 'karisik' }); assert.deepEqual(bekleyenler([{ ...r.sonuc, puan: 9_999_999 }], {}, T0, 1), []);
});
test('saat geri alınırsa sıralama durur', () => { const d = { ...bosDurum(), enIleriSaat: T0 }; assert.ok(saatSupheli(d, T0 - 3600e3)); assert.ok(!saatSupheli(d, T0 - 60e3)); assert.equal(kur({ tur: 'karisik' }, 'q', { saatSupheli: true }).neden, 'saat'); });
test('yanlışlar: iki kez doğru bilince çıkar; rekor, seri ve rozet', () => {
  const a = oyna(bosDurum(), 'y1', { tur: 'karisik' }, T0, (i) => i > 1); assert.equal(Object.keys(a.durum.yanlis).length, 2); assert.ok(a.yeniRekor); assert.ok(a.yeniRozetler.some((r) => r.id === 'ilk'));
  let d = a.durum; const l = Object.keys(d.yanlis); for (const i of ['t1', 't2']) d = oyna(d, i, { tur: 'tekrar', liste: 'yanlis' }, T0, () => true, 1000, { liste: l }).durum; assert.equal(Object.keys(d.yanlis).length, 0); assert.equal(d.rozet['_temiz'], 2);
  assert.equal(gunSerisi(['2026-12-22', '2026-12-23'], T0), 2); assert.equal(gunSerisi(['2026-12-21', '2026-12-22'], T0), 0); assert.equal(gunSerisi(['2026-12-22', '2026-12-23', '2026-12-24'], T0), 3);
});
class Kv { m = new Map<string, string>(); patla = false; async getItem(k: string) { return this.m.get(k) ?? null; } async setItem(k: string, v: string) { if (this.patla) throw new Error('disk'); this.m.set(k, v); } }
test('kayıt: geri okuma, bozuk yuvada önceki sağlam kayıt, çöp veri', async () => {
  const kv = new Kv(), d1 = oyna(bosDurum(), 'k1', { tur: 'karisik' }).durum, d2 = oyna(d1, 'k2', { tur: 'karisik' }).durum; const x = new Depo(kv); await x.yaz(d1); await x.yaz(d2);
  assert.deepEqual((await new Depo(kv).oku()).durum, d2); const son = [...kv.m.entries()].find(([, v]) => JSON.parse(v).sira === 2)!; kv.m.set(son[0], son[1].slice(0, 200));
  const k = await new Depo(kv).oku(); assert.deepEqual(k.durum, d1); assert.ok(k.kurtarildi); kv.m.set('sipbil.kayit.a', '{'); kv.m.set('sipbil.kayit.b', 'null'); assert.deepEqual((await new Depo(kv).oku()).durum, bosDurum());
  assert.equal(coz('{"sema":99}'), null); const eksik = coz(JSON.stringify({ sema: 1, sonuclar: [], favori: 'bozuk', ayarlar: { titresim: false } }))!; assert.deepEqual(eksik.favori, []); assert.equal(eksik.ayarlar.titresim, false); assert.equal(eksik.ayarlar.rahatSure, false);
  const kv2 = new Kv(), y = new Depo(kv2); await y.yaz(d1); kv2.patla = true; await assert.rejects(y.yaz(d2)); kv2.patla = false; assert.deepEqual((await new Depo(kv2).oku()).durum, d1);
});
test('kayıt boyutu sınırlı: 1.600 turdan sonra tüm zamanlar puanı korunur', () => {
  let d = bosDurum(); const iyi = oyna(d, 'en', { tur: 'karisik' }).sonuc; d = { ...d, sonuclar: [iyi, ...Array.from({ length: 1600 }, (_, i) => ({ ...iyi, id: 'n' + i, puan: 10 }))] };
  const y = oyna(d, 'son', { tur: 'zorluk', z: 1 }).durum; assert.ok(y.sonuclar.length <= 1525); assert.ok(y.sonuclar.some((s) => s.id === 'en'));
});
test('eşit puan aynı sırayı paylaşır, önce ulaşan üstte', () => {
  const e = (name: string, score: number, date: number) => ({ name, score, date, rank: 0, context: 1, isLocal: false }); assert.deepEqual(siraDuzelt([e('a', 5, 9), e('b', 9, 5), e('c', 9, 2), e('d', 1, 1)]).map((x) => x.name + x.rank), ['c1', 'b1', 'a3', 'd4']);
});
test('gerçek banka: şema, tekillik, görsel verisi ve her modda oynanabilir tur', () => {
  const oku = (f: string) => JSON.parse(fs.readFileSync(new URL('../content/' + f, import.meta.url), 'utf8')), b = oku('banka.tr.json') as Banka, h = oku('haritalar.json'), bay = oku('bayraklar.json');
  assert.equal(new Set(b.sorular.map((s) => s.id)).size, b.sorular.length);
  for (const s of b.sorular) { assert.ok(s.s && s.a && b.kaynaklar[s.n], s.id); assert.ok(s.t === 'sira' ? (s.d as string[]).length === 4 && !s.y.length : typeof s.d === 'string' && new Set([s.d, ...s.y]).size === 4, s.s); if (s.t === 'harita') assert.ok(h[s.g!], s.g); if (s.t === 'bayrak') assert.ok(bay[s.g!], s.g); }
  for (const mod of [{ tur: 'karisik' }, { tur: 'gunluk', gun: '2026-12-25' }, ...KATEGORILER.filter((k) => b.sorular.filter((s) => s.k === k).length >= 12).map((k) => ({ tur: 'kategori', k }))] as Mod[]) for (let i = 0; i < 25; i++) { const t = turKur({ banka: b, mod, id: 'b' + i, simdi: T0, gorulme: {}, haftaBasi: 0 }); assert.equal(t.sorular.length, 10, JSON.stringify(mod)); assert.ok(t.sorular.every((x) => x)); }
  assert.ok(SURE.coktan === 10000);
});
