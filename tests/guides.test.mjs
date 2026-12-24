import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { dirname, join, normalize } from 'node:path';

const GUIDES = [
  { slug: 'lab-grown-vs-natural-diamonds', h1: 'Laboratory-grown vs natural diamonds', title: 'Laboratory-grown vs natural diamonds: what is different · AÏNE' },
  { slug: 'engagement-ring-cost-australia', h1: 'What a bespoke engagement ring costs in Australia', title: 'What a bespoke engagement ring costs in Australia · AÏNE' },
  { slug: 'how-a-bespoke-ring-is-made', h1: 'How a bespoke engagement ring is made', title: 'How a bespoke engagement ring is made · AÏNE' },
  { slug: 'diamond-shapes', h1: 'Choosing a diamond shape for an engagement ring', title: 'Choosing a diamond shape for an engagement ring · AÏNE' },
  { slug: '14k-vs-18k-gold', h1: '14K vs 18K gold for an engagement ring', title: '14K vs 18K gold for an engagement ring · AÏNE', date: '2026-12-24' },
  { slug: 'bezel-vs-claw-settings', h1: 'Bezel vs claw settings', title: 'Bezel vs claw settings for an engagement ring · AÏNE', date: '2026-12-24' },
  { slug: 'find-ring-size-secretly', h1: 'How to find their ring size without asking', title: 'How to find their ring size without asking · AÏNE', date: '2026-12-24' },
  { slug: 'diamond-grading-report', h1: 'How to read a diamond grading report', title: 'How to read a laboratory-grown diamond grading report · AÏNE', date: '2026-12-24' },
];
const PAGES = [{ slug: '', file: 'site/guides/index.html', url: 'https://aineandco.com/guides/' },
  ...GUIDES.map((g) => ({ ...g, file: `site/guides/${g.slug}/index.html`, url: `https://aineandco.com/guides/${g.slug}/` }))];

const read = (f) => readFile(f, 'utf8');
const ld = (html) => [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => JSON.parse(m[1]));
const text = (html) => html.replace(/<script[\s\S]*?<\/script>/g, '').replace(/<[^>]+>/g, ' ');

test('every guide page exists with its title, one heading and a canonical address', async () => {
  for (const p of PAGES) {
    assert.ok(existsSync(p.file), p.file);
    const html = await read(p.file);
    assert.match(html, /<html lang="en-AU">/);
    assert.equal((html.match(/<h1[\s>]/g) || []).length, 1, p.file);
    assert.ok(html.includes(`<link rel="canonical" href="${p.url}">`), p.file);
    assert.ok(html.includes(`<meta property="og:url" content="${p.url}">`), p.file);
    const desc = html.match(/<meta name="description" content="([^"]+)">/)[1];
    assert.ok(desc.length >= 70 && desc.length <= 160, `${p.file}: description ${desc.length}`);
    if (p.h1) {
      assert.ok(html.includes(`<title>${p.title}</title>`), p.file);
      assert.ok(html.includes(`<h1>${p.h1}</h1>`), p.file);
    }
  }
});

test('article details in the code match the page', async () => {
  for (const g of PAGES.filter((p) => p.h1)) {
    const html = await read(g.file);
    const [article, crumbs] = ld(html);
    assert.equal(article['@type'], 'Article');
    assert.equal(article.headline, g.h1);
    assert.equal(article.inLanguage, 'en-AU');
    assert.equal(article.author.name, 'AÏNE');
    assert.equal(article.publisher.name, 'AÏNE');
    assert.equal(article.mainEntityOfPage, g.url);
    assert.equal(article.datePublished, g.date ?? '2026-12-23');
    assert.ok(html.includes(article.description.slice(0, 40)) || html.includes(`content="${article.description}"`), g.file);
    assert.equal(crumbs['@type'], 'BreadcrumbList');
    assert.deepEqual(crumbs.itemListElement.map((i) => i.name), ['AÏNE', 'Guides', g.h1]);
  }
});

test('each guide ends with the waiting list sign-up', async () => {
  for (const p of PAGES) {
    const html = await read(p.file);
    assert.match(html, /<form class="signup[^"]*" method="post" action="#" novalidate>/);
    assert.match(html, /<input id="email" name="email" type="email" autocomplete="email" required>/);
    assert.match(html, /name="website"[^>]*tabindex="-1"/);
    assert.ok(html.includes('Commissions open in early 2027.'));
    assert.ok(html.includes('We will email you once, when commissions open. Unsubscribe any time.'));
    assert.match(html, /<script type="module" src="\.\.\/(\.\.\/)?js\/guide\.js"><\/script>/);
  }
});

test('house rules and the trade wording', async () => {
  for (const p of PAGES) {
    const html = await read(p.file);
    const t = text(html);
    assert.doesNotMatch(html, /[—–]/, `${p.file}: dash`);
    assert.doesNotMatch(html, /AÏNÉ|Passenger Club|\bGIA\b|\bIGI\b/, p.file);
    assert.doesNotMatch(t, /\blab-grown\b|\blab grown\b|laboratory grown/i, `${p.file}: spell out laboratory-grown`);
    assert.doesNotMatch(t, /real diamond|genuine diamond|eco-friendly|sustainable|ethical/i, p.file);
    assert.doesNotMatch(t, /commissions sit between/i, p.file);
    assert.doesNotMatch(t, /\b(color|jewelry|center|favorite)\b/i, `${p.file}: Australian spelling`);
    assert.match(html, /<span lang="ar" dir="rtl">عيوني<\/span> · my eyes/, p.file);
  }
});

test('the figures are the checked Australian ones', async () => {
  const g1 = await read('site/guides/lab-grown-vs-natural-diamonds/index.html');
  for (const s of ['A$5,958', 'A$798', 'A$15,118', 'A$968', 'A$35,058', 'A$1,328', 'A$72,888', 'A$2,388', '50 to 60 per cent', '25 November 2026']) assert.ok(g1.includes(s), s);
  const g2 = await read('site/guides/engagement-ring-cost-australia/index.html');
  for (const s of ['$6,842', 'from about A$3,000 to A$4,000', 'from about A$5,000', 'from about A$6,500', 'from about A$8,000']) assert.ok(g2.includes(s), s);
  const g3 = await read('site/guides/how-a-bespoke-ring-is-made/index.html');
  for (const s of ['within 48 hours', 'six to eight weeks', 'four to six weeks', 'between I and U']) assert.ok(g3.includes(s), s);
  const g4 = await read('site/guides/diamond-shapes/index.html');
  for (const s of ['Round', 'Oval', 'Pear', 'Emerald', 'Cushion', 'Radiant', 'Marquise', '11.77 × 8.09 mm']) assert.ok(g4.includes(s), s);
  assert.match(g4, /<img [^>]*alt="Debel[^"]{10,}"/);
});

test('every local file a guide uses exists, nothing loads from elsewhere', async () => {
  for (const p of PAGES) {
    const html = await read(p.file);
    for (const [, url] of html.matchAll(/(?:href|src|srcset)="([^"]+)"/g)) {
      for (const part of url.split(',').map((x) => x.trim().split(' ')[0])) {
        if (/^https:\/\//.test(part)) continue;
        assert.ok(!part.startsWith('/') && !part.startsWith('//'), `${p.file}: ${part} must be relative`);
        const target = normalize(join(dirname(p.file), part.split('#')[0]));
        assert.ok(existsSync(target), `${p.file}: ${part} missing`);
      }
    }
    assert.doesNotMatch(html, /<script[^>]+src="https?:|<iframe|googletagmanager/);
  }
});

test('the guides link to each other, from the home page and in the sitemap', async () => {
  const index = await read('site/guides/index.html');
  for (const g of GUIDES) assert.ok(index.includes(`href="${g.slug}/"`), g.slug);
  const home = await read('site/index.html');
  assert.match(home, /<a href="guides\/">Guides<\/a>/);
  const xml = await read('site/sitemap.xml');
  for (const p of PAGES) assert.ok(xml.includes(`<loc>${p.url}</loc>`), p.url);
  for (const g of GUIDES) {
    const html = await read(`site/guides/${g.slug}/index.html`);
    const others = GUIDES.filter((o) => o.slug !== g.slug);
    for (const o of others) assert.ok(html.includes(`href="../${o.slug}/"`), `${g.slug} → ${o.slug}`);
  }
});

test('every guide points to the enquiry form on the home page', async () => {
  for (const p of PAGES) {
    const html = await read(p.file);
    const home = p.slug ? '../../' : '../';
    assert.ok(html.includes(`<a href="${home}#start">Or start your commission now</a>`), p.file);
  }
});
