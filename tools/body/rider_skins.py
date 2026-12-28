"""Skin photographs of Ridgeline's women, from the ones of Brawl Girls: Modeling (git show 3eabd05:web/games/fashionlife/real/skin_*.jpg).
Stored relative to the plain tone of each skin (plain = 0.578 linear), like skin_m0.jpg and skin_m1.jpg; iris and lashes go in the corner nobody uses.
Usage: python3 tools/body/rider_skins.py <dir with skin_*.jpg and skins.json> web/games/downhill/riders"""
import json, sys
import numpy as np
from PIL import Image
src, out = sys.argv[1:3]; avg = json.load(open(src + '/skins.json')); S = 2048
lin = lambda v: np.where(v <= .04045, v / 12.92, ((v + .055) / 1.055) ** 2.4); enc = lambda v: np.where(v <= .0031308, v * 12.92, 1.055 * np.clip(v, 0, None) ** (1 / 2.4) - .055)
corner = np.asarray(Image.open(out + '/skin_m0.jpg').convert('RGB').resize((S, S)))
x0, y1 = int(S * .789), int(S * .112)
for n in ['natural', 'noelle', 'anna', 'alina', 'walking', 'kira', 'amara']:
    im = lin(np.asarray(Image.open(f'{src}/skin_{n}.jpg').convert('RGB').resize((S, S), Image.LANCZOS)).astype(np.float32) / 255)
    im = np.clip(enc(im / lin(np.array(avg[n], np.float32)) * .578), 0, 1) * 255
    im = im.round().astype(np.uint8); im[:y1, x0:] = corner[:y1, x0:]
    Image.fromarray(im).save(f'{out}/skin_{n}.jpg', quality=84); print(n, avg[n])
