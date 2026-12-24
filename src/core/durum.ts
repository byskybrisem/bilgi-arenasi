import { gunAnahtari, gunNo, haftaBitimi } from './zaman';
import type { Defter } from './lig';
import type { Cevap, Kategori, Mod, Tur, TurSonucu } from './types';
import type { GorulmeKaydi } from './tur';
import { turuHesapla } from './puan';

export const SEMA = 1;
export interface Ayarlar { titresim: boolean; rahatSure: boolean; azHareket: boolean; buyukYazi: boolean }
export interface GunlukAktif { tur: Tur; cevaplar: Cevap[]; basladi: number }
export interface Durum {
  sema: number;
  sonuclar: TurSonucu[];
  gorulme: GorulmeKaydi;
  yanlis: Record<string, number>; // soruId -> üst üste doğru sayısı (2 olunca çıkar)
  favori: string[];
  kategori: Partial<Record<Kategori, { dogru: number; toplam: number }>>;
  toplam: { tur: number; soru: number; dogru: number; ms: number; enUzunSeri: number };
  rekor: Record<string, number>;
  rozet: Record<string, number>;
  gunlukAktif: GunlukAktif | null;
  gunlukGunler: string[];
  defter: Defter;
  /** Görülen en ileri saat; telefon saati geri alınırsa sıralama durur. */
  enIleriSaat: number;
  ayarlar: Ayarlar;
  /** Oyuncu Game Center'a bir kez bağlandıysa sonraki açılışlarda kendiliğinden bağlanır. */
  gcAcik: boolean;
}
export const bosDurum = (): Durum => ({
  sema: SEMA, sonuclar: [], gorulme: {}, yanlis: {}, favori: [], kategori: {},
  toplam: { tur: 0, soru: 0, dogru: 0, ms: 0, enUzunSeri: 0 }, rekor: {}, rozet: {},
  gunlukAktif: null, gunlukGunler: [], defter: {}, enIleriSaat: 0,
  ayarlar: { titresim: true, rahatSure: false, azHareket: false, buyukYazi: false },
  gcAcik: false,
});
export const modAnahtari = (m: Mod) =>
  m.tur === 'kategori' ? `k-${m.k}` : m.tur === 'zorluk' ? `z${m.z}${m.k ? '-' + m.k : ''}` : m.tur;

/** Bozuk ya da eski kayıt oyunu çökertmez: tanınan alanlar alınır, kalanı varsayılana döner. */
export function coz(ham: string | null): Durum | null {
  if (!ham) return null;
  try {
    const v = JSON.parse(ham);
    if (!v || typeof v !== 'object' || typeof v.sema !== 'number' || v.sema > SEMA || !Array.isArray(v.sonuclar)) return null;
    const b = bosDurum();
    const nesne = (x: unknown) => x && typeof x === 'object' && !Array.isArray(x);
    const d: Durum = { ...b };
    for (const a of Object.keys(b) as (keyof Durum)[]) {
      const x = v[a], y = b[a];
      if (a === 'gunlukAktif' ? x === null || nesne(x) : Array.isArray(y) ? Array.isArray(x) : typeof y === 'object' ? nesne(x) : typeof x === typeof y)
        (d as unknown as Record<string, unknown>)[a] = x;
    }
    d.toplam = { ...b.toplam, ...d.toplam }; d.ayarlar = { ...b.ayarlar, ...d.ayarlar };
    d.sonuclar = d.sonuclar.filter((s) => s && typeof s.puan === 'number' && typeof s.id === 'string' && s.mod);
    return d;
  } catch { return null; }
}
export const saatSupheli = (d: Durum, simdi: number) => d.enIleriSaat - simdi > 10 * 60_000;

export function gunSerisi(gunler: string[], simdi: number): number {
  const s = new Set(gunler.map(gunNo));
  let g = gunNo(gunAnahtari(simdi));
  if (!s.has(g)) g--; // bugünkü henüz oynanmadıysa seri dünden sayılır
  let n = 0;
  while (s.has(g)) { n++; g--; }
  return n;
}

export interface Rozet { id: string; ad: string; kosul: string; hedef: number; deger: (d: Durum, simdi: number) => number }
export const ROZETLER: Rozet[] = [
  { id: 'ilk', ad: 'İlk damla', kosul: 'İlk turunu bitir', hedef: 1, deger: (d) => d.toplam.tur },
  { id: 'seri5', ad: 'Beşte beş', kosul: 'Üst üste 5 doğru yap', hedef: 5, deger: (d) => d.toplam.enUzunSeri },
  { id: 'seri10', ad: 'Hatasız', kosul: 'Bir turda 10 doğru yap', hedef: 10, deger: (d) => Math.max(0, ...d.sonuclar.filter((s) => s.toplam === 10).map((s) => s.dogru)) },
  { id: 'puan1500', ad: 'Taşkın', kosul: 'Bir turda 1.500 puan topla', hedef: 1500, deger: (d) => Math.max(0, ...d.sonuclar.map((s) => s.puan)) },
  { id: 'hiz', ad: 'Şıp diye', kosul: 'En az 7 doğruyla, ortalama 3 saniyenin altında tur bitir', hedef: 1, deger: (d) => (d.sonuclar.some((s) => s.dogru >= 7 && s.ortMs > 0 && s.ortMs < 3000) ? 1 : 0) },
  { id: 'gun3', ad: 'Üç gün', kosul: 'Günün 10’unu 3 gün üst üste oyna', hedef: 3, deger: (d, t) => gunSerisi(d.gunlukGunler, t) },
  { id: 'gun7', ad: 'Tam hafta', kosul: 'Günün 10’unu 7 gün üst üste oyna', hedef: 7, deger: (d, t) => gunSerisi(d.gunlukGunler, t) },
  { id: 'gun30', ad: 'Bir ay', kosul: 'Günün 10’unu 30 gün üst üste oyna', hedef: 30, deger: (d, t) => gunSerisi(d.gunlukGunler, t) },
  { id: 'yedi', ad: 'Yedi deniz', kosul: 'Yedi kategorinin hepsinde 10 doğruya ulaş', hedef: 7, deger: (d) => Object.values(d.kategori).filter((k) => k!.dogru >= 10).length },
  { id: 'yuz', ad: 'Yüz doğru', kosul: 'Toplam 100 doğru cevap ver', hedef: 100, deger: (d) => d.toplam.dogru },
  { id: 'bin', ad: 'Bin doğru', kosul: 'Toplam 1.000 doğru cevap ver', hedef: 1000, deger: (d) => d.toplam.dogru },
  { id: 'telafi', ad: 'Telafi', kosul: 'Yanlış bildiğin 10 soruyu tekrarda temizle', hedef: 10, deger: (d) => d.rozet['_temiz'] ?? 0 },
];

export interface BitisOzeti { durum: Durum; sonuc: TurSonucu; yeniRekor: boolean; oncekiRekor: number; yeniRozetler: Rozet[]; kayitli: boolean }
const SAKLANAN_TUR = 1500;

/** Biten turu işler. Aynı tur kimliği ikinci kez gelirse durum değişmez. */
export function turuIsle(d: Durum, tur: Tur, cevaplar: Cevap[], simdi: number): BitisOzeti {
  const { sonuc, puanlar } = turuHesapla(tur, cevaplar, simdi);
  const anahtar = modAnahtari(tur.mod), onceki = d.rekor[anahtar] ?? 0;
  if (d.sonuclar.some((s) => s.id === tur.id))
    return { durum: d, sonuc, yeniRekor: false, oncekiRekor: onceki, yeniRozetler: [], kayitli: false };
  const y: Durum = {
    ...d, sonuclar: buda([...d.sonuclar, sonuc]), gorulme: { ...d.gorulme }, yanlis: { ...d.yanlis },
    kategori: { ...d.kategori }, toplam: { ...d.toplam }, rekor: { ...d.rekor }, rozet: { ...d.rozet },
    enIleriSaat: Math.max(d.enIleriSaat, simdi),
  };
  const tekrar = tur.mod.tur === 'tekrar';
  tur.sorular.forEach(({ soru }, i) => {
    const g = y.gorulme[soru.id];
    y.gorulme[soru.id] = { son: simdi, adet: (g?.adet ?? 0) + 1 };
    const ok = puanlar[i].dogru;
    const k = y.kategori[soru.k] ?? { dogru: 0, toplam: 0 };
    y.kategori[soru.k] = { dogru: k.dogru + (ok ? 1 : 0), toplam: k.toplam + 1 };
    if (!ok) y.yanlis[soru.id] = 0;
    else if (soru.id in y.yanlis) {
      const n = y.yanlis[soru.id] + 1;
      if (n >= 2) { delete y.yanlis[soru.id]; y.rozet['_temiz'] = (y.rozet['_temiz'] ?? 0) + 1; } else y.yanlis[soru.id] = n;
    }
  });
  y.toplam.tur++; y.toplam.soru += sonuc.toplam; y.toplam.dogru += sonuc.dogru;
  y.toplam.ms += cevaplar.reduce((t, c) => t + c.ms, 0);
  y.toplam.enUzunSeri = Math.max(y.toplam.enUzunSeri, sonuc.enUzunSeri);
  if (tur.mod.tur === 'gunluk') {
    y.gunlukAktif = null;
    if (!y.gunlukGunler.includes(tur.mod.gun)) y.gunlukGunler = [...y.gunlukGunler, tur.mod.gun].slice(-400);
  }
  // Rahat süre rekoru normal rekoru ezmesin
  const rekorSayilir = !tekrar && tur.neden !== 'rahat';
  const yeniRekor = rekorSayilir && sonuc.puan > onceki;
  if (yeniRekor) y.rekor[anahtar] = sonuc.puan;
  const yeniRozetler = ROZETLER.filter((r) => !y.rozet[r.id] && r.deger(y, simdi) >= r.hedef);
  yeniRozetler.forEach((r) => { y.rozet[r.id] = simdi; });
  return { durum: y, sonuc, yeniRekor, oncekiRekor: onceki, yeniRozetler, kayitli: true };
}
/** Kayıt sınırsız büyümesin: son 1.500 tur + tüm zamanlar için en iyi 25 karışık tur kalır. */
function buda(s: TurSonucu[]): TurSonucu[] {
  if (s.length <= SAKLANAN_TUR) return s;
  const eski = s.slice(0, -SAKLANAN_TUR), yeni = s.slice(-SAKLANAN_TUR);
  const iyi = eski.filter((x) => x.siralamali && x.mod.tur === 'karisik').sort((a, b) => b.puan - a.puan).slice(0, 25);
  return [...iyi, ...yeni];
}
export const haftaBasiMs = (simdi: number) => haftaBitimi(simdi) - 7 * 86400e3;
