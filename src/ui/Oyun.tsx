import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { AppState } from 'react-native';
import { useReducedMotion } from 'react-native-reanimated';
import bankaHam from '../../content/banka.tr.json';
import { Depo } from '../core/depo';
import { bosDurum, haftaBasiMs, saatSupheli, turuIsle, type Ayarlar, type BitisOzeti, type Durum } from '../core/durum';
import { bekleyenler, esitle } from '../core/lig';
import { turKur } from '../core/tur';
import type { Banka, Cevap, Mod, Soru, Tur } from '../core/types';
import { gunAnahtari } from '../core/zaman';
import { gameCenter, type GcDurum } from '../platform/gamecenter';
import { titresimAyarla } from '../platform/titresim';

export const banka = bankaHam as unknown as Banka;
export const soruBul = new Map<string, Soru>(banka.sorular.map((s) => [s.id, s]));
const depo = new Depo(AsyncStorage);
const yeniKimlik = () => `${Date.now().toString(36)}-${Math.floor(Math.random() * 1e9).toString(36)}-${Math.floor(Math.random() * 1e9).toString(36)}`;

interface Baglam {
  d: Durum; hazir: boolean; kurtarildi: boolean; gc: GcDurum; gcAd?: string; gcHata?: string; bekleyen: number; azHareket: boolean;
  basla: (mod: Mod) => { tur: Tur; cevaplar: Cevap[]; devam: boolean } | null;
  gunlukKaydet: (tur: Tur, c: Cevap[], acik: boolean) => void;
  bitir: (tur: Tur, c: Cevap[]) => BitisOzeti;
  terkEt: (tur: Tur, gorulen: number) => void;
  favori: (id: string) => void; ayar: (a: Partial<Ayarlar>) => void; sifirla: () => void; gcYenile: () => void; esitleSimdi: () => void;
}
const C = createContext<Baglam>(null as unknown as Baglam);
export const useOyun = () => useContext(C);

export function OyunSaglayici({ children }: { children: React.ReactNode }) {
  const [d, setD] = useState<Durum>(bosDurum);
  const [hazir, setHazir] = useState(false), [kurtarildi, setK] = useState(false);
  const [gc, setGc] = useState<{ d: GcDurum; ad?: string }>({ d: 'yok' });
  const [gcHata, setHata] = useState<string>();
  const ref = useRef(d), mesgul = useRef(false), sistemAz = useReducedMotion();
  const yaz = useCallback((y: Durum) => { ref.current = y; setD(y); depo.yaz(y).catch(() => {}); }, []);

  const baglan = useCallback(() => gameCenter.baslat((x, ad) => { setGc({ d: x, ad }); if (x === 'acik' && !ref.current.gcAcik) yaz({ ...ref.current, gcAcik: true }); }), [yaz]);
  const gcKapat = useRef(() => {});
  useEffect(() => {
    let kapat = () => {};
    depo.oku().then(({ durum, kurtarildi: k }) => {
      ref.current = durum; setD(durum); setK(k); titresimAyarla(durum.ayarlar.titresim); setHazir(true);
      if (!gameCenter.destekli) return;
      if (durum.gcAcik) kapat = baglan(); else setGc({ d: 'bagsiz' });
    });
    return () => kapat();
  }, [baglan]);

  const esitleSimdi = useCallback(async () => {
    if (!gameCenter.destekli || mesgul.current) return;
    mesgul.current = true;
    try {
      const r = await esitle(ref.current.sonuclar, ref.current.defter, Date.now, banka.surum, gameCenter.gonder);
      setHata(r.hata);
      if (r.gonderilen) yaz({ ...ref.current, defter: { ...ref.current.defter, ...r.defter } });
    } finally { mesgul.current = false; }
  }, [yaz]);
  // Bağlantı geri geldiğinde: oturum açılınca, öne gelince ve her tur sonunda yeniden dener.
  useEffect(() => {
    if (gc.d !== 'acik' || !hazir) return;
    void esitleSimdi();
    const s = AppState.addEventListener('change', (x) => { if (x === 'active') void esitleSimdi(); });
    return () => s.remove();
  }, [gc.d, hazir, d.sonuclar.length, esitleSimdi]);

  const deger = useMemo<Baglam>(() => ({
    d, hazir, kurtarildi, gc: gc.d, gcAd: gc.ad, gcHata, azHareket: sistemAz || d.ayarlar.azHareket,
    bekleyen: bekleyenler(d.sonuclar, d.defter, Date.now(), banka.surum).length,
    basla(mod) {
      const simdi = Date.now(), du = ref.current;
      if (mod.tur === 'gunluk' && du.gunlukAktif && du.gunlukAktif.tur.mod.tur === 'gunluk' && du.gunlukAktif.tur.mod.gun === mod.gun)
        return { tur: du.gunlukAktif.tur, cevaplar: du.gunlukAktif.cevaplar, devam: true };
      const liste = mod.tur === 'tekrar' ? (mod.liste === 'yanlis' ? Object.keys(du.yanlis) : du.favori) : undefined;
      const tur = turKur({
        banka, mod, id: mod.tur === 'gunluk' ? `gun-${mod.gun}-${yeniKimlik()}` : yeniKimlik(), simdi, gorulme: du.gorulme, haftaBasi: haftaBasiMs(simdi),
        rahat: du.ayarlar.rahatSure, liste, gunlukOynandi: mod.tur === 'gunluk' && du.gunlukGunler.includes(mod.gun), saatSupheli: saatSupheli(du, simdi),
      });
      return tur.sorular.length ? { tur, cevaplar: [], devam: false } : null;
    },
    /** Günlük tek haktır: soru açıldığı an boş cevap yazılır, uygulamayı kapatmak soruyu geri getirmez. */
    gunlukKaydet(tur, c, acik) {
      if (tur.mod.tur !== 'gunluk' || tur.neden === 'gunluk-oynandi') return;
      const s = tur.sorular[c.length]?.soru;
      const cevaplar = acik && s ? [...c, { soruId: s.id, secim: null, ms: 0, yarila: false }] : c;
      yaz({ ...ref.current, gunlukAktif: { tur, cevaplar, basladi: Date.now() } });
    },
    bitir(tur, c) { const o = turuIsle(ref.current, tur, c, Date.now()); if (o.kayitli) yaz(o.durum); return o; },
    terkEt(tur, n) {
      if (tur.mod.tur === 'gunluk') return;
      const g = { ...ref.current.gorulme }, t = Date.now();
      tur.sorular.slice(0, n).forEach(({ soru }) => { g[soru.id] = { son: t, adet: (g[soru.id]?.adet ?? 0) + 1 }; });
      yaz({ ...ref.current, gorulme: g });
    },
    favori(id) { const f = ref.current.favori; yaz({ ...ref.current, favori: f.includes(id) ? f.filter((x) => x !== id) : [...f, id] }); },
    ayar(a) { const y = { ...ref.current.ayarlar, ...a }; titresimAyarla(y.titresim); yaz({ ...ref.current, ayarlar: y }); },
    // Sıfırlama günlük hakkı ve gönderim defterini korur; silip yeniden oynayarak sıralama kasılamaz.
    sifirla() { const e = ref.current; yaz({ ...bosDurum(), ayarlar: e.ayarlar, defter: e.defter, gcAcik: e.gcAcik, gunlukGunler: e.gunlukGunler.filter((g) => g === gunAnahtari(Date.now())), enIleriSaat: e.enIleriSaat, gorulme: e.gorulme }); },
    gcYenile() { gcKapat.current(); gcKapat.current = baglan(); }, esitleSimdi: () => { void esitleSimdi(); },
  }), [d, hazir, kurtarildi, gc, gcHata, sistemAz, yaz, esitleSimdi, baglan]);
  return <C.Provider value={deger}>{children}</C.Provider>;
}
