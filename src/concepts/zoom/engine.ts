import { startScroll, show, reducedMotion } from '../scroll';
import { setDisplayFont, TAU, view, type Spot, type World } from './view';

/**
 * Endless zoom. Scenes are drawn in units where 1 is half the screen diagonal.
 * Each scene has one portal, a similarity transform that places the next scene
 * inside it. Zooming along the portal's own spiral keeps the join seamless,
 * and by default the last scene's portal holds the first scene, so it never
 * ends. With loop: false the page scrolls once through and stops on the last scene.
 */
export * from './view';

export async function run(world: World) {
  setDisplayFont(world.font);
  // A font or logo that fails to load must not leave the page without its drawing.
  await Promise.all([document.fonts.load(world.font), world.ready?.()]).catch(console.error);
  const { scenes, loop = true, drop = 0 } = world, N = scenes.length;
  const canvas = document.getElementById('stage') as HTMLCanvasElement;
  const c = canvas.getContext('2d', { alpha: false })!;
  const caps = [...document.querySelectorAll<HTMLElement>('.cap')];
  let W = 0, H = 0, R = 0, reach = 1.03;
  // Phone screens pack about 3 pixels per point, so a canvas at 2 looks soft there. Larger screens stay at 2 to keep scrolling smooth.
  let cap = Math.min(screen.width, screen.height) <= 640 ? 3 : 2;
  /** Sizes the canvas, and says whether it changed. Setting the size clears it, so an unchanged one is left alone. */
  const resize = () => {
    const d = Math.min(devicePixelRatio, cap), w = Math.floor(innerWidth * d), h = Math.floor(canvas.clientHeight * d);
    if (w === W && h === H) return false;
    W = canvas.width = w; H = canvas.height = h; R = Math.hypot(W, H) / 2;
    view.w = W / 2 / R; view.h = H / 2 / R;
    const air = world.air?.() ?? 1;
    R *= air; view.w /= air; view.h /= air; reach = ((1 + drop) / air) * (air < 1 ? 1.01 : 1.03);
    return true;
  };
  resize();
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

  let before = 0, speed = 0, last: { p: number; t: number } | undefined;
  const render = (p: number, t: number, dt: number) => {
    last = { p, t };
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
  };
  // Repaint at once, so a resized canvas is never seen blank.
  addEventListener('resize', () => { if (resize() && last) render(last.p, last.t, 0); });

  // If scrolling runs slowly, draw fewer pixels. If that does not help (a 30 fps power saver, say), go back and stop trying.
  let clock = 0, lastP = -1, moved = false, sum = 0, count = 0, trial = 0, back = 2, settled = false;
  document.addEventListener('visibilitychange', () => { clock = 0; });
  const adapt = (p: number) => {
    const now = performance.now(), gap = now - clock, moving = p !== lastP, steady = moving && moved;
    clock = now; lastP = p; moved = moving;
    if (settled || !steady || gap > 250) return;
    sum += gap; if (++count < 45) return;
    const avg = sum / count; sum = count = 0;
    if (trial && avg > trial * 0.85) { cap = back; settled = true; }
    else {
      const next = (devicePixelRatio > 2 ? [2] : [1.5, 1.25]).find((v) => v < Math.min(devicePixelRatio, cap));
      if (avg <= 22 || !next) { trial = 0; return; }
      back = cap; trial = avg; cap = next;
    }
    if (resize()) clock = 0; // the frame after a resize is not a fair sample
  };

  let shown = false;
  startScroll(({ p, t, dt }) => {
    adapt(p);
    render(p, t, dt);
    if (!shown) { shown = true; document.body.classList.add('painted'); }
  }, { infinite: loop });
}
