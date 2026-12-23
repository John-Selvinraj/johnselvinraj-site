import Lenis from 'lenis';

export interface Frame {
  /** 0..1 position through the page, already smoothed. */
  p: number;
  /** Seconds since start, and since the previous frame. */
  t: number;
  dt: number;
}

export const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Drives one render callback from smoothed scroll. */
export function startScroll(onFrame: (f: Frame) => void, opts: { infinite?: boolean } = {}) {
  const lenis = new Lenis({
    lerp: reducedMotion ? 1 : 0.085,
    infinite: opts.infinite ?? false,
    syncTouch: opts.infinite ?? false,
  });
  let last = performance.now();
  const start = last;
  const tick = (now: number) => {
    lenis.raf(now);
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    onFrame({ p: lenis.limit > 0 ? lenis.scroll / lenis.limit : 0, t: (now - start) / 1000, dt });
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
  return lenis;
}

export const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;
export const ramp = (a: number, b: number, x: number) => clamp01((x - a) / (b - a));
export const smooth = (x: number) => {
  const c = clamp01(x);
  return c * c * c * (c * (c * 6 - 15) + 10);
};

/** Fades a caption and keeps hidden ones out of the tab order. */
export function show(el: HTMLElement, amount: number) {
  const a = clamp01(amount);
  el.style.opacity = a.toFixed(3);
  el.style.visibility = a < 0.02 ? 'hidden' : 'visible';
  el.style.transform = `translateY(${((1 - a) * 18).toFixed(1)}px)`;
}
