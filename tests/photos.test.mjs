import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile, stat } from 'node:fs/promises';

const slides = [1, 2, 3, 4, 5];
const files = slides.flatMap((n) => [640, 1080].flatMap((w) => [`slide-${n}-${w}.webp`, `slide-${n}-${w}.jpg`]));

// Width and height of a JPEG, read from its frame header.
function jpegSize(buf) {
  let i = 2;
  while (i < buf.length) {
    const marker = buf[i + 1];
    const len = buf.readUInt16BE(i + 2);
    if (marker >= 0xc0 && marker <= 0xc3) return { h: buf.readUInt16BE(i + 5), w: buf.readUInt16BE(i + 7) };
    i += 2 + len;
  }
  throw new Error('no frame header');
}
const hasExif = (buf) => buf.includes(Buffer.from('Exif\0\0'));

test('every slide exists at both sizes and in both formats, plus a share image', async () => {
  for (const f of [...files, 'share.jpg']) await stat(`site/img/${f}`);
});

test('no photo carries location or camera details', async () => {
  for (const f of [...files.filter((x) => x.endsWith('.jpg')), 'share.jpg']) {
    assert.ok(!hasExif(await readFile(`site/img/${f}`)), `${f} still has Exif data`);
  }
});

test('every slide is 4:5 and the right width', async () => {
  for (const n of slides) for (const w of [640, 1080]) {
    const s = jpegSize(await readFile(`site/img/slide-${n}-${w}.jpg`));
    assert.equal(s.w, w);
    assert.ok(Math.abs(s.h - (w * 5) / 4) <= 1, `slide ${n} at ${w} is ${s.w}x${s.h}`);
  }
  const share = jpegSize(await readFile('site/img/share.jpg'));
  assert.deepEqual(share, { w: 1200, h: 630 });
});

test('photos are light enough for a phone', async () => {
  for (const n of slides) {
    assert.ok((await stat(`site/img/slide-${n}-1080.jpg`)).size < 450_000, `slide ${n} 1080 jpg too heavy`);
    assert.ok((await stat(`site/img/slide-${n}-640.webp`)).size < 120_000, `slide ${n} 640 webp too heavy`);
  }
});
