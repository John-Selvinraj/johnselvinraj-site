import * as THREE from 'three';
import { startScroll, smooth, ramp, mix, show, reducedMotion } from './scroll';

/**
 * Double anamorphosis. Every shard sits where a sight line from camera A
 * (through a pixel of word A) crosses a sight line from camera B, 90 degrees
 * round (through a pixel of word B). So one static cloud reads as both words.
 */
const D = 34; // camera distance; the maths below is only exact at this distance
const H = 4; // letter height
const PX = 40; // mask pixels per unit
const COUNT = 24000;

type Look = { a: string; b: string; bg: string; ink: string; shade: string };
const LOOKS: Look[] = [
  { a: 'SOLO', b: 'AGENCY', bg: '#2B46DB', ink: '#FFFFFF', shade: '#8EA0FF' },
  { a: '132', b: '2', bg: '#F5B70A', ink: '#1B1633', shade: '#5A3A12' },
  { a: '100MS', b: '348%', bg: '#5B1230', ink: '#FFB3C7', shade: '#C2476F' },
  { a: 'DAVID', b: '$1.8M', bg: '#C9D3DC', ink: '#14304A', shade: '#4B7192' },
  { a: 'CHURN', b: '-88%', bg: '#0E4A3C', ink: '#D9F26B', shade: '#6FA04A' },
  { a: 'LET’S', b: 'TALK', bg: '#2B46DB', ink: '#FFFFFF', shade: '#8EA0FF' },
];

interface Mask { hit(u: number, v: number): boolean; cells: [number, number][]; width: number }

function makeMask(text: string): Mask {
  const c = document.createElement('canvas');
  const x = c.getContext('2d', { willReadFrequently: true })!;
  x.font = '400 100px Anton';
  const cap = x.measureText('H').actualBoundingBoxAscent;
  const size = (100 * H * PX) / cap;
  x.font = `400 ${size}px Anton`;
  const w = Math.ceil(x.measureText(text).width);
  const h = Math.ceil(H * PX * 1.3);
  c.width = w; c.height = h;
  x.font = `400 ${size}px Anton`;
  x.textBaseline = 'alphabetic';
  x.fillText(text, 0, h / 2 + (H * PX) / 2);
  const data = x.getImageData(0, 0, w, h).data;
  const cells: [number, number][] = [];
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++)
    if (data[(j * w + i) * 4 + 3] > 128) cells.push([(i + 0.5 - w / 2) / PX, (h / 2 - j - 0.5) / PX]);
  return {
    cells, width: w / PX,
    hit(u, v) {
      const i = Math.floor(u * PX + w / 2), j = Math.floor(h / 2 - v * PX);
      return i >= 0 && j >= 0 && i < w && j < h && data[(j * w + i) * 4 + 3] > 128;
    },
  };
}

function solve(A: Mask, B: Mask): Float32Array {
  const out = new Float32Array(COUNT * 3);
  const pick = (m: Mask) => m.cells[(Math.random() * m.cells.length) | 0];
  let n = 0, guard = 0;
  while (n < COUNT && guard++ < COUNT * 30) {
    const fromA = n % 2 === 0;
    const [p, v] = pick(fromA ? A : B);
    for (let tries = 0; tries < 60; tries++) {
      const [q] = pick(fromA ? B : A);
      const u = fromA ? p : q, w = fromA ? q : p;
      const X = (u + (u * w) / D) / (1 + (u * w) / (D * D));
      const Z = -w * (1 - X / D);
      const tA = 1 - Z / D, tB = 1 - X / D;
      const Y = v * (fromA ? tA : tB);
      if (!(fromA ? B.hit(w, Y / tB) : A.hit(u, Y / tA))) continue;
      out.set([X, Y, Z], n * 3);
      n++;
      break;
    }
  }
  return out;
}

export async function run() {
  await document.fonts.load('400 100px Anton', '0123456789');
  const canvas = document.getElementById('stage') as HTMLCanvasElement;
  const dial = document.getElementById('dial')!;
  const caps = [...document.querySelectorAll<HTMLElement>('.cap')];

  const masks = LOOKS.map((l) => [makeMask(l.a), makeMask(l.b)] as const);
  const clouds = masks.map(([a, b], k) => {
    const pts = solve(a, b);
    if (k % 2) for (let i = 0; i < pts.length; i += 3) { pts[i] *= -1; pts[i + 2] *= -1; } // each sculpture is half a turn on
    return pts;
  });
  // The red one: a shard near both cameras, so it is seen from both sides.
  const heroes = clouds.map((c, k) => {
    const s = k % 2 ? -1 : 1;
    let best = 0, score = -1e9;
    for (let i = 0; i < c.length; i += 3) {
      const val = s * (c[i] + c[i + 2]) - Math.abs(c[i + 1]) * 0.6;
      if (val > score) { score = val; best = i; }
    }
    return new THREE.Vector3(c[best], c[best + 1], c[best + 2]);
  });

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 120);

  const geo = new THREE.InstancedBufferGeometry();
  const box = new THREE.BoxGeometry(1, 1, 0.4);
  geo.index = box.index;
  geo.setAttribute('position', box.attributes.position);
  geo.setAttribute('normal', box.attributes.normal);
  geo.instanceCount = COUNT;
  const from = new THREE.InstancedBufferAttribute(clouds[0].slice(), 3);
  const to = new THREE.InstancedBufferAttribute(clouds[1].slice(), 3);
  const rnd = new THREE.InstancedBufferAttribute(new Float32Array(COUNT * 4).map(() => Math.random()), 4);
  geo.setAttribute('aFrom', from); geo.setAttribute('aTo', to); geo.setAttribute('aRnd', rnd);

  const uniforms = {
    uM: { value: 0 }, uSize: { value: 0.074 },
    uInk: { value: new THREE.Color() }, uShade: { value: new THREE.Color() }, uBg: { value: new THREE.Color() }, uFog: { value: new THREE.Vector2() },
  };
  const mat = new THREE.ShaderMaterial({
    uniforms,
    vertexShader: /* glsl */ `
      attribute vec3 aFrom, aTo; attribute vec4 aRnd;
      uniform float uM, uSize; varying float vL; varying float vD;
      mat3 rot(vec3 a, float r){ float c=cos(r), s=sin(r), o=1.-c;
        return mat3(o*a.x*a.x+c,o*a.x*a.y+a.z*s,o*a.x*a.z-a.y*s, o*a.x*a.y-a.z*s,o*a.y*a.y+c,o*a.y*a.z+a.x*s, o*a.x*a.z+a.y*s,o*a.y*a.z-a.x*s,o*a.z*a.z+c); }
      void main(){
        float d = aRnd.x*.45;
        float k = smoothstep(d, d+.55, uM);
        float air = sin(k*3.14159);
        vec3 dir = normalize(aRnd.xyz-.5);
        mat3 R = rot(normalize(aRnd.yzw-.5+.001), aRnd.x*6.283 + k*6.283);
        vec3 p = mix(aFrom, aTo, k) + dir*air*(2.+aRnd.w*5.);
        vec3 world = p + R*position*uSize*(.8+aRnd.y*.5);
        vec3 n = R*normal;
        vec4 mv = viewMatrix*vec4(world,1.);
        vL = .5+.5*dot(normalize((viewMatrix*vec4(n,0.)).xyz), normalize(vec3(.35,.75,.6)));
        vD = -mv.z;
        gl_Position = projectionMatrix*mv;
      }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uInk, uShade, uBg; uniform vec2 uFog; varying float vL; varying float vD;
      void main(){
        vec3 c = mix(uShade, uInk, smoothstep(.15,.7,vL));
        c = mix(c, uBg, smoothstep(uFog.x, uFog.y, vD)*.6);
        gl_FragColor = vec4(c,1.);
        #include <colorspace_fragment>
      }`,
  });
  const cloud = new THREE.Mesh(geo, mat);
  cloud.frustumCulled = false;
  scene.add(cloud);

  const me = new THREE.Mesh(new THREE.SphereGeometry(0.2, 32, 24), new THREE.MeshBasicMaterial({ color: '#FF3B1D' }));
  scene.add(me);

  const resize = () => {
    renderer.setSize(innerWidth, canvas.clientHeight, false);
    camera.aspect = innerWidth / canvas.clientHeight;
  };
  addEventListener('resize', resize); resize();

  const ptr = { x: 0, y: 0, sx: 0, sy: 0 };
  addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') { ptr.x = e.clientX / innerWidth - 0.5; ptr.y = e.clientY / innerHeight - 0.5; } });

  let loaded = -1;
  const bg = new THREE.Color(), tmp = new THREE.Color();
  const total = LOOKS.length - 1 + 0.72;

  startScroll(({ p }) => {
    const s = p * total;
    const k = Math.min(LOOKS.length - 1, Math.floor(s));
    const next = Math.min(LOOKS.length - 1, k + 1);
    const f = s - k;
    if (k !== loaded) {
      (from.array as Float32Array).set(clouds[k]); from.needsUpdate = true;
      (to.array as Float32Array).set(clouds[next]); to.needsUpdate = true;
      loaded = k;
    }
    const turn1 = smooth(ramp(0.16, 0.52, f));
    const turn2 = smooth(ramp(0.7, 1, f));
    const morph = k === next ? 0 : ramp(0.7, 1, f);
    uniforms.uM.value = morph;

    const a = LOOKS[k], b = LOOKS[next], cm = smooth(ramp(0.74, 0.95, f)) * (k === next ? 0 : 1);
    bg.set(a.bg).lerp(tmp.set(b.bg), cm); renderer.setClearColor(bg); uniforms.uBg.value.copy(bg);
    uniforms.uInk.value.set(a.ink).lerp(tmp.set(b.ink), cm);
    uniforms.uShade.value.set(a.shade).lerp(tmp.set(b.shade), cm);
    document.body.style.color = cm < 0.5 ? a.ink : b.ink;

    const mid = Math.sin(turn1 * Math.PI) + Math.sin(turn2 * Math.PI);
    ptr.sx += (ptr.x - ptr.sx) * 0.06; ptr.sy += (ptr.y - ptr.sy) * 0.06;
    const look = reducedMotion ? 0 : 1;
    const ang = k * Math.PI + ((turn1 + turn2) * Math.PI) / 2 + ptr.sx * 0.05 * look;
    const el = mid * 0.42 - ptr.sy * 0.04 * look;
    const dist = D * (1 - mid * 0.66);
    uniforms.uFog.value.set(dist - 1, dist + 13);
    camera.position.set(Math.sin(ang) * Math.cos(el) * dist, Math.sin(el) * dist, Math.cos(ang) * Math.cos(el) * dist);
    camera.lookAt(0, 0, 0);

    // Only the lens changes with screen shape; the sight lines stay exact.
    const wNow = mix(masks[k][0].width, masks[k][1].width, turn1);
    const w = mix(wNow, masks[next][0].width, turn2);
    const needW = Math.max(w, 6.5) * (camera.aspect < 1 ? 1.12 : 1.3), needH = H * 1.9;
    const half = Math.max(needH / 2, needW / 2 / camera.aspect);
    camera.fov = (2 * Math.atan((half / D) * (1 + mid * 1.1)) * 180) / Math.PI;
    const vh = canvas.clientHeight, vw = innerWidth;
    camera.setViewOffset(vw, vh, 0, vh * 0.09, vw, vh);

    me.position.copy(heroes[k]).lerp(heroes[next], smooth(morph));

    caps.forEach((c, i) => {
      const kk = i >> 1, side = i % 2;
      const lead = kk === 0 ? 1 : ramp(-0.05, 0.02, s - kk);
      show(c, side === 0 ? Math.min(lead, 1 - ramp(0.17, 0.26, s - kk)) : Math.min(ramp(0.44, 0.51, s - kk), kk === LOOKS.length - 1 ? 1 : 1 - ramp(0.68, 0.74, s - kk)));
    });
    dial.style.transform = `rotate(${(ang * 180) / Math.PI}deg)`;
    renderer.render(scene, camera);
  });
}
