# EXR -> sinematik ton eşleme, parlama, kenar karartma, hafif gren
import bpy, sys, numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter, zoom
def oku(y):
    i = bpy.data.images.load(y); w, h = i.size; a = np.empty(w * h * 4, np.float32); i.pixels.foreach_get(a); i.colorspace_settings; bpy.data.images.remove(i); return a.reshape(h, w, 4)[::-1].copy()
def aces(x):
    x = x * .6; return np.clip((x * (2.51 * x + .03)) / (x * (2.43 * x + .59) + .14), 0, 1)
def srgb(x): return np.where(x <= .0031308, x * 12.92, 1.055 * np.power(np.maximum(x, 1e-6), 1 / 2.4) - .055)
def parla(c, esik=1.1, g=.5):
    h, w = c.shape[:2]; q = np.maximum(c - esik, 0); q = q / (1 + q * .12); t = np.zeros_like(c)
    for s, k in ((.006, .5), (.02, .32), (.06, .22)): t += k * np.stack([gaussian_filter(q[..., i], s * h, mode='nearest', truncate=2.5) for i in range(3)], -1)
    return c + g * t
def bitir(a, poz=1., kenar=.35, gren=.012, alfa=False, parlama=.5):
    c = np.nan_to_num(a[..., :3]) * poz; c = parla(c, g=parlama); h, w = c.shape[:2]
    if kenar: y, x = np.mgrid[0:h, 0:w]; r = np.hypot((x / w - .5) * 1.1, (y / h - .5) * 1.05); c *= (1 - kenar * np.clip((r - .25) / .5, 0, 1) ** 1.6)[..., None]
    c = aces(c); l = c.mean(-1, keepdims=True); c = np.clip(l + (c - l) * 1.1, 0, 1); c = c + np.array([-.004, .0, .014]) * (1 - l) ** 6 * 1.; c = srgb(np.clip(c, 0, 1))
    if gren: c = c + np.random.default_rng(1).normal(0, gren, (h, w, 1))
    c = (np.clip(c, 0, 1) * 255 + .5).astype(np.uint8)
    return Image.fromarray(c)
if __name__ == '__main__': bitir(oku(sys.argv[1]), float(sys.argv[3]) if len(sys.argv) > 3 else 1).save(sys.argv[2])
