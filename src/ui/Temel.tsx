import React, { createContext, useContext } from 'react';
import { Pressable, StyleSheet, Text, View, type StyleProp, type TextProps, type TextStyle, type ViewStyle } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring, withTiming } from 'react-native-reanimated';
import { F, R } from './tema';
import { Yuzey } from './Sahne';
import { Simge } from './Simge';

export const YaziOlcegi = createContext(1);
type YProps = TextProps & { b?: number; f?: keyof typeof F; r?: string; orta?: boolean };
/** Dinamik Tip açık; satırlar bozulmasın diye üst sınır 1,35. */
export function Y({ b = 16, f = 'orta', r = R.yazi, orta, style, ...p }: YProps) {
  const o = useContext(YaziOlcegi);
  return <Text maxFontSizeMultiplier={1.35} {...p}
    style={[{ fontFamily: F[f], fontSize: b * o, lineHeight: Math.round(b * o * 1.25), color: r }, orta && { textAlign: 'center' }, style as StyleProp<TextStyle>]} />;
}
const AP = Animated.createAnimatedComponent(Pressable);
/** Basınca içeri çöken dokunma yüzeyi; bütün düğmelerin temeli. */
export function Bas({ children, onPress, style, etiket, ipucu, kapali, secili, rol = 'button', cok = 0.965, kimlik }: {
  kimlik?: string;
  children: React.ReactNode; onPress?: (e: { x: number; y: number }) => void; style?: StyleProp<ViewStyle>; etiket?: string; ipucu?: string;
  kapali?: boolean; secili?: boolean; rol?: 'button' | 'tab' | 'radio' | 'link' | 'switch'; cok?: number;
}) {
  const s = useSharedValue(1);
  const st = useAnimatedStyle(() => ({ transform: [{ scale: s.value }] }));
  return (
    <AP testID={kimlik} accessibilityRole={rol} accessibilityLabel={etiket} accessibilityHint={ipucu} disabled={kapali}
      accessibilityState={{ disabled: !!kapali, selected: secili, checked: rol === 'switch' || rol === 'radio' ? !!secili : undefined }}
      onPressIn={() => { s.value = withTiming(cok, { duration: 70 }); }}
      onPressOut={() => { s.value = withSpring(1, { damping: 14, stiffness: 320 }); }}
      onPress={(e) => onPress?.({ x: e.nativeEvent.locationX ?? 0, y: e.nativeEvent.locationY ?? 0 })}
      style={[st, style]}>{children}</AP>
  );
}
export function Dugme({ ad, onPress, tur = 'ana', simge, style, kapali, ipucu }: {
  ad: string; onPress: () => void; tur?: 'ana' | 'ikinci' | 'sade'; simge?: string; style?: StyleProp<ViewStyle>; kapali?: boolean; ipucu?: string;
}) {
  const renk = tur === 'ana' ? R.koyu : R.yazi;
  return (
    <Bas onPress={onPress} etiket={ad} ipucu={ipucu} kapali={kapali}
      style={[st.dugme, tur === 'ana' ? st.ana : tur === 'ikinci' ? st.ikinci : st.sade, kapali && { opacity: 0.45 }, style]}>
      {tur === 'sade' ? null : <Yuzey tur={tur === 'ana' ? 'pirinc' : 'ceviz'} />}
      {simge ? <Simge ad={simge} renk={renk} boy={22} kalin={2.3} /> : null}
      <Y b={18} f="kalin" r={renk} numberOfLines={1} adjustsFontSizeToFit>{ad}</Y>
    </Bas>
  );
}
export function Parca<T extends string | number>({ secenek, deger, sec, etiket }: { secenek: { v: T; ad: string }[]; deger: T; sec: (v: T) => void; etiket: string }) {
  return (
    <View style={st.parca} accessibilityRole="radiogroup" accessibilityLabel={etiket}>
      {secenek.map((o) => {
        const s = o.v === deger;
        return (
          <Bas key={String(o.v)} rol="radio" secili={s} etiket={o.ad} onPress={() => sec(o.v)} style={[st.parcaIc, s && st.parcaSecili]}>
            {s ? <Yuzey tur="pirinc" /> : null}
            <Y b={15} f={s ? 'kalin' : 'yari'} r={s ? R.koyu : R.soluk} numberOfLines={1} adjustsFontSizeToFit>{o.ad}</Y>
          </Bas>
        );
      })}
    </View>
  );
}
const st = StyleSheet.create({
  dugme: { minHeight: 56, borderRadius: 18, overflow: 'hidden', paddingHorizontal: 20, flexDirection: 'row', gap: 10, alignItems: 'center', justifyContent: 'center' },
  ana: { backgroundColor: R.vurgu, borderWidth: 1, borderColor: '#FFE3AE', borderBottomWidth: 4, borderBottomColor: R.vurguGolge },
  ikinci: { backgroundColor: R.yuzey2, borderWidth: 1.5, borderColor: R.cizgi, borderBottomWidth: 4, borderBottomColor: '#3A2A16' }, sade: { backgroundColor: 'transparent' },
  parca: { flexDirection: 'row', backgroundColor: '#05070FD9', borderRadius: 18, padding: 4, borderWidth: 1, borderColor: R.cam },
  parcaIc: { flex: 1, minHeight: 44, borderRadius: 14, overflow: 'hidden', alignItems: 'center', justifyContent: 'center', paddingHorizontal: 4 },
  parcaSecili: { backgroundColor: R.vurgu },
});
