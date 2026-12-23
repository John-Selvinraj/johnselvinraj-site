import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { TextGeometry } from 'three/examples/jsm/geometries/TextGeometry.js';
import { FontLoader } from 'three/examples/jsm/loaders/FontLoader.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import fontData from './helvetiker-bold.json';
import { startScroll, clamp01, mix, ramp, smooth, show } from './scroll';

/**
 * Nothing here is simulated. The marble's position, and every domino angle, is a
 * pure function of scroll, so the machine runs forwards and backwards exactly.
 */
const V = (x: number, y: number, z = 0) => new THREE.Vector3(x, y, z);
const FLOOR = -4;
const R = 0.42; // marble radius
const C = { room: '#A9CFC6', tomato: '#E5402B', sun: '#F5BC2F', cobalt: '#2442C4', plaster: '#F7F5F0', ink: '#17212B' };
const hash = (n: number) => { const v = Math.sin(n * 91.7 + 47.3) * 43758.5453; return v - Math.floor(v); };

export function run() {
  const canvas = document.getElementById('stage') as HTMLCanvasElement;
  const caps = [...document.querySelectorAll<HTMLElement>('.cap')];
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.toneMapping = THREE.NeutralToneMapping;
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(C.room);
  scene.fog = new THREE.Fog(C.room, 34, 80);
  scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.55;
  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 160);

  const sun = new THREE.DirectionalLight('#FFF3DC', 2.6);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -17, right: 17, top: 17, bottom: -17, near: 1, far: 70 });
  sun.shadow.normalBias = 0.04; sun.shadow.radius = 5;
  scene.add(sun, sun.target);

  const mat = (color: string, roughness = 0.5) => new THREE.MeshStandardMaterial({ color, roughness });
  const M = { tomato: mat(C.tomato, 0.35), sun: mat(C.sun, 0.45), cobalt: mat(C.cobalt, 0.4), plaster: mat(C.plaster, 0.7), ink: mat(C.ink, 0.5), room: mat(C.room, 0.95) };
  const add = (g: THREE.BufferGeometry, m: THREE.Material, p = V(0, 0), parent: THREE.Object3D = scene) => {
    const o = new THREE.Mesh(g, m); o.position.copy(p); o.castShadow = o.receiveShadow = true; parent.add(o); return o;
  };
  const font = new FontLoader().parse(fontData as never);
  const words = (s: string, size: number, depth: number, center = true) => {
    const g = new TextGeometry(s, { font, size, depth, curveSegments: 10, bevelEnabled: true, bevelSize: size * 0.018, bevelThickness: size * 0.025, bevelSegments: 3 });
    g.computeBoundingBox();
    const b = g.boundingBox!;
    if (center) g.translate(-(b.max.x + b.min.x) / 2, 0, -depth / 2);
    return g;
  };

  // Room
  add(new THREE.PlaneGeometry(400, 200), M.room, V(40, FLOOR)).rotation.x = -Math.PI / 2;
  add(new THREE.PlaneGeometry(400, 200), M.room, V(40, 0, -9));

  // ---------- Path: dense polyline of marble centres, with a calmer focus point for the camera ----------
  const pts: THREE.Vector3[] = [], focus: THREE.Vector3[] = [], marks: Record<string, number> = {};
  const curve = (ps: THREE.Vector3[], n = 200) => new THREE.CatmullRomCurve3(ps, false, 'centripetal').getPoints(n);
  const push = (ps: THREE.Vector3[], f?: (p: THREE.Vector3, u: number) => THREE.Vector3) => ps.forEach((p, i) => { pts.push(p); focus.push(f ? f(p, i / (ps.length - 1)) : p.clone()); });
  const mark = (n: string) => { marks[n] = pts.length - 1; };

  const TOP = 12;
  const FX = 31, FTOP = 6.6, FBOT = 0.6; // funnel centre and height
  const rail = curve([V(0, TOP), V(2.6, TOP - 0.02), V(6, TOP - 0.9), V(11, TOP - 1.7), V(17, TOP - 2.6, 0.6), V(22, TOP - 3.6, 1.6), V(26, TOP - 4.5, 2.9), V(FX - 1, FTOP + 0.3, 3.75)], 420);
  push(rail, (p, u) => p.clone().lerp(V(FX, FTOP), smooth(ramp(0.8, 1, u))));
  mark('funnel');
  const TURNS = 5;
  const funnelR = (u: number) => mix(3.9, 0.62, Math.pow(u, 0.8));
  const funnelY = (u: number) => mix(FTOP + 0.2, FBOT + 0.5, Math.pow(u, 1.35));
  const a0 = Math.atan2(3.75, -1);
  const spiral: THREE.Vector3[] = [];
  for (let i = 1; i <= 700; i++) { const u = i / 700, a = a0 - u * TURNS * Math.PI * 2; spiral.push(V(FX + Math.cos(a) * (funnelR(u) - R * 0.7), funnelY(u), Math.sin(a) * (funnelR(u) - R * 0.7))); }
  push(spiral, (p) => V(FX, p.y));
  mark('spout');
  const FY = FLOOR + R;
  push(curve([spiral[699], V(FX, FBOT - 0.6), V(FX + 0.1, FLOOR + 2.4), V(FX + 1.3, FY + 0.25), V(FX + 3.6, FY), V(FX + 8.4, FY)], 200), (p) => V(Math.max(FX, p.x), p.y));
  mark('hit');
  const D0 = FX + 8.4 + R; // near face of the first domino
  const doms = Array.from({ length: 10 }, (_, i) => { const h = 1.05 * Math.pow(1.25, i); return { h, x: 0, t: h * 0.15, w: h * 0.56 }; });
  doms.reduce((x, d) => { d.x = x + d.t; return d.x + d.h * 0.56; }, D0);
  const last = doms[9], END = last.x + last.h + 11;
  push(curve([V(D0 - R, FY), V(D0 + 1, FY, 1.3), V(doms[4].x, FY, 2.6), V(doms[7].x, FY, 4), V(last.x + 2, FY, 5), V(last.x + last.h, FY, 4.4), V(END - 2.5, FY, 1.6), V(END, FY, 0.6)], 500));
  mark('cup');
  marks.giant = pts.findIndex((q, i) => i > marks.hit && q.x > last.x);
  marks.felled = pts.findIndex((q, i) => i > marks.hit && q.x > last.x + last.h * 0.95);
  push([V(END + 0.02, FY - 0.1, 0.59), V(END + 0.05, FY - 0.34, 0.58)]);

  const len = [0];
  for (let i = 1; i < pts.length; i++) len.push(len[i - 1] + pts[i].distanceTo(pts[i - 1]));
  const sample = (arr: THREE.Vector3[], d: number, out: THREE.Vector3) => {
    let lo = 0, hi = len.length - 1;
    while (hi - lo > 1) { const m = (lo + hi) >> 1; len[m] <= d ? (lo = m) : (hi = m); }
    return out.copy(arr[lo]).lerp(arr[hi], clamp01((d - len[lo]) / (len[hi] - len[lo] || 1)));
  };

  // ---------- 1. Headline, with the marble as its full stop ----------
  const head = add(words('SOLO MARKETER', 1.5, 0.55, false), M.tomato, V(0, TOP - R - 0.02, -0.28));
  head.geometry.computeBoundingBox();
  head.position.x = -head.geometry.boundingBox!.max.x - R - 0.14;
  const shelfW = head.geometry.boundingBox!.max.x + 3.4;
  add(new RoundedBoxGeometry(shelfW, 0.4, 2.2, 4, 0.12), M.plaster, V(1.1 - shelfW / 2, TOP - R - 0.23));
  for (const x of [-1.6, 3 - shelfW]) add(new THREE.CylinderGeometry(0.16, 0.16, TOP - FLOOR, 20), M.plaster, V(x, (TOP + FLOOR) / 2 - R - 0.3, 0));

  // ---------- 2. 132 workflows pulled into two rails ----------
  const side = (p: THREE.Vector3, q: THREE.Vector3) => V(-(q.z - p.z), 0, q.x - p.x).normalize();
  const railPts = [-1, 1].map((s) => rail.filter((_, i) => i % 6 === 0 || i === 420).map((p, i, a) => {
    const n = side(a[Math.max(0, i - 1)], a[Math.min(a.length - 1, i + 1)]);
    return p.clone().addScaledVector(n, s * 0.27).add(V(0, -R * 0.86 + 0.02));
  }).filter((p) => p.x > 1.05 && p.x < FX - 3.4));
  railPts.forEach((ps) => add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(ps), 260, 0.085, 10), M.tomato));
  const tangle = [M.sun, M.cobalt, M.plaster, M.tomato];
  const strands: THREE.BufferGeometry[][] = [[], [], [], []];
  for (let i = 0; i < 132; i++) {
    const h = (k: number) => hash(i * 7 + k), s = i % 2, wild = V(0, 0);
    const ps = [V(1.6 + h(0) * 1.6, 5 + h(1) * 12, -7 + h(2) * 5.2)];
    for (let j = 1; j <= 5; j++) {
      const u = j / 6, tame = 1 - u * u;
      wild.set((h(j * 3) - 0.5) * 5, (h(j * 3 + 1) - 0.5) * 9, -0.8 - h(j * 3 + 2) * 5.4);
      ps.push(V(mix(2.4, 16, u), TOP - 1.6 - u * 1.2).addScaledVector(wild, tame));
    }
    const target = railPts[s][Math.floor(railPts[s].length * (0.62 + h(30) * 0.06))], end = railPts[s][Math.floor(railPts[s].length * 0.74)];
    const spin = (i / 132) * Math.PI * 2;
    ps.push(target.clone().add(V(0, Math.sin(spin) * 0.09, Math.cos(spin) * 0.09)), end.clone());
    strands[i % 4].push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(ps), 170, 0.034, 5));
  }
  strands.forEach((g, i) => add(mergeGeometries(g)!, tangle[i]));
  for (const i of [150, 285, 385]) {
    const p = rail[i]; add(new THREE.CylinderGeometry(0.12, 0.12, p.y - FLOOR, 16), M.plaster, V(p.x, (p.y + FLOOR) / 2 - 0.4, p.z));
    add(new RoundedBoxGeometry(0.24, 0.2, 0.9, 3, 0.06), M.plaster, V(p.x, p.y - R - 0.14, p.z));
  }

  // ---------- 3. The funnel ----------
  const prof: THREE.Vector2[] = [];
  for (let i = 0; i <= 50; i++) { const u = 1 - i / 50; prof.push(new THREE.Vector2(funnelR(u) + 0.02, funnelY(u) - R * 0.62)); }
  prof.push(new THREE.Vector2(4.5, FTOP + 0.25), new THREE.Vector2(4.5, FTOP + 0.05));
  for (let i = 0; i <= 50; i++) { const u = i / 50; prof.push(new THREE.Vector2(funnelR(u) + 0.2, funnelY(u) - R * 0.62 - 0.12)); }
  prof.push(new THREE.Vector2(0.82, FBOT - 0.6), new THREE.Vector2(0.64, FBOT - 0.6), prof[0].clone());
  const fm = M.sun.clone(); fm.side = THREE.DoubleSide;
  add(new THREE.LatheGeometry(prof, 96), fm, V(FX, 0));
  for (let i = 0; i < 3; i++) { const a = (i / 3) * Math.PI * 2 + 0.5; add(new THREE.CylinderGeometry(0.13, 0.13, FTOP - FLOOR, 16), M.plaster, V(FX + Math.cos(a) * 4.35, (FTOP + FLOOR) / 2, Math.sin(a) * 4.35)); }
  add(words('403%', 2.5, 0.8), M.cobalt, V(FX, FTOP + 0.3, -5.6));
  add(new RoundedBoxGeometry(9.4, 0.4, 1.8, 4, 0.12), M.plaster, V(FX, FTOP + 0.03, -5.6));

  // ---------- 4. David and Goliath ----------
  const dmats = [M.plaster, M.cobalt, M.sun];
  const pivots = doms.map((d, i) => {
    const g = new THREE.Group(); g.position.set(d.x, FLOOR, 0); scene.add(g);
    add(new RoundedBoxGeometry(d.t, d.h, d.w, 4, d.t * 0.16), i === 9 ? M.tomato : dmats[i % 3], V(-d.t / 2, d.h / 2), g);
    return g;
  });
  const arr = words('$1.8M', last.h * 0.205, 0.22);
  arr.applyMatrix4(new THREE.Matrix4().makeBasis(V(0, 1, 0), V(0, 0, -1), V(-1, 0, 0)));
  add(arr, M.plaster, V(-last.t - 0.05, last.h / 2, last.h * 0.1), pivots[9]);

  // ---------- 5. The cup ----------
  add(new THREE.TorusGeometry(0.72, 0.16, 20, 60), M.cobalt, V(END + 0.05, FLOOR + 0.05, 0.58)).rotation.x = Math.PI / 2;
  add(new THREE.CircleGeometry(0.7, 48), M.ink, V(END + 0.05, FLOOR + 0.012, 0.58)).rotation.x = -Math.PI / 2;
  const signW: THREE.Mesh[] = [];
  let sx = 0;
  for (const ch of 'LET\'S TALK') {
    if (ch === ' ') { sx += 0.9; continue; }
    const g = words(ch, 1.7, 0.6, false), b = g.boundingBox!;
    g.translate(-b.min.x, 0, -0.3);
    const m = add(g, M.tomato, V(sx, FLOOR, -2.6)); m.userData.x = sx; signW.push(m);
    sx += b.max.x - b.min.x + 0.2;
  }
  signW.forEach((m) => { m.position.x = END + 0.05 + m.userData.x - sx / 2; });

  // Marble
  const ball = add(new THREE.SphereGeometry(R, 64, 48), new THREE.MeshStandardMaterial({ color: '#F2F4F5', metalness: 1, roughness: 0.08, envMapIntensity: 2.2 }));
  const scuff = new THREE.Mesh(new THREE.TorusGeometry(R * 0.995, 0.018, 8, 64), M.tomato); ball.add(scuff); // makes the roll visible

  // ---------- Scroll timeline ----------
  const L = (n: string) => len[marks[n]];
  const total = len[len.length - 1];
  const time: [number, number][] = [[0, 0], [0.05, 0], [0.32, L('funnel') * 0.93], [0.36, L('funnel')], [0.56, L('spout')], [0.63, L('hit')], [0.8, L('giant')], [0.88, L('felled')], [0.95, L('cup')], [0.96, total], [1, total]];
  const headW = shelfW + 2.4, mid = 1.6 - shelfW / 2;
  const cams: { s: number; off: THREE.Vector3; look: THREE.Vector3; w: number }[] = [
    { s: 0, off: V(mid + 1.4, 2.6, 21), look: V(mid, -0.5), w: headW },
    { s: 0.05, off: V(mid + 1.4, 2.6, 21), look: V(mid, -0.5), w: headW },
    { s: 0.13, off: V(4.5, 3.2, 14.5), look: V(1.2, -0.8, -1), w: 10 },
    { s: 0.23, off: V(-5, 4.2, 11), look: V(1.6, -0.8), w: 9 },
    { s: 0.36, off: V(1.5, 11, 16.5), look: V(0, 1.3, -1.4), w: 13 },
    { s: 0.5, off: V(-1, 11.5, 9.5), look: V(0, 2.4, -1), w: 12.5 },
    { s: 0.6, off: V(-3, 3.4, 14), look: V(2, 0.6), w: 10 },
    { s: 0.68, off: V(-5, 3.8, 12), look: V(2.2, 1, -1), w: 10 },
    { s: 0.78, off: V(-9, 6, 21), look: V(0.5, 2.9, -2.5), w: 19 },
    { s: 0.87, off: V(-3, 18, 13), look: V(-3.4, 0, -3.6), w: 14 },
    { s: 0.9, off: V(-2, 17, 13), look: V(-2.6, 0, -3.4), w: 14 },
    { s: 0.965, off: V(0, 3, 17), look: V(0, 1.1, -2), w: 15 },
    { s: 1, off: V(0, 3, 17), look: V(0, 1.1, -2), w: 15 },
  ];
  const slopes = time.map((_, i) => { if (!i || i === time.length - 1) return 0; const a = (time[i][1] - time[i - 1][1]) / (time[i][0] - time[i - 1][0]), b = (time[i + 1][1] - time[i][1]) / (time[i + 1][0] - time[i][0]); return a * b <= 0 ? 0 : (2 * a * b) / (a + b); });
  /** Monotone cubic, so the marble never rolls uphill between keys. */
  const distAt = (s: number) => {
    let i = 0; while (i < time.length - 2 && s > time[i + 1][0]) i++;
    const h = time[i + 1][0] - time[i][0], u = clamp01((s - time[i][0]) / h), u2 = u * u, u3 = u2 * u;
    return (2 * u3 - 3 * u2 + 1) * time[i][1] + (u3 - 2 * u2 + u) * h * slopes[i] + (3 * u2 - 2 * u3) * time[i + 1][1] + (u3 - u2) * h * slopes[i + 1];
  };

  const resize = () => { renderer.setSize(innerWidth, canvas.clientHeight, false); camera.aspect = innerWidth / canvas.clientHeight; };
  addEventListener('resize', resize); resize();

  const pos = V(0, 0), foc = V(0, 0), prev = V(0, 0), off = V(0, 0), look = V(0, 0), axis = V(0, 0), dq = new THREE.Quaternion();
  sample(pts, 0, prev);

  startScroll(({ p }) => {
    const d = distAt(p);
    sample(pts, d, pos); sample(focus, d, foc);
    // Roll without slipping: turn about the axis perpendicular to travel.
    axis.set(pos.z - prev.z, 0, -(pos.x - prev.x));
    const roll = axis.length();
    if (roll > 1e-5) ball.quaternion.premultiply(dq.setFromAxisAngle(axis.normalize(), roll / R));
    prev.copy(pos); ball.position.copy(pos);

    pivots.forEach((g, i) => {
      const dm = doms[i], q = Math.max(0, (pos.x - (i ? dm.x - dm.t : D0 - R)) / (dm.t + dm.h * 0.56));
      const past = d > L('hit') ? 1 : 0;
      const deg = i === 9 ? Math.min(90, 38 * q * q) : q < 1 ? 35 * q * q : 35 + 33 * (1 - Math.exp(-(q - 1) * 1.6));
      g.rotation.z = (-deg * past * Math.PI) / 180;
    });
    signW.forEach((m, i) => {
      const u = ramp(0.952 + i * 0.003, 0.97 + i * 0.003, p), b = 1 + 2.7 * Math.pow(u - 1, 3) + 1.7 * Math.pow(u - 1, 2);
      m.position.y = FLOOR - 2.4 * (1 - b); m.visible = u > 0;
    });

    let i = 0; while (i < cams.length - 2 && p > cams[i + 1].s) i++;
    const u = clamp01((p - cams[i].s) / (cams[i + 1].s - cams[i].s)), e = u * u * (3 - 2 * u);
    off.copy(cams[i].off).lerp(cams[i + 1].off, e); look.copy(cams[i].look).lerp(cams[i + 1].look, e);
    const w = mix(cams[i].w, cams[i + 1].w, e), dist = off.distanceTo(look);
    const half = Math.max((w / camera.aspect) / 2, w * 0.345);
    camera.fov = (2 * Math.atan(half / dist) * 180) / Math.PI;
    camera.position.copy(foc).add(off); camera.lookAt(look.add(foc));
    camera.setViewOffset(innerWidth, canvas.clientHeight, 0, canvas.clientHeight * 0.07, innerWidth, canvas.clientHeight);
    sun.target.position.copy(foc); sun.position.copy(foc).add(V(-9, 24, 15));

    caps.forEach((c) => {
      const a = +c.dataset.from!, b = +c.dataset.to!;
      show(c, Math.min(a === 0 ? 1 : ramp(a, a + 0.015, p), b >= 1 ? 1 : 1 - ramp(b - 0.015, b, p)));
    });
    renderer.render(scene, camera);
  });
}
