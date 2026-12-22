"""Turns the original Debel photographs into the page's slides.

Run once from the repository root: python3 tools/photos.py
Crops each photo to 4:5 around the ring, makes 640 and 1080 pixel widths
in WebP and JPEG, and saves them with no location or camera data.
"""
from pathlib import Path
from PIL import Image

SRC = Path('/mnt/user-data/uploads')
OUT = Path('site/img')
WIDTHS = (640, 1080)
SEAM = 584  # where the side-by-side photo divides

# (source file, left/right half of the side-by-side or None, top of the 4:5 crop as a share of the spare height)
SLIDES = [
    ('1bef5c4d-image.jpg', None, 0.0),    # 1 hand from above
    ('5893c6d3-image.jpg', 'left', 0.45),  # 2 the stone close up
    ('b0e42a8c-image.jpg', None, 0.0),    # 3 side profile
    ('5893c6d3-image.jpg', 'right', 0.38),  # 4 held in the fingers
    ('91cd68d7-image.jpg', None, 0.0),    # 5 the gallery underneath
]


def clean(im):
    """A fresh RGB image: drops Exif, location, camera and colour-profile oddities."""
    out = Image.new('RGB', im.size)
    out.paste(im.convert('RGB'))
    return out


def four_five(im, top_share):
    w, h = im.size
    ch = round(w * 5 / 4)
    if ch > h:  # too short for 4:5 at full width: crop the width instead
        cw = round(h * 4 / 5)
        left = (w - cw) // 2
        return im.crop((left, 0, left + cw, h))
    top = round((h - ch) * top_share)
    return im.crop((0, top, w, top + ch))


def save(im, name):
    im.save(OUT / f'{name}.jpg', 'JPEG', quality=82, optimize=True, progressive=True)
    im.save(OUT / f'{name}.webp', 'WEBP', quality=80, method=6)


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    for n, (file, half, top) in enumerate(SLIDES, start=1):
        im = clean(Image.open(SRC / file))
        if half == 'left':
            im = im.crop((0, 0, SEAM, im.height))
        elif half == 'right':
            im = im.crop((SEAM + 2, 0, im.width, im.height))
        im = four_five(im, top)
        for w in WIDTHS:
            save(im.resize((w, round(w * 5 / 4)), Image.LANCZOS), f'slide-{n}-{w}')
    # Link preview: 1200 x 630 from the first photo, centred on the ring.
    first = clean(Image.open(SRC / SLIDES[0][0]))
    w = first.width
    h = round(w * 630 / 1200)
    top = 330
    first.crop((0, top, w, top + h)).resize((1200, 630), Image.LANCZOS).save(OUT / 'share.jpg', 'JPEG', quality=82, optimize=True)


if __name__ == '__main__':
    main()
