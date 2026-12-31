import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const html = await readFile('site/index.html', 'utf8');
const LINE = 'Bespoke engagement rings with laboratory-grown diamonds, designed in Australia.';

test('the new line is on the page, between the tagline and the opening date', () => {
  const line = html.indexOf('<p class="about rise">');
  const text = html.slice(line).match(/^<p[^>]*>([\s\S]*?)<\/p>/)[1].replace(/<[^>]+>/g, '');
  assert.equal(text, LINE);
  assert.match(html, /<span class="nowrap">laboratory-grown<\/span>/);
  assert.ok(line > html.indexOf('Made once. Meant entirely.</p>'), 'after the tagline');
  assert.ok(line < html.indexOf('<p class="when rise">Commissions are now open'), 'before the date');
});

test('the business details in code match the page', () => {
  const m = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
  assert.ok(m, 'structured data present');
  const d = JSON.parse(m[1]);
  assert.equal(d['@context'], 'https://schema.org');
  assert.equal(d['@type'], 'Organization');
  assert.equal(d.name, 'AÏNE');
  assert.deepEqual(d.alternateName, ['AINE', 'AINE and Co']);
  assert.equal(d.url, 'https://aineandco.com/');
  assert.equal(d.logo, 'https://aineandco.com/favicon.png');
  assert.deepEqual(d.sameAs, ['https://www.instagram.com/aineatelier_/']);
  assert.equal(d.description, LINE);
  assert.equal(d.areaServed, 'AU');
  assert.ok(html.includes('https://www.instagram.com/aineatelier_/" '), 'Instagram link visible');
});

test('the description names the plain spelling and laboratory-grown diamonds', () => {
  const desc = html.match(/<meta name="description" content="([^"]+)">/)[1];
  assert.match(desc, /AINE/);
  assert.match(desc, /laboratory-grown/);
  assert.doesNotMatch(html, /\blab-grown/);
  assert.ok(desc.length <= 160, `${desc.length} characters`);
  assert.match(html, /<meta property="og:site_name" content="AÏNE">/);
  assert.match(html, /<meta property="og:locale" content="en_AU">/);
});

test('robots.txt lets every crawler in and points to the sitemap', async () => {
  const robots = await readFile('site/robots.txt', 'utf8');
  assert.match(robots, /^User-agent: \*$/m);
  assert.match(robots, /^Allow: \/$/m);
  assert.doesNotMatch(robots, /Disallow: \/\s*$/m);
  assert.match(robots, /^Sitemap: https:\/\/aineandco\.com\/sitemap\.xml$/m);
});

test('the sitemap lists the home page first', async () => {
  const xml = await readFile('site/sitemap.xml', 'utf8');
  assert.match(xml, /^<\?xml version="1\.0" encoding="UTF-8"\?>/);
  assert.match(xml, /xmlns="http:\/\/www\.sitemaps\.org\/schemas\/sitemap\/0\.9"/);
  assert.ok((xml.match(/<loc>/g) || []).length >= 1);
  assert.equal(xml.match(/<loc>([^<]+)<\/loc>/)[1], 'https://aineandco.com/');
  assert.match(xml, /<lastmod>\d{4}-\d{2}-\d{2}<\/lastmod>/);
});

test('the new copy keeps the house rules', async () => {
  const css = await readFile('site/css/site.css', 'utf8');
  assert.match(css, /\.about \{/);
  assert.match(css, /\.about\.rise \{ animation-delay/);
  for (const f of [html, await readFile('site/robots.txt', 'utf8')]) {
    assert.doesNotMatch(f, /—|AÏNÉ|GIA|IGI/);
  }
});
