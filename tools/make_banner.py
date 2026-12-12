#!/usr/bin/env python3
"""
Make the web versions of the STRIKE banner (Products page).

Usage:   python3 tools/make_banner.py path/to/Banner_Image_1.png

It writes 5 WebP files into assets/img/:
  strike-banner-1280.webp  strike-banner-1920.webp  strike-banner-2880.webp   (full banner, for tablets/desktops)
  strike-banner-m-800.webp strike-banner-m-1200.webp                          (centre crop, for phones)

Why a crop for phones? The full banner is very wide (5.4 : 1). On a phone it would be only ~70 px tall and the
text inside the picture could not be read. The centre crop keeps the S.T.R.I.K.E. title and its full name.
Change CROP below if you use a different banner (left, top, right, bottom as a fraction of the picture).
Needs: pip install pillow
"""
import sys, os
from PIL import Image

CROP = (0.329, 0.0, 0.662, 1.0)          # centre part used on phones
OUT = os.path.join(os.path.dirname(__file__), "..", "assets", "img")

src = Image.open(sys.argv[1]).convert("RGB")
W, H = src.size

def save(img, name, q=80):
    path = os.path.join(OUT, name)
    img.save(path, "WEBP", quality=q, method=6)
    print(f"{name:28s} {img.size[0]}x{img.size[1]}  {os.path.getsize(path)//1024} KB")

for w in (1280, 1920, 2880):
    save(src.resize((w, round(H * w / W)), Image.LANCZOS), f"strike-banner-{w}.webp")

box = (round(CROP[0] * W), round(CROP[1] * H), round(CROP[2] * W), round(CROP[3] * H))
mob = src.crop(box)
for w in (800, 1200):
    save(mob.resize((w, round(mob.size[1] * w / mob.size[0])), Image.LANCZOS), f"strike-banner-m-{w}.webp")
print("crop box (px):", box, "ratio", round(mob.size[0] / mob.size[1], 3))
