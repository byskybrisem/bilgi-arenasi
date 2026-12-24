// Tam banka yoksa (herkese açık depo, CI) örnek bankayı yerine koyar.
import fs from 'node:fs'; const c = new URL('../content/', import.meta.url), t = new URL('banka.tr.json', c);
if (!fs.existsSync(t)) { fs.copyFileSync(new URL('banka.ornek.json', c), t); console.log('Örnek banka kullanılıyor.'); }
