import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { dirname, join, normalize } from 'node:path';
import { presetFor } from '../site/js/enquiry.js';

const PIECES = [
  {
    slug: 'debel', h1: 'Debel', kind: 'An engagement ring', photos: 6,
    specs: [['Stone', 'Oval, 11.77 × 8.09 mm, laboratory-grown'], ['Setting', 'Halo of thirty-eight stones'], ['Band', 'Plain, 18K yellow gold'], ['Metal', '18K yellow gold band, 18K white gold head'], ['Grading', 'Every stone comes with its own independent grading report.']],
  },
  {
    slug: 'rmeish', h1: 'Rmeish', kind: 'A bracelet', photos: 2,
    specs: [['Stone', 'Emerald cut, 7 × 5 mm, laboratory-grown'], ['Setting', 'Bezel set'], ['Chain', 'Fine cable chain, 6 inches (about 15 cm) with a 1 inch (about 2.5 cm) extension'], ['Metal', '18K yellow gold'], ['Grading', 'Every stone comes with its own independent grading report.']],
  },
];
const read = (f) => readFile(f, 'utf8');
const text = (h) => h.replace(/<script[\s\S]*?<\/script>/g, '').replace(/<[^>]+>/g, ' ');
const PAGES = [{ file: 'site/work/index.html', url: 'https://aineandco.com/work/' },
  ...PIECES.map((p) => ({ ...p, file: `site/work/${p.slug}/index.html`, url: `https://aineandco.com/work/${p.slug}/` }))];

test('each work page exists with one heading, a canonical address and a good description', async () => {
  for (const p of PAGES) {
    assert.ok(existsSync(p.file), p.file);
    const h = await read(p.file);
    assert.match(h, /<html lang="en-AU">/);
    assert.equal((h.match(/<h1[\s>]/g) || []).length, 1, p.file);
    assert.ok(h.includes(`<link rel="canonical" href="${p.url}">`), p.file);
    const d = h.match(/<meta name="description" content="([^"]+)">/)[1];
    assert.ok(d.length >= 70 && d.length <= 160, `${p.file}: ${d.length}`);
  }
});

test('each piece has its title, kind, a full spec sheet and its photos', async () => {
  for (const p of PIECES) {
    const h = await read(`site/work/${p.slug}/index.html`);
    assert.ok(h.includes(`<h1>${p.h1}</h1>`), p.slug);
    assert.ok(h.includes(p.kind), p.slug);
    const sheet = h.slice(h.indexOf('<dl class="spec">'), h.indexOf('</dl>'));
    for (const [k, v] of p.specs) assert.ok(sheet.includes(`<dt>${k}</dt><dd>${v}</dd>`), `${p.slug}: ${k}`);
    const imgs = h.match(/<img [^>]*>/g) || [];
    assert.equal(imgs.length, p.photos, p.slug);
    for (const i of imgs) { assert.match(i, /alt="[^"]{20,}"/); assert.match(i, /width="\d+" height="\d+"/); }
    assert.match(imgs[0], /loading="eager"/);
    for (const i of imgs.slice(1)) assert.match(i, /loading="lazy"/);
    assert.ok(h.includes(`<a class="button-link" href="../../?like=${p.slug}#start">Start a commission like this</a>`), p.slug);
  }
});

test('Rmeish is shown honestly as its CAD render', async () => {
  const h = await read('site/work/rmeish/index.html');
  assert.match(text(h), /CAD render/);
});

test('the Recent work page links to every piece', async () => {
  const h = await read('site/work/index.html');
  assert.ok(h.includes('<h1>Recent work</h1>'));
  for (const p of PIECES) assert.ok(h.includes(`href="${p.slug}/"`), p.slug);
});

test('house rules on every work page', async () => {
  for (const p of PAGES) {
    const h = await read(p.file);
    const t = text(h);
    assert.doesNotMatch(h, /[—–]/, `${p.file}: dash`);
    assert.doesNotMatch(t, /\blab-grown\b|\blab grown\b|laboratory grown/i, p.file);
    assert.doesNotMatch(t, /real diamond|genuine|eco-friendly|sustainable|ethical/i, p.file);
    assert.doesNotMatch(t, /\$|\bAUD\b|\bprice/i, `${p.file}: no prices`);
    assert.doesNotMatch(t, /\b(color|jewelry|center)\b/i, p.file);
    assert.match(h, /<span lang="ar" dir="rtl">عيوني<\/span> · my eyes/, p.file);
    assert.match(h, /<script type="module" src="(\.\.\/)+js\/guide\.js"><\/script>/, p.file);
  }
});

test('every local link and picture on the work pages exists', async () => {
  for (const p of PAGES) {
    const h = await read(p.file);
    for (const [, url] of h.matchAll(/(?:href|src|srcset)="([^"]+)"/g)) {
      for (const part of url.split(',').map((x) => x.trim().split(' ')[0])) {
        if (/^(https?:|mailto:|#)/.test(part)) continue;
        const path = part.split(/[?#]/)[0];
        const target = normalize(join(dirname(p.file), path));
        assert.ok(existsSync(target) || existsSync(join(target, 'index.html')), `${p.file}: ${part}`);
      }
    }
  }
});

test('the sitemap lists the work pages', async () => {
  const s = await read('site/sitemap.xml');
  for (const p of PAGES) assert.ok(s.includes(`<loc>${p.url}</loc>`), p.url);
});

test('the home page links to the work pages instead of crowding them in', async () => {
  const h = await read('site/index.html');
  const work = h.slice(h.indexOf('<section class="work"'), h.indexOf('<section class="start"'));
  for (const href of ['work/debel/', 'work/rmeish/', 'work/']) assert.ok(work.includes(`href="${href}"`), href);
  assert.doesNotMatch(work, /piece-text/);
});

test('"Start a commission like this" fills in the form', () => {
  assert.deepEqual(presetFor('?like=debel'), { shape: 'oval', setting: 'halo', metal: '18k-yellow', notes: 'Something like Debel.' });
  assert.deepEqual(presetFor('?like=rmeish'), { shape: 'emerald', setting: 'bezel', metal: '18k-yellow', notes: 'Something like Rmeish, the bracelet.' });
  assert.equal(presetFor('?like=nope'), null);
  assert.equal(presetFor(''), null);
});
