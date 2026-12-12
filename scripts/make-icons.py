"""Draw the Kids Story app icons (a low poly sea with a mermaid tail fin) with Pillow."""
from pathlib import Path
from PIL import Image, ImageDraw

OUT = Path(__file__).resolve().parent.parent / 'assets' / 'icons'


def draw(size, inset=0.0):
    s = 1024
    img = Image.new('RGB', (s, s), '#0e4f7a')
    d = ImageDraw.Draw(img)
    # Water bands, lighter toward the surface.
    for i, color in enumerate(['#1f86b8', '#1a73a3', '#156090', '#0e4f7a']):
        d.rectangle([0, i * s / 4, s, (i + 1) * s / 4], fill=color)
    # Light rays.
    for x in (180, 470, 760):
        d.polygon([(x, 0), (x + 90, 0), (x + 10, s), (x - 120, s)], fill='#2b97c6')
    # Sand with faceted dunes.
    d.polygon([(0, 820), (260, 760), (520, 800), (780, 740), (s, 790), (s, s), (0, s)], fill='#e7c98a')
    d.polygon([(0, 900), (300, 860), (620, 910), (s, 870), (s, s), (0, s)], fill='#d9b46e')
    # Kelp.
    for x, h in ((150, 380), (860, 430)):
        d.polygon([(x - 28, 820), (x + 28, 820), (x + 40, 820 - h), (x - 10, 820 - h - 40)], fill='#2c8650')
    # Mermaid tail curling up with a two-lobed fin.
    c = (s / 2 + 30, 560)
    d.polygon([(c[0] - 120, 760), (c[0] + 20, 770), (c[0] + 120, 560), (c[0] + 40, 420), (c[0] - 40, 440),
               (c[0] - 10, 580)], fill='#36c2c9')
    d.polygon([(c[0] + 40, 420), (c[0] - 150, 250), (c[0] - 60, 400)], fill='#2aa3ab')
    d.polygon([(c[0] + 40, 420), (c[0] + 210, 230), (c[0] + 130, 410)], fill='#4fd6dc')
    d.polygon([(c[0] - 40, 440), (c[0] + 40, 420), (c[0] + 10, 470)], fill='#2aa3ab')
    # Bubbles.
    for x, y, r in ((300, 330, 34), (350, 230, 22), (700, 300, 28), (650, 190, 18)):
        d.ellipse([x - r, y - r, x + r, y + r], outline='#d8f4ff', width=10)
    if inset:
        pad = int(s * inset)
        bg = Image.new('RGB', (s, s), '#0e4f7a')
        bg.paste(img.resize((s - 2 * pad, s - 2 * pad)), (pad, pad))
        img = bg
    return img.resize((size, size), Image.LANCZOS)


OUT.mkdir(parents=True, exist_ok=True)
draw(192).save(OUT / 'icon-192.png', optimize=True)
draw(512).save(OUT / 'icon-512.png', optimize=True)
draw(512, inset=.1).save(OUT / 'icon-maskable-512.png', optimize=True)
draw(180).save(OUT / 'apple-touch-icon.png', optimize=True)
