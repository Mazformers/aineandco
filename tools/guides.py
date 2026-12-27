"""Builds the guide pages for aineandco.com from the approved copy.

Run from the repository root: python3 tools/guides.py
Writes site/guides/index.html and one folder per guide. The copy lives here,
in GUIDES, so a wording change is made once and every page stays in one style.
"""
import hashlib
import html
import json
import posixpath
import re
from datetime import datetime
from zoneinfo import ZoneInfo
from pathlib import Path

import work

SITE = 'https://aineandco.com'
OUT = Path('site/guides')
PUBLISHED = '2026-12-23'

SIGNUP = '''  <section class="cta" aria-labelledby="cta-title">
    <p class="when" id="cta-title">Commissions open in early 2027.</p>
    <p class="cta-line"><a class="button-link" href="{home}#start">Start your commission</a></p>
  </section>'''

FOOT = '''  <footer class="foot">
    <a href="{home}">Home</a>
    <span class="sep" aria-hidden="true">·</span>
    <a href="{guides}">Guides</a>
    <span class="sep" aria-hidden="true">·</span>
    <a href="https://www.instagram.com/aineatelier_/" rel="noopener">Instagram</a>
    <span class="sep" aria-hidden="true">·</span>
    <span><span lang="ar" dir="rtl">عيوني</span> · my eyes</span>
    <span class="sep" aria-hidden="true">·</span>
    <span>© 2026 AÏNE</span>
  </footer>'''


def table(head, rows, caption=None, wide=False):
    th = ''.join(f'<th scope="col">{h}</th>' for h in head)
    body = ''.join('<tr><th scope="row">' + r[0] + '</th>' + ''.join(f'<td>{c}</td>' for c in r[1:]) + '</tr>' for r in rows)
    cap = f'<caption>{caption}</caption>' if caption else ''
    return f'<div class="table{" wide" if wide else ""}"><table>{cap}<thead><tr>{th}</tr></thead><tbody>{body}</tbody></table></div>'


GUIDES = [
    {
        'slug': 'lab-grown-vs-natural-diamonds',
        'h1': 'Laboratory-grown vs natural diamonds',
        'title': 'Laboratory-grown vs natural diamonds: what is different · AÏNE',
        'card': 'How each one forms, how to tell them apart, what each costs in Australia and whether either holds its value.',
        'description': 'How laboratory-grown and natural diamonds form, how to tell them apart, what each costs in Australia, and whether either holds its value.',
        'lede': 'A laboratory-grown diamond is pure carbon in the same crystal structure as a mined diamond, with the same hardness and the same way of handling light. The two differ in where they formed, how they are identified and what they cost. In Australia, laboratory-grown stones already make up an estimated 50 to 60 per cent of retail diamond sales.',
        'body': [
            ('How each one forms', [
                'Most natural diamonds crystallised 150 to 200 kilometres below the earth’s surface, and many are more than a billion years old. Volcanic eruptions carried them up, and they are mined from the rock those eruptions left behind.',
                'A laboratory-grown diamond starts as a thin plate of diamond called a seed and grows over days or weeks. There are two methods. HPHT recreates the heat and pressure deep in the earth. CVD builds the crystal up layer by layer from a carbon-rich gas in a vacuum chamber. Many CVD stones are then treated with heat and pressure to improve their colour, and a grading report should say so. Fine stones come from both methods, so judge the finished diamond by its grades.',
            ]),
            ('How to tell them apart', [
                'You cannot tell them apart by eye, or with a jeweller’s loupe. Confirming the origin takes laboratory instruments that read how the crystal grew. Every laboratory-grown diamond should come with its own grading report stating its origin. Most also carry a laser inscription on the edge of the stone, visible under magnification, that matches the report.',
            ]),
            ('What they cost in Australia', [
                'At 1 carat, a natural diamond costs about seven times as much as a laboratory-grown one of similar grade. At 2 carats the gap is about 26 times.',
                table(['Loose diamond, D to G colour, VVS1 to SI1 clarity', 'Natural', 'Laboratory-grown'], [
                    ['1 carat', 'A$5,958', 'A$798'],
                    ['1.5 carat', 'A$15,118', 'A$968'],
                    ['2 carat', 'A$35,058', 'A$1,328'],
                    ['3 carat', 'A$72,888', 'A$2,388'],
                ]),
                '<span class="note">These are median prices across thousands of loose diamonds listed by an Australian online retailer on 25 November 2026, including GST. The setting is extra.</span>',
            ]),
            ('Will it hold its value?', [
                'No. Laboratory-grown prices keep falling as production grows, so a laboratory-grown diamond resells for very little. One Sydney buyer paid $9,000 for a laboratory-grown engagement ring in 2021 and had it valued at $500 a few years later. Natural diamonds rarely resell near their retail price either. Buy either one to wear and keep.',
            ]),
            ('Which one to choose', [
                'Choose natural if rarity and an origin deep in the earth matter to you, or if the ring is meant to carry some value as an heirloom. Choose laboratory-grown if you would rather have a larger or finer stone for the same budget, and put the difference into the design.',
                'AÏNE makes every ring with a laboratory-grown diamond. Each stone is chosen for one ring and comes with its own independent grading report.',
            ]),
        ],
        'sources': [
            ('Price perception: a new diamond reality', 'Jeweller magazine', 'https://www.jewellermagazine.com/Article/15026/Price-Perception-A-New-Diamond-Reality'),
            ('Buying advice on laboratory-grown and natural diamonds', 'CHOICE', 'https://www.choice.com.au/shopping/shopping-for-special-occasions/christmas-birthdays-and-gifts/articles/synthetic-diamonds-vs-real-diamonds'),
        ],
    },
    {
        'slug': 'engagement-ring-cost-australia',
        'h1': 'What a bespoke engagement ring costs in Australia',
        'title': 'What a bespoke engagement ring costs in Australia · AÏNE',
        'card': 'Typical prices by carat, where the money goes, and what is not worth paying extra for.',
        'description': 'What bespoke engagement rings with laboratory-grown diamonds cost in Australia by carat, where the money goes and what to skip. In AUD with GST.',
        'lede': 'The average engagement ring in Australia cost $6,842 in 2026, according to Easy Weddings’ annual wedding industry report. A bespoke ring with a laboratory-grown diamond in 18ct gold or platinum typically starts at about $3,000 for 1 carat and $8,000 for 3 carats. The setting and the size of the stone decide most of where yours lands.',
        'body': [
            ('Typical starting prices for a finished ring', [
                table(['Centre stone, laboratory-grown', 'Finished ring, 18ct gold or platinum', 'The loose stone alone'], [
                    ['1 carat', 'from about A$3,000 to A$4,000', 'about A$800'],
                    ['1.5 carat', 'from about A$5,000', 'about A$970'],
                    ['2 carat', 'from about A$6,500', 'about A$1,330'],
                    ['3 carat', 'from about A$8,000', 'about A$2,390'],
                ]),
                '<span class="note">Ring prices are starting prices published by two Australian specialists in 2026 (one for the larger sizes), for a well-cut, near-colourless, eye-clean stone. Stone prices are Australian medians from November 2026. All figures are in AUD and include GST.</span>',
            ]),
            ('Where the money goes', [
                'With a laboratory-grown diamond, the centre stone is now a modest part of the price. A 1.5 carat stone costs under $1,000 loose. Most of what you pay goes into the gold or platinum, the making, the setting of every stone by hand, and the design work.',
                'That is why the setting moves the price more than anything else. A halo or a diamond band adds dozens of small diamonds, each set by hand. A plain solitaire uses less metal and less labour. Size still counts, but going from 1 carat to 3 carats adds about $1,600 to the stone.',
            ]),
            ('Where we would not spend your money', [
                'Most laboratory-grown diamonds on offer from Australian retailers are already D to F colour, the top of the scale. Paying extra for D over F, or for flawless over a stone that is clean to the eye, buys a difference nobody can see once it is set. Cut is where the money shows, because it decides how much the stone sparkles and how large it looks. After that, put the money into the setting.',
            ]),
            ('What the price includes at AÏNE', [
                '<ul><li>The stone, with its own independent grading report</li><li>The metal and the making</li><li>The render and every revision</li><li>A ring sizer, posted to you</li><li>Insured, tracked delivery</li><li>A lifetime warranty on anything that is our fault</li><li>One free resize in the first twelve months</li></ul>',
                'You pay nothing until you approve the render, and your exact price comes with it. Half is due on approval and the balance before the ring ships. Outside Australia, import duties are yours to pay, so check them before you commit.',
            ]),
        ],
        'sources': [
            ('How much does the average Australian wedding cost in 2026?', 'Forbes Australia, reporting the Easy Weddings 2026 Australian Wedding Industry Report', 'https://www.forbes.com.au/news/lifestyle/how-much-does-the-average-australian-wedding-cost-in-2026/'),
        ],
    },
    {
        'slug': 'how-a-bespoke-ring-is-made',
        'h1': 'How a bespoke engagement ring is made',
        'title': 'How a bespoke engagement ring is made · AÏNE',
        'card': 'The seven steps from a rough design to the ring in your hand, how long to allow, and finding their ring size.',
        'description': 'From a rough design to a render to the ring in your hand: the seven steps, how long to allow and what to do about ring size.',
        'lede': 'A bespoke ring at AÏNE takes four to six weeks to make once you approve the design. You see a full render of the exact ring before anything is made, and you pay nothing until you say yes.',
        'body': [
            ('The steps', [
                '<ol class="steps">'
                '<li><strong>You send a rough design.</strong> Pick a shape, setting, band and metal in the builder, then add a few lines about who it is for. “Not sure” is a fine answer to any of it.</li>'
                '<li><strong>We reply within 24 hours.</strong> A person reads what you sent and comes back with one recommendation and the reasons for it.</li>'
                '<li><strong>We post you a ring sizer.</strong> It is free and comes to your door. If the ring is a surprise, there are other ways to find the size.</li>'
                '<li><strong>You see the ring as a render.</strong> It usually arrives within 48 hours and shows the exact piece from every angle. Change anything you like, as many times as you like, at no cost.</li>'
                '<li><strong>You approve it.</strong> Half the price is due now, and the ring goes into production.</li>'
                '<li><strong>The ring is made.</strong> Your stone is chosen for this ring alone, and making takes four to six weeks. We send updates along the way.</li>'
                '<li><strong>It arrives.</strong> Delivery is insured, tracked and signed for, and the stone’s grading report comes with it. The balance is due before it ships.</li>'
                '</ol>',
            ]),
            ('How long to allow', [
                'If you have a date in mind, allow about six to eight weeks. Your first render usually comes within 48 hours, revisions take as long as you need, and making takes four to six weeks. Tell us the date when you first get in touch, and we will confirm whether we can meet it before you commit to anything.',
            ]),
            ('Finding their ring size', [
                'Australian ring sizes are letters, with half sizes in between. Most women’s sizes fall between I and U. To find theirs, borrow a ring they wear on that hand and have any jeweller measure it, or send us a photo of it against a ruler. A sibling or close friend often knows already. If you cannot find out, we make the ring slightly larger and resize it once, free, within the first twelve months.',
            ]),
            ('Changing the design', [
                'You can change anything before production starts, at no cost. Once the ring is being made, it depends on the change, and we will tell you plainly what is possible and what it costs.',
            ]),
        ],
        'sources': [],
    },
    {
        'slug': 'diamond-shapes',
        'h1': 'Choosing a diamond shape for an engagement ring',
        'title': 'Choosing a diamond shape for an engagement ring · AÏNE',
        'card': 'Round, oval, pear, emerald, cushion, radiant and marquise compared, with their size at 1 carat.',
        'description': 'Round, oval, pear, emerald, cushion, radiant and marquise compared: how each looks, its size at 1 carat and how to choose.',
        'lede': 'Round brilliant is still the most popular diamond shape in Australia, and oval has become the most requested fancy shape in many Australian studios. Round gives the most sparkle. An oval looks larger for its weight and lengthens the finger. The other shapes suit someone who wants a ring that looks less like everyone else’s.',
        'body': [
            ('How the shapes compare', [
                table(['Shape', 'What it looks like', '1 carat, roughly', 'Good to know'], [
                    ['Round', 'The classic, with the most sparkle', '6.4 to 6.5 mm across', 'Its faceting hides small inclusions and a little warmth well'],
                    ['Oval', 'Soft and long', 'about 8 × 5.5 mm', 'Looks larger than a round of the same weight'],
                    ['Pear', 'A teardrop, rounded at one end', 'about 8 × 5.5 mm', 'The point needs a claw to protect it'],
                    ['Emerald', 'A long rectangle with step-cut facets', 'about 7 × 5 mm', 'Its open facets show inclusions, so clarity matters more'],
                    ['Cushion', 'A square or rectangle with rounded corners', 'about 5.5 to 6.5 mm', 'Softer-looking than a princess cut'],
                    ['Radiant', 'A rectangle with cut corners', 'about 7 × 5 mm', 'The emerald’s outline with brilliant-style sparkle'],
                    ['Marquise', 'Long and narrow, pointed at both ends', 'about 10 × 5 mm', 'The longest outline for its weight'],
                ], wide=True),
                '<span class="note">Sizes are typical for a well-cut stone, measured from the top. Two stones of the same weight can differ by half a millimetre or more.</span>',
            ]),
            ('How to choose', [
                'Start with what they already wear. Someone drawn to simple, classic pieces will often love a round or an oval. Someone who wears vintage or unusual jewellery may prefer an emerald, a pear or a marquise.',
                'Think about the hand too. Long shapes such as oval, pear and marquise make fingers look longer and slimmer. A round or cushion sits more compactly, which suits a wide band or stacking rings.',
                'If size matters most, pick a shape that spreads its weight across the top. An oval or a marquise looks noticeably larger than a round of the same carat weight.',
            ]),
            ('An example', [
                '<figure class="photo"><picture>'
                '<source type="image/webp" srcset="../../img/slide-1-480.webp 480w, ../../img/slide-1-640.webp 640w, ../../img/slide-1-1080.webp 1080w" sizes="(min-width: 760px) 640px, 100vw">'
                '<img src="../../img/slide-1-1080.jpg" srcset="../../img/slide-1-480.jpg 480w, ../../img/slide-1-640.jpg 640w, ../../img/slide-1-1080.jpg 1080w" sizes="(min-width: 760px) 640px, 100vw" width="1080" height="1350" alt="Debel on the hand, seen from above: an oval laboratory-grown diamond on a fine yellow gold band set with small diamonds" loading="lazy" decoding="async">'
                '</picture><figcaption>Debel, from the AÏNE collection.</figcaption></figure>',
                'Debel has an oval laboratory-grown diamond measuring 11.77 × 8.09 mm over a hidden halo, in a cathedral setting on a yellow gold band. The hidden halo adds sparkle from the side without changing the clean outline of the oval, and the white gold setting keeps the stones looking bright against the yellow gold.',
            ]),
        ],
        'sources': [
            ('The best-selling engagement rings of 2026, according to local jewellers', 'Fashion Journal', 'https://fashionjournal.com.au/fashion/popular-engagement-rings/'),
            ('Diamond measurements', 'International Gem Society', 'https://www.gemsociety.org/article/diamond-measurements/'),
        ],
    },
    {
        'slug': '14k-vs-18k-gold',
        'published': '2026-12-24',
        'h1': '14K vs 18K gold for an engagement ring',
        'title': '14K vs 18K gold for an engagement ring · AÏNE',
        'card': 'What the numbers mean, how each looks and wears, white gold and allergies, and how to choose.',
        'description': 'What 14K and 18K mean, how each looks and wears day to day, what to know about white gold and allergies, and how to choose for an engagement ring.',
        'lede': 'The number tells you how much of the metal is pure gold. 18K is 75 per cent gold and 14K is about 58.5 per cent. 18K has the deeper colour and costs more because it holds more gold. 14K is a little harder, so it shows fewer marks from daily wear. Both are solid gold and both suit an engagement ring.',
        'body': [
            ('What the numbers mean', [
                'Pure gold is 24 karat, and it is too soft to hold a diamond safely. Jewellers mix it with other metals, such as silver, copper, zinc or palladium, to make it stronger and to set its colour. The karat counts the parts of gold out of 24, and the stamp inside the band shows the same thing in parts per thousand.',
                table(['Karat', 'Gold content', 'Stamp', 'Where you see it'], [
                    ['9K', '37.5 per cent', '375', 'Fashion pieces and some bands'],
                    ['14K', 'about 58.5 per cent', '585', 'Engagement rings and everyday pieces'],
                    ['18K', '75 per cent', '750', 'Engagement rings and fine jewellery'],
                    ['24K', 'about 99.9 per cent', '999', 'Bullion; too soft to wear as a ring'],
                ]),
            ]),
            ('How they look', [
                '<strong>Yellow.</strong> 18K yellow is warmer and richer, the colour most people picture when they think of gold. 14K yellow is paler and a little brighter.',
                '<strong>Rose.</strong> The pink comes from copper. 14K rose usually looks pinker than 18K rose, because there is more copper in the mix.',
                '<strong>White.</strong> White gold is gold mixed with white metals such as palladium, silver or nickel. It is never quite white on its own, so it is usually plated with rhodium for a bright white finish. The plating wears over time, and a jeweller can replate it.',
            ]),
            ('How they wear', [
                'More alloy makes a harder metal, so 14K takes knocks and scratches a little better than 18K. For someone who works with their hands, goes to the gym in their ring or simply never takes it off, that can matter. 18K is still strong enough for a ring worn every day, and it is what many fine jewellers use for the head that holds the stone.',
                'Either way, gold scratches and polishes back. A jeweller can refinish a band to look close to new.',
            ]),
            ('Allergies', [
                'Some white gold contains nickel, and nickel is a common cause of skin reactions. If they have reacted to earrings or a watch buckle before, tell your jeweller and ask what the white gold is made with. Yellow and rose gold, and platinum, are other good choices.',
            ]),
            ('How to choose', [
                'Start with the colour they already wear. If their everyday jewellery is warm yellow, 18K will sit beside it naturally. If they wear paler gold, 14K may match better.',
                'Then think about how hard the ring will work. A hands-on job or an active life points towards 14K. A ring they will take off for the gym and the garden can be 18K.',
                'You can also mix them. Debel has an 18K yellow gold band with an 18K white gold head, so the diamonds sit in white metal and look brighter against the yellow.',
            ]),
        ],
        'sources': [
            ('Gold jewellery: caratage and alloys', 'World Gold Council', 'https://www.gold.org/jewellery'),
            ('18 karat gold, with a carat and fineness table', 'BullionByPost', 'https://www.bullionbypost.co.uk/index/gold/18-karat-gold/'),
        ],
    },
    {
        'slug': 'bezel-vs-claw-settings',
        'published': '2026-12-24',
        'h1': 'Bezel vs claw settings',
        'title': 'Bezel vs claw settings for an engagement ring · AÏNE',
        'card': 'How each holds the stone, how much light gets in, what catches and what needs checking.',
        'description': 'Bezel and claw settings compared for an engagement ring: how each holds the stone, light and sparkle, snagging, upkeep and which shapes suit which.',
        'lede': 'Claws hold the diamond with small metal tips and leave most of it open to the light. A bezel wraps a thin rim of metal right around its edge. Claws give the most sparkle and the classic look. A bezel protects the stone best, sits smoother and catches on nothing.',
        'body': [
            ('How each one works', [
                '<strong>Claws</strong>, called prongs in the United States, are usually four or six small tips that grip the stone. Four claws show more of the diamond; six hold it more securely and make a round look rounder. Pointed shapes such as pear and marquise get a claw at each point to protect it.',
                '<strong>A bezel</strong> is a collar of metal around the whole edge of the stone. A half bezel covers two sides and leaves the others open, which lets in more light while still guarding the edges.',
            ]),
            ('Side by side', [
                table(['', 'Claws', 'Bezel'], [
                    ['Light and sparkle', 'The most: light enters from the sides as well as the top', 'A little less, as the rim covers the edge'],
                    ['Protection', 'Edges are open to knocks', 'Edges are covered, so chips are much less likely'],
                    ['Catching', 'Can catch on knitwear and hair', 'Smooth all round'],
                    ['Upkeep', 'Have the claws checked about once a year', 'Little; clean under the rim now and then'],
                    ['Look', 'Classic, the stone raised and on show', 'Clean and modern, or soft and vintage'],
                ]),
            ]),
            ('Which shapes suit which', [
                'Any shape can be set either way. A bezel is especially good for shapes with points or corners that can chip, such as pear, marquise and princess. An emerald cut or a radiant looks crisp and architectural in a bezel. A round brilliant gets the most from claws, because its facets are made to return light from every side.',
            ]),
            ('Who each one suits', [
                'Choose a bezel for someone who works with their hands, wears gloves, plays sport or simply does not want to think about their ring. Choose claws for someone who wants the stone to be the first thing anyone notices and does not mind a yearly check.',
            ]),
            ('An example', [
                '<figure class="photo"><picture>'
                '<source type="image/webp" srcset="../../img/rmeish-wrist-1-480.webp 480w, ../../img/rmeish-wrist-1-640.webp 640w, ../../img/rmeish-wrist-1-1080.webp 1080w" sizes="(min-width: 760px) 640px, 100vw">'
                '<img src="../../img/rmeish-wrist-1-1080.jpg" srcset="../../img/rmeish-wrist-1-480.jpg 480w, ../../img/rmeish-wrist-1-640.jpg 640w, ../../img/rmeish-wrist-1-1080.jpg 1080w" sizes="(min-width: 760px) 640px, 100vw" width="1080" height="1080" alt="Rmeish on the wrist: an emerald cut laboratory-grown diamond bezel set in yellow gold on a fine chain" loading="lazy" decoding="async">'
                '</picture><figcaption>Rmeish, from <a href="../../work/rmeish/">recent work</a>.</figcaption></figure>',
                'Rmeish sets a small emerald cut flat in a yellow gold bezel, so nothing catches and nothing needs minding. It is the same reasoning that makes a bezel a good engagement ring for an active life.',
            ]),
        ],
        'sources': [
            ('Prong setting', 'Gemological Institute of America, 4Cs', 'https://4cs.gia.edu/?p=39609'),
            ('Bezel setting engagement rings', 'With Clarity', 'https://www.withclarity.com/pages/bezel-setting-engagement-ring'),
        ],
    },
    {
        'slug': 'find-ring-size-secretly',
        'published': '2026-12-24',
        'h1': 'How to find their ring size without asking',
        'title': 'How to find their ring size without asking · AÏNE',
        'card': 'Australian ring sizes, five quiet ways to find theirs, and what to do if you cannot.',
        'description': 'Australian ring sizes explained, five quiet ways to find their size before a proposal, a size chart in millimetres, and what to do if you still cannot.',
        'lede': 'Australian ring sizes are letters, with half sizes in between. Most women wear between I and U, and L to M is about average. You can find theirs without giving the surprise away, and if you cannot, the ring can be resized after the proposal.',
        'body': [
            ('Five quiet ways to find it', [
                '<ol class="steps">'
                '<li><strong>Borrow a ring they already wear.</strong> Ideally one from the ring finger of the left hand. Any jeweller can size it in a minute, or you can measure it yourself (see below). Put it back before it is missed.</li>'
                '<li><strong>Measure it at home.</strong> Lay the ring on a ruler and measure the inside edge to inside edge, across the widest point, in millimetres. Check it against the chart below.</li>'
                '<li><strong>Trace it.</strong> If you cannot take the ring away, press it into a bar of soap or trace the inside circle on paper. Both give you the inside diameter.</li>'
                '<li><strong>Ask someone who knows.</strong> A sister, a close friend or a parent may already know, or can find out without raising suspicion.</li>'
                '<li><strong>Use a ring from another finger.</strong> A ring worn on the right hand or another finger tells you roughly where they sit. Fingers differ, so treat it as a guide, not the answer.</li>'
                '</ol>',
            ]),
            ('Australian sizes in millimetres', [
                table(['Size', 'Inside diameter'], [
                    ['H', 'about 14.9 mm'], ['I', 'about 15.3 mm'], ['J', 'about 15.5 mm'], ['K', 'about 15.9 mm'],
                    ['L', 'about 16.3 mm'], ['M', 'about 16.7 mm'], ['N', 'about 17.1 mm'], ['O', 'about 17.5 mm'],
                    ['P', 'about 17.9 mm'], ['Q', 'about 18.3 mm'], ['R', 'about 18.7 mm'], ['S', 'about 19.2 mm'], ['T', 'about 19.6 mm'],
                ]),
                '<span class="note">Charts differ by a few tenths of a millimetre between jewellers. If a measurement falls between two sizes, choose the larger.</span>',
            ]),
            ('Things that change the size', [
                'Fingers swell in heat and shrink in the cold, so a ring that fits in winter can feel snug in summer. A wide band fits more tightly than a fine one in the same size, so allow a little more room for a band wider than about 4 mm. Knuckles matter too: the ring has to pass over the knuckle and still sit comfortably below it.',
            ]),
            ('If you cannot find out', [
                'Guess on the larger side. A ring that is a little big can be worn safely until it is resized, while one that is too small cannot be worn at all. At AÏNE we make it slightly larger if you are unsure and resize it once, free, within the first twelve months.',
            ]),
        ],
        'sources': [
            ('Ring size guide', 'Larsen Jewellery', 'https://www.larsenjewellery.com.au/learn-about/ring-size'),
            ('Ring size chart, Australian letters', 'Shiels', 'https://shiels.com.au/ring-sizes/chart'),
            ('Printable Australian ring sizing chart', 'York Jewellers', 'https://cdn.shopify.com/s/files/1/0069/2276/4406/files/York_Jewellers_Ring_Sizing_Chart_2021_1.pdf'),
        ],
    },
    {
        'slug': 'diamond-grading-report',
        'published': '2026-12-24',
        'h1': 'How to read a diamond grading report',
        'title': 'How to read a laboratory-grown diamond grading report · AÏNE',
        'card': 'What each line on the report means, the two new quality terms, and how to check a report is real.',
        'description': 'What each line on a laboratory-grown diamond grading report means, the newer Premium and Standard terms, and how to check the report matches your stone.',
        'lede': 'A grading report is an independent laboratory’s description of one diamond. It confirms the stone is laboratory-grown, records its size and quality, and gives it a number that is usually laser-inscribed on the stone itself. Every AÏNE stone comes with its own.',
        'body': [
            ('The lines that matter', [
                table(['On the report', 'What it tells you'], [
                    ['Description', 'That the stone is a laboratory-grown diamond. This should always be stated plainly.'],
                    ['Shape and cutting style', 'Oval brilliant, emerald cut and so on.'],
                    ['Measurements', 'Length, width and depth in millimetres. Two stones of the same weight can look quite different in size.'],
                    ['Carat weight', 'The weight, to two decimal places. One carat is a fifth of a gram.'],
                    ['Colour', 'On a scale from D, completely colourless, down through E, F, G and beyond, which show a little warmth.'],
                    ['Clarity', 'How free the stone is of tiny inclusions, from FL and IF through VVS, VS and SI.'],
                    ['Cut, polish and symmetry', 'How well the stone was cut and finished. Cut matters most for sparkle.'],
                    ['Fluorescence', 'Whether it glows under ultraviolet light. None or faint is usual.'],
                    ['Inscription', 'The number laser-inscribed on the edge of the stone, often starting with LG.'],
                    ['Comments', 'How the stone was grown (CVD or HPHT) and whether it shows any sign of treatment after growth.'],
                ], wide=True),
            ]),
            ('Growth method and treatment', [
                'Laboratory-grown diamonds are made one of two ways. CVD builds the crystal from carbon-rich gas, layer by layer. HPHT recreates the heat and pressure deep in the earth. Both produce the same diamond crystal, and neither is better in itself.',
                'Some stones are treated after growing to improve their colour. A report may say the stone is “as grown” with no sign of treatment after growth. That is a good line to look for, and it is worth asking about if it is missing.',
            ]),
            ('Premium and Standard', [
                'Since October 2025, one of the largest grading laboratories no longer gives laboratory-grown diamonds separate colour and clarity grades. It describes each stone as Premium or Standard instead. Premium needs D colour, VVS clarity or better and excellent polish and symmetry, plus an excellent cut grade for a round. Standard covers E to J colour and VS clarity or better. Other laboratories still give full grades, so you may see either style.',
            ]),
            ('Checking a report is real', [
                'Every major laboratory lets you look up a report online by its number. Check that the shape, measurements and weight match what you were told. Then ask to see the inscription under a loupe or a microscope, and confirm the number matches the report. If a seller cannot show you both, ask why.',
            ]),
        ],
        'sources': [
            ('New descriptive terminology for laboratory-grown diamonds', 'Gemological Institute of America', 'https://www.gia.edu/articles/new-descriptive-terminology-for-laboratory-grown-diamonds'),
            ('Updated laboratory-grown diamond services, from 1 October 2025', 'Gemological Institute of America', 'https://www.gia.edu/articles/updated-laboratory-grown-diamond-services-to-launch-october-1'),
            ('Reports to indicate post-growth treatments', 'Rapaport', 'https://rapaport.com/news/igi-lab-grown-reports-to-indicate-treatments/'),
        ],
    },
    {
        'slug': 'platinum-vs-white-gold',
        'published': '2026-12-28',
        'h1': 'Platinum vs white gold',
        'title': 'Platinum vs white gold for an engagement ring · AÏNE',
        'card': 'How each looks, how each wears, the weight, the upkeep, sensitive skin and how to choose.',
        'description': 'Platinum and white gold compared for an engagement ring: colour, weight, how each wears over the years, upkeep, sensitive skin and how to choose.',
        'lede': 'Both are white metals and both make a beautiful engagement ring. Platinum is white all the way through, heavier on the hand and needs no plating. White gold is gold mixed with white metals and finished with a bright plating that is renewed every few years. The difference is in how each one wears over time.',
        'body': [
            ('What each one is', [
                '<strong>Platinum</strong> used in jewellery is mostly pure. A ring stamped 950 is 95 per cent platinum, with a small amount of another metal to work it.',
                '<strong>White gold</strong> is yellow gold mixed with white metals such as palladium, silver or nickel. On its own it is a soft, warm grey, so it is plated with rhodium, a bright white metal from the platinum family, to give it the crisp white finish you see in a jeweller’s case.',
            ]),
            ('Side by side', [
                table(['', 'Platinum', 'White gold'], [
                    ['Colour', 'Naturally bright white, and stays that way', 'Warm grey underneath, bright white while the plating is fresh'],
                    ['Weight', 'Noticeably heavier', 'Lighter'],
                    ['Fresh scratches', 'Shows small marks sooner and softens to a satin look', 'Stays polished a little longer'],
                    ['Over many years', 'Very little metal is lost', 'Slowly wears thinner'],
                    ['Upkeep', 'An occasional polish, if you want the shine back', 'New rhodium plating every few years'],
                    ['Fine detail', 'Softer edges over time', 'Holds engraving, milgrain and crisp edges well'],
                ], wide=True),
            ]),
            ('How each one wears', [
                'This is the part most people do not expect. When platinum is knocked or scratched, the metal is pushed aside rather than worn away. Over months the surface builds up a soft, satin finish that jewellers call a patina. Some people love it. If you prefer the mirror shine, a jeweller can polish it back.',
                'White gold resists small surface scratches a little better at first, so it keeps its shine longer between visits. But each scratch and each polish removes a tiny amount of metal, so over many years a white gold band and its claws slowly get thinner. Having the claws checked about once a year is good practice with either metal.',
            ]),
            ('Weight on the hand', [
                'Platinum is one of the densest metals used in jewellery. A ring in 90 per cent platinum weighs about 60 per cent more than the same ring in 14K gold. Some people like the solid feel of that. Others prefer a ring they can forget they are wearing.',
            ]),
            ('Keeping it white', [
                'Rhodium plating on white gold usually lasts around three years with good care, sooner on a ring worn every day and never taken off. As it wears, the warmer colour of the gold shows through, first on the underside of the band where it rubs. A jeweller can clean, polish and replate it, and it comes back looking new.',
                'Platinum never needs plating. Its colour is the metal itself, so it looks the same in twenty years as it does on the day you give it.',
            ]),
            ('Sensitive skin', [
                'Nickel is the most common cause of allergic contact dermatitis, and about 8 per cent of people are allergic to it, according to the Australasian Society of Clinical Immunology and Allergy. A reaction usually shows a few days after contact as an itchy rash. Some white gold contains nickel, while platinum is mostly pure and is considered hypoallergenic. If they have reacted to costume jewellery or a watch strap before, platinum is the safer choice, or ask for white gold made without nickel.',
            ]),
            ('How to choose', [
                'Choose platinum if they want a ring that stays white without upkeep, have sensitive skin, or like the feel of something weighty. It suits a ring that will be worn every day for decades.',
                'Choose white gold if they prefer a lighter ring, want sharp edges or fine engraving to stay crisp, or would rather keep a high shine with a replating every few years. It also pairs easily with yellow or rose gold in the same design.',
                'Whichever you choose, you will see the design in a CAD render and approve it before anything is made.',
            ]),
        ],
        'sources': [
            ('White gold vs platinum: what is the difference?', 'Larsen Jewellery', 'https://www.larsenjewellery.com.au/engagement-rings/guide/platinum-vs-white-gold'),
            ('Platinum, from the metals buying guide', 'Jewelers of America', 'https://jewelers.org/buying-jewelry/jewelry-buying-guides/jewelry-metals-buying-guide/platinum-jewelry'),
            ('Allergic contact dermatitis: frequently asked questions (2024)', 'Australasian Society of Clinical Immunology and Allergy', 'https://allergy.org.au/images/pc/ASCIA_PC_Allergic_contact_dermatitis_FAQ_2024.pdf'),
            ('Pros and cons of choosing a platinum ring vs white gold', 'Shiels Jewellers', 'https://www.shiels.com.au/blog/platinum-vs-white-gold-rings/'),
        ],
    },
]


def head(title, description, url, extra_ld, depth):
    up = '../' * depth
    blocks = ''.join(f'<script type="application/ld+json">\n{json.dumps(d, ensure_ascii=False, indent=2)}\n</script>\n' for d in extra_ld)
    return f'''<!doctype html>
<html lang="en-AU">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{title}</title>
<meta name="description" content="{html.escape(description)}">
<meta name="theme-color" content="#2A1D16">
<link rel="canonical" href="{url}">
<meta property="og:type" content="article">
<meta property="og:site_name" content="AÏNE">
<meta property="og:locale" content="en_AU">
<meta property="og:title" content="{title}">
<meta property="og:description" content="{html.escape(description)}">
<meta property="og:image" content="{SITE}/img/share.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:url" content="{url}">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="{up}favicon.png">
<link rel="apple-touch-icon" href="{up}favicon.png">
<link rel="stylesheet" href="{up}css/site.css">
{blocks}</head>
'''


def para(block):
    raw = block.startswith(('<ol', '<ul', '<div', '<figure', '<table', '<p', '<section'))
    return block if raw else f'<p>{block}</p>'


def guide_page(g):
    url = f'{SITE}/guides/{g["slug"]}/'
    article = {
        '@context': 'https://schema.org', '@type': 'Article', 'headline': g['h1'], 'description': g['description'],
        'inLanguage': 'en-AU', 'datePublished': g.get('published', PUBLISHED), 'dateModified': g.get('published', PUBLISHED),
        'author': {'@type': 'Organization', 'name': 'AÏNE', 'url': f'{SITE}/'},
        'publisher': {'@type': 'Organization', 'name': 'AÏNE', 'url': f'{SITE}/', 'logo': {'@type': 'ImageObject', 'url': f'{SITE}/favicon.png'}},
        'image': f'{SITE}/img/share.jpg', 'mainEntityOfPage': url,
    }
    crumbs = {'@context': 'https://schema.org', '@type': 'BreadcrumbList', 'itemListElement': [
        {'@type': 'ListItem', 'position': 1, 'name': 'AÏNE', 'item': f'{SITE}/'},
        {'@type': 'ListItem', 'position': 2, 'name': 'Guides', 'item': f'{SITE}/guides/'},
        {'@type': 'ListItem', 'position': 3, 'name': g['h1'], 'item': url},
    ]}
    sections = ''
    for heading, blocks in g['body']:
        sections += f'    <h2>{heading}</h2>\n' + ''.join(f'    {para(b)}\n' for b in blocks)
    sources = ''
    if g['sources']:
        items = ''.join(f'<li><a href="{u}" rel="noopener">{t}</a>, {s}</li>' for t, s, u in g['sources'])
        sources = f'    <section class="sources"><h2>Sources</h2><ul>{items}</ul></section>\n'
    others = ''.join(f'<li><a href="../{o["slug"]}/">{o["h1"]}</a></li>' for o in GUIDES if o is not g)
    return head(g['title'], g['description'], url, [article, crumbs], 2) + f'''<body class="guide">
<main class="page page-article">
  <a class="wordmark small" href="../../" aria-label="AÏNE, home">AÏNE</a>
  <nav class="crumbs" aria-label="Breadcrumb"><a href="../">Guides</a></nav>
  <article class="article">
    <h1>{g['h1']}</h1>
    <p class="lede">{g['lede']}</p>
{sections}{sources}  </article>
{SIGNUP.format(home='../../')}
  <nav class="more" aria-label="More guides"><h2>More guides</h2><ul>{others}</ul></nav>
{FOOT.format(home='../../', guides='../')}
</main>
<script type="module" src="../../js/guide.js"></script>
</body>
</html>
'''


def index_page():
    url = f'{SITE}/guides/'
    description = 'Plain answers on laboratory-grown diamonds, ring prices in Australia, diamond shapes, gold, settings, ring sizes and grading reports.'
    listing = {'@context': 'https://schema.org', '@type': 'CollectionPage', 'name': 'Guides', 'description': description, 'url': url, 'inLanguage': 'en-AU',
               'hasPart': [{'@type': 'Article', 'headline': g['h1'], 'url': f'{SITE}/guides/{g["slug"]}/'} for g in GUIDES]}
    cards = ''.join(f'<li><a href="{g["slug"]}/"><span class="card-title">{g["h1"]}</span><span class="card-text">{g["card"]}</span></a></li>' for g in GUIDES)
    return head('Guides to engagement rings and diamonds · AÏNE', description, url, [listing], 1) + f'''<body class="guide">
<main class="page page-article">
  <a class="wordmark small" href="../" aria-label="AÏNE, home">AÏNE</a>
  <article class="article">
    <h1>Guides</h1>
    <p class="lede">Plain answers to the questions people ask before commissioning an engagement ring. Prices are in Australian dollars and include GST.</p>
    <ul class="cards">{cards}</ul>
  </article>
{SIGNUP.format(home='../')}
{FOOT.format(home='../', guides='./')}
</main>
<script type="module" src="../js/guide.js"></script>
</body>
</html>
'''


RECORD = Path('tools/lastmod.json')


def page_files():
    """Every public page, as (url, file), home first."""
    files = sorted(Path('site').rglob('index.html'), key=lambda f: (len(f.parts), str(f)))
    return [(f'{SITE}/' + '/'.join(f.parts[1:-1]) + ('/' if len(f.parts) > 2 else ''), f) for f in files]


def page_images(f):
    """Full-size JPEG of every photo on a page, as absolute addresses, in page order."""
    out = []
    for tag in re.findall(r'<img [^>]*>', f.read_text(encoding='utf-8')):
        srcset = re.search(r'srcset="([^"]+)"', tag)
        if srcset:
            cands = [c.strip().split(' ') for c in srcset.group(1).split(',')]
            src = max(cands, key=lambda c: int(c[1].rstrip('w')) if len(c) > 1 else 0)[0]
        else:
            src = re.search(r'src="([^"]+)"', tag).group(1)
        path = posixpath.normpath(posixpath.join(posixpath.dirname(f.as_posix()), src))
        url = f'{SITE}/' + path.split('site/', 1)[1]
        if url not in out:
            out.append(url)
    return out


def write_sitemap():
    """A page's date changes only when its content does, so search engines see real updates."""
    today = datetime.now(ZoneInfo('Australia/Sydney')).date().isoformat()
    record = json.loads(RECORD.read_text()) if RECORD.exists() else {}
    entries = ''
    fresh = {}
    for url, f in page_files():
        sha = hashlib.sha256(f.read_bytes()).hexdigest()
        old = record.get(url, {})
        fresh[url] = {'sha256': sha, 'lastmod': old['lastmod'] if old.get('sha256') == sha else today}
        imgs = ''.join(f'\n    <image:image>\n      <image:loc>{u}</image:loc>\n    </image:image>' for u in page_images(f))
        entries += f'  <url>\n    <loc>{url}</loc>\n    <lastmod>{fresh[url]["lastmod"]}</lastmod>{imgs}\n  </url>\n'
    RECORD.write_text(json.dumps(fresh, indent=2) + '\n')
    Path('site/sitemap.xml').write_text(
        '<?xml version="1.0" encoding="UTF-8"?>\n'
        '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n'
        f'{entries}</urlset>\n', encoding='utf-8')


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    (OUT / 'index.html').write_text(index_page(), encoding='utf-8')
    for g in GUIDES:
        d = OUT / g['slug']
        d.mkdir(exist_ok=True)
        (d / 'index.html').write_text(guide_page(g), encoding='utf-8')
    work.build(head, FOOT, SITE)
    write_sitemap()
    print('wrote', len(GUIDES) + 1, 'guide pages,', len(work.PIECES) + 1, 'work pages and the sitemap')


if __name__ == '__main__':
    main()
