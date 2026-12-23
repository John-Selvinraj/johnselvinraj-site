import { TAU, type Scene, type World } from './engine';
import { clamp01 } from '../scroll';
import { ALLI_ARR, C, disc, hash, line, poly, rect, sticker, strands, tile, type } from './draw';

const cover: Scene = {
  bg: C.red, portal: { x: 0.24, y: 0.232, s: 0.0235, r: 0.5 },
  draw(c, f, t) {
    const { x, y } = this.portal;
    c.save(); c.translate(x, y); c.rotate(t * 0.02 + f * 0.5); c.fillStyle = '#E23720';
    for (let i = 0; i < 24; i++) { c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, 2.4, (i / 24) * TAU, ((i + 0.5) / 24) * TAU); c.fill(); }
    c.restore();
    type(c, 'Solo', -0.385, -0.17, 0.178, C.paper);
    type(c, 'Marketer.', -0.385, -0.028, 0.178, C.paper);
    type(c, 'Agency', -0.385, 0.114, 0.178, C.ink);
    this.portal.x = -0.385 + type(c, 'Results', -0.385, 0.256, 0.178, C.ink) + 0.03;
  },
};

const T = 0.31;
const calls: Scene = {
  bg: C.ink, portal: { x: 0.026, y: 0.004 + T * 0.5, s: 0.0096, r: 0.4 },
  draw(c, _f, t) {
    const bgs = [C.sky, C.pink, C.sun, C.lime, C.red, C.paper];
    for (let gy = -4; gy <= 3; gy++) for (let gx = -4; gx <= 4; gx++) {
      if (gy === -1 && Math.abs(gx) <= 1) continue;
      const i = (gy + 6) * 11 + gx + 5, main = gx === 0 && gy === 0;
      tile(c, gx * T, (gy + 0.5) * T, 0.29, i, t, bgs[Math.floor(hash(i) * 6)], main);
    }
    disc(c, this.portal.x, this.portal.y, 0.0165, C.paper);
    type(c, '348%', 0, -0.105, 0.305, C.paper, 'center');
  },
};

/** Fifteen months of Alli AI's revenue, climbed by its robot. */
const robot: Scene = {
  bg: C.lime, portal: { x: 0.205, y: 0.035, s: 0.047, r: -0.35 },
  draw(c, f, t) {
    disc(c, 0.205, 0.03, 0.56, '#D8EE8A');
    const step = 0.077;
    for (let i = -5; i < 24; i++) {
      const v = i < 0 ? 0 : i > 15 ? 1 + (i - 15) * 0.18 : ALLI_ARR[i];
      const h = 0.05 + v * 0.27, x = -0.79 + i * step, grow = clamp01((f + 1.1) * 2.4 - i * 0.06);
      rect(c, x, 0.47 - h * grow, step * 0.84, 1.2, 0.012, i % 2 ? C.leaf : '#127055');
    }
    const { x, y } = this.portal, bob = Math.sin(t * 2.4) * 0.004;
    // Legs reach the steps, body carries the porthole.
    line(c, [[x - 0.035, y + 0.07], [x - 0.04, 0.206]], 0.022, C.ink); line(c, [[x + 0.035, y + 0.07], [x + 0.04, 0.178]], 0.022, C.ink);
    line(c, [[x - 0.075, y - 0.02], [x - 0.13, y + 0.035]], 0.02, C.ink); line(c, [[x + 0.075, y - 0.02], [x + 0.125, y - 0.09 + bob * 3]], 0.02, C.ink);
    line(c, [[x + 0.125, y - 0.07 + bob * 3], [x + 0.125, y - 0.27 + bob * 3]], 0.01, C.ink);
    poly(c, [[x + 0.129, y - 0.27 + bob * 3], [x + 0.25, y - 0.235 + bob * 6], [x + 0.129, y - 0.19 + bob * 3]], C.red);
    rect(c, x - 0.08, y - 0.075, 0.16, 0.155, 0.035, C.paper);
    rect(c, x - 0.065, y - 0.175 + bob, 0.13, 0.088, 0.03, C.blue);
    for (const e of [-1, 1]) rect(c, x + e * 0.028 - 0.011, y - 0.147 + bob, 0.022, Math.sin(t * 0.8) > 0.98 ? 0.004 : 0.03, 0.01, C.paper);
    line(c, [[x, y - 0.175 + bob], [x, y - 0.21 + bob]], 0.008, C.ink); disc(c, x, y - 0.216 + bob, 0.013, C.red);
    disc(c, x, y, 0.056, C.ink);
    type(c, '156%', -0.4, -0.235, 0.27, C.leaf);
    type(c, 'ARR growth', -0.395, -0.145, 0.085, C.leaf);
  },
};

const goliath: Scene = {
  bg: C.pink, portal: { x: 0.115, y: 0.08, s: 0.036, r: -0.5 },
  draw(c, _f, t) {
    disc(c, 0, -0.05, 0.62, '#FF8DB3');
    rect(c, -1.4, -1.2, 0.98, 1.62, 0.02, C.blue); rect(c, 0.42, -1.2, 0.98, 1.62, 0.02, C.blue); rect(c, -0.8, -1.4, 1.6, 0.98, 0.1, C.blue);
    rect(c, -1.4, 0.28, 1.06, 0.16, 0.07, C.ink); rect(c, 0.36, 0.28, 1.06, 0.16, 0.07, C.ink);
    rect(c, -2, 0.43, 4, 2, 0, C.red);
    type(c, '$1.8M', 0, -0.17, 0.3, C.ink, 'center'); type(c, 'in new ARR', 0, -0.085, 0.085, C.ink, 'center');
    const bob = Math.sin(t * 5) * 0.004, { x, y } = this.portal;
    c.save(); c.translate(-0.07, 0.43 + bob);
    line(c, [[-0.01, -0.13], [-0.045, -0.005]], 0.03, C.ink); line(c, [[0.01, -0.13], [0.05, -0.005]], 0.03, C.ink);
    rect(c, -0.04, -0.23, 0.08, 0.13, 0.03, C.sun);
    line(c, [[-0.03, -0.2], [-0.085, -0.13]], 0.022, '#8D5638'); line(c, [[0.03, -0.205], [0.075, -0.265]], 0.022, '#8D5638');
    disc(c, 0, -0.27, 0.043, C.ink); disc(c, 0.007, -0.262, 0.036, '#8D5638'); disc(c, 0.022, -0.268, 0.005, C.ink);
    c.restore();
    line(c, [[x - 0.036, y + 0.012], [0.005, 0.165 + bob], [x + 0.012, y + 0.038]], 0.007, C.ink);
    c.lineWidth = 0.008;
    for (let i = 0; i < 3; i++) { const a = t * 3 + i * 0.3; c.beginPath(); c.arc(x, y, 0.062 + i * 0.02, a, a + 1.1); c.stroke(); }
  },
};

const threads: Scene = {
  bg: C.ink, portal: { x: 0.02, y: 0.03, s: 0.09, r: -0.6 },
  draw(c, f, t) {
    strands(c, this.portal.x, this.portal.y, 0.092, f, t, [C.pink, C.sun, C.sky, C.red, C.lime]);
    sticker(c, -0.2, -0.27, 0.205, C.paper, -0.12, () => { type(c, '132', 0, 0.045, 0.19, C.ink, 'center'); type(c, 'workflows', 0, 0.105, 0.055, C.ink, 'center'); });
    sticker(c, 0.23, 0.3, 0.165, C.sun, 0.14, () => { type(c, '2', 0, 0.045, 0.2, C.ink, 'center'); type(c, 'left', 0, 0.105, 0.055, C.ink, 'center'); });
  },
};

const solar: Scene = {
  bg: '#FF8A3C', portal: { x: 0, y: 0.015, s: 0.085, r: 0.3 },
  draw(c, f, t) {
    const { x, y } = this.portal;
    c.save(); c.translate(x, y); c.rotate(t * 0.05 + f);
    for (let i = 0; i < 18; i++) { const a = (i / 18) * TAU; poly(c, [[Math.cos(a - 0.09) * 0.15, Math.sin(a - 0.09) * 0.15], [Math.cos(a) * (i % 2 ? 0.225 : 0.255), Math.sin(a) * (i % 2 ? 0.225 : 0.255)], [Math.cos(a + 0.09) * 0.15, Math.sin(a + 0.09) * 0.15]], C.sun); }
    c.restore();
    disc(c, x, y, 0.135, C.sun);
    type(c, '30%', 0, -0.255, 0.27, C.ink, 'center');
    // Ground, with rows of panels turning towards the sun.
    rect(c, -2, 0.2, 4, 2, 0, C.leaf);
    for (let row = 0; row < 4; row++) {
      const yy = 0.225 + row * row * 0.028 + row * 0.055, k = 0.55 + row * 0.33;
      for (let i = -7; i <= 7; i++) {
        const cx = (i + (row % 2) * 0.5) * 0.2 * k, w = 0.085 * k, h = 0.075 * k, lean = -cx * 0.09;
        if (Math.abs(cx) > 1.1) continue;
        line(c, [[cx, yy + h * 0.5], [cx, yy + h * 1.25]], 0.01 * k, C.ink);
        poly(c, [[cx - w + lean, yy], [cx + w + lean, yy], [cx + w * 1.12, yy + h], [cx - w * 1.12, yy + h]], C.blue);
        for (const g of [-0.33, 0.33]) line(c, [[cx + w * g + lean, yy], [cx + w * 1.12 * g, yy + h]], 0.0035 * k, C.sky);
        line(c, [[cx - w * 1.06 + lean / 2, yy + h / 2], [cx + w * 1.06 + lean / 2, yy + h / 2]], 0.0035 * k, C.sky);
      }
    }
    const lx = 0.0;
    rect(c, lx - 0.21, 0.215, 0.42, 0.095, 0.03, C.ink); type(c, 'more pipeline', lx, 0.278, 0.062, C.sun, 'center');
  },
};

const desk: Scene = {
  bg: C.sky, portal: { x: 0, y: -0.02, s: 0.155, r: 0, square: true },
  draw(c, _f, t) {
    rect(c, -2, 0.27, 4, 2, 0, C.blue);
    rect(c, 0.42, -0.6, 0.4, 0.5, 0.02, C.paper); rect(c, 0.44, -0.58, 0.36, 0.46, 0.01, C.sun); disc(c, 0.62, -0.36, 0.1, C.red);
    rect(c, -0.235, -0.24, 0.47, 0.54, 0.035, C.paper); rect(c, -0.235, 0.24, 0.47, 0.06, 0.03, '#C9D6E4'); rect(c, -0.18, -0.2, 0.36, 0.36, 0.024, C.ink);
    rect(c, 0.07, 0.2, 0.11, 0.014, 0.007, C.ink); disc(c, -0.165, 0.207, 0.009, C.leaf);
    rect(c, -0.25, 0.345, 0.5, 0.085, 0.02, C.paper);
    for (let r = 0; r < 3; r++) for (let k = 0; k < 14; k++) rect(c, -0.235 + k * 0.0338, 0.355 + r * 0.023, 0.029, 0.018, 0.004, Math.sin(t * 6 + k * 3.1 + r * 5) > 0.96 ? C.red : '#C9D6E4');
    rect(c, 0.31, 0.2, 0.09, 0.12, 0.018, C.red); c.strokeStyle = C.red; c.lineWidth = 0.018; c.beginPath(); c.arc(0.405, 0.255, 0.03, -1.4, 1.4); c.stroke();
    for (let i = 0; i < 2; i++) line(c, Array.from({ length: 12 }, (_, j) => [0.335 + i * 0.035 + Math.sin(j * 0.7 - t * 2 + i) * 0.009, 0.18 - j * 0.011]), 0.008, C.paper);
    type(c, 'Let’s talk.', 0, -0.32, 0.165, C.ink, 'center');
  },
};

export const original: World = { font: '800 100px "Bricolage Grotesque"', scenes: [cover, calls, robot, goliath, threads, solar, desk] };
