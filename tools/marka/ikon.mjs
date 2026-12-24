// İkon ve açılış görselini SVG'den üretir (özgün: damla + halkalar). Playwright imajında çalışır.
import * as pw from 'playwright'; import fs from 'node:fs';
const ikon = (d) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024" width="1024" height="1024">
<defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1B2670"/><stop offset="1" stop-color="#0A0F30"/></linearGradient>
<linearGradient id="d" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFD08A"/><stop offset="1" stop-color="#FF9E2C"/></linearGradient></defs>
${d ? '' : `<rect width="1024" height="1024" fill="url(#g)"/>
<g fill="none" stroke-linecap="round"><ellipse cx="512" cy="764" rx="452" ry="150" stroke="#3B4BB5" stroke-width="22"/><ellipse cx="512" cy="764" rx="322" ry="104" stroke="#62CBFF" stroke-width="26"/><ellipse cx="512" cy="764" rx="186" ry="58" stroke="#F5F6FF" stroke-width="30"/></g>`}
<path d="M512 118c150 176 240 296 240 424a240 240 0 0 1-480 0c0-128 90-248 240-424Z" fill="url(#d)"/>
<path d="M408 530l78 80 142-160" fill="none" stroke="#1B1030" stroke-width="62" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const b = await pw.chromium.launch(), p = await b.newPage({ viewport: { width: 1024, height: 1024 } });
for (const [ad, d] of [['icon', 0], ['splash-icon', 1]]) {
  await p.setContent(`<body style="margin:0;background:transparent">${ikon(d)}</body>`); await p.screenshot({ path: `/ss/${ad}.png`, omitBackground: !!d });
}
await b.close();
