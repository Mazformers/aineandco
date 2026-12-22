// A slow cross-fade between photos. Still when reduced motion is on.

export function createCarousel({ count, interval = 5000, reducedMotion, onChange, timer = { set: (fn, ms) => setTimeout(fn, ms), clear: (h) => clearTimeout(h) } }) {
  let index = 0;
  let playing = false;
  let handle = null;

  const stopTimer = () => { if (handle !== null) { timer.clear(handle); handle = null; } };
  const schedule = () => {
    stopTimer();
    if (!playing) return;
    handle = timer.set(() => { handle = null; show((index + 1) % count); schedule(); }, interval);
  };
  const show = (i) => { index = i; onChange(i); };

  return {
    get index() { return index; },
    get playing() { return playing; },
    go(i) { show(Math.max(0, Math.min(count - 1, i))); schedule(); },
    next() { show((index + 1) % count); schedule(); },
    play() { if (reducedMotion) return; playing = true; schedule(); },
    pause() { playing = false; stopTimer(); },
  };
}

export function mountCarousel(root) {
  const slides = [...root.querySelectorAll('.slide')];
  const dots = [...root.querySelectorAll('.dot')];
  const pauseBtn = root.querySelector('.pause');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let wanted = !motion.matches; // what the person chose with the button
  let hovering = false;

  const carousel = createCarousel({
    count: slides.length,
    reducedMotion: motion.matches,
    onChange: (i) => {
      slides.forEach((s, k) => { s.classList.toggle('is-on', k === i); s.setAttribute('aria-hidden', String(k !== i)); });
      dots.forEach((d, k) => d.setAttribute('aria-current', String(k === i)));
    },
  });

  const update = () => {
    const run = wanted && !hovering && document.visibilityState === 'visible' && !motion.matches;
    if (run && !carousel.playing) carousel.play();
    if (!run && carousel.playing) carousel.pause();
    pauseBtn.setAttribute('aria-pressed', String(!wanted));
    pauseBtn.setAttribute('aria-label', wanted ? 'Pause the photos' : 'Play the photos');
    pauseBtn.dataset.state = wanted ? 'playing' : 'paused';
  };

  dots.forEach((d, k) => d.addEventListener('click', () => carousel.go(k)));
  pauseBtn.addEventListener('click', () => { wanted = !wanted; update(); });
  root.addEventListener('pointerenter', () => { hovering = true; update(); });
  root.addEventListener('pointerleave', () => { hovering = false; update(); });
  root.addEventListener('focusin', () => { hovering = true; update(); });
  root.addEventListener('focusout', () => { hovering = false; update(); });
  document.addEventListener('visibilitychange', update);
  motion.addEventListener?.('change', () => { wanted = !motion.matches; carousel.pause(); update(); });

  pauseBtn.hidden = motion.matches;
  update();
  return carousel;
}
