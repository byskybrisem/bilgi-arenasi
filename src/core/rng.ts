/** Cihazdan bağımsız, tohumlu rastgelelik (FNV-1a + mulberry32). Aynı tohum her yerde aynı turu üretir. */
export function tohum(metin: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < metin.length; i++) {
    h ^= metin.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}
export type Rng = () => number;
export function rng(t: number | string): Rng {
  let a = typeof t === 'string' ? tohum(t) : t >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let x = a;
    x = Math.imul(x ^ (x >>> 15), x | 1);
    x ^= x + Math.imul(x ^ (x >>> 7), x | 61);
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
  };
}
export function karistir<T>(liste: readonly T[], r: Rng): T[] {
  const d = liste.slice();
  for (let i = d.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [d[i], d[j]] = [d[j], d[i]];
  }
  return d;
}
