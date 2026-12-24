import React, { useEffect, useState } from 'react';
import { Image, StyleSheet, View } from 'react-native';
import Animated, { cancelAnimation, Easing, useAnimatedStyle, useSharedValue, withDelay, withRepeat, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { gunSerisi } from '../core/durum';
import { KATEGORILER, type Mod, type Zorluk } from '../core/types';
import { gunAnahtari, gunBitimi, kalanYazi } from '../core/zaman';
import { useOyun } from '../ui/Oyun';
import { Simge } from '../ui/Simge';
import { Salinan, TOP, useCerceve, yer, anaYerlesim, Yuzey } from '../ui/Sahne';
import { Bas, Parca, Y } from '../ui/Temel';
import { binlik, golge, KAT, R, rakam, ZOR } from '../ui/tema';

function Nabiz({ i, boy, oran, durgun }: { i: number; boy: number; oran: number; durgun: boolean }) {
  const p = useSharedValue(durgun ? 0.55 : 0);
  useEffect(() => {
    if (durgun) { p.value = 0.35 + i * 0.25; return; }
    p.value = 0; p.value = withDelay(i * 1300, withRepeat(withTiming(1, { duration: 3900, easing: Easing.out(Easing.quad) }), -1, false));
    return () => cancelAnimation(p);
  }, [durgun, i, p]);
  const s = useAnimatedStyle(() => ({ opacity: (1 - p.value) * 0.55, transform: [{ scaleY: oran }, { scale: 0.3 + p.value * 0.7 }] }));
  return <Animated.View style={[{ position: 'absolute', width: boy, height: boy, borderRadius: boy / 2, borderWidth: 2, borderColor: '#9FE3FF' }, s]} />;
}

export function AnaEkran({ oyna }: { oyna: (m: Mod) => void }) {
  const { d, azHareket, kurtarildi } = useOyun();
  const ic = useSafeAreaInsets();
  const [z, setZ] = useState<0 | Zorluk>(0);
  const [simdi, setSimdi] = useState(Date.now());
  useEffect(() => { const t = setInterval(() => setSimdi(Date.now()), 30000); return () => clearInterval(t); }, []);
  const gun = gunAnahtari(simdi), oynandi = d.gunlukGunler.includes(gun);
  const gunluk = d.sonuclar.find((s) => s.mod.tur === 'gunluk' && s.gun === gun);
  const yarim = d.gunlukAktif?.tur.mod.tur === 'gunluk' && d.gunlukAktif.tur.mod.gun === gun;
  const seri = gunSerisi(d.gunlukGunler, simdi);
  const { w, h } = useCerceve(), y = anaYerlesim(w, h, ic.top, ic.bottom), h_ = yer('havuz', y).r, o = yer('oyna', y);
  const [ay, gg] = [Number(gun.slice(5, 7)), Number(gun.slice(8))];
  const AYLAR = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
  return (
    <View style={{ flex: 1 }}>
    <View style={StyleSheet.absoluteFill}>
      <View style={{ position: 'absolute', left: h_.x, top: h_.y, width: h_.w, height: h_.h, alignItems: 'center', justifyContent: 'center', pointerEvents: 'none' }}>{[0, 1, 2].map((i) => <Nabiz key={i} i={i} boy={h_.w * 0.96} oran={h_.h / h_.w} durgun={azHareket} />)}</View>
      {KATEGORILER.map((k, i) => {
        const K = KAT[k], q = yer('top_' + k, y), en = Math.max(q.n.w + 12, 64);
        return (
          <View key={k} style={{ position: 'absolute', left: q.n.x + q.n.w / 2 - en / 2, top: q.n.y, width: en, alignItems: 'center' }}>
            <Bas onPress={() => oyna(z ? { tur: 'zorluk', z, k } : { tur: 'kategori', k })} etiket={`${K.ad} turu${z ? ', ' + ZOR[z] : ''}`} cok={0.9} style={{ width: en, alignItems: 'center' }}>
              <Salinan faz={i * 0.31} durgun={azHareket} style={{ width: q.n.w, height: q.n.h }}><Image source={TOP[k]} style={{ position: 'absolute', left: q.r.x - q.n.x, top: q.r.y - q.n.y, width: q.r.w, height: q.r.h }} fadeDuration={0} /></Salinan>
              <View style={st.etiket}><Y b={13} f="kalin" numberOfLines={1} maxFontSizeMultiplier={1.1} style={{ lineHeight: 16 }}>{K.kisa}</Y></View>
            </Bas>
          </View>
        );
      })}
      <View style={{ position: 'absolute', left: o.n.x, top: o.n.y, width: o.n.w, height: o.n.h }}>
        <Bas onPress={() => oyna(z ? { tur: 'zorluk', z } : { tur: 'karisik' })} etiket={z ? `${ZOR[z]} karışık tur oyna` : 'Karışık tur oyna'} cok={0.93} style={{ width: o.n.w, height: o.n.h }}>
        <Salinan faz={0.1} durgun={azHareket} genlik={5} style={{ width: o.n.w, height: o.n.h, alignItems: 'center', justifyContent: 'flex-end', paddingBottom: o.n.h * 0.2 }}>
          <Image source={TOP.oyna} style={{ position: 'absolute', left: o.r.x - o.n.x, top: o.r.y - o.n.y, width: o.r.w, height: o.r.h }} fadeDuration={0} />
          <Y b={o.n.w * 0.235} f="ekstra" r={R.koyu} maxFontSizeMultiplier={1}>Oyna</Y>
          <Y b={14} f="kalin" r="#3B2208" maxFontSizeMultiplier={1.1}>{z ? ZOR[z] : 'Karışık'}</Y>
        </Salinan>
        </Bas>
      </View>
    </View>
    <View style={{ position: 'absolute', left: 16, right: 16, top: ic.top + 10 }}>
      <View style={st.ust}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }} accessible accessibilityRole="header" accessibilityLabel="Şıpbil">
          <Simge ad="damla" dolu renk={R.vurgu} boy={30} /><Y b={31} f="ekstra" style={golge}>Şıpbil</Y>
        </View>
        <View style={st.seri} accessible accessibilityLabel={`Günlük seri ${seri} gün`}>
          <Y b={17} f="ekstra" r={seri ? R.vurgu : R.yazi} style={[rakam, golge]}>{seri}</Y><Y b={15} f="yari" r={R.yazi} style={golge}>gün seri</Y>
        </View>
      </View>
      {kurtarildi ? <Y b={14} r={R.soluk} style={{ marginTop: 8 }}>Son kayıt okunamadı, bir önceki sağlam kayıttan devam ediyoruz.</Y> : null}

      <Bas onPress={() => oyna({ tur: 'gunluk', gun })} etiket={`Günün onu, ${gg} ${AYLAR[ay - 1]}. ${oynandi ? 'Oynandı' : yarim ? 'Yarım kaldı' : 'Tek hak'}`} style={[st.gunluk, oynandi && { backgroundColor: R.yuzey }]} kapali={oynandi && !gunluk}>
        {oynandi ? null : <Yuzey tur="pirinc" />}
        <View style={[st.tarih, oynandi && { backgroundColor: R.yuzey2 }]}>
          <Y b={25} f="ekstra" r={oynandi ? R.yazi : R.koyu} style={[rakam, { lineHeight: 27 }]}>{gg}</Y><Y b={12} f="kalin" r={oynandi ? R.soluk : R.koyu}>{AYLAR[ay - 1]}</Y>
        </View>
        <View style={{ flex: 1 }}>
          <Y b={20} f="ekstra" r={oynandi ? R.yazi : R.koyu}>Günün 10’u</Y>
          <Y b={15} f="yari" r={oynandi ? R.soluk : '#3B2208'}>
            {oynandi ? `${gunluk ? `${gunluk.dogru}/10 doğru. ` : ''}Yenisine ${kalanYazi(gunBitimi(simdi) - simdi)}` : yarim ? 'Yarım kaldı, sürdür' : 'Herkese aynı 10 soru, tek hak'}
          </Y>
        </View>
        {oynandi && gunluk ? <Y b={24} f="ekstra" r={R.vurgu} style={rakam}>{binlik(gunluk.puan)}</Y> : <Simge ad="ileri" renk={R.koyu} boy={24} kalin={2.8} />}
      </Bas>

    </View>
    <View style={{ position: 'absolute', left: 16, right: 16, bottom: 12 }}>
      <Parca etiket="Zorluk" deger={z} sec={setZ} secenek={[{ v: 0 as const, ad: 'Dengeli' }, { v: 1 as const, ad: 'Kolay' }, { v: 2 as const, ad: 'Orta' }, { v: 3 as const, ad: 'Zor' }]} />
      <Y b={14} f="yari" r={R.yazi} orta style={[golge, { marginTop: 7 }]}>{z ? 'Tek zorluk antrenmandır, sıralamaya girmez.' : 'Dengeli turlar sıralamaya girer.'}</Y>
    </View>
    </View>
  );
}
const st = StyleSheet.create({
  ust: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }, seri: { flexDirection: 'row', gap: 6, alignItems: 'baseline', backgroundColor: '#070A16D9', borderRadius: 14, borderWidth: 1, borderColor: R.cam, paddingHorizontal: 11, paddingVertical: 5 },
  gunluk: { marginTop: 14, borderRadius: 26, backgroundColor: R.vurgu, overflow: 'hidden', borderWidth: 1, borderColor: '#FFE3AE', padding: 11, paddingRight: 16, flexDirection: 'row', alignItems: 'center', gap: 14 },
  tarih: { width: 66, height: 60, borderRadius: 18, backgroundColor: '#FFD49A', alignItems: 'center', justifyContent: 'center' },
  etiket: { marginTop: 3, backgroundColor: '#070A16D9', borderRadius: 9, paddingHorizontal: 8, paddingVertical: 2, borderWidth: 1, borderColor: R.cam },
});
