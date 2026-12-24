"""Builds the Recent work pages for aineandco.com: site/work/ and one page per piece.

Run by tools/guides.py (python3 tools/guides.py), which also writes the sitemap.
"""
import html
from pathlib import Path

OUT = Path('site/work')
PUBLISHED = '2026-12-24'
GRADING = 'Every stone comes with its own independent grading report.'


def pic(name, alt, w, h, eager=False, sizes='(min-width: 760px) 680px, 100vw', caption=None, two=True, wide=False, half=False):
    """One photo. name is the file stem in site/img; two=True means 640 and 1080 versions exist."""
    if half:
        sizes = '(min-width: 760px) 334px, 50vw'
    if two:
        webp = f'../../img/{name}-480.webp 480w, ../../img/{name}-640.webp 640w, ../../img/{name}-1080.webp 1080w'
        jpg = f'../../img/{name}-480.jpg 480w, ../../img/{name}-640.jpg 640w, ../../img/{name}-1080.jpg 1080w'
        img = (f'<source type="image/webp" srcset="{webp}" sizes="{sizes}">'
               f'<img src="../../img/{name}-1080.jpg" srcset="{jpg}" sizes="{sizes}" width="{w}" height="{h}" alt="{html.escape(alt)}"')
    else:
        img = (f'<source type="image/webp" srcset="../../img/{name}.webp">'
               f'<img src="../../img/{name}.jpg" width="{w}" height="{h}" alt="{html.escape(alt)}"')
    img += ' loading="eager" fetchpriority="high" decoding="async">' if eager else ' loading="lazy" decoding="async">'
    cap = f'<figcaption>{caption}</figcaption>' if caption else ''
    cls = 'shot wide' if wide else 'shot'
    return f'<figure class="{cls}"><picture>{img}</picture>{cap}</figure>'


PIECES = [
    {
        'slug': 'debel',
        'name': 'Debel',
        'kind': 'An engagement ring',
        'card': 'An oval over a hidden halo, in a cathedral setting on a fine 18K yellow gold band.',
        'description': 'Debel, an AÏNE engagement ring: an oval laboratory-grown diamond over a hidden halo, in a cathedral setting on 18K yellow gold. Photos and specs.',
        'named': 'Named after Debel, a village in the south of Lebanon.',
        'thumb': ('slide-2', 'Debel close up: the oval diamond catching the light', 640, 800),
        'photos': [
            pic('slide-1', 'Debel on the hand, seen from above: an oval diamond on a fine yellow gold band set with small diamonds', 1080, 1350, eager=True),
            pic('slide-2', 'Debel close up: the oval diamond catching the light', 1080, 1350, half=True),
            pic('slide-3', 'Debel in side profile: the hidden halo beneath the stone and the cathedral shoulders rising to hold it', 1080, 1350, half=True),
            pic('slide-4', 'Debel held between the fingers, showing the diamonds set along the band', 1080, 1350, half=True),
            pic('slide-5', 'Debel from underneath, showing the gallery that holds the stone', 1080, 1350, half=True),
            pic('debel-spec', 'Debel’s spec sheet: the CAD render from five angles with its measurements, beside the specification', 1080, 1350, wide=True, caption='The CAD render and spec sheet, before anything was made.'),
        ],
        'about': [
            'Debel is for someone who wants the stone to be the first thing anyone notices, and the gold to be the second.',
            'An oval sits over a hidden halo, a ring of small diamonds tucked beneath the stone that shows from the side. The band rises in a cathedral setting to hold it, in white gold so the diamonds read brighter, on fine yellow gold with small diamonds running along it.',
        ],
        'specs': [
            ('Stone', 'Oval, 11.77 × 8.09 × 4.98 mm, laboratory-grown'),
            ('Setting', 'Hidden halo, cathedral setting, with diamonds along the band'),
            ('Side stones', '38: 24 at 1.4 mm and 14 at 1.9 mm'),
            ('Band', '18K yellow gold, 2 mm wide'),
            ('Metal', '18K yellow gold band, 18K white gold setting'),
            ('Grading', GRADING),
        ],
        'yours': 'Every part of it can change: the shape, the hidden halo, the band, the gold.',
    },
    {
        'slug': 'rmeish',
        'name': 'Rmeish',
        'kind': 'A bracelet',
        'card': 'One emerald cut, bezel set on a fine 18K yellow gold chain.',
        'description': 'Rmeish, an AÏNE bracelet: one emerald cut laboratory-grown diamond, bezel set on a fine 18K yellow gold chain. Photos and a full spec sheet.',
        'named': 'Named after Rmeish, a village in the south of Lebanon.',
        'thumb': ('rmeish-wrist-1', 'Rmeish on the wrist: an emerald cut diamond bezel set in yellow gold on a fine chain', 640, 640),
        'photos': [
            pic('rmeish-wrist-1', 'Rmeish on the wrist: an emerald cut diamond bezel set in yellow gold on a fine chain', 1080, 1080, eager=True),
            pic('rmeish-wrist-2', 'Rmeish on the back of the hand, the emerald cut catching the light in its yellow gold bezel', 1080, 1080, half=True),
            pic('rmeish-wrist-3', 'Rmeish lying across the wrist in sunlight, the 18K stamp on the side of the bezel', 1080, 1080, half=True),
            pic('rmeish-spec', 'Rmeish’s spec sheet: the CAD render of the whole bracelet, with the bezel shown from above and from the side', 1080, 1080, wide=True, caption='The CAD render and spec sheet, before anything was made.'),
        ],
        'about': [
            'Rmeish is one stone on a fine chain, meant to be worn every day and forgotten about until someone asks.',
            'A small emerald cut sits flat in a yellow gold bezel, so nothing catches and nothing needs minding. It is what we suggest when the person you have in mind does not wear rings.',
        ],
        'specs': [
            ('Stone', 'Emerald cut, 7 × 5 mm, laboratory-grown'),
            ('Setting', 'Bezel set, 3.8 mm high'),
            ('Chain', 'Fine cable chain, 6 inches (about 15 cm) with a 1 inch (about 2.5 cm) extension, adjustable'),
            ('Metal', '18K yellow gold'),
            ('Grading', GRADING),
        ],
        'yours': 'Every part of it can change: the stone, the bezel, the chain, the gold.',
    },
]


def piece_page(p, head, foot, site):
    url = f'{site}/work/{p["slug"]}/'
    crumbs = {'@context': 'https://schema.org', '@type': 'BreadcrumbList', 'itemListElement': [
        {'@type': 'ListItem', 'position': 1, 'name': 'AÏNE', 'item': f'{site}/'},
        {'@type': 'ListItem', 'position': 2, 'name': 'Recent work', 'item': f'{site}/work/'},
        {'@type': 'ListItem', 'position': 3, 'name': p['name'], 'item': url},
    ]}
    specs = ''.join(f'<dt>{k}</dt><dd>{v}</dd>' for k, v in p['specs'])
    about = ''.join(f'<p>{a}</p>' for a in p['about'])
    others = ''.join(f'<li><a href="../{o["slug"]}/">{o["name"]}, {o["kind"].lower()}</a></li>' for o in PIECES if o is not p)
    return head(f'{p["name"]}, {p["kind"].lower()} · AÏNE', p['description'], url, [crumbs], 2) + f'''<body class="guide">
<main class="page page-article page-piece">
  <a class="wordmark small" href="../../" aria-label="AÏNE, home">AÏNE</a>
  <nav class="crumbs" aria-label="Breadcrumb"><a href="../">Recent work</a></nav>
  <article class="article">
    <p class="piece-kind">{p['kind']}</p>
    <h1>{p['name']}</h1>
    <p class="lede named">{p['named']}</p>
    <div class="shots">{''.join(p['photos'])}</div>
    <h2>About the piece</h2>
    {about}
    <h2>Spec sheet</h2>
    <dl class="spec">{specs}</dl>
    <h2>Yours, made for you</h2>
    <p>{p['yours']} Yours would be made in your size and your metal, and you see it as a CAD render before anything is made.</p>
    <p class="cta-line"><a class="button-link" href="../../?like={p['slug']}#start">Start a commission like this</a></p>
  </article>
  <nav class="more" aria-label="More work"><h2>Also in recent work</h2><ul>{others}</ul></nav>
{foot.format(home='../../', guides='../../guides/')}
</main>
<script type="module" src="../../js/guide.js"></script>
</body>
</html>
'''


def index_page(head, foot, site):
    url = f'{site}/work/'
    description = 'Recent work from AÏNE: Debel, an oval hidden halo engagement ring, and Rmeish, an emerald cut bezel bracelet. Photos and a spec sheet for each.'
    crumbs = {'@context': 'https://schema.org', '@type': 'BreadcrumbList', 'itemListElement': [
        {'@type': 'ListItem', 'position': 1, 'name': 'AÏNE', 'item': f'{site}/'},
        {'@type': 'ListItem', 'position': 2, 'name': 'Recent work', 'item': url},
    ]}
    cards = ''
    for i, p in enumerate(PIECES):
        name, alt, w, h = p['thumb']
        src = f'../img/{name}-640.jpg'
        webp = f'../img/{name}-640.webp'
        load = 'eager' if i == 0 else 'lazy'
        sz = '(min-width: 640px) 300px, 85vw'
        cards += (f'<li><a href="{p["slug"]}/"><picture><source type="image/webp" srcset="../img/{name}-480.webp 480w, {webp} 640w" sizes="{sz}">'
                  f'<img src="{src}" srcset="../img/{name}-480.jpg 480w, {src} 640w" sizes="{sz}" width="{w}" height="{h}" alt="{html.escape(alt)}" loading="{load}" decoding="async"></picture>'
                  f'<span class="card-title">{p["name"]}</span><span class="card-kind">{p["kind"]}</span><span class="card-text">{p["card"]}</span></a></li>')
    return head('Recent work · AÏNE', description, url, [crumbs], 1) + f'''<body class="guide">
<main class="page page-article">
  <a class="wordmark small" href="../" aria-label="AÏNE, home">AÏNE</a>
  <article class="article">
    <h1>Recent work</h1>
    <p class="lede">Pieces we have designed and made. Each one began as a CAD render, and each can be made again, changed to suit the person it is for.</p>
    <ul class="cards work-cards">{cards}</ul>
    <p class="cta-line"><a class="button-link" href="../#start">Start your commission</a></p>
  </article>
{foot.format(home='../', guides='../guides/')}
</main>
<script type="module" src="../js/guide.js"></script>
</body>
</html>
'''


def build(head, foot, site):
    """Writes the pages and returns (url, lastmod) pairs for the sitemap."""
    OUT.mkdir(parents=True, exist_ok=True)
    (OUT / 'index.html').write_text(index_page(head, foot, site), encoding='utf-8')
    for p in PIECES:
        d = OUT / p['slug']
        d.mkdir(exist_ok=True)
        (d / 'index.html').write_text(piece_page(p, head, foot, site), encoding='utf-8')
    return [(f'{site}/work/', PUBLISHED)] + [(f'{site}/work/{p["slug"]}/', PUBLISHED) for p in PIECES]
