import { TAU, type Ctx, type Scene } from './engine';
import { clamp01, mix, smooth } from '../scroll';
import { THEMES, type Theme } from '../caseThemes';
import { C, disc, glow, hash, line, logo, poly, rect, ring, stars, tile, tool, type, wire, type Tool } from './draw';
import { metric, windowFrame } from './stack';

/** Artwork for the steps inside the full case study pages. The visible area is about 1.2 wide and 1 tall, centred on 0,0. */
type Draw = (c: Ctx, g: number, t: number, k: Theme) => void;
const GOLD = '#FFD34D', GREEN = '#12B886', GREY = '#D5DAE6', PALE = '#EEF1F7';
const PEOPLE = ['#FF7AB8', GOLD, '#8ACDF2', '#B9F04A', '#A98BFF', '#FF9C4A', '#5CE8D4'];
const NONE = { x: 0, y: 0, s: 0.01, r: 0 };
/** Progress of one part of a drawing that builds in stages: part n of `of`. */
const part = (g: number, n: number, of: number) => smooth(clamp01(g * (of + 1) - n));

function step(client: string, draw: Draw, middle = 0.02): Scene {
  const k = THEMES[client], [bg, a, b, d] = k.rings;
  return { bg, portal: NONE, draw(c, f, t) { glow(c, 0, middle, [[0.94, a], [0.7, b], [0.48, d]]); stars(c, t, client.length * 7, k.on === '#FFFFFF' ? 'rgba(255,255,255,.55)' : 'rgba(255,255,255,.9)', 16); draw(c, smooth(clamp01((f + 0.7) / 0.7)), t, k); } };
}
function tick(c: Ctx, x: number, y: number, r: number, fill = GREEN) { disc(c, x, y, r, fill); line(c, [[x - r * 0.42, y + r * 0.02], [x - r * 0.1, y + r * 0.36], [x + r * 0.45, y - r * 0.32]], r * 0.24, C.paper); }
function cross(c: Ctx, x: number, y: number, r: number, fill = '#E5484D') { disc(c, x, y, r, fill); for (const s of [-1, 1]) line(c, [[x - r * 0.35, y - s * r * 0.35], [x + r * 0.35, y + s * r * 0.35]], r * 0.24, C.paper); }
function person(c: Ctx, x: number, y: number, r: number, i: number, t: number, rim: string = C.paper) { disc(c, x, y, r, rim); c.save(); c.beginPath(); c.arc(x, y, r * 0.88, 0, TAU); c.clip(); tile(c, x, y + r * 0.05, r * 1.95, i, t, PEOPLE[i % PEOPLE.length]); c.restore(); }
function pill(c: Ctx, s: string, x: number, y: number, w: number, h: number, fill: string, ink: string) { rect(c, x - w / 2, y - h / 2, w, h, h / 2, fill); type(c, s, x, y + h * 0.235, h * 0.66, ink, 'center', 0); }
function card(c: Ctx, x: number, y: number, w: number, h: number, fill: string = C.paper) { rect(c, x, y + 0.01, w, h, 0.028, 'rgba(20,5,40,.22)'); rect(c, x, y, w, h, 0.028, fill); }
function jar(c: Ctx, x: number, y: number, s: number) { rect(c, x - 0.5 * s, y - 0.42 * s, s, 1.05 * s, 0.18 * s, '#F3B34C'); rect(c, x - 0.54 * s, y - 0.62 * s, 1.08 * s, 0.27 * s, 0.08 * s, '#12452F'); rect(c, x - 0.34 * s, y - 0.17 * s, 0.68 * s, 0.56 * s, 0.06 * s, '#FFFDEB'); c.fillStyle = '#3F9142'; c.beginPath(); c.ellipse(x, y + 0.11 * s, 0.2 * s, 0.11 * s, -0.6, 0, TAU); c.fill(); }
function wheel(c: Ctx, x: number, y: number, r: number, t: number) { disc(c, x, y, r, '#1D0A12'); disc(c, x, y, r * 0.66, '#E9DDE0'); c.save(); c.translate(x, y); c.rotate(-t * 0.35); for (let i = 0; i < 5; i++) { c.rotate(TAU / 5); rect(c, -r * 0.09, r * 0.14, r * 0.18, r * 0.47, r * 0.06, '#8E7A81'); } c.restore(); disc(c, x, y, r * 0.17, '#1D0A12'); }
function robot(c: Ctx, x: number, y: number, s: number) { rect(c, x - 0.5 * s, y - 0.4 * s, s, 0.75 * s, 0.22 * s, '#CFE6EE'); rect(c, x - 0.38 * s, y - 0.27 * s, 0.76 * s, 0.45 * s, 0.15 * s, '#0B3A4A'); for (const e of [-1, 1]) disc(c, x + e * 0.17 * s, y - 0.05 * s, 0.075 * s, '#7CF2E0'); line(c, [[x, y - 0.4 * s], [x, y - 0.55 * s]], 0.05 * s, '#0B3A4A'); disc(c, x, y - 0.58 * s, 0.08 * s, '#FF6A3D'); }
function bars(c: Ctx, x: number, y: number, w: number, h: number, n: number, g: number, fill: string, last = GOLD) { const gap = w / n; for (let i = 0; i < n; i++) { const v = h * (0.18 + 0.82 * Math.pow((i + 1) / n, 1.6)) * part(g, i * 0.5, n * 0.5); rect(c, x + i * gap, y - v, gap * 0.8, v, 0.012, i === n - 1 ? last : fill); } }

/** A number, then growth under it. */
const growth = (value: string, label: string, pic?: Tool | Tool[], search?: string): Draw => (c, g, t, k) => {
  metric(c, value, label, k.on, k.soft);
  const light = k.on === '#FFFFFF' ? 'rgba(255,255,255,.8)' : k.ink;
  bars(c, -0.375, 0.43, 0.76, 0.3, 6, g, light); line(c, [[-0.41, 0.43], [0.41, 0.43]], 0.008, k.on);
  if (search) { rect(c, -0.41, 0.045, 0.45, 0.104, 0.052, C.paper); logo(c, 'google', -0.352, 0.097, 0.056); type(c, search, -0.305, 0.118, 0.056, k.ink, 'left', 0); if (Math.sin(t * 4) > -0.2) rect(c, 0.0, 0.071, 0.005, 0.052, 0.002, k.line); }
  else if (pic) [pic].flat().forEach((p, i) => tool(c, -0.31 + i * 0.16, 0.12 + Math.sin(t * 1.3 + i) * 0.004, 0.13, p));
};
/** The client's ad above the competitor someone searched for. */
const ad = (name: string): Draw => (c, g, t, k) => {
  windowFrame(c, -0.38, -0.33, 0.76, 0.7, GREY, C.paper);
  rect(c, -0.335, -0.255, 0.67, 0.088, 0.044, PALE); logo(c, 'google', -0.285, -0.211, 0.05); type(c, 'COMPETITOR', -0.24, -0.19, 0.056, k.ink, 'left', 0);
  const row = (top: number, mine: boolean) => {
    rect(c, -0.335, top, 0.67, 0.185, 0.022, mine ? k.line : PALE);
    if (mine) { rect(c, -0.3, top + 0.028, 0.075, 0.05, 0.012, GOLD); type(c, 'AD', -0.2625, top + 0.068, 0.044, k.ink, 'center', 0); type(c, name, -0.205, top + 0.074, 0.066, C.paper, 'left', 0); }
    else rect(c, -0.3, top + 0.035, 0.26, 0.03, 0.01, '#B9C3D6');
    const q = mine ? 'rgba(255,255,255,.6)' : GREY; rect(c, -0.3, top + 0.1, 0.5, 0.018, 0.007, q); rect(c, -0.3, top + 0.133, 0.37, 0.018, 0.007, q);
  };
  row(-0.125 + 0.215 * g, false); row(0.09 - 0.215 * g + Math.sin(t * 1.4) * 0.003, true);
};
const team: Draw = (c, g, t, k) => {
  const x = 0.2 + (1 - g) * 0.16, y = -0.1;
  ([[-1, 'MARKETING'], [1, 'SALES']] as const).forEach(([s, label]) => { person(c, s * x, y, 0.19, s < 0 ? 21 : 22, t); pill(c, label, s * x, y + 0.175, 0.3, 0.082, k.ink, C.paper); });
  rect(c, -0.32, 0.215, 0.64, 0.155, 0.03, C.paper);
  for (let i = 0; i < 4; i++) { const q = -0.225 + i * 0.15, on = g * 5 > i + 1; if (i < 3) line(c, [[q + 0.045, 0.2925], [q + 0.105, 0.2925]], 0.009, on ? GREEN : GREY); if (on) tick(c, q, 0.2925, 0.04); else ring(c, q, 0.2925, 0.036, 0.008, GREY); }
};
/** A web page building itself, with something in the picture slot. */
const page = (button: string, pic: (c: Ctx, x: number, y: number, t: number) => void, tint: string): Draw => (c, g, t, k) => {
  windowFrame(c, -0.44, -0.37, 0.88, 0.75, GREY, C.paper);
  disc(c, -0.385, -0.285, 0.018, k.line); for (let i = 0; i < 3; i++) rect(c, 0.12 + i * 0.09, -0.292, 0.065, 0.015, 0.006, GREY);
  const grow = (n: number) => part(g, n, 6);
  rect(c, -0.4, -0.2, 0.36 * grow(0), 0.052, 0.012, k.ink); rect(c, -0.4, -0.13, 0.28 * grow(0.6), 0.052, 0.012, k.ink);
  rect(c, -0.4, -0.05, 0.33 * grow(1.2), 0.017, 0.006, GREY); rect(c, -0.4, -0.02, 0.26 * grow(1.6), 0.017, 0.006, GREY);
  const b = grow(2.4); if (b > 0.02) { c.save(); c.translate(-0.24, 0.065); c.scale(b, b); pill(c, button, 0, 0, 0.32, 0.085, k.line, C.paper); c.restore(); }
  const q = grow(3); c.save(); c.translate(0.2, -0.05); c.scale(q, q); rect(c, -0.19, -0.175, 0.38, 0.34, 0.03, tint); pic(c, 0, 0, t); c.restore();
  for (let i = 0; i < 3; i++) { const v = grow(4 + i * 0.5); rect(c, -0.4 + i * 0.274, 0.165 + (1 - v) * 0.04, 0.25, 0.17 * v, 0.02, PALE); if (v > 0.9) { disc(c, -0.355 + i * 0.274, 0.21, 0.02, [GOLD, k.line, GREEN][i]); rect(c, -0.37 + i * 0.274, 0.253, 0.17, 0.014, 0.005, '#B9C3D6'); rect(c, -0.37 + i * 0.274, 0.282, 0.12, 0.012, 0.005, GREY); } }
};
/** Short searches are taken; the longer one is open. */
const niche = (short: string, long: string): Draw => (c, g, _t, k) => {
  const pillAt = (s: string, y: number, w: number, on: boolean) => { rect(c, -w / 2, y - 0.075, w, 0.15, 0.075, on ? C.paper : 'rgba(255,255,255,.28)'); logo(c, 'google', -w / 2 + 0.08, y, 0.075); type(c, s, -w / 2 + 0.14, y + 0.028, 0.077, on ? k.ink : C.paper, 'left', 0); };
  pillAt(short, -0.24, 0.62, false); pill(c, 'TAKEN', 0.3, -0.33, 0.2, 0.08, '#E5484D', C.paper);
  const w = mix(0.5, 1.02, g), y = 0.07; c.save(); c.beginPath(); c.roundRect(-w / 2, y - 0.1, w, 0.2, 0.09); c.clip(); rect(c, -w / 2, y - 0.085, w, 0.17, 0.085, GOLD); logo(c, 'google', -w / 2 + 0.085, y, 0.08); type(c, long, -w / 2 + 0.15, y + 0.028, 0.077, k.ink, 'left', 0); c.restore();
  const p = part(g, 3, 4); if (p) { tick(c, 0, 0.3, 0.085 * p); }
};
/** A few chosen companies in a crowd of them. */
const accounts: Draw = (c, g, t, k) => {
  const chosen = [6, 9, 13];
  for (let i = 0; i < 20; i++) {
    const x = -0.44 + (i % 5) * 0.22, y = -0.33 + Math.floor(i / 5) * 0.225, n = chosen.indexOf(i), on = n >= 0 && g * 5 > n + 1, h = 0.13 + hash(i) * 0.03, w = 0.1;
    if (on) ring(c, x, y, 0.105 + Math.sin(t * 2 + i) * 0.003, 0.014, GOLD);
    rect(c, x - w / 2, y - h / 2, w, h, 0.008, on ? C.paper : 'rgba(255,255,255,.22)');
    for (let r = 0; r < 3; r++) for (let q = 0; q < 2; q++) rect(c, x - 0.032 + q * 0.037, y - h / 2 + 0.02 + r * 0.037, 0.026, 0.022, 0.003, on ? k.line : 'rgba(255,255,255,.25)');
  }
};
const enroll: Draw = (c, g, t, k) => {
  metric(c, '132', 'WORKFLOWS SIMPLIFIED', k.on, k.soft);
  ([['ENROLL', -0.225, GREEN], ['UNENROLL', 0.225, '#FF8A3D']] as const).forEach(([label, x, dot], s) => {
    card(c, x - 0.205, 0.03, 0.41, 0.37); logo(c, 'hubspot', x - 0.15, 0.09, 0.06); type(c, label, x - 0.105, 0.112, 0.062, k.ink, 'left', 0);
    for (let i = 0; i < 3; i++) { const y = 0.19 + i * 0.077, on = g * 5 > i + 1 + s * 0.5; person(c, x - 0.145, y, 0.03, i + 30 + s * 5, t, PALE); rect(c, x - 0.1, y - 0.008, 0.12, 0.016, 0.006, GREY); rect(c, x + 0.06, y - 0.022, 0.105, 0.044, 0.022, on ? dot : GREY); disc(c, on === !s ? x + 0.142 : x + 0.083, y, 0.017, C.paper); }
  });
};
const phases: Draw = (c, g, t, k) => {
  card(c, -0.46, -0.31, 0.92, 0.62);
  const at = (i: number) => -0.33 + i * 0.22; line(c, [[at(0), -0.1], [at(3), -0.1]], 0.016, GREY); line(c, [[at(0), -0.1], [mix(at(0), at(3), g), -0.1]], 0.016, GREEN);
  for (let i = 0; i < 4; i++) { const on = g * 3.05 >= i; if (on) tick(c, at(i), -0.1, 0.055); else { disc(c, at(i), -0.1, 0.055, C.paper); ring(c, at(i), -0.1, 0.05, 0.01, GREY); } type(c, String(i + 1), at(i), -0.19, 0.09, k.ink, 'center', 0); }
  for (let i = 0; i < 3; i++) { const y = 0.045 + i * 0.075, u = (t * 0.12 + i * 0.3) % 1; rect(c, -0.38, y, 0.76, 0.045, 0.022, PALE); c.save(); c.beginPath(); c.roundRect(-0.38, y, 0.76, 0.045, 0.022); c.clip(); for (let q = -1; q < 5; q++) rect(c, -0.38 + (q + u) * 0.19, y + 0.008, 0.11, 0.029, 0.014, [k.line, GOLD, '#FF8A3D'][i]); c.restore(); }
};
const guide: Draw = (c, g, _t, k) => {
  c.save(); c.rotate(-0.07); card(c, -0.33, -0.36, 0.5, 0.68, GOLD); c.restore(); c.save(); c.rotate(0.04); card(c, -0.21, -0.36, 0.52, 0.7);
  type(c, 'HOW IT WORKS', -0.165, -0.255, 0.078, k.ink, 'left', 0); rect(c, -0.165, -0.225, 0.43, 0.01, 0.004, k.line);
  for (let i = 0; i < 5; i++) { const y = -0.15 + i * 0.09, on = g * 6 > i + 1; if (on) tick(c, -0.14, y, 0.028); else ring(c, -0.14, y, 0.025, 0.006, GREY); rect(c, -0.09, y - 0.018, 0.24 + hash(i + 2) * 0.1, 0.016, 0.006, '#9FA8BD'); rect(c, -0.09, y + 0.008, 0.16 + hash(i + 6) * 0.1, 0.012, 0.005, GREY); } c.restore();
};
const inbox: Draw = (c, g, t, k) => {
  metric(c, '80%', 'BETTER EMAIL DELIVERY', k.on, k.soft);
  const mail = (x: number, y: number, s: number) => { rect(c, x - s / 2, y - s * 0.33, s, s * 0.66, s * 0.07, C.paper); line(c, [[x - s * 0.42, y - s * 0.25], [x, y + s * 0.07], [x + s * 0.42, y - s * 0.25]], s * 0.05, k.line); };
  for (let i = 0; i < 4; i++) { const u = (t * 0.16 + i / 4) % 1, x = mix(-0.62, -0.02, u), y = 0.2 - Math.sin(u * Math.PI) * 0.12; c.globalAlpha = Math.min(1, (1 - u) * 5) * g; mail(x, y, 0.13); c.globalAlpha = 1; }
  poly(c, [[-0.03, 0.2], [0.06, 0.09], [0.4, 0.09], [0.49, 0.2]], '#7A1546'); rect(c, -0.03, 0.19, 0.52, 0.22, 0.03, k.ink); mail(0.23, 0.19, 0.2); rect(c, -0.03, 0.245, 0.52, 0.165, 0.03, k.ink); tick(c, 0.23, 0.325, 0.05);
};
const flow: Draw = (c, g, t, k) => {
  card(c, -0.13, -0.41, 0.26, 0.13); logo(c, 'hubspot', -0.075, -0.345, 0.06); type(c, 'START', -0.03, -0.322, 0.062, k.ink, 'left', 0);
  ([-0.36, 0, 0.36]).forEach((x, i) => {
    const p = part(g, i, 4); wire(c, [0, -0.28], [x, -0.12], t, k.ink, C.paper, i); c.save(); c.translate(x, 0); c.scale(p, p);
    card(c, -0.155, -0.12, 0.31, 0.47); person(c, 0, -0.035, 0.065, 40 + i, t, PALE); type(c, ['BUYER A', 'BUYER B', 'BUYER C'][i], 0, 0.092, 0.057, k.ink, 'center', 0);
    for (let q = 0; q < 3; q++) { rect(c, -0.12, 0.125 + q * 0.067, 0.24, 0.052, 0.014, PALE); rect(c, -0.1, 0.143 + q * 0.067, 0.11, 0.014, 0.005, '#9FA8BD'); if (g * 6 > q + i + 1) tick(c, 0.088, 0.151 + q * 0.067, 0.018); } c.restore();
  });
};
const dash: Draw = (c, g, t, k) => {
  windowFrame(c, -0.46, -0.36, 0.92, 0.73, GREY, C.paper); logo(c, 'databox', -0.395, -0.265, 0.07); type(c, 'CAMPAIGNS', -0.345, -0.243, 0.065, k.ink, 'left', 0); disc(c, 0.3, -0.265, 0.014 + Math.sin(t * 4) * 0.003, '#E5484D'); type(c, 'LIVE', 0.325, -0.247, 0.05, k.ink, 'left', 0);
  rect(c, -0.42, -0.2, 0.54, 0.53, 0.02, PALE); bars(c, -0.385, 0.295, 0.48, 0.4, 7, g, k.line);
  rect(c, 0.15, -0.2, 0.27, 0.255, 0.02, PALE); c.lineCap = 'round'; for (const [v, q] of [[1, GREY], [0.78 * g, GREEN]] as const) { c.strokeStyle = q; c.lineWidth = 0.032; c.beginPath(); c.arc(0.285, -0.035, 0.08, Math.PI, Math.PI + Math.PI * Math.max(0.01, v)); c.stroke(); }
  rect(c, 0.15, 0.085, 0.27, 0.245, 0.02, PALE); line(c, [0, 1, 2, 3, 4].map((i) => [0.18 + i * 0.052 * g, 0.28 - [0, 0.05, 0.035, 0.1, 0.14][i] * g]), 0.014, '#FF6B1F');
};
const survey: Draw = (c, g, t, k) => {
  metric(c, '88%', 'LESS VOLUNTARY CHURN', k.on, k.soft);
  person(c, -0.4, 0.21, 0.09, 24, t); rect(c, -0.28, 0.02, 0.44, 0.38, 0.03, C.paper); poly(c, [[-0.27, 0.17], [-0.32, 0.21], [-0.27, 0.24]], C.paper);
  type(c, 'WHY ARE YOU LEAVING?', -0.25, 0.086, 0.044, k.ink, 'left', 0);
  for (let i = 0; i < 3; i++) { const y = 0.15 + i * 0.077, on = i === 1 && g > 0.4; rect(c, -0.25, y - 0.029, 0.38, 0.06, 0.03, on ? k.line : PALE); if (on) tick(c, -0.215, y, 0.02, GREEN); else ring(c, -0.215, y, 0.017, 0.005, '#9FA8BD'); rect(c, -0.18, y - 0.008, 0.15 + hash(i) * 0.1, 0.016, 0.006, on ? C.paper : '#9FA8BD'); }
  const p = part(g, 2.6, 3.4); c.save(); c.translate(0.355, 0.2); c.rotate(0.1); c.scale(p, p); rect(c, -0.13, -0.09, 0.26, 0.18, 0.025, GOLD); disc(c, -0.13, 0, 0.025, k.rings[3]); disc(c, 0.13, 0, 0.025, k.rings[3]); type(c, 'YOUR', 0, -0.012, 0.07, k.ink, 'center', 0); type(c, 'OFFER', 0, 0.055, 0.07, k.ink, 'center', 0); c.restore();
};
const yearly: Draw = (c, g, _t, k) => {
  metric(c, '52%', 'MORE RETENTION', k.on, k.soft);
  rect(c, -0.42, 0.01, 0.84, 0.15, 0.075, k.ink); rect(c, mix(-0.405, 0.005, g), 0.025, 0.4, 0.12, 0.06, GOLD);
  type(c, 'MONTHLY', -0.205, 0.113, 0.083, g < 0.5 ? k.ink : C.paper, 'center', 0); type(c, 'YEARLY', 0.205, 0.113, 0.083, g < 0.5 ? C.paper : k.ink, 'center', 0);
  for (let i = 0; i < 12; i++) { const x = -0.367 + (i % 6) * 0.147, y = 0.245 + Math.floor(i / 6) * 0.125, on = i === 0 || g * 14 > i + 2; rect(c, x - 0.06, y - 0.05, 0.12, 0.1, 0.018, on ? C.paper : 'rgba(255,255,255,.2)'); if (on) tick(c, x, y, 0.027); }
};
const back: Draw = (c, g, t, k) => {
  metric(c, '23%', 'OF PAST CUSTOMERS CAME BACK', k.on, k.soft);
  rect(c, 0.12, 0.02, 0.3, 0.39, 0.03, k.ink); rect(c, 0.145, 0.045, 0.25, 0.365, 0.018, '#7CF2E0'); poly(c, [[0.145, 0.045], [0.22, 0.085], [0.22, 0.435], [0.145, 0.41]], GOLD); disc(c, 0.2, 0.26, 0.011, k.ink); line(c, [[-0.5, 0.415], [0.5, 0.415]], 0.01, k.on);
  for (let i = 0; i < 4; i++) { const u = (t * 0.07 + i / 4) % 1, x = mix(-0.6, 0.31, u), y = 0.33 - Math.abs(Math.sin(u * 16)) * 0.018; c.globalAlpha = clamp01((1 - u) * 6) * clamp01(u * 8) * g; person(c, x, y, 0.075, i + 50, t); c.globalAlpha = 1; }
};
const event: Draw = (c, g, t, k) => {
  metric(c, '25%', 'MORE EVENT LEADS CONVERTED', k.on, k.soft);
  for (let i = 0; i < 3; i++) { const x = -0.3 + i * 0.3, r = Math.sin(t * 0.9 + i) * 0.04; c.save(); c.translate(x, -0.03); c.rotate(r); for (const s of [-1, 1]) line(c, [[s * 0.05, 0], [0, 0.085]], 0.014, GOLD); rect(c, -0.12, 0.08, 0.24, 0.35, 0.028, C.paper); rect(c, -0.12, 0.08, 0.24, 0.085, 0.028, k.ink); rect(c, -0.12, 0.13, 0.24, 0.035, 0, k.ink); type(c, 'EVENT', 0, 0.143, 0.058, C.paper, 'center', 0); person(c, 0, 0.245, 0.062, i + 60, t, PALE); rect(c, -0.075, 0.33, 0.15, 0.016, 0.006, k.ink); rect(c, -0.05, 0.357, 0.1, 0.012, 0.005, GREY); if (g * 4 > i + 1) tick(c, 0.095, 0.4, 0.04); c.restore(); }
};
/** Leads put in order by score. */
const score = (heading: string, scores: number[]): Draw => (c, g, t, k) => {
  card(c, -0.44, -0.38, 0.88, 0.76); type(c, heading, -0.39, -0.275, 0.085, k.ink, 'left', 0);
  const from = [2, 0, 3, 1];
  scores.forEach((s, i) => { const y = -0.165 + mix(from[i], i, smooth(clamp01(g * 1.6 - 0.4))) * 0.142, top = i === 0; rect(c, -0.4, y - 0.06, 0.8, 0.12, 0.024, top ? GOLD : PALE); person(c, -0.33, y, 0.046, i + 70, t); rect(c, -0.26, y - 0.022, 0.17, 0.018, 0.007, k.ink); rect(c, -0.26, y + 0.008, 0.11, 0.014, 0.005, '#9FA8BD'); rect(c, -0.05, y - 0.013, 0.26, 0.026, 0.013, C.paper); rect(c, -0.05, y - 0.013, 0.26 * (s / 100) * g, 0.026, 0.013, top ? GREEN : k.line); type(c, String(Math.round(s * g)), 0.36, y + 0.034, 0.092, k.ink, 'right', 0); });
};
const papers: Draw = (c, g, t, k) => {
  metric(c, '2,000+', 'NEW LINKEDIN FOLLOWERS', k.on, k.soft);
  c.save(); c.translate(-0.28, 0.225); c.rotate(-0.06); card(c, -0.13, -0.19, 0.26, 0.37); rect(c, -0.13, -0.19, 0.26, 0.12, 0.028, GOLD); type(c, 'PAPER', 0, -0.107, 0.066, k.ink, 'center', 0); for (let i = 0; i < 5; i++) rect(c, -0.095, -0.035 + i * 0.038, 0.19 - (i % 2) * 0.05, 0.014, 0.005, GREY); c.restore();
  wire(c, [-0.13, 0.22], [0.06, 0.22], t, k.on, GOLD, 0, false); tool(c, 0.15, 0.22, 0.19, 'linkedin');
  for (let i = 0; i < 5; i++) { const p = part(g, i, 5), a = -1.15 + i * 0.575; if (p) person(c, 0.15 + Math.cos(a) * 0.25, 0.22 + Math.sin(a) * 0.19, 0.052 * p, i + 80, t); }
};
const merge: Draw = (c, g, t, k) => {
  metric(c, '266,130', 'UNIQUE CONTACTS', k.on, k.soft);
  for (let i = 0; i < 26; i++) { const u = clamp01(g * 1.5 - hash(i) * 0.5), a = hash(i + 9) * TAU, d = 0.3 + hash(i + 40) * 0.28, x = mix(Math.cos(a) * d, (hash(i + 70) - 0.5) * 0.34, smooth(u)), y = mix(0.22 + Math.sin(a) * 0.17, 0.22 + (hash(i + 90) - 0.5) * 0.16, smooth(u)); c.save(); c.translate(x, y); c.rotate((hash(i + 3) - 0.5) * 1.2 * (1 - u) + (i - 13) * 0.02); rect(c, -0.1, -0.06, 0.2, 0.12, 0.016, ['#FFC4D8', '#FF9CBD', '#F77BA6'][i % 3]); disc(c, -0.06, -0.015, 0.022, 'rgba(142,15,78,.35)'); rect(c, -0.025, -0.03, 0.09, 0.013, 0.005, 'rgba(142,15,78,.35)'); c.restore(); }
  card(c, -0.21, 0.09, 0.42, 0.26); person(c, -0.12, 0.185, 0.058, 84, t, PALE); rect(c, -0.035, 0.145, 0.2, 0.025, 0.008, k.ink); rect(c, -0.035, 0.187, 0.14, 0.016, 0.006, '#9FA8BD'); rect(c, -0.175, 0.275, 0.35, 0.016, 0.006, GREY); rect(c, -0.175, 0.307, 0.25, 0.016, 0.006, GREY); tick(c, 0.2, 0.34, 0.05);
};
/** People sorted into labelled groups. */
const sorted = (labels: string[], fills: string[]): Draw => (c, g, t, k) => {
  const n = labels.length, w = 1 / n;
  labels.forEach((l, i) => { const x = -0.5 + w * (i + 0.5); card(c, x - w * 0.46, -0.37, w * 0.92, 0.74); rect(c, x - w * 0.46, -0.37, w * 0.92, 0.13, 0.028, fills[i]); type(c, l, x, -0.28, 0.076, fills[i] === GOLD ? k.ink : C.paper, 'center', 0); });
  for (let i = 0; i < n * 6; i++) { const col = i % n, r = Math.floor(i / n), p = part(g, i * 0.3, n * 1.9), x = -0.5 + w * (col + 0.5) + (r % 2 ? 1 : -1) * w * 0.2, y = -0.145 + Math.floor(r / 2) * 0.185; person(c, mix(0, x, p), mix(-0.1, y, p), 0.066 * Math.max(0.01, p), i + 90, t, PALE); }
};
const sync: Draw = (c, g, t, k) => {
  const spots = Array.from({ length: 8 }, (_, i): [number, number] => { const a = (i / 8) * TAU + 0.39; return [Math.cos(a) * 0.43, 0.01 + Math.sin(a) * 0.34]; });
  spots.forEach((p, i) => wire(c, [0, 0.01], p, t, 'rgba(255,255,255,.55)', GOLD, i, false));
  spots.forEach(([x, y], i) => { const p = part(g, i * 0.5, 5); c.save(); c.translate(x, y); c.scale(p, p); rect(c, -0.075, -0.035, 0.15, 0.105, 0.012, C.paper); for (let q = 0; q < 5; q++) rect(c, -0.085 + q * 0.034, -0.075, 0.034, 0.055, 0.01, q % 2 ? C.paper : GOLD); rect(c, 0.01, 0.0, 0.04, 0.07, 0.006, k.line); rect(c, -0.055, 0.0, 0.045, 0.035, 0.005, '#8ACDF2'); c.restore(); });
  tool(c, 0, 0.01, 0.23, 'hubspot');
};
/** A phone with the client's ad in the feed. */
const phone = (value: string, label: string, pic: (c: Ctx, x: number, y: number, t: number) => void, tint: string): Draw => (c, g, t, k) => {
  const x = -0.27, y = mix(0.12, 0, g); rect(c, x - 0.18, y - 0.42, 0.36, 0.84, 0.05, k.ink); rect(c, x - 0.16, y - 0.4, 0.32, 0.8, 0.036, C.paper);
  logo(c, 'meta', x - 0.105, y - 0.345, 0.06); rect(c, x - 0.06, y - 0.357, 0.12, 0.018, 0.007, k.ink); rect(c, x - 0.06, y - 0.332, 0.075, 0.012, 0.005, GREY);
  rect(c, x - 0.16, y - 0.295, 0.32, 0.36, 0, tint); pic(c, x, y - 0.115, t);
  const beat = 1 + Math.max(0, Math.sin(t * 3)) * 0.12, h = 0.024 * beat; c.save(); c.translate(x - 0.115, y + 0.112); c.fillStyle = '#E5484D'; c.beginPath(); c.moveTo(0, h); c.bezierCurveTo(-h * 2, -h * 0.4, -h * 0.8, -h * 1.6, 0, -h * 0.5); c.bezierCurveTo(h * 0.8, -h * 1.6, h * 2, -h * 0.4, 0, h); c.fill(); c.restore(); rect(c, x - 0.07, y + 0.103, 0.13, 0.016, 0.006, GREY);
  pill(c, 'SHOP NOW', x, y + 0.2, 0.26, 0.085, k.line, C.paper); rect(c, x - 0.13, y + 0.275, 0.22, 0.016, 0.006, GREY); rect(c, x - 0.13, y + 0.305, 0.16, 0.014, 0.005, GREY);
  type(c, value, 0.22, 0.02, 0.27, k.on, 'center', -1); label.split('|').forEach((s, i) => type(c, s, 0.22, 0.11 + i * 0.078, 0.075, k.soft, 'center', 0));
};
const bundle: Draw = (c, g, t, k) => {
  metric(c, '22%', 'BIGGER ORDERS', k.on, k.soft);
  const x = mix(0.3, 0.2, g); rect(c, -0.44, 0.355, 0.88, 0.065, 0.02, k.ink); jar(c, -x, 0.22, 0.19); jar(c, x, 0.22, 0.19); jar(c, 0, 0.185, 0.245);
  c.save(); c.globalAlpha = g; rect(c, -0.33, 0.19, 0.66, 0.05, 0.004, '#FF7AA0'); for (const s of [-1, 1]) { c.fillStyle = '#E0527E'; c.beginPath(); c.ellipse(s * 0.055, 0.195, 0.062, 0.034, s * 0.45, 0, TAU); c.fill(); } disc(c, 0, 0.212, 0.026, '#FF7AA0'); c.restore();
  pill(c, 'BUNDLE', 0.36, 0.03 + Math.sin(t * 1.5) * 0.004, 0.23, 0.085, GOLD, k.ink);
};
const rank: Draw = (c, g, t, k) => {
  metric(c, 'TOP 5', 'IN THREE WEEKS', k.on, k.soft);
  for (let i = 0; i < 5; i++) { const p = part(g, 4 - i, 5), y = 0.025 + i * 0.082, on = i < 3; rect(c, -0.42 + (1 - p) * 0.1, y - 0.035, 0.84, 0.072, 0.02, on ? C.paper : 'rgba(255,255,255,.35)'); disc(c, -0.375 + (1 - p) * 0.1, y + 0.001, 0.026, on ? GOLD : C.paper); type(c, String(i + 1), -0.375 + (1 - p) * 0.1, y + 0.016, 0.042, k.ink, 'center', 0); rect(c, -0.325, y - 0.016, 0.3 + hash(i) * 0.15, 0.015, 0.005, on ? k.ink : C.paper); rect(c, -0.325, y + 0.008, 0.45 + hash(i + 4) * 0.12, 0.011, 0.004, on ? GREY : 'rgba(255,255,255,.6)'); if (on) robot(c, 0.355, y + 0.004 + Math.sin(t * 2 + i) * 0.002, 0.058); }
};
const parts: Draw = (c, g, t, k) => {
  windowFrame(c, -0.46, -0.36, 0.92, 0.73, GREY, C.paper); rect(c, -0.4, -0.275, 0.8, 0.12, 0.06, PALE); ring(c, -0.335, -0.22, 0.025, 0.011, k.line); line(c, [[-0.317, -0.202], [-0.3, -0.185]], 0.012, k.line);
  const s = 'WHEELS FOR MY CAR'; type(c, s.slice(0, Math.ceil(s.length * clamp01(g * 1.8))), -0.265, -0.188, 0.08, k.ink, 'left', 0);
  for (let i = 0; i < 3; i++) { const p = part(g, 2.5 + i * 0.5, 4), x = -0.27 + i * 0.27; c.save(); c.translate(x, 0.1); c.scale(p, p); rect(c, -0.12, -0.2, 0.24, 0.41, 0.026, i === 1 ? GOLD : PALE); wheel(c, 0, -0.07, 0.088, t + i); rect(c, -0.08, 0.055, 0.16, 0.018, 0.007, k.ink); pill(c, 'ADD', 0, 0.143, 0.15, 0.07, k.line, C.paper); c.restore(); }
};
const choose: Draw = (c, g, t, k) => {
  const box = (x: number, label: string, on: boolean) => { const s = on ? mix(0.9, 1.1, g) : mix(1, 0.88, g); c.save(); c.translate(x, 0); c.scale(s, s); card(c, -0.2, -0.27, 0.4, 0.54); rect(c, -0.165, -0.23, 0.33, 0.24, 0.018, on ? '#FFD8BF' : PALE); if (on) { disc(c, 0, -0.08, 0.062, '#FF8A5C'); poly(c, [[-0.165, 0.01], [-0.165, -0.03], [-0.06, -0.085], [0.05, -0.02], [0.165, -0.07], [0.165, 0.01]], k.line); } else { rect(c, -0.1, -0.16, 0.2, 0.02, 0.007, '#B9C3D6'); rect(c, -0.1, -0.12, 0.14, 0.02, 0.007, '#B9C3D6'); rect(c, -0.1, -0.08, 0.17, 0.02, 0.007, '#B9C3D6'); } type(c, label, 0, 0.115, 0.078, k.ink, 'center', 0); if (on) { const p = part(g, 2, 3); tick(c, 0, 0.195, 0.048 * Math.max(0.01, p)); } c.restore(); };
  box(-0.27, 'WORDPRESS', false); box(0.25, 'WEBFLOW', true);
  disc(c, -0.03, 0, 0.055, k.ink); type(c, 'OR', -0.03, 0.02, 0.058, C.paper, 'center', 0); void t;
};
const copies: Draw = (c, g, _t, k) => {
  const sheet = (x: number, y: number, s: number, tint: string) => { c.save(); c.translate(x, y); c.scale(s, s); card(c, -0.15, -0.19, 0.3, 0.38); rect(c, -0.12, -0.16, 0.24, 0.15, 0.014, tint); rect(c, -0.12, 0.02, 0.2, 0.024, 0.008, k.ink); rect(c, -0.12, 0.062, 0.24, 0.014, 0.005, GREY); rect(c, -0.12, 0.09, 0.17, 0.014, 0.005, GREY); rect(c, -0.12, 0.125, 0.1, 0.034, 0.017, k.line); c.restore(); };
  const tints = ['#FFC6AB', '#FF9CB8', '#8ACDF2', '#B9F04A', GOLD, '#A98BFF'];
  for (let i = 0; i < 6; i++) { const p = part(g, i * 0.6, 4.6), x = 0.02 + (i % 3) * 0.225, y = -0.16 + Math.floor(i / 3) * 0.33; sheet(mix(-0.34, x, p), mix(0, y, p), mix(0.5, 0.68, p), tints[i]); }
  sheet(-0.34, 0, 1.1, '#FF8A5C'); pill(c, 'TEMPLATE', -0.34, -0.27, 0.29, 0.085, k.ink, C.paper);
};
const week: Draw = (c, g, t, k) => {
  metric(c, '17 PAGES', 'IN ONE WEEK', k.on, k.soft);
  card(c, -0.5, 0.03, 1, 0.36); rect(c, -0.5, 0.03, 1, 0.085, 0.028, k.line);
  for (let i = 0; i < 7; i++) { const x = -0.417 + i * 0.139; type(c, 'MTWTFSS'[i], x, 0.095, 0.064, C.paper, 'center', 0); const on = g * 8 > i + 0.8; rect(c, x - 0.058, 0.145, 0.116, 0.21, 0.016, on ? '#FFE3D3' : PALE); if (on) { for (let q = 0; q < (i < 3 ? 3 : 2); q++) rect(c, x - 0.035 + q * 0.008, 0.17 + q * 0.03, 0.055, 0.07, 0.006, ['#FF8A5C', '#FF9CB8', k.line][q]); tick(c, x, 0.32, 0.022); } } void t;
};
const connect: Draw = (c, g, t, k) => {
  wire(c, [-0.34, 0], [0, 0], t, k.ink, '#FF6A3D', 0, false); wire(c, [0, 0], [0.34, 0], t, k.ink, '#FF6A3D', 1, false);
  const x = mix(0.2, 0.36, g); card(c, -x - 0.16, -0.19, 0.32, 0.38); person(c, -x - 0.055, -0.045, 0.072, 33, t, PALE); person(c, -x + 0.06, -0.045, 0.072, 36, t, PALE); type(c, 'REFERRALS', -x, 0.125, 0.069, k.ink, 'center', 0);
  card(c, x - 0.16, -0.19, 0.32, 0.38); const r = Math.sin(t * 14) * 0.06 * (Math.sin(t * 1.4) > 0.3 ? 1 : 0); c.save(); c.translate(x, -0.05); c.rotate(r - 0.5); rect(c, -0.1, -0.028, 0.2, 0.05, 0.025, '#2F62FF'); rect(c, -0.1, -0.02, 0.062, 0.085, 0.02, '#2F62FF'); rect(c, 0.038, -0.02, 0.062, 0.085, 0.02, '#2F62FF'); c.restore(); type(c, 'PHONE', x, 0.125, 0.069, k.ink, 'center', 0);
  tool(c, 0, 0, 0.2, 'zapier');
};

const chart = (c: Ctx, x: number, y: number) => { [0.07, 0.11, 0.15, 0.22].forEach((h, i) => rect(c, x - 0.13 + i * 0.067, y + 0.11 - h, 0.052, h, 0.01, i === 3 ? GOLD : '#07806F')); };
export const STEPS: Record<string, Scene> = {
  '100ms-seo': step('100ms', growth('400%', 'MORE UNBRANDED TRAFFIC', undefined, 'LIVE VIDEO')), '100ms-ads': step('100ms', ad('100MS')), '100ms-team': step('100ms', team),
  'alli-spend': step('alli-ai', growth('$25K', 'A MONTH ON GOOGLE ADS', 'ads')), 'alli-site': step('alli-ai', page('BOOK A DEMO', chart, '#DDF7E9')), 'alli-seo': step('alli-ai', growth('377%', 'MORE ORGANIC TRAFFIC', 'google')),
  'mage-ads': step('mage-data', ad('MAGE DATA')), 'mage-seo': step('mage-data', niche('DATA SECURITY', 'DATA SECURITY FOR BANKS')), 'mage-accounts': step('mage-data', accounts),
  'inmobi-two': step('inmobi', enroll), 'inmobi-phases': step('inmobi', phases), 'inmobi-guide': step('inmobi', guide),
  'scoop-inbox': step('scoop-solar', inbox), 'scoop-flow': step('scoop-solar', flow), 'scoop-dash': step('scoop-solar', dash),
  'lambda-survey': step('lambdatest', survey), 'lambda-yearly': step('lambdatest', yearly), 'lambda-back': step('lambdatest', back),
  'vault-event': step('vaultree', event), 'vault-score': step('vaultree', score('LEAD SCORE', [92, 71, 48, 23])), 'vault-social': step('vaultree', papers),
  'kwik-merge': step('kwik-kopy-australia', merge), 'kwik-status': step('kwik-kopy-australia', sorted(['ACTIVE', 'LAPSED', 'INACTIVE'], [GREEN, GOLD, '#7B8296'])), 'kwik-sync': step('kwik-kopy-australia', sync),
  'leaf-shop': step('the-good-leaf', page('BUY NOW', (c, x, y) => jar(c, x, y, 0.2), '#DDF1B2')), 'leaf-ads': step('the-good-leaf', phone('4.4X', 'RETURN ON|AD SPEND', (c, x, y) => jar(c, x, y, 0.19), '#DDF1B2')), 'leaf-bundle': step('the-good-leaf', bundle),
  'outo-site': step('outomated', page('TRY IT', (c, x, y) => robot(c, x, y, 0.26), '#A8E6F5')), 'outo-rank': step('outomated', rank), 'outo-ads': step('outomated', ad('OUTOMATED')),
  'north-ads': step('northern-performance', phone('3.7X', 'RETURN ON|AD SPEND', (c, x, y, t) => wheel(c, x, y, 0.13, t), '#FFC9B8')), 'north-scale': step('northern-performance', growth('$50K', 'A MONTH ON SOCIAL ADS', 'meta')), 'north-search': step('northern-performance', parts),
  'yoga-choose': step('anandhamaya-yoga-studio', choose), 'yoga-copy': step('anandhamaya-yoga-studio', copies), 'yoga-week': step('anandhamaya-yoga-studio', week),
  'lock-connect': step('lockall', connect), 'lock-sort': step('lockall', sorted(['BUSINESS', 'CONSUMER'], ['#2F62FF', '#C2410C'])), 'lock-score': step('lockall', score('CALL FIRST', [73, 58, 37, 16])),
};
