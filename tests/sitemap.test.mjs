import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';

const map = await readFile('site/sitemap.xml', 'utf8');
const entries = [...map.matchAll(/<url>([\s\S]*?)<\/url>/g)].map((m) => ({
  loc: m[1].match(/<loc>([^<]+)<\/loc>/)[1],
  lastmod: m[1].match(/<lastmod>([^<]+)<\/lastmod>/)[1],
  images: [...m[1].matchAll(/<image:loc>([^<]+)<\/image:loc>/g)].map((x) => x[1]),
}));
const by = Object.fromEntries(entries.map((e) => [e.loc, e]));

test('the sitemap declares the image namespace and lists every page once', () => {
  assert.match(map, /xmlns:image="http:\/\/www\.google\.com\/schemas\/sitemap-image\/1\.1"/);
  assert.equal(new Set(entries.map((e) => e.loc)).size, entries.length);
  assert.ok(entries.length >= 13);
});

test('each piece lists its photos at full size, and every listed photo exists', () => {
  assert.ok(by['https://aineandco.com/work/debel/'].images.includes('https://aineandco.com/img/slide-1-1080.jpg'));
  assert.ok(by['https://aineandco.com/work/debel/'].images.includes('https://aineandco.com/img/debel-spec-1080.jpg'));
  assert.ok(by['https://aineandco.com/work/rmeish/'].images.includes('https://aineandco.com/img/rmeish-wrist-1-1080.jpg'));
  assert.ok(by['https://aineandco.com/'].images.length >= 5);
  for (const e of entries) {
    assert.equal(new Set(e.images).size, e.images.length, `${e.loc}: duplicate image`);
    for (const u of e.images) {
      assert.match(u, /^https:\/\/aineandco\.com\/img\/[^/]+\.jpg$/, u);
      assert.ok(existsSync(u.replace('https://aineandco.com/', 'site/')), u);
    }
  }
});

test('page dates come from the record of each page’s content, and the diamond shapes guide shows its latest change', async () => {
  const record = JSON.parse(await readFile('tools/lastmod.json', 'utf8'));
  for (const e of entries) {
    assert.match(e.lastmod, /^\d{4}-\d{2}-\d{2}$/);
    assert.equal(record[e.loc]?.lastmod, e.lastmod, e.loc);
    assert.match(record[e.loc].sha256, /^[0-9a-f]{64}$/);
  }
  assert.ok(by['https://aineandco.com/guides/diamond-shapes/'].lastmod >= '2026-12-24');
});
