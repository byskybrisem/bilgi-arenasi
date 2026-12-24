import { bosDurum, coz, type Durum } from './durum';
/** İki yuvalı kayıt: yazma yarıda kesilirse bir önceki sağlam kayıt durur. */
export interface AnahtarDeger { getItem(k: string): Promise<string | null>; setItem(k: string, v: string): Promise<void> }
const YUVA = ['sipbil.kayit.a', 'sipbil.kayit.b'] as const;
interface Zarf { sira: number; ozet: number; veri: string }
const ozet = (s: string) => { let h = 5381; for (let i = 0; i < s.length; i++) h = (Math.imul(h, 33) ^ s.charCodeAt(i)) >>> 0; return h; };
export class Depo {
  private sira = 0; private kuyruk: Promise<void> = Promise.resolve();
  constructor(private kv: AnahtarDeger) {}
  async oku(): Promise<{ durum: Durum; kurtarildi: boolean }> {
    const aday: { sira: number; durum: Durum }[] = []; let bozuk = false;
    for (const y of YUVA) {
      try {
        const ham = await this.kv.getItem(y); if (!ham) continue;
        const z = JSON.parse(ham) as Zarf; const d = z.ozet === ozet(z.veri) ? coz(z.veri) : null;
        if (d) aday.push({ sira: z.sira, durum: d }); else bozuk = true;
      } catch { bozuk = true; }
    }
    aday.sort((a, b) => b.sira - a.sira);
    if (aday[0]) this.sira = aday[0].sira;
    return { durum: aday[0]?.durum ?? bosDurum(), kurtarildi: bozuk };
  }
  yaz(d: Durum): Promise<void> {
    const veri = JSON.stringify(d);
    this.kuyruk = this.kuyruk.catch(() => {}).then(async () => {
      const sira = this.sira + 1;
      await this.kv.setItem(YUVA[sira % 2], JSON.stringify({ sira, ozet: ozet(veri), veri } satisfies Zarf));
      this.sira = sira;
    });
    return this.kuyruk;
  }
}
