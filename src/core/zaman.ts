/** Bütün lig sınırları Türkiye saatine (UTC+3, yaz saati yok) sabitlidir; telefonun saat dilimi sonucu değiştirmez. */
const TR = 3 * 3600e3, GUN = 86400e3;
export function gunAnahtari(ms: number): string { return new Date(ms + TR).toISOString().slice(0, 10); }
export function gunNo(gun: string): number { return Math.round(Date.parse(gun + 'T00:00:00Z') / GUN); }
/** Haftanın pazartesi günü, örn. H2026-12-21 */
export function haftaAnahtari(ms: number): string {
  const n = gunNo(gunAnahtari(ms));
  const pzt = n - ((n + 3) % 7); // 1970-01-01 perşembe
  return 'H' + new Date(pzt * GUN).toISOString().slice(0, 10);
}
export function gunBitimi(ms: number): number { return (gunNo(gunAnahtari(ms)) + 1) * GUN - TR; }
export function haftaBitimi(ms: number): number { return (gunNo(haftaAnahtari(ms).slice(1)) + 7) * GUN - TR; }
export function kalanYazi(ms: number): string {
  const dk = Math.max(0, Math.ceil(ms / 60000)), g = Math.floor(dk / 1440), s = Math.floor((dk % 1440) / 60), d = dk % 60;
  return g ? `${g} gün ${s} sa` : s ? `${s} sa ${d} dk` : `${d} dk`;
}
