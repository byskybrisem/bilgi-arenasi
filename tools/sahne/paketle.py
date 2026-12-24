# Çekimleri oyun görsellerine çevirir: arka planlar JPG, saydam damla ve toplar WebP, konumlar src/ui/sahne.json
import sys; sys.argv = ['x']; import os, json
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'ton.py')).read().split("if __name__")[0])
R = '/tmp/sahne/'; A = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../assets/sahne/'); os.makedirs(A, exist_ok=True); kon = {}
for k, poz, kn in (('ana', 1.05, .3), ('tur_los', 1.05, .4), ('tur_sicak', 1.05, .3), ('tur_dogru', 1.1, .35), ('tur_yanlis', 1.1, .4), ('sonuc', .95, .35), ('lig', 1.05, .35), ('ben', .9, .4)):
    if os.path.exists(R + k + '.exr') and (os.environ.get('DENEME') or os.path.exists(R + 'bitti_' + k)): i = bitir(oku(R + k + '.exr'), poz, kn); i.save(A + k + '.jpg', quality=84, optimize=True, progressive=False); print(k, i.size, os.path.getsize(A + k + '.jpg') // 1024, 'KB')
def kes(kay, ad, kutu, pay=.12):
    a = oku(R + kay + '.exr'); h, w = a.shape[:2]; x0, y0, x1, y1 = kutu; pw, ph = (x1 - x0) * w, (y1 - y0) * h; p = max(pw, ph) * pay
    X0, Y0, X1, Y1 = int(max(0, x0 * w - p)), int(max(0, y0 * h - p)), int(min(w, x1 * w + p)), int(min(h, y1 * h + p))
    al = np.clip(a[..., 3:], 0, 1); c = bitir(a, 1.1, 0, 0, parlama=0); c.putalpha(Image.fromarray((al[..., 0] * 255 + .5).astype('uint8')))
    c.crop((X0, Y0, X1, Y1)).save(A + ad + '.webp', quality=88, method=6); kon[ad] = [round(v, 5) for v in (X0 / w, Y0 / h, X1 / w, Y1 / h)] + [round(v, 5) for v in kutu]
b = json.load(open(R + 'ana_top.json'))
for k, v in b.items():
    if k == 'havuz': kon[k] = [round(q, 5) for q in v]
    else: kes('ana_top', k if k == 'oyna' else 'top_' + k, v)
for r in ('amber', 'dogru', 'yanlis'): kes('tur_top' + r, 'damla_' + r, json.load(open(f'{R}tur_top{r}.json'))['damla'])
json.dump(kon, open(os.path.join(A, '../../src/ui/sahne.json'), 'w'))
# düğme yüzeyleri: fırçalanmış pirinç ve koyu vernikli ceviz
rn = np.random.default_rng(5); h, w = 120, 700; y = np.linspace(0, 1, h)[:, None]
def cizik(sx, sy): return gaussian_filter(rn.normal(size=(h, w)), (sy, sx), mode='wrap')
f = cizik(60, .6); f /= f.std(); g = cizik(140, 14); g /= g.std()
l = .86 + .30 * np.exp(-((y - .16) / .13) ** 2) - .34 * y ** 2.2 + .035 * f + .05 * g; P = np.clip(np.stack([l * 1.02, l * .705, l * .30], -1), 0, 1); Image.fromarray((P * 255).astype('uint8')).save(A + 'pirinc.jpg', quality=88)
n = cizik(50, 1.4); n /= n.std(); d = cizik(120, 6); d /= d.std()
l = 1 + .16 * n + .22 * d + 1.1 * np.exp(-((y - .06) / .07) ** 2) - .35 * y; P = np.clip(np.stack([l * .118, l * .082, l * .078], -1), 0, 1); Image.fromarray((P * 255).astype('uint8')).save(A + 'ceviz.jpg', quality=88)
