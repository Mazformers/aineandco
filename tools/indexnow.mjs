// Tells IndexNow (Bing, and the engines that share its index) which pages changed in a deploy.
// Run after the site is live: node tools/indexnow.mjs <commit before the push> [--all]
// Changed means the page's record in tools/lastmod.json differs from the one at the earlier commit.
import { readFile, readdir } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';

const HOST = 'aineandco.com';

export function changedUrls(before, after, { all = false } = {}) {
  return Object.keys(after).filter((url) => all || before[url]?.sha256 !== after[url].sha256);
}

export function payload(urls, key) {
  return { host: HOST, key, keyLocation: `https://${HOST}/${key}.txt`, urlList: urls };
}

async function main() {
  const [before = '', flag = ''] = process.argv.slice(2);
  const all = flag === '--all' || before === '--all';
  const after = JSON.parse(await readFile('tools/lastmod.json', 'utf8'));
  let old = {};
  if (!all && /^[0-9a-f]{7,40}$/.test(before) && !/^0+$/.test(before)) {
    try { old = JSON.parse(execFileSync('git', ['show', `${before}:tools/lastmod.json`], { encoding: 'utf8' })); } catch { old = {}; }
  }
  const urls = changedUrls(old, after, { all });
  if (!urls.length) { console.log('IndexNow: no page changed'); return; }
  const key = (await readdir('site')).find((f) => /^[0-9a-f]{32}\.txt$/.test(f)).slice(0, -4);
  const res = await fetch('https://api.indexnow.org/indexnow', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
    body: JSON.stringify(payload(urls, key)),
  });
  console.log(`IndexNow: ${res.status} for ${urls.length} page(s)`);
  urls.forEach((u) => console.log(`  ${u}`));
  if (!res.ok && res.status !== 202) process.exitCode = 1;
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) main();
