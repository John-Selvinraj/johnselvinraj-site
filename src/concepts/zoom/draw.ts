import { displayFont, TAU, type Ctx } from './engine';
import { LOGOS } from './logos';
import { clamp01, mix } from '../scroll';

export const C = {
  ink: '#17121F', red: '#F0442E', pink: '#FFA9C6', sky: '#8ACDF2', sun: '#FFC52E', leaf: '#0C5240', lime: '#C6E265', paper: '#FFFFFF', blue: '#2540C8',
};
export const hash = (n: number) => { const v = Math.sin(n * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };

export function disc(c: Ctx, x: number, y: number, r: number, fill: string) { c.fillStyle = fill; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); }
export function ring(c: Ctx, x: number, y: number, r: number, w: number, color: string) { c.strokeStyle = color; c.lineWidth = w; c.beginPath(); c.arc(x, y, r, 0, TAU); c.stroke(); }
export function rect(c: Ctx, x: number, y: number, w: number, h: number, r: number, fill: string) { c.fillStyle = fill; c.beginPath(); c.roundRect(x, y, w, h, r); c.fill(); }
export function line(c: Ctx, pts: [number, number][], w: number, color: string) {
  c.strokeStyle = color; c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.stroke();
}
export function poly(c: Ctx, pts: [number, number][], fill: string) { c.fillStyle = fill; c.beginPath(); pts.forEach(([x, y]) => c.lineTo(x, y)); c.fill(); }

/** Text sized by em, in scene units. Returns its width. */
export function type(c: Ctx, s: string, x: number, y: number, size: number, fill: string, align: CanvasTextAlign = 'left', track = -4) {
  c.save(); c.translate(x, y); c.scale(size / 100, size / 100);
  c.font = displayFont; c.letterSpacing = `${track}px`; c.textAlign = align; c.fillStyle = fill; c.fillText(s, 0, 0);
  const w = (c.measureText(s).width * size) / 100;
  c.restore();
  return w;
}

export function sticker(c: Ctx, x: number, y: number, r: number, fill: string, rot: number, inner: () => void) {
  c.save(); c.translate(x, y); c.rotate(rot); c.fillStyle = fill; c.beginPath();
  for (let i = 0; i <= 96; i++) { const a = (i / 96) * TAU, q = r * (1 + 0.035 * Math.cos(a * 16)); c.lineTo(Math.cos(a) * q, Math.sin(a) * q); }
  c.fill(); inner(); c.restore();
}

/** One person on a call, centred on 0,0 in a tile about 0.29 wide. */
export function face(c: Ctx, i: number, t: number, hideRightEye = false) {
  const skins = ['#F6C7A4', '#8D5638', '#D99A6C', '#5E3A2A', '#EFB48C'], hair = [C.ink, '#7A2E1C', '#E8A33A', C.ink, '#43306B'], tops = [C.red, C.blue, C.sun, C.leaf, C.pink];
  const n = Math.floor(hash(i + 3) * 5), h = hair[(n + i) % 5];
  c.save(); c.translate(Math.sin(t * 1.1 + i * 2) * 0.004, 0);
  rect(c, -0.085, 0.075, 0.17, 0.12, 0.06, tops[(i * 3) % 5]);
  disc(c, 0, -0.022, 0.083, h);
  if (hash(i + 9) > 0.5) rect(c, -0.083, -0.03, 0.166, 0.12, 0.03, h);
  disc(c, 0, 0.012, 0.068, skins[n]);
  const blink = !hideRightEye && Math.sin(t * 0.9 + i * 5) > 0.985 ? 0.1 : 1;
  for (const e of [-1, 1]) {
    if (hideRightEye && e === 1) continue;
    c.save(); c.translate(e * 0.026, 0.004); c.scale(1, blink); disc(c, 0, 0, 0.0165, C.paper); disc(c, 0, 0, 0.009, C.ink); c.restore();
  }
  const talk = (0.5 + 0.5 * Math.sin(t * 7 + i * 3)) * (Math.sin(t * 0.8 + i) > 0 ? 1 : 0.15);
  c.fillStyle = '#7A1F22'; c.beginPath(); c.ellipse(0, 0.047, 0.018, 0.003 + talk * 0.009, 0, 0, TAU); c.fill();
  c.restore();
}
export function tile(c: Ctx, x: number, y: number, size: number, i: number, t: number, bg: string, hideRightEye = false) {
  c.save(); c.translate(x, y); c.scale(size / 0.29, size / 0.29);
  c.beginPath(); c.roundRect(-0.145, -0.145, 0.29, 0.29, 0.03); c.clip();
  c.fillStyle = bg; c.fillRect(-0.145, -0.145, 0.29, 0.29);
  face(c, i, t, hideRightEye);
  for (let b = 0; b < 4; b++) { const h = 0.008 + 0.022 * Math.abs(Math.sin(t * (4 + b) + i * 1.7 + b)); rect(c, -0.128 + b * 0.0115, 0.128 - h, 0.007, h, 0.003, C.paper); }
  c.restore();
}

/** InMobi's 132 workflows: one strand each, wound up, then pulled straight as you pass. */
export function strands(c: Ctx, x: number, y: number, inner: number, f: number, t: number, cols: string[], width = 0.0055) {
  const wind = 2.6 * (1 - clamp01(f + 0.35) * 0.95);
  // Skip what is off screen once zoomed in, and use fewer points while still tiny.
  const view = f > 0 ? 1.5 * Math.pow(inner, f) + 0.12 : 9, n = f < -0.75 ? 13 : 26;
  c.lineWidth = width; c.lineCap = 'round';
  for (let i = 0; i < 132; i++) {
    const a0 = (i / 132) * TAU, wob = hash(i) * 2 - 1, wob2 = hash(i + 200) * 2 - 1;
    c.strokeStyle = cols[i % cols.length]; c.beginPath();
    for (let j = 0; j <= n; j++) {
      const u = j / n, r = mix(1.7, inner, Math.pow(u, 0.55));
      if (r > view) continue;
      const a = a0 + u * wind * (1 + wob * 0.9) + Math.sin(u * 9 + wob * 6 + t * 0.35) * 0.32 * wob2 * (1 - u) * (wind / 2.6);
      c.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r);
    }
    c.stroke();
  }
}

/** Flat rings of colour around a light source, darkest first. */
export function glow(c: Ctx, x: number, y: number, rings: [number, string][]) { for (const [r, k] of rings) disc(c, x, y, r, k); }
export function stars(c: Ctx, t: number, seed: number, color: string, n = 110) {
  for (let i = 0; i < n; i++) {
    const a = hash(i + seed) * TAU, r = 0.08 + Math.pow(hash(i + seed + 400), 0.7) * 1.1, s = hash(i + seed + 800);
    disc(c, Math.cos(a) * r, Math.sin(a) * r, (0.0012 + s * s * 0.0042) * (1 + 0.35 * Math.sin(t * 2 + i)), color);
  }
}

/** Shapes read off the revenue charts in the case studies, 0..1 on both axes. */
export const ALLI_ARR = [0.02, 0.05, 0.1, 0.2, 0.28, 0.34, 0.41, 0.52, 0.63, 0.69, 0.71, 0.7, 0.76, 0.86, 0.96, 1];

export type Tool = keyof typeof LOGOS;
const logos = new Map<Tool, { big: HTMLCanvasElement; small: HTMLCanvasElement }>();
/** Rasterise the logos once, at two sizes, so drawing them each frame is cheap. */
export function loadLogos() {
  return Promise.all((Object.keys(LOGOS) as Tool[]).map(async (k) => {
    const img = new Image(); img.src = `data:image/svg+xml,${encodeURIComponent(LOGOS[k])}`; await img.decode();
    const at = (px: number) => {
      const cv = document.createElement('canvas'); cv.width = cv.height = px;
      const m = px / Math.max(img.width, img.height), w = img.width * m, h = img.height * m;
      cv.getContext('2d')!.drawImage(img, (px - w) / 2, (px - h) / 2, w, h); return cv;
    };
    logos.set(k, { big: at(512), small: at(80) });
  }));
}
/** A logo centred on x, y, fitted inside a square. */
export function logo(c: Ctx, k: Tool, x: number, y: number, size: number) {
  const l = logos.get(k); if (!l) return;
  const m = c.getTransform(), px = Math.hypot(m.a, m.b) * size;
  c.drawImage(px > 80 ? l.big : l.small, x - size / 2, y - size / 2, size, size);
}
/** A tool from the client's stack, as a tile. */
export function tool(c: Ctx, x: number, y: number, size: number, k: Tool) {
  rect(c, x - size / 2, y - size * 0.44, size, size, size * 0.24, 'rgba(8,6,40,.35)');
  rect(c, x - size / 2, y - size / 2, size, size, size * 0.24, C.paper);
  logo(c, k, x, y, size * 0.62);
}

/** A cable with data moving along it. */
export function wire(c: Ctx, a: [number, number], b: [number, number], t: number, color: string, packet: string, seed = 0, vertical = true) {
  const m = (a[1] + b[1]) / 2, n = (a[0] + b[0]) / 2;
  const p1: [number, number] = vertical ? [a[0], m] : [n, a[1]], p2: [number, number] = vertical ? [b[0], m] : [n, b[1]];
  c.strokeStyle = color; c.lineWidth = 0.007; c.lineCap = 'round'; c.beginPath(); c.moveTo(...a); c.bezierCurveTo(...p1, ...p2, ...b); c.stroke();
  for (let k = 0; k < 2; k++) {
    const u = (t * 0.32 + seed * 0.37 + k / 2) % 1, v = 1 - u, q = (d: 0 | 1) => v * v * v * a[d] + 3 * v * v * u * p1[d] + 3 * v * u * u * p2[d] + u * u * u * b[d];
    disc(c, q(0), q(1), 0.0085, packet);
  }
}
