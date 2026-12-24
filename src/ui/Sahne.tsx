import React, { createContext, useCallback, useContext, useEffect, useRef } from 'react';
import { Image, StyleSheet, useWindowDimensions, View, type ImageSourcePropType } from 'react-native';
import Animated, { cancelAnimation, Easing, useAnimatedStyle, useSharedValue, withDelay, withRepeat, withTiming, type SharedValue } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import K from './sahne.json';
import { R } from './tema';

/**
 * Oyunun 3B arenası. Sahne Blender'da ışın izlemeyle çizildi (tools/sahne); telefonda hazır ışık katmanları üst üste
 * durur ve yalnız saydamlıkları oynar. Böylece ışık gerçek görünür, telefon her karede sahneyi yeniden hesaplamaz.
 */
const RESIM = {
  tur_los: require('../../assets/sahne/tur_los.jpg'), tur_sicak: require('../../assets/sahne/tur_sicak.jpg'), tur_dogru: require('../../assets/sahne/tur_dogru.jpg'), tur_yanlis: require('../../assets/sahne/tur_yanlis.jpg'),
  sonuc: require('../../assets/sahne/sonuc.jpg'), lig: require('../../assets/sahne/lig.jpg'), ben: require('../../assets/sahne/ben.jpg'), ana: require('../../assets/sahne/ana.jpg'),
} as const;
export type Katman = keyof typeof RESIM;
const SIRA = Object.keys(RESIM) as Katman[];
export const DAMLA: Record<string, ImageSourcePropType> = { amber: require('../../assets/sahne/damla_amber.webp'), dogru: require('../../assets/sahne/damla_dogru.webp'), yanlis: require('../../assets/sahne/damla_yanlis.webp') };
export const TOP: Record<string, ImageSourcePropType> = {
  oyna: require('../../assets/sahne/oyna.webp'), genel: require('../../assets/sahne/top_genel.webp'), tarih: require('../../assets/sahne/top_tarih.webp'), cografya: require('../../assets/sahne/top_cografya.webp'),
  bilim: require('../../assets/sahne/top_bilim.webp'), spor: require('../../assets/sahne/top_spor.webp'), edebiyat: require('../../assets/sahne/top_edebiyat.webp'), sinema: require('../../assets/sahne/top_sinema.webp'),
};
export const KONUM = K as unknown as Record<string, number[]>;
const ORAN = 2150 / 990;
/** Görüntü ekranı kaplar ve üstten hizalanır; taşan kısım alttan kırpılır. */
export function yerlesim(w: number, h: number) {
  const W = Math.max(w, h / ORAN), H = W * ORAN;
  return { W, H, x: (w - W) / 2, y: 0 };
}
/** Ana ekranda havuz, üstteki kartla alttaki zorluk seçimi arasına ortalanır. */
export function anaYerlesim(w: number, h: number, ust: number, alt: number) {
  const y = yerlesim(w, h), a = KONUM.top_sinema[5], b = KONUM.top_bilim[7], orta = (ust + 134 + h - alt - 152) / 2;
  return { ...y, y: Math.min(0, Math.max(h - y.H, orta - ((a + b) / 2 + 0.012) * y.H)) };
}
/** Sahne nesnesinin ekrandaki yeri: resim kutusu (r) ve nesnenin kendi kutusu (n). */
export function yer(ad: string, y: ReturnType<typeof yerlesim>) {
  const k = KONUM[ad], c = (a: number[]) => ({ x: y.x + a[0] * y.W, y: y.y + a[1] * y.H, w: (a[2] - a[0]) * y.W, h: (a[3] - a[1]) * y.H });
  return { r: c(k), n: k.length > 4 ? c(k.slice(4)) : c(k) };
}
/** Üst sınırı 520 olan oyun çerçevesinin ölçüsü. */
export function useCerceve() { const { width, height } = useWindowDimensions(); return { w: Math.min(width, 520), h: height }; }

type Hedef = Partial<Record<Katman, number>>;
const Baglam = createContext<(h: Hedef, sure?: number) => void>(() => {});
export const useSahne = () => useContext(Baglam);
export function SahneSaglayici({ durgun, children }: { durgun: boolean; children: React.ReactNode }) {
  const { w, h } = useCerceve(), ic = useSafeAreaInsets(), y = yerlesim(w, h), ay = anaYerlesim(w, h, ic.top, ic.bottom).y;
  // Kanca sayısı sabit: katman listesi hiç değişmez.
  const op = Object.fromEntries(SIRA.map((k) => [k, useSharedValue(k === 'ana' ? 1 : 0)])) as Record<Katman, SharedValue<number>>; // eslint-disable-line react-hooks/rules-of-hooks
  const opRef = useRef(op), son = useRef<Hedef>({ ana: 1 }), z = useSharedValue(0);
  const goster = useCallback((hedef: Hedef, sure = 420) => {
    const o = opRef.current, ustVar = (i: number) => SIRA.slice(i + 1).some((k) => (son.current[k] ?? 0) > 0 && !(hedef[k]! > 0)), enUst = Math.max(...SIRA.map((k, i) => (hedef[k]! > 0 ? i : -1)));
    SIRA.forEach((k, i) => {
      const v = hedef[k] ?? 0;
      if (v > 0) { if (ustVar(i)) { cancelAnimation(o[k]); o[k].value = v; } else o[k].value = withTiming(v, { duration: sure }); }
      else if (i > enUst) o[k].value = withTiming(0, { duration: sure });
      else o[k].value = withDelay(sure, withTiming(0, { duration: 1 }));
    });
    son.current = hedef;
  }, []);
  useEffect(() => {
    if (durgun) { z.value = 0; return; }
    z.value = withRepeat(withTiming(1, { duration: 15000, easing: Easing.inOut(Easing.sin) }), -1, true);
    return () => cancelAnimation(z);
  }, [durgun, z]);
  const yakin = useAnimatedStyle(() => ({ transform: [{ scale: 1 + z.value * 0.035 }] }));
  return (
    <Baglam.Provider value={goster}>
      <View style={[StyleSheet.absoluteFill, { overflow: 'hidden', backgroundColor: R.derin, pointerEvents: 'none' }]} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        <Animated.View style={[{ position: 'absolute', left: y.x, top: y.y, width: y.W, height: y.H }, yakin]}>
          {SIRA.map((k) => <KatmanResmi key={k} k={k} op={op[k]} ust={k === 'ana' ? ay : 0} />)}
        </Animated.View>
        {[...Object.values(DAMLA), CEVIZ, PIRINC].map((r, i) => <Image key={i} source={r} style={{ position: 'absolute', width: 2, height: 2, opacity: 0.01 }} fadeDuration={0} />)}
        <Toz durgun={durgun} w={w} h={h} />
      </View>
      {children}
    </Baglam.Provider>
  );
}
function KatmanResmi({ k, op, ust }: { k: Katman; op: SharedValue<number>; ust: number }) {
  const s = useAnimatedStyle(() => ({ opacity: op.value }));
  return <Animated.View style={[{ position: 'absolute', left: 0, top: ust, width: '100%', height: '100%' }, s]}><Image source={RESIM[k]} style={st.dolu} resizeMode="cover" fadeDuration={0} /></Animated.View>;
}
/** Işık huzmesinde yavaşça yükselen toz zerreleri. */
const ZERRE = Array.from({ length: 14 }, (_, i) => ({ x: ((i * 37) % 97) / 97, y: ((i * 53) % 89) / 89, b: 2 + (i % 3), s: 9000 + ((i * 1300) % 7000) }));
function Toz({ durgun, w, h }: { durgun: boolean; w: number; h: number }) {
  if (durgun) return null;
  return <>{ZERRE.map((q, i) => <Zerre key={i} {...q} w={w} h={h} />)}</>;
}
function Zerre({ x, y, b, s, w, h }: { x: number; y: number; b: number; s: number; w: number; h: number }) {
  const p = useSharedValue(0);
  useEffect(() => { p.value = withDelay((s * 7) % 5000, withRepeat(withTiming(1, { duration: s, easing: Easing.linear }), -1, false)); return () => cancelAnimation(p); }, [p, s]);
  const a = useAnimatedStyle(() => ({ opacity: Math.sin(p.value * Math.PI) * 0.55, transform: [{ translateY: -p.value * 90 }, { translateX: Math.sin(p.value * 6.28) * 8 }] }));
  return <Animated.View style={[{ position: 'absolute', left: x * w, top: 60 + y * h * 0.75, width: b, height: b, borderRadius: b, backgroundColor: '#FFE2B0' }, a]} />;
}
/** Suyun üstünde yavaşça salınan cam nesne. `faz` komşuların aynı anda kalkmasını önler. */
export function Salinan({ faz, durgun, genlik = 4, children, style }: { faz: number; durgun: boolean; genlik?: number; children: React.ReactNode; style?: object }) {
  const p = useSharedValue(0);
  useEffect(() => {
    if (durgun) { p.value = 0; return; }
    p.value = withRepeat(withTiming(1, { duration: 4200, easing: Easing.linear }), -1, false); return () => cancelAnimation(p);
  }, [durgun, p]);
  const s = useAnimatedStyle(() => ({ transform: [{ translateY: Math.sin((p.value + faz) * 6.2832) * genlik }] }));
  return <Animated.View style={[style, s]}>{children}</Animated.View>;
}
const PIRINC = require('../../assets/sahne/pirinc.jpg'), CEVIZ = require('../../assets/sahne/ceviz.jpg');
/** Düğme yüzeyi: fırçalanmış pirinç ya da vernikli ceviz. Üst öğe `overflow: 'hidden'` olmalı. */
export const Yuzey = React.memo(function Yuzey({ tur, op = 1 }: { tur: 'pirinc' | 'ceviz'; op?: number }) {
  return <View style={[StyleSheet.absoluteFill, { opacity: op, pointerEvents: 'none' }]}><Image source={tur === 'pirinc' ? PIRINC : CEVIZ} style={st.dolu} resizeMode="stretch" fadeDuration={0} /></View>;
});
const st = StyleSheet.create({ dolu: { width: '100%', height: '100%' } });
