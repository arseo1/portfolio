import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
gsap.registerPlugin(ScrollTrigger);
const $ = <T extends HTMLElement>(s: string) => document.querySelector<T>(s)!;
const all = (s: string) => gsap.utils.toArray<HTMLElement>(s);
const mm = gsap.matchMedia();

mm.add('(prefers-reduced-motion: no-preference)', () => {
  const scrub = (trigger: gsap.DOMTarget, start = 'top bottom', end = 'top 30%') => ({ trigger, start, end, scrub: 0.7 });

  // Statement: each word flips up into place as you read down.
  gsap.fromTo('.say .w', { opacity: 0, rotateX: -90, y: 18, transformPerspective: 500, transformOrigin: '50% 100%' }, { opacity: 1, rotateX: 0, y: 0, stagger: 0.05, ease: 'none', scrollTrigger: { trigger: '.say', start: 'top 90%', end: 'bottom 60%', scrub: true } });
  document.querySelectorAll<HTMLElement>('[data-count]').forEach((el) => {
    const n = { v: 0 }, to = +el.dataset.count!;
    gsap.to(n, { v: to, duration: 1.6, ease: 'power3.out', onUpdate: () => { el.textContent = Math.round(n.v).toLocaleString('en'); }, scrollTrigger: { trigger: el, start: 'top 92%' } });
  });

  // Ivory sections slide up like a sheet with a slight tilt.
  if (innerWidth > 900) all('.band.panel').forEach((p) => gsap.from(p, { rotateX: 14, scale: 0.94, transformPerspective: 1600, transformOrigin: '50% 0%', ease: 'none', scrollTrigger: scrub(p, 'top bottom', 'top 35%') }));
  gsap.from('.serp', { rotateY: -34, x: 80, z: -160, transformPerspective: 1300, ease: 'none', scrollTrigger: scrub('.lab', 'top bottom', 'top 35%') });

  // Process: the gold line draws itself.
  gsap.from('.route .bar', { [innerWidth > 900 ? 'scaleX' : 'scaleY']: 0, ease: 'none', scrollTrigger: scrub('.route', 'top 80%', innerWidth > 900 ? 'bottom 55%' : 'bottom 70%') });

  // Prices fan out from one stack.
  const prices = all('.prices .price');
  if (prices.length === 3) {
    gsap.set(prices, { transition: 'none' });
    gsap.fromTo(prices, { rotateY: (i: number) => [48, 0, -48][i], x: (i: number) => ['105%', 0, '-105%'][i], z: -260, opacity: 0, transformPerspective: 1400 },
      { rotateY: 0, x: 0, z: 0, opacity: 1, duration: 1.3, ease: 'power3.out', stagger: 0.06, scrollTrigger: { trigger: '.prices', start: 'top 78%' }, onComplete: () => gsap.set(prices, { clearProps: 'transform,opacity,transition' }) });
  }

  // Closing words roll up from below.
  gsap.from('.end h2', { yPercent: 60, rotateX: -50, transformPerspective: 900, transformOrigin: '50% 100%', ease: 'none', scrollTrigger: scrub('.end', 'top bottom', 'top 35%') });
});

// Hero on wide screens: the name parts, the portrait comes closer and the rings fly past (rings are in scene.ts).
mm.add('(min-aspect-ratio: 1/1) and (prefers-reduced-motion: no-preference)', () => {
  const tl = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom bottom+=20%', scrub: true } });
  tl.to('.name > span:first-child', { xPercent: -70, opacity: 0 }, 0)
    .to('.name > span:last-child', { xPercent: 70, opacity: 0 }, 0)
    .to(['.frame', '.disc'], { scale: 1.1 }, 0)
    .to('.fore', { opacity: 0, y: -60, duration: 0.3 }, 0);
});
$('.hero').addEventListener('pointermove', (e) => $('.name').style.setProperty('--mx', (e.clientX / innerWidth - 0.5).toFixed(3)), { passive: true });

// Services: the row you point at, or the one in the middle of the screen, fills the panel beside the list.
const rows = all('.svc-row'), panes = all('.svc-pane');
const pick = (n: number) => {
  rows.forEach((r, i) => r.classList.toggle('on', i === n));
  panes.forEach((p, i) => { p.classList.toggle('on', i === n); p.classList.toggle('past', i < n); });
};
rows.forEach((r, i) => { r.addEventListener('pointerenter', () => pick(i)); r.addEventListener('focus', () => pick(i)); });
mm.add('(min-width: 981px)', () => {
  const triggers = rows.map((r, i) => ScrollTrigger.create({ trigger: r, start: 'top 58%', end: 'bottom 58%', onToggle: (self) => { if (self.isActive) pick(i); } }));
  return () => triggers.forEach((t) => t.kill());
});

// Work: a 3D coverflow that turns while the section is pinned. The section takes each project's colour.
mm.add('(min-width: 900px) and (min-height: 620px) and (prefers-reduced-motion: no-preference)', () => {
  const work = $('#work'), wrap = $('.rail-wrap'), cards = all('.rail .shot'), last = cards.length - 1;
  wrap.classList.add('flow');
  const place = (p: number) => {
    work.style.setProperty('--tone', cards[Math.round(p * last)].dataset.tone!);
    cards.forEach((el, i) => {
      const d = i - p * last, a = Math.abs(d), s = Math.max(-1, Math.min(1, d));
      el.style.transform = `translateX(${d * 66}%) translateZ(${-a * 340}px) rotateY(${-s * 46}deg)`;
      el.style.zIndex = String(100 - Math.round(a * 10));
      el.style.filter = `brightness(${(1 - Math.min(0.55, a * 0.45)).toFixed(2)})`;
    });
  };
  const prog = { p: 0 };
  place(0);
  const flow = gsap.to(prog, { p: 1, ease: 'none', onUpdate: () => place(prog.p), scrollTrigger: { trigger: work, start: 'top top', end: () => '+=' + last * 620, pin: true, scrub: 0.7, invalidateOnRefresh: true } });
  const onFocus = (e: FocusEvent) => {
    const i = cards.indexOf((e.target as HTMLElement).closest('.shot')!), st = flow.scrollTrigger!;
    if (i >= 0 && (e.target as HTMLElement).matches(':focus-visible')) scrollTo({ top: st.start + (i / last) * (st.end - st.start) });
  };
  wrap.addEventListener('focusin', onFocus);
  return () => { wrap.classList.remove('flow'); wrap.removeEventListener('focusin', onFocus); cards.forEach((el) => el.removeAttribute('style')); };
});
document.fonts.ready.then(() => ScrollTrigger.refresh());
