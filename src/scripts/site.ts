// Runs on every page: menu, reveal on scroll, card spotlight.
const root = document.documentElement;
const burger = document.getElementById('burger')!;
burger.addEventListener('click', () => burger.setAttribute('aria-expanded', String(root.classList.toggle('open'))));
addEventListener('keydown', (e) => { if (e.key === 'Escape') { root.classList.remove('open'); burger.setAttribute('aria-expanded', 'false'); } });

// Header: frosted once you scroll, hides while you scroll down, comes back when you scroll up. A gold line shows how far you are.
const top = document.querySelector<HTMLElement>('.top')!;
const mbar = document.querySelector('.mbar'), foot = document.querySelector<HTMLElement>('.foot');
let last = scrollY, queued = false;
const onScroll = () => {
  queued = false;
  const y = scrollY;
  root.classList.toggle('scrolled', y > 30);
  if (y > last + 4 && y > 500 && !root.classList.contains('open')) root.classList.add('down');
  else if (y < last - 4 || y < 500) root.classList.remove('down');
  last = y;
  top.style.setProperty('--p', (y / Math.max(1, root.scrollHeight - innerHeight)).toFixed(4));
  root.classList.toggle('far', y > innerHeight * 1.6);
  // Phone action bar: shows after the first screen, steps aside at the footer.
  if (mbar) root.classList.toggle('mb', y > innerHeight * 0.8 && foot!.getBoundingClientRect().top > innerHeight - 40);
};
addEventListener('scroll', () => { if (!queued) { queued = true; requestAnimationFrame(onScroll); } }, { passive: true });
onScroll();

// Button and menu labels roll up on hover: wrap each label in two spans.
document.querySelectorAll('.btn, .links > a, .has-menu > a').forEach((el) => {
  for (const n of [...el.childNodes]) {
    if (n.nodeType !== 3 || !n.textContent!.trim()) continue;
    const outer = document.createElement('span'), inner = document.createElement('span');
    outer.className = 'roll';
    inner.textContent = n.textContent!.trim();
    outer.append(inner);
    n.replaceWith(outer);
  }
});

// A gold line glides under the menu link you point at, and rests under the current page.
const nav = document.getElementById('nav')!, glide = nav.querySelector<HTMLElement>('.glide')!;
const items = [...nav.querySelectorAll<HTMLElement>(':scope > a, .has-menu > a')];
const glideTo = (a?: HTMLElement) => {
  if (!a) return glide.style.setProperty('--go', '0');
  const r = a.getBoundingClientRect(), n = nav.getBoundingClientRect();
  glide.style.setProperty('--gx', `${r.left - n.left + 15}px`);
  glide.style.setProperty('--gw', `${r.width - 30}px`);
  glide.style.setProperty('--go', '1');
};
const rest = () => glideTo(items.find((a) => a.hasAttribute('aria-current')));
items.forEach((a) => a.addEventListener('pointerenter', () => glideTo(a)));
nav.addEventListener('pointerleave', rest);
addEventListener('resize', rest);
document.fonts.ready.then(() => setTimeout(rest, 900));
nav.addEventListener('click', (e) => { if ((e.target as Element).closest('a')) { root.classList.remove('open'); burger.setAttribute('aria-expanded', 'false'); } });

const seen = new IntersectionObserver((entries) => {
  for (const e of entries) if (e.isIntersecting) { e.target.classList.add('in'); seen.unobserve(e.target); }
}, { rootMargin: '0px 0px -8% 0px' });
document.querySelectorAll('[data-r], .giant').forEach((el) => seen.observe(el));

// Cards tilt in 3D under the pointer, with a light that follows it.
if (matchMedia('(hover: hover)').matches) {
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const pick = (t: EventTarget | null) => (t as Element | null)?.closest?.<HTMLElement>('.card') ?? null;
  document.addEventListener('pointermove', (e) => {
    const el = pick(e.target);
    if (!el) return;
    const box = el.getBoundingClientRect(), x = (e.clientX - box.left) / box.width - 0.5, y = (e.clientY - box.top) / box.height - 0.5;
    el.style.setProperty('--x', `${e.clientX - box.left}px`);
    el.style.setProperty('--y', `${e.clientY - box.top}px`);
    if (still) return;
    el.style.setProperty('--rx', `${(-y * 9).toFixed(2)}deg`);
    el.style.setProperty('--ry', `${(x * 11).toFixed(2)}deg`);
    el.classList.add('tilt');
  }, { passive: true });
  document.addEventListener('pointerout', (e) => {
    const el = pick(e.target);
    if (!el || el.contains(e.relatedTarget as Node)) return;
    el.style.removeProperty('--rx'); el.style.removeProperty('--ry'); el.classList.remove('tilt');
  });
}

// Looping animations only run while they are on screen.
const awake = new IntersectionObserver((entries) => { for (const e of entries) e.target.classList.toggle('asleep', !e.isIntersecting); }, { rootMargin: '80px' });
document.querySelectorAll('.viz').forEach((el) => awake.observe(el));

// Gold specks behind the dark sections, started once the page has settled.
const stars = () => import('./stars').then((m) => m.startStars());
// The stars wait until the page has loaded and the browser is idle, so they never hold up the first paint.
const idle = () => ('requestIdleCallback' in window ? requestIdleCallback(stars, { timeout: 3000 }) : setTimeout(stars, 300));
if (document.readyState === 'complete') setTimeout(idle, 1200); else addEventListener('load', () => setTimeout(idle, 1200), { once: true });

// A gold cursor follows the mouse: a dot on the pointer, a ring that trails it and stretches while you scroll, and a soft glow behind.
if (matchMedia('(hover: hover) and (pointer: fine)').matches && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const mk = (c: string) => { const d = document.createElement('div'); d.className = c; d.setAttribute('aria-hidden', 'true'); document.body.append(d); return d; };
  const glow = mk('cur-glow'), ring = mk('cur-ring'), dot = mk('cur-dot');
  const label = document.createElement('span'); ring.append(label);
  // The gold line: the last few pointer positions drawn as a tapering ribbon on a see-through canvas.
  const cv = document.createElement('canvas'); cv.className = 'cur-line'; cv.setAttribute('aria-hidden', 'true'); document.body.append(cv);
  const cx = cv.getContext('2d')!;
  const fit = () => { const d = Math.min(devicePixelRatio || 1, 1.5); cv.width = innerWidth * d; cv.height = innerHeight * d; cx.setTransform(d, 0, 0, d, 0, 0); };
  fit(); addEventListener('resize', fit);
  const pts: { x: number; y: number }[] = [];
  let idle = 0, lightBg = false;
  const draw = (hx: number, hy: number) => {
    pts.unshift({ x: hx, y: hy });
    if (pts.length > 34) pts.pop();
    const still = pts.every((p) => Math.abs(p.x - hx) < 0.5 && Math.abs(p.y - hy) < 0.5);
    idle = still ? idle + 1 : 0;
    if (idle > 2) return;
    cx.clearRect(0, 0, innerWidth, innerHeight);
    if (still || !on) return;
    cx.lineCap = 'round'; cx.lineJoin = 'round';
    for (let i = 1; i < pts.length - 1; i++) {
      const k = 1 - i / pts.length;
      const a = pts[i - 1], b = pts[i], c = pts[i + 1];
      cx.beginPath();
      cx.moveTo((a.x + b.x) / 2, (a.y + b.y) / 2);
      cx.quadraticCurveTo(b.x, b.y, (b.x + c.x) / 2, (b.y + c.y) / 2);
      // A wide faint glow under a thin bright core, both fading toward the tail.
      if (lightBg) {
        cx.strokeStyle = `rgba(168, 118, 32, ${(0.16 * k).toFixed(3)})`; cx.lineWidth = 10 * k + 2; cx.stroke();
        cx.strokeStyle = `rgba(${150 - 30 * (1 - k)}, ${100 - 20 * (1 - k)}, 20, ${(0.95 * k).toFixed(3)})`; cx.lineWidth = 4 * k + 0.5; cx.stroke();
      } else {
        cx.strokeStyle = `rgba(230, 180, 90, ${(0.2 * k).toFixed(3)})`; cx.lineWidth = 12 * k + 2; cx.stroke();
        cx.strokeStyle = `rgba(${246 - 40 * (1 - k)}, ${223 - 60 * (1 - k)}, ${164 - 90 * (1 - k)}, ${(0.95 * k).toFixed(3)})`; cx.lineWidth = 4 * k + 0.5; cx.stroke();
      }
    }
  };
  const labels: [string, string][] = [['.dev, .shot', 'Open'], ['.guide, .scard', 'Read'], ['.globe canvas', 'Drag'], ['.price', 'Choose']];
  let x = innerWidth / 2, y = innerHeight / 2, rx = x, ry = y, gx = x, gy = y, vy = 0, lastY = scrollY, on = false, hot = '', big = '';
  addEventListener('pointermove', (e) => {
    x = e.clientX; y = e.clientY;
    if (!on) { on = true; rx = gx = x; ry = gy = y; root.classList.add('cur-on'); }
    const t = e.target as Element;
    const typing = t.closest?.('input, textarea, select, [contenteditable]');
    const lab = labels.find(([s]) => t.closest?.(s));
    big = lab && !t.closest('a.btn, button') ? lab[1] : '';
    hot = typing ? 'text' : big ? 'big' : t.closest?.('a, button, summary, label, [role="button"]') ? 'link' : '';
    ring.dataset.s = dot.dataset.s = hot;
    const light = !!t.closest?.('.panel, .end-card, .lab, .phone');
    ring.toggleAttribute('data-l', light); dot.toggleAttribute('data-l', light); lightBg = light;
    label.textContent = big;
  }, { passive: true });
  document.addEventListener('pointerleave', () => { on = false; root.classList.remove('cur-on'); });
  addEventListener('pointerdown', () => ring.classList.add('press'));
  addEventListener('pointerup', () => ring.classList.remove('press'));
  const loop = () => {
    // Scroll speed eases toward the current scroll delta, so the ring stretches while scrolling and springs back after.
    const d = scrollY - lastY; lastY = scrollY;
    vy += (d - vy) * 0.25;
    rx += (x - rx) * 0.2; ry += (y - ry) * 0.2;
    gx += (x - gx) * 0.07; gy += (y - gy) * 0.07;
    const s = Math.min(Math.abs(vy) / 40, 0.9);
    dot.style.transform = `translate3d(${x}px, ${y}px, 0)`;
    ring.style.transform = `translate3d(${rx}px, ${ry - Math.sign(vy) * s * 14}px, 0) scale(${1 - s * 0.35}, ${1 + s})`;
    glow.style.transform = `translate3d(${gx}px, ${gy}px, 0)`;
    draw(x, y);
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
}

// Orbit groups: pointing at a group in the list lights up its ring; clicking keeps it lit.
document.querySelectorAll<HTMLElement>('[data-orb]').forEach((orb) => {
  awake.observe(orb);
  const scope = orb.closest('section')!;
  const items = [...scope.querySelectorAll<HTMLElement>('.legend [data-g]')];
  let pinned: string | null = null;
  const light = (g: string | null) => { if (g === null) delete orb.dataset.g; else orb.dataset.g = g; };
  items.forEach((b) => {
    b.addEventListener('pointerenter', () => light(b.dataset.g!));
    b.addEventListener('pointerleave', () => light(pinned));
    b.addEventListener('focus', () => light(b.dataset.g!));
    b.addEventListener('blur', () => light(pinned));
    if (b.tagName === 'BUTTON') b.addEventListener('click', () => {
      pinned = pinned === b.dataset.g ? null : b.dataset.g!;
      items.forEach((x) => x.setAttribute('aria-pressed', String(x.dataset.g === pinned)));
      light(pinned);
    });
  });
});

// Buttons lean towards the pointer a little, like a magnet, and spring back when it leaves.
if (matchMedia('(hover: hover) and (prefers-reduced-motion: no-preference)').matches) {
  document.querySelectorAll<HTMLElement>('.btn').forEach((b) => {
    b.addEventListener('pointermove', (e) => {
      const r = b.getBoundingClientRect();
      b.style.setProperty('--mx', `${((e.clientX - r.left) / r.width - 0.5) * 12}px`);
      b.style.setProperty('--my', `${((e.clientY - r.top) / r.height - 0.5) * 10}px`);
    }, { passive: true });
    b.addEventListener('pointerleave', () => { b.style.removeProperty('--mx'); b.style.removeProperty('--my'); });
  });
}

// Lazy images start soft and sharpen once they have loaded.
document.querySelectorAll<HTMLImageElement>('img[loading="lazy"]').forEach((img) => {
  if (img.complete) return;
  img.classList.add('soft');
  const done = () => img.classList.remove('soft');
  img.addEventListener('load', done, { once: true });
  img.addEventListener('error', done, { once: true });
});

// Paragraphs rise line by line from behind a mask the first time they scroll in (wide screens only).
// The lines are measured once, and the original markup comes back after the reveal, so resizing is safe.
if (innerWidth > 900 && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const split = (p: HTMLElement) => {
    const original = p.innerHTML;
    const tokens: Node[] = [];
    for (const n of [...p.childNodes]) {
      if (n.nodeType !== 3) { tokens.push(n); continue; }
      for (const w of n.textContent!.split(/(\s+)/)) {
        if (!w) continue;
        if (/^\s+$/.test(w)) { tokens.push(document.createTextNode(' ')); continue; }
        const s = document.createElement('span'); s.textContent = w; tokens.push(s);
      }
    }
    p.textContent = '';
    p.append(...tokens);
    const lines: Node[][] = [];
    let last = NaN;
    for (const t of tokens) {
      if (t.nodeType === 3) { lines.at(-1)?.push(t); continue; }
      const y = Math.round((t as HTMLElement).getClientRects()[0]?.top ?? last);
      if (!(Math.abs(y - last) < 4)) { lines.push([]); last = y; }
      lines.at(-1)!.push(t);
    }
    p.textContent = '';
    lines.forEach((ln, i) => {
      const outer = document.createElement('span'), inner = document.createElement('span');
      outer.className = 'ln'; inner.style.setProperty('--l', String(i));
      while (ln.length && ln[0].nodeType === 3) ln.shift();
      inner.append(...ln); outer.append(inner); p.append(outer);
    });
    p.classList.add('lines');
    new MutationObserver((_m, o) => {
      if (!p.classList.contains('in')) return;
      o.disconnect();
      setTimeout(() => { p.innerHTML = original; p.classList.remove('lines'); }, lines.length * 90 + 1400);
    }).observe(p, { attributes: true, attributeFilter: ['class'] });
  };
  document.fonts.ready.then(() => document.querySelectorAll<HTMLElement>('.title > p[data-r]:not(.in), .lead2[data-r]:not(.in), .ab-copy > p[data-r]:not(.in)').forEach(split));
}
