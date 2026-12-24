import { Platform } from 'react-native';
import { requireOptionalNativeModule } from 'expo';
import type { Gonderim, LigTuru } from '../core/lig';
import { gunBitimi, haftaBitimi } from '../core/zaman';

import { siraDuzelt, type GcKayit } from '../core/siralama';
export type { GcKayit };
interface Yerel {
  authenticate(): Promise<void>;
  isAuthenticated(): boolean;
  submitScore(id: string, puan: number, baglam: number, bitis: number | null): Promise<void>;
  loadEntries(id: string, arkadas: boolean, adet: number): Promise<{ total: number; entries: GcKayit[]; own?: GcKayit }>;
  addListener(ad: 'onAuthChange', f: (e: { authenticated: boolean; name?: string; error?: string }) => void): { remove(): void };
}
/** Yalnız iOS derlemesinde vardır. Web denemesinde null: sıralama ekranı bunu açıkça söyler, sahte liste göstermez. */
const yerel = Platform.OS === 'ios' ? requireOptionalNativeModule<Yerel>('GameCenter') : null;
export type GcDurum = 'yok' | 'bagsiz' | 'bekliyor' | 'acik' | 'kapali';

export const gameCenter = {
  destekli: !!yerel,
  baslat(f: (d: GcDurum, ad?: string) => void): () => void {
    if (!yerel) { f('yok'); return () => {}; }
    f('bekliyor');
    const s = yerel.addListener('onAuthChange', (e) => f(e.authenticated ? 'acik' : 'kapali', e.name));
    yerel.authenticate().catch(() => f('kapali'));
    return () => s.remove();
  },
  async gonder(g: Gonderim): Promise<void> {
    if (!yerel) throw new Error('Game Center yok');
    const lig = g.anahtar.split('|')[0] as LigTuru, t = Date.now();
    await yerel.submitScore(g.id, g.puan, g.baglam, lig === 'tum' ? null : lig === 'gunluk' ? gunBitimi(t) : haftaBitimi(t));
  },
  async liste(id: string, arkadas: boolean) {
    if (!yerel) throw new Error('Game Center yok');
    const r = await yerel.loadEntries(id, arkadas, 50);
    return { ...r, entries: siraDuzelt(r.entries) };
  },
};
