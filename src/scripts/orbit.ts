// Drives the tech stack orbit: each logo is placed on its ellipse every frame, scaled and faded by depth,
// so the back of each ring passes behind the core and the front passes over it.
type Item = { el: HTMLElement; a: number; z: number };
type Ring = { r: number; speed: number; ang: number; items: Item[]; back: SVGEllipseElement; front: SVGPathElement; dots: HTMLElement[] };

const D = Math.PI / 180;

export function startOrbits() {
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.querySelectorAll<HTMLElement>('[data-orb]').forEach((orb) => {
    orb.classList.add('orb-js');
    const backs = [...orb.querySelectorAll<SVGEllipseElement>('.oback .oring')];
    const fronts = [...orb.querySelectorAll<SVGPathElement>('.ofront .oring')];
    const gB = orb.querySelector<SVGGElement>('.oback g')!, gF = orb.querySelector<SVGGElement>('.ofront g')!;
    const rings: Ring[] = [...orb.querySelectorAll<HTMLElement>('.ring')].map((ring, i) => ({
      r: parseFloat(ring.style.getPropertyValue('--r')),
      speed: (360 / parseFloat(ring.style.getPropertyValue('--t'))) * (i % 2 ? -1 : 1),
      ang: 0,
      items: [...ring.querySelectorAll<HTMLElement>('.pl')].map((el) => ({ el, a: parseFloat(el.style.getPropertyValue('--a')), z: -1 })),
      back: backs[i], front: fronts[i],
      dots: [...orb.querySelectorAll<HTMLElement>(`.cd[data-ring="${i}"]`)],
    }));

    let w = 0, h = 0, s = 0;
    const size = () => { w = orb.clientWidth; h = orb.clientHeight; s = w; };
    size(); new ResizeObserver(size).observe(orb);

    // Tilt and slant ease toward the mouse; speed eases down while the pointer is over the orbit.
    const base = () => (innerWidth < 600 ? 56 : 62);
    let tilt = base(), slant = -10, tTilt = tilt, tSlant = slant, speed = 1, tSpeed = 1;
    const scope = orb.closest('section') ?? orb;
    scope.addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse') return;
      const b = orb.getBoundingClientRect();
      const px = Math.max(-1, Math.min(1, (e.clientX - b.left) / b.width - 0.5)), py = Math.max(-1, Math.min(1, (e.clientY - b.top) / b.height - 0.5));
      tTilt = base() + py * 16; tSlant = -10 + px * 16;
      tSpeed = e.clientX > b.left && e.clientX < b.right && e.clientY > b.top && e.clientY < b.bottom ? 0.22 : 1;
    });
    scope.addEventListener('pointerleave', () => { tTilt = base(); tSlant = -10; tSpeed = 1; });

    const place = (el: HTMLElement, th: number, R: number, k: number, cs: number, sn: number, extra = 1) => {
      const x0 = R * Math.cos(th), y0 = R * k * Math.sin(th), d = Math.sin(th);
      const x = x0 * cs - y0 * sn, y = x0 * sn + y0 * cs, f = (d + 1) / 2;
      el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) scale(${((0.8 + 0.32 * f) * extra).toFixed(3)})`;
      el.style.opacity = (0.82 + 0.18 * f).toFixed(2);
      return d < 0 ? 10 + Math.round((d + 1) * 39) : 60 + Math.round(d * 39);
    };

    let last = performance.now(), on = false, t = 0;
    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000); last = now; t += dt;
      speed += (tSpeed - speed) * 0.06;
      tilt += (tTilt + Math.sin(t * 0.5) * 1.5 - tilt) * 0.06;
      slant += (tSlant - slant) * 0.06;
      const k = Math.cos(tilt * D), cs = Math.cos(slant * D), sn = Math.sin(slant * D);
      const tf = `translate(${w / 2} ${h / 2}) rotate(${slant.toFixed(2)})`;
      gB.setAttribute('transform', tf); gF.setAttribute('transform', tf);
      rings.forEach((g, i) => {
        if (!still) g.ang += g.speed * dt * speed;
        const R = s * g.r, ry = R * k;
        g.back.setAttribute('rx', R.toFixed(1)); g.back.setAttribute('ry', ry.toFixed(1));
        g.front.setAttribute('d', `M ${-R} 0 A ${R} ${ry} 0 0 0 ${R} 0`);
        for (const it of g.items) {
          const z = place(it.el, (it.a + g.ang) * D, R, k, cs, sn);
          if (z !== it.z) { it.el.style.zIndex = String(z); it.z = z; }
        }
        // A comet runs ahead of the ring at twice its speed, with a fading tail.
        const head = (g.ang * 2.4 + i * 95) * D, dir = Math.sign(g.speed);
        g.dots.forEach((dot, j) => { dot.style.zIndex = String(place(dot, head - dir * j * 0.075, R, k, cs, sn, 1 - j * 0.12)); });
      });
      if (on && !still) requestAnimationFrame(frame);
    };
    // Only run while the orbit is on screen.
    new IntersectionObserver(([e]) => {
      const was = on; on = e.isIntersecting;
      if (on && !was) { last = performance.now(); requestAnimationFrame(frame); }
    }, { rootMargin: '60px' }).observe(orb);
    requestAnimationFrame(frame);
  });
}
