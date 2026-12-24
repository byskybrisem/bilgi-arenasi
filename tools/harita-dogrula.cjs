// Harita sorularını programla doğrular: siluetin ISO kodu -> Unicode CLDR Türkçe ülke adı = cevap; çeldiriciler başka ülke.
const fs = require('fs'), path = require('path'), kok = process.argv[2], crypto = require('crypto');
const ad = JSON.parse(fs.readFileSync(path.join(kok, 'node_modules/cldr-localenames-full/main/tr/territories.json'))).main.tr.localeDisplayNames.territories;
const src = fs.readFileSync(path.join(__dirname, 'harita.cjs'), 'utf8'), U = eval('(' + src.match(/const U = (\{[^}]+\})/)[1] + ')');
const w = JSON.parse(fs.readFileSync(path.join(kok, 'node_modules/world-atlas/countries-50m.json'))).objects.countries.geometries;
const A2 = { ITA:'IT',FRA:'FR',ESP:'ES',GBR:'GB',IRL:'IE',NOR:'NO',SWE:'SE',FIN:'FI',GRC:'GR',TUR:'TR',EGY:'EG',ZAF:'ZA',MDG:'MG',SOM:'SO',IND:'IN',JPN:'JP',THA:'TH',VNM:'VN',AUS:'AU',NZL:'NZ',BRA:'BR',ARG:'AR',CHL:'CL',MEX:'MX',USA:'US',CUB:'CU',ISL:'IS',PRT:'PT',POL:'PL',ROU:'RO',UKR:'UA',AZE:'AZ',GEO:'GE',IRN:'IR',SAU:'SA',KOR:'KR',PHL:'PH',LKA:'LK',KAZ:'KZ',MNG:'MN',HRV:'HR',DEU:'DE',CHN:'CN',CAN:'CA',LBY:'LY',NAM:'NA' };
const EN = new Intl.DisplayNames('en', { type: 'region' }), TR = { USA: 'ABD' }; let ok = 0; const out = [];
for (const l of fs.readFileSync(path.join(__dirname, '../content/sorular/3-cografya.txt'), 'utf8').split('\n')) {
  const m = l.match(/^c \d harita:(\w+) \| (.+?) \| (.+?) \|/); if (!m) continue;
  const [, g, s, d] = m, geo = w.find((x) => +x.id === U[g]), en = EN.of(A2[g]), cldr = TR[g] ?? ad[A2[g]];
  const ne = geo.properties.name.replace('United States of America', 'United States').replace('Turkey', 'Türkiye'), denk = ne === en || (g === 'TUR' && /T.rk/.test(en + ne));
  const id = crypto.createHash('sha1').update('harita' + g + '|' + s).digest('hex').slice(0, 8);
  if (cldr === d && denk) { ok++; out.push(JSON.stringify({ id, c: d, u: 'https://www.naturalearthdata.com/downloads/50m-cultural-vectors/', ad: 'Natural Earth sınırları, Unicode CLDR ülke adları', tarih: '2026-12-24', not: 'programla' })); } else console.log('UYUŞMADI', g, d, '| CLDR', cldr, '| NE', ne, '| EN', en);
}
fs.writeFileSync(path.join(__dirname, '../content/kanit/harita.jsonl'), out.join('\n') + '\n'); console.log(ok, 'harita doğrulandı');
