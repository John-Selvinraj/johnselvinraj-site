/** Small pure helpers, kept apart from scroll.ts so card drawings load without Lenis. */
export const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

export const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;
export const ramp = (a: number, b: number, x: number) => clamp01((x - a) / (b - a));
export const smooth = (x: number) => {
  const c = clamp01(x);
  return c * c * c * (c * (c * 6 - 15) + 10);
};
