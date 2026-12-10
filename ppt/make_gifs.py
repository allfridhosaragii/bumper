"""Gabungkan frame PNG jadi GIF animasi transparan + buat GIF salju turun.
python3 make_gifs.py
"""
import glob
import math
import os
import random
from PIL import Image, ImageDraw, ImageFilter

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "assets")
MATTE = (31, 51, 70)  # warna latar navy utk tepi semi-transparan
DELAY = 83  # ms per frame (12 fps, loop 4 detik utk 48 frame)


def to_gif(frames, path, delay=DELAY):
    # tepi lembut dicampur ke warna latar, lalu dibuat 1-bit transparan
    rgbs, masks = [], []
    for im in frames:
        im = im.convert("RGBA")
        a = im.getchannel("A")
        bg = Image.new("RGBA", im.size, MATTE + (255,))
        comp = Image.alpha_composite(bg, im).convert("RGB")
        rgbs.append(comp)
        masks.append(a.point(lambda v: 255 if v >= 110 else 0))
    # satu palet utk semua frame (warna stabil, tidak berkedip)
    w, h = rgbs[0].size
    step = max(1, len(rgbs) // 8)
    sample = Image.new("RGB", (w, h * len(rgbs[::step])))
    for i, im in enumerate(rgbs[::step]):
        sample.paste(im, (0, h * i))
    pal = sample.quantize(colors=255, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE)
    outs = []
    for im, m in zip(rgbs, masks):
        q = im.quantize(palette=pal, dither=Image.Dither.NONE)
        q.paste(255, mask=Image.eval(m, lambda v: 255 - v))
        outs.append(q)
    p = outs[0].getpalette()[: 255 * 3] + [0, 0, 0]
    for q in outs:
        q.putpalette(p)
    outs[0].save(path, save_all=True, append_images=outs[1:], duration=delay, loop=0,
                 transparency=255, disposal=2, optimize=False)


def snow_gif(path, w=1600, h=900, n=120, frames=48):
    random.seed(25)
    flakes = []
    for _ in range(n):
        layer = random.random()
        r = 1.2 + layer * 2.6
        cycles = 1 if layer < 0.55 else 2  # berapa kali melintas layar per loop
        flakes.append(dict(x=random.random() * w, y0=random.random(), r=r, c=cycles,
                           amp=6 + random.random() * 18, ph=random.random(), k=random.choice([1, 2]),
                           star=random.random() < 0.07))
    out = []
    for f in range(frames):
        p = f / frames
        im = Image.new("RGBA", (w, h), (0, 0, 0, 0))
        d = ImageDraw.Draw(im)
        for fl in flakes:
            y = ((fl["y0"] + fl["c"] * p) % 1.0) * (h + 40) - 20
            x = fl["x"] + fl["amp"] * math.sin(2 * math.pi * (fl["k"] * p + fl["ph"]))
            r = fl["r"]
            if fl["star"]:
                s = r * 2.2
                d.line([(x - s, y), (x + s, y)], fill=(255, 255, 255, 255), width=2)
                d.line([(x, y - s), (x, y + s)], fill=(255, 255, 255, 255), width=2)
                d.ellipse([x - 1.5, y - 1.5, x + 1.5, y + 1.5], fill=(255, 255, 255, 255))
            else:
                d.ellipse([x - r, y - r, x + r, y + r], fill=(255, 255, 255, 255))
        out.append(im)
    # salju putih murni: palet kecil, tanpa matte
    pal_frames = []
    for im in out:
        a = im.getchannel("A")
        q = Image.new("P", im.size, 0)
        q.putpalette([0, 0, 0, 255, 255, 255] + [0, 0, 0] * 254)
        q.paste(1, mask=a.point(lambda v: 255 if v > 100 else 0))
        pal_frames.append(q)
    pal_frames[0].save(path, save_all=True, append_images=pal_frames[1:], duration=DELAY, loop=0,
                       transparency=0, disposal=2, optimize=False)


def trim_props():
    for f in glob.glob(os.path.join(OUT, "prop_*.png")):
        im = Image.open(f)
        bb = im.getchannel("A").getbbox()
        if bb:
            pad = 12
            bb = (max(0, bb[0] - pad), max(0, bb[1] - pad), min(im.width, bb[2] + pad), min(im.height, bb[3] + pad))
            im.crop(bb).save(f)


if __name__ == "__main__":
    os.makedirs(OUT, exist_ok=True)
    trim_props()
    for d in sorted(glob.glob(os.path.join(HERE, "frames", "*"))):
        name = os.path.basename(d)
        fs = sorted(glob.glob(os.path.join(d, "*.png")))
        frames = [Image.open(f) for f in fs]
        delay = round(4000 / len(frames))
        to_gif(frames, os.path.join(OUT, name + ".gif"), delay)
        print(name, len(frames), os.path.getsize(os.path.join(OUT, name + ".gif")) // 1024, "KB")
    snow_gif(os.path.join(OUT, "snow.gif"))
    print("snow", os.path.getsize(os.path.join(OUT, "snow.gif")) // 1024, "KB")
