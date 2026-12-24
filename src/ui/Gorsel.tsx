import React from 'react';
import { View } from 'react-native';
import Svg, { G, Path, Rect } from 'react-native-svg';
import sekiller from '../../content/haritalar.json';
import bayraklar from '../../content/bayraklar.json';
import { R } from './tema';
type Sekil = { w: number; h: number; d: string };
type Bayrak = { yon: 'yatay' | 'dikey'; renk: string[]; oran?: number[]; en: number };
/** Harita: Natural Earth (kamu malı) sınırlarından çizilir. Bayrak: şeritlerden kodla çizilir. */
export function SoruGorseli({ tip, kod, boy, renk }: { tip: 'harita' | 'bayrak'; kod: string; boy: number; renk: string }) {
  if (tip === 'harita') {
    const s = (sekiller as Record<string, Sekil>)[kod];
    if (!s) return null;
    const o = Math.min((boy * 1.9) / s.w, boy / s.h);
    return (
      <View accessible accessibilityRole="image" accessibilityLabel="Ülke haritası silueti">
        <Svg width={s.w * o} height={s.h * o} viewBox={`-2 -2 ${s.w + 4} ${s.h + 4}`}><Path d={s.d} fill={renk} stroke={R.yazi} strokeWidth={1 / o} fillRule="evenodd" /></Svg>
      </View>
    );
  }
  const b = (bayraklar as Record<string, Bayrak>)[kod];
  if (!b) return null;
  const w = boy * b.en, t = (b.oran ?? b.renk.map(() => 1)), top = t.reduce((a, x) => a + x, 0);
  let k = 0;
  return (
    <View accessible accessibilityRole="image" accessibilityLabel={`Bayrak: ${b.yon} şeritler, ${b.renk.map((r) => RENK_AD[r] ?? '').join(', ')}`}
      style={{ borderRadius: 8, overflow: 'hidden', borderWidth: 1, borderColor: '#FFFFFF55' }}>
      <Svg width={w} height={boy}><G>{b.renk.map((r, i) => {
        const p = k / top, n = t[i] / top; k += t[i];
        return b.yon === 'yatay' ? <Rect key={i} x={0} y={p * boy} width={w} height={n * boy + 0.6} fill={r} /> : <Rect key={i} x={p * w} y={0} width={n * w + 0.6} height={boy} fill={r} />;
      })}</G></Svg>
    </View>
  );
}
const RENK_AD: Record<string, string> = { '#FFFFFF': 'beyaz' };
Object.entries({ kırmızı: ['#CE1126', '#EF3340', '#D52B1E', '#ED2939', '#C8102E', '#DA291C', '#AE1C28', '#CE2B37', '#C8313E'], siyah: ['#000000'], sarı: ['#FFCD00', '#FCD116', '#FDDA24', '#FFD700', '#FCDD09', '#FDB913'], mavi: ['#0055A4', '#21468B', '#003DA5', '#0072CE', '#0033A0', '#005BBB', '#4891D9'], yeşil: ['#009246', '#169B62', '#006A44', '#008751', '#14B53A', '#009639', '#436F4D', '#007A5E', '#009E60'], turuncu: ['#FF883E', '#FF8200', '#F2A800'] })
  .forEach(([ad, l]) => l.forEach((x) => { RENK_AD[x] = ad; }));
