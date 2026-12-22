import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createCarousel } from '../site/js/carousel.js';

function fakeTimer() {
  const t = { fn: null, ms: null, cleared: 0 };
  return { t, timer: { set: (fn, ms) => { t.fn = fn; t.ms = ms; return 1; }, clear: () => { t.fn = null; t.cleared += 1; } } };
}

test('it moves on every five seconds and wraps round', () => {
  const { t, timer } = fakeTimer();
  const seen = [];
  const c = createCarousel({ count: 5, reducedMotion: false, onChange: (i) => seen.push(i), timer });
  c.play();
  assert.equal(t.ms, 5000);
  for (let k = 0; k < 6; k += 1) t.fn();
  assert.deepEqual(seen, [1, 2, 3, 4, 0, 1]);
  assert.equal(c.index, 1);
});

test('pause stops it and play starts it again', () => {
  const { t, timer } = fakeTimer();
  const c = createCarousel({ count: 5, reducedMotion: false, onChange: () => {}, timer });
  c.play();
  c.pause();
  assert.equal(t.fn, null);
  assert.equal(c.playing, false);
  c.play();
  assert.equal(c.playing, true);
  assert.ok(t.fn);
});

test('with reduced motion nothing moves, but a dot still changes the photo', () => {
  const { t, timer } = fakeTimer();
  const seen = [];
  const c = createCarousel({ count: 5, reducedMotion: true, onChange: (i) => seen.push(i), timer });
  c.play();
  assert.equal(t.fn, null);
  assert.equal(c.playing, false);
  c.go(3);
  assert.deepEqual(seen, [3]);
});

test('choosing a photo restarts the wait so it is not whisked away', () => {
  const { t, timer } = fakeTimer();
  const c = createCarousel({ count: 5, reducedMotion: false, onChange: () => {}, timer });
  c.play();
  const before = t.cleared;
  c.go(2);
  assert.equal(c.index, 2);
  assert.ok(t.cleared > before);
  assert.ok(t.fn);
  c.go(9);
  assert.equal(c.index, 4, 'out of range clamps to the last photo');
});
