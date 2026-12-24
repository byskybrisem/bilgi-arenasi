import { ac, soruyuOku } from './ortak.mjs';
const o = await ac('webkit', 'promax', { olcek: 3 }), { p } = o; await p.waitForTimeout(1500); await o.foto('ana'); await p.getByRole('button', { name: 'Karışık tur oyna' }).click(); await soruyuOku(p); await p.waitForTimeout(2200); await o.foto('soru'); console.log(o.hatalar); await o.kapat();
