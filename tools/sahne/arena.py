# Şıpbil gece arenası: tamamı kodla üretilen özgün Blender/Cycles sahnesi. Ortada havuz, çevresinde kitaplık rotundası.
import bpy, math, random, json, sys, os
import numpy as np
rnd = random.Random(7); nr = np.random.default_rng(7)
bpy.ops.wm.read_factory_settings(use_empty=True)
S = bpy.context.scene; C = S.collection
S.render.engine = 'CYCLES'

# ---------- malzeme
def mal(ad, renk=(.5, .5, .5), pur=.5, metal=0., kaplama=0., isik=None, guc=0.):
    m = bpy.data.materials.new(ad); m.use_nodes = True; n = m.node_tree.nodes; b = n['Principled BSDF']
    b.inputs['Base Color'].default_value = (*renk, 1); b.inputs['Roughness'].default_value = pur; b.inputs['Metallic'].default_value = metal
    b.inputs['Coat Weight'].default_value = kaplama; b.inputs['Coat Roughness'].default_value = .12
    if isik: b.inputs['Emission Color'].default_value = (*isik, 1); b.inputs['Emission Strength'].default_value = guc
    return m
def D(m, tip, **k):
    x = m.node_tree.nodes.new(tip)
    for a, v in k.items(): setattr(x, a, v)
    return x
def bag(m, a, b): m.node_tree.links.new(a, b)
def rampa(m, girdi, d):
    r = D(m, 'ShaderNodeValToRGB'); e = r.color_ramp.elements
    while len(e) < len(d): e.new(.5)
    for q, (p, c) in zip(e, d): q.position = p; q.color = (*c, 1) if len(c) == 3 else c
    bag(m, girdi, r.inputs[0]); return r.outputs[0]
def ahsap(ad, koyu, acik, olcek=(1, 1, 1), pur=.42, kaplama=.25):
    m = mal(ad, pur=pur, kaplama=kaplama); b = m.node_tree.nodes['Principled BSDF']
    t = D(m, 'ShaderNodeTexCoord'); mp = D(m, 'ShaderNodeMapping'); mp.inputs['Scale'].default_value = olcek; bag(m, t.outputs['Object'], mp.inputs[0])
    n1 = D(m, 'ShaderNodeTexNoise'); n1.inputs['Scale'].default_value = 3.; n1.inputs['Detail'].default_value = 8; n1.inputs['Distortion'].default_value = 1.2; bag(m, mp.outputs[0], n1.inputs['Vector'])
    bag(m, rampa(m, n1.outputs['Fac'], [(.3, koyu), (.7, acik)]), b.inputs['Base Color'])
    r = D(m, 'ShaderNodeMapRange'); r.inputs['To Min'].default_value = pur - .14; r.inputs['To Max'].default_value = pur + .16; bag(m, n1.outputs['Fac'], r.inputs[0]); bag(m, r.outputs[0], b.inputs['Roughness'])
    bu = D(m, 'ShaderNodeBump'); bu.inputs['Strength'].default_value = .12; bag(m, n1.outputs['Fac'], bu.inputs['Height']); bag(m, bu.outputs[0], b.inputs['Normal'])
    return m
AH = ahsap('ahsap', (.05, .019, .008), (.24, .10, .04), (6, 6, .9)); AH2 = ahsap('basamak', (.06, .023, .009), (.22, .095, .04), (1.6, 1.6, 9), .34, .45)
# basamak: havuza doğru uzanan ışınsal tahtalar
def isinsal(ad, koyu, acik, adet, pur=.3):
    m = mal(ad, pur=pur, kaplama=.5); b = m.node_tree.nodes['Principled BSDF']; t = D(m, 'ShaderNodeTexCoord'); x = D(m, 'ShaderNodeSeparateXYZ'); bag(m, t.outputs['Object'], x.inputs[0])
    def M(op, a, b2=None):
        q = D(m, 'ShaderNodeMath', operation=op)
        for i, v in enumerate((a, b2)):
            if v is None: continue
            if isinstance(v, (int, float)): q.inputs[i].default_value = v
            else: bag(m, v, q.inputs[i])
        return q.outputs[0]
    an = M('MULTIPLY', M('ARCTAN2', x.outputs[0], M('MULTIPLY', x.outputs[1], -1)), adet / (2 * math.pi)); r_ = M('SQRT', M('ADD', M('POWER', x.outputs[0], 2), M('POWER', x.outputs[1], 2)))
    no = M('FLOOR', an); fr = M('FRACT', an); wn = D(m, 'ShaderNodeTexWhiteNoise', noise_dimensions='2D'); cx = D(m, 'ShaderNodeCombineXYZ'); bag(m, no, cx.inputs[0]); bag(m, M('FLOOR', M('MULTIPLY', r_, 1.1)), cx.inputs[1]); bag(m, cx.outputs[0], wn.inputs['Vector'])
    cy = D(m, 'ShaderNodeCombineXYZ'); bag(m, M('MULTIPLY', an, 2.2), cy.inputs[0]); bag(m, M('MULTIPLY', r_, .55), cy.inputs[1]); bag(m, M('MULTIPLY', wn.outputs['Value'], 40), cy.inputs[2])
    n = D(m, 'ShaderNodeTexNoise'); n.inputs['Scale'].default_value = 2.4; n.inputs['Detail'].default_value = 9; n.inputs['Distortion'].default_value = .6; bag(m, cy.outputs[0], n.inputs['Vector'])
    ton = M('ADD', M('MULTIPLY', n.outputs['Fac'], .62), M('MULTIPLY', wn.outputs['Value'], .38)); c = rampa(m, ton, [(.28, koyu), (.72, acik)])
    ara = M('GREATER_THAN', M('ABSOLUTE', M('SUBTRACT', fr, .5)), .478); mx = D(m, 'ShaderNodeMix', data_type='RGBA'); bag(m, ara, mx.inputs['Factor']); bag(m, c, mx.inputs[6]); mx.inputs[7].default_value = (.006, .003, .002, 1); bag(m, mx.outputs[2], b.inputs['Base Color'])
    bag(m, M('ADD', M('MULTIPLY', n.outputs['Fac'], .45), pur - .2), b.inputs['Roughness']); bu = D(m, 'ShaderNodeBump'); bu.inputs['Strength'].default_value = .25; bag(m, M('SUBTRACT', M('MULTIPLY', n.outputs['Fac'], .25), ara), bu.inputs['Height']); bag(m, bu.outputs[0], b.inputs['Normal'])
    return m
AH2 = isinsal('basamak', (.05, .018, .007), (.30, .125, .048), 110)
PI = mal('pirinc', (.78, .48, .19), .24, 1.); PIK = mal('koyu pirinc', (.38, .22, .09), .36, 1.)
SERIT = mal('serit', (0, 0, 0), 1, isik=(1, .52, .19), guc=9); KURE = mal('kure', (0, 0, 0), 1, isik=(1, .62, .3), guc=16)
SOGUK = mal('soguk', (0, 0, 0), 1, isik=(.16, .62, 1.), guc=7)
# ıslak koyu taş zemin
TAS = mal('tas', (.02, .026, .04), .2, 0, .8); b = TAS.node_tree.nodes['Principled BSDF']
t = D(TAS, 'ShaderNodeTexCoord'); nz = D(TAS, 'ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = .9; nz.inputs['Detail'].default_value = 9; bag(TAS, t.outputs['Object'], nz.inputs['Vector'])
nd = D(TAS, 'ShaderNodeTexNoise'); nd.inputs['Scale'].default_value = 5; nd.inputs['Detail'].default_value = 10; nd.inputs['Distortion'].default_value = 2.5; bag(TAS, t.outputs['Object'], nd.inputs['Vector'])
bag(TAS, rampa(TAS, nd.outputs['Fac'], [(.35, (.008, .011, .02)), (.52, (.03, .038, .058)), (.56, (.12, .11, .1)), (.6, (.025, .032, .05))]), b.inputs['Base Color'])
bag(TAS, rampa(TAS, nz.outputs['Fac'], [(.42, (.05,) * 3), (.62, (.4,) * 3)]), b.inputs['Roughness'])
# kitap: renk ve sırt şeridi köşe niteliğinden gelir
KIT = mal('kitap', pur=.62); b = KIT.node_tree.nodes['Principled BSDF']
a1 = D(KIT, 'ShaderNodeAttribute', attribute_name='renk'); a2 = D(KIT, 'ShaderNodeAttribute', attribute_name='boy')
w = D(KIT, 'ShaderNodeMath', operation='PINGPONG'); w.inputs[1].default_value = .5; bag(KIT, a2.outputs['Fac'], w.inputs[0])
band = rampa(KIT, w.outputs[0], [(.10, (0,) * 3), (.105, (1,) * 3), (.135, (1,) * 3), (.14, (0,) * 3)])
mx = D(KIT, 'ShaderNodeMix', data_type='RGBA'); bag(KIT, band, mx.inputs['Factor']); bag(KIT, a1.outputs['Color'], mx.inputs[6]); mx.inputs[7].default_value = (.7, .43, .16, 1)
bag(KIT, mx.outputs[2], b.inputs['Base Color']); bag(KIT, band, b.inputs['Metallic'])

# ---------- örgü
class Orgu:
    def __init__(s): s.V, s.F, s.M, s.R, s.B, s.n, s.mal = [], [], [], [], [], 0, []
    def m(s, x):
        if x not in s.mal: s.mal.append(x)
        return s.mal.index(x)
    def ekle(s, v, f, m, renk=(1, 1, 1), boy=None):
        v = np.asarray(v, float); s.V.append(v); s.F += [[i + s.n for i in q] for q in f]; s.M += [s.m(m)] * len(f); s.n += len(v)
        s.R.append(np.tile([*renk, 1], (len(v), 1))); s.B.append(np.zeros(len(v)) if boy is None else np.asarray(boy, float))
    KF = [[0, 1, 3, 2], [4, 6, 7, 5], [0, 4, 5, 1], [2, 3, 7, 6], [0, 2, 6, 4], [1, 5, 7, 3]]
    def kutu(s, T, c, b, m, renk=(1, 1, 1), yat=0.):
        p = np.array([[x, y, z] for x in (-.5, .5) for y in (-.5, .5) for z in (-.5, .5)]) * b
        h = p[:, 2] / b[2] + .5
        if yat: k, q = math.cos(yat), math.sin(yat); p[:, 2] += b[2] / 2; p = np.c_[p[:, 0] * k + p[:, 2] * q, p[:, 1], -p[:, 0] * q + p[:, 2] * k]; p[:, 2] -= b[2] / 2
        s.ekle(T(p + c), s.KF, m, renk, h)
    def torna(s, prof, m, seg=96, c=(0, 0, 0), a0=0., a1=2 * math.pi, T=None):
        tam = abs(a1 - a0 - 2 * math.pi) < 1e-6; n = seg if tam else seg + 1; an = a0 + (a1 - a0) * np.arange(n) / seg
        v = np.concatenate([np.c_[r * np.cos(an), r * np.sin(an), np.full(n, z)] for r, z in prof]) + c; f = []
        for i in range(len(prof) - 1):
            for j in range(seg): k = (j + 1) % n; f.append([i * n + j, i * n + k, (i + 1) * n + k, (i + 1) * n + j])
        s.ekle(T(v) if T else v, f, m)
    def halka(s, R, z, r, m, seg=128, ic=10): s.torna([(R + r * math.cos(q), z + r * math.sin(q)) for q in np.linspace(0, 2 * math.pi, ic + 1)], m, seg)
    def nesne(s, ad, duz=False):
        me = bpy.data.meshes.new(ad); me.from_pydata(np.concatenate(s.V).tolist(), [], s.F); [me.materials.append(x) for x in s.mal]
        me.polygons.foreach_set('material_index', s.M)
        me.attributes.new('renk', 'FLOAT_COLOR', 'POINT').data.foreach_set('color', np.concatenate(s.R).ravel()); me.attributes.new('boy', 'FLOAT', 'POINT').data.foreach_set('value', np.concatenate(s.B))
        if duz: me.polygons.foreach_set('use_smooth', [True] * len(s.F))
        me.update(); o = bpy.data.objects.new(ad, me); C.objects.link(o); return o

N, RD, KAT_H, Z0 = 20, 8.6, 3.0, .75
def bolme(i):
    a = 2 * math.pi * (i + .5) / N; k, q = math.cos(a), math.sin(a)  # yerel: x teğet, y dışarı
    return lambda p: np.c_[-q * p[:, 0] + k * p[:, 1], k * p[:, 0] + q * p[:, 1], p[:, 2]]
CILT = [(.13, .018, .016), (.03, .05, .11), (.018, .07, .045), (.19, .10, .035), (.07, .025, .07), (.26, .2, .13), (.035, .035, .045), (.02, .08, .1), (.22, .055, .025), (.11, .07, .03)]
G = 2 * RD * math.tan(math.pi / N); O = Orgu(); K = Orgu(); lam = []
for i in range(N):
    T = bolme(i)
    for k in range(3):
        z = Z0 + k * KAT_H
        O.kutu(T, (0, RD + .4, z + KAT_H / 2), (G, .04, KAT_H), AH)
        O.kutu(T, (-G / 2, RD - .02, z + KAT_H / 2), (.26, .5, KAT_H), AH); O.kutu(T, (-G / 2, RD - .3, z + KAT_H / 2 - .1), (.13, .08, KAT_H - .7), AH)
        for q in (.16, KAT_H - .34): O.kutu(T, (-G / 2, RD - .3, z + q), (.3, .16, .07), PI)
        O.kutu(T, (0, RD - .1, z + .1), (G, .5, .2), AH); O.kutu(T, (0, RD - .12, z + KAT_H - .12), (G, .62, .24), AH); O.kutu(T, (0, RD - .42, z + KAT_H - .24), (G - .3, .03, .025), SERIT)
        O.kutu(T, (0, RD - .44, z + KAT_H - .02), (G, .04, .05), PI)
        for j in range(6):
            zr = z + .2 + j * .425
            O.kutu(T, (0, RD + .14, zr), (G - .24, .44, .035), AH); O.kutu(T, (0, RD - .085, zr), (G - .26, .012, .028), PIK)
            x = -G / 2 + .16; renk = rnd.choice(CILT); kalan = 0
            while x < G / 2 - .2:
                if rnd.random() < .035: x += rnd.uniform(.08, .3); continue
                if kalan <= 0: renk = rnd.choice(CILT); kalan = rnd.randint(1, 7); bh = rnd.uniform(.25, .36); bw = rnd.uniform(.032, .075)
                kalan -= 1; h = bh + rnd.uniform(-.008, .008); e = rnd.uniform(.9, 2.1); yat = rnd.uniform(.08, .2) if rnd.random() < .03 else 0
                K.kutu(T, (x + bw / 2, RD + .06 + rnd.uniform(-.02, .02), zr + .018 + h / 2), (bw * .94, .24, h), KIT, tuple(c * e for c in renk), yat); x += bw + (h * yat * .8 if yat else 0)
        # aplik
        p = T(np.array([[-G / 2, RD - .5, z + 1.95]]))[0]; lam.append(p)
        O.kutu(T, (-G / 2, RD - .4, z + 1.8), (.05, .22, .04), PI)
    for k in (1, 2):  # balkon
        z = Z0 + k * KAT_H
        O.kutu(T, (0, RD - .72, z - .03), (G * .93, .75, .1), AH); O.kutu(T, (0, RD - 1.09, z - .03), (G * .88, .03, .13), PI); O.kutu(T, (0, RD - 1.07, z + .75), (G * .88, .05, .04), PI)
        for j in range(9): O.kutu(T, (-G * .42 + j * G * .84 / 8, RD - 1.07, z + .36), (.018, .018, .76), PIK)
O.nesne('kitaplik'); K.nesne('kitaplar')
L = Orgu()
for p in lam: L.torna([(max(.001, .11 * math.sin(q)), -.11 * math.cos(q)) for q in np.linspace(0, math.pi, 13)], KURE, 20, p); L.torna([(.06, -.13), (.075, -.1), (.05, -.09)], PI, 16, p)
Lo = L.nesne('aplikler', True)
Z = Orgu()  # zemin, basamaklar, havuz
RP = 2.95
Z.torna([(RP, 0), (4.35, 0)], TAS, 192)
for r0, r1, z in ((4.35, 5.25, .25), (5.25, 6.15, .5), (6.15, 9.2, .75)):
    Z.torna([(r0 + .03, z - .25), (r0 + .03, z - .04), (r0, z - .04), (r0, z), (r1 + .03, z)], AH2, 192); Z.torna([(r0 + .028, z - .075), (r0 + .028, z - .045)], SERIT, 192); Z.halka(r0 + .012, z - .004, .014, PI)
Z.halka(RP, .02, .055, PI); Z.halka(3.62, .002, .012, PI); Z.halka(3.75, .002, .006, PI)
for i in range(28):
    a = 2 * math.pi * i / 28; T = lambda p, a=a: np.c_[p[:, 0] * math.cos(a) - p[:, 1] * math.sin(a), p[:, 0] * math.sin(a) + p[:, 1] * math.cos(a), p[:, 2]]
    Z.kutu(T, (3.98 if i % 4 else 4.0, 0, .002), (.5 if i % 4 else .62, .014 if i % 4 else .035, .008), PI)
DIP = mal('dip', (.03, .10, .16), .5); b = DIP.node_tree.nodes['Principled BSDF']; t = D(DIP, 'ShaderNodeTexCoord'); v = D(DIP, 'ShaderNodeTexVoronoi'); v.inputs['Scale'].default_value = 7; bag(DIP, t.outputs['Object'], v.inputs['Vector'])
bag(DIP, rampa(DIP, v.outputs['Color'], [(.0, (.008, .035, .075)), (.6, (.02, .10, .17)), (1., (.05, .2, .26))]), b.inputs['Base Color'])
Z.torna([(RP, .0), (RP - .02, -.7), (0.001, -.7)], DIP, 192); Z.torna([(RP - .03, -.2), (RP - .03, -.16)], SOGUK, 192)
Z.nesne('zemin', True).modifiers.new('k', 'EDGE_SPLIT').split_angle = .6
# su: eşmerkezli dalga + rüzgâr; gölge ışınına saydam
SU = bpy.data.materials.new('su'); SU.use_nodes = True; n = SU.node_tree.nodes; n.clear(); cik = D(SU, 'ShaderNodeOutputMaterial')
g = D(SU, 'ShaderNodeBsdfGlass'); g.inputs['IOR'].default_value = 1.33; g.inputs['Roughness'].default_value = .015; g.inputs['Color'].default_value = (.72, .93, 1, 1)
tr = D(SU, 'ShaderNodeBsdfTransparent'); tr.inputs[0].default_value = (.6, .85, .95, 1); lp = D(SU, 'ShaderNodeLightPath'); mi = D(SU, 'ShaderNodeMixShader')
bag(SU, lp.outputs['Is Shadow Ray'], mi.inputs[0]); bag(SU, g.outputs[0], mi.inputs[1]); bag(SU, tr.outputs[0], mi.inputs[2]); bag(SU, mi.outputs[0], cik.inputs[0])
seg, hal = 256, 150; rr = np.linspace(0, RP - .01, hal); an = np.linspace(0, 2 * math.pi, seg, endpoint=False); Rg, Ag = np.meshgrid(rr, an, indexing='ij'); X, Y = Rg * np.cos(Ag), Rg * np.sin(Ag)
H = .016 * np.cos(Rg * 13.5) * np.exp(-Rg * .75) + .0045 * np.sin(X * 5.1 + Y * 2.3 + 1.3 * np.sin(Y * 3)) + .0035 * np.sin(Y * 7.3 - X * 3.1) + .002 * np.sin(X * 14 + 3 * np.sin(Y * 5)); H[0] = H[0].mean()
Su = Orgu(); Su.ekle(np.c_[X.ravel(), Y.ravel(), H.ravel() - .05], [[i * seg + j, i * seg + (j + 1) % seg, (i + 1) * seg + (j + 1) % seg, (i + 1) * seg + j] for i in range(hal - 1) for j in range(seg)], SU); SuO = Su.nesne('su', True)
# kubbe ve göz
KU = Orgu(); KU.torna([(RD + .2, Z0 + 3 * KAT_H)] + [((RD + .2) * math.cos(q), Z0 + 3 * KAT_H + 4.2 * math.sin(q)) for q in np.linspace(.05, 1.30, 24)], mal('kubbe', (.012, .014, .026), .8), 96); KU.halka(2.35, Z0 + 3 * KAT_H + 4.05, .12, PI); KU.nesne('kubbe', True)

# ---------- ışık
def isik(ad, tip, yer, renk, guc, **k):
    l = bpy.data.lights.new(ad, tip); l.color = renk; l.energy = guc
    for a, v in k.items(): setattr(l, a, v)
    o = bpy.data.objects.new(ad, l); o.location = yer; C.objects.link(o); return o
ILIK = [isik(f'aplik{i}', 'POINT', p * (1 - .16 / np.linalg.norm(p[:2])) if 0 else (p[0] * .975, p[1] * .975, p[2]), (1, .56, .25), 62, shadow_soft_size=.12) for i, p in enumerate(lam)]
AY = isik('ay', 'SPOT', (.4, .8, 13.6), (.42, .68, 1.), 5200, spot_size=.62, spot_blend=.55, shadow_soft_size=.5)
SUA = [isik(f'sualti{i}', 'POINT', (2.5 * math.cos(q), 2.5 * math.sin(q), -.5), (.12, .6, 1.), 16, shadow_soft_size=.05) for i, q in enumerate(np.linspace(0, 2 * math.pi, 8, endpoint=False))]
for q in SUA: q.visible_camera = q.visible_transmission = q.visible_glossy = False
W = bpy.data.worlds.new('w'); S.world = W; W.use_nodes = True; W.node_tree.nodes['Background'].inputs[0].default_value = (.012, .022, .05, 1); W.node_tree.nodes['Background'].inputs[1].default_value = .6
# ışık huzmesi (sahte hacim): kenarda sönen ışıyan koni
HZ = bpy.data.materials.new('huzme'); HZ.use_nodes = True; n = HZ.node_tree.nodes; n.clear(); cik = D(HZ, 'ShaderNodeOutputMaterial'); em = D(HZ, 'ShaderNodeEmission'); em.inputs[0].default_value = (.32, .6, 1, 1); sf = D(HZ, 'ShaderNodeBsdfTransparent'); ad = D(HZ, 'ShaderNodeAddShader')
ly = D(HZ, 'ShaderNodeLayerWeight'); ly.inputs[0].default_value = .5; us = D(HZ, 'ShaderNodeMath', operation='POWER'); te = D(HZ, 'ShaderNodeMath', operation='SUBTRACT'); te.inputs[0].default_value = 1; bag(HZ, ly.outputs['Facing'], te.inputs[1]); bag(HZ, te.outputs[0], us.inputs[0]); us.inputs[1].default_value = 2.6
tc = D(HZ, 'ShaderNodeTexCoord'); sx = D(HZ, 'ShaderNodeSeparateXYZ'); bag(HZ, tc.outputs['Object'], sx.inputs[0]); mr = D(HZ, 'ShaderNodeMapRange'); mr.inputs['From Min'].default_value = 0; mr.inputs['From Max'].default_value = 12; mr.inputs['To Min'].default_value = .012; mr.inputs['To Max'].default_value = .2; bag(HZ, sx.outputs['Z'], mr.inputs[0])
ca = D(HZ, 'ShaderNodeMath', operation='MULTIPLY'); bag(HZ, us.outputs[0], ca.inputs[0]); bag(HZ, mr.outputs[0], ca.inputs[1]); bag(HZ, ca.outputs[0], em.inputs[1]); bag(HZ, em.outputs[0], ad.inputs[0]); bag(HZ, sf.outputs[0], ad.inputs[1]); bag(HZ, ad.outputs[0], cik.inputs[0])
Hz = Orgu(); Hz.torna([(2.7, 0.02), (1.6, 13)], HZ, 96); HzO = Hz.nesne('huzme', True); HzO.visible_shadow = False; HzO.visible_diffuse = False

# ---------- camlar
def cam(ad, renk, ic=0.):
    m = bpy.data.materials.new(ad); m.use_nodes = True; n = m.node_tree.nodes; b = n['Principled BSDF']; b.inputs['Base Color'].default_value = (*renk, 1); b.inputs['Transmission Weight'].default_value = 1; b.inputs['Roughness'].default_value = .02; b.inputs['IOR'].default_value = 1.42
    if ic: b.inputs['Emission Color'].default_value = (*renk, 1); b.inputs['Emission Strength'].default_value = ic
    return m
def damla_prof(r, n=64):  # altı yuvarlak, üstü uca toplanan damla
    q = np.linspace(0, math.pi, n); return [(max(1e-4, r * math.sin(a) * (1 if a < math.pi / 2 else math.sin(a / 2) ** 0 * (1 - .42 * ((a - math.pi / 2) / (math.pi / 2)) ** 1.6))), -r * math.cos(a) * (1 if a < math.pi / 2 else 1 + .75 * ((a - math.pi / 2) / (math.pi / 2)) ** 2.4)) for a in q]
def damla(ad, r, yer, m, ic=None):
    o = Orgu(); o.torna(damla_prof(r), m, 96); x = o.nesne(ad, True); x.location = yer
    if ic:
        i = Orgu(); i.torna([(max(1e-4, a * .46), b * .46 - r * .12) for a, b in damla_prof(r)], ic, 48); y = i.nesne(ad + ' ic', True); y.location = yer; return [x, y]
    return [x]
def isikli(ad, renk, g):  # ortası parlak, kenarı eriyen iç ışık
    m = bpy.data.materials.new(ad); m.use_nodes = True; n = m.node_tree.nodes; n.clear(); c = D(m, 'ShaderNodeOutputMaterial'); e = D(m, 'ShaderNodeEmission'); e.inputs[0].default_value = (*renk, 1); s = D(m, 'ShaderNodeBsdfTransparent'); a = D(m, 'ShaderNodeAddShader')
    l = D(m, 'ShaderNodeLayerWeight'); l.inputs[0].default_value = .5; q = D(m, 'ShaderNodeMath', operation='SUBTRACT'); q.inputs[0].default_value = 1; bag(m, l.outputs['Facing'], q.inputs[1]); p = D(m, 'ShaderNodeMath', operation='POWER'); bag(m, q.outputs[0], p.inputs[0]); p.inputs[1].default_value = 3.2
    k = D(m, 'ShaderNodeMath', operation='MULTIPLY'); bag(m, p.outputs[0], k.inputs[0]); k.inputs[1].default_value = g; bag(m, k.outputs[0], e.inputs[1]); bag(m, e.outputs[0], a.inputs[0]); bag(m, s.outputs[0], a.inputs[1]); bag(m, a.outputs[0], c.inputs[0]); return m

# ---------- çekim
def kamera(yer, bak, dikey, kisma=None, odak=None):
    c = bpy.data.cameras.new('k'); o = bpy.data.objects.new('k', c); C.objects.link(o); o.location = yer
    from mathutils import Vector
    o.rotation_euler = (Vector(bak) - Vector(yer)).to_track_quat('-Z', 'Y').to_euler(); c.sensor_fit = 'VERTICAL'; c.angle_y = math.radians(dikey)
    if kisma: c.dof.use_dof = True; c.dof.aperture_fstop = kisma; c.dof.focus_distance = odak or (Vector(bak) - Vector(yer)).length
    S.camera = o; return o
def cek(yol, w, h, ornek=64, saydam=False):
    r = S.render; r.resolution_x, r.resolution_y, r.resolution_percentage = w, h, 100; r.film_transparent = saydam; S.cycles.film_transparent_glass = saydam
    S.cycles.samples = ornek; S.cycles.use_denoising = True; S.cycles.denoiser = 'OPENIMAGEDENOISE'; S.cycles.use_adaptive_sampling = True; S.cycles.adaptive_threshold = .02
    S.cycles.max_bounces = 10; S.cycles.transmission_bounces = 8; S.cycles.transparent_max_bounces = 10; S.cycles.sample_clamp_indirect = 6; S.cycles.caustics_reflective = False; S.cycles.caustics_refractive = False; S.cycles.use_light_tree = True
    r.image_settings.file_format = 'OPEN_EXR'; r.image_settings.color_mode = 'RGBA'; r.image_settings.color_depth = '16'; r.filepath = yol; r.use_persistent_data = True
    bpy.ops.render.render(write_still=True)

def ayar(sicak=1., ay=1., su=1., dogru=0., yanlis=0.):
    for l in ILIK: l.data.energy = 62 * sicak
    SERIT.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value = 9 * sicak ** .7; KURE.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value = 16 * sicak ** .7
    AY.data.energy = 5200 * ay
    for l in SUA: l.data.energy = 16 * su; l.data.color = (.12, .6, 1.)
    if dogru:
        for l in SUA: l.data.energy = 110; l.data.color = (.06, 1., .62)
        SOGUK.node_tree.nodes['Principled BSDF'].inputs['Emission Color'].default_value = (.08, 1, .6, 1)
    if yanlis:
        for l in SUA: l.data.energy = 60; l.data.color = (1., .08, .22)
        SOGUK.node_tree.nodes['Principled BSDF'].inputs['Emission Color'].default_value = (1, .08, .22, 1)
def kutu2(o, w, h):  # nesnenin görüntüdeki kutusu (0..1, sol üstten)
    from bpy_extras.object_utils import world_to_camera_view as wc
    bpy.context.view_layer.update(); p = [wc(S, S.camera, o.matrix_world @ v.co) for v in o.data.vertices]; x = [q.x for q in p]; y = [1 - q.y for q in p]; return [min(x), min(y), max(x), max(y)]
def simge(ad, boy, yer, m):  # 24'lük simge yolunu yuvarlak pirinç boruya çevirir
    from svgpathtools import parse_path
    k = json.load(open('/tmp/sahne/yol.json'))[ad]; c = bpy.data.curves.new(ad, 'CURVE'); c.dimensions = '3D'; c.bevel_depth = .034 * boy * 1.15; c.bevel_resolution = 4; c.use_fill_caps = True
    yl = [q for d in k for q in parse_path(d).continuous_subpaths()]
    for q in yl:
        n = max(2, int(q.length() * 3)); p = [q.point(t) for t in np.linspace(0, 1, n)] if len(q) > 1 or not hasattr(q[0], 'end') or type(q[0]).__name__ != 'Line' else [q.start, q.end]
        if len(q) > 1: p = [seg.point(t) for seg in q for t in (np.linspace(0, 1, 2 if type(seg).__name__ == 'Line' else 9)[:-1])] + [q.end]
        kap = bool(abs(p[0] - p[-1]) < 1e-3); p = p[:-1] if kap else p
        sp = c.splines.new('POLY'); sp.points.add(len(p) - 1); sp.use_cyclic_u = kap
        for a, b in zip(sp.points, p): a.co = ((b.real - 12) / 24 * boy, -(b.imag - 12) / 24 * boy, 0, 1)
    c.materials.append(m); o = bpy.data.objects.new(ad, c); o.location = yer; C.objects.link(o); o.rotation_euler = S.camera.rotation_euler; return o
