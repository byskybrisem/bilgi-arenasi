import type { Cevap, Puanli, Soru, Tur, TurSonucu, Zorluk } from './types';
import { gunAnahtari, haftaAnahtari } from './zaman';

export const TABAN: Record<Zorluk, number> = { 1: 100, 2: 150, 3: 200 };
/** Bu süreden hızlı cevap ek puan getirmez: refleksle rastgele basmayı ödüllendirmeyelim. */
export const TAM_HIZ_MS = 1500;
export const HIZ_ORANI = 0.5;
export const SERI_ADIMI = 0.1;
export const SERI_TAVANI = 5;

export function dogruMu(soru: Soru, secim: Cevap['secim']): boolean {
  if (secim === null) return false;
  if (soru.t === 'sira') {
    const d = soru.d as string[];
    return Array.isArray(secim) && secim.length === d.length && d.every((x, i) => x === secim[i]);
  }
  return secim === soru.d;
}

/** Tek sorunun puanı: (taban + hız + seri) × çarpan. Yanlış/boş = 0, seri sıfırlanır, eksi puan yok. */
export function soruPuani(soru: Soru, c: Cevap, limitMs: number, oncekiZincir: number, carpan: 1 | 2): Puanli {
  const ms = Math.max(0, c.ms);
  const dogru = ms <= limitMs && dogruMu(soru, c.secim);
  if (!dogru) return { dogru: false, taban: 0, hiz: 0, seri: 0, toplam: 0, zincir: 0 };
  const taban = TABAN[soru.z];
  const oran = Math.min(1, Math.max(0, (limitMs - ms) / (limitMs - TAM_HIZ_MS)));
  const hiz = c.yarila ? 0 : Math.round(taban * HIZ_ORANI * oran);
  const seri = Math.round(taban * SERI_ADIMI * Math.min(oncekiZincir, SERI_TAVANI));
  return {
    dogru, taban: taban * carpan, hiz: hiz * carpan, seri: seri * carpan,
    toplam: (taban + hiz + seri) * carpan, zincir: oncekiZincir + 1,
  };
}
export function limit(tur: Tur, soru: Soru) { return soru.t === 'sira' ? tur.sureMs.sira : tur.sureMs.coktan; }

/** Turu cevap günlüğünden baştan hesaplar. Skor yalnız buradan çıkar; arayüz sayacı kaynak değildir. */
export function turuHesapla(tur: Tur, cevaplar: Cevap[], bitis: number): { sonuc: TurSonucu; puanlar: Puanli[] } {
  let zincir = 0, enUzun = 0;
  const dokum = { taban: 0, hiz: 0, seri: 0 };
  const puanlar = tur.sorular.map((ts, i) => {
    const c = cevaplar[i] && cevaplar[i].soruId === ts.soru.id
      ? cevaplar[i] : { soruId: ts.soru.id, secim: null, ms: limit(tur, ts.soru), yarila: false };
    const p = soruPuani(ts.soru, c, limit(tur, ts.soru), zincir, ts.carpan);
    zincir = p.zincir; enUzun = Math.max(enUzun, zincir);
    dokum.taban += p.taban; dokum.hiz += p.hiz; dokum.seri += p.seri;
    return p;
  });
  const cevaplanan = cevaplar.filter((c) => c.secim !== null);
  return {
    puanlar,
    sonuc: {
      id: tur.id, mod: tur.mod, puan: puanlar.reduce((t, p) => t + p.toplam, 0),
      dogru: puanlar.filter((p) => p.dogru).length, toplam: tur.sorular.length, enUzunSeri: enUzun,
      ortMs: cevaplanan.length ? Math.round(cevaplanan.reduce((t, c) => t + c.ms, 0) / cevaplanan.length) : 0,
      bitis, siralamali: tur.siralamali, ...(tur.neden ? { neden: tur.neden } : {}),
      hafta: haftaAnahtari(bitis), gun: tur.mod.tur === 'gunluk' ? tur.mod.gun : gunAnahtari(bitis),
      bankaSurumu: tur.bankaSurumu, dokum,
    },
  };
}
/** Sıralamalı desenle ulaşılabilecek en yüksek tur puanı (App Store Connect skor aralığının üst sınırı). */
export function enYuksekTur(desen: readonly Zorluk[]): number {
  let z = 0, t = 0;
  desen.forEach((zor, i) => {
    const b = TABAN[zor];
    t += (b + Math.round(b * HIZ_ORANI) + Math.round(b * SERI_ADIMI * Math.min(z, SERI_TAVANI))) * (i === desen.length - 1 ? 2 : 1);
    z++;
  });
  return t;
}
