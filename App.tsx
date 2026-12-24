import { useFonts } from 'expo-font';
import { Gabarito_500Medium } from '@expo-google-fonts/gabarito/500Medium';
import { Gabarito_600SemiBold } from '@expo-google-fonts/gabarito/600SemiBold';
import { Gabarito_700Bold } from '@expo-google-fonts/gabarito/700Bold';
import { Gabarito_800ExtraBold } from '@expo-google-fonts/gabarito/800ExtraBold';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import React, { useCallback, useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import type { BitisOzeti } from './src/core/durum';
import type { Cevap, Mod, Tur } from './src/core/types';
import { titresim } from './src/platform/titresim';
import { AnaEkran } from './src/screens/Ana';
import { BenEkrani } from './src/screens/Ben';
import { LigEkrani } from './src/screens/Lig';
import { SonucEkrani } from './src/screens/Sonuc';
import { TurEkrani } from './src/screens/Tur';
import { OyunSaglayici, useOyun } from './src/ui/Oyun';
import { SahneSaglayici, useSahne } from './src/ui/Sahne';
import { Simge } from './src/ui/Simge';
import { Bas, Y, YaziOlcegi } from './src/ui/Temel';
import { R } from './src/ui/tema';

SplashScreen.preventAutoHideAsync().catch(() => {});
type Ekran = { ad: 'sekme' } | { ad: 'tur'; tur: Tur; bas: Cevap[] } | { ad: 'sonuc'; tur: Tur; cevaplar: Cevap[]; ozet: BitisOzeti };
const SEKME = [['oyna', 'Oyna'], ['lig', 'Sıralama'], ['ben', 'Ben']] as const;

function Kabuk() {
  const o = useOyun();
  return <SahneSaglayici durgun={o.azHareket}><Ekranlar /></SahneSaglayici>;
}
function Ekranlar() {
  const o = useOyun(), ic = useSafeAreaInsets(), sahne = useSahne();
  const [sekme, setSekme] = useState<(typeof SEKME)[number][0]>('oyna'), [e, setE] = useState<Ekran>({ ad: 'sekme' });
  useEffect(() => { if (o.hazir) SplashScreen.hideAsync().catch(() => {}); }, [o.hazir]);
  useEffect(() => { if (e.ad === 'sekme') sahne({ [sekme === 'oyna' ? 'ana' : sekme]: 1 }); }, [e.ad, sekme, sahne]);
  const bitir = useCallback((tur: Tur, cevaplar: Cevap[]) => setE({ ad: 'sonuc', tur, cevaplar, ozet: o.bitir(tur, cevaplar) }), [o]);
  const oyna = useCallback((mod: Mod) => {
    titresim.dokun();
    if (mod.tur === 'gunluk') { // Bugün oynandıysa yalnız sonucu göster
      if (o.d.gunlukGunler.includes(mod.gun)) { setSekme('lig'); return; }
    }
    const b = o.basla(mod);
    if (!b) return;
    if (b.cevaplar.length >= b.tur.sorular.length) bitir(b.tur, b.cevaplar); else setE({ ad: 'tur', tur: b.tur, bas: b.cevaplar });
  }, [o, bitir]);
  if (!o.hazir) return null;
  return (
    <YaziOlcegi.Provider value={o.d.ayarlar.buyukYazi ? 1.14 : 1}>
      {e.ad === 'tur' ? <TurEkrani key={e.tur.id} tur={e.tur} basCevap={e.bas} bitti={(c) => bitir(e.tur, c)} cik={(n) => { o.terkEt(e.tur, n); setE({ ad: 'sekme' }); }} />
        : e.ad === 'sonuc' ? <SonucEkrani tur={e.tur} cevaplar={e.cevaplar} ozet={e.ozet} ana={() => setE({ ad: 'sekme' })} tekrar={() => { const m = e.tur.mod; setE({ ad: 'sekme' }); oyna(m); }} />
          : (
            <View style={{ flex: 1 }}>
              <View style={{ flex: 1 }}>{sekme === 'oyna' ? <AnaEkran oyna={oyna} /> : sekme === 'lig' ? <LigEkrani /> : <BenEkrani oyna={oyna} />}</View>
              <View style={[st.cubuk, { paddingBottom: Math.max(ic.bottom - 6, 8) }]} accessibilityRole="tablist">
                {SEKME.map(([v, ad]) => (
                  <Bas key={v} rol="tab" secili={v === sekme} etiket={ad} onPress={() => { titresim.secim(); setSekme(v); }} style={st.sekme}>
                    <Simge ad={v} renk={v === sekme ? R.vurgu : R.soluk} dolu={v === sekme && v !== 'lig'} boy={26} /><Y b={13} f="kalin" r={v === sekme ? R.yazi : R.soluk} maxFontSizeMultiplier={1.15}>{ad}</Y>
                  </Bas>))}
              </View>
            </View>)}
    </YaziOlcegi.Provider>
  );
}
export default function App() {
  const [yuklendi, hata] = useFonts({ Gabarito_500Medium, Gabarito_600SemiBold, Gabarito_700Bold, Gabarito_800ExtraBold });
  if (!yuklendi && !hata) return null;
  return (
    <SafeAreaProvider style={{ backgroundColor: R.derin }}>
      <StatusBar style="light" />
      <View style={st.cerceve}><OyunSaglayici><Kabuk /></OyunSaglayici></View>
    </SafeAreaProvider>
  );
}
const st = StyleSheet.create({
  cerceve: { flex: 1, backgroundColor: R.zemin, width: '100%', maxWidth: 520, alignSelf: 'center', overflow: 'hidden' },
  cubuk: { flexDirection: 'row', backgroundColor: '#070A16EB', borderTopWidth: 1, borderTopColor: '#8D6D4288', paddingTop: 8 }, sekme: { flex: 1, alignItems: 'center', gap: 2, minHeight: 48, justifyContent: 'center' },
});
