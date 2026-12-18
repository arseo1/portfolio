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

  // Concept designs. Wide screens: the section holds still and the laptops slide sideways like a showroom.
  // Each lid opens as its laptop slides in, the one in the middle comes forward, and a counter shows where you are.
  const lids = all('.laptop .lid');
  if (innerWidth > 1100 && innerHeight > 700) {
    const work = $('#work'), row = $('.devices'), devs = all('.devices .dev');
    const num = work.querySelector<HTMLElement>('.wk-n b')!, bar = work.querySelector<HTMLElement>('.wk-prog i b')!;
    work.classList.add('hscroll');
    const dist = () => Math.max(0, row.scrollWidth - row.clientWidth);
    // Progress runs 0 to 1 across the slide; laptop i is "in front" at progress i / (n - 1).
    const focus = (p: number) => {
      const at = p * (devs.length - 1);
      devs.forEach((d, i) => d.style.setProperty('--f', Math.max(0, 1 - Math.abs(i - at)).toFixed(3)));
      // Lids: the first is open on arrival; each later one opens over the stretch of scroll that brings it forward.
      lids.forEach((lid, i) => { const o = i === 0 ? 1 : Math.min(1, Math.max(0, at - (i - 1))); lid.style.transform = `perspective(1400px) rotateX(${(72 * (1 - o)).toFixed(2)}deg)`; });
      num.textContent = String(Math.round(at) + 1).padStart(2, '0');
      bar.style.transform = `scaleX(${p.toFixed(4)})`;
    };
    gsap.to(row, { x: () => -dist(), ease: 'none', scrollTrigger: { trigger: work, start: 'top top', end: () => '+=' + dist(), pin: true, scrub: 0.6, invalidateOnRefresh: true, onUpdate: (st) => focus(st.progress) } });
    focus(0);
  } else {
    // Laptop lids open as each one scrolls up the screen.
    lids.forEach((lid) => gsap.from(lid, { rotateX: 72, transformPerspective: 1400, transformOrigin: '50% 100%', ease: 'none', scrollTrigger: scrub(lid, 'top bottom', 'top 45%') }));
  }

  gsap.from('.serp', { rotateY: -34, x: 80, z: -160, transformPerspective: 1300, ease: 'none', scrollTrigger: scrub('.lab', 'top bottom', 'top 35%') });

  // Process: on wide screens the section holds still while the gold line draws and each step lights up in turn.
  const steps = all('.route li:not(.bar)');
  const light = (p: number) => steps.forEach((s, i) => s.classList.toggle('on', p >= i / steps.length + 0.02));
  if (innerWidth > 900 && innerHeight > 620) {
    document.querySelector('.route')!.classList.add('pinned');
    gsap.fromTo('.route .bar', { scaleX: 0 }, { scaleX: 1, ease: 'none', scrollTrigger: { trigger: '#process', start: 'top top', end: '+=110%', pin: true, scrub: 0.6, onUpdate: (st) => light(st.progress) } });
  } else {
    gsap.from('.route .bar', { [innerWidth > 900 ? 'scaleX' : 'scaleY']: 0, ease: 'none', scrollTrigger: scrub('.route', 'top 80%', innerWidth > 900 ? 'bottom 55%' : 'bottom 70%') });
  }

  // Contracts fan out from one stack on wide screens.
  const cards = all('.contracts .ct');
  if (innerWidth > 1100 && cards.length) {
    gsap.set(cards, { transition: 'none' });
    gsap.fromTo(cards, { rotateY: (i: number) => [30, 0, -30][i], x: (i: number) => ['100%', '0%', '-100%'][i], z: (i: number) => [-260, -120, -260][i], opacity: 0, transformPerspective: 1400 },
      { rotateY: 0, x: 0, z: 0, opacity: 1, duration: 1.3, ease: 'power3.out', stagger: 0.08, scrollTrigger: { trigger: '.contracts', start: 'top 78%' }, onComplete: () => gsap.set(cards, { clearProps: 'transform,opacity,transition' }) });
  }

  // The closing card rises and settles as it comes into view.
  gsap.from('.end-card', { y: 70, scale: 0.96, ease: 'none', scrollTrigger: scrub('.end', 'top bottom', 'top 45%') });
});

// The rank meter climbs from #100 to #1 as you scroll down the page.
{
  const meter = $('#rankm'), num = meter.querySelector('span')!;
  let queued = false;
  const update = () => {
    queued = false;
    // #1 is reached as the closing card arrives; the meter steps aside once the footer comes up.
    const end = document.querySelector<HTMLElement>('.end')!, foot = document.querySelector<HTMLElement>('.foot')!;
    const p = Math.min(1, scrollY / Math.max(1, end.offsetTop - innerHeight * 0.4));
    const away = foot.getBoundingClientRect().top < innerHeight * 0.75;
    const n = Math.max(1, Math.round(100 - 99 * p));
    num.textContent = String(n);
    meter.style.setProperty('--p', p.toFixed(3));
    meter.classList.toggle('show', scrollY > innerHeight * 0.7 && !away);
    meter.classList.toggle('top1', n === 1);
  };
  addEventListener('scroll', () => { if (!queued) { queued = true; requestAnimationFrame(update); } }, { passive: true });
  update();
}

// Section headings fill in word by word as they scroll up the screen.
mm.add('(prefers-reduced-motion: no-preference)', () => {
  document.querySelectorAll<HTMLElement>('main section:not(.hero):not(.end) h2').forEach((h) => {
    if (!h.querySelector('.w')) for (const n of [...h.childNodes]) {
      if (n.nodeType === 3) {
        const frag = document.createDocumentFragment();
        n.textContent!.split(/(\s+)/).forEach((w) => {
          if (!w) return;
          if (/^\s+$/.test(w)) return frag.append(w);
          const s = document.createElement('span'); s.className = 'w'; s.textContent = w; frag.append(s);
        });
        n.replaceWith(frag);
      } else if (n.nodeType === 1 && (n as Element).tagName !== 'BR') (n as Element).classList.add('w');
    }
    gsap.fromTo(h.querySelectorAll('.w'), { opacity: 0.3 }, { opacity: 1, stagger: 0.12, ease: 'none', scrollTrigger: { trigger: h, start: 'top 96%', end: 'top 68%', scrub: 0.5 } });
  });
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
// Hero depth: the name, the floating tools, the disc and the portrait move by different amounts with the mouse.
$('.hero').addEventListener('pointermove', (e) => {
  const mx = (e.clientX / innerWidth - 0.5).toFixed(3), my = (e.clientY / innerHeight - 0.5).toFixed(3);
  $('.name').style.setProperty('--mx', mx);
  $('.pin').style.setProperty('--mx', mx); $('.pin').style.setProperty('--my', my);
}, { passive: true });

// The map pins drop in once the phone is on screen.
new IntersectionObserver(([e], o) => { if (e.isIntersecting) { e.target.classList.add('dropped'); o.disconnect(); } }, { threshold: 0.35 }).observe($('.phone'));

// Section dots on wide screens: where you are on the page, and a jump to any section.
{
  const secs = [...document.querySelectorAll<HTMLElement>('main section[id]')].filter((s) => s.querySelector('.eye'));
  const nav = document.createElement('nav');
  nav.className = 'dots'; nav.setAttribute('aria-label', 'Page sections');
  nav.innerHTML = secs.map((s) => `<a href="#${s.id}"><span>${s.querySelector('.eye')!.textContent!.trim()}</span></a>`).join('');
  document.body.append(nav);
  const links = [...nav.querySelectorAll('a')];
  const io = new IntersectionObserver((es) => {
    for (const e of es) if (e.isIntersecting) links.forEach((a) => a.toggleAttribute('aria-current', a.hash === '#' + e.target.id));
  }, { rootMargin: '-45% 0px -50% 0px' });
  secs.forEach((s) => io.observe(s));
  const toggle = () => nav.classList.toggle('show', scrollY > innerHeight * 0.8);
  addEventListener('scroll', toggle, { passive: true }); toggle();
}

// Pinned sections push everything below them down, so triggers are measured in page order, not creation order.
ScrollTrigger.sort();
document.fonts.ready.then(() => { ScrollTrigger.sort(); ScrollTrigger.refresh(); });
