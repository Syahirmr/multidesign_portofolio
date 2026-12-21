import { gsap } from 'gsap';

gsap.ticker.lagSmoothing(0);
const wide = matchMedia('(min-width: 900px) and (prefers-reduced-motion: no-preference)');
const clamp = (v: number) => Math.min(1, Math.max(0, v));
const smooth = (v: number) => v * v * (3 - 2 * v);

export function mountStage(article: HTMLElement, sheet?: HTMLDialogElement) {
  const controller = new AbortController();
  const { signal } = controller;
  const scroller = sheet ?? window;
  const scenes = Array.from(article.querySelectorAll<HTMLElement>('.beat'));
  const parts = scenes.map(el => Array.from(el.children) as HTMLElement[]);
  const rail = article.querySelectorAll('nav.case-rail button');
  const progress = article.querySelector<HTMLElement>('.case-progress')!;
  const figures = article.querySelectorAll<HTMLElement>('.studies figure');
  let distance = 0, current = -1, figure = 0;

  function pick(n: number) {
    figure = (n + figures.length) % figures.length;
    figures.forEach((el, i) => { el.hidden = figure !== i; });
  }
  if (figures.length) pick(0);
  article.querySelectorAll('.study-controls button').forEach((el,i) =>
    el.addEventListener('click', () => pick(figure + (i ? 1 : -1)), { signal }));

  // Smooth discrete wheel input without taking over native scrolling or the rail.
  let position = 0, target = 0, running = false;
  let seek: gsap.core.Tween | undefined;
  function interrupt() {
    seek?.kill();
    seek = undefined;
  }
  function stop() {
    if (running) gsap.ticker.remove(tick);
    running = false;
  }
  function tick(_: number, ms: number) {
    position += (target - position) * (1 - Math.exp(-32 * Math.min(ms / 1000, 0.05)));
    if (Math.abs(target - position) < 0.001) {
      position = target;
      stop();
    }
    draw();
  }
  function update() {
    if (seek) return;
    if (!wide.matches || distance <= 0 || document.hidden) return stop();
    target = clamp((sheet ? sheet.scrollTop : window.scrollY) / distance) * 3;
    if (target === position && !running) return;
    if (!running) {
      running = true;
      gsap.ticker.add(tick);
    }
  }
  function draw() {
    progress.style.transform = 'scaleX(' + position / 3 + ')';
    const index = Math.round(position);
    if (index !== current) {
      current = index;
      scenes.forEach((el,i) => {
        el.inert = i !== index;
        if (i === index) rail[i].setAttribute('aria-current','step');
        else rail[i].removeAttribute('aria-current');
      });
    }
    scenes.forEach((el,i) => {
      const delta = position - i;
      const visible = Math.abs(delta) < 0.86;
      if (!visible) {
        if (el.style.visibility !== 'hidden') el.style.visibility = 'hidden';
        return;
      }
      el.style.visibility = 'visible';
      const out = delta > 0;
      const t = smooth(clamp((Math.abs(delta) - 0.14) / 0.72));
      const alpha = 1 - smooth(clamp((t - 0.12) / 0.68));
      const x = out ? [-52,0,48,0][i] : 0;
      const y = out && i === 1 ? -65 : 0;
      el.style.opacity = String(alpha);
      el.style.transform = 'perspective(1400px) translate3d(' + x*t + '%,' + y*t + '%,' +
        (out ? -510 : -680) * t + 'px) rotateY(' + x*t*0.3 + 'deg)';
      parts[i].forEach((part,j) => {
        const [dx,dy,rx,ry] = entrance[i][j];
        const amount = out ? 0 : t;
        part.style.transform = 'perspective(1400px) translate3d(' + dx*amount + '%,' + dy*amount +
          '%,' + -270*amount + 'px) rotateX(' + rx*amount + 'deg) rotateY(' + ry*amount + 'deg)';
      });
    });
  }
  function configure() {
    interrupt();
    stop();
    distance = 0;
    article.classList.toggle('spatial', wide.matches);
    if (!wide.matches) {
      current = -1;
      scenes.forEach((scene,i) => {
        scene.inert = false;
        scene.removeAttribute('style');
        parts[i].forEach(el => el.removeAttribute('style'));
      });
    }
  }
  const resize = new ResizeObserver(([entry]) => {
    distance = entry.contentRect.height - article.querySelector<HTMLElement>('.case-camera')!.offsetHeight;
    if (wide.matches && distance > 0) {
      position = target = clamp((sheet ? sheet.scrollTop : window.scrollY) / distance) * 3;
      draw();
    }
  });
  configure();
  resize.observe(article);
  wide.addEventListener('change', configure, { signal });
  scroller.addEventListener('scroll', update, { passive: true, signal });
  document.addEventListener('visibilitychange', () => { interrupt(); update(); }, { signal });
  for (const name of ['wheel', 'touchstart', 'pointerdown', 'keydown']) {
    scroller.addEventListener(name, interrupt, { signal, passive: true });
  }
  rail.forEach((button,i) => button.addEventListener('click', () => {
    interrupt();
    stop();
    const playhead = { value: position };
    // One easing curve drives the visual and the actual scrollbar together.
    seek = gsap.to(playhead, {
      value: i, duration: 0.54 + Math.abs(i - position) * 0.1, ease: 'power2.inOut',
      onUpdate() {
        position = playhead.value;
        scroller.scrollTo({ top: distance * position / 3, behavior: 'instant' });
        draw();
      },
      onComplete() { seek = undefined; },
    });
  }, { signal }));

  // Document navigations retain real links and native history. The sheet handles its own exit.
  if (!sheet) {
    article.addEventListener('click', e => {
      const a = e.target instanceof Element && e.target.closest('a');
      if (!a || !wide.matches || a.origin !== location.origin || e.metaKey || e.ctrlKey || e.shiftKey ||
          e.altKey || e.button || e.defaultPrevented) return;
      e.preventDefault();
      const closing = closeLens(article);
      if (closing) closing.onfinish = () => location.assign(a.href);
      else location.assign(a.href);
    }, { signal });
    window.addEventListener('pageshow', e => {
      if (e.persisted) article.querySelector('.case-lens')?.getAnimations().forEach(a => a.cancel());
    }, { signal });
  }
  return () => { interrupt(); stop(); resize.disconnect(); controller.abort(); };
}

const entrance = [
  [[0,-65,-14,0],[0,20,15,0],[70,0,0,-15]],
  [[-65,0,0,18],[65,42,9,-23]],
  [[0,10,10,0],[16,12,8,0]],
  [[-44,-25,0,17],[54,12,0,-20],[0,75,12,0]],
];

export function closeLens(root: Element) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  return root.querySelector('.case-lens')?.animate([
    { transform: 'perspective(1400px) translateY(-85%) rotateX(-76deg)', opacity: 0 },
    { transform: 'perspective(1400px) translateY(0) rotateX(0)', opacity: 1 }
  ], { duration: 235, easing: 'cubic-bezier(.2,.75,.3,1)', fill: 'forwards' });
}
