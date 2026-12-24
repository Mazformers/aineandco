import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { addAnalytics, CF_TOKEN } from '../site/js/analytics.js';

function fakeDoc() {
  const added = [];
  return {
    added,
    querySelector: (sel) => (sel === 'script[data-cf-beacon]' ? added.find((s) => s.attrs['data-cf-beacon']) ?? null : null),
    createElement: () => ({ attrs: {}, setAttribute(k, v) { this.attrs[k] = v; } }),
    head: { appendChild: (el) => added.push(el) },
  };
}

test('with no token nothing is added', () => {
  const doc = fakeDoc();
  assert.equal(addAnalytics(doc, ''), false);
  assert.equal(doc.added.length, 0);
});

test('with a token, the Cloudflare beacon is added once', () => {
  const doc = fakeDoc();
  assert.equal(addAnalytics(doc, 'abc123'), true);
  assert.equal(addAnalytics(doc, 'abc123'), false);
  assert.equal(doc.added.length, 1);
  const s = doc.added[0];
  assert.equal(s.src, 'https://static.cloudflareinsights.com/beacon.min.js');
  assert.equal(s.defer, true);
  assert.equal(s.type, 'module');
  assert.deepEqual(JSON.parse(s.attrs['data-cf-beacon']), { token: 'abc123' });
});

test('the aineandco.com token is set, and every page loads a script that adds analytics', async () => {
  assert.equal(CF_TOKEN, '6f230a63a9f84bcdb370cec71163fe96');
  for (const f of ['site/js/main.js', 'site/js/guide.js']) assert.match(await readFile(f, 'utf8'), /addAnalytics\(\)/, f);
});
