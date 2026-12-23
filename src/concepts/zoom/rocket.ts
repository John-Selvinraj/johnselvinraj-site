import { TAU, type Ctx, type Flight, type Scene, type World } from './engine';
import { clamp01, mix, ramp, smooth } from '../scroll';
import { ALLI_ARR, C, disc, face, hash, line, poly, rect, ring, strands, tile, type } from './draw';

/**
 * Every portal sits dead ahead of the nose, so the zoom reads as flight. The
 * rocket itself is drawn over the scenes, except on the launch pad seen from
 * space, where it belongs to the scene.
 */
const AHEAD = { x: 0, y: -0.02 };
const NOSE = 0.075; // y of the rocket's tip on screen
const NAVY = '#0B1140', CREAM = '#FFF1D6', FIRE = '#FF6B2C';

function stars(c: Ctx, t: number, seed: number, color: string, n = 150) {
  for (let i = 0; i < n; i++) {
    const a = hash(i + seed) * TAU, r = 0.06 + Math.pow(hash(i + seed + 400), 0.7) * 1.15, s = hash(i + seed + 800);
    disc(c, AHEAD.x + Math.cos(a) * r, AHEAD.y + Math.sin(a) * r, (0.0012 + s * s * 0.0042) * (1 + 0.35 * Math.sin(t * 2 + i)), color);
  }
}
const big = (c: Ctx, s: string, sub: string, fill: string, soft: string, size = 0.27) => {
  type(c, s, 0, -0.235, size, fill, 'center', -1); type(c, sub, 0, -0.145, 0.077, soft, 'center', 1);
};

/** Local origin is the nose tip; the full stack is about 0.36 tall. */
function ship(c: Ctx, stage: number, burn: number, t: number) {
  const flame = (x: number, y: number, w: number, l: number) => {
    if (l < 0.004) return;
    const j = 1 + 0.12 * Math.sin(t * 47 + x * 90) + 0.08 * Math.sin(t * 71);
    for (const [k, col] of [[1, FIRE], [0.66, C.sun], [0.34, C.paper]] as const) {
      c.fillStyle = col; c.beginPath(); c.moveTo(x - w * k, y); c.quadraticCurveTo(x - w * k * 1.35, y + l * k * j * 0.5, x, y + l * k * j); c.quadraticCurveTo(x + w * k * 1.35, y + l * k * j * 0.5, x + w * k, y); c.fill();
    }
  };
  if (stage === 0) for (const s of [-1, 1]) booster(c, s * 0.066, 0.17, burn, flame);
  if (stage <= 1) { flame(0, 0.355, 0.028, burn * 0.24); lower(c, 0.19); } else flame(0, 0.178, 0.022, burn * 0.16);
  poly(c, [[-0.036, 0.125], [-0.068, 0.178], [-0.036, 0.17]], C.red); poly(c, [[0.036, 0.125], [0.068, 0.178], [0.036, 0.17]], C.red);
  c.fillStyle = C.paper; c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(0.03, 0.03, 0.041, 0.06, 0.041, 0.1); c.lineTo(0.036, 0.18); c.lineTo(-0.036, 0.18); c.lineTo(-0.041, 0.1); c.bezierCurveTo(-0.041, 0.06, -0.03, 0.03, 0, 0); c.fill();
  c.save(); c.clip(); rect(c, -0.05, 0, 0.1, 0.036, 0, C.red); rect(c, 0.018, 0, 0.05, 0.2, 0, 'rgba(23,18,60,.12)'); c.restore();
  disc(c, 0, 0.088, 0.029, C.ink); c.save(); c.beginPath(); c.arc(0, 0.088, 0.024, 0, TAU); c.clip(); c.translate(0, 0.088); disc(c, 0, 0, 0.03, C.sky); c.scale(0.26, 0.26); face(c, 11, t); c.restore();
}
function booster(c: Ctx, x: number, y: number, burn: number, flame?: (x: number, y: number, w: number, l: number) => void) {
  flame?.(x, y + 0.175, 0.016, burn * 0.17);
  c.fillStyle = CREAM; c.beginPath(); c.moveTo(x, y - 0.03); c.quadraticCurveTo(x + 0.021, y, x + 0.021, y + 0.03); c.lineTo(x + 0.021, y + 0.165); c.lineTo(x - 0.021, y + 0.165); c.lineTo(x - 0.021, y + 0.03); c.quadraticCurveTo(x - 0.021, y, x, y - 0.03); c.fill();
  rect(c, x - 0.021, y + 0.05, 0.042, 0.02, 0, C.red); rect(c, x - 0.015, y + 0.163, 0.03, 0.014, 0.003, C.ink);
}
function lower(c: Ctx, y: number) {
  poly(c, [[-0.04, y + 0.09], [-0.085, y + 0.165], [-0.04, y + 0.15]], C.red); poly(c, [[0.04, y + 0.09], [0.085, y + 0.165], [0.04, y + 0.15]], C.red);
  rect(c, -0.041, y - 0.012, 0.082, 0.165, 0.004, C.paper); rect(c, -0.041, y - 0.012, 0.082, 0.014, 0, C.ink); rect(c, -0.041, y + 0.1, 0.082, 0.018, 0, C.red); rect(c, 0.016, y - 0.012, 0.025, 0.165, 0, 'rgba(23,18,60,.12)'); rect(c, -0.026, y + 0.152, 0.052, 0.016, 0.003, C.ink);
}

const pad: Scene = {
  bg: '#FF9A5A', portal: { ...AHEAD, s: 0.034, r: 0.35 },
  draw(c, f, t) {
    [['#FFAC66', 0.95], ['#FFC078', 0.66], ['#FFD48F', 0.4], ['#FFE6B0', 0.19], ['#FFF0CB', 0.085]].forEach(([k, r]) => disc(c, AHEAD.x, AHEAD.y, r as number, k as string));
    const cloud = (x: number, y: number, s: number, col: string) => { for (const [a, b, r] of [[-0.1, 0.01, 0.045], [-0.04, -0.02, 0.065], [0.04, -0.01, 0.055], [0.1, 0.015, 0.038]]) disc(c, x + a * s, y + b * s, r * s, col); rect(c, x - 0.14 * s, y + 0.01 * s, 0.28 * s, 0.045 * s, 0.022 * s, col); };
    cloud(-0.62 + Math.sin(t * 0.1) * 0.02, -0.12, 1.2, C.paper); cloud(0.64 - Math.sin(t * 0.12) * 0.02, -0.02, 1.4, C.paper); cloud(-0.33, 0.13, 0.7, '#FFF1D6'); cloud(0.36, 0.2, 0.75, '#FFF1D6'); cloud(-0.115, 0.012, 0.22, C.paper); cloud(0.12, -0.05, 0.2, C.paper); cloud(0.07, 0.035, 0.13, C.paper);
    type(c, 'SOLO MARKETER.', 0, -0.262, 0.123, C.ink, 'center', 0); type(c, 'AGENCY RESULTS.', 0, -0.15, 0.123, '#C2281A', 'center', 0);
    // Pad, tower and hills. They fall away the moment you scroll: that is lift-off.
    c.fillStyle = '#C4422F'; c.beginPath(); c.moveTo(-2, 0.42); c.quadraticCurveTo(-0.7, 0.27, 0, 0.43); c.quadraticCurveTo(0.8, 0.28, 2, 0.42); c.lineTo(2, 2); c.lineTo(-2, 2); c.fill();
    rect(c, -2, 0.445, 4, 2, 0, '#5B1430');
    for (const k of [0, 1]) line(c, [[0.135 + k * 0.05, 0.1], [0.135 + k * 0.05, 0.45]], 0.008, C.ink);
    for (let k = 0; k < 7; k++) line(c, [[0.135 + (k % 2) * 0.05, 0.1 + k * 0.05], [0.185 - (k % 2) * 0.05, 0.15 + k * 0.05]], 0.006, C.ink);
    if (f < 0.1) for (const y of [0.17, 0.29]) line(c, [[0.135, y], [0.045 + smooth(f * 14) * 0.08, y]], 0.011, C.ink);
    rect(c, -0.14, 0.437, 0.28, 0.03, 0.006, C.ink);
    if (f < 0) { c.save(); c.translate(0, NOSE); ship(c, 0, 0, t); c.restore(); }
    else for (let i = 0; i < 26; i++) { // exhaust
      const a = clamp01(f * 9), s = i % 2 ? 1 : -1, u = (hash(i) + t * 0.25) % 1; if (a) disc(c, s * u * 0.55 * a, 0.45 - hash(i + 9) * 0.06 * a, (0.02 + u * 0.06) * a, i % 3 ? C.paper : '#FFE0C2');
    }
  },
};

const orbit: Scene = {
  bg: NAVY, portal: { ...AHEAD, s: 0.045, r: -0.4 },
  draw(c, _f, t) {
    stars(c, t, 1, '#9FB2FF');
    disc(c, 0, 1.72, 1.36, '#2E6BE6'); ring(c, 0, 1.72, 1.375, 0.03, 'rgba(120,190,255,.35)');
    for (const [x, y, r] of [[-0.5, 0.66, 0.16], [-0.32, 0.6, 0.1], [0.4, 0.62, 0.15], [0.62, 0.72, 0.14]]) disc(c, x, y, r, '#45C08A');
    // Callers in orbit, talking to each other in real time.
    const sats: [number, number][] = [];
    [[0.34, 0.12, 4, 0.11, 0.06], [0.66, 0.23, 5, 0.17, 0.17]].forEach(([rx, ry, n, size, oy], o) => {
      c.strokeStyle = 'rgba(159,178,255,.4)'; c.lineWidth = 0.003; c.beginPath(); c.ellipse(0, oy, rx, ry, 0, 0, TAU); c.stroke();
      for (let i = 0; i < n; i++) { const a = (i / n) * TAU + t * (o ? -0.05 : 0.09) + 0.5; const x = Math.cos(a) * rx, y = oy + Math.sin(a) * ry; sats.push([x, y]);
        c.save(); c.translate(x, y); c.rotate(Math.sin(a) * 0.12); c.scale(size / 0.17, size / 0.17);
        for (const s of [-1, 1]) { line(c, [[s * 0.05, 0], [s * 0.075, 0]], 0.01, C.paper); rect(c, s * 0.125 - 0.05, -0.034, 0.1, 0.068, 0.006, '#5B83FF'); line(c, [[s * 0.125, -0.034], [s * 0.125, 0.034]], 0.004, NAVY); }
        tile(c, 0, 0, 0.115, i + o * 6 + 30, t, [C.pink, C.sun, C.lime, C.sky, C.red][(i + o) % 5]); c.restore(); }
    });
    sats.forEach(([x, y], i) => { const [a, b] = sats[(i + 3) % sats.length], u = (t * 0.6 + i * 0.3) % 1; disc(c, mix(x, a, u), mix(y, b, u), 0.005, C.sun); });
    disc(c, AHEAD.x, AHEAD.y, 0.056, '#D7DEFF');
    big(c, '348%', 'ARR GROWTH', C.paper, '#9FB2FF');
  },
};

const galaxy: Scene = {
  bg: '#04383C', portal: { ...AHEAD, s: 0.036, r: 0.45 },
  draw(c, f, t) {
    stars(c, t, 2, '#6FC7B4', 110);
    // A crawl of the web: pages as stars, links as lines, revenue as the brightest path.
    const node = (i: number): [number, number] => { const a = i * 2.399 + t * 0.008, r = 0.13 + Math.sqrt(i / 70) * 0.95; return [Math.cos(a) * r, AHEAD.y + Math.sin(a) * r * 0.85]; };
    for (let i = 0; i < 70; i++) { const p = node(i); for (const k of [5, 8]) if (hash(i * k) > 0.35) line(c, [p, node(i + k)], 0.0022, 'rgba(120,224,190,.3)'); }
    for (let i = 0; i < 70; i++) { const p = node(i), pulse = Math.max(0, Math.sin(t * 1.4 - i * 0.35)); disc(c, p[0], p[1], 0.006 + hash(i) * 0.007 + pulse * 0.004, pulse > 0.8 ? C.lime : '#56BFA4'); }
    const reach = clamp01((f + 0.9) * 1.4) * 15, path = ALLI_ARR.map((v, i): [number, number] => [-0.86 + i * (0.86 / 15), 0.4 - v * 0.42]).filter((_, i) => i <= reach);
    if (path.length > 1) line(c, path, 0.009, C.lime);
    path.forEach(([x, y], i) => disc(c, x, y, i % 3 ? 0.009 : 0.014, C.paper));
    for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU + t * 0.1, l = i % 2 ? 0.075 : 0.11; line(c, [[AHEAD.x, AHEAD.y], [AHEAD.x + Math.cos(a) * l, AHEAD.y + Math.sin(a) * l]], 0.006, C.lime); }
    disc(c, AHEAD.x, AHEAD.y, 0.046, C.lime);
    big(c, '156%', 'ARR GROWTH IN 15 MONTHS', C.paper, C.lime);
  },
};

const giants: Scene = {
  bg: '#34103D', portal: { ...AHEAD, s: 0.04, r: -0.35 },
  draw(c, _f, t) {
    stars(c, t, 3, '#D79BE0', 120);
    const planet = (x: number, y: number, r: number, a: string, b: string, d: string, name: string, tilt: number) => {
      disc(c, x, y, r, a); c.save(); c.beginPath(); c.arc(x, y, r, 0, TAU); c.clip(); c.translate(x, y); c.rotate(tilt);
      for (let i = -3; i <= 3; i++) { rect(c, -r * 1.3, i * r * 0.3 + Math.sin(i * 7) * 0.02, r * 2.6, r * (0.09 + hash(i + 9) * 0.09), 0.03, i % 2 ? b : d); }
      c.fillStyle = d; c.beginPath(); c.ellipse(r * 0.25 * Math.sin(t * 0.08), r * 0.42, r * 0.2, r * 0.1, 0, 0, TAU); c.fill();
      c.rotate(-tilt); disc(c, x > 0 ? r * 0.32 : -r * 0.32, r * 0.25, 0, a); c.restore();
      type(c, name, x - Math.sign(x) * r * 0.32, y + 0.02, 0.07, C.paper, 'center', 0);
    };
    planet(-0.68, 0.12, 0.44, '#3D5BE0', '#5B78F2', '#2C45BD', 'IBM', -0.25);
    const band = (from: number, to: number) => { c.save(); c.translate(0.7, 0.05); c.rotate(-0.35); c.strokeStyle = '#FFC98A'; c.lineWidth = 0.02; c.beginPath(); c.ellipse(0, 0.1, 0.6, 0.12, 0, from, to); c.stroke(); c.restore(); };
    band(Math.PI, TAU);
    planet(0.7, 0.05, 0.47, '#F0623C', '#FF8657', '#CF4526', 'INFORMATICA', 0.3);
    band(0, Math.PI);
    for (let i = 0; i < 34; i++) { const u = (hash(i) + t * 0.01) % 1, x = (u - 0.5) * 0.46, y = 0.14 + hash(i + 40) * 0.5; if (Math.abs(x) > 0.1) disc(c, x, y, 0.004 + hash(i + 7) * 0.01, '#A97BB5'); }
    disc(c, AHEAD.x, AHEAD.y, 0.05, C.pink);
    big(c, '$1.8M', 'IN NEW ARR', C.paper, C.pink);
  },
};

const wormhole: Scene = {
  bg: '#0C0A1E', portal: { ...AHEAD, s: 0.09, r: -0.7 },
  draw(c, f, t) {
    strands(c, AHEAD.x, AHEAD.y, 0.092, f, t, ['#5B83FF', '#9B6BFF', '#FF6FB1', '#4FE0D0', C.paper], 0.0062);
    c.save(); c.translate(0, -0.285); rect(c, -0.4, -0.155, 0.8, 0.29, 0.03, '#0C0A1E');
    type(c, '132 INTO 2', 0, 0.022, 0.2, C.paper, 'center', -1); type(c, 'WORKFLOWS', 0, 0.105, 0.077, '#4FE0D0', 'center', 1); c.restore();
  },
};

const star: Scene = {
  bg: '#FF7A1F', portal: { ...AHEAD, s: 0.05, r: 0.4 },
  draw(c, f, t) {
    const { x, y } = AHEAD;
    ([['#FF8F2B', 0.86, 0.05], ['#FFA93A', 0.62, 0.045], ['#FFC64D', 0.42, 0.035], ['#FFE07A', 0.24, 0.02]] as const).forEach(([k, r, amp], n) => {
      c.fillStyle = k; c.beginPath();
      for (let i = 0; i <= 120; i++) { const a = (i / 120) * TAU, q = r + amp * Math.sin(a * (9 - n) + t * (0.6 + n * 0.3)) * Math.sin(a * 4 - t * 0.5); c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } c.fill();
    });
    // Panels in orbit, all facing the light.
    for (const [r, n, w, dir] of [[0.5, 14, 0.13, 1], [0.82, 20, 0.17, -1]]) for (let i = 0; i < n; i++) {
      c.save(); c.translate(x, y); c.rotate((i / n) * TAU + t * 0.03 * dir + f * 0.25 * dir); c.translate(0, -r);
      rect(c, -w / 2, -w * 0.3, w, w * 0.6, 0.008, C.blue); for (const g of [-0.25, 0, 0.25]) line(c, [[w * g, -w * 0.3], [w * g, w * 0.3]], 0.003, C.sky); line(c, [[-w / 2, 0], [w / 2, 0]], 0.003, C.sky); c.restore();
    }
    disc(c, x, y, 0.066, '#7A1E0E');
    c.save(); c.translate(0, -0.285); rect(c, -0.3, -0.165, 0.6, 0.29, 0.03, '#7A1E0E'); type(c, '+30%', 0, 0.022, 0.22, '#FFE07A', 'center', -1); type(c, 'PIPELINE', 0, 0.1, 0.077, C.paper, 'center', 1); c.restore();
  },
};

const home: Scene = {
  bg: NAVY, portal: { ...AHEAD, s: 0.125, r: 0.3 },
  draw(c, _f, t) {
    stars(c, t, 5, '#9FB2FF', 170);
    for (const [r, a] of [[0.23, 0.1], [0.19, 0.18], [0.158, 0.35]]) disc(c, AHEAD.x, AHEAD.y, r, `rgba(120,190,255,${a})`);
    disc(c, AHEAD.x, AHEAD.y, 0.138, C.paper);
    disc(c, 0.52, -0.2, 0.055, '#C9D2F5'); disc(c, 0.505, -0.21, 0.012, '#9FACDC'); disc(c, 0.54, -0.185, 0.009, '#9FACDC');
    type(c, 'LET’S TALK.', 0, -0.265, 0.182, C.paper, 'center', 0);
  },
};

function overlay(c: Ctx, { i, f, t, speed }: Flight) {
  // Speed lines out of the vanishing point.
  if (speed > 0.03) for (let k = 0; k < 70; k++) {
    const a = hash(k) * TAU, u = (hash(k + 70) + t * (0.5 + hash(k + 5))) % 1, r = 0.16 + u * u * 1.1, l = 0.24 * speed * u;
    line(c, [[Math.cos(a) * r, AHEAD.y + Math.sin(a) * r], [Math.cos(a) * (r + l), AHEAD.y + Math.sin(a) * (r + l)]], 0.0018 + u * 0.003, `rgba(255,255,255,${(0.55 * speed * u).toFixed(3)})`);
  }
  const away = i === 6 ? smooth(ramp(0.08, 0.45, f)) : 0; // heading home: shrink into the planet
  if (away >= 1) return;
  const burn = i === 0 && f < 0.002 ? 0 : 0.3 + speed * 0.75;
  const stage = i === 0 ? 0 : i === 1 ? (f < 0.12 ? 0 : 1) : i === 2 ? 1 : i === 3 ? (f < 0.12 ? 1 : 2) : 2;
  const shake = 0.0035 * speed;
  c.save();
  c.translate(Math.sin(t * 61) * shake, mix(NOSE - 0.012 * speed + Math.sin(t * 1.3) * (burn ? 0.004 : 0), AHEAD.y, away) + Math.cos(t * 53) * shake);
  c.rotate(Math.sin(t * 0.7) * 0.025 * (burn ? 1 : 0));
  c.scale(1 - away, 1 - away);
  // Spent stages tumble off behind.
  const shed = smooth(ramp(0.12, 0.6, f));
  if (i === 1 && f >= 0.12 && shed < 1) for (const s of [-1, 1]) { c.save(); c.translate(s * (0.066 + shed * 0.5), 0.24 + shed * 0.55); c.rotate(s * shed * 2.2); c.scale(1 + shed, 1 + shed); booster(c, 0, -0.07, 0); c.restore(); }
  if (i === 3 && f >= 0.12 && shed < 1) { c.save(); c.translate(shed * 0.22, 0.26 + shed * 0.75); c.rotate(shed * 1.5); c.scale(1 + shed, 1 + shed); lower(c, -0.07); c.restore(); }
  ship(c, stage, burn, t);
  c.restore();
}

export const rocket: World = { font: '900 100px "Big Shoulders Display"', scenes: [pad, orbit, galaxy, giants, wormhole, star, home], overlay };
