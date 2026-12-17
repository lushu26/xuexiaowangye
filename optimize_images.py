# -*- coding: utf-8 -*-
"""Compress above-the-fold site images (run before build_site.py)."""
import os
from PIL import Image

ROOT = os.path.dirname(os.path.abspath(__file__))
os.chdir(ROOT)

def log(old, new, path):
    print(f"{path}: {old/1024:.1f}KB -> {new/1024:.1f}KB")

# 1) favicon: 48px optimized PNG
src = 'assets/img/favicon.png'
old = os.path.getsize(src)
im = Image.open(src).convert('RGBA')
im.thumbnail((48, 48), Image.LANCZOS)
im.save(src, 'PNG', optimize=True)
log(old, os.path.getsize(src), src)

# 2) logo -> WebP (display height 44px, 2x ~ 400px wide; keep 464px)
src = 'assets/img/logo.png'
im = Image.open(src).convert('RGBA')
w = 464; h = round(im.height * w / im.width)
im = im.resize((w, h), Image.LANCZOS)
out = 'assets/img/logo.webp'
im.save(out, 'WEBP', quality=88, method=6)
log(os.path.getsize(src), os.path.getsize(out), out)

# 3) QR -> WebP 240px
src = 'assets/img/qr.png'
im = Image.open(src).convert('RGBA').resize((240, 240), Image.LANCZOS)
out = 'assets/img/qr.webp'
im.save(out, 'WEBP', quality=92, method=6)
log(os.path.getsize(src), os.path.getsize(out), out)

# 4) map
src = 'assets/img/map.webp'
im = Image.open(src).convert('RGB')
w = min(im.width, 800); h = round(im.height * w / im.width)
im = im.resize((w, h), Image.LANCZOS)
old = os.path.getsize(src)
im.save(src, 'WEBP', quality=66, method=6)
log(old, os.path.getsize(src), src)

# 5) hero images: max width 1280, q52
for name in sorted(os.listdir('assets/img')):
    if not (name.startswith('hero_') and name.endswith('.webp')):
        continue
    p = 'assets/img/' + name
    old = os.path.getsize(p)
    im = Image.open(p).convert('RGB')
    if im.width > 1280:
        h = round(im.height * 1280 / im.width)
        im = im.resize((1280, h), Image.LANCZOS)
    im.save(p, 'WEBP', quality=52, method=6)
    log(old, os.path.getsize(p), p)
