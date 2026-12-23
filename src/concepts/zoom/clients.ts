import { TAU, view, type Ctx, type Scene } from './engine';
import { clamp01, mix, smooth } from '../scroll';
import { C, disc, glow, hash, line, poly, rect, ring, stars, tile, type } from './draw';
import { metric, windowFrame } from './stack';

/** Artwork for the case studies that are not part of the homepage lap. Same size and layout as those scenes. */
const NONE = { x: 0, y: 0, s: 0.01, r: 0 };
const GOLD = '#FFD34D';
const grown = (f: number, from = -0.7) => smooth(clamp01((f - from) / -from));
function tick(c: Ctx, x: number, y: number, r: number, fill: string, ink: string = C.paper) { disc(c, x, y, r, fill); line(c, [[x - r * 0.42, y + r * 0.02], [x - r * 0.1, y + r * 0.36], [x + r * 0.45, y - r * 0.32]], r * 0.24, ink); }
function leaf(c: Ctx, x: number, y: number, len: number, rot: number, fill: string, vein: string) {
  c.save(); c.translate(x, y); c.rotate(rot); c.fillStyle = fill; c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(len * 0.3, -len * 0.42, len * 0.8, -len * 0.3, len, 0); c.bezierCurveTo(len * 0.8, len * 0.3, len * 0.3, len * 0.42, 0, 0); c.fill();
  line(c, [[len * 0.08, 0], [len * 0.82, 0]], len * 0.035, vein); c.restore();
}

/** Users who left come back around to the product. */
const lambdatest: Scene = {
  bg: '#1B1266', portal: NONE,
  draw(c, f, t) {
    glow(c, 0, 0.2, [[0.94, '#291C8C'], [0.66, '#3E2CC4'], [0.42, '#6A4BFF']]); stars(c, t, 21, '#C9BEFF', 26);
    metric(c, '68%', 'MORE RETENTION', C.paper, '#7CF2E0');
    const cy = 0.225, r = 0.275, turn = t * 0.12 + (1 - grown(f)) * 2;
    c.lineCap = 'round'; c.strokeStyle = '#7CF2E0'; c.lineWidth = 0.014;
    for (const s of [0, Math.PI]) { c.beginPath(); c.ellipse(0, cy, r * 1.5, r * 0.64, 0, s + 0.35, s + 2.75); c.stroke(); }
    windowFrame(c, -0.225, 0.05, 0.45, 0.33, '#D9D2FF', C.paper);
    rect(c, -0.195, 0.115, 0.19, 0.024, 0.008, '#3E2CC4'); rect(c, -0.195, 0.152, 0.15, 0.012, 0.005, '#CFC8F0'); rect(c, -0.195, 0.176, 0.17, 0.012, 0.005, '#CFC8F0'); rect(c, -0.195, 0.215, 0.1, 0.04, 0.02, '#FF6A3D'); tick(c, 0.105, 0.215, 0.075, '#12C9A8');
    [C.sky, '#FF7AB8', GOLD, '#B9F04A', '#FF9C4A'].forEach((bg, i) => { const a = turn + (i / 5) * TAU, x = Math.cos(a) * r * 1.5, y = cy + Math.sin(a) * r * 0.64, s = 0.062; disc(c, x, y, s, C.paper); c.save(); c.beginPath(); c.arc(x, y, s - 0.008, 0, TAU); c.clip(); tile(c, x, y, s * 2.1, i + 71, t, bg); c.restore(); });
  },
};

/** A tree that grows locks: encrypted data, still alive and useful. */
const vaultree: Scene = {
  bg: '#04303B', portal: NONE,
  draw(c, f, t) {
    glow(c, 0, 0.16, [[0.94, '#064552'], [0.66, '#0A6470'], [0.42, '#13929A']]); stars(c, t, 22, '#A8F5EC', 24);
    metric(c, '40%', 'MORE MQLS', C.paper, GOLD);
    c.fillStyle = '#032630'; c.beginPath(); c.moveTo(-1.3, 0.46); c.quadraticCurveTo(0, 0.38, 1.3, 0.46); c.lineTo(1.3, 1.4); c.lineTo(-1.3, 1.4); c.fill();
    c.fillStyle = '#5A2B4F'; c.beginPath(); c.moveTo(-0.055, 0.45); c.quadraticCurveTo(-0.028, 0.34, -0.03, 0.2); c.lineTo(0.03, 0.2); c.quadraticCurveTo(0.028, 0.34, 0.055, 0.45); c.fill();
    const g = grown(f);
    ([[-0.21, 0.19, 0.105], [0.21, 0.19, 0.105], [-0.1, 0.115, 0.125], [0.1, 0.115, 0.125], [0, 0.18, 0.14]] as const).forEach(([x, y, r], i) => disc(c, x * g, mix(0.25, y, g) + Math.sin(t + i) * 0.002, r * g, i < 2 ? '#1FAE7A' : i < 4 ? '#2BCB8B' : '#46E0A0'));
    ([[-0.235, 0.18], [-0.13, 0.08], [-0.095, 0.215], [0.005, 0.1], [0.115, 0.2], [0.12, 0.07], [0.235, 0.185]] as const).forEach(([x, y], i) => {
      const p = clamp01(g * 4 - i * 0.4), sway = Math.sin(t * 1.4 + i) * 0.06; if (!p) return;
      c.save(); c.translate(x, y); c.rotate(sway); c.scale(p, p); c.strokeStyle = C.paper; c.lineWidth = 0.009; c.beginPath(); c.arc(0, 0.004, 0.017, Math.PI, 0); c.stroke(); rect(c, -0.028, 0.004, 0.056, 0.045, 0.01, GOLD); disc(c, 0, 0.022, 0.007, '#5A2B4F'); rect(c, -0.0025, 0.022, 0.005, 0.015, 0.002, '#5A2B4F'); c.restore();
    });
  },
};

/** A pile of copies that settles into one clean record. */
const kwik: Scene = {
  bg: '#8E0F4E', portal: NONE,
  draw(c, f, t) {
    glow(c, 0, 0.18, [[0.94, '#B0165C'], [0.66, '#CC2468'], [0.42, '#FF5D8F']]);
    metric(c, '88%', 'LESS DUPLICATE DATA', C.paper, '#FFE27A');
    const spread = mix(1.25, 0.8, grown(f));
    for (let i = 6; i > 0; i--) { const s = i % 2 ? 1 : -1, k = Math.ceil(i / 2); c.save(); c.translate(s * k * 0.115 * spread, 0.235 + k * 0.012 + Math.sin(t * 0.9 + i) * 0.003); c.rotate(s * k * 0.12 * spread); rect(c, -0.125, -0.165, 0.25, 0.33, 0.02, ['#FFC4D8', '#FF9CBD', '#F77BA6'][k - 1]); disc(c, -0.06, -0.1, 0.028, 'rgba(142,15,78,.28)'); for (let n = 0; n < 4; n++) rect(c, -0.09, -0.04 + n * 0.038, 0.17 - (n % 2) * 0.05, 0.014, 0.006, 'rgba(142,15,78,.22)'); c.restore(); }
    rect(c, -0.145, 0.048, 0.29, 0.385, 0.024, 'rgba(90,0,45,.3)'); rect(c, -0.145, 0.036, 0.29, 0.385, 0.024, C.paper);
    c.save(); c.beginPath(); c.arc(-0.075, 0.107, 0.042, 0, TAU); c.clip(); tile(c, -0.075, 0.107, 0.09, 83, t, C.sky); c.restore();
    rect(c, -0.018, 0.084, 0.125, 0.02, 0.007, '#8E0F4E'); rect(c, -0.018, 0.114, 0.085, 0.013, 0.005, '#F0B6CB');
    for (let i = 0; i < 4; i++) { const y = 0.18 + i * 0.046; rect(c, -0.115, y, 0.05, 0.016, 0.006, '#F0B6CB'); rect(c, -0.05, y, 0.1 + hash(i + 2) * 0.05, 0.016, 0.006, '#DB2A6E'); }
    tick(c, 0.135, 0.41, 0.052, '#12B886');
  },
};

/** Moringa skincare: one jar, many leaves. */
const goodleaf: Scene = {
  bg: '#CFE99B', portal: NONE,
  draw(c, f, t) {
    glow(c, 0, 0.18, [[0.94, '#DDF1B2'], [0.66, '#EAF7CB'], [0.42, '#FFFDEB']]);
    const ink = '#12452F', g = grown(f);
    metric(c, '303%', 'HIGHER CONVERSION', ink, '#2F7D3B');
    for (const s of [-1, 1]) for (const [x0, y0, bend, n] of [[0.1, 0.4, 0.5, 6], [0.13, 0.42, 0.2, 5]] as const) {
      const at = (u: number): [number, number] => [s * (x0 + u * (view.bare ? 0.34 : 0.46)), y0 - u * bend * 0.72 + Math.sin(t * 0.8 + u * 3 + s) * 0.005];
      line(c, Array.from({ length: 9 }, (_, i) => at((i / 8) * g)), 0.007, '#4B8E3A');
      for (let i = 1; i <= n; i++) { const u = i / n; if (u > g) break; const [x, y] = at(u); for (const q of [-1, 1]) leaf(c, x, y, 0.092, (s > 0 ? -0.45 : Math.PI + 0.45) + q * 0.72, q > 0 ? '#5FAE45' : '#3F9142', 'rgba(255,255,255,.35)'); }
    }
    rect(c, -0.13, 0.115, 0.26, 0.3, 0.05, '#F3B34C'); rect(c, 0.06, 0.13, 0.07, 0.27, 0.035, 'rgba(150,80,0,.16)'); rect(c, -0.14, 0.055, 0.28, 0.075, 0.022, ink); rect(c, -0.095, 0.185, 0.19, 0.165, 0.016, '#FFFDEB'); leaf(c, -0.055, 0.29, 0.125, -0.5, '#3F9142', '#EAF7CB');
  },
};

/** A friendly robot working through the test list. */
const outomated: Scene = {
  bg: '#05647D', portal: NONE,
  draw(c, f, t) {
    glow(c, 0, 0.18, [[0.94, '#06708B'], [0.66, '#087F9C'], [0.42, '#2BB8D6']]); stars(c, t, 25, 'rgba(255,255,255,.7)', 20);
    metric(c, '$50K', 'MORE PIPELINE', C.paper, '#063C4D');
    const x = -0.225, ink = '#0B3A4A', bob = Math.sin(t * 1.6) * 0.005;
    line(c, [[x, 0.075 + bob], [x, 0.03 + bob]], 0.012, ink); disc(c, x, 0.028 + bob, 0.019, '#FF6A3D');
    rect(c, x - 0.085, 0.27, 0.17, 0.14, 0.035, '#E3EEF2'); rect(c, x - 0.045, 0.31, 0.09, 0.045, 0.012, '#4CCFE8'); rect(c, x - 0.12, 0.072 + bob, 0.24, 0.175, 0.055, C.paper); rect(c, x - 0.094, 0.1 + bob, 0.188, 0.105, 0.038, ink);
    const blink = Math.sin(t * 0.9) > 0.97 ? 0.15 : 1; for (const e of [-1, 1]) { c.fillStyle = '#7CF2E0'; c.beginPath(); c.ellipse(x + e * 0.042, 0.15 + bob, 0.017, 0.022 * blink, 0, 0, TAU); c.fill(); }
    line(c, [[x + 0.085, 0.31], [x + 0.15, 0.29 + bob * 2]], 0.028, '#E3EEF2');
    windowFrame(c, -0.055, 0.04, 0.42, 0.375, '#CFE6EE', C.paper);
    const done = (clamp01((f + 0.7) / 0.7) * 5) % 6;
    for (let i = 0; i < 5; i++) { const y = 0.113 + i * 0.06; if (i < done) tick(c, -0.012, y + 0.012, 0.02, '#12B886'); else ring(c, -0.012, y + 0.012, 0.017, 0.005, '#BCD3DB'); rect(c, 0.03, y, 0.13 + hash(i + 7) * 0.09, 0.013, 0.005, ink); rect(c, 0.03, y + 0.02, 0.09 + hash(i + 3) * 0.12, 0.009, 0.004, '#C5DAE1'); }
  },
};

/** The gauge that should go down: cost per lead. */
const northern: Scene = {
  bg: '#4A0710', portal: NONE,
  draw(c, f, t) {
    glow(c, 0, 0.3, [[0.98, '#6E0B18'], [0.72, '#A01222'], [0.5, '#D8253A']]);
    metric(c, '81%', 'LOWER COST PER LEAD', C.paper, '#FFC9B8');
    const cy = 0.335, r = 0.285, arc = (a: number, b: number, k: string, w: number) => { c.lineCap = 'butt'; c.strokeStyle = k; c.lineWidth = w; c.beginPath(); c.arc(0, cy, r - 0.045, Math.PI * a, Math.PI * b); c.stroke(); };
    c.fillStyle = '#1D0A12'; c.beginPath(); c.arc(0, cy, r + 0.022, Math.PI * 0.94, Math.PI * 0.06); c.closePath(); c.fill();
    arc(1, 1.3, '#2BCB8B', 0.05); arc(1.31, 1.62, GOLD, 0.05); arc(1.63, 2, '#FF5147', 0.05);
    for (let i = 0; i <= 10; i++) { const a = Math.PI * (1 + i / 10); line(c, [[Math.cos(a) * 0.195, cy + Math.sin(a) * 0.195], [Math.cos(a) * (i % 5 ? 0.18 : 0.165), cy + Math.sin(a) * (i % 5 ? 0.18 : 0.165)]], 0.005, 'rgba(255,255,255,.6)'); }
    const a = Math.PI * (mix(1.9, 1.15, grown(f)) + Math.sin(t * 5) * 0.004), n = a + Math.PI / 2;
    poly(c, [[Math.cos(a) * 0.215, cy + Math.sin(a) * 0.215], [Math.cos(n) * 0.014, cy + Math.sin(n) * 0.014], [-Math.cos(n) * 0.014, cy - Math.sin(n) * 0.014]], C.paper); disc(c, 0, cy, 0.034, C.paper); disc(c, 0, cy, 0.015, '#D8253A');
    if (!view.bare) for (const s of [-1, 1]) { const x = s * 0.52, y = 0.3; disc(c, x, y, 0.14, '#1D0A12'); disc(c, x, y, 0.092, '#E9DDE0'); c.save(); c.translate(x, y); c.rotate(t * 0.35 * -1); for (let i = 0; i < 5; i++) { c.rotate(TAU / 5); rect(c, -0.013, 0.02, 0.026, 0.066, 0.008, '#8E7A81'); } c.restore(); disc(c, x, y, 0.024, '#1D0A12'); }
  },
};

/** Seven days, sunrise to launch. */
const yoga: Scene = {
  bg: '#FFB59A', portal: NONE,
  draw(c, f, t) {
    glow(c, 0, 0.2, [[0.94, '#FFC6AB'], [0.66, '#FFD8BF'], [0.42, '#FFEBD8']]);
    const ink = '#6A1B4D', g = grown(f), cy = 0.23;
    metric(c, '1 WEEK', 'IDEA TO LIVE WEBSITE', ink, '#C23A5C');
    disc(c, 0, cy, 0.19, '#FF8A5C');
    for (let i = 0; i < 7; i++) { const a = Math.PI * (1.02 + (i / 6) * 0.96), x = Math.cos(a) * 0.255, y = cy + Math.sin(a) * 0.255; if (i < g * 7.5) disc(c, x, y, 0.019, ink); else ring(c, x, y, 0.017, 0.005, ink); }
    for (const [s, k] of [[1, '#FF9CB8'], [0.72, '#FF7AA0']] as const) for (let i = -3; i <= 3; i++) { c.save(); c.translate(0, 0.43); c.rotate(-Math.PI / 2 + i * 0.4 * s); leaf(c, 0, 0, 0.23 * s * mix(0.6, 1, g), 0, k, 'rgba(255,255,255,.35)'); c.restore(); }
    const y = 0.16 + Math.sin(t * 1.1) * 0.004; c.lineCap = 'round';
    disc(c, 0, y - 0.052, 0.034, ink); disc(c, 0, y - 0.092, 0.015, ink);
    poly(c, [[-0.05, y + 0.0], [0.05, y + 0.0], [0.034, y + 0.13], [-0.034, y + 0.13]], ink); line(c, [[0, y - 0.02], [0, y]], 0.026, ink);
    for (const s of [-1, 1]) { line(c, [[s * 0.044, y + 0.012], [s * 0.088, y + 0.075], [s * 0.115, y + 0.13]], 0.021, ink); line(c, [[s * 0.02, y + 0.13], [s * 0.12, y + 0.15], [-s * 0.03, y + 0.175]], 0.034, ink); }
  },
};

/** Sorted lockers: every signup in the right place. */
const lockall: Scene = {
  bg: '#F2A900', portal: NONE,
  draw(c, f, t) {
    glow(c, 0, 0.2, [[0.94, '#FFBE1F'], [0.66, '#FFD04A'], [0.42, '#FFE27F']]);
    const ink = '#16205E', g = grown(f);
    metric(c, '90%', 'LESS SALES OUTREACH TIME', ink, '#A34700');
    rect(c, -0.41, 0.025, 0.82, 0.41, 0.026, ink);
    const cols = ['#2F62FF', '#FF6A3D', '#12B8A6', '#7C4DFF', '#FF5D8F'];
    for (let r = 0; r < 2; r++) for (let k = 0; k < 5; k++) {
      const i = r * 5 + k, x = -0.392 + k * 0.158, y = 0.043 + r * 0.19, open = i === 7;
      rect(c, x, y, 0.15, 0.182, 0.012, open ? '#0B1138' : cols[(k + r * 2) % 5]);
      if (open) { rect(c, x + 0.034, y + 0.072, 0.085, 0.085, 0.016, GOLD); c.strokeStyle = GOLD; c.lineWidth = 0.009; c.beginPath(); c.arc(x + 0.076, y + 0.072, 0.022, Math.PI, 0); c.stroke(); poly(c, [[x, y], [x - 0.052 * g, y + 0.016], [x - 0.052 * g, y + 0.198], [x, y + 0.182]], '#4CD9CB'); continue; }
      for (let n = 0; n < 3; n++) rect(c, x + 0.03, y + 0.024 + n * 0.014, 0.05, 0.005, 0.002, 'rgba(255,255,255,.45)');
      type(c, String(i + 1).padStart(2, '0'), x + 0.03, y + 0.155, 0.055, C.paper, 'left', 0);
      disc(c, x + 0.122, y + 0.097, 0.012, clamp01(g * 12 - i) > 0.5 ? '#C9F94F' : 'rgba(255,255,255,.4)');
    }
  },
};

export const CLIENTS: Record<string, Scene> = { lambdatest, vaultree, 'kwik-kopy-australia': kwik, 'the-good-leaf': goodleaf, outomated, 'northern-performance': northern, 'anandhamaya-yoga-studio': yoga, lockall };
