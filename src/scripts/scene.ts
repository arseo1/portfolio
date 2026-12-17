// Hero 3D scene: gold rings turning round the disc the portrait stands in.
// One world unit is one CSS pixel, so an invisible copy of the portrait (cut to the same shape as its frame)
// can sit exactly over the real image and hide the parts of each ring that pass behind it.
import * as THREE from 'three';

// Polished gold as a matcap: the look is painted once, so it needs no lights and stays quick on small GPUs.
function goldTexture() {
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const g = c.getContext('2d')!;
  const sky = g.createLinearGradient(40, 0, 200, 256);
  ([[0, '#fff6d8'], [0.22, '#f3d089'], [0.4, '#a8762a'], [0.5, '#5a3a10'], [0.58, '#c8963f'], [0.72, '#ffe9b0'], [0.84, '#b07c2e'], [1, '#4a2f0c']] as const).forEach(([at, col]) => sky.addColorStop(at, col));
  g.fillStyle = sky; g.fillRect(0, 0, 256, 256);
  const hot = g.createRadialGradient(92, 70, 0, 92, 70, 70);
  hot.addColorStop(0, 'rgba(255,255,255,.95)'); hot.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = hot; g.fillRect(0, 0, 256, 256);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

export async function startScene(pin: HTMLElement) {
  const img = pin.querySelector<HTMLImageElement>('.me')!;
  const frame = pin.querySelector<HTMLElement>('.frame')!;
  const disc = pin.querySelector<HTMLElement>('.disc')!;
  const hero = pin.parentElement!;
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  await img.decode().catch(() => {});

  const canvas = document.createElement('canvas');
  canvas.className = 'gl';
  canvas.setAttribute('aria-hidden', 'true');
  let renderer: THREE.WebGLRenderer;
  try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' }); } catch { return; }
  pin.append(canvas);
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(32, 1, 10, 8000);

  // The invisible portrait, cut to the frame: straight above the disc's middle, round below it.
  const cut = document.createElement('canvas');
  cut.width = img.naturalWidth; cut.height = img.naturalHeight;
  const cutTex = new THREE.CanvasTexture(cut);
  const mask = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: cutTex, alphaTest: 0.5, colorWrite: false }));
  mask.renderOrder = -1;
  scene.add(mask);
  const drawMask = () => {
    const g = cut.getContext('2d')!, k = img.naturalHeight / img.offsetHeight, w = frame.offsetWidth, h = frame.offsetHeight, r = w / 2;
    g.clearRect(0, 0, cut.width, cut.height);
    g.save();
    g.scale(k, k);
    g.translate(-img.offsetLeft, -img.offsetTop);
    g.beginPath(); g.moveTo(0, 0); g.lineTo(w, 0); g.lineTo(w, h - r); g.arc(r, h - r, r, 0, Math.PI); g.closePath(); g.clip();
    g.drawImage(img, img.offsetLeft, img.offsetTop, img.offsetWidth, img.offsetHeight);
    g.restore();
    cutTex.needsUpdate = true;
  };

  // Rings are built for a radius of 1 and scaled to the disc.
  const rings = new THREE.Group();
  scene.add(rings);
  const gold = new THREE.MeshMatcapMaterial({ matcap: goldTexture() });
  const hoops = [[1.07, 0.012], [1.14, 0.0045], [1.21, 0.008]].map(([r, t]) => new THREE.Mesh(new THREE.TorusGeometry(r, t, 16, 220), gold));
  rings.add(...hoops);

  const N = innerWidth < 900 ? 90 : 200, at = new Float32Array(N * 3);
  for (let i = 0; i < N; i++) { const v = new THREE.Vector3().randomDirection().multiplyScalar(0.95 + Math.random() * 0.8); at.set([v.x, v.y, v.z * 0.4], i * 3); }
  const dustGeo = new THREE.BufferGeometry(); dustGeo.setAttribute('position', new THREE.BufferAttribute(at, 3));
  const dust = new THREE.Points(dustGeo, new THREE.PointsMaterial({ color: '#ffd98c', size: 3, transparent: true, opacity: 0.7, depthWrite: false }));
  rings.add(dust);

  const place = () => {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.position.z = h / 2 / Math.tan(THREE.MathUtils.degToRad(16));
    camera.updateProjectionMatrix();
    drawMask();
  };
  new ResizeObserver(() => { place(); if (calm) draw(); }).observe(pin);

  let mx = 0, my = 0, lx = 0, ly = 0;
  addEventListener('pointermove', (e) => { mx = e.clientX / innerWidth - 0.5; my = e.clientY / innerHeight - 0.5; }, { passive: true });
  const out = (x: number) => 1 - Math.pow(1 - Math.min(1, Math.max(0, x)), 4);
  let t0 = performance.now() / 1000, run = false, id = 0;

  function draw() {
    const t = calm ? 20 : performance.now() / 1000 - t0, k = out(t / 2.4);
    const s = Math.min(1, Math.max(0, -hero.getBoundingClientRect().top / Math.max(1, hero.offsetHeight - innerHeight * 0.6)));
    lx += (mx - lx) * 0.05; ly += (my - ly) * 0.05;
    const view = canvas.getBoundingClientRect(), box = img.getBoundingClientRect(), d = disc.getBoundingClientRect(), R = d.width / 2;

    // The mask follows the portrait, including the zoom GSAP gives it on scroll.
    mask.scale.set(box.width, box.height, 1);
    mask.position.set(box.left - view.left + box.width / 2 - view.width / 2, view.height / 2 - (box.top - view.top + box.height / 2), 0);

    // Rings tip back so their top passes behind the head and their bottom in front of the body.
    // Each one wobbles on its own beat, like a gyroscope; on scroll they open out and fly past the camera.
    rings.position.set(d.left - view.left + R - view.width / 2, view.height / 2 - (d.top - view.top + R), 0);
    rings.scale.setScalar(R * (0.55 + 0.45 * k) * (1 + s * s * 2.6));
    rings.rotation.set(ly * 0.25, lx * 0.45, 0);
    hoops.forEach((h, i) => {
      const p = t * (0.24 + i * 0.05) + i * 2.1;
      h.rotation.set(-(0.78 + Math.sin(p) * 0.14) - s * 0.6 - (1 - k) * (1.5 + i), Math.sin(p * 0.8 + i) * 0.24 - (1 - k) * 2, 0);
    });
    dust.rotation.z = t * 0.03;
    renderer.render(scene, camera);
  }
  const loop = () => { draw(); id = requestAnimationFrame(loop); };
  const play = () => { cancelAnimationFrame(id); if (run && !document.hidden) { if (calm) draw(); else loop(); } };
  place();
  await renderer.compileAsync(scene, camera);
  t0 = performance.now() / 1000;
  new IntersectionObserver(([e]) => { run = e.isIntersecting; play(); }).observe(canvas);
  document.addEventListener('visibilitychange', play);
  draw();
  pin.classList.add('is3d');
}
