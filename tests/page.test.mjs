import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';

const html = await readFile('site/index.html', 'utf8');

test('language, title and a single heading', () => {
  assert.match(html, /<html lang="en-AU">/);
  assert.match(html, /<title>AÏNE · Made once\. Meant entirely\.<\/title>/);
  assert.equal((html.match(/<h1[\s>]/g) || []).length, 1);
  assert.match(html, /<meta name="viewport" content="width=device-width, initial-scale=1">/);
});

test('the agreed words, exactly', () => {
  for (const s of ['Made once. Meant entirely.', 'Commissions open in early 2027.', 'Be the first to know', 'We will email you once, when commissions open. Unsubscribe any time.', '© 2026 AÏNE', 'https://www.instagram.com/aineatelier_/']) {
    assert.ok(html.includes(s), s);
  }
  assert.match(html, /<span lang="ar" dir="rtl">عيوني<\/span> · my eyes/);
});

test('five photos, described, the first loading first', () => {
  const imgs = html.match(/<img [^>]*>/g) || [];
  const slides = imgs.filter((i) => i.includes('img/slide-'));
  assert.equal(slides.length, 5);
  for (const i of slides) assert.match(i, /alt="[^"]{12,}"/);
  assert.match(slides[0], /loading="eager"/);
  assert.match(slides[0], /fetchpriority="high"/);
  for (const i of slides.slice(1)) assert.match(i, /loading="lazy"/);
  const sources = html.match(/<source [^>]*>/g) || [];
  assert.equal(sources.length, 5);
  for (const s of sources) {
    assert.match(s, /type="image\/webp"/);
    assert.match(s, /640w/);
    assert.match(s, /1080w/);
  }
});

test('controls people can use', () => {
  assert.equal((html.match(/<button[^>]*class="dot"/g) || []).length, 5);
  assert.match(html, /<button[^>]*class="pause"[^>]*aria-pressed="false"/);
  assert.match(html, /<label for="email">Your email<\/label>/);
  assert.match(html, /<input id="email" name="email" type="email" autocomplete="email" required>/);
  assert.match(html, /name="website"[^>]*tabindex="-1"/);
  assert.match(html, /aria-hidden="true"[^>]*class="trap"|class="trap"[^>]*aria-hidden="true"/);
  assert.match(html, /role="status"/);
  assert.match(html, /<noscript>/);
});

test('sharing and search', () => {
  assert.match(html, /<meta name="description" content="[^"]{40,}">/);
  for (const p of ['og:title', 'og:description', 'og:image', 'og:url']) assert.match(html, new RegExp(`property="${p}"`));
  assert.match(html, /property="og:image" content="https:\/\/aineandco\.com\/img\/share\.jpg"/);
  assert.match(html, /<link rel="canonical" href="https:\/\/aineandco\.com\/">/);
});

test('every local file exists, nothing loads from elsewhere', () => {
  for (const [, url] of html.matchAll(/(?:href|src|srcset)="([^"]+)"/g)) {
    for (const part of url.split(',').map((x) => x.trim().split(' ')[0])) {
      if (/^https:\/\/(www\.instagram\.com|aineandco\.com)\//.test(part)) continue;
      assert.ok(!/^(https?:)?\/\//.test(part), `${part} loads from elsewhere`);
      assert.ok(!part.startsWith('/'), `${part} must be relative`);
      assert.ok(existsSync(`site/${part}`), `${part} missing`);
    }
  }
  assert.doesNotMatch(html, /googletagmanager|google-analytics|facebook\.net|<iframe/);
});

test('without JavaScript the form is hidden, so an email can never land in the address bar', async () => {
  const css = await readFile('site/css/site.css', 'utf8');
  assert.match(css, /html:not\(\.js\) \.signup \.field[^{]*\{[^}]*display:\s*none/);
  assert.match(html, /<form class="signup[^"]*"[^>]*method="post"/);
});
