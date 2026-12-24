import React, { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { gunSerisi, ROZETLER } from '../core/durum';
import { KATEGORILER, type Mod } from '../core/types';
import { banka, soruBul, useOyun } from '../ui/Oyun';
import { Simge } from '../ui/Simge';
import { Bas, Dugme, Y } from '../ui/Temel';
import { binlik, golge, KAT, R, rakam } from '../ui/tema';
import { SoruKarti } from './Sonuc';

export function BenEkrani({ oyna }: { oyna: (m: Mod) => void }) {
  const { d, ayar, sifirla } = useOyun(), ic = useSafeAreaInsets();
  const [liste, setListe] = useState<'yanlis' | 'favori' | null>(null), [emin, setEmin] = useState(false), [adet, setAdet] = useState(30);
  const t = d.toplam, yanlis = Object.keys(d.yanlis).filter((x) => soruBul.has(x)), favori = d.favori.filter((x) => soruBul.has(x));
  const kap = { paddingTop: ic.top + 14, paddingHorizontal: 16, paddingBottom: 28 };
  if (liste) {
    const l = liste === 'yanlis' ? yanlis : favori;
    return (
      <ScrollView key={liste} contentContainerStyle={kap}>
        <Bas etiket="Geri" onPress={() => setListe(null)} style={st.geri}><Simge ad="geri" renk={R.soluk} /><Y b={17} f="yari" r={R.soluk}>Ben</Y></Bas>
        <Y b={31} f="ekstra" accessibilityRole="header" style={golge}>{liste === 'yanlis' ? 'Yanlışlarım' : 'Favorilerim'}</Y>
        <Y b={16} r={R.yazi} style={[golge, { marginVertical: 8 }]}>{liste === 'yanlis' ? 'Tekrarda iki kez doğru bilince listeden çıkar.' : 'Yıldızladığın sorular.'}</Y>
        {l.length ? <Dugme ad={`${Math.min(10, l.length)} soruluk tekrar`} simge="tekrar" onPress={() => oyna({ tur: 'tekrar', liste })} style={{ marginBottom: 14 }} />
          : <View style={st.kutu}><Y b={17}>{liste === 'yanlis' ? 'Burası boş. Yanlış bildiğin sorular burada toplanır.' : 'Burası boş. Tur sonunda yıldıza dokunduğun sorular burada toplanır.'}</Y></View>}
        {l.slice(0, adet).map((x) => <SoruKarti key={x} soru={soruBul.get(x)!} />)}
        {l.length > adet ? <Dugme ad="Daha fazla" tur="ikinci" onPress={() => setAdet(adet + 30)} /> : null}
      </ScrollView>
    );
  }
  const rakamlar: [string, string][] = [
    ['Tur', binlik(t.tur)], ['Doğruluk', t.soru ? `%${Math.round((100 * t.dogru) / t.soru)}` : '–'], ['En uzun seri', String(t.enUzunSeri)],
    ['Karışık rekor', binlik(d.rekor.karisik ?? 0)], ['Günlük rekor', binlik(d.rekor.gunluk ?? 0)], ['Gün serisi', String(gunSerisi(d.gunlukGunler, Date.now()))],
  ];
  return (
    <ScrollView contentContainerStyle={kap} showsVerticalScrollIndicator={false}>
      <Y b={31} f="ekstra" accessibilityRole="header" style={golge}>Ben</Y>
      <View style={st.izgara}>{rakamlar.map(([a, v]) => <View key={a} style={st.hucre} accessible accessibilityLabel={`${a}: ${v}`}><Y b={27} f="ekstra" style={rakam} numberOfLines={1} adjustsFontSizeToFit>{v}</Y><Y b={14} r={R.soluk}>{a}</Y></View>)}</View>
      <View style={{ flexDirection: 'row', gap: 10, marginTop: 10 }}>
        {([['yanlis', 'Yanlışlarım', yanlis.length, 'tekrar'], ['favori', 'Favorilerim', favori.length, 'yildiz']] as const).map(([v, a, n, s]) => (
          <Bas key={v} etiket={`${a}, ${n} soru`} onPress={() => setListe(v)} style={st.liste}><Simge ad={s} renk={R.vurgu} /><Y b={17} f="kalin" style={{ flex: 1 }} numberOfLines={1} adjustsFontSizeToFit>{a}</Y><Y b={17} f="ekstra" r={R.soluk}>{n}</Y></Bas>
        ))}
      </View>
      <Y b={21} f="kalin" style={[golge, st.bas]}>Kategoriler</Y>
      <View style={st.kutu}>{KATEGORILER.map((k) => {
        const c = d.kategori[k], o = c?.toplam ? c.dogru / c.toplam : 0;
        return (
          <View key={k} style={st.kat} accessible accessibilityLabel={`${KAT[k].ad}: ${c ? `yüzde ${Math.round(o * 100)}, ${c.toplam} soru` : 'henüz yok'}`}>
            <Simge ad={k} renk={KAT[k].renk} boy={22} /><View style={{ flex: 1, gap: 5 }}>
              <View style={{ flexDirection: 'row' }}><Y b={16} f="yari" style={{ flex: 1 }}>{KAT[k].ad}</Y><Y b={15} r={R.soluk} style={rakam}>{c ? `%${Math.round(o * 100)} · ${c.toplam} soru` : 'henüz yok'}</Y></View>
              <View style={st.ray}><View style={[st.dolu, { width: `${o * 100}%`, backgroundColor: KAT[k].renk }]} /></View>
            </View>
          </View>);
      })}</View>
      <Y b={21} f="kalin" style={[golge, st.bas]}>Rozetler</Y>
      <View style={{ gap: 8 }}>{ROZETLER.map((r) => {
        const v = !!d.rozet[r.id], n = Math.min(r.hedef, r.deger(d, Date.now()));
        return (
          <View key={r.id} style={[st.rozet, v && { backgroundColor: R.yuzey }]} accessible accessibilityLabel={`${r.ad}, ${r.kosul}. ${v ? 'Kazanıldı' : `${n} / ${r.hedef}`}`}>
            <Simge ad={v ? 'damla' : 'kilit'} dolu={v} renk={v ? R.vurgu : R.cizgi} boy={28} /><View style={{ flex: 1 }}><Y b={17} f="kalin" r={v ? R.yazi : R.soluk}>{r.ad}</Y><Y b={15} r={R.soluk}>{r.kosul}</Y></View>
            {v ? <Simge ad="tik" renk={R.dogru} kalin={3} /> : r.hedef > 1 ? <Y b={15} f="kalin" r={R.soluk} style={rakam}>{binlik(n)}/{binlik(r.hedef)}</Y> : null}
          </View>);
      })}</View>
      <Y b={21} f="kalin" style={[golge, st.bas]}>Ayarlar</Y>
      <View style={st.kutu}>{([
        ['titresim', 'Titreşim', 'Doğru, yanlış ve dokunuşlarda'], ['azHareket', 'Az hareket', 'Dalga ve halkaları durdurur'],
        ['buyukYazi', 'Daha büyük yazı', 'iPhone yazı boyuna ek olarak'], ['rahatSure', 'Rahat süre', 'Soru başına 25 saniye. Bu turlar sıralamaya girmez'],
      ] as const).map(([a, ad, alt]) => (
        <Bas key={a} rol="switch" secili={d.ayarlar[a]} etiket={`${ad}. ${alt}`} cok={0.99} onPress={() => ayar({ [a]: !d.ayarlar[a] })} style={st.ayar}>
          <View style={{ flex: 1 }}><Y b={17} f="yari">{ad}</Y><Y b={14} r={R.soluk}>{alt}</Y></View>
          <View style={[st.anahtar, d.ayarlar[a] && { backgroundColor: R.vurgu }]}><View style={[st.top, d.ayarlar[a] && { alignSelf: 'flex-end', backgroundColor: R.koyu }]} /></View>
        </Bas>))}</View>
      <Y b={21} f="kalin" style={[golge, st.bas]}>Hakkında</Y>
      <View style={st.kutu}>
        <Y b={16}>{binlik(banka.sorular.length)} özgün Türkçe soru. Her birinin kaynağı tur sonunda görünür.</Y>
        <Y b={15} r={R.soluk} style={{ marginTop: 8 }}>Ses, reklam ve satın alma yok. Oyun internetsiz çalışır, ilerlemen yalnız bu cihazda durur. Harita çizimleri kamu malı Natural Earth verisinden, yazı tipi açık lisanslı Gabarito.</Y>
      </View>
      {emin ? (
        <View style={[st.kutu, { marginTop: 14, gap: 10 }]}><Y b={17} f="yari">İstatistik, rozet, yanlış ve favoriler silinsin mi? Bu geri alınamaz.</Y>
          <Dugme ad="Vazgeç" onPress={() => setEmin(false)} /><Dugme ad="Hepsini sil" tur="sade" onPress={() => { sifirla(); setEmin(false); }} /></View>
      ) : <Dugme ad="İlerlemeyi sıfırla" tur="sade" onPress={() => setEmin(true)} style={{ marginTop: 10 }} />}
    </ScrollView>
  );
}
const st = StyleSheet.create({
  geri: { flexDirection: 'row', alignItems: 'center', minHeight: 44, alignSelf: 'flex-start', paddingRight: 16 }, bas: { marginTop: 26, marginBottom: 10 },
  izgara: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 14 }, hucre: { flexGrow: 1, flexBasis: '30%', borderWidth: 1, borderColor: R.cam, backgroundColor: R.zemin2, borderRadius: 22, padding: 14 },
  liste: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 10, borderWidth: 1, borderColor: R.cizgi, backgroundColor: R.yuzey, borderRadius: 22, paddingHorizontal: 14, minHeight: 58 },
  kutu: { borderWidth: 1, borderColor: R.cam, backgroundColor: R.zemin2, borderRadius: 26, padding: 16 }, kat: { flexDirection: 'row', gap: 12, alignItems: 'center', paddingVertical: 8 },
  ray: { height: 8, borderRadius: 4, backgroundColor: R.yuzey2, overflow: 'hidden' }, dolu: { height: 8, borderRadius: 4 },
  rozet: { flexDirection: 'row', alignItems: 'center', gap: 12, borderWidth: 1, borderColor: R.cam, backgroundColor: R.zemin2, borderRadius: 22, padding: 14 },
  ayar: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 58 }, anahtar: { width: 54, height: 32, borderRadius: 16, backgroundColor: R.cizgi, padding: 3 }, top: { width: 26, height: 26, borderRadius: 13, backgroundColor: R.yazi },
});
