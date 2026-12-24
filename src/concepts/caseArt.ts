import { reducedMotion } from './motion';
import { setDisplayFont, TAU, view, type Scene } from './zoom/view';
import { loadLogos } from './zoom/draw';
import { CLIENTS } from './zoom/clients';
import { STEPS } from './zoom/stories';
import { flows, search, solar, vault, video } from './zoom/stack';

const LAP: Record<string, Scene> = { '100ms': video, 'alli-ai': search, 'mage-data': vault, inmobi: flows, 'scoop-solar': solar };
const NEXT: Record<string, Scene> = { '100ms': search, 'alli-ai': vault, 'mage-data': flows, inmobi: solar, 'scoop-solar': video };

/** Draws one scene into a card. Each plays its build once when it scrolls into view, then moves only while hovered or focused. */
export async function drawCards() {
  setDisplayFont('900 100px "Big Shoulders Display"');
  await Promise.all([document.fonts.load('900 100px "Big Shoulders Display"'), loadLogos()]).catch(console.error);
  const cards = [...document.querySelectorAll<HTMLElement>('[data-art]')].map((el) => ({ el, cv: el.querySelector('canvas')!, slug: el.dataset.art!, seen: false, begun: 0, hover: false, clock: 3 + Math.random() * 4, zoom: 0, dirty: true }));
  type Card = (typeof cards)[number];

  const draw = (k: Card, f: number) => {
    const d = Math.min(devicePixelRatio, 2), W = Math.round(k.cv.clientWidth * d), H = Math.round(k.cv.clientHeight * d); if (!W || !H) return false;
    if (k.cv.width !== W || k.cv.height !== H) { k.cv.width = W; k.cv.height = H; }
    const c = k.cv.getContext('2d', { alpha: false })!, half = Math.hypot(W, H) / 2, lap = k.slug in LAP, scene = LAP[k.slug] ?? CLIENTS[k.slug] ?? STEPS[k.slug];
    // Square cards crop to the middle of the scene; wide ones show its sides too.
    // A hero with data-at puts the scene's middle that far across, leaving room for text beside it.
    const at = innerWidth > 900 ? Number(k.el.dataset.at ?? 0.5) : 0.5, side = (1 - at) * W;
    const R = at !== 0.5 ? Math.min(side / 0.46, H / 1.08) : (W / H < 1.2 ? Math.min(W, H) * (lap ? 1.07 : 1) : half * (lap ? 0.95 : 1.14)) * (1 + k.zoom * 0.045);
    view.w = side / R; view.bare = at !== 0.5; view.h = H / 2 / R;
    c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = scene.bg; c.fillRect(0, 0, W, H);
    c.setTransform(R, 0, 0, R, W * at, H / 2 + (at === 0.5 ? -0.02 : 0.05) * R); scene.draw(c, f, k.clock);
    const next = NEXT[k.slug]; if (!next) return true;
    const q = scene.portal, r = q.s * 1.1; c.save(); c.beginPath(); if (q.square) c.rect(q.x - r, q.y - r, r * 2, r * 2); else c.arc(q.x, q.y, r, 0, TAU); c.clip();
    c.translate(q.x, q.y); c.rotate(q.r); c.scale(q.s, q.s); c.fillStyle = next.bg; c.fillRect(-3, -3, 6, 6); next.draw(c, 0, k.clock); c.restore();
    return true;
  };
  // data-ready lets the card fade its canvas in. It is set even if drawing fails, so a card never stays hidden.
  const paint = (k: Card, f: number) => {
    try { if (!draw(k, f)) return; } catch (e) { console.error(e); }
    k.cv.dataset.ready = '';
  };

  let last = 0, running = false;
  const tick = (now: number) => {
    const dt = Math.min(0.05, (now - last) / 1000); last = now; let busy = false;
    for (const k of cards) {
      if (!k.seen) continue;
      if (!k.begun) k.begun = now;
      const p = reducedMotion ? 1 : Math.min(1, (now - k.begun) / 1500), goal = k.hover ? 1 : 0;
      const live = !reducedMotion && (p < 1 || k.hover || Math.abs(k.zoom - goal) > 0.004);
      if (live) { k.clock += dt; k.zoom += (goal - k.zoom) * Math.min(1, dt * 7); }
      if (live || k.dirty) { paint(k, -0.7 * (1 - p)); k.dirty = false; }
      busy ||= live;
    }
    running = busy; if (busy) requestAnimationFrame(tick);
  };
  const wake = () => { if (!running) { running = true; last = performance.now(); requestAnimationFrame(tick); } };

  const seen = new IntersectionObserver((es) => { for (const e of es) if (e.isIntersecting) { cards.find((k) => k.cv === e.target)!.seen = true; seen.unobserve(e.target); } wake(); }, { threshold: 0.2 });
  const sized = new ResizeObserver((es) => { for (const e of es) cards.find((k) => k.cv === e.target)!.dirty = true; wake(); });
  for (const k of cards) {
    seen.observe(k.cv); sized.observe(k.cv);
    const on = (v: boolean) => () => { k.hover = v; wake(); };
    k.el.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') on(true)(); }); k.el.addEventListener('pointerleave', on(false)); k.el.addEventListener('focusin', on(true)); k.el.addEventListener('focusout', on(false));
  }
}
