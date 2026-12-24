// Şıpbil çekirdek tipleri. Bu klasör arayüzden bağımsızdır ve Node'da test edilir.
export type Kategori = 'genel' | 'tarih' | 'cografya' | 'bilim' | 'spor' | 'edebiyat' | 'sinema';
export const KATEGORILER: Kategori[] = ['genel', 'tarih', 'cografya', 'bilim', 'spor', 'edebiyat', 'sinema'];
export type Zorluk = 1 | 2 | 3;
/** coktan: 4 seçenek · sira: 4 öğeyi sırala · harita: ülke silueti · bayrak: çizilmiş bayrak */
export type SoruTipi = 'coktan' | 'sira' | 'harita' | 'bayrak';

export interface Soru {
  id: string;
  k: Kategori;
  z: Zorluk;
  t: SoruTipi;
  /** Soru metni */
  s: string;
  /** Doğru cevap. Sıralama sorusunda doğru sıradaki 4 öğe. */
  d: string | string[];
  /** Üç çeldirici (sıralama sorusunda boş) */
  y: string[];
  /** Açıklama */
  a: string;
  /** Kaynak dizini */
  n: number;
  /** Harita/bayrak sorusunda ISO 3166-1 alpha-3 kodu */
  g?: string;
}
export interface Kaynak { ad: string; url: string; tarih: string }
export interface Banka { surum: number; dil: 'tr'; kaynaklar: Kaynak[]; sorular: Soru[] }

export type Mod =
  | { tur: 'karisik' }
  | { tur: 'kategori'; k: Kategori }
  | { tur: 'zorluk'; z: Zorluk; k?: Kategori }
  | { tur: 'gunluk'; gun: string }
  | { tur: 'tekrar'; liste: 'yanlis' | 'favori' };

export interface TurSorusu { soru: Soru; /** Ekrandaki sıra */ secenekler: string[]; carpan: 1 | 2 }
export interface Tur {
  id: string;
  mod: Mod;
  sorular: TurSorusu[];
  /** Sıralamaya sayılır mı; sayılmıyorsa nedeni */
  siralamali: boolean;
  neden?: 'zorluk' | 'tekrar' | 'rahat' | 'cok-gorulmus' | 'gunluk-oynandi' | 'saat';
  sureMs: { coktan: number; sira: number };
  bankaSurumu: number;
}
export interface Cevap {
  soruId: string;
  /** null = süre doldu / tur kesildi */
  secim: string | string[] | null;
  ms: number;
  yarila: boolean;
}
export interface Puanli { dogru: boolean; taban: number; hiz: number; seri: number; toplam: number; zincir: number }
export interface TurSonucu {
  id: string; mod: Mod; puan: number; dogru: number; toplam: number; enUzunSeri: number;
  ortMs: number; bitis: number; siralamali: boolean; neden?: Tur['neden'];
  hafta: string; gun: string; bankaSurumu: number;
  dokum: { taban: number; hiz: number; seri: number };
}
