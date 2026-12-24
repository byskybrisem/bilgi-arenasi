export interface GcKayit { rank: number; score: number; name: string; context: number; date: number; isLocal: boolean }
/** Eşitlik kuralı: aynı puan aynı sırayı paylaşır, listede önce ulaşan üstte durur. */
export function siraDuzelt(l: GcKayit[]): GcKayit[] {
  const s = [...l].sort((a, b) => b.score - a.score || a.date - b.date);
  return s.map((x) => ({ ...x, rank: s.findIndex((y) => y.score === x.score) + 1 }));
}
