import { enYuksekTur } from './puan';
import { DESEN } from './tur';
import { KATEGORILER, type Kategori, type TurSonucu } from './types';
import { gunAnahtari, haftaAnahtari } from './zaman';

/** Lig kuralları tek yerde. Hepsi "en iyi N turun toplamı": çok oynayan değil, iyi oynayan yükselir. */
export const HAFTALIK_TUR = 5, KATEGORI_TUR = 3, TUM_ZAMAN_TUR = 25;
export type LigTuru = 'gunluk' | 'haftalik' | 'tum' | `k-${Kategori}`;
export interface LigTanimi { lig: LigTuru; id: string; tekrar: 'gün' | 'hafta' | null; enFazla: number }
const TAVAN = enYuksekTur(DESEN);
export const LIGLER: LigTanimi[] = [
  { lig: 'gunluk', id: 'sipbil.gunluk', tekrar: 'gün', enFazla: TAVAN },
  { lig: 'haftalik', id: 'sipbil.haftalik', tekrar: 'hafta', enFazla: TAVAN * HAFTALIK_TUR },
  { lig: 'tum', id: 'sipbil.tumzamanlar', tekrar: null, enFazla: TAVAN * TUM_ZAMAN_TUR },
  ...KATEGORILER.map((k): LigTanimi => ({ lig: `k-${k}`, id: `sipbil.hafta.${k}`, tekrar: 'hafta', enFazla: TAVAN * KATEGORI_TUR })),
];
export const ligTanimi = (l: LigTuru) => LIGLER.find((x) => x.lig === l)!;

const enIyi = (puanlar: number[], n: number) => puanlar.sort((a, b) => b - a).slice(0, n).reduce((t, x) => t + x, 0);

/** Aynı tur kimliği iki kez gelirse bir kez sayılır. */
export function tekil(sonuclar: TurSonucu[]): TurSonucu[] {
  const g = new Set<string>();
  return sonuclar.filter((s) => (g.has(s.id) ? false : (g.add(s.id), true)));
}
/** Ligin o dönemdeki yerel puanı. Yalnız kayıtlı turlardan türetilir; ayrı bir "lig puanı" saklanmaz. */
export function ligPuani(sonuclar: TurSonucu[], lig: LigTuru, simdi: number): number {
  const s = tekil(sonuclar).filter((x) => x.siralamali);
  if (lig === 'gunluk') { const g = gunAnahtari(simdi); return Math.max(0, ...s.filter((x) => x.mod.tur === 'gunluk' && x.gun === g).map((x) => x.puan)); }
  if (lig === 'tum') return enIyi(s.filter((x) => x.mod.tur === 'karisik').map((x) => x.puan), TUM_ZAMAN_TUR);
  const h = haftaAnahtari(simdi);
  if (lig === 'haftalik') return enIyi(s.filter((x) => x.mod.tur === 'karisik' && x.hafta === h).map((x) => x.puan), HAFTALIK_TUR);
  const k = lig.slice(2) as Kategori;
  return enIyi(s.filter((x) => x.mod.tur === 'kategori' && x.mod.k === k && x.hafta === h).map((x) => x.puan), KATEGORI_TUR);
}
export const donem = (lig: LigTuru, simdi: number) =>
  lig === 'tum' ? 'tum' : lig === 'gunluk' ? gunAnahtari(simdi) : haftaAnahtari(simdi);

/** Gönderim defteri: lig+dönem başına Game Center'ın onayladığı en yüksek puan. */
export type Defter = Record<string, number>;
export interface Gonderim { anahtar: string; id: string; puan: number; baglam: number }

/**
 * Gönderilecekler = türetilmiş puanı, onaylanandan yüksek olan ligler. Aynı işlem kaç kez çalışırsa çalışsın sonuç
 * değişmez (idempotent). Süresi dolmuş gün/hafta hiç gönderilmez: Game Center onu yeni döneme yazardı.
 */
export function bekleyenler(sonuclar: TurSonucu[], defter: Defter, simdi: number, bankaSurumu: number): Gonderim[] {
  return LIGLER.flatMap(({ lig, id, enFazla }) => {
    const puan = ligPuani(sonuclar, lig, simdi), anahtar = `${lig}|${donem(lig, simdi)}`;
    if (puan <= 0 || puan > enFazla || puan <= (defter[anahtar] ?? 0)) return [];
    return [{ anahtar, id, puan, baglam: bankaSurumu }];
  });
}
export interface GonderimSonucu { defter: Defter; gonderilen: number; hata?: string }
/** Her lig ayrı onaylanır; biri başarısızsa yalnız o bekler. */
export async function esitle(
  sonuclar: TurSonucu[], defter: Defter, saat: () => number, bankaSurumu: number,
  gonder: (g: Gonderim) => Promise<void>,
): Promise<GonderimSonucu> {
  const yeni = { ...defter };
  let gonderilen = 0, hata: string | undefined;
  for (const g of bekleyenler(sonuclar, defter, saat(), bankaSurumu)) {
    // Gönderim sırasında gün/hafta döndüyse atla
    const lig = g.anahtar.split('|')[0] as LigTuru;
    if (g.anahtar !== `${lig}|${donem(lig, saat())}`) continue;
    try { await gonder(g); yeni[g.anahtar] = Math.max(yeni[g.anahtar] ?? 0, g.puan); gonderilen++; }
    catch (e) { hata = e instanceof Error ? e.message : String(e); }
  }
  return { defter: yeni, gonderilen, hata };
}
