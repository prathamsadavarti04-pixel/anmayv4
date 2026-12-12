#!/usr/bin/env python3
"""
Make smaller copies of the site photos for phones and small screens.

Usage:   python3 tools/make_responsive_images.py

For each photo in assets/img/ it saves a narrower copy named  <name>-<width>.webp  (for example gen1-card-640.webp).
index.html lists both files in `srcset`, so a phone downloads the small one and a desktop downloads the big one.
Add a new photo to WIDTHS below if you want it to get a small copy too. Re-run after you replace a photo.
Needs: pip install pillow
"""
import os, glob
from PIL import Image

IMG = os.path.join(os.path.dirname(__file__), "..", "assets", "img")
# photo name (without .webp) -> widths of the extra copies
WIDTHS = {
    "gen1-card": [640], "gen2-card": [640],
    "env-defence": [640, 800], "env-border": [640, 800], "env-infra": [640, 800],
    "env-airport": [640, 800], "env-industrial": [640, 800], "env-coast": [640, 800],
    "strike-default": [640], "strike-base": [640], "strike-gen1": [640], "strike-gen2": [640], "strike-gen3": [640],
    "pk-fiber": [640], "pk-rf": [640], "pk-ew": [640], "pk-solar": [640], "pk-radar": [640], "pk-weapon": [640],
    "about-aerial": [720], "about-who": [900], "approach-bg": [1000],
}
QUALITY = 76

total_before = total_after = 0
for name, widths in WIDTHS.items():
    src_path = os.path.join(IMG, name + ".webp")
    src = Image.open(src_path).convert("RGB")
    for w in widths:
        if w >= src.size[0]:
            continue
        out = os.path.join(IMG, f"{name}-{w}.webp")
        src.resize((w, round(src.size[1] * w / src.size[0])), Image.LANCZOS).save(out, "WEBP", quality=QUALITY, method=6)
        a, b = os.path.getsize(src_path), os.path.getsize(out)
        total_before += a; total_after += b
        print(f"{name:16s} {src.size[0]:>4}px {a//1024:>4} KB  ->  {w}px {b//1024:>3} KB  (saves {100 - round(100*b/a)}%)")
print(f"\nTotal for phones: {total_before//1024} KB -> {total_after//1024} KB")
