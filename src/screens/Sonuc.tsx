import React, { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import Animated, { FadeInDown, ZoomIn } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { BitisOzeti } from '../core/durum';
import { turuHesapla } from '../core/puan';
import type { Cevap, Soru, Tur } from '../core/types';
import { banka, useOyun } from '../ui/Oyun';
import { useCerceve, useSahne, yer, yerlesim } from '../ui/Sahne';
import { Simge } from '../ui/Simge';
import { Bas, Dugme, Y } from '../ui/Temel';
import { binlik, golge, KAT, R, rakam } from '../ui/tema';

export const NEDEN: Record<NonNullable<Tur['neden']>, string> = {
  zorluk: 'Tek zorluk turları sıralamaya girmez.', tekrar: 'Tekrar turu, sıralamaya girmez.', rahat: 'Rahat süre açık, bu tur sıralamaya girmez.',
  'cok-gorulmus': 'Bu soruların çoğunu bu hafta gördün, tur sıralamaya girmedi.', 'gunluk-oynandi': 'Günün hakkı kullanılmıştı, bu tur sayılmadı.',
  saat: 'Telefonun saati geri alınmış görünüyor, tur sıralamaya girmedi.',
};
function useSayac(hedef: number, az: boolean) {
  const [v, setV] = useState(az ? hedef : 0);
  useEffect(() => {
    if (az) { setV(hedef); return; }
    const t0 = Date.now(); let f = 0;
    const adim = () => { const p = Math.min(1, (Date.now() - t0) / 750); setV(Math.round(hedef * (1 - (1 - p) ** 3))); if (p < 1) f = requestAnimationFrame(adim); };
    f = requestAnimationFrame(adim); return () => cancelAnimationFrame(f);
  }, [hedef, az]);
  return v;
}
export function SonucEkrani({ tur, cevaplar, ozet, tekrar, ana }: { tur: Tur; cevaplar: Cevap[]; ozet: BitisOzeti; tekrar: () => void; ana: () => void }) {
  const { azHareket } = useOyun(), ic = useSafeAreaInsets(), s = ozet.sonuc;
  const { puanlar } = turuHesapla(tur, cevaplar, s.bitis), v = useSayac(s.puan, azHareket);
  const sahne = useSahne(), { w, h } = useCerceve(), damla = yer('damla_amber', yerlesim(w, h)).n;
  useEffect(() => { sahne({ sonuc: 1 }, 700); }, [sahne]);
  const oran = s.dogru / Math.max(1, s.toplam), gunluk = tur.mod.tur === 'gunluk';
  const baslik = oran === 1 ? 'Kusursuz!' : oran >= 0.8 ? 'Şıp diye bildin' : oran >= 0.5 ? 'Güzel tur' : 'Bu tur zorluydu';
  return (
    <View style={{ flex: 1 }}>
      <ScrollView contentContainerStyle={{ paddingTop: h >= 800 ? damla.y + damla.h * 1.12 : ic.top + 14, paddingHorizontal: 16, paddingBottom: 20 }} showsVerticalScrollIndicator={false}>
        <View style={st.bas}>
        <Y b={24} f="ekstra" orta accessibilityRole="header">{baslik}</Y>
        <Y b={76} f="ekstra" orta r={R.vurgu} style={[rakam, { lineHeight: 84 }]} maxFontSizeMultiplier={1.1} accessibilityLabel={`${s.puan} puan`}>{binlik(v)}</Y>
        <Y b={16} f="yari" orta r={R.soluk}>
          {ozet.yeniRekor ? (ozet.oncekiRekor ? `Yeni rekor! Eskisi ${binlik(ozet.oncekiRekor)}` : 'İlk rekorun bu') : ozet.oncekiRekor ? `Rekorun ${binlik(ozet.oncekiRekor)}` : 'puan'}
        </Y>
        <View style={st.serit} accessible accessibilityLabel={`${s.toplam} sorudan ${s.dogru} doğru`}>
          {puanlar.map((p, i) => (
            <Animated.View key={i} entering={azHareket ? undefined : ZoomIn.delay(i * 45).duration(180)} style={[st.pul, { backgroundColor: p.dogru ? R.dogru : 'transparent', borderColor: p.dogru ? R.dogru : R.yanlis }]}>
              <Simge ad={p.dogru ? 'tik' : 'kapat'} boy={16} kalin={3.4} renk={p.dogru ? R.koyu : R.yanlis} />
            </Animated.View>
          ))}
        </View>
        </View>
        <View style={st.dokum}>
          {([['Doğru cevap', s.dokum.taban, `${s.dogru}/${s.toplam}`], ['Hız', s.dokum.hiz, s.ortMs ? `ort. ${(s.ortMs / 1000).toFixed(1).replace('.', ',')} sn` : ''], ['Seri', s.dokum.seri, `en uzun ${s.enUzunSeri}`]] as const).map(([a, p, n]) => (
            <View key={a} style={st.satir}><Y b={17} f="yari" style={{ flex: 1 }}>{a}</Y><Y b={15} r={R.soluk}>{n}</Y><Y b={19} f="ekstra" style={[rakam, { minWidth: 70, textAlign: 'right' }]}>{binlik(p)}</Y></View>
          ))}
        </View>
        <Y b={15} r={R.soluk} orta style={st.not}>{s.neden ? NEDEN[s.neden] : gunluk ? 'Günlük sıralamana işlendi. Yarın yeni 10 soru var.' : 'Sıralama puanına işlendi.'}</Y>
        {ozet.yeniRozetler.map((r) => (
          <Animated.View key={r.id} entering={azHareket ? undefined : FadeInDown.delay(500)} style={st.rozet}>
            <Simge ad="damla" dolu renk={R.vurgu} boy={30} />
            <View style={{ flex: 1 }}><Y b={18} f="kalin">Yeni rozet: {r.ad}</Y><Y b={15} r={R.soluk}>{r.kosul}</Y></View>
          </Animated.View>
        ))}
        <Y b={20} f="kalin" style={[golge, { marginTop: 24, marginBottom: 8 }]}>Sorular</Y>
        {tur.sorular.map(({ soru }, i) => <SoruKarti key={soru.id} soru={soru} dogru={puanlar[i].dogru} secim={cevaplar[i]?.secim ?? null} />)}
      </ScrollView>
      <View style={[st.alt, { paddingBottom: Math.max(ic.bottom, 14) }]}>
        <Dugme ad="Ana ekran" tur="ikinci" onPress={ana} style={{ flex: gunluk ? 1 : 0.8 }} />
        {gunluk ? null : <Dugme ad="Tekrar oyna" simge="tekrar" onPress={tekrar} style={{ flex: 1.3 }} />}
      </View>
    </View>
  );
}
export function SoruKarti({ soru, dogru, secim }: { soru: Soru; dogru?: boolean; secim?: string | string[] | null }) {
  const { d, favori } = useOyun(), fav = d.favori.includes(soru.id), k = banka.kaynaklar[soru.n];
  const yaz = (x: string | string[]) => (Array.isArray(x) ? x.join(' → ') : x);
  return (
    <View style={st.kart}>
      <View style={{ flexDirection: 'row', gap: 10, alignItems: 'flex-start' }}>
        <View style={{ paddingTop: 2 }}><Simge ad={dogru === undefined ? soru.k : dogru ? 'tik' : 'kapat'} renk={dogru === undefined ? KAT[soru.k].renk : dogru ? R.dogru : R.yanlis} boy={20} kalin={dogru === undefined ? 1.9 : 3} /></View>
        <Y b={17} f="yari" style={{ flex: 1 }}>{soru.s}{soru.t === 'harita' || soru.t === 'bayrak' ? ' (görselli soru)' : ''}</Y>
        <Bas rol="switch" secili={fav} etiket={fav ? 'Favoriden çıkar' : 'Favoriye ekle'} onPress={() => favori(soru.id)} style={st.yildiz}><Simge ad="yildiz" boy={24} renk={fav ? R.vurgu : R.soluk} dolu={fav} /></Bas>
      </View>
      <View style={{ paddingLeft: 30, gap: 4 }}>
        {dogru === false && secim ? <Y b={16} r={R.yanlis}>Sen: {yaz(secim)}</Y> : null}
        <Y b={16} f="kalin" r={R.dogru}>{yaz(soru.d)}</Y>
        <Y b={16} r={R.soluk}>{soru.a}</Y>
        <Y b={13} r={R.soluk}>Kaynak: {k?.ad}</Y>
      </View>
    </View>
  );
}
const st = StyleSheet.create({
  bas: { backgroundColor: R.zemin2, borderRadius: 26, borderWidth: 1.5, borderColor: '#FFD9A055', paddingTop: 12, paddingHorizontal: 8, marginBottom: 10 },
  serit: { flexDirection: 'row', justifyContent: 'center', gap: 4, marginVertical: 14 }, pul: { width: 28, height: 28, borderRadius: 15, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  not: { marginTop: 10, backgroundColor: R.zemin2, borderRadius: 14, paddingVertical: 8, paddingHorizontal: 12, overflow: 'hidden' },
  dokum: { borderWidth: 1, borderColor: R.cam, backgroundColor: R.zemin2, borderRadius: 24, paddingHorizontal: 18, paddingVertical: 6 }, satir: { flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 44 },
  rozet: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: R.yuzey, borderRadius: 22, padding: 14, marginTop: 12 },
  kart: { borderWidth: 1, borderColor: R.cam, backgroundColor: R.zemin2, borderRadius: 22, padding: 14, marginBottom: 10, gap: 6 }, yildiz: { width: 44, height: 44, marginTop: -10, marginRight: -8, alignItems: 'center', justifyContent: 'center' },
  alt: { flexDirection: 'row', gap: 10, paddingHorizontal: 16, paddingTop: 12, backgroundColor: '#070A16EB', borderTopWidth: 1, borderTopColor: '#8D6D4288' },
});
