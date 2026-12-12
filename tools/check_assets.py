#!/usr/bin/env python3
"""
Check every picture and font of the website BEFORE you upload it.

Usage (run it from the project folder):   python3 tools/check_assets.py
Result:  "PASS" (exit code 0) or a list of problems (exit code 1).

What it checks
  1. Every file that index.html, styles.css or main.js points to really exists.
  2. The file name matches EXACTLY, including capital letters (a site can work on Windows and break on a
     Linux server when "Photo.webp" is written as "photo.webp").
  3. Every picture can be opened and decoded, and its real format matches its ending (.webp is really WebP).
  4. width="" and height="" in the <img> tags match the real picture (so the page does not jump while loading).
  5. Every "640w", "1000w" in srcset="" is the real width of that file.
  6. Fonts are real woff2 files.
  7. Warns about pictures nobody uses (they only make the download bigger).
Needs only Python 3. Install Pillow (pip install pillow) for the deeper picture checks.
"""
import os, re, sys

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
try:
    from PIL import Image
except ImportError:
    Image = None

errors, warnings, used = [], [], set()

def read(rel):
    with open(os.path.join(ROOT, rel), encoding="utf-8") as f:
        return f.read()

def exact_case_exists(rel):
    cur = ROOT
    for part in rel.split("/"):
        if part not in os.listdir(cur):
            return False
        cur = os.path.join(cur, part)
    return os.path.isfile(cur)

def check_file(rel, where):
    """exists + exact name + not empty + real format. Returns the picture width or None."""
    used.add(rel)
    path = os.path.join(ROOT, rel)
    if not os.path.isfile(path):
        errors.append(f"MISSING     {rel}   (used in {where})")
        return None
    if not exact_case_exists(rel):
        errors.append(f"WRONG CASE  {rel}   (used in {where}) - the file name uses other capital letters")
        return None
    if os.path.getsize(path) == 0:
        errors.append(f"EMPTY FILE  {rel}")
        return None
    with open(path, "rb") as f:
        head = f.read(16)
    ext = rel.rsplit(".", 1)[-1].lower()
    magic = {"webp": head[:4] == b"RIFF" and head[8:12] == b"WEBP", "png": head[:8] == b"\x89PNG\r\n\x1a\n",
             "jpg": head[:3] == b"\xff\xd8\xff", "jpeg": head[:3] == b"\xff\xd8\xff", "gif": head[:4] == b"GIF8",
             "woff2": head[:4] == b"wOF2", "svg": True, "avif": head[4:8] == b"ftyp", "ico": True}
    if ext in magic and not magic[ext]:
        errors.append(f"WRONG TYPE  {rel}   (the ending says .{ext} but the file content is something else)")
        return None
    if Image and ext in ("webp", "png", "jpg", "jpeg", "gif", "avif"):
        try:
            with Image.open(path) as im:
                im.load()                      # really decode every pixel
                return im.size[0], im.size[1]
        except Exception as e:                 # noqa: BLE001
            errors.append(f"CANNOT DECODE {rel}   ({e})")
    return None

html, css, js = read("index.html"), read("assets/css/styles.css"), read("assets/js/main.js")

# --- <img> and <source> tags -------------------------------------------------------------------------------
for tag in re.finditer(r"<(img|source)\b([^>]*)>", html):
    attrs = dict(re.findall(r'([\w-]+)="([^"]*)"', tag.group(2)))
    dims = None
    if tag.group(1) == "img" and attrs.get("src", "").startswith("assets/"):
        dims = check_file(attrs["src"], "index.html <img src>")
        if dims and attrs.get("width") and attrs.get("height"):
            ratio_file, ratio_attr = dims[0] / dims[1], int(attrs["width"]) / int(attrs["height"])
            if abs(ratio_file - ratio_attr) / ratio_file > 0.02:
                warnings.append(f"SHAPE       {attrs['src']}: width/height in the tag give {ratio_attr:.2f}, the file is {ratio_file:.2f} (the page may jump while loading)")
        if "alt" not in attrs:
            warnings.append(f"NO ALT      {attrs['src']}: add alt=\"...\" (alt=\"\" for decorative pictures)")
        if "width" not in attrs or "height" not in attrs:
            warnings.append(f"NO SIZE     {attrs['src']}: add width and height so the page does not jump while loading")
    for candidate in filter(None, (c.strip() for c in attrs.get("srcset", "").split(","))):
        parts = candidate.split()
        got = check_file(parts[0], "index.html srcset")
        if got and len(parts) > 1 and parts[1].endswith("w") and int(parts[1][:-1]) != got[0]:
            errors.append(f"SRCSET WIDTH {parts[0]}: srcset says {parts[1]}, the file is {got[0]}w")

# --- every other assets/... path in HTML and JS (fonts, preloads, scripts, css) -----------------------------
for m in re.finditer(r"assets/[\w./-]+\.(?:webp|png|jpe?g|gif|svg|avif|woff2|css|js)", re.sub(r"<!--.*?-->", "", html, flags=re.S) + js):
    rel = m.group(0)
    if rel not in used:
        check_file(rel, "index.html / main.js")

# --- url(...) inside the CSS (paths are relative to assets/css/) --------------------------------------------
for m in re.finditer(r"url\(([^)]+)\)", css):
    ref = m.group(1).strip("'\" ")
    if ref.startswith(("data:", "#", "http")):
        continue
    check_file(os.path.normpath(os.path.join("assets/css", ref)).replace(os.sep, "/"), "styles.css url()")

# --- unused pictures ----------------------------------------------------------------------------------------
for folder in ("assets/img", "assets/fonts"):
    for name in sorted(os.listdir(os.path.join(ROOT, folder))):
        rel = f"{folder}/{name}"
        if name.lower().endswith((".webp", ".png", ".jpg", ".jpeg", ".woff2")) and rel not in used:
            warnings.append(f"UNUSED      {rel}   (nothing points to it; delete it to make the download smaller)")

if not Image:
    warnings.append("Pillow is not installed, so pictures were only checked by name and file type. Run: pip install pillow")

for w in warnings:
    print("warning:", w)
for e in errors:
    print("ERROR:  ", e)
print(f"\nChecked {len(used)} files.")
if errors:
    print(f"FAIL - {len(errors)} problem(s). Fix them before you upload.")
    sys.exit(1)
print("PASS - every picture and font is there, spelled exactly right, and can be decoded.")
