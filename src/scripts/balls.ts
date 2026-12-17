// Tech stack: each tool's logo becomes an ivory ball with a gold ring round it.
// One canvas covers the whole grid, so twelve balls cost one WebGL context. Each ball sits exactly where its
// card's logo would be, follows the card when it lifts, spins when you point at it and can be dragged round.
import * as THREE from 'three';
import { calm, watchVisible } from './gpu';

function paint(size: number, stops: [number, string][], spot: [number, number, number]) {
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const g = c.getContext('2d')!;
  const r = g.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  stops.forEach(([at, col]) => r.addColorStop(at, col));
  g.fillStyle = r; g.fillRect(0, 0, size, size);
  const hi = g.createRadialGradient(size * spot[0], size * spot[1], 0, size * spot[0], size * spot[1], size * 0.3);
  hi.addColorStop(0, 'rgba(255,255,255,.85)'); hi.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = hi; g.fillRect(0, 0, size, size);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
// Matcaps: the light is painted in, so no lights are needed.
const ivory = () => paint(256, [[0, '#ffffff'], [0.7, '#f8f3e8'], [0.88, '#e6d7b8'], [0.97, '#c29f60'], [1, '#94702f']], [0.36, 0.3, 0]);
const gold = () => paint(256, [[0, '#fff3cf'], [0.35, '#f0cd84'], [0.62, '#a8762a'], [0.82, '#e9c37a'], [1, '#5a3a10']], [0.36, 0.3, 0]);

// The matcap shader expects a perspective camera. With this flat camera every ball looks straight on, so the
// view direction is fixed; otherwise balls far from the middle of the grid would be shaded from the side.
function straight<T extends THREE.Material>(m: T) {
  m.onBeforeCompile = (s) => { s.fragmentShader = s.fragmentShader.replace('vec3 viewDir = normalize( vViewPosition );', 'vec3 viewDir = vec3( 0.0, 0.0, 1.0 );'); };
  return m;
}

// The logo is drawn twice round the ball's middle, front and back, so a spin always ends on a logo.
const textures = new Map<string, Promise<THREE.Texture>>();
function logoTexture(src: string) {
  if (!textures.has(src)) textures.set(src, new Promise((done) => {
    const c = document.createElement('canvas');
    c.width = 512; c.height = 256;
    const g = c.getContext('2d')!;
    g.fillStyle = '#ffffff'; g.fillRect(0, 0, 512, 256);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 4;
    const img = new Image();
    img.onload = () => {
      const k = Math.min(96 / (img.naturalWidth || 96), 96 / (img.naturalHeight || 96));
      const w = (img.naturalWidth || 96) * k, h = (img.naturalHeight || 96) * k;
      // u = 0.25 faces the camera on a three.js sphere, u = 0.75 is the back.
      for (const u of [128, 384]) g.drawImage(img, u - w / 2, 128 - h / 2, w, h);
      t.needsUpdate = true;
      done(t);
    };
    img.onerror = () => done(t);
    img.src = src;
  }));
  return textures.get(src)!;
}

type Ball = { li: HTMLElement; group: THREE.Group; ball: THREE.Mesh; ring: THREE.Mesh; x: number; y: number; r: number; lift: number; hover: number; spin: number; rx: number; ry: number; vx: number; vy: number; born: number };

export function startBalls(section: HTMLElement) {
  const grid = section.querySelector<HTMLElement>('.kit-grid')!;
  const canvas = document.createElement('canvas');
  canvas.className = 'balls';
  canvas.setAttribute('aria-hidden', 'true');
  let renderer: THREE.WebGLRenderer;
  try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true }); } catch { return; }
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
  grid.append(canvas);
  section.classList.add('balls-on');

  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(0, 1, 0, -1, -500, 500);
  const sphere = new THREE.SphereGeometry(1, 40, 24);
  const hoop = new THREE.TorusGeometry(1.2, 0.018, 8, 72);
  const ivoryCap = ivory(), goldMat = straight(new THREE.MeshMatcapMaterial({ matcap: gold() }));
  const still = calm();
  let balls: Ball[] = [], w = 0, h = 0, drag: Ball | null = null, px = 0, py = 0;

  const clear = () => { balls.forEach((b) => { scene.remove(b.group); (b.ball.material as THREE.Material).dispose(); }); balls = []; };

  // Places each ball over its card's logo. Runs on show and resize, never per frame.
  const place = () => {
    w = grid.clientWidth; h = grid.clientHeight;
    renderer.setSize(w, h, false);
    camera.right = w; camera.bottom = -h; camera.updateProjectionMatrix();
    balls.forEach((b) => {
      const img = b.li.querySelector('img')!;
      // The card is positioned, so the logo's offsets are measured from the card, and the card's from the grid.
      b.x = b.li.offsetLeft + img.offsetLeft + img.offsetWidth / 2; b.y = b.li.offsetTop + img.offsetTop + img.offsetHeight / 2; b.r = img.offsetWidth * 0.58;
    });
  };

  const show = () => {
    clear();
    const set = section.querySelector<HTMLElement>('.set:not([hidden])');
    if (!set) return;
    const now = performance.now();
    [...set.querySelectorAll<HTMLElement>('li')].forEach((li, n) => {
      const ball = new THREE.Mesh(sphere, straight(new THREE.MeshMatcapMaterial({ matcap: ivoryCap })));
      const ring = new THREE.Mesh(hoop, goldMat);
      const group = new THREE.Group();
      group.add(ball, ring);
      scene.add(group);
      const b: Ball = { li, group, ball, ring, x: 0, y: 0, r: 0, lift: 0, hover: 0, spin: 0, rx: 0, ry: 0, vx: 0, vy: 0, born: now + n * 45 };
      balls.push(b);
      logoTexture(li.querySelector('img')!.getAttribute('src')!).then((t) => { (ball.material as THREE.MeshMatcapMaterial).map = t; (ball.material as THREE.Material).needsUpdate = true; });
      li.onpointerenter = () => { b.hover = 1; if (!still) b.vy += 0.16; };
      li.onpointerleave = () => { b.hover = 0; };
      li.onpointerdown = (e) => { if (e.pointerType !== 'mouse') { b.vy += 0.22; return; } drag = b; px = e.clientX; py = e.clientY; };
    });
    place();
  };

  addEventListener('pointermove', (e) => {
    if (!drag) return;
    drag.vy = (e.clientX - px) * 0.012; drag.vx = (e.clientY - py) * 0.012;
    px = e.clientX; py = e.clientY;
  });
  addEventListener('pointerup', () => { drag = null; });

  let running = false, raf = 0, last = performance.now();
  const frame = (t: number) => {
    raf = requestAnimationFrame(frame);
    const dt = Math.min(0.05, (t - last) / 1000); last = t;
    balls.forEach((b, i) => {
      const grow = Math.min(1, Math.max(0, (t - b.born) / 600));
      const pop = 1 - Math.pow(1 - grow, 3);
      b.lift += ((b.hover ? 8 : 0) - b.lift) * Math.min(1, dt * 10);
      // Spin carries on and slows down; with nothing touching it, the ball settles back to face you.
      b.ry += b.vy; b.rx += b.vx;
      b.vy *= 0.94; b.vx *= 0.94;
      if (drag !== b && Math.abs(b.vy) < 0.004) b.ry += (Math.round(b.ry / Math.PI) * Math.PI - b.ry) * Math.min(1, dt * 3);
      if (drag !== b && Math.abs(b.vx) < 0.004) b.rx += (0 - b.rx) * Math.min(1, dt * 3);
      const bob = still ? 0 : Math.sin(t * 0.0016 + i * 0.9) * 2.5;
      const s = b.r * pop * (1 + b.hover * 0.1);
      b.group.position.set(b.x, -(b.y - b.lift + bob), 0);
      b.group.scale.setScalar(Math.max(0.0001, s));
      b.ball.rotation.set(b.rx + (still ? 0 : Math.sin(t * 0.0009 + i) * 0.12), b.ry + (still ? 0 : Math.sin(t * 0.0007 + i * 2) * 0.18), 0);
      b.ring.rotation.set(1.25 + Math.sin(t * 0.0006 + i) * 0.12, 0.35 + (still ? 0 : t * 0.0004 + i), 0);
    });
    renderer.render(scene, camera);
  };
  const run = (on: boolean) => {
    if (on === running) return;
    running = on;
    if (on) { last = performance.now(); raf = requestAnimationFrame(frame); } else cancelAnimationFrame(raf);
  };

  document.addEventListener('stack:show', show);
  new ResizeObserver(place).observe(grid);
  document.addEventListener('visibilitychange', () => run(!document.hidden && seen));
  let seen = false;
  watchVisible(section, (on) => { seen = on; run(on && !document.hidden); });
  show();
}
