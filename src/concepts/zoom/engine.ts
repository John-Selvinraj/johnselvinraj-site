import { startScroll, show, reducedMotion } from '../scroll';

/**
 * Endless zoom. Scenes are drawn in units where 1 is half the screen diagonal.
 * Each scene has one portal, a similarity transform that places the next scene
 * inside it. Zooming along the portal's own spiral keeps the join seamless,
 * and by default the last scene's portal holds the first scene, so it never
 * ends. With loop: false the page scrolls once through and stops on the last scene.
 */
export type Ctx = CanvasRenderingContext2D;
export interface Portal { x: number; y: number; s: number; r: number; square?: boolean }
/** f runs from -1 (tiny, inside its parent) through 0 (full frame) to 1 (left behind). */
/** A round clickable spot in a scene, in scene units. */
export interface Spot { x: number; y: number; r: number; href: string; label: string }
export interface Scene { bg: string; portal: Portal; draw(c: Ctx, f: number, t: number): void; spots?(t: number): Spot[] }
export interface Flight { i: number; f: number; t: number; dt: number; speed: number }
/** air shrinks every scene a little, for margin around the edges; 1 is none. drop moves scenes down, away from the menu. raise lifts one scene, to clear a tall card. */
export interface World { font: string; scenes: Scene[]; loop?: boolean; air?(): number; drop?: number; raise?(i: number): number; ready?(): Promise<unknown>; overlay?(c: Ctx, flight: Flight): void }

export const TAU = Math.PI * 2;
export let displayFont = '';
export const setDisplayFont = (f: string) => { displayFont = f; };
/** Half the screen's width and height, in scene units. bare leaves out the pieces floating at the sides, for scenes with text beside them. */
export const view = { w: 0.85, h: 0.53, bare: false };

export async function run(world: World) {
  displayFont = world.font;
  await Promise.all([document.fonts.load(world.font), world.ready?.()]);
  const { scenes, loop = true, drop = 0 } = world, N = scenes.length;
  const canvas = document.getElementById('stage') as HTMLCanvasElement;
  const c = canvas.getContext('2d', { alpha: false })!;
  const caps = [...document.querySelectorAll<HTMLElement>('.cap')];
  let W = 0, H = 0, R = 0, reach = 1.03;
  const resize = () => {
    const d = Math.min(devicePixelRatio, 2);
    W = canvas.width = innerWidth * d; H = canvas.height = canvas.clientHeight * d; R = Math.hypot(W, H) / 2;
    view.w = W / 2 / R; view.h = H / 2 / R;
    const air = world.air?.() ?? 1;
    R *= air; view.w /= air; view.h /= air; reach = ((1 + drop) / air) * (air < 1 ? 1.01 : 1.03);
  };
  addEventListener('resize', resize); resize();
  const at = (i: number) => scenes[((i % N) + N) % N];

  const lift = (i: number) => world.raise?.(((i % N) + N) % N) ?? 0;
  const paint = (i: number, f: number, t: number, depth: number, px: number) => {
    const s = at(i);
    c.fillStyle = s.bg; c.fillRect(-3, -3, 6, 6);
    s.draw(c, f - depth, t);
    const q = s.portal, child = px * q.s;
    if (child < 0.7 || depth > 2 || (!loop && i + 1 >= N)) return;
    c.save();
    c.beginPath();
    // A lifted scene shows more of its lower edge, so its opening widens as it takes over the screen.
    const r = q.s * reach * (depth ? 1 : 1 + Math.max(lift(i), lift(i + 1)) * Math.min(1, Math.max(0, (f - 0.7) / 0.2)));
    if (q.square) c.rect(q.x - r, q.y - r, r * 2, r * 2); else c.arc(q.x, q.y, r, 0, TAU);
    c.clip();
    c.translate(q.x, q.y); c.rotate(q.r); c.scale(q.s, q.s);
    if (child < 5) { c.fillStyle = at(i + 1).bg; c.fillRect(-3, -3, 6, 6); } else paint(i + 1, f, t, depth + 1, child);
    c.restore();
  };

  // Real links laid over the drawing, so they work with a mouse, a finger or a keyboard.
  const links: HTMLAnchorElement[] = [];
  const placeSpots = (spots: Spot[], m: DOMMatrix) => {
    while (links.length < spots.length) { const a = document.createElement('a'); a.className = 'spot'; document.body.append(a); links.push(a); }
    const d = W / innerWidth;
    links.forEach((a, n) => {
      const s = spots[n]; a.hidden = !s; if (!s) return;
      const q = m.transformPoint({ x: s.x, y: s.y }), size = (s.r * 2 * Math.hypot(m.a, m.b)) / d;
      if (a.getAttribute('href') !== s.href) { a.href = s.href; a.setAttribute('aria-label', s.label); }
      a.style.width = a.style.height = `${size}px`; a.style.transform = `translate(${q.x / d - size / 2}px, ${q.y / d - size / 2}px)`;
    });
  };

  let before = 0, speed = 0;
  startScroll(({ p, t, dt }) => {
    const raw = loop ? p * N : Math.min(p, 1) * (N - 1), i = Math.floor(raw) % N, u = raw - Math.floor(raw);
    const f = u - (Math.sin(u * TAU) / TAU) * 0.86; // linger on each scene, rush between them
    let step = Math.abs(i + f - before); if (loop && step > N / 2) step = N - step;
    before = i + f;
    speed += (Math.min(1, step / Math.max(dt, 0.004) / 1.6) - speed) * Math.min(1, dt * 7);

    const q = at(i).portal;
    // Centre of view follows p(1 - m^f)/(1 - m) in the complex plane, m = s·e^(ir).
    const k = Math.pow(q.s, f), ang = q.r * f;
    const nr = 1 - k * Math.cos(ang), ni = -k * Math.sin(ang);
    const dr = 1 - q.s * Math.cos(q.r), di = -q.s * Math.sin(q.r), dd = dr * dr + di * di;
    const gr = (nr * dr + ni * di) / dd, gi = (ni * dr - nr * di) / dd;
    const cx = q.x * gr - q.y * gi, cy = q.x * gi + q.y * gr;

    c.setTransform(R, 0, 0, R, W / 2, H / 2 + (drop - lift(i) - (lift(i + 1) - lift(i)) * f) * R);
    c.save(); c.scale(1 / k, 1 / k); c.rotate(-ang); c.translate(-cx, -cy);
    paint(i, f, t, 0, R / k);
    placeSpots(Math.abs(f) < 0.1 ? at(i).spots?.(t) ?? [] : [], c.getTransform());
    c.restore();
    world.overlay?.(c, { i, f, t, dt, speed: reducedMotion ? 0 : speed });

    caps.forEach((el, n) => {
      let d = raw - n; if (loop && d > N / 2) d -= N; if (loop && d < -N / 2) d += N;
      show(el, 1 - (Math.abs(d) - 0.2) / 0.1);
    });
  }, { infinite: loop });
}
