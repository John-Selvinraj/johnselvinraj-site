/** Scene 0's sky and hill as plain data, so the canvas and the homepage's CSS backdrop stay in step. */
export const hash = (n: number) => { const v = Math.sin(n * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };

export type Hill = { sky: string; rings: [number, string][]; far: string; mid: string; near: string; ground: string; lamp: string };
export const DUSK: Hill = { sky: '#34127A', rings: [[0.96, '#5E1A92'], [0.66, '#A8267F'], [0.4, '#E8465A']], far: '#B32A82', mid: '#7A1E86', near: '#4A1577', ground: '#26094F', lamp: '#FFD34D' };
/** The middle of the rings, and John's portrait. */
export const ME = { x: 0, y: 0.12, r: 0.2 };

type Ridge = [base: number, amp: number, k: number, seed: number];
export const FAR: Ridge = [0.235, 0.04, 4.2, 1.1], MID: Ridge = [0.3, 0.032, 5.1, 3.3], NEAR: Ridge = [0.385, 0.018, 3.4, 5.2];
export function ridgePoints([base, amp, k, seed]: Ridge) {
  const pts: [number, number][] = [[-1.3, 1.3]];
  for (let x = -1.3; x <= 1.31; x += 0.05) pts.push([x, base - amp * Math.sin(x * k + seed) - amp * 0.55 * Math.sin(x * k * 2.3 + seed * 2)]);
  pts.push([1.3, 1.3]);
  return pts;
}
/** The town's buildings, with a gap under the portrait. */
export const TOWN = Array.from({ length: 33 }, (_, i) => ({ i, x: -1.12 + i * 0.069, w: 0.036 + hash(i) * 0.018, y: 0.32 - hash(i + 30) * 0.075 })).filter((b) => Math.abs(b.x) >= 0.17);
export const GROUND = 'M-1.3 0.6Q-0.5 0.5 -0.24 0.45Q-0.04 0.405 0.18 0.445Q0.6 0.52 1.3 0.5L1.3 1.5L-1.3 1.5Z';
