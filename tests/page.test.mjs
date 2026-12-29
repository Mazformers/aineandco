import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';

const html = await readFile('site/index.html', 'utf8');

test('language, title and a single heading', () => {
  assert.match(html, /<html lang="en-AU">/);
  assert.match(html, /<title>AÏNE \(Aine\) · Bespoke engagement rings, Australia<\/title>/);
  assert.equal((html.match(/<h1[\s>]/g) || []).length, 1);
  assert.match(html, /<meta name="viewport" content="width=device-width, initial-scale=1">/);
});

test('the agreed words, exactly', () => {
  for (const s of ['Made once. Meant entirely.', 'Commissions open in early 2027.', '© 2026 AÏNE', 'https://www.instagram.com/aineatelier_/']) {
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
  assert.match(css, /html:not\(\.js\)[^{]*\.enquiry-fields[^{]*\{[^}]*display:\s*none/);
  assert.match(html, /<form class="enquiry"[^>]*method="post"/);
});

test('recent work: two tiles linking to each piece, no prices', () => {
  const work = html.slice(html.indexOf('<section class="work"'), html.indexOf('<footer'));
  assert.match(work, /<h2 id="work-title" class="kicker">Recent work<\/h2>/);
  const imgs = work.match(/<img [^>]*>/g) || [];
  assert.equal(imgs.length, 2);
  for (const i of imgs) { assert.match(i, /alt="[^"]{20,}"/); assert.match(i, /loading="lazy"/); assert.match(i, /width="\d+" height="\d+"/); }
  assert.doesNotMatch(work, /\$|AUD|price/i);
  assert.match(html, /<a href="work\/">Recent work<\/a>/);
});

test('the enquiry form: labelled fields, a hidden trap, an optional photo, the privacy line', () => {
  const form = html.slice(html.indexOf('<form class="enquiry"'), html.indexOf('</form>', html.indexOf('<form class="enquiry"')));
  for (const [id, label] of [['e-name', 'Your name'], ['e-email', 'Your email'], ['e-shape', 'Diamond shape'], ['e-metal', 'Metal'], ['e-setting', 'Setting'], ['e-timeline', 'When you need it'], ['e-notes', 'Anything else']]) {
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
});

test('one form only: the commission brief, straight after the opening line', () => {
  assert.doesNotMatch(html, /class="signup|Be the first to know|We will email you once/);
  assert.equal((html.match(/<form /g) || []).length, 1);
  const when = html.indexOf('<p class="when rise">Commissions open in early 2027.</p>');
  const start = html.indexOf('<section class="start');
  assert.ok(when > 0 && when < start && start < html.indexOf('<section class="work"'));
  assert.doesNotMatch(html, /Or start your commission now/);
});

test('short by default: name, email and timing up front, the rest one tap away', () => {
  const form = html.slice(html.indexOf('<form class="enquiry"'), html.indexOf('</form>', html.indexOf('<form class="enquiry"')));
  const ideas = form.slice(form.indexOf('<details class="ideas"'), form.indexOf('</details>'));
  const upfront = form.replace(ideas, '');
  assert.match(ideas, /<summary>Add your ideas \(optional\)<\/summary>/);
  for (const id of ['e-shape', 'e-metal', 'e-setting', 'e-notes', 'e-photo']) assert.ok(ideas.includes(`id="${id}"`), `${id} inside ideas`);
  for (const id of ['e-name', 'e-email', 'e-timeline']) assert.ok(upfront.includes(`id="${id}"`), `${id} up front`);
  assert.ok(form.indexOf('id="e-timeline"') < form.indexOf('<details'), 'timing before the ideas');
  assert.ok(form.indexOf('</details>') < form.indexOf('<button type="submit">'), 'send button after the ideas');
  assert.match(form, /<button type="submit">Send<\/button>/);
});

test('the opening: photos beside the promise, with a button to the form', () => {
  const hero = html.slice(html.indexOf('<header class="hero'), html.indexOf('</header>'));
  assert.ok(hero.includes('<section class="gallery'), 'carousel in the opening');
  const text = hero.slice(hero.indexOf('<div class="hero-text'));
  for (const s of ['Made once. Meant entirely.', 'designed in Australia.', 'Commissions open in early 2027.']) assert.ok(text.includes(s), s);
  assert.match(text, /<a class="button-link" href="#start">Start your commission<\/a>/);
});

test('from render to ring: the render and the finished ring side by side, before the form', () => {
  const at = html.indexOf('<section class="process"');
  assert.ok(at > html.indexOf('</header>') && at < html.indexOf('<section class="start'), 'between the opening and the form');
  const sec = html.slice(at, html.indexOf('</section>', at));
  assert.match(sec, /<h2 id="process-title" class="kicker">From render to ring<\/h2>/);
  const imgs = sec.match(/<img [^>]*>/g) || [];
  assert.equal(imgs.length, 2);
  assert.match(imgs[0], /debel-render-760\.jpg/);
  for (const i of imgs) { assert.match(i, /alt="[^"]{20,}"/); assert.match(i, /loading="lazy"/); }
  assert.match(sec, /<figcaption>The render<\/figcaption>[\s\S]*<figcaption>The ring<\/figcaption>/);
  assert.match(sec, /href="work\/debel\/"/);
});

test('phones get photos sized for where they are shown', () => {
  for (const img of html.match(/<img [^>]*srcset="[^"]*"[^>]*>/g)) {
    assert.match(img, /sizes="[^"]+"/, img.slice(0, 80));
    assert.match(img, /480w/, img.slice(0, 80));
    assert.doesNotMatch(img, /sizes="[^"]*\b100vw"/, img.slice(0, 80));
  }
  for (const id of ['work-title', 'process-title']) {
    const at = html.indexOf(`id="${id}"`);
    const sec = html.slice(at, html.indexOf('</section>', at));
    for (const img of sec.match(/<img [^>]*>/g)) assert.match(img, /srcset="[^"]*480w/, `${id}: ${img.slice(0, 60)}`);
  }
});

test('the opening photo is requested first, without scripts jumping ahead of the first paint', () => {
  const first = (html.match(/<img [^>]*>/) || [''])[0];
  assert.match(first, /img\/slide-1-/);
  assert.match(first, /loading="eager"/);
  assert.match(first, /fetchpriority="high"/);
  assert.doesNotMatch(html, /rel="modulepreload"/);
});

test('the opening photo never starts invisible, so it counts as painted straight away', async () => {
  const css = await readFile('site/css/site.css', 'utf8');
  assert.match(css, /@keyframes rise-move \{ from \{ transform: translateY\(12px\); \} \}/);
  assert.match(css, /\.hero \.gallery\.rise \{ animation-name: rise-move; \}/);
});
