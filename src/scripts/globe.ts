// Contact page: a dark globe whose continents are gold dots, a gold halo round its edge and two gold rings
// like the ones in the hero. It turns slowly, can be dragged, and only draws while it is on screen.
import * as THREE from 'three';
import { land } from '../data/land';
import { calm, watchVisible } from './gpu';

function goldCap() {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d')!;
  const r = g.createRadialGradient(46, 38, 0, 64, 64, 64);
  ([[0, '#fff3cf'], [0.35, '#f0cd84'], [0.62, '#a8762a'], [0.82, '#e9c37a'], [1, '#5a3a10']] as const).forEach(([at, col]) => r.addColorStop(at, col));
  g.fillStyle = r; g.fillRect(0, 0, 128, 128);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

export function startGlobe(box: HTMLElement) {
  const canvas = document.createElement('canvas');
  let renderer: THREE.WebGLRenderer;
  try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true }); } catch { return; }
  const dpr = Math.min(devicePixelRatio, 1.5);
  renderer.setPixelRatio(dpr);
  box.append(canvas);
  box.classList.add('ready');

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 50);
  camera.position.z = 5.4;
  const world = new THREE.Group();
  world.rotation.x = 0.38;
  scene.add(world);
  const spinner = new THREE.Group();
  world.add(spinner);

  // The dark ball hides the dots on the far side.
  spinner.add(new THREE.Mesh(new THREE.SphereGeometry(1, 48, 32), new THREE.MeshBasicMaterial({ color: 0x15110b })));

  // Land dots.
  const pos = new Float32Array((land.length / 2) * 3);
  for (let i = 0; i < land.length; i += 2) {
    const lon = (land[i] / 10) * (Math.PI / 180), lat = (land[i + 1] / 10) * (Math.PI / 180), k = (i / 2) * 3;
    pos[k] = Math.cos(lat) * Math.sin(lon) * 1.004;
    pos[k + 1] = Math.sin(lat) * 1.004;
    pos[k + 2] = Math.cos(lat) * Math.cos(lon) * 1.004;
  }
  const dotGeo = new THREE.BufferGeometry();
  dotGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const dot = document.createElement('canvas');
  dot.width = dot.height = 32;
  const dg = dot.getContext('2d')!;
  dg.fillStyle = '#fff'; dg.beginPath(); dg.arc(16, 16, 14, 0, Math.PI * 2); dg.fill();
  const dots = new THREE.Points(dotGeo, new THREE.PointsMaterial({ color: 0xe6c27a, size: 0.026, map: new THREE.CanvasTexture(dot), alphaTest: 0.5 }));
  spinner.add(dots);

  // Faint lines of latitude and longitude.
  const lineMat = new THREE.LineBasicMaterial({ color: 0xe6c27a, transparent: true, opacity: 0.12 });
  const circle = (r: number, y: number) => new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(Array.from({ length: 96 }, (_, i) => new THREE.Vector3(Math.cos((i / 96) * Math.PI * 2) * r, y, Math.sin((i / 96) * Math.PI * 2) * r))), lineMat);
  [-0.5, 0, 0.5].forEach((y) => spinner.add(circle(Math.sqrt(1 - y * y) * 1.002, y)));
  [0, 1, 2].forEach((n) => { const c = circle(1.002, 0); c.rotation.z = Math.PI / 2; c.rotation.y = (n * Math.PI) / 3; spinner.add(c); });

  // The gold halo round the edge is drawn in CSS behind the canvas, so it costs the GPU nothing.

  // Two gold rings, tilted the other way from the globe.
  const goldMat = new THREE.MeshMatcapMaterial({ matcap: goldCap() });
  const rings = [new THREE.Mesh(new THREE.TorusGeometry(1.34, 0.008, 8, 160), goldMat), new THREE.Mesh(new THREE.TorusGeometry(1.44, 0.004, 8, 160), goldMat)];
  rings.forEach((r) => scene.add(r));

  const size = () => {
    const s = box.clientWidth;
    renderer.setSize(s, s, false);
    (dots.material as THREE.PointsMaterial).size = Math.max(0.018, 0.026 * (520 / Math.max(260, s)) * 0.9);
  };
  size();
  new ResizeObserver(size).observe(box);

  // Drag to turn it. It carries on a little after you let go, then goes back to its slow turn.
  let vel = 0.0016, tilt = 0.38, down = false, lx = 0, ly = 0;
  canvas.addEventListener('pointerdown', (e) => { down = true; lx = e.clientX; ly = e.clientY; canvas.setPointerCapture(e.pointerId); });
  canvas.addEventListener('pointermove', (e) => {
    if (!down) return;
    vel = (e.clientX - lx) * 0.006; tilt = Math.max(-0.2, Math.min(0.9, tilt + (e.clientY - ly) * 0.004));
    spinner.rotation.y += vel; lx = e.clientX; ly = e.clientY;
  });
  const up = () => { down = false; };
  canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up);

  const still = calm();
  spinner.rotation.y = -1.2;
  let running = false, raf = 0;
  const frame = (t: number) => {
    raf = requestAnimationFrame(frame);
    if (!down) { vel += ((still ? 0 : 0.0016) - vel) * 0.04; spinner.rotation.y += vel; }
    world.rotation.x += (tilt - world.rotation.x) * 0.08;
    rings[0].rotation.set(1.2 + Math.sin(t * 0.0004) * 0.08, -0.4, t * 0.00012);
    rings[1].rotation.set(1.32 + Math.cos(t * 0.0003) * 0.1, 0.5, -t * 0.0001);
    renderer.render(scene, camera);
  };
  let seen = false;
  const run = (on: boolean) => {
    if (on === running) return;
    running = on;
    if (on) raf = requestAnimationFrame(frame); else cancelAnimationFrame(raf);
  };
  watchVisible(box, (on) => { seen = on; run(on && !document.hidden); });
  document.addEventListener('visibilitychange', () => run(seen && !document.hidden));
}
