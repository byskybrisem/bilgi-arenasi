import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AccessibilityInfo, Image, StyleSheet, useWindowDimensions, View } from 'react-native';
import Animated, { cancelAnimation, Easing, FadeIn, FadeInDown, FadeOut, useAnimatedStyle, useSharedValue, withSequence, withSpring, withTiming, ZoomIn } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { dogruMu, limit, soruPuani } from '../core/puan';
import type { Cevap, Puanli, Tur } from '../core/types';
import { titresim } from '../platform/titresim';
import { SoruGorseli } from '../ui/Gorsel';
import { useOyun } from '../ui/Oyun';
import { DAMLA, Salinan, useCerceve, useSahne, yer, yerlesim, Yuzey } from '../ui/Sahne';
import { Simge } from '../ui/Simge';
import { Halkalar, Su } from '../ui/Su';
import { Bas, Dugme, Y } from '../ui/Temel';
import { binlik, golge, KAT, R, rakam, ZOR } from '../ui/tema';

type Faz = 'okuma' | 'cevap' | 'sonuc';
export function TurEkrani({ tur, basCevap, bitti, cik }: { tur: Tur; basCevap: Cevap[]; bitti: (c: Cevap[]) => void; cik: (gorulen: number) => void }) {
  const { azHareket, gunlukKaydet, d: durumu } = useOyun(), sahne = useSahne(), cerceve = useCerceve();
  const ic = useSafeAreaInsets(), { height, fontScale } = useWindowDimensions();
  const [cevaplar, setCevaplar] = useState<Cevap[]>(basCevap);
  const [i, setI] = useState(basCevap.length);
  const [faz, setFaz] = useState<Faz>('okuma');
  const [secim, setSecim] = useState<string | string[] | null>(null);
  const [sira, setSira] = useState<string[]>([]);
  const [elenen, setElenen] = useState<string[]>([]);
  const [yarilaHakki, setYarila] = useState(!basCevap.some((c) => c.yarila));
  const [sn, setSn] = useState(0), [cikSor, setCikSor] = useState(false);
  const [halka, setHalka] = useState({ an: 0, x: 0, y: 0 });
  const [kap, setKap] = useState({ w: 0, h: 0 });
  const seviye = useSharedValue(1), sars = useSharedValue(0);
  const t0 = useRef(0), kilit = useRef(false), saatler = useRef<ReturnType<typeof setTimeout>[]>([]);
  const ts = tur.sorular[i], soru = ts?.soru, sure = soru ? limit(tur, soru) : 0;
  const temizle = () => { saatler.current.forEach(clearTimeout); saatler.current = []; };
  const sonra = (f: () => void, ms: number) => { saatler.current.push(setTimeout(f, ms)); };

  const puanlar = useMemo(() => {
    let z = 0; const l: Puanli[] = [];
    cevaplar.forEach((c, j) => { const q = tur.sorular[j]; const p = soruPuani(q.soru, c, limit(tur, q.soru), z, q.carpan); z = p.zincir; l.push(p); });
    return l;
  }, [cevaplar, tur]);
  const zincir = puanlar.length ? puanlar[puanlar.length - 1].zincir : 0;
  const toplam = puanlar.reduce((a, p) => a + p.toplam, 0), son = puanlar[puanlar.length - 1];

  const cevapla = useCallback((s: string | string[] | null) => {
    if (kilit.current || !soru) return;
    kilit.current = true; temizle();
    const ms = s === null ? sure : Math.min(sure, Date.now() - t0.current);
    const ok = dogruMu(soru, s);
    cancelAnimation(seviye);
    if (ok) { titresim.dogru(); seviye.value = withSpring(1, { damping: 11, stiffness: 90 }); }
    else { titresim.yanlis(); seviye.value = withTiming(0, { duration: 420 }); if (!azHareket) sars.value = withSequence(withTiming(-9, { duration: 50 }), withTiming(8, { duration: 60 }), withTiming(-5, { duration: 60 }), withTiming(0, { duration: 60 })); }
    const yeni = [...cevaplar, { soruId: soru.id, secim: s, ms, yarila: elenen.length > 0 }];
    setSecim(s); setCevaplar(yeni); setFaz('sonuc'); gunlukKaydet(tur, yeni, false);
    AccessibilityInfo.announceForAccessibility(ok ? 'Doğru' : `${s === null ? 'Süre doldu' : 'Yanlış'}. Doğrusu ${Array.isArray(soru.d) ? soru.d.join(', ') : soru.d}`);
  }, [soru, sure, cevaplar, elenen, azHareket, gunlukKaydet, tur, seviye, sars]);
  const cevaplaRef = useRef(cevapla); cevaplaRef.current = cevapla;

  // Soru açılışı: önce metin, kısa okuma payı, sonra seçenekler ve süre birlikte gelir.
  useEffect(() => {
    if (!soru) return;
    kilit.current = false; setFaz('okuma'); setSecim(null); setSira([]); setElenen([]); seviye.value = withTiming(1, { duration: 250 });
    gunlukKaydet(tur, cevaplar, true);
    const oku = Math.min(1500, 350 + soru.s.length * 9) + (soru.t === 'coktan' ? 0 : 250);
    sonra(() => {
      t0.current = Date.now(); setSn(Math.ceil(sure / 1000)); setFaz('cevap');
      seviye.value = withTiming(0, { duration: sure, easing: Easing.linear });
      for (let k = 1; k * 1000 < sure; k++) sonra(() => setSn(Math.ceil(sure / 1000) - k), k * 1000);
      sonra(() => cevaplaRef.current(null), sure);
    }, oku);
    return temizle;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [i]);

  const ilerle = useCallback(() => {
    temizle();
    if (i + 1 >= tur.sorular.length) bitti(cevaplar); else setI(i + 1);
  }, [i, tur, cevaplar, bitti]);
  useEffect(() => { // Doğruda kendiliğinden geçer; yanlışta açıklama okunsun diye daha uzun bekler.
    if (faz !== 'sonuc' || cikSor) return;
    const t = setTimeout(ilerle, son?.dogru ? 1300 : tur.mod.tur === 'tekrar' ? 12000 : 5000);
    return () => clearTimeout(t);
  }, [faz, ilerle, son, cikSor, tur]);

  // Arena ışığı: seri uzadıkça lambalar açılır, doğruda havuz yeşil, yanlışta kırmızı parlar.
  const sonDogru = faz === 'sonuc' ? !!son?.dogru : null;
  useEffect(() => {
    const sicak = Math.min(1, zincir / 5);
    sahne({ tur_los: 1, tur_sicak: sicak, ...(sonDogru === null ? {} : sonDogru ? { tur_dogru: 1 } : { tur_yanlis: 1 }) }, sonDogru === null ? 600 : 260);
  }, [sonDogru, zincir, sahne]);
  const buyume = useSharedValue(1);
  useEffect(() => {
    if (azHareket) return;
    if (sonDogru !== null) buyume.value = withSequence(withTiming(sonDogru ? 1.16 : 0.9, { duration: 130 }), withSpring(1, { damping: 9, stiffness: 160 }));
    else if (faz === 'cevap' && sn > 0 && sn <= 3) buyume.value = withSequence(withTiming(1.08, { duration: 120 }), withTiming(1, { duration: 320 }));
  }, [sonDogru, sn, faz, azHareket, buyume]);
  const damlaStili = useAnimatedStyle(() => ({ transform: [{ scale: buyume.value }] }));
  const sarsinti = useAnimatedStyle(() => ({ transform: [{ translateX: sars.value }] }));
  if (!soru) return null;
  const kat = KAT[soru.k], sonFaz = faz === 'sonuc', dar = height < 700;
  const gorselli = soru.t === 'harita' || soru.t === 'bayrak';
  const uz = soru.s.length, punto = (uz > 125 ? 20 : uz > 85 ? 22 : uz > 50 ? 25 : 28) - (dar ? 3 : 0) - (gorselli ? 3 : 0);
  // Önce seçenekler ve soru panosu payını alır, artan yer damlanındır; damla süreyi gösterir. Yer kalmazsa süre panoya geçer.
  const altBosluk = Math.max(ic.bottom, 12), secBoy = dar ? 236 : height < 880 ? 264 : 288, bosluk = height - ic.top - 52 - altBosluk - 56 - 48 - secBoy - 230;
  const yr = yerlesim(cerceve.w, cerceve.h), dm = yer('damla_amber', yr), damlaVar = bosluk >= 96 && !gorselli && fontScale <= 1.12 && !durumu.ayarlar.buyukYazi;
  const dBoy = Math.min(dm.n.h, bosluk + 6), dOlcek = dBoy / dm.n.h, dUst = ic.top + 58 + (bosluk - dBoy) / 2;
  const siraTam = sira.length === ts.secenekler.length;

  const sirala = (x: string) => {
    titresim.secim();
    if (sira.includes(x)) { setSira(sira.slice(0, sira.indexOf(x))); return; }
    const y = [...sira, x];
    setSira(y.length === ts.secenekler.length - 1 ? [...y, ts.secenekler.find((k) => !y.includes(k))!] : y);
  };
  const yarila = () => {
    if (!yarilaHakki || soru.t === 'sira' || faz !== 'cevap') return;
    titresim.dokun(); setYarila(false);
    // Elenecekler ekrandaki sıraya göre belirlenir, böylece günlükte herkeste aynı ikisi gider.
    setElenen(ts.secenekler.filter((x) => x !== soru.d).slice(0, 2));
  };

  return (
    <View style={[st.kok, { paddingTop: ic.top + 8, paddingBottom: altBosluk }]}>
      <View style={st.ust}>
        <Bas etiket="Turdan çık" onPress={() => setCikSor(true)} style={st.yuvarlak}><Simge ad="kapat" boy={20} renk={R.soluk} kalin={2.4} /></Bas>
        <View style={st.adimlar} accessibilityLabel={`Soru ${i + 1} / ${tur.sorular.length}`}>
          {tur.sorular.map((_, j) => {
            const p = puanlar[j];
            return <View key={j} style={[st.adim, { flex: j === tur.sorular.length - 1 && tur.sorular[j].carpan === 2 ? 2 : 1 }, j === i && !p && { backgroundColor: R.yazi }, p && { backgroundColor: p.dogru ? R.dogru : R.yanlis, height: p.dogru ? 10 : 4 }]} />;
          })}
        </View>
        <Y b={22} f="ekstra" style={[rakam, golge, { minWidth: 62, textAlign: 'right' }]} accessibilityLabel={`Puan ${toplam}`}>{binlik(toplam)}</Y>
      </View>

      {damlaVar ? (
        <>
          <View style={{ position: 'absolute', left: dm.n.x, top: dUst - (dm.n.h - dBoy) / 2, width: dm.n.w, height: dm.n.h, pointerEvents: 'none', transform: [{ scale: dOlcek }] }}>
            <Salinan faz={0} durgun={azHareket} genlik={3}><Animated.View style={[{ width: dm.n.w, height: dm.n.h, alignItems: 'center', justifyContent: 'flex-end', paddingBottom: dm.n.h * 0.19 }, damlaStili]}>
              <Image source={DAMLA[sonDogru === null ? 'amber' : sonDogru ? 'dogru' : 'yanlis']} style={{ position: 'absolute', left: dm.r.x - dm.n.x, top: dm.r.y - dm.n.y, width: dm.r.w, height: dm.r.h }} fadeDuration={0} />
              {faz === 'cevap' ? <Y b={dm.n.w * 0.36} f="ekstra" r={R.koyu} style={rakam} maxFontSizeMultiplier={1} accessibilityLabel={`${sn} saniye`}>{sn}</Y> : sonDogru !== null ? <Simge ad={sonDogru ? 'tik' : 'kapat'} renk={R.koyu} boy={dm.n.w * 0.36} kalin={3.6} /> : null}
            </Animated.View></Salinan>
          </View>
          <View style={{ height: bosluk, pointerEvents: 'none' }} />
        </>
      ) : null}

      <Animated.View style={[st.tank, sarsinti]} onLayout={(e) => setKap({ w: e.nativeEvent.layout.width, h: e.nativeEvent.layout.height })}>
        <Su w={kap.w} h={kap.h} renk={sonFaz ? (son?.dogru ? R.dogruSu : R.yanlisZemin) : kat.su} seviye={seviye} durgun={azHareket} />
        <View style={st.kunye}>
          <Simge ad={soru.k} renk={R.yazi} boy={20} />
          <Y b={15} f="kalin">{kat.ad}</Y>
          <Y b={15} f="yari" r="#FFFFFFD9">{ZOR[soru.z]}</Y>
          <View style={{ flex: 1 }} />
          {ts.carpan === 2 ? <View style={st.iki}><Y b={14} f="ekstra" r={R.koyu}>Final 2×</Y></View> : null}
          {faz === 'cevap' && !damlaVar ? <Y b={20} f="ekstra" style={rakam} accessibilityLabel={`${sn} saniye`}>{sn}</Y> : null}
        </View>
        {sonFaz ? (
          <Animated.View key={'a' + i} entering={azHareket ? undefined : FadeIn.duration(180)} style={st.orta}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, flexWrap: 'wrap', justifyContent: 'center' }}>
              <Simge ad={son?.dogru ? 'tik' : 'kapat'} renk={son?.dogru ? R.yazi : R.yanlis} boy={34} kalin={3.2} />
              <Y b={30} f="ekstra">{son?.dogru ? `+${son.toplam}` : secim === null ? 'Süre doldu' : 'Olmadı'}</Y>
            </View>
            {son?.dogru ? <Y b={15} f="yari" orta style={{ marginTop: 4 }}>{`${son.taban} doğru · ${son.hiz} hız · ${son.seri} seri`}</Y> : null}
            <Y b={dar ? 16 : 18} f="orta" orta style={{ marginTop: dar ? 8 : 14 }}>{soru.a}</Y>
          </Animated.View>
        ) : (
          <Animated.View key={'q' + i} entering={azHareket ? undefined : FadeInDown.duration(260)} style={st.orta}>
            {gorselli && soru.g ? <View style={{ marginBottom: 14 }}><SoruGorseli tip={soru.t as 'harita'} kod={soru.g} boy={dar ? 82 : 132} renk={R.yazi} /></View> : null}
            <Y b={punto} f="kalin" orta accessibilityRole="header">{soru.s}</Y>
            {soru.t === 'sira' ? <Y b={15} f="yari" orta style={{ marginTop: 8 }}>Sırayla dokun, geri almak için yeniden dokun</Y> : null}
          </Animated.View>
        )}
        {zincir >= 2 && !sonFaz ? <View style={st.seri}><Simge ad="damla" dolu renk={R.vurgu} boy={18} /><Y b={16} f="kalin">{zincir} seri</Y></View> : null}
      </Animated.View>

      <View style={[st.secenekler, { height: secBoy }]}>
        {faz === 'okuma' ? null : ts.secenekler.map((x, j) => {
          const dogru = soru.t === 'sira' ? sonFaz && (soru.d as string[])[(secim as string[] | null)?.indexOf(x) ?? -1] === x : x === soru.d;
          const secildi = soru.t === 'sira' ? sira.includes(x) : secim === x, elendi = elenen.includes(x);
          const durum = !sonFaz ? (secildi ? 'secili' : 'bos') : soru.t === 'sira' ? (dogru ? 'dogru' : 'yanlis') : dogru ? 'dogru' : secildi ? 'yanlis' : 'sonuk';
          const no = soru.t === 'sira' ? (sonFaz ? (soru.d as string[]).indexOf(x) + 1 : sira.indexOf(x) + 1) : 0;
          return (
            <Animated.View key={i + x} entering={azHareket ? undefined : FadeInDown.delay(j * 45).duration(200)} style={{ flex: 1 }}>
              <Bas kimlik={`secenek-${j}`} kapali={sonFaz || elendi} secili={secildi} style={[st.secenek, stDurum[durum], elendi && { opacity: 0.18 }]}
                etiket={`${x}${sonFaz && durum === 'dogru' ? ', doğru' : durum === 'yanlis' ? ', yanlış' : ''}${no ? `, ${no}. sıra` : ''}`}
                onPress={(e) => { if (soru.t === 'sira') { sirala(x); return; } setHalka((h) => ({ an: h.an + 1, ...e })); cevapla(x); }}>
                {durum === 'bos' || durum === 'secili' || durum === 'sonuk' ? <Yuzey tur="ceviz" op={durum === 'sonuk' ? 0.55 : 1} /> : null}
                {sonFaz && secildi && soru.t !== 'sira' && !azHareket ? <Halkalar an={halka.an} x={halka.x} y={halka.y} renk={dogru ? R.dogru : R.yanlis} /> : null}
                {soru.t === 'sira' ? <View style={[st.no, no > 0 && { backgroundColor: sonFaz ? (dogru ? R.dogru : R.yanlis) : R.vurgu }]}><Y b={17} f="ekstra" r={R.koyu}>{no || ''}</Y></View> : null}
                <Y b={x.length > 34 ? 17 : 20} f="yari" numberOfLines={2} adjustsFontSizeToFit minimumFontScale={0.75} style={{ flex: 1, textAlign: soru.t === 'sira' ? 'left' : 'center' }} r={durum === 'sonuk' ? R.soluk : R.yazi}>{x}</Y>
                {sonFaz && (durum === 'dogru' || durum === 'yanlis') ? <Animated.View entering={azHareket ? undefined : ZoomIn.duration(200)} style={soru.t === 'sira' ? undefined : st.isaret}><Simge ad={durum === 'dogru' ? 'tik' : 'kapat'} renk={durum === 'dogru' ? R.dogru : R.yanlis} boy={24} kalin={3} /></Animated.View> : null}
              </Bas>
            </Animated.View>
          );
        })}
      </View>

      <View style={st.alt}>
        {sonFaz ? <Dugme ad={i + 1 >= tur.sorular.length ? 'Sonucu gör' : 'Devam'} onPress={ilerle} style={{ flex: 1 }} />
          : soru.t === 'sira' ? <Dugme ad="Sıralamayı onayla" kapali={!siraTam || faz !== 'cevap'} onPress={() => cevapla(sira)} style={{ flex: 1 }} />
            : <Dugme tur="ikinci" simge="yarila" ad={yarilaHakki ? 'Yarıla: iki yanlış gitsin' : 'Yarıla kullanıldı'} ipucu="Tur başına bir kez, bu sorunun hız puanını siler" kapali={!yarilaHakki || faz !== 'cevap'} onPress={yarila} style={{ flex: 1 }} />}
      </View>

      {cikSor ? (
        <Animated.View entering={FadeIn.duration(120)} exiting={FadeOut.duration(100)} style={st.perde}>
          <View style={st.kutu} accessibilityViewIsModal>
            <Y b={24} f="ekstra">Turdan çıkılsın mı?</Y>
            <Y b={17} r={R.soluk} style={{ marginVertical: 10 }}>{tur.mod.tur === 'gunluk' ? 'Günün 10’u kaldığı yerden sürer, açık soru boş sayılır. Süre şu an işliyor.' : 'Bu turun puanı kaydedilmez. Süre şu an işliyor.'}</Y>
            <Dugme ad="Oyna, devam" onPress={() => setCikSor(false)} />
            <Dugme ad="Çık" tur="sade" onPress={() => { temizle(); cik(i + 1); }} />
          </View>
        </Animated.View>
      ) : null}
    </View>
  );
}
const stDurum = StyleSheet.create({
  bos: {}, secili: { borderColor: R.vurgu, borderWidth: 3 }, dogru: { borderColor: R.dogru, backgroundColor: R.dogruZemin },
  yanlis: { borderColor: R.yanlis, backgroundColor: R.yanlisZemin, borderStyle: 'dashed' }, sonuk: { borderColor: '#4A3B28' },
});
const st = StyleSheet.create({
  kok: { flex: 1, paddingHorizontal: 16, gap: 12 },
  ust: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 44 },
  yuvarlak: { width: 44, height: 44, borderRadius: 22, backgroundColor: R.yuzey, borderWidth: 1, borderColor: R.cam, alignItems: 'center', justifyContent: 'center' },
  adimlar: { flex: 1, flexDirection: 'row', gap: 4, alignItems: 'center', height: 12 }, adim: { height: 6, borderRadius: 5, backgroundColor: '#5A5F78E6' },
  tank: { flex: 1, borderRadius: 26, backgroundColor: R.zemin2, borderWidth: 1.5, borderColor: '#FFD9A055', overflow: 'hidden', padding: 16 },
  kunye: { flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 28 }, iki: { backgroundColor: R.vurgu, borderRadius: 10, paddingHorizontal: 9, paddingVertical: 3 },
  orta: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingVertical: 6 },
  seri: { flexDirection: 'row', gap: 5, alignItems: 'center', alignSelf: 'center', backgroundColor: '#080C25B3', borderRadius: 14, paddingLeft: 8, paddingRight: 12, paddingVertical: 5 },
  secenekler: { gap: 9 },
  secenek: { flex: 1, borderRadius: 18, backgroundColor: R.yuzey, borderWidth: 1.5, borderColor: R.cizgi, borderBottomWidth: 4, paddingHorizontal: 16, flexDirection: 'row', alignItems: 'center', gap: 12, overflow: 'hidden' },
  no: { width: 30, height: 30, borderRadius: 15, backgroundColor: R.cizgi, alignItems: 'center', justifyContent: 'center' }, isaret: { position: 'absolute', right: 14 },
  alt: { flexDirection: 'row' },
  perde: { position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, backgroundColor: '#050818CC', justifyContent: 'flex-end', padding: 16, paddingBottom: 32 },
  kutu: { backgroundColor: '#141A2E', borderWidth: 1, borderColor: R.cizgi, borderRadius: 28, padding: 22 },
});
