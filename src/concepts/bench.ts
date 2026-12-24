/** The skills page's workbench. Every tool lies in a pile; scrolling to a problem makes the right ones jump out and stack up under the result. */
interface Disc {
  el: HTMLElement; art: SVGElement; key: string;
  /** Size next to the others. Tools with a result behind them are the big ones. */
  big: number; r: number; x: number; y: number; vx: number; vy: number;
  /** Turn of the logo, the slight lean it rests at, and its size next to its size in the pile. */
  a: number; lean: number; s: number;
  /** Seconds spent resting too high in the pile, and where it was a frame ago. */
  high: number; px: number; py: number;
  /** What is on screen now: place, turn and size. */
  shown: { x: number; y: number; a: number; s: number };
  /** free: in the pile. wait: about to move to its next place. fly: on its way there. dock: in the stack. hand: held by the pointer. */
  mode: 'free' | 'wait' | 'fly' | 'dock' | 'hand';
  slot?: HTMLElement;
}
const BIG: Record<string, number> = { hubspot: 1.4, ads: 1.4, claude: 1.34, alli: 1.24, linkedin: 1.2, salesforce: 1.22, astro: 1.02, cloudflare: 1.06, yext: 1.02, clearbit: 1.06, databox: 1.06, customerio: 1.06 };
const GRAVITY = 2600, STEP = 1 / 120;
const spread = (n: number) => (Math.random() * 2 - 1) * n;

export function bench(root: HTMLElement) {
  const shop = root.querySelector<HTMLElement>('.shop')!, pile = root.querySelector<HTMLElement>('.pile')!;
  const panes = [...root.querySelectorAll<HTMLElement>('.pane')];
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  let wide = 0, floor = 0, unit = 40, crest = 0, age = 0, hops = 0, now = -1, frame = 0, last = 0, owed = 0, still = 0, inView = true;
  let timers: number[] = [];
  root.classList.add('live');

  const all: Disc[] = [...pile.querySelectorAll<HTMLElement>('.disc')].map((el, i) => ({
    el, art: el.querySelector('svg')!, key: el.dataset.tool!, big: el.dataset.side === undefined ? BIG[el.dataset.tool!] ?? 1.14 : 0.86 + (i % 3) * 0.06, r: 40, x: 0, y: 0, vx: 0, vy: 0, a: spread(2), lean: spread(0.3), s: 1, high: 0, px: 0, py: 0, shown: { x: NaN, y: 0, a: 0, s: 1 }, mode: 'free',
  }));
  /** The tools in play. Small screens leave some out, so the rest stay big enough to recognize. */
  let discs = all;

  const size = () => {
    wide = shop.clientWidth; floor = shop.clientHeight;
    for (const d of all) {
      const out = wide <= 900 && d.el.dataset.extra !== undefined;
      if (d.el.hidden && !out) { d.x = wide * Math.random(); d.y = -unit * (2 + Math.random() * 12); d.vx = d.vy = 0; }
      d.el.hidden = out;
    }
    discs = all.filter((d) => !d.el.hidden);
    // The space under each problem is kept free for the pile. The tools are sized to fill most of it, so they never cover the buttons.
    const low = parseFloat(getComputedStyle(panes[0]).paddingBottom), old = unit;
    unit = Math.min(80, Math.max(14, Math.sqrt((low * 0.7 * wide) / (3.48 * discs.reduce((sum, d) => sum + d.big * d.big, 0)))));
    for (const d of discs) {
      d.r = unit * d.big; d.el.style.setProperty('--d', `${d.r * 2}px`); d.shown.x = NaN;
      if (old !== unit) d.x = Math.min(wide - d.r, d.x);
    }
    crest = floor - low + unit * 0.8;
    wake();
  };

  /** Where a tool sits in the stack, measured live so late fonts and resizes can't put it out of place. */
  const seat = (slot: HTMLElement) => {
    const a = slot.getBoundingClientRect(), b = shop.getBoundingClientRect(), h = a.height;
    return { x: a.left - b.left + h / 2, y: a.top - b.top + h / 2, r: h / 2 };
  };

  /** A tool left on top of the others hops to the lowest free place nearby. */
  const descend = (d: Disc, solid: Disc[]) => {
    let best = -Infinity, to = d.x;
    for (let x = d.r; x <= wide - d.r; x += unit / 2) {
      let y = floor - d.r;
      for (const o of solid) { const gap = o.r + d.r, dx = Math.abs(x - o.x); if (o !== d && dx < gap) y = Math.min(y, o.y - Math.sqrt(gap * gap - dx * dx)); }
      const score = y - Math.abs(x - d.x) * 0.12; if (score > best) { best = score; to = x; }
    }
    // Just high enough to clear its neighbors, so it stays off the buttons.
    const up = Math.sqrt(2 * GRAVITY * unit * 1.1); d.vy = -up; d.vx = (to - d.x) / ((2 * up) / GRAVITY + 0.04);
  };

  /** One slice of time for the pile: fall, push apart, bounce. The longer it has been left alone, the more it slows, so it always comes to rest. */
  const settle = () => {
    const solid = discs.filter((d) => d.mode === 'free' || d.mode === 'hand'), drag = age > 1.6 ? Math.max(0.86, 1 - (age - 1.6) * 0.06) : 1;
    for (const d of solid) if (d.mode === 'free') {
      d.high = d.y < crest && Math.hypot(d.vx, d.vy) < 60 ? d.high + STEP : 0;
      if (d.high > 0.2 && hops < 3) { d.high = 0; hops++; age = Math.min(age, 0.6); descend(d, solid); }
      d.vy += GRAVITY * STEP; d.x += d.vx * STEP; d.y += d.vy * STEP;
    }
    for (let k = 0; k < 6; k++) {
      for (let i = 0; i < solid.length; i++) for (let j = i + 1; j < solid.length; j++) {
        const a = solid[i], b = solid[j], dx = b.x - a.x, dy = b.y - a.y, min = a.r + b.r, q = dx * dx + dy * dy;
        if (q >= min * min || !q) continue;
        const l = Math.sqrt(q), nx = dx / l, ny = dy / l, wa = a.mode === 'free' ? 1 / (a.r * a.r) : 0, wb = b.mode === 'free' ? 1 / (b.r * b.r) : 0, w = wa + wb;
        if (!w) continue;
        const push = (Math.max(0, min - l - 0.3) * 0.9) / w;
        a.x -= nx * push * wa; a.y -= ny * push * wa; b.x += nx * push * wb; b.y += ny * push * wb;
        const v = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny;
        if (v >= 0) continue;
        const hit = (-(1 + (v < -180 ? 0.28 : 0)) * v) / w;
        a.vx -= hit * nx * wa; a.vy -= hit * ny * wa; b.vx += hit * nx * wb; b.vy += hit * ny * wb;
      }
      for (const d of solid) if (d.mode === 'free') {
        if (d.y > floor - d.r) { d.y = floor - d.r; if (d.vy > 0) d.vy = d.vy > 180 ? -d.vy * 0.34 : 0; d.vx *= 0.996; }
        if (d.x < d.r) { d.x = d.r; if (d.vx < 0) d.vx *= -0.4; } else if (d.x > wide - d.r) { d.x = wide - d.r; if (d.vx > 0) d.vx *= -0.4; }
      }
    }
    for (const d of solid) if (d.mode === 'free') { d.vx *= 0.998 * drag; d.vy *= 0.999 * drag; if (Math.hypot(d.vx, d.vy) < 9) { d.vx *= 0.8; d.vy *= 0.8; } }
  };

  /** Draws what has visibly moved and says whether anything did. A full pile always trembles a little, so the longer it is left alone, the less a tiny move counts. */
  const draw = () => {
    const slack = 0.25 + Math.max(0, age - 1.4) * 0.3; let moved = false;
    for (const d of discs) {
      const was = d.shown;
      if (d.mode === 'free' && Math.hypot(d.x - was.x, d.y - was.y) < slack && Math.abs(d.a - was.a) * d.r < slack && Math.abs(d.s - was.s) < 0.003) continue;
      was.x = d.x; was.y = d.y; was.a = d.a; was.s = d.s; if (d.mode === 'free') moved = true;
      d.el.style.transform = `translate3d(${(d.x - d.r).toFixed(2)}px, ${(d.y - d.r).toFixed(2)}px, 0) scale(${d.s.toFixed(4)})`;
      d.art.style.transform = `rotate(${d.a.toFixed(4)}rad)`;
    }
    return moved;
  };

  const tick = (time: number) => {
    frame = 0;
    const dt = Math.min(0.034, (time - last) / 1000 || 0.016); last = time; age += dt;
    for (owed += dt; owed >= STEP; owed -= STEP) {
      settle();
      for (const d of discs) {
        if (d.mode === 'fly' && d.slot) {
          // A loose spring: it swings up out of the pile and into place.
          const to = seat(d.slot);
          d.vx += ((to.x - d.x) * 46 - d.vx * 9.6) * STEP; d.vy += ((to.y - d.y) * 46 - d.vy * 9.6) * STEP;
          d.x += d.vx * STEP; d.y += d.vy * STEP;
          if (Math.hypot(to.x - d.x, to.y - d.y) < 16) land(d);
        }
      }
    }
    let busy = false;
    for (const d of discs) {
      const to = d.slot && d.mode !== 'hand' ? seat(d.slot) : null, want = to && d.mode !== 'free' ? to.r / d.r : 1, ease = 1 - Math.exp(-dt * 14);
      d.s += (want - d.s) * ease;
      if (d.mode === 'free') {
        // Rolling turns the logo; at rest it leans back to nearly upright, so every tool can be read.
        d.a += (d.x - d.px) / d.r - (d.a - d.lean) * Math.min(1, dt * 5);
      } else {
        d.a += -d.a * ease;
        if (d.mode === 'dock' && to) { d.x += (to.x - d.x) * (1 - Math.exp(-dt * 26)); d.y += (to.y - d.y) * (1 - Math.exp(-dt * 26)); if (Math.hypot(to.x - d.x, to.y - d.y) > 0.05 || Math.abs(d.a) > 0.002) busy = true; }
        else busy = true;
        if (Math.abs(want - d.s) > 0.002) busy = true;
      }
      d.px = d.x; d.py = d.y;
    }
    if (draw()) busy = true;
    still = busy ? 0 : still + 1;
    if (still < 10) wake();
  };
  const wake = () => { if (!frame && inView && !document.hidden && !calm.matches) frame = requestAnimationFrame(tick); };
  const stir = () => { still = age = hops = 0; if (calm.matches) place(); else wake(); };

  /** Without motion: work out where everything ends up, then show that. */
  const place = () => {
    for (const d of discs) if (d.slot) { const to = seat(d.slot); d.mode = 'dock'; d.x = to.x; d.y = to.y; d.s = to.r / d.r; d.a = 0; } else { d.s = 1; d.a = d.lean; }
    for (let i = 0; i < 900; i++) settle();
    draw();
  };

  const count = (pane: HTMLElement, up: number, of: number) => {
    const el = pane.querySelector<HTMLElement>('[data-number]')!, full = Number(el.dataset.number), digits = (el.dataset.number!.split('.')[1] ?? '').length;
    const say = (n: number) => { el.textContent = `${el.dataset.before ?? ''}${n.toFixed(digits)}${el.dataset.after ?? ''}`; };
    pane.style.setProperty('--up', String(up));
    const to = (full * up) / of, from = parseFloat(el.dataset.at ?? '0'); el.dataset.at = String(to);
    if (full <= 1 || calm.matches) return say(full);
    if (!up) return say(0);
    const start = performance.now();
    const run = (t: number) => {
      const p = Math.min(1, (t - start) / 480); if (el.dataset.at !== String(to)) return;
      say(from + (to - from) * (1 - (1 - p) ** 3)); if (p < 1) requestAnimationFrame(run);
    };
    requestAnimationFrame(run);
  };

  const land = (d: Disc) => {
    d.mode = 'dock'; d.vx = d.vy = 0; d.slot!.classList.add('in');
    const pane = d.slot!.closest<HTMLElement>('.pane')!, all = pane.querySelectorAll('.stack li').length;
    count(pane, pane.querySelectorAll('.stack li.in').length, all);
  };

  const show = (i: number) => {
    if (i === now) return;
    const first = now < 0, pane = panes[i], from = panes[now]; now = i;
    timers.forEach(clearTimeout); timers = [];
    panes.forEach((p, n) => p.classList.toggle('on', n === i));
    const slots = [...pane.querySelectorAll<HTMLElement>('.stack li')].reverse(), wanted = new Set(slots.map((s) => s.dataset.tool));
    // Tools from the last problem drop back into the pile, unless this one needs them too.
    for (const d of discs) if (d.slot) {
      d.slot.classList.remove('in'); d.slot = undefined; d.el.classList.remove('up');
      if (d.mode === 'hand') continue;
      if (wanted.has(d.key)) { d.mode = 'wait'; d.el.classList.add('up'); continue; }
      d.mode = 'free'; d.vx = spread(260); d.vy = -80 - Math.random() * 260;
    }
    if (slots.length) count(pane, 0, slots.length);
    slots.forEach((slot, n) => {
      const go = () => {
        const d = discs.find((x) => x.key === slot.dataset.tool)!;
        d.slot = slot; d.el.classList.add('up'); d.el.classList.remove('held');
        if (calm.matches) { d.mode = 'dock'; slot.classList.add('in'); return; }
        d.mode = 'fly'; d.vy = Math.min(d.vy, 0) - 760; d.a = -Math.PI * 2 * Math.sign(d.x - wide / 2 || 1); stir();
      };
      if (calm.matches) go(); else timers.push(window.setTimeout(go, (first ? 700 : 330) + n * 230));
    });
    if (calm.matches && slots.length) count(pane, slots.length, slots.length);
    // The next problem's colors open out from where its tools will stack.
    const coats = shop.querySelectorAll<HTMLElement>('.paint'), top = coats[coats.length - 1], coat = top.cloneNode() as HTMLElement;
    coat.removeAttribute('style'); coat.style.cssText = pane.style.cssText;
    if (i) coat.dataset.pane = String(i); else delete coat.dataset.pane;
    top.after(coat);
    const clean = () => { while (coat.previousElementSibling?.classList.contains('paint')) coat.previousElementSibling.remove(); };
    if (first || calm.matches) clean();
    else {
      const css = getComputedStyle(coat), at = `${css.getPropertyValue('--cx')} ${css.getPropertyValue('--cy')}`;
      coat.animate([{ clipPath: `circle(0 at ${at})` }, { clipPath: `circle(${Math.hypot(wide, floor)}px at ${at})` }], { duration: 850, easing: 'cubic-bezier(.6,0,.2,1)' }).finished.then(clean, () => {});
    }
    // Stepping through with the keyboard stays on "Next problem". Arriving from the list starts at the first link.
    const held = document.activeElement;
    if (from?.contains(held)) pane.querySelector<HTMLElement>(held!.matches('[data-next]') ? '[data-next]' : 'a')?.focus({ preventScroll: true });
    stir();
  };

  // Each problem gets an equal share of the scroll. Jumping there is instant, because the screen itself stays put.
  const room = () => root.offsetHeight - shop.offsetHeight;
  const follow = () => show(Math.min(panes.length - 1, Math.max(0, Math.floor((-root.getBoundingClientRect().top / room()) * panes.length))));
  const jump = (i: number) => { scrollTo({ top: root.offsetTop + (i ? ((i + 0.4) / panes.length) * room() : 0), behavior: 'instant' }); show(i); };
  const linked = () => panes.findIndex((p) => p.id && `#${p.id}` === decodeURIComponent(location.hash));

  root.addEventListener('click', (e) => {
    const link = (e.target as Element).closest<HTMLAnchorElement>('a[href^="#"]'); if (!link || e.metaKey || e.ctrlKey) return;
    const i = panes.findIndex((p) => p.id && `#${p.id}` === link.hash);
    e.preventDefault();
    if (i < 0) { document.querySelector(link.hash)?.scrollIntoView({ behavior: calm.matches ? 'auto' : 'smooth' }); return; }
    jump(i); history.replaceState(history.state, '', link.hash);
  });
  root.addEventListener('focusin', (e) => { const i = panes.indexOf((e.target as Element).closest('.pane') as HTMLElement); if (i >= 0 && i !== now) jump(i); });
  addEventListener('scroll', follow, { passive: true });
  addEventListener('hashchange', () => { if (linked() >= 0) jump(linked()); });

  // The pile is there to be played with: pick a tool up and throw it, or tap it to make it hop.
  let held: { d: Disc; x: number; y: number; t: number; moved: number } | null = null, grabbed = false;
  const find = (e: Event) => discs.find((d) => d.el === (e.target as Element).closest('.disc'));
  const hop = (d: Disc) => { if (d.mode !== 'free') return; d.vy = -760 - Math.random() * 320; d.vx += spread(220); stir(); };
  pile.addEventListener('pointerdown', (e) => {
    const d = find(e); grabbed = false;
    if (!d || d.mode !== 'free' || e.button || e.pointerType === 'touch' || calm.matches) return;
    e.preventDefault(); d.el.setPointerCapture(e.pointerId); d.el.classList.add('held'); d.mode = 'hand'; d.vx = d.vy = 0; grabbed = true;
    held = { d, x: e.clientX, y: e.clientY, t: e.timeStamp, moved: 0 }; stir();
  });
  pile.addEventListener('pointermove', (e) => {
    if (!held || held.d.mode !== 'hand') return;
    const { d } = held, dx = e.clientX - held.x, dy = e.clientY - held.y, dt = Math.max(4, e.timeStamp - held.t) / 1000;
    d.x = Math.min(wide - d.r, Math.max(d.r, d.x + dx)); d.y = Math.min(floor - d.r, d.y + dy);
    d.vx += (dx / dt - d.vx) * 0.4; d.vy += (dy / dt - d.vy) * 0.4;
    held.x = e.clientX; held.y = e.clientY; held.t = e.timeStamp; held.moved += Math.hypot(dx, dy); stir();
  });
  const drop = (e: PointerEvent) => {
    if (!held) return; const { d, moved, t } = held; held = null; d.el.classList.remove('held'); if (d.mode !== 'hand') return;
    d.mode = 'free'; const cap = Math.min(1, 2400 / (Math.hypot(d.vx, d.vy) || 1)); d.vx *= cap; d.vy *= cap;
    if (e.timeStamp - t > 90) d.vx = d.vy = 0;
    if (moved < 6) hop(d); stir();
  };
  pile.addEventListener('pointerup', drop); pile.addEventListener('pointercancel', drop);
  pile.addEventListener('click', (e) => { const d = find(e); if (d && !grabbed && !calm.matches) hop(d); });

  // It rains tools on arrival, in a different order each time.
  size();
  [...discs].sort(() => Math.random() - 0.5).forEach((d, i) => { d.x = wide * (0.04 + 0.92 * ((i * 0.618034) % 1)); d.y = calm.matches ? floor - d.r - (i % 5) * unit * 2 : -d.r - i * unit * 1.5; });
  new ResizeObserver(size).observe(shop); document.fonts?.ready.then(stir);
  new IntersectionObserver(([e]) => { inView = e.isIntersecting; if (inView) stir(); }).observe(root);
  document.addEventListener('visibilitychange', wake);
  if (linked() >= 0) jump(linked()); else follow();
}
