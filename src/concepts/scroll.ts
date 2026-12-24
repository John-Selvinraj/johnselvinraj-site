import Lenis from 'lenis';
import { clamp01, reducedMotion } from './motion';

export * from './motion';

export interface Frame {
  /** 0..1 position through the page, already smoothed. */
  p: number;
  /** Seconds since start, and since the previous frame. */
  t: number;
  dt: number;
}

/** Drives one render callback from smoothed scroll. */
export function startScroll(onFrame: (f: Frame) => void, opts: { infinite?: boolean } = {}) {
  const lenis = new Lenis({
    lerp: reducedMotion ? 1 : 0.085,
    infinite: opts.infinite ?? false,
    syncTouch: opts.infinite ?? false,
  });
  let last = performance.now();
  const start = last;
  let p: number | undefined, was = 0;
  const tick = (now: number) => {
    lenis.raf(now);
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    const goal = lenis.limit > 0 ? lenis.scroll / lenis.limit : 0;
    // Touch, keys and the scrollbar arrive in raw steps, so ease towards them. Lenis already smooths the wheel,
    // so then only what was left over from before is eased away. Infinite pages wrap, so they are left as they are.
    if (p === undefined || reducedMotion || opts.infinite) p = goal;
    else {
      p = clamp01(goal + (p - (lenis.isScrolling === 'smooth' ? was : goal)) * Math.exp(-Math.max(0, dt) / 0.07));
      if (Math.abs(p - goal) * lenis.limit < 0.5) p = goal;
    }
    was = goal;
    onFrame({ p, t: (now - start) / 1000, dt });
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
  return lenis;
}

/** Fades a caption and keeps hidden ones out of the tab order. */
export function show(el: HTMLElement, amount: number) {
  const a = clamp01(amount);
  el.style.opacity = a.toFixed(3);
  el.style.visibility = a < 0.02 ? 'hidden' : 'visible';
  el.style.transform = `translateY(${((1 - a) * 18).toFixed(1)}px)`;
}
