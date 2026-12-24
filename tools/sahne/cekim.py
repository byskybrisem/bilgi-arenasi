# Kullanım: python3 cekim.py <çekim> [ölçek] [örnek]
import sys, time; exec(open('arena.py').read())
ad = sys.argv[1]; p = float(sys.argv[2]) if len(sys.argv) > 2 else .75; n = int(sys.argv[3]) if len(sys.argv) > 3 else 40
W_, H_ = int(1320 * p) // 2 * 2, int(2868 * p) // 2 * 2; CI = '/tmp/sahne/'; t0 = time.time(); bilgi = {}; S.render.resolution_x, S.render.resolution_y = W_, H_
KATR = dict(genel=(1, .66, .2), tarih=(1, .36, .16), cografya=(.2, 1, .42), bilim=(.12, .62, 1), spor=(.78, 1, .12), edebiyat=(.5, .3, 1), sinema=(1, .22, .55))
def gorunur(l, k):
    for o in l: o.visible_camera = k
def yalniz(l):  # yalnız bu nesneler kameraya görünür; sahne kırılma ve yansımada kalır
    for o in S.objects:
        if o.type in ('MESH', 'CURVE'): o.visible_camera = o in l
def kes(l, yol):
    a = [kutu2(o, W_, H_) for o in l if o.type == 'MESH']; return [min(q[0] for q in a), min(q[1] for q in a), max(q[2] for q in a), max(q[3] for q in a)]
def bolge(k, pay=.02):
    r = S.render; r.use_border = True; r.use_crop_to_border = False; r.border_min_x, r.border_max_x = max(0, k[0] - pay), min(1, k[2] + pay); r.border_min_y, r.border_max_y = max(0, 1 - k[3] - pay * .5), min(1, 1 - k[1] + pay * .5)
if ad.startswith('ana'):
    kamera((0, -7.6, 8.6), (0, .15, .15), 64); ayar(.8, 1.1)
    hero = damla('oyna', 1.12, (0, -.1, 1.0), cam('kehribar', (1, .62, .2)), isikli('ic', (1, .46, .1), 11)); hp = isik('hero', 'POINT', (0, 0, 1.), (1, .55, .2), 90, shadow_soft_size=.5); hp.visible_camera = hp.visible_glossy = hp.visible_transmission = False
    top = {}
    for i, (k, c) in enumerate(KATR.items()):
        a = math.pi / 2 - math.pi / 7 - i * 2 * math.pi / 7; y = (2.42 * math.cos(a), 3.05 * math.sin(a) + .1, .8)
        o = Orgu(); o.torna([(max(1e-4, .56 * math.sin(q)), -.56 * math.cos(q)) for q in np.linspace(0, math.pi, 48)], cam('cam ' + k, tuple(.25 + .75 * v for v in c)), 64); g = o.nesne('top ' + k, True); g.location = y
        s = simge(k, .82, y, mal('sim ' + k, (1, .74, .4), .22, .85, isik=tuple(.35 + .65 * v for v in c), guc=.55)); l = isik('i ' + k, 'POINT', (y[0], y[1], y[2] - .1), c, 34, shadow_soft_size=.3); l.visible_camera = l.visible_glossy = l.visible_transmission = False; top[k] = [g, s]
    hep = hero + [o for v in top.values() for o in v]
    bilgi = {'oyna': kes(hero, 0), **{k: kes(v, 0) for k, v in top.items()}, 'havuz': kutu2(SuO, W_, H_)}
    if ad == 'ana': gorunur(hep, False); cek(CI + 'ana.exr', W_, H_, n)
    else: yalniz(hep); cek(CI + 'ana_top.exr', W_, H_, n * 2, True)
elif ad.startswith('tur'):
    kamera((0, -6.6, 1.9), (0, 0, .56), 62, .45, 6.6); SuO.scale.z = .55
    tip = ad.split('_')[1]; renk = {'dogru': (.1, 1, .6), 'yanlis': (1, .14, .26)}.get(tip.replace('top', ''), (1, .46, .1)); saf = 'dogru' if 'dogru' in tip else 'yanlis' if 'yanlis' in tip else ''
    ayar({'los': .16, 'sicak': 1.2}.get(tip, .3), 1., 1., saf == 'dogru', saf == 'yanlis')
    if saf: hp = isik('hero', 'POINT', (0, -.2, 2.9), renk, 2200, shadow_soft_size=.6); AY.data.color = tuple(.25 + .75 * v for v in renk); AY.data.energy = 6500
    else: hp = isik('hero', 'POINT', (0, 0, 2.6), (1, .55, .2), 150, shadow_soft_size=.5)
    hp.visible_camera = hp.visible_glossy = hp.visible_transmission = False
    hero = damla('d', .6, (0, 0, 2.62), cam('kehribar', tuple(.25 + .75 * v for v in renk)), isikli('ic', renk, 11)); bilgi = {'damla': kes(hero, 0)}
    if 'top' in tip: yalniz(hero); bolge(bilgi['damla']); cek(CI + ad + '.exr', W_, H_, n * 2, True)
    else: gorunur(hero, False); cek(CI + ad + '.exr', W_, H_, n)
elif ad == 'sonuc':
    kamera((0, -5.4, 1.05), (0, 0, 1.05), 62, .4, 5.4); SuO.scale.z = .5; ayar(1.25, .7); hero = damla('d', .62, (0, 0, 2.55), cam('kehribar', (1, .62, .2)), isikli('ic', (1, .46, .1), 13)); hp = isik('hero', 'POINT', (0, 0, 2.55), (1, .55, .2), 420, shadow_soft_size=.5); hp.visible_camera = hp.visible_glossy = hp.visible_transmission = False
    rn = np.random.default_rng(3)
    for i in range(46): q = rn.uniform(0, 6.283); r = rn.uniform(.8, 2.6); damla(f'k{i}', rn.uniform(.03, .085), (r * math.cos(q), r * math.sin(q) * .8, rn.uniform(.5, 4.6)), hero[0].data.materials[0], None)
    cek(CI + 'sonuc.exr', W_, H_, n)
elif ad == 'lig':
    kamera((0, -7.5, 2.2), (0, 0, -.2), 60, .45, 7.4); SuO.scale.z = .5; ayar(.55, 1.1); ME = mal('mermer', (.05, .055, .075), .16, 0, .9)
    for x, h, r, c in ((0, 1.75, .6, (1, .56, .12)), (-1.2, 1.2, .5, (.62, .8, 1)), (1.2, .85, .5, (1, .34, .14))):
        o = Orgu(); o.torna([(1e-4, h), (r - .05, h), (r, h - .05), (r, -.7)], ME, 96); o.halka(r + .005, h - .12, .03, PI); o.halka(r + .005, .1, .02, PI); o.torna([(r + .012, h - .2), (r + .012, h - .17)], SERIT, 96); o.nesne('kaide', True).modifiers.new('k', 'EDGE_SPLIT').split_angle = .6; bpy.data.objects[o and 'kaide' if x == 0 else S.objects[-1].name]
        S.objects[-1].location = (x, .1 if x == 0 else -.15, 0); damla('kupa', r * .62, (x, .1 if x == 0 else -.15, h + r * .8), cam('c', c), isikli('i', c, 9)); q = isik('k', 'POINT', (x, -.3, h + .6), c, 70, shadow_soft_size=.3); q.visible_camera = q.visible_glossy = q.visible_transmission = False
    cek(CI + 'lig.exr', W_, H_, n)
elif ad == 'ben':
    kamera((-3.4, -4.6, 3.9), (4.2, 7.4, 3.2), 56, .5, 12.5); SuO.scale.z = .5; ayar(.75, .9); cek(CI + 'ben.exr', W_, H_, n)
elif ad == 'ikon':  # kare uygulama simgesi: havuzun üstünde kehribar damla
    W_ = H_ = int(1100 * p); S.render.resolution_x = S.render.resolution_y = W_
    kamera((0, -5.6, 5.2), (0, 0, .62), 40); ayar(.6, 1.2, 1.4); hero = damla('d', 1.3, (0, 0, .62), cam('kehribar', (1, .62, .2)), isikli('ic', (1, .46, .1), 12)); hp = isik('hero', 'POINT', (0, 0, .8), (1, .55, .2), 160, shadow_soft_size=.5); hp.visible_camera = hp.visible_glossy = hp.visible_transmission = False
    cek(CI + 'ikon.exr', W_, H_, n)
if bilgi: json.dump(bilgi, open(CI + ad + '.json', 'w'))
print('TAMAM', ad, round(time.time() - t0))
