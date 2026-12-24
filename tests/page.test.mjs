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

const gallery = html.slice(html.indexOf('<section class="gallery'), html.indexOf('</section>'));

test('five photos, described, the first loading first', () => {
  const imgs = gallery.match(/<img [^>]*>/g) || [];
  const slides = imgs.filter((i) => i.includes('img/slide-'));
  assert.equal(slides.length, 5);
  for (const i of slides) assert.match(i, /alt="[^"]{12,}"/);
  assert.match(slides[0], /loading="eager"/);
  assert.match(slides[0], /fetchpriority="high"/);
  for (const i of slides.slice(1)) assert.match(i, /loading="lazy"/);
  const sources = gallery.match(/<source [^>]*>/g) || [];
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
      if (part.startsWith('#')) { assert.ok(html.includes(`id="${part.slice(1)}"`), `${part} has no target`); continue; }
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
  assert.match(css, /html:not\(\.js\)[^{]*\.enquiry-fields[^{]*\{[^}]*display:\s*none/);
  assert.match(html, /<form class="enquiry"[^>]*method="post"/);
});

test('recent work: Debel as render and photograph, Rmeish as its render, no prices', () => {
  const work = html.slice(html.indexOf('<section class="work"'), html.indexOf('<section class="start"'));
  assert.match(work, /<h2 id="work-title" class="kicker">Recent work<\/h2>/);
  for (const s of ['Debel', 'An engagement ring', 'Rmeish', 'A bracelet', 'Shown as its CAD render.']) assert.ok(work.includes(s), s);
  const imgs = work.match(/<img [^>]*>/g) || [];
  assert.equal(imgs.length, 3);
  for (const i of imgs) { assert.match(i, /alt="[^"]{20,}"/); assert.match(i, /loading="lazy"/); assert.match(i, /width="\d+" height="\d+"/); }
  assert.doesNotMatch(work, /\$|AUD|price/i);
});

test('the enquiry form: labelled fields, a hidden trap, an optional photo, the privacy line', () => {
  const form = html.slice(html.indexOf('<form class="enquiry"'), html.indexOf('</form>', html.indexOf('<form class="enquiry"')));
  for (const [id, label] of [['e-name', 'Your name'], ['e-email', 'Your email'], ['e-shape', 'Diamond shape'], ['e-metal', 'Metal'], ['e-setting', 'Setting'], ['e-timeline', 'When you need it'], ['e-notes', 'Anything else (optional)']]) {
    assert.match(form, new RegExp(`<label for="${id}">${label.replace(/[()]/g, '\\$&')}</label>`), id);
  }
  assert.match(form, /<input id="e-email" name="email" type="email" autocomplete="email" required>/);
  assert.match(form, /<input id="e-photo" name="photo" type="file" accept="image\/\*"/);
  assert.match(form, /name="website"[^>]*tabindex="-1"/);
  assert.match(form, /We use these details only to reply about your commission\. We never share them\./);
  assert.match(form, /role="status"/);
  assert.match(form, /<noscript>/);
  // Shape, setting and metal values match the back office pick lists.
  for (const v of ['oval', 'elongated-cushion', '14k-yellow', '18k-white', 'platinum', 'bezel', 'hidden-halo', 'three-stone', 'toi-et-moi']) assert.match(form, new RegExp(`value="${v}"`), v);
  assert.match(html, /<a href="#start">Or start your commission now<\/a>/);
});
