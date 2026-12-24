import React, { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import Animated, { cancelAnimation, Easing, useAnimatedStyle, useSharedValue, withDelay, withRepeat, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { gunSerisi } from '../core/durum';
import { KATEGORILER, type Mod, type Zorluk } from '../core/types';
import { gunAnahtari, gunBitimi, kalanYazi } from '../core/zaman';
import { useOyun } from '../ui/Oyun';
import { Simge } from '../ui/Simge';
import { Su } from '../ui/Su';
import { Bas, Parca, Y } from '../ui/Temel';
import { binlik, KAT, R, rakam, ZOR } from '../ui/tema';

function Nabiz({ i, boy, durgun }: { i: number; boy: number; durgun: boolean }) {
  const p = useSharedValue(durgun ? 0.55 : 0);
  useEffect(() => {
    if (durgun) { p.value = 0.35 + i * 0.25; return; }
    p.value = 0; p.value = withDelay(i * 1300, withRepeat(withTiming(1, { duration: 3900, easing: Easing.out(Easing.quad) }), -1, false));
    return () => cancelAnimation(p);
  }, [durgun, i, p]);
  const s = useAnimatedStyle(() => ({ opacity: (1 - p.value) * 0.55, transform: [{ scale: 0.3 + p.value * 0.7 }] }));
  return <Animated.View style={[{ position: 'absolute', width: boy, height: boy, borderRadius: boy / 2, borderWidth: 3, borderColor: '#5665C9' }, s]} />;
}

export function AnaEkran({ oyna }: { oyna: (m: Mod) => void }) {
  const { d, azHareket, kurtarildi } = useOyun();
  const ic = useSafeAreaInsets(), { width, height } = useWindowDimensions();
  const [z, setZ] = useState<0 | Zorluk>(0);
  const [simdi, setSimdi] = useState(Date.now());
  useEffect(() => { const t = setInterval(() => setSimdi(Date.now()), 30000); return () => clearInterval(t); }, []);
  const gun = gunAnahtari(simdi), oynandi = d.gunlukGunler.includes(gun);
  const gunluk = d.sonuclar.find((s) => s.mod.tur === 'gunluk' && s.gun === gun);
  const yarim = d.gunlukAktif?.tur.mod.tur === 'gunluk' && d.gunlukAktif.tur.mod.gun === gun;
  const seri = gunSerisi(d.gunlukGunler, simdi);
  const havuz = Math.min(Math.min(width, 520) - 12, height * 0.5, 470), orta = havuz * 0.4, damla = Math.max(58, havuz * 0.195);
  const seviye = useSharedValue(1), denizH = Math.round(height * 0.62), denizW = Math.min(width, 520);
  const yarcap = havuz / 2 - damla / 2 - 4;
  const [ay, gg] = [Number(gun.slice(5, 7)), Number(gun.slice(8))];
  const AYLAR = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
  return (
    <View style={{ flex: 1 }}>
    <View style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: denizH, overflow: 'hidden' }}><Su w={denizW} h={denizH} renk="#141C4F" seviye={seviye} durgun={azHareket} /></View>
    <ScrollView style={{ flex: 1 }} contentContainerStyle={{ flexGrow: 1, paddingTop: ic.top + 10, paddingHorizontal: 16, paddingBottom: 14 }} showsVerticalScrollIndicator={false}>
      <View style={st.ust}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }} accessible accessibilityRole="header" accessibilityLabel="Şıpbil">
          <Simge ad="damla" dolu renk={R.vurgu} boy={30} /><Y b={31} f="ekstra">Şıpbil</Y>
        </View>
        <View style={st.seri} accessible accessibilityLabel={`Günlük seri ${seri} gün`}>
          <Y b={17} f="ekstra" r={seri ? R.vurgu : R.soluk} style={rakam}>{seri}</Y><Y b={15} f="yari" r={R.soluk}>gün seri</Y>
        </View>
      </View>
      {kurtarildi ? <Y b={14} r={R.soluk} style={{ marginTop: 8 }}>Son kayıt okunamadı, bir önceki sağlam kayıttan devam ediyoruz.</Y> : null}

      <Bas onPress={() => oyna({ tur: 'gunluk', gun })} etiket={`Günün onu, ${gg} ${AYLAR[ay - 1]}. ${oynandi ? 'Oynandı' : yarim ? 'Yarım kaldı' : 'Tek hak'}`} style={[st.gunluk, oynandi && { backgroundColor: R.yuzey }]} kapali={oynandi && !gunluk}>
        <View style={[st.tarih, oynandi && { backgroundColor: R.yuzey2 }]}>
          <Y b={25} f="ekstra" r={oynandi ? R.yazi : R.koyu} style={[rakam, { lineHeight: 27 }]}>{gg}</Y><Y b={12} f="kalin" r={oynandi ? R.soluk : R.koyu}>{AYLAR[ay - 1]}</Y>
        </View>
        <View style={{ flex: 1 }}>
          <Y b={20} f="ekstra" r={oynandi ? R.yazi : R.koyu}>Günün 10’u</Y>
          <Y b={15} f="yari" r={oynandi ? R.soluk : '#5B3510'}>
            {oynandi ? `${gunluk ? `${gunluk.dogru}/10 doğru. ` : ''}Yenisine ${kalanYazi(gunBitimi(simdi) - simdi)}` : yarim ? 'Yarım kaldı, sürdür' : 'Herkese aynı 10 soru, tek hak'}
          </Y>
        </View>
        {oynandi && gunluk ? <Y b={24} f="ekstra" r={R.vurgu} style={rakam}>{binlik(gunluk.puan)}</Y> : <Simge ad="ileri" renk={R.koyu} boy={24} kalin={2.8} />}
      </Bas>

      <View style={{ flex: 1, minHeight: havuz + 8, alignItems: 'center', justifyContent: 'center' }}>
        <View style={{ width: havuz, height: havuz, alignItems: 'center', justifyContent: 'center' }}>
          <View style={[st.havuz, { width: havuz * 0.8, height: havuz * 0.8, borderRadius: havuz }]} />
          {[0, 1, 2].map((i) => <Nabiz key={i} i={i} boy={havuz * 0.98} durgun={azHareket} />)}
          {KATEGORILER.map((k, i) => {
            const a = -Math.PI / 2 + (i * 2 * Math.PI) / KATEGORILER.length, K = KAT[k];
            return (
              <View key={k} style={{ position: 'absolute', left: havuz / 2 + yarcap * Math.cos(a) - damla / 2 - 8, top: havuz / 2 + yarcap * Math.sin(a) - damla / 2, width: damla + 16, alignItems: 'center' }}>
                <Bas onPress={() => oyna(z ? { tur: 'zorluk', z, k } : { tur: 'kategori', k })} etiket={`${K.ad} turu${z ? ', ' + ZOR[z] : ''}`} cok={0.9}
                  style={{ width: damla, height: damla, borderRadius: damla / 2, backgroundColor: R.yuzey, borderWidth: 2.5, borderColor: K.renk, alignItems: 'center', justifyContent: 'center' }}>
                  <Simge ad={k} renk={K.renk} boy={damla * 0.42} />
                  <Y b={12.5} f="kalin" numberOfLines={1} adjustsFontSizeToFit maxFontSizeMultiplier={1.1} style={{ maxWidth: damla - 10, lineHeight: 15 }}>{K.kisa}</Y>
                </Bas>
              </View>
            );
          })}
          <Bas onPress={() => oyna(z ? { tur: 'zorluk', z } : { tur: 'karisik' })} etiket={z ? `${ZOR[z]} karışık tur oyna` : 'Karışık tur oyna'} cok={0.93}
            style={[st.oyna, { width: orta, height: orta, borderRadius: orta / 2 }]}>
            <Y b={orta * 0.25} f="ekstra" r={R.koyu} maxFontSizeMultiplier={1}>Oyna</Y>
            <Y b={14} f="kalin" r="#5B3510" maxFontSizeMultiplier={1.1}>{z ? ZOR[z] : 'Karışık'}</Y>
          </Bas>
        </View>
      </View>
      <Parca etiket="Zorluk" deger={z} sec={setZ} secenek={[{ v: 0 as const, ad: 'Dengeli' }, { v: 1 as const, ad: 'Kolay' }, { v: 2 as const, ad: 'Orta' }, { v: 3 as const, ad: 'Zor' }]} />
      <Y b={14} r={R.soluk} orta style={{ marginTop: 8 }}>{z ? 'Tek zorluk antrenmandır, sıralamaya girmez.' : 'Dengeli turlar sıralamaya girer.'}</Y>
    </ScrollView>
    </View>
  );
}
const st = StyleSheet.create({
  ust: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }, seri: { flexDirection: 'row', gap: 6, alignItems: 'baseline' },
  gunluk: { marginTop: 14, borderRadius: 26, backgroundColor: R.vurgu, padding: 12, paddingRight: 16, flexDirection: 'row', alignItems: 'center', gap: 14 },
  tarih: { width: 66, height: 60, borderRadius: 18, backgroundColor: '#FFD49A', alignItems: 'center', justifyContent: 'center' },
  havuz: { position: 'absolute', backgroundColor: '#1D2768' },
  oyna: { backgroundColor: R.vurgu, alignItems: 'center', justifyContent: 'center', borderBottomWidth: 6, borderBottomColor: R.vurguGolge },
});
