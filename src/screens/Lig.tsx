import React, { useEffect, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { HAFTALIK_TUR, KATEGORI_TUR, ligPuani, ligTanimi, TUM_ZAMAN_TUR, type LigTuru } from '../core/lig';
import { KATEGORILER, type Kategori } from '../core/types';
import { gunBitimi, haftaBitimi, kalanYazi } from '../core/zaman';
import { gameCenter, type GcKayit } from '../platform/gamecenter';
import { useOyun } from '../ui/Oyun';
import { useCerceve } from '../ui/Sahne';
import { Simge } from '../ui/Simge';
import { Bas, Dugme, Parca, Y } from '../ui/Temel';
import { binlik, golge, KAT, R, rakam } from '../ui/tema';

type Sekme = 'gunluk' | 'haftalik' | 'tum' | 'kategori';
const KURAL: Record<Sekme, string> = {
  gunluk: 'Herkese aynı 10 soru, günde tek hak. Puanın o turdur.',
  haftalik: `Bu haftaki en iyi ${HAFTALIK_TUR} karışık turunun toplamı.`,
  tum: `Bugüne kadarki en iyi ${TUM_ZAMAN_TUR} karışık turunun toplamı. Hiç sıfırlanmaz.`,
  kategori: `Bu hafta o kategorideki en iyi ${KATEGORI_TUR} turunun toplamı.`,
};
export function LigEkrani() {
  const { d, gc, gcHata, bekleyen, gcYenile } = useOyun(), ic = useSafeAreaInsets(), { h: yuk } = useCerceve();
  const [s, setS] = useState<Sekme>('haftalik'), [k, setK] = useState<Kategori>('genel'), [arkadas, setA] = useState(false);
  const [veri, setVeri] = useState<{ total: number; entries: GcKayit[]; own?: GcKayit } | null>(null), [hata, setHata] = useState<string>(), [yenile, setY] = useState(0);
  const lig: LigTuru = s === 'kategori' ? `k-${k}` : s, simdi = Date.now(), puan = ligPuani(d.sonuclar, lig, simdi);
  useEffect(() => {
    if (gc !== 'acik') return;
    let canli = true; setVeri(null); setHata(undefined);
    gameCenter.liste(ligTanimi(lig).id, arkadas).then((v) => canli && setVeri(v)).catch((e) => canli && setHata(String(e?.message ?? e)));
    return () => { canli = false; };
  }, [gc, lig, arkadas, yenile, d.defter]);
  const biter = s === 'tum' ? null : s === 'gunluk' ? gunBitimi(simdi) : haftaBitimi(simdi);
  return (
    <ScrollView contentContainerStyle={{ paddingTop: ic.top + 14, paddingHorizontal: 16, paddingBottom: 24 }} showsVerticalScrollIndicator={false}>
      <Y b={31} f="ekstra" accessibilityRole="header" style={[golge, { marginBottom: yuk >= 800 ? yuk * 0.3 : 14 }]}>Sıralama</Y>
      <Parca etiket="Lig" deger={s} sec={setS} secenek={[{ v: 'gunluk', ad: 'Bugün' }, { v: 'haftalik', ad: 'Hafta' }, { v: 'tum', ad: 'Hep' }, { v: 'kategori', ad: 'Kategori' }]} />
      {s === 'kategori' ? (
        <View style={st.katlar} accessibilityRole="radiogroup">{KATEGORILER.map((x) => (
          <Bas key={x} rol="radio" secili={x === k} etiket={KAT[x].ad} onPress={() => setK(x)} style={[st.kat, x === k && { backgroundColor: KAT[x].renk }]}><Simge ad={x} boy={22} renk={x === k ? R.koyu : KAT[x].renk} /></Bas>
        ))}</View>
      ) : null}

      <View style={st.yerel}>
        <Y b={15} f="yari" r={R.soluk}>Bu telefondaki puanın{s === 'kategori' ? `, ${KAT[k].ad}` : ''}</Y>
        <Y b={48} f="ekstra" r={puan ? R.vurgu : R.soluk} style={[rakam, { lineHeight: 56 }]}>{binlik(puan)}</Y>
        <Y b={15} r={R.yazi}>{KURAL[s]}</Y>
        {biter ? <View style={st.kalan}><Simge ad="saat" boy={18} renk={R.soluk} /><Y b={15} r={R.soluk}>{s === 'gunluk' ? 'Gece 00.00’da' : 'Pazartesi 00.00’da'} sıfırlanır (TSİ). Kalan {kalanYazi(biter - simdi)}</Y></View> : null}
      </View>

      <Y b={22} f="kalin" style={[golge, { marginTop: 22, marginBottom: 8 }]}>Dünya sıralaması</Y>
      {gc === 'yok' ? (
        <View style={st.kutu}><Y b={17} f="yari">Burada dünya sıralaması yok</Y>
          <Y b={16} r={R.soluk} style={{ marginTop: 6 }}>Gerçek sıralama Apple Game Center ile yalnız iPhone uygulamasında çalışır. Bu deneme sürümünde sahte oyuncu göstermiyoruz, puanların bu cihazda durur.</Y></View>
      ) : gc === 'bagsiz' ? (
        <View style={st.kutu}><Y b={17} f="yari">Puanını dünyayla yarıştır</Y>
          <Y b={16} r={R.soluk} style={{ marginVertical: 8 }}>Apple’ın Game Center’ını kullanıyoruz; ayrıca hesap açmazsın. Bağlanınca bu dönemin puanı gönderilir.</Y>
          <Dugme ad="Game Center’a bağlan" onPress={gcYenile} /></View>
      ) : gc === 'kapali' ? (
        <View style={st.kutu}><Y b={17} f="yari">Game Center kapalı</Y>
          <Y b={16} r={R.soluk} style={{ marginVertical: 8 }}>Oyun aynen çalışır, puanların telefonda durur. Ayarlar’dan Game Center’a girersen bu dönemin puanı kendiliğinden gönderilir.</Y>
          <Dugme ad="Yeniden dene" tur="ikinci" onPress={gcYenile} /></View>
      ) : (
        <View style={st.kutu}>
          <Parca etiket="Kimler" deger={arkadas ? 1 : 0} sec={(v) => setA(!!v)} secenek={[{ v: 0, ad: 'Herkes' }, { v: 1, ad: 'Arkadaşlar' }]} />
          {hata ? (<View style={{ marginTop: 14, gap: 10 }}><Y b={16} r={R.soluk}>{hata.includes('LIG_YOK') ? 'Bu lig henüz App Store Connect’te açılmamış.' : 'Sıralama alınamadı. Bağlantı gelince yeniden denenir, puanın kaybolmaz.'}</Y><Dugme ad="Yeniden dene" tur="ikinci" onPress={() => setY((x) => x + 1)} /></View>)
            : !veri ? <ActivityIndicator color={R.vurgu} style={{ margin: 24 }} />
              : !veri.entries.length ? <Y b={16} r={R.soluk} style={{ marginTop: 14 }}>Bu dönemde henüz kimse yok. İlk sen ol.</Y>
                : [...veri.entries, ...(veri.own && !veri.entries.some((e) => e.isLocal) ? [veri.own] : [])].map((e, i) => (
                  <View key={i} style={[st.satir, e.isLocal && st.ben]} accessible accessibilityLabel={`${e.rank}. sıra, ${e.name}, ${e.score} puan`}>
                    <Y b={18} f="ekstra" r={e.rank <= 3 ? R.vurgu : R.soluk} style={[rakam, { width: 46 }]}>{e.rank}</Y><Y b={17} f="yari" numberOfLines={1} style={{ flex: 1 }}>{e.name}</Y><Y b={18} f="ekstra" style={rakam}>{binlik(e.score)}</Y>
                  </View>))}
          <Y b={14} r={R.soluk} style={{ marginTop: 12 }}>Eşit puan aynı sırayı paylaşır; önce ulaşan üstte görünür.</Y>
        </View>
      )}
      {gc !== 'yok' && gc !== 'bagsiz' && bekleyen > 0 ? <Y b={15} r={R.yazi} style={[golge, { marginTop: 12 }]}>{bekleyen} lig puanı gönderilmeyi bekliyor{gcHata ? ', bağlantı gelince yeniden denenecek' : ''}.</Y> : null}
    </ScrollView>
  );
}
const st = StyleSheet.create({
  katlar: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 12 }, kat: { width: 46, height: 46, borderRadius: 16, backgroundColor: R.yuzey, alignItems: 'center', justifyContent: 'center' },
  yerel: { marginTop: 12, backgroundColor: R.zemin2, borderWidth: 1.5, borderColor: '#FFD9A055', borderRadius: 26, padding: 18 }, kalan: { flexDirection: 'row', gap: 6, alignItems: 'center', marginTop: 10 },
  kutu: { borderWidth: 1, borderColor: R.cam, backgroundColor: R.zemin2, borderRadius: 26, padding: 18 }, satir: { flexDirection: 'row', alignItems: 'center', minHeight: 48, paddingHorizontal: 8, borderRadius: 14 }, ben: { backgroundColor: R.yuzey2 },
});
