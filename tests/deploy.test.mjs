import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';
import { join } from 'node:path';

async function walk(dir) {
  const out = [];
  for (const e of await readdir(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) out.push(...await walk(p)); else out.push(p);
  }
  return out;
}

test('the workflow publishes site/ to Pages', async () => {
  const wf = await readFile('.github/workflows/pages.yml', 'utf8');
  assert.match(wf, /branches: \[main\]/);
  assert.match(wf, /actions\/upload-pages-artifact@v\d+/);
  assert.match(wf, /path: site/);
  assert.match(wf, /actions\/deploy-pages@v\d+/);
  assert.match(wf, /pages: write/);
  assert.match(wf, /id-token: write/);
  assert.match(wf, /node --test/);
});

test('only the page is published', async () => {
  for (const f of await walk('site')) assert.doesNotMatch(f, /tools|tests|\.py$|\.md$/, f);
});

test('the guide has the exact Namecheap records and Pages settings', async () => {
  const readme = await readFile('README.md', 'utf8');
  for (const ip of ['185.199.108.153', '185.199.109.153', '185.199.110.153', '185.199.111.153']) assert.ok(readme.includes(ip), ip);
  for (const s of ['mazformers.github.io.', 'www', 'GitHub Actions', 'aineandco.com', 'Enforce HTTPS', '0002_waitlist.sql']) assert.ok(readme.includes(s), s);
});
