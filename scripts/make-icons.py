"""Resize the Kids Story app icons (the smiling storybook) with Pillow.

The 1024 px PNG masters in docs/brand are rendered from the SVG files next to them.
"""
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
BRAND = ROOT / 'docs' / 'brand'
OUT = ROOT / 'assets' / 'icons'


def save(master, size, name):
    image = Image.open(BRAND / master).convert('RGB').resize((size, size), Image.LANCZOS)
    image.save(OUT / name, optimize=True)


OUT.mkdir(parents=True, exist_ok=True)
save('harboot-story-icon.png', 192, 'icon-192.png')
save('harboot-story-icon.png', 512, 'icon-512.png')
save('harboot-story-icon.png', 180, 'apple-touch-icon.png')
# The maskable icon keeps the whole book inside the safe circle.
save('harboot-story-icon-maskable.png', 512, 'icon-maskable-512.png')
