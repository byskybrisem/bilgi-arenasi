import React, { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { cancelAnimation, Easing, useAnimatedStyle, useSharedValue, withDelay, withRepeat, withTiming, type SharedValue } from 'react-native-reanimated';
import Svg, { Defs, LinearGradient, Path, Stop } from 'react-native-svg';

/** Yatayda dikişsiz dalga: iki periyot çizilir, bir periyot kaydırılır. */
function dalga(w: number, h: number, g: number) {
  const q = w / 4; let d = `M0 ${g}`;
  for (let i = 0; i < 8; i++) d += ` q${q / 2} ${i % 2 ? g : -g} ${q} 0`;
  return d + ` V${h} H0 Z`;
}
/**
 * Sorunun arkasındaki su: seviye = kalan süre. Yalnız transform oynar, yani her kare arayüz iş parçacığında
 * hesaplanır; soru metni yeniden çizilmez.
 */
export const Su = React.memo(function Su({ w, h, renk, seviye, durgun }: { w: number; h: number; renk: string; seviye: SharedValue<number>; durgun: boolean }) {
  const x = useSharedValue(0);
  useEffect(() => {
    if (durgun) { x.value = 0; return; }
    x.value = withRepeat(withTiming(1, { duration: 3600, easing: Easing.linear }), -1, false);
    return () => cancelAnimation(x);
  }, [durgun, x]);
  const on = useAnimatedStyle(() => ({ transform: [{ translateX: -w * x.value }, { translateY: (1 - seviye.value) * (h + 14) }] }));
  const arka = useAnimatedStyle(() => ({ transform: [{ translateX: -w + w * x.value }, { translateY: (1 - seviye.value) * (h + 14) - 5 }] }));
  if (!w || !h) return null;
  return (
    <View style={[StyleSheet.absoluteFill, { pointerEvents: 'none' }]} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <Animated.View style={[{ position: 'absolute', width: w * 2, height: h + 14 }, arka]}>
        <Svg width={w * 2} height={h + 14}><Path d={dalga(w, h + 14, 7)} fill={renk} opacity={0.32} /></Svg>
      </Animated.View>
      <Animated.View style={[{ position: 'absolute', width: w * 2, height: h + 14 }, on]}>
        <Svg width={w * 2} height={h + 14}><Defs><LinearGradient id={'su' + renk.slice(1)} x1="0" y1="0" x2="0" y2="1"><Stop offset="0" stopColor={renk} stopOpacity={0.82} /><Stop offset="0.55" stopColor={renk} stopOpacity={0.5} /><Stop offset="1" stopColor={renk} stopOpacity={0.22} /></LinearGradient></Defs><Path d={dalga(w, h + 14, 9)} fill={`url(#su${renk.slice(1)})`} stroke="#FFFFFF" strokeOpacity={0.55} strokeWidth={1.5} /></Svg>
      </Animated.View>
    </View>
  );
});
/** Damlanın düştüğü yerden yayılan halkalar. `an` her değiştiğinde bir kez oynar. */
export function Halkalar({ an, x, y, renk, boy = 340, adet = 3 }: { an: number; x: number; y: number; renk: string; boy?: number; adet?: number }) {
  return (
    <View style={[StyleSheet.absoluteFill, { pointerEvents: 'none' }]}>
      {Array.from({ length: adet }, (_, i) => <TekHalka key={i} an={an} i={i} x={x} y={y} renk={renk} boy={boy} />)}
    </View>
  );
}
function TekHalka({ an, i, x, y, renk, boy }: { an: number; i: number; x: number; y: number; renk: string; boy: number }) {
  const p = useSharedValue(1);
  useEffect(() => {
    if (!an) return;
    p.value = 0; p.value = withDelay(i * 110, withTiming(1, { duration: 720, easing: Easing.out(Easing.cubic) }));
  }, [an, i, p]);
  const s = useAnimatedStyle(() => ({ opacity: (1 - p.value) * 0.85, transform: [{ scale: 0.05 + p.value * 0.95 }] }));
  return <Animated.View style={[{ position: 'absolute', left: x - boy / 2, top: y - boy / 2, width: boy, height: boy, borderRadius: boy / 2, borderWidth: 5 - i, borderColor: renk }, s]} />;
}
