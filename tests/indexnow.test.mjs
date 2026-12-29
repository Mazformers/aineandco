import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';
import { changedUrls, payload } from '../tools/indexnow.mjs';

test('the IndexNow key file sits at the site root and holds its own name', async () => {
  const keys = (await readdir('site')).filter((f) => /^[0-9a-f]{32}\.txt$/.test(f));
  assert.equal(keys.length, 1);
  assert.equal(await readFile(`site/${keys[0]}`, 'utf8'), keys[0].slice(0, -4));
});

test('only pages whose content changed are reported', () => {
  const before = { 'https://aineandco.com/': { sha256: 'a', lastmod: '2026-12-24' }, 'https://aineandco.com/guides/': { sha256: 'b', lastmod: '2026-12-24' } };
  const after = { 'https://aineandco.com/': { sha256: 'a', lastmod: '2026-12-24' }, 'https://aineandco.com/guides/': { sha256: 'c', lastmod: '2027-01-05' }, 'https://aineandco.com/guides/new/': { sha256: 'd', lastmod: '2027-01-05' } };
  assert.deepEqual(changedUrls(before, after), ['https://aineandco.com/guides/', 'https://aineandco.com/guides/new/']);
  assert.deepEqual(changedUrls(after, after), []);
  assert.deepEqual(changedUrls({}, after, { all: true }), Object.keys(after));
});

test('the report names the host, the key and where the key lives', () => {
  assert.deepEqual(payload(['https://aineandco.com/'], 'abc'), {
    host: 'aineandco.com', key: 'abc', keyLocation: 'https://aineandco.com/abc.txt', urlList: ['https://aineandco.com/'],
  });
});

test('every deploy reports changed pages to IndexNow after it goes live', async () => {
  const wf = await readFile('.github/workflows/pages.yml', 'utf8');
  assert.match(wf, /indexnow:\n\s+needs: deploy/);
  assert.match(wf, /node tools\/indexnow\.mjs/);
});
