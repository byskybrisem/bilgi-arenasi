// Natural Earth (kamu malı) 1:50m sınırlarından sade ülke siluetleri üretir. Kullanım: node tools/harita.cjs <world-atlas klasörü>
const fs = require('fs'), path = require('path'), kok = process.argv[2];
const topo = require(path.join(kok, 'node_modules/topojson-client'));
const w = JSON.parse(fs.readFileSync(path.join(kok, 'node_modules/world-atlas/countries-50m.json')));
const U = { ITA:380,FRA:250,ESP:724,GBR:826,IRL:372,NOR:578,SWE:752,FIN:246,GRC:300,TUR:792,EGY:818,ZAF:710,MDG:450,IND:356,JPN:392,THA:764,VNM:704,AUS:36,NZL:554,BRA:76,ARG:32,CHL:152,MEX:484,USA:840,CUB:192,ISL:352,PRT:620,POL:616,ROU:642,AZE:31,GEO:268,IRN:364,SAU:682,KOR:410,PHL:608,LKA:144,KAZ:398,MNG:496,HRV:191,DEU:276,CHN:156,CAN:124,LBY:434,NAM:516 };
const cik = {};
for (const [iso, no] of Object.entries(U)) {
  const g = w.objects.countries.geometries.find((x) => +x.id === no); if (!g) { console.error('yok', iso); continue; }
  const f = topo.feature(w, g).geometry, pol = f.type === 'Polygon' ? [f.coordinates] : f.coordinates;
  const alan = (r) => Math.abs(r.reduce((a, [x, y], i) => { const [x2, y2] = r[(i + 1) % r.length]; return a + x * y2 - x2 * y; }, 0) / 2);
  const s = pol.map((p) => p[0]).sort((a, b) => alan(b) - alan(a)), en = alan(s[0]);
  const m = s[0].reduce((a, c) => a + c[1], 0) / s[0].length, mx = s[0].reduce((a, c) => a + c[0], 0) / s[0].length;
  // Ana karaya yakın ve görünür adalar kalır, deniz aşırı topraklar düşer
  let h = s.filter((r) => r === s[0] || alan(r) > en * 0.004 && Math.abs(r[0][0] - mx) < (iso === 'USA' || iso === 'CAN' ? 45 : 22) && Math.abs(r[0][1] - m) < 20);
  if (iso === 'USA' || iso === 'PRT') h = [s[0]];
  const k = Math.cos((m * Math.PI) / 180), P = h.map((r) => r.map(([x, y]) => [x * k, -y]));
  const X = P.flat().map((p) => p[0]), Y = P.flat().map((p) => p[1]), x0 = Math.min(...X), y0 = Math.min(...Y), o = 200 / Math.max(Math.max(...X) - x0, Math.max(...Y) - y0);
  const d = P.map((r) => { let son = null, c = ''; for (const [x, y] of r) { const a = +((x - x0) * o).toFixed(1), b = +((y - y0) * o).toFixed(1); if (son && Math.hypot(a - son[0], b - son[1]) < 1.6) continue; c += (son ? 'L' : 'M') + a + ' ' + b; son = [a, b]; } return c + 'Z'; }).join('');
  cik[iso] = { w: +((Math.max(...X) - x0) * o).toFixed(1), h: +((Math.max(...Y) - y0) * o).toFixed(1), d };
}
fs.writeFileSync(path.join(__dirname, '../content/haritalar.json'), JSON.stringify(cik)); console.log(Object.keys(cik).length, 'siluet');
