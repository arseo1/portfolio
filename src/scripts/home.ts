import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
gsap.registerPlugin(ScrollTrigger);
const $ = <T extends HTMLElement>(s: string) => document.querySelector<T>(s)!;
const all = (s: string) => gsap.utils.toArray<HTMLElement>(s);
const mm = gsap.matchMedia();

mm.add('(prefers-reduced-motion: no-preference)', () => {
  const scrub = (trigger: gsap.DOMTarget, start = 'top bottom', end = 'top 30%') => ({ trigger, start, end, scrub: 0.7 });

  // Numbers count up the first time they come into view.
  document.querySelectorAll<HTMLElement>('[data-count]').forEach((el) => {
    const n = { v: 0 }, to = +el.dataset.count!;
    gsap.to(n, { v: to, duration: 1.6, ease: 'power3.out', onUpdate: () => { el.textContent = Math.round(n.v).toLocaleString('en'); }, scrollTrigger: { trigger: el, start: 'top 92%' } });
  });

  // Ivory sections slide up like a sheet with a slight tilt.
  if (innerWidth > 900) all('.band.panel').forEach((p) => gsap.from(p, { rotateX: 14, scale: 0.94, transformPerspective: 1600, transformOrigin: '50% 0%', ease: 'none', scrollTrigger: scrub(p, 'top bottom', 'top 35%') }));

  // The phone with the map pack turns towards you as you reach it.
  gsap.from('.phone', { rotateY: -28, rotateX: 10, y: 80, transformPerspective: 1300, ease: 'none', scrollTrigger: scrub('#local-seo', 'top bottom', 'top 20%') });

  // The AI bars grow from nothing.
  gsap.from('.bars i', { scaleY: 0, transformOrigin: '50% 100%', duration: 1.2, ease: 'power3.out', stagger: 0.25, scrollTrigger: { trigger: '.bars', start: 'top 85%' } });

  // Laptop lids open as each one scrolls up the screen.
  all('.laptop .lid').forEach((lid) => gsap.from(lid, { rotateX: 72, transformPerspective: 1400, transformOrigin: '50% 100%', ease: 'none', scrollTrigger: scrub(lid, 'top bottom', 'top 45%') }));

  gsap.from('.serp', { rotateY: -34, x: 80, z: -160, transformPerspective: 1300, ease: 'none', scrollTrigger: scrub('.lab', 'top bottom', 'top 35%') });

  // Process: the gold line draws itself.
  gsap.from('.route .bar', { [innerWidth > 900 ? 'scaleX' : 'scaleY']: 0, ease: 'none', scrollTrigger: scrub('.route', 'top 80%', innerWidth > 900 ? 'bottom 55%' : 'bottom 70%') });

  // Prices fan out from one stack on wide screens.
  const prices = all('.prices .price');
  if (innerWidth > 1100) {
    gsap.set(prices, { transition: 'none' });
    gsap.fromTo(prices, { rotateY: (i: number) => [40, 14, -14, -40][i], x: (i: number) => ['150%', '50%', '-50%', '-150%'][i], z: -260, opacity: 0, transformPerspective: 1400 },
      { rotateY: 0, x: 0, z: 0, opacity: 1, duration: 1.3, ease: 'power3.out', stagger: 0.06, scrollTrigger: { trigger: '.prices', start: 'top 78%' }, onComplete: () => gsap.set(prices, { clearProps: 'transform,opacity,transition' }) });
  }

  // Closing words roll up from below.
  gsap.from('.end h2', { yPercent: 60, rotateX: -50, transformPerspective: 900, transformOrigin: '50% 100%', ease: 'none', scrollTrigger: scrub('.end', 'top bottom', 'top 35%') });
});

// Hero on wide screens: the name parts, the portrait comes closer, the tools drift away and the rings fly past (rings are in scene.ts).
mm.add('(min-aspect-ratio: 1/1) and (prefers-reduced-motion: no-preference)', () => {
  const tl = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom bottom+=20%', scrub: true } });
  tl.to('.name > span:first-child', { xPercent: -70, opacity: 0 }, 0)
    .to('.name > span:last-child', { xPercent: 70, opacity: 0 }, 0)
    .to(['.frame', '.disc'], { scale: 1.1 }, 0)
    .to('.fl', { x: (i: number) => [-160, 160, -200, 180][i], y: (i: number) => [-120, -140, 60, 80][i], opacity: 0, duration: 0.5 }, 0)
    .to('.fore', { opacity: 0, y: -60, duration: 0.3 }, 0);
});
$('.hero').addEventListener('pointermove', (e) => $('.name').style.setProperty('--mx', (e.clientX / innerWidth - 0.5).toFixed(3)), { passive: true });

document.fonts.ready.then(() => ScrollTrigger.refresh());
