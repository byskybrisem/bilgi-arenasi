import { karistir, rng, type Rng } from './rng';
import type { Banka, Kategori, Mod, Soru, Tur, TurSorusu, Zorluk } from './types';
import { gunNo } from './zaman';

/** Her sıralamalı tur aynı zorluk desenini kullanır; böylece herkesin ulaşabileceği tavan eşittir. */
export const DESEN: readonly Zorluk[] = [1, 1, 2, 1, 2, 3, 1, 2, 2, 3];
export const TUR_UZUNLUGU = 10;
export const SURE = { coktan: 10_000, sira: 15_000 };
export const RAHAT_SURE = { coktan: 25_000, sira: 35_000 };
/** Aynı hafta içinde daha önce görülmüş soru sayısı bunu aşarsa tur sıralamaya girmez. */
export const TEKRAR_SINIRI = 2;

export interface GorulmeKaydi { [soruId: string]: { son: number; adet: number } }

const sade = (m: string) => m.toLocaleLowerCase('tr-TR');
const dogruMetni = (s: Soru) => (Array.isArray(s.d) ? s.d.join('|') : s.d);

const onbellek = new WeakMap<Soru, { s: string; d: string; ara: boolean }>();
const sadesi = (q: Soru) => {
  let v = onbellek.get(q);
  if (!v) { const d = sade(dogruMetni(q)); v = { s: sade(q.s), d, ara: q.t !== 'sira' && d.length > 3 && !/^[\d.,\s]+$/.test(d) }; onbellek.set(q, v); }
  return v;
};
/** İki soru birbirinin cevabını ele veriyor mu? */
export function cakisir(a: Soru, b: Soru): boolean {
  if (a.id === b.id) return true;
  const A = sadesi(a), B = sadesi(b);
  if (A.d === B.d) return true;
  if (a.g && a.g === b.g) return true;
  return (A.ara && B.s.includes(A.d)) || (B.ara && A.s.includes(B.d));
}

function hazirla(sorular: Soru[], r: Rng, finalIkiKat: boolean): TurSorusu[] {
  return sorular.map((soru, i) => {
    let secenekler = karistir(soru.t === 'sira' ? (soru.d as string[]) : [soru.d as string, ...soru.y], r);
    if (soru.t === 'sira') // hazır doğru sırayla gelmesin
      while (secenekler.every((x, j) => x === (soru.d as string[])[j])) secenekler = karistir(secenekler, r);
    return { soru, secenekler, carpan: finalIkiKat && i === sorular.length - 1 ? 2 : 1 };
  });
}

function sec(havuz: Soru[], desen: readonly Zorluk[], r: Rng, gorulme: GorulmeKaydi, yay: boolean): Soru[] {
  const secilen: Soru[] = [];
  const karma = karistir(havuz, r).sort((a, b) => (gorulme[a.id]?.son ?? 0) - (gorulme[b.id]?.son ?? 0));
  const say = (f: (s: Soru) => boolean) => secilen.filter(f).length;
  for (const z of desen) {
    const uygun = (s: Soru, kati: boolean) => {
      if (kati) {
        if (s.z !== z) return false;
        if (s.t === 'sira' && say((x) => x.t === 'sira') >= 1) return false;
        if ((s.t === 'harita' || s.t === 'bayrak') && say((x) => x.t === 'harita' || x.t === 'bayrak') >= 2) return false;
      }
      return !secilen.some((x) => cakisir(x, s));
    };
    let aday = karma.filter((s) => uygun(s, true));
    if (!aday.length) aday = karma.filter((s) => uygun(s, false));
    if (!aday.length) break;
    if (yay) {
      // Görülmemişler içinden, bu turda en az çıkan kategoriyi seç
      const enEski = gorulme[aday[0].id]?.son ?? 0;
      const taze = aday.filter((s) => (gorulme[s.id]?.son ?? 0) <= enEski);
      let en = taze[0], enAz = Infinity;
      for (const s of taze) { const n = say((x) => x.k === s.k); if (n < enAz) { enAz = n; en = s; } }
      secilen.push(en);
    } else secilen.push(aday[0]);
  }
  return secilen;
}

/** Günlük havuz: zorluk başına sabit karma, kategoriler dönüşümlü. Gün numarası sıradaki dilimi alır. */
export function gunlukSorular(banka: Banka, gun: string): Soru[] {
  const say: Record<Zorluk, number> = { 1: 0, 2: 0, 3: 0 };
  DESEN.forEach((z) => say[z]++);
  const dilim: Record<Zorluk, Soru[]> = { 1: [], 2: [], 3: [] };
  const n = Math.max(0, gunNo(gun) - gunNo('2026-12-24'));
  const alinan: Soru[] = [];
  ([3, 2, 1] as Zorluk[]).forEach((z) => {
    const liste = banka.sorular.filter((s) => s.z === z).sort((a, b) => (a.id < b.id ? -1 : 1));
    const tur = Math.floor((n * say[z]) / liste.length);
    const r = rng(`gunluk|v${banka.surum}|z${z}|d${tur}`);
    const gruplar = new Map<Kategori, Soru[]>();
    karistir(liste, r).forEach((s) => gruplar.set(s.k, [...(gruplar.get(s.k) ?? []), s]));
    const sirali: Soru[] = [];
    const g = [...gruplar.values()];
    while (sirali.length < liste.length) for (const x of g) { const s = x.pop(); if (s) sirali.push(s); }
    // Günün dilimi; içinden biri başka soruyla çakışırsa yedek, dilimin çok ilerisinden gelir (yarının sorusu yanmasın).
    const bas = (n * say[z]) % liste.length, N = liste.length, yedek = Math.floor(N / 2);
    const sira = [...Array.from({ length: say[z] }, (_, j) => bas + j), ...Array.from({ length: N }, (_, j) => bas + yedek + j)];
    for (const j of sira) {
      const s = sirali[j % N];
      if (dilim[z].length >= say[z]) break;
      if (s && !alinan.some((x) => cakisir(x, s))) { dilim[z].push(s); alinan.push(s); }
    }
  });
  return DESEN.map((z) => dilim[z].shift()!);
}

export interface KurGirdi {
  banka: Banka; mod: Mod; id: string; simdi: number; gorulme: GorulmeKaydi; haftaBasi: number;
  rahat?: boolean; liste?: string[]; gunlukOynandi?: boolean; saatSupheli?: boolean;
}
export function turKur(g: KurGirdi): Tur {
  const { banka, mod } = g;
  let sorular: Soru[], neden: Tur['neden'];
  if (mod.tur === 'gunluk') {
    sorular = gunlukSorular(banka, mod.gun);
    if (g.gunlukOynandi) neden = 'gunluk-oynandi';
  } else {
    const r = rng(g.id);
    if (mod.tur === 'tekrar') {
      const kume = new Set(g.liste ?? []);
      sorular = karistir(banka.sorular.filter((s) => kume.has(s.id)), r).slice(0, TUR_UZUNLUGU);
      neden = 'tekrar';
    } else if (mod.tur === 'zorluk') {
      const havuz = banka.sorular.filter((s) => s.z === mod.z && (!mod.k || s.k === mod.k));
      sorular = sec(havuz, Array(TUR_UZUNLUGU).fill(mod.z), r, g.gorulme, !mod.k);
      neden = 'zorluk';
    } else {
      const havuz = mod.tur === 'kategori' ? banka.sorular.filter((s) => s.k === mod.k) : banka.sorular;
      sorular = sec(havuz, DESEN, r, g.gorulme, mod.tur === 'karisik');
      if (sorular.filter((s) => (g.gorulme[s.id]?.son ?? 0) >= g.haftaBasi).length > TEKRAR_SINIRI) neden = 'cok-gorulmus';
    }
  }
  if (!neden && g.rahat) neden = 'rahat';
  if (!neden && g.saatSupheli) neden = 'saat';
  // Seçeneklerin sırası günlükte herkes için aynıdır.
  const r2 = rng(mod.tur === 'gunluk' ? `secenek|v${banka.surum}|${mod.gun}` : `secenek|${g.id}`);
  return {
    id: g.id, mod, sorular: hazirla(sorular, r2, mod.tur !== 'tekrar'), siralamali: !neden, neden,
    sureMs: g.rahat ? RAHAT_SURE : SURE, bankaSurumu: banka.surum,
  };
}
