// The site's background: a sphere of stars that you sit inside, turning slowly, so nearer stars sweep past
// bigger and brighter than far ones. Scrolling turns it a little further. It is drawn on a plain 2D canvas at
// 30 frames a second, which costs far less than WebGL, and it stops while the tab is hidden.
import { calm } from './gpu';

export function startStars() {
  const canvas = document.createElement('canvas');
  canvas.className = 'stars';
  canvas.setAttribute('aria-hidden', 'true');
  document.body.prepend(canvas);
  const g = canvas.getContext('2d')!;
  const still = calm();
  let w = 0, h = 0, f = 0, xs = new Float32Array(0), ys = xs, zs = xs, tint = new Uint8Array(0);

  const size = () => {
    const dpr = 1; // dots this small look the same at normal resolution, and it is far cheaper
    w = innerWidth; h = innerHeight; f = Math.max(w, h) * 0.55;
    canvas.width = w * dpr; canvas.height = h * dpr;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    // Spread evenly through a ball: a random direction, and a radius weighted towards the outside.
    const n = w < 700 ? 260 : Math.round(Math.min(900, Math.max(350, (w * h) / 1700)));
    xs = new Float32Array(n); ys = new Float32Array(n); zs = new Float32Array(n); tint = new Uint8Array(n);
    for (let i = 0; i < n; i++) {
      const u = Math.random() * 2 - 1, a = Math.random() * Math.PI * 2, r = 1.2 * Math.cbrt(Math.random()), s = Math.sqrt(1 - u * u);
      xs[i] = r * s * Math.cos(a); ys[i] = r * s * Math.sin(a); zs[i] = r * u;
      tint[i] = Math.random() < 0.3 ? 1 : 0;
    }
  };

  const colours = ['#f7f2e8', '#e6c27a'];
  const draw = (t: number) => {
    g.clearRect(0, 0, w, h);
    const rx = t * -0.00005 - scrollY * 0.00035, ry = t * -0.000035;
    const cx = Math.cos(rx), sx = Math.sin(rx), cy = Math.cos(ry), sy = Math.sin(ry);
    for (let c = 0; c < 2; c++) {
      g.fillStyle = colours[c];
      for (let i = 0; i < xs.length; i++) {
        if (tint[i] !== c) continue;
        // Turn round y, then x, then look from the middle towards -z.
        const x1 = xs[i] * cy + zs[i] * sy, z1 = -xs[i] * sy + zs[i] * cy;
        const y2 = ys[i] * cx - z1 * sx, z2 = ys[i] * sx + z1 * cx;
        const d = 1 - z2; // the eye sits at z = 1, so d is the distance in front of it
        if (d < 0.08) continue;
        const px = w / 2 + (x1 / d) * f, py = h / 2 + (y2 / d) * f;
        if (px < -4 || py < -4 || px > w + 4 || py > h + 4) continue;
        const near = Math.min(1, 0.45 / d);
        const twinkle = still ? 1 : 0.75 + 0.25 * Math.sin(t * 0.002 + i);
        g.globalAlpha = Math.min(1, (0.25 + near * 0.9) * twinkle);
        const s = 0.6 + near * 2.2;
        if (s < 1.6) g.fillRect(px, py, s, s);
        else { g.beginPath(); g.arc(px, py, s / 2, 0, Math.PI * 2); g.fill(); }
      }
    }
  };

  size();
  addEventListener('resize', size);
  if (still) { draw(0); addEventListener('scroll', () => requestAnimationFrame(() => draw(0)), { passive: true }); return; }
  let last = 0;
  const loop = (t: number) => {
    requestAnimationFrame(loop);
    if (document.hidden || t - last < 33) return;
    last = t;
    draw(t);
  };
  requestAnimationFrame(loop);
}
