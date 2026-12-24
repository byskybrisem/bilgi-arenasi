// Expo web çıktısını alt klasörde de açılabilen, göreli yollu tek sayfaya çevirir. Kullanım: node tools/web-paket.mjs <kaynak> <hedef>
import fs from 'node:fs'; import path from 'node:path';
const [k, h] = process.argv.slice(2); fs.rmSync(h, { recursive: true, force: true }); fs.mkdirSync(h, { recursive: true }); const liste = [];
const kisa = new Map(); let n = 0;
const gez = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? gez(path.join(d, e.name)) : [path.join(d, e.name)]));
const hepsi = gez(k).map((f) => path.relative(k, f)).filter((f) => !/metadata\.json$|\.map$|index\.html$/.test(f));
for (const f of hepsi) { const u = path.extname(f), ad = path.basename(f).replace(/\.[0-9a-f]{32}/, ''); let y = (u === '.js' ? 'kod/' + (n++ || '') + 'oyun.js' : 'varlik/' + ad); while ([...kisa.values()].includes(y)) y = y.replace(u, '_' + u); kisa.set('/' + f.split(path.sep).join('/'), y); }
const cevir = (s) => { for (const [a, b] of kisa) s = s.split(a).join(b).split(encodeURI(a)).join(b); return s; };
for (const [a, b] of kisa) { const c = path.join(h, b); fs.mkdirSync(path.dirname(c), { recursive: true }); a.endsWith('.js') ? fs.writeFileSync(c, cevir(fs.readFileSync(path.join(k, a), 'utf8'))) : fs.copyFileSync(path.join(k, a), c); liste.push(b); }
let s = cevir(fs.readFileSync(path.join(k, 'index.html'), 'utf8'));
s = s.replace(/<link rel="icon"[^>]*>/g, '').replace(/<title>.*?<\/title>/, '<title>Şıpbil</title><meta name="claude:search" content="Türkçe bilgi yarışması oyunu. On soruluk hızlı turlar, yedi kategori, günlük meydan okuma, seri ve hız puanı, istatistik ve rozetler. Işıklı bir kitaplık arenasında, havuzun üstünde asılı cam damlalarla oynanır. Trivia quiz game in Turkish.">').replace(/<meta name="viewport"[^>]*>/, '<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">').replace(/<html[^>]*>/, '<html lang="tr">').replace('</head>', '<style>html,body{background:#05070F;overscroll-behavior:none}</style></head>');
fs.writeFileSync(path.join(h, 'index.html'), s); console.log(JSON.stringify({ dosya: liste.length + 1, KB: Math.round(gez(h).reduce((a, f) => a + fs.statSync(f).size, 0) / 1024), kalanMutlak: (s.match(/(src|href)="\/[^"]*"/g) ?? []).length }));
