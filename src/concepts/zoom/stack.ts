import { caseHref } from '../caseHref';
import { TAU, view, type Ctx, type Portal, type Scene, type World } from './view';
import { clamp01, mix, reducedMotion, smooth } from '../motion';
import { DUSK, FAR, GROUND, ME, MID, NEAR, TOWN, ridgePoints, type Hill } from './dusk';
import { ALLI_ARR, C, disc, glow, hash, line, loadLogos, logo, poly, rect, ring, stars, tile, tool, type, wire, type Tool } from './draw';
import johnPhoto from './john.webp';

const GOLD = '#FFD34D';

/* ---------- Shared pieces ---------- */

/** The headline number. compact leaves room for a row of tools underneath. */
export function metric(c: Ctx, value: string, label: string, fill: string, soft: string, compact = false) {
  type(c, value, 0, compact ? -0.312 : -0.172, compact ? 0.185 : 0.26, fill, 'center', -1); type(c, label, 0, compact ? -0.238 : -0.077, compact ? 0.06 : 0.066, soft, 'center', 1);
}
/** Tools in a row, wired down into whatever they were pointed at. */
function stackRow(c: Ctx, tools: Tool[], y: number, spread: number, end: number, t: number, cable: string, packet: string) {
  const at = (i: number, w: number) => (tools.length > 1 ? (i / (tools.length - 1) - 0.5) * w : 0), w = 0.152 * (tools.length - 1);
  tools.forEach((_, i) => wire(c, [at(i, w), y + 0.05], [at(i, spread), end], t, cable, packet, i));
  tools.forEach((k, i) => tool(c, at(i, w), y + Math.sin(t * 1.3 + i * 0.8) * 0.004, 0.106, k));
}
export function windowFrame(c: Ctx, x: number, y: number, w: number, h: number, bar: string, body: string) {
  rect(c, x - 0.012, y + 0.012, w + 0.024, h + 0.012, 0.04, 'rgba(4,6,40,.35)'); rect(c, x, y, w, h, 0.028, body);
  c.fillStyle = bar; c.beginPath(); c.roundRect(x, y, w, 0.04, [0.028, 0.028, 0, 0]); c.fill();
  ['#FF5A4F', GOLD, '#46D88A'].forEach((k, i) => disc(c, x + 0.028 + i * 0.024, y + 0.02, 0.0075, k));
}
function balloon(c: Ctx, x: number, y: number, r: number, fill: string, inner: () => void) {
  poly(c, [[x - r * 0.14, y + r * 1.15], [x + r * 0.14, y + r * 1.15], [x, y + r * 0.94]], fill);
  disc(c, x, y, r, fill);
  c.save(); c.beginPath(); c.arc(x, y, r, 0, TAU); c.clip();
  c.fillStyle = 'rgba(60,10,110,.13)'; c.beginPath(); c.arc(x, y, r * 1.05, 0, TAU); c.arc(x - r * 0.16, y - r * 0.18, r * 1.02, 0, TAU, true); c.fill();
  c.restore();
  inner();
}

/* ---------- The hill: where the lap starts at dusk and finishes at night ---------- */

const LIGHT: Portal = { x: 0.172, y: 0.247, s: 0.042, r: -0.4 };

/** 0 to 1 over the 400 ms after a photo arrives. */
const appear = (at: number) => (reducedMotion ? 1 : clamp01((performance.now() - at) / 400));

let portrait: CanvasImageSource | undefined, portraitAt = 0;
/** The homepage puts a sized copy of the photo in its HTML, so it starts loading before this script does. */
async function loadPortrait() {
  const img = document.querySelector<HTMLImageElement>('img[data-portrait]') ?? Object.assign(new Image(), { src: johnPhoto.src });
  await img.decode();
  portrait = 'createImageBitmap' in window ? await createImageBitmap(img) : img; portraitAt = performance.now();
}
/** John's portrait, framed like a full moon over the town. The disc shows first; the photo fades in when it has loaded.
    Its teal is darker than John's skin and opposite it on the color wheel, so the face looks bright and warm. Yellow, pale or pastel discs make it look darker. */
function john(c: Ctx) {
  const { x, y, r } = ME;
  disc(c, x, y, r + 0.012, C.paper); disc(c, x, y, r, '#0B7479');
  if (!portrait) return;
  c.save(); c.globalAlpha *= appear(portraitAt); c.beginPath(); c.arc(x, y, r, 0, TAU); c.clip(); c.imageSmoothingQuality = 'high'; c.drawImage(portrait, x - r * 0.997, y - r, r * 2, r * 2); c.restore();
}

const NIGHT: Hill = { sky: '#080A3A', rings: [[0.92, '#101868'], [0.62, '#2229A6'], [0.4, '#4B40DE']], far: '#2A2BAA', mid: '#1D1C85', near: '#141361', ground: '#0A0838', lamp: '#7CF2E0' };

function hill(c: Ctx, t: number, h: Hill, sx: number, sy: number, night: boolean) {
  glow(c, sx, sy, h.rings);
  stars(c, t, 7, night ? '#C9D0FF' : 'rgba(255,214,240,.7)', night ? 115 : 40);
  const veil = night ? 'rgba(160,170,255,.2)' : 'rgba(255,205,190,.3)', drift = Math.sin(t * 0.08) * 0.03;
  const cloud = (x: number, y: number, s: number) => { for (const [a, w, b] of [[0, 0.3, 0], [0.05, 0.19, -0.026], [-0.06, 0.2, 0.026]]) rect(c, x + (a - w / 2) * s, y + b * s, w * s, 0.03 * s, 0.015 * s, veil); };
  cloud(-0.74 + drift, -0.2, 1); cloud(0.78 - drift, -0.22, 1.1); cloud(0.2 + drift, -0.72, 1.2);
  // Three ridges and a town, each darker than the last
  const ridge = (shape: typeof FAR, col: string) => { c.fillStyle = col; c.beginPath(); for (const [x, y] of ridgePoints(shape)) c.lineTo(x, y); c.fill(); };
  ridge(FAR, h.far); ridge(MID, h.mid);
  for (const { i, x, y, w } of TOWN) {
    rect(c, x, y, w, 0.3, 0.003, h.near);
    for (let k = 0; k < 6; k++) if (hash(i * 7 + k) > 0.45) rect(c, x + 0.008 + (k % 2) * 0.014, y + 0.014 + Math.floor(k / 2) * 0.022, 0.0075, 0.01, 0.001, Math.sin(t * 0.4 + i * 3 + k) > -0.8 ? h.lamp : h.near);
  }
  ridge(NEAR, h.near);
  c.fillStyle = h.ground; c.fill(new Path2D(GROUND));
}
/** Two centred lines set to the same width, like a poster. Returns nothing; the last baseline sits at y. */
const ratio = new Map<string, number>();
function poster(c: Ctx, a: string, b: string, y: number, width: number, top: string, bottom: string) {
  const fit = (s: string) => { let r = ratio.get(s); if (!r) { r = type(c, s, 0, 9, 1, top, 'center', 0); ratio.set(s, r); } return width / r; };
  const sa = fit(a), sb = fit(b);
  type(c, a, 0, y - sb * 0.82 - 0.022, sa, top, 'center', 0); type(c, b, 0, y, sb, bottom, 'center', 0);
}
/** 0 on a phone, 1 on a wide screen. */
const wide = () => clamp01((view.w - 0.42) / 0.35);
const bobbing = (x: number, y: number, i: number, t: number): [number, number] => [x + Math.sin(t * 0.6 + i * 1.9) * 0.005, y + Math.sin(t * 0.9 + i * 1.3) * 0.007];

/** A loose end of string, so nothing crosses the headline or a face. */
function tail(c: Ctx, x: number, y: number, r: number, i: number, t: number, col: string) {
  c.strokeStyle = col; c.lineWidth = 0.004; c.lineCap = 'round'; c.beginPath(); c.moveTo(x, y + r * 1.1); c.quadraticCurveTo(x + Math.sin(t + i) * 0.02, y + r * 1.4, x - Math.sin(t + i) * 0.012, y + r * 1.75); c.stroke();
}
/** The channels John runs and the AI tools he runs them with. The last three only show on tall screens. */
const KIT: [Tool, number, number, number][] = [
  ['hubspot', -0.335, -0.02, 0.063], ['chatgpt', 0.352, -0.065, 0.063], ['hero', -0.335, 0.17, 0.055], ['claude', 0.36, 0.195, 0.052],
  ['linkedin', -0.61, -0.27, 0.08], ['google', 0.62, -0.28, 0.082], ['ads', -0.7, -0.02, 0.072], ['meta', 0.7, -0.03, 0.078], ['clay', 0.53, 0.11, 0.055], ['zapier', -0.5, 0.115, 0.05],
  ['google', -0.25, -0.58, 0.078], ['linkedin', 0.02, -0.68, 0.072], ['meta', 0.27, -0.56, 0.08],
];
const dusk: Scene = {
  bg: DUSK.sky, portal: LIGHT,
  draw(c, _f, t) {
    const { x, y } = LIGHT;
    hill(c, t, DUSK, ME.x, ME.y, false);
    poster(c, 'SOLO MARKETER.', 'AGENCY RESULTS.', -0.165, mix(0.76, 0.86, wide()), C.paper, '#FFE27A');
    (view.h > 0.8 ? KIT : KIT.slice(0, 10)).forEach(([k, bx, by, r], i) => { const [px, py] = bobbing(bx, by, i, t); tail(c, px, py, r, i, t, 'rgba(255,236,214,.6)'); balloon(c, px, py, r, C.paper, () => logo(c, k, px, py, r * 1.12)); });
    john(c);
    const pulse = (t * 0.5) % 1; ring(c, x, y, 0.05 + pulse * 0.035, 0.006, `rgba(255,255,255,${(0.8 * (1 - pulse)).toFixed(3)})`);
    disc(c, x, y, 0.052, C.paper);
  },
};

/** The same hill at the end of the lap, with the results in the air. The last three only show on tall screens. */
const WINS: [string, string, number, number, number, string, string, string][] = [
  ['348%', '100ms', -0.318, 0.02, 0.082, '#3D7BFF', C.paper, '100ms'], ['156%', 'ALLI AI', 0.318, 0.01, 0.082, '#C8F04B', '#063B3B', 'alli-ai'],
  ['$1.8M', 'MAGE DATA', -0.655, -0.2, 0.1, '#FF5FA8', C.paper, 'mage-data'], ['85%', 'INMOBI', 0.655, -0.22, 0.1, '#FF6A3D', C.paper, 'inmobi'], ['30%', 'SCOOP SOLAR', 0.66, 0.1, 0.085, GOLD, '#5E0F2E', 'scoop-solar'],
  ['$1.8M', 'MAGE DATA', -0.26, -0.56, 0.1, '#FF5FA8', C.paper, 'mage-data'], ['85%', 'INMOBI', 0.0, -0.7, 0.1, '#FF6A3D', C.paper, 'inmobi'], ['30%', 'SCOOP SOLAR', 0.26, -0.55, 0.1, GOLD, '#5E0F2E', 'scoop-solar'],
];
const wins = () => (view.h > 0.8 ? WINS : WINS.slice(0, 5));
const finale: Scene = {
  bg: NIGHT.sky, portal: LIGHT,
  draw(c, _f, t) {
    const burst = (x: number, y: number, seed: number, col: string) => { const u = (t * 0.32 + seed) % 1, r = 0.04 + smooth(u) * 0.17, a = 1 - u; c.globalAlpha = a; for (let i = 0; i < 16; i++) { const g = (i / 16) * TAU + seed; line(c, [[x + Math.cos(g) * r * 0.65, y + Math.sin(g) * r * 0.65 + u * u * 0.03], [x + Math.cos(g) * r, y + Math.sin(g) * r + u * u * 0.05]], 0.005 * a + 0.001, col); } c.globalAlpha = 1; };
    hill(c, t, NIGHT, ME.x, ME.y, true);
    burst(-0.85, 0.02, 0.1, '#FF7AC0'); burst(0.88, -0.42, 0.55, GOLD); burst(0.1, -0.84, 0.4, '#FF7AC0');
    poster(c, 'SOLO MARKETER.', 'AGENCY RESULTS.', -0.165, mix(0.76, 0.86, wide()), C.paper, '#7CF2E0');
    wins().forEach(([v, n, bx, by, r, fill, ink], i) => {
      const [x, y] = bobbing(bx, by, i, t);
      tail(c, x, y, r, i, t, 'rgba(200,210,255,.5)');
      balloon(c, x, y, r, fill, () => { type(c, v, x, y + r * 0.24, r * 0.78, ink, 'center', 0); type(c, n, x, y + r * 0.56, r * 0.27, ink, 'center', 3); });
    });
    for (let i = 0; i < 70; i++) { // confetti
      const x = (hash(i) - 0.5) * 2.1 + Math.sin(t + i) * 0.02, y = ((hash(i + 90) + t * (0.035 + hash(i + 50) * 0.04)) % 1) * 1.9 - 0.95;
      c.save(); c.translate(x, y); c.rotate(t * (1 + hash(i)) + i); c.scale(1, Math.cos(t * 3 + i)); rect(c, -0.007, -0.004, 0.014, 0.008, 0.001, ['#FF7AC0', GOLD, '#7CF2E0', '#8FA8FF', '#FF6A3D'][i % 5]); c.restore();
    }
    john(c);
  },
  spots: (t) => wins().filter(([, , x]) => Math.abs(x) < view.w).map(([v, n, bx, by, r, , , slug]) => { const [x, y] = bobbing(bx, by, WINS.findIndex((o) => o[2] === bx && o[3] === by), t); return { x, y, r, href: caseHref(slug), label: `${n}: ${v}. Read the case study` }; }),
};

/* ---------- The five clients ---------- */

/** 100ms makes live video SDKs: the product is the call itself. */
export const video: Scene = {
  bg: '#080D45', portal: { x: 0, y: 0.402, s: 0.027, r: 0.5 },
  draw(c, _f, t) {
    glow(c, 0, 0.16, [[0.94, '#0D1970'], [0.68, '#142BA4'], [0.44, '#2350F0']]);
    stars(c, t, 1, '#9FB2FF', 22);
    { const u = (t * 0.07) % 1; ring(c, 0, 0.16, 0.44 + u * 0.7, 0.004, `rgba(120,220,255,${(0.35 * (1 - u)).toFixed(3)})`); }
    const bgs = [C.sky, '#FF7AB8', GOLD, '#B9F04A', '#A98BFF', '#FF5A4F', '#5CE8D4', '#FF9C4A'];
    if (!view.bare) [[-0.6, -0.25, 0.2, -0.12], [-0.68, 0.06, 0.17, 0.08], [0.6, -0.27, 0.19, 0.1], [0.68, 0.03, 0.2, -0.08], [0.58, 0.33, 0.17, 0.1]].forEach(([x, y, s, r], i) => {
      c.save(); c.translate(x, y + Math.sin(t * 0.8 + i * 2) * 0.012); c.rotate(r); rect(c, -s / 2 - 0.009, -s / 2 - 0.009, s + 0.018, s + 0.018, s * 0.13, C.paper); tile(c, 0, 0, s, i + 41, t, bgs[(i * 3 + 1) % 8]); c.restore();
    });
    for (let i = 0; i < 3; i++) { const u = (t * 0.12 + hash(i)) % 1, x = (i % 2 ? 1 : -1) * (0.44 + hash(i + 3) * 0.05) + Math.sin(t * 2 + i) * 0.012, y = 0.42 - u * 0.75, s = 0.017 * Math.sin(u * Math.PI); c.fillStyle = ['#FF7AB8', '#FF5A4F', GOLD][i % 3]; c.beginPath(); c.moveTo(x, y + s); c.bezierCurveTo(x - s * 2, y - s * 0.4, x - s * 0.8, y - s * 1.6, x, y - s * 0.5); c.bezierCurveTo(x + s * 0.8, y - s * 1.6, x + s * 2, y - s * 0.4, x, y + s); c.fill(); }
    metric(c, '348%', 'ARR GROWTH', C.paper, '#8FE4FF');
    windowFrame(c, -0.39, 0.005, 0.78, 0.45, '#262C6E', '#10143F');
    for (let i = 0; i < 8; i++) {
      const x = -0.281 + (i % 4) * 0.1875, y = 0.126 + Math.floor(i / 4) * 0.15;
      c.save(); c.beginPath(); c.roundRect(x - 0.09, y - 0.071, 0.18, 0.142, 0.016); c.clip(); tile(c, x, y + 0.008, 0.19, i + 20, t, bgs[i]); c.restore();
      if (Math.floor(t * 0.7) % 8 === i) { c.strokeStyle = '#5BFFA0'; c.lineWidth = 0.008; c.beginPath(); c.roundRect(x - 0.09, y - 0.071, 0.18, 0.142, 0.016); c.stroke(); }
    }
    const y = this.portal.y;
    for (const k of [-2, -1, 1, 2]) disc(c, k * 0.078, y, 0.025, '#3A429A');
    line(c, [[-0.166, y], [-0.146, y]], 0.006, C.paper); rect(c, -0.085, y - 0.011, 0.014, 0.018, 0.007, C.paper); rect(c, 0.066, y - 0.009, 0.024, 0.018, 0.004, C.paper); for (const k of [-1, 0, 1]) disc(c, 0.156 + k * 0.01, y, 0.0035, C.paper);
    disc(c, 0, y, 0.034, '#FF5A4F');
  },
};

/** Alli AI automates SEO: the page climbs the results. */
export const search: Scene = {
  bg: '#02353A', portal: { x: 0.225, y: 0.2, s: 0.073, r: 0.35 },
  draw(c, f, t) {
    glow(c, 0, 0.16, [[0.94, '#044E4D'], [0.68, '#077A6F'], [0.44, '#10B498']]);
    const node = (i: number): [number, number] => { const a = i * 2.399 + t * 0.008, r = 0.56 + (i / 14) * 0.5; return [Math.cos(a) * r, Math.sin(a) * r * 0.85]; };
    if (!view.bare) for (let i = 0; i < 9; i++) line(c, [node(i), node(i + 5)], 0.0025, 'rgba(150,255,220,.16)');
    if (!view.bare) for (let i = 0; i < 14; i++) { const p = node(i); disc(c, p[0], p[1], 0.007 + hash(i) * 0.005, 'rgba(110,235,200,.65)'); }
    for (let i = -4; i < 24; i++) { const v = i < 0 ? 0 : i > 15 ? 1 + (i - 15) * 0.12 : ALLI_ARR[i], h = (0.05 + v * 0.42) * clamp01((f + 1.1) * 2.2 - i * 0.05); rect(c, -0.93 + i * 0.09, 0.56 - h, 0.076, 2, 0.012, i % 2 ? '#B9F04A' : '#8FE04A'); }
    metric(c, '156%', 'ARR GROWTH IN 15 MONTHS', C.paper, '#D6FF5C');
    windowFrame(c, -0.39, 0.005, 0.78, 0.46, '#D5DDF5', C.paper);
    rect(c, -0.35, 0.062, 0.7, 0.054, 0.027, '#EAEFFB'); logo(c, 'google', -0.32, 0.089, 0.03); type(c, 'SEO AUTOMATION', -0.292, 0.103, 0.041, '#2A3460', 'left', 2);
    const climb = 2 * (1 - smooth(clamp01((f + 0.55) * 2)));
    for (let i = 0; i < 2; i++) { const y = 0.15 + (i + clamp01(i + 1 - climb)) * 0.105; rect(c, -0.35, y + 0.014, 0.2 + hash(i) * 0.12, 0.018, 0.006, '#A9BBF5'); rect(c, -0.35, y + 0.046, 0.52 + hash(i + 5) * 0.1, 0.01, 0.005, '#E1E7F5'); }
    const y = 0.15 + climb * 0.105;
    rect(c, -0.374, y - 0.012, 0.748, 0.094, 0.018, '#C9F94F'); rect(c, -0.368, y - 0.006, 0.736, 0.082, 0.014, '#F4FFD9'); logo(c, 'alli', -0.235, y + 0.035, 0.215);
    const { x, y: py } = this.portal;
    line(c, [[x + 0.06, py + 0.06], [x + 0.155, py + 0.155]], 0.038, '#FF4F8B'); ring(c, x, py, 0.084, 0.021, '#FF4F8B');
  },
};

/** Mage Data masks and secures enterprise data: locked tables, one keyhole. */
export const vault: Scene = {
  bg: '#260A45', portal: { x: 0, y: 0.262, s: 0.037, r: -0.45 },
  draw(c, _f, t) {
    glow(c, 0, 0.2, [[0.94, '#41116D'], [0.68, '#711A95'], [0.44, '#B92CAF'], [0.26, '#FF5FB4']]);
    if (!view.bare) for (let r = -9; r < 14; r++) for (let k = 0; k < 8; k++) { const n = hash(r * 9 + k); if (hash(r * 5 + k * 3) < 0.76) continue; const x = ((k * 0.31 + r * 0.13 + t * 0.012 * (r % 2 ? 1 : -1) + 6) % 2.48) - 1.24; if (Math.abs(x + 0.06) < 0.5 && r < 1) continue; for (let d = 0; d < 4 + n * 4; d++) disc(c, x + d * 0.021, r * 0.074, 0.0058, n > 0.8 ? '#5CF2E0' : 'rgba(255,170,240,.28)'); }
    if (!view.bare) for (const s of [-1, 1]) for (const [x, w, y] of [[0.6, 0.075, 0.0], [0.77, 0.075, -0.16]]) { // server towers
      rect(c, s * x - w, y, w * 2, 1.2, 0.016, '#3B1378'); for (let k = 0; k < 9; k++) { rect(c, s * x - w + 0.012, y + 0.018 + k * 0.066, w * 2 - 0.024, 0.052, 0.008, '#5A21A8'); for (let d = 0; d < 3; d++) disc(c, s * x - w + 0.032 + d * 0.02, y + 0.044 + k * 0.066, 0.006, Math.sin(t * 3 + k * 2 + d * 4 + x * 9) > 0 ? ['#5CF2E0', GOLD, '#FF7AC0'][d] : '#3B1378'); line(c, [[s * x + 0.01, y + 0.044 + k * 0.066], [s * x + w - 0.03, y + 0.044 + k * 0.066]], 0.006, '#7E3BD4'); }
    }
    metric(c, '$1.8M', 'IN NEW ARR', C.paper, '#FFB3E2');
    const drum = (x: number, w: number, y: number, h: number, a: string, b: string, lid: string) => {
      const e = w * 0.2;
      rect(c, x - w, y, w * 2, h, 0, a); c.fillStyle = a; c.beginPath(); c.ellipse(x, y + h, w, e, 0, 0, TAU); c.fill();
      c.save(); c.beginPath(); c.rect(x + w * 0.45, y - e, w, h + e * 2.2); c.clip(); c.fillStyle = 'rgba(70,0,120,.13)'; c.beginPath(); c.rect(x - w, y, w * 2, h); c.ellipse(x, y + h, w, e, 0, 0, TAU); c.fill(); c.restore();
      for (let i = 1; i < 4; i++) { c.strokeStyle = b; c.lineWidth = 0.009; c.beginPath(); c.ellipse(x, y + (h / 4) * i, w, e, 0, 0, Math.PI); c.stroke(); }
      for (let i = 0; i < 4; i++) disc(c, x - w * 0.68, y + (h / 4) * (i + 0.5) + e * 0.7, 0.009, Math.sin(t * 3 + i * 2 + x * 9) > 0 ? '#12C9A8' : b);
      c.fillStyle = lid; c.beginPath(); c.ellipse(x, y, w, e, 0, 0, TAU); c.fill();
    };
    drum(-0.285, 0.115, 0.1, 0.27, '#7C4DFF', '#5B2BE0', '#B79BFF'); drum(0.285, 0.115, 0.1, 0.27, '#7C4DFF', '#5B2BE0', '#B79BFF'); drum(0, 0.16, 0.07, 0.36, C.paper, '#E3B7FF', '#FFD0F2');
    c.strokeStyle = '#2A0B52'; c.lineWidth = 0.033; c.beginPath(); c.moveTo(-0.062, 0.215); c.lineTo(-0.062, 0.17); c.arc(0, 0.17, 0.062, Math.PI, 0); c.lineTo(0.062, 0.215); c.stroke();
    rect(c, -0.118, 0.198, 0.236, 0.187, 0.032, GOLD); rect(c, -0.118, 0.352, 0.236, 0.033, 0.016, '#FFA63D');
    disc(c, 0, 0.262, 0.046, '#2A0B52'); poly(c, [[-0.018, 0.288], [0.018, 0.288], [0.029, 0.355], [-0.029, 0.355]], '#2A0B52');
  },
};

/** InMobi sells mobile advertising and runs on HubSpot: 132 workflows drain into two. */
export const flows: Scene = {
  bg: '#6B0B45', portal: { x: 0, y: 0.375, s: 0.05, r: 0.4 },
  draw(c, f, t) {
    glow(c, 0, 0.16, [[0.94, '#94114F'], [0.68, '#C92351'], [0.44, '#FF5147']]);
    stars(c, t, 4, 'rgba(255,200,180,.8)', 70);
    const plum = '#3A0733';
    const drain = smooth(clamp01((f + 0.12) * 2.6)), hubs: [number, number][] = [[-0.185, 0.26], [0.185, 0.26]];
    // The two systems that disagreed: the same leads on each side, their statuses settling into a match
    if (!view.bare) for (const s of [-1, 1]) {
      const x = s * 0.665, y = -0.285 + Math.sin(t * 0.9 + s) * 0.006;
      rect(c, x - 0.15, y + 0.012, 0.3, 0.45, 0.03, 'rgba(58,7,51,.35)'); rect(c, x - 0.15, y, 0.3, 0.45, 0.03, C.paper);
      logo(c, s < 0 ? 'hubspot' : 'salesforce', x - 0.103, y + 0.047, s < 0 ? 0.052 : 0.062); type(c, s < 0 ? 'HUBSPOT' : 'SALESFORCE', x - 0.064, y + 0.061, 0.038, plum, 'left', 1);
      for (let k = 0; k < 5; k++) {
        const ry = y + 0.1 + k * 0.067, off = s > 0 && Math.sin(t * 1.3 + k * 2.1) > -0.1 && drain < 0.15 + k * 0.17;
        rect(c, x - 0.13, ry, 0.26, 0.056, 0.012, '#FBEFEA'); disc(c, x - 0.103, ry + 0.028, 0.016, ['#FF9C4A', '#8ACDF2', '#B9A2FF', GOLD, '#FF9CCB'][k]);
        rect(c, x - 0.077, ry + 0.015, 0.07 + hash(k) * 0.025, 0.01, 0.004, '#A98AA0'); rect(c, x - 0.077, ry + 0.032, 0.05, 0.008, 0.004, '#DCC6D2');
        rect(c, x + 0.045, ry + 0.015, 0.072, 0.026, 0.013, off ? '#FF5147' : '#16B98A');
      }
    }
    metric(c, '85%', 'LESS WORKFLOW COMPLEXITY', C.paper, '#FFE08A');
    for (let i = 0; i < 132; i++) {
      const gx = (i % 22) - 10.5, gy = Math.floor(i / 22), side = gx < 0 ? 0 : 1, d = smooth(clamp01(drain * 1.7 - hash(i) * 0.7));
      const x = mix(gx * 0.035, hubs[side][0], d), y = mix(-0.005 + gy * 0.032 + Math.sin(t * 2 + i) * 0.002, hubs[side][1], d);
      if (gy === 5 || hash(i + 4) > 0.55) { c.strokeStyle = 'rgba(255,225,180,.42)'; c.lineWidth = 0.0028; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(mix(x, hubs[side][0], 0.2), 0.18, ...hubs[side]); c.stroke(); }
      rect(c, x - 0.0145, y - 0.0115, 0.029, 0.023, 0.007, [C.paper, GOLD, '#5CF2E0', '#6A3BFF'][Math.floor(hash(i + 60) * 4)]);
    }
    hubs.forEach((h, i) => wire(c, h, [0, this.portal.y], t, C.paper, GOLD, i));
    hubs.forEach(([x, y], i) => { rect(c, x - 0.155, y - 0.043, 0.31, 0.092, 0.046, plum); disc(c, x - 0.109, y + 0.003, 0.036, C.paper); logo(c, i ? 'salesforce' : 'hubspot', x - 0.109, y + 0.003, i ? 0.054 : 0.043); type(c, i ? 'UNENROLL' : 'ENROLL', x - 0.06, y + 0.021, 0.05, C.paper, 'left', 1); });
    disc(c, 0, this.portal.y, 0.064, C.paper);
  },
};

/** Scoop runs solar projects: panels up top, their real deal funnel underneath. */
export const solar: Scene = {
  bg: '#FF6B1F', portal: { x: 0.112, y: 0.13075, s: 0.0325, r: 0, square: true },
  draw(c, f, t) {
    ([['#FF8B2B', 0.82, 0.045], ['#FFAE3C', 0.56, 0.035], ['#FFD65F', 0.32, 0.02]] as const).forEach(([k, r, amp], n) => { c.fillStyle = k; c.beginPath(); for (let i = 0; i <= 120; i++) { const a = (i / 120) * TAU, q = r + amp * Math.sin(a * (9 - n) + t * (0.6 + n * 0.3)) * Math.sin(a * 4 - t * 0.5); c.lineTo(Math.cos(a) * q, 0.05 + Math.sin(a) * q); } c.fill(); });
    const wine = '#5E0F35';
    if (!view.bare) for (let i = 0; i < 13; i++) { const w = 0.15; c.save(); c.translate(0, 0.05); c.rotate((i / 13) * TAU + t * 0.03 + f * 0.25); c.translate(0, -0.72); rect(c, -w / 2, -w * 0.3, w, w * 0.6, 0.008, '#2B4BFF'); for (const g of [-0.25, 0, 0.25]) line(c, [[w * g, -w * 0.3], [w * g, w * 0.3]], 0.003, '#9FC0FF'); line(c, [[-w / 2, 0], [w / 2, 0]], 0.003, '#9FC0FF'); c.restore(); }
    if (view.bare) { disc(c, 0, 1.03, 0.87, '#C21F55'); disc(c, 0.05, 1.13, 0.87, '#8F1650'); }
    else { c.fillStyle = '#C21F55'; c.beginPath(); c.moveTo(-1.3, 0.2); c.quadraticCurveTo(-0.6, 0.12, 0, 0.23); c.quadraticCurveTo(0.6, 0.1, 1.3, 0.22); c.lineTo(1.3, 1.4); c.lineTo(-1.3, 1.4); c.fill();
    c.fillStyle = '#8F1650'; c.beginPath(); c.moveTo(-1.3, 0.34); c.quadraticCurveTo(-0.5, 0.2, 0.1, 0.29); c.quadraticCurveTo(0.7, 0.36, 1.3, 0.28); c.lineTo(1.3, 1.4); c.lineTo(-1.3, 1.4); c.fill(); }
    metric(c, '30%', 'MORE PIPELINE', wine, '#A3143F');
    rect(c, -0.402, 0.004, 0.804, 0.268, 0.024, wine); rect(c, -0.39, 0.008, 0.78, 0.25, 0.018, '#16104F');
    const glint = ((t * 0.22) % 1.6) * 1.2 - 0.6;
    for (let r = 0; r < 3; r++) for (let k = 0; k < 10; k++) {
      const x = -0.38 + k * 0.076, y = 0.0165 + r * 0.0775, near = Math.max(0, 1 - Math.abs(x + r * 0.05 - glint) * 6);
      rect(c, x, y, 0.072, 0.0735, 0.006, near > 0.55 ? '#7FB0FF' : near > 0.2 ? '#4A78FF' : '#2B4BFF');
      for (const g of [0.024, 0.048]) line(c, [[x + g, y + 0.004], [x + g, y + 0.069]], 0.002, '#9FC0FF');
    }
    rect(c, this.portal.x - 0.0405, this.portal.y - 0.0405, 0.081, 0.081, 0.005, C.paper);
    // Deal-stage funnel, proportions from the HubSpot report in the case study.
    [0.87, 1, 0.27, 0.17, 0.07, 0.03].forEach((v, i) => { const w = Math.max(0.035, 0.74 * v) * (1 + 0.015 * Math.sin(t * 2 - i)); rect(c, -w / 2, 0.296 + i * 0.031, w, 0.025, 0.008, ['#FFE07A', '#FFC04A', '#FF9A4A', '#FF7A6B', '#FF6FA8', C.paper][i]); });
  },
};

/** Marketer and GTM engineer: a page built from a prompt, with AI answers and ad agents either side. */
const ai: Scene = {
  bg: '#04274A', portal: { x: 0.235, y: 0.232, s: 0.05, r: 0.35 },
  draw(c, f, t) {
    glow(c, 0, 0.16, [[0.94, '#063E6B'], [0.68, '#07638F'], [0.44, '#0E94AE']]);
    stars(c, t, 12, 'rgba(170,240,255,.75)', 75);
    const ink = '#0B2545', coral = '#D97757';
    const panel = (x: number, k: Tool, title: string) => {
      const y = -0.25 + Math.sin(t * 0.8 + x * 4) * 0.007;
      rect(c, x - 0.15, y + 0.012, 0.3, 0.36, 0.03, 'rgba(2,20,45,.35)'); rect(c, x - 0.15, y, 0.3, 0.36, 0.03, C.paper);
      logo(c, k, x - 0.108, y + 0.046, 0.05); type(c, title, x - 0.072, y + 0.058, 0.032, ink, 'left', 1);
      return y + 0.092;
    };
    // Showing up in AI answers
    let y = panel(-0.665, 'chatgpt', 'AI VISIBILITY');
    rect(c, -0.7, y, 0.165, 0.042, 0.021, '#DDEBFA'); rect(c, -0.68, y + 0.016, 0.12, 0.01, 0.004, '#7FA0C4');
    [0.24, 0.21, 0.23].forEach((w, i) => rect(c, -0.79, y + 0.068 + i * 0.024, w, 0.011, 0.004, '#D3DEEA'));
    rect(c, -0.795, y + 0.148, 0.26, 0.052, 0.014, '#C9F94F'); type(c, 'YOUR BRAND', -0.78, y + 0.187, 0.041, ink, 'left', 1); rect(c, -0.79, y + 0.22, 0.19, 0.011, 0.004, '#D3DEEA');
    // Ads run with an agent
    y = panel(0.665, 'hero', 'HERO MARKETER');
    (['google', 'linkedin', 'meta'] as const).forEach((k, i) => { const v = 0.6 + 0.3 * hash(i + 2) + 0.05 * Math.sin(t * 1.4 + i * 2); logo(c, k, 0.552, y + 0.034 + i * 0.077, 0.042); rect(c, 0.59, y + 0.022 + i * 0.077, 0.2, 0.024, 0.012, '#E3ECF6'); rect(c, 0.59, y + 0.022 + i * 0.077, 0.2 * v, 0.024, 0.012, '#306CF5'); });
    metric(c, 'AI BUILT', 'MARKETER + GTM ENGINEER', C.paper, '#8CF0F0', true);
    stackRow(c, ['claude', 'chatgpt', 'clay', 'hero'], -0.135, 0.5, 0.02, t, '#7FD9EA', GOLD);
    windowFrame(c, -0.39, 0.005, 0.78, 0.4, '#1C3A63', '#0A1D38');
    // Left: the prompt and the code. Right: the page it builds.
    const build = clamp01((f + 0.7) * 1.7), cols = ['#8CF0F0', '#FFD34D', '#FF9CCB', '#B9F04A'];
    rect(c, -0.372, 0.066, 0.315, 0.05, 0.012, '#17345C'); logo(c, 'claude', -0.347, 0.091, 0.03); type(c, 'BUILD LANDING PAGE', -0.325, 0.102, 0.031, C.paper, 'left', 1);
    for (let i = 0; i < 9; i++) { const u = clamp01(build * 11 - i), a = (i % 4) * 0.018, w = (0.07 + hash(i + 3) * 0.09) * u; rect(c, -0.367 + a, 0.14 + i * 0.028, w, 0.011, 0.004, cols[i % 4]); rect(c, -0.367 + a + w + 0.01, 0.14 + i * 0.028, (0.03 + hash(i + 20) * 0.06) * u, 0.011, 0.004, '#4F74A6'); }
    if (Math.sin(t * 6) > 0) rect(c, -0.367, 0.385, 0.009, 0.014, 0.001, C.paper);
    rect(c, -0.035, 0.066, 0.405, 0.32, 0.014, C.paper);
    disc(c, -0.01, 0.09, 0.008, coral); for (let i = 0; i < 3; i++) rect(c, 0.21 + i * 0.05, 0.085, 0.036, 0.009, 0.004, '#C7D4E4');
    const grow = (n: number) => smooth(clamp01(build * 5 - n));
    rect(c, -0.015, 0.142, 0.15 * grow(0.5), 0.026, 0.007, ink); rect(c, -0.015, 0.177, 0.115 * grow(1), 0.026, 0.007, ink);
    rect(c, -0.015, 0.22, 0.13 * grow(1.5), 0.01, 0.004, '#A9BACF'); rect(c, -0.015, 0.238, 0.1 * grow(1.8), 0.01, 0.004, '#A9BACF');
    rect(c, -0.015, 0.265, 0.085 * grow(2.2), 0.032, 0.016, coral);
    for (let i = 0; i < 3; i++) { const g = grow(2.6 + i * 0.4); rect(c, -0.015 + i * 0.125, 0.33 + (1 - g) * 0.02, 0.112, 0.042 * g, 0.009, ['#D6F6F6', '#FFE9B8', '#FFD9E8'][i]); }
    disc(c, this.portal.x, this.portal.y, 0.066, '#8CF0F0'); disc(c, this.portal.x, this.portal.y, 0.06, C.paper);
  },
};

/** Words from the reviews, exactly as written, grouped by the kind of client who wrote them. */
const VOICES: [string, string, string, string, string][] = [
  ['kyle-duck', 'BOOTSTRAPPED FOUNDER', 'An exceptionally talented marketer.', 'Kyle Duck, Alli AI', '#0FA37F'],
  ['harriet-k.-schneider', 'CHIEF MARKETING OFFICER', 'John is smart and creative.', 'Harriet K. Schneider, Mage Data', '#B92CAF'],
  ['panteha', 'MARKETING DIRECTOR', 'I highly recommend him.', 'Panteha Jadidi, Kwik Kopy', '#E8553A'],
  ['aniket', 'COO AND COFOUNDER', 'He knows his stuff.', 'Aniket Behera, 100ms', '#2F62FF'],
  ['tilo', 'STARTUP COFOUNDER', 'The quality of his work is outstanding!', 'Tilo Weigandt, Vaultree', '#7C3AED'],
  ['louis-garcia', 'AGENCY FOUNDER', 'Exactly the kind of talent every HubSpot agency needs.', 'Louis Garcia, Media Garcia', '#C2571A'],
];
const CROWD = ['freda-lau', 'jay-singh', 'jimmy-barranco', 'jonathan'];
const faces = new Map<string, { cv: HTMLCanvasElement; at: number }>();
let asked = false, queued = false;
/** Client photos, cropped to circles once. Only the late scenes show them, so they wait until the page is on screen. */
function loadFaces() {
  if (asked) return;
  asked = true;
  [...VOICES.map((v) => v[0]), ...CROWD].forEach(async (k) => {
    try {
      const url = `/images/people/${k}.webp`;
      // createImageBitmap decodes away from the main thread.
      const img = 'createImageBitmap' in window ? await createImageBitmap(await (await fetch(url, { priority: 'low' })).blob()) : Object.assign(new Image(), { src: url });
      if (img instanceof HTMLImageElement) await img.decode();
      const cv = document.createElement('canvas'), n = (cv.width = cv.height = 360), m = n / Math.min(img.width, img.height), g = cv.getContext('2d')!;
      g.beginPath(); g.arc(n / 2, n / 2, n / 2, 0, TAU); g.clip(); g.drawImage(img, (n - img.width * m) / 2, 0, img.width * m, img.height * m); faces.set(k, { cv, at: performance.now() });
    } catch { /* The tinted disc stays. */ }
  });
}
function client(c: Ctx, k: string, x: number, y: number, r: number, rim: string) {
  disc(c, x, y, r * 1.1, rim);
  const face = faces.get(k), a = face ? appear(face.at) : 0;
  if (a < 1) disc(c, x, y, r, 'rgba(90,40,160,.22)');
  if (!face) return;
  c.save(); c.globalAlpha *= a; c.drawImage(face.cv, x - r, y - r, r * 2, r * 2); c.restore();
}

const BODY = '"Bricolage Grotesque"', wrapped = new Map<string, string[]>();
/** Sentence text in the caption font, wrapped to a width. The first baseline sits at y. */
function prose(c: Ctx, s: string, x: number, y: number, size: number, fill: string, weight: number, width: number) {
  c.save(); c.translate(x, y); c.scale(size / 100, size / 100); c.font = `${weight} 100px ${BODY}`; c.letterSpacing = '-1px'; c.textAlign = 'left'; c.fillStyle = fill;
  const key = `${s}|${weight}|${(width / size).toFixed(2)}`; let lines = wrapped.get(key);
  if (!lines) { lines = ['']; for (const w of s.split(' ')) { const next = `${lines[lines.length - 1]} ${w}`.trim(); if (c.measureText(next).width > (width / size) * 100 && lines[lines.length - 1]) lines.push(w); else lines[lines.length - 1] = next; } wrapped.set(key, lines); }
  lines.forEach((l, i) => c.fillText(l, 0, i * 118)); c.restore();
}
const voices: Scene = {
  bg: '#3A10A8',
  get portal() { return view.w < 0.6 ? { x: 0, y: 0.31, s: 0.036, r: -0.35 } : { x: 0, y: 0.35, s: 0.036, r: -0.35 }; },
  draw(c, _f, t) {
    glow(c, 0, 0.1, [[0.94, '#5718C6'], [0.68, '#7E22D4'], [0.42, '#A92BD0']]);
    stars(c, t, 9, 'rgba(255,220,255,.8)', 60);
    const slim = view.w < 0.75, { x: px, y: py } = this.portal;
    if (slim) poster(c, 'TAKE THEIR', 'WORD FOR IT.', -0.42, 0.62, C.paper, GOLD);
    else type(c, 'TAKE THEIR WORD FOR IT.', 0, -0.315, 0.135, C.paper, 'center', 0);
    const w = slim ? 0.76 : 0.46, h = slim ? 0.185 : 0.195;
    const spots: [number, number][] = slim ? [[0, -0.28], [0, -0.075], [0, 0.13]] : [-0.155, 0.075].flatMap((y) => [-0.5, 0, 0.5].map((x): [number, number] => [x, y]));
    spots.forEach(([x, y], i) => {
      const [who, kind, quote, name, tint] = VOICES[i], q = y + Math.sin(t * 0.8 + i * 1.7) * 0.004, l = x - w / 2, u = q - h / 2;
      rect(c, l, u + 0.01, w, h, 0.03, 'rgba(30,0,90,.28)'); rect(c, l, u, w, h, 0.03, C.paper);
      client(c, who, l + 0.068, u + 0.07, 0.042, tint);
      type(c, kind, l + 0.13, u + 0.056, slim ? 0.038 : 0.03, tint, 'left', 2);
      prose(c, name, l + 0.13, u + 0.088, slim ? 0.024 : 0.02, '#5B5068', 500, w);
      prose(c, `\u201C${quote}\u201D`, l + 0.028, u + (slim ? 0.15 : 0.146), slim ? 0.034 : 0.028, '#17121F', 700, w - 0.05);
    });
    // More clients, with the way through to the last scene among them
    const at = slim ? [-0.27, -0.135, 0.135, 0.27] : [-0.3, -0.15, 0.15, 0.3];
    at.forEach((x, i) => client(c, CROWD[i], x, py + Math.sin(t + i * 2) * 0.004, 0.044, C.paper));
    const pulse = (t * 0.5) % 1; ring(c, px, py, 0.046 + pulse * 0.026, 0.006, `rgba(255,211,77,${(0.9 * (1 - pulse)).toFixed(3)})`);
    disc(c, px, py, 0.049, GOLD);
  },
};

export const stack: World = { font: '900 100px "Big Shoulders Display"', loop: false, air: () => mix(0.95, 0.9, wide()), drop: 0.015,
  // On a phone the result cards are tall, so these scenes move up into the space under the menu.
  raise: (i) => (i < 1 || i > 6 ? 0 : (i === 6 ? 0.23 : 0.29) * (1 - clamp01((view.w - 0.56) / 0.04))),
  // Photos never hold back the first frame.
  ready: () => { loadPortrait().catch(() => {}); return Promise.all([loadLogos(), document.fonts.load(`700 100px ${BODY}`), document.fonts.load(`500 100px ${BODY}`)]); },
  // Runs after each frame: ask for the faces once the first one is up, or at once on reaching the scenes before them.
  overlay: (_c, { i }) => {
    if (i >= 5) loadFaces();
    else if (!queued) { queued = true; if ('requestIdleCallback' in window) requestIdleCallback(loadFaces, { timeout: 2000 }); else setTimeout(loadFaces, 600); }
  },
  scenes: [dusk, video, search, vault, flows, solar, ai, voices, finale] };
