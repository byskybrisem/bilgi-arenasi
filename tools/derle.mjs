// content/sorular/*.txt dosyalarını denetler; kör doğrulamadan geçen soruları content/banka.tr.json olarak derler.
// Satır:  kategori zorluk tip | soru | doğru | yanlış ; yanlış ; yanlış | açıklama
// Kanıt:  content/kanit/*.jsonl  {"id","c":kör denetçinin cevabı,"u":okunan sayfa,"ad":kaynak adı,"tarih"}
// --taslak: kanıt aramadan derler (yalnız geliştirme)   --paket <n>: doğrulanmamışlar için cevapsız denetim paketi yazar   -u: uyarıları listeler
import fs from 'node:fs'; import path from 'node:path'; import crypto from 'node:crypto'; import { fileURLToPath } from 'node:url';
const icerik = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'content'), arg = process.argv;
const KAT = { g: 'genel', t: 'tarih', c: 'cografya', b: 'bilim', s: 'spor', e: 'edebiyat', m: 'sinema' };
const sade = (m) => m.toLocaleLowerCase('tr-TR').normalize('NFC').replace(/[’'"“”.,!?;:()\-–]/g, ' ').replace(/\s+/g, ' ').trim();
export const latin = (m) => sade(m).normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ı/g, 'i');
const oku = (f) => (fs.existsSync(path.join(icerik, f)) ? fs.readFileSync(path.join(icerik, f), 'utf8') : '');
const hata = [], uyari = [], sorular = [];
const cikar = new Map(oku('cikarilan.txt').split('\n').filter((x) => x.includes('|')).map((x) => x.split('|').map((y) => y.trim())));
for (const d of fs.readdirSync(path.join(icerik, 'sorular')).sort()) {
  if (!d.endsWith('.txt')) continue;
  oku('sorular/' + d).split('\n').forEach((satir, no) => {
    const yer = `${d}:${no + 1}`; satir = satir.trim(); if (!satir || satir.startsWith('#')) return;
    const p = satir.split('|').map((x) => x.trim()); if (p.length !== 5) { hata.push(`${yer} alan sayısı ${p.length}`); return; }
    const [bas, s, dHam, yHam, a] = p, [k, z, tip = 'coktan'] = bas.split(/\s+/), [t, g] = tip.split(':');
    const id = crypto.createHash('sha1').update(t + (g ?? '') + '|' + s).digest('hex').slice(0, 8);
    const sira = t === 'sira', dd = sira ? dHam.split('>').map((x) => x.trim()) : dHam, y = sira ? [] : yHam.split(';').map((x) => x.trim()).filter(Boolean);
    const h = (m) => hata.push(`${yer} ${m} :: ${s}`), u = (m) => uyari.push(`${yer} ${m} :: ${s}`);
    if (!KAT[k]) h('kategori'); if (!['1', '2', '3'].includes(z)) h('zorluk'); if (!['coktan', 'sira', 'harita', 'bayrak', 'mantik'].includes(t)) h('tip');
    if (sira ? dd.length !== 4 : y.length !== 3) h('seçenek sayısı');
    const hepsi = sira ? dd : [dd, ...y];
    if (new Set(hepsi.map(latin)).size !== 4) h('aynı seçenek');
    if (hepsi.some((x) => x.length > 46)) h('uzun seçenek');
    if (s.length > 170) h('uzun soru'); if (a.length > 210) h('uzun açıklama ' + a.length); if (a.length < 25) h('kısa açıklama');
    if (!sira && !/[?:…]$/.test(s)) h('soru işareti yok'); if (!/[.!”]$/.test(a)) h('açıklama noktasız');
    if (/[\uFFFD]|Ã|Ä±|ÅŸ|Â[\x80-\xBF]/.test(satir)) h('bozuk karakter'); if (/\s{2,}/.test(s + a)) h('çift boşluk');
    if (!sira) {
      const S = ' ' + latin(s) + ' ', D = latin(dd);
      if (D.length > 2 && S.includes(' ' + D + ' ')) h('cevap soruda');
      for (const w of D.split(' ')) if (w.length > 4 && S.includes(w.slice(0, 5)) && !y.some((x) => latin(x).includes(w.slice(0, 5)))) { u(`sızıntı olabilir (${w})`); break; }
      if (dd.length > 14 && dd.length > (y.reduce((q, x) => q + x.length, 0) / 3) * 1.7) u('doğru seçenek belirgin uzun');
      const say = (x) => /^[\d.,\s%]+$/.test(x); if (y.some((x) => say(x) !== say(dd))) u('sayı/metin karışık seçenek');
    }
    if (/\b(şu an|günümüzde|halen|hâlâ|en son|son şampiyon|bugün)\b/i.test(s) && !/20\d\d/.test(s)) u('zamana bağlı ifade');
    sorular.push({ id, k: KAT[k], z: +z, t, s, d: dd, y, a, g, yer });
  });
}
const gor = new Map();
for (const q of sorular) { if (gor.has(q.id)) hata.push(`${q.yer} yinelenen soru (${gor.get(q.id)}) :: ${q.s}`); gor.set(q.id, q.yer); }
const soz = (q) => new Set(latin(q.s).split(' ').filter((w) => w.length > 3).map((w) => w.slice(0, 6))), S = sorular.map(soz);
for (let i = 0; i < sorular.length; i++) for (let j = i + 1; j < sorular.length; j++) {
  const a = sorular[i], b = sorular[j]; if (a.g || b.g) continue;
  let o = 0; S[i].forEach((w) => S[j].has(w) && o++); const jac = o / (S[i].size + S[j].size - o || 1);
  if (jac > 0.75 || (latin(String(a.d)) === latin(String(b.d)) && jac > 0.38)) uyari.push(`${b.yer} benzer (${a.yer}) :: ${b.s}`);
}
const kanit = new Map();
for (const f of fs.readdirSync(path.join(icerik, 'kanit')).sort()) if (f.endsWith('.jsonl')) oku('kanit/' + f).split('\n').filter(Boolean).forEach((l, i) => { try { const x = JSON.parse(l); kanit.set(x.id, x); } catch { hata.push(`kanit/${f}:${i + 1} bozuk satır`); } });
const uyar = (q) => { const c = kanit.get(q.id); if (!c) return 'yok'; if (!c.c || /^(YOK|BELIRSIZ)/.test(c.c)) return c.c || 'YOK'; const A = q.t === 'sira' ? q.d.join('>') : q.d, B = Array.isArray(c.c) ? c.c.join('>') : c.c; const n = (x) => x.split('>').map(latin).join('>'); return n(A) === n(B) ? 'tamam' : 'farklı'; };
const durum = {}; const gecen = [], sorunlu = [];
for (const q of sorular) { const r = cikar.has(q.id) ? 'çıkarıldı' : uyar(q); durum[r.slice(0, 9)] = (durum[r.slice(0, 9)] ?? 0) + 1; if (r === 'tamam') gecen.push(q); else if (!['yok', 'çıkarıldı'].includes(r)) sorunlu.push(`${q.id} ${q.yer} ${q.s} | bizde: ${[].concat(q.d).join('>')} | kaynakta: ${[].concat(kanit.get(q.id).c).join('>')} | ${kanit.get(q.id).not ?? ''} ${kanit.get(q.id).u ?? ''}`); }
const taslak = arg.includes('--taslak'), cikti = taslak ? sorular.filter((q) => !cikar.has(q.id)) : gecen;
const say = (f) => cikti.reduce((o, q) => ((o[f(q)] = (o[f(q)] ?? 0) + 1), o), {});
const cs = cikti.filter((q) => q.t === 'coktan'), enUzun = cs.filter((q) => q.y.every((y) => q.d.length > y.length)).length;
const rapor = { yazilan: sorular.length, dogrulama: durum, bankada: cikti.length, kategori: say((q) => q.k), zorluk: say((q) => q.z), tip: say((q) => q.t), dogruTekBasinaEnUzunOrani: +(enUzun / (cs.length || 1)).toFixed(3), hata: hata.length, uyari: uyari.length };
console.log(JSON.stringify(rapor)); hata.slice(0, 50).forEach((x) => console.log('HATA', x));
if (arg.includes('-u')) uyari.forEach((x) => console.log('uyarı', x)); if (arg.includes('-s')) sorunlu.forEach((x) => console.log('SORUNLU', x));
if (hata.length) process.exit(1);
const kay = new Map(), kaynaklar = [];
const kno = (q) => { const c = kanit.get(q.id) ?? { u: 'taslak', ad: 'taslak', tarih: '' }; if (!kay.has(c.u)) { kay.set(c.u, kaynaklar.length); kaynaklar.push({ ad: c.ad, url: c.u, tarih: c.tarih }); } return kay.get(c.u); };
const temiz = cikti.map(({ yer, g, ...q }) => ({ ...q, n: kno({ ...q }), ...(g ? { g } : {}) }));
fs.writeFileSync(path.join(icerik, 'banka.tr.json'), JSON.stringify({ surum: Number(process.env.SURUM ?? 1), dil: 'tr', kaynaklar, sorular: temiz }).replaceAll('"t":"mantik"', '"t":"coktan"'));
if (!taslak) fs.writeFileSync(path.join(icerik, 'rapor.json'), JSON.stringify({ ...rapor, kaynakSayfasi: kaynaklar.length }, null, 1));
const pi = arg.indexOf('--paket'), pad = arg[pi + 2] ?? 'p';
if (pi > 0) { // cevap ve açıklama YAZILMAZ; seçenekler karışık
  const n = +arg[pi + 1], verilen = new Set(fs.existsSync(path.join(icerik, 'paket')) ? fs.readdirSync(path.join(icerik, 'paket')).flatMap((f) => oku('paket/' + f).split('\n').map((l) => l.slice(0, 8))) : []), bek = sorular.filter((q) => !kanit.has(q.id) && !cikar.has(q.id) && !verilen.has(q.id) && !['harita'].includes(q.t));
  fs.mkdirSync(path.join(icerik, 'paket'), { recursive: true });
  const boy = Math.ceil(bek.length / n);
  for (let i = 0; i < n; i++) fs.writeFileSync(path.join(icerik, 'paket', `${pad}${i + 1}.txt`), bek.slice(i * boy, (i + 1) * boy).map((q) => {
    const l = q.t === 'sira' ? q.d : [q.d, ...q.y]; const kar = [...l].sort((a, b) => crypto.createHash('md5').update(q.id + a).digest('hex') < crypto.createHash('md5').update(q.id + b).digest('hex') ? -1 : 1);
    return `${q.id} | ${q.t === 'sira' ? 'SIRALA: ' : ''}${q.s} | ${kar.join(' ; ')}`; }).join('\n') + '\n');
  console.log(bek.length, 'soru', n, 'pakete bölündü');
}
