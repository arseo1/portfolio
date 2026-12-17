// 3D only runs on a real graphics chip. Software renderers would make the page crawl.
let answer: boolean | undefined;
export function realGpu() {
  if (answer !== undefined) return answer;
  try {
    const gl = document.createElement('canvas').getContext('webgl');
    const info = gl?.getExtension('WEBGL_debug_renderer_info');
    const gpu = info ? String(gl!.getParameter(info.UNMASKED_RENDERER_WEBGL)) : '';
    answer = !!gl && !/swiftshader|llvmpipe|software|basic render/i.test(gpu);
    gl?.getExtension('WEBGL_lose_context')?.loseContext();
  } catch { answer = false; }
  return answer;
}

export const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

// Runs fn once the element comes within a screen of the viewport.
export function whenNear(el: Element, fn: () => void) {
  new IntersectionObserver(([e], o) => { if (e.isIntersecting) { o.disconnect(); fn(); } }, { rootMargin: '100% 0px' }).observe(el);
}

// Calls back with true while the element is on screen and false once it leaves.
export function watchVisible(el: Element, fn: (on: boolean) => void) {
  new IntersectionObserver(([e]) => fn(e.isIntersecting), { rootMargin: '80px 0px' }).observe(el);
}
