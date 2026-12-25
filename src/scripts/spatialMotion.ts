import { gsap } from 'gsap';

const desktop = gsap.matchMedia();
desktop.add('(hover: hover) and (pointer: fine) and (min-width: 769px) and (prefers-reduced-motion: no-preference)', () => {
  const controller = new AbortController();
  const { signal } = controller;
  const resets = new Map<Element, () => void>();
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.intersectionRatio) {
        if (entry.target === owner) hide();
        resets.get(entry.target)?.();
      }
    }
  }, { threshold: 0.001 });

  const cursor = document.querySelector<HTMLElement>('.context-cursor')!;
  let owner: HTMLElement | undefined;
  let x = 0, y = 0, tx = 0, ty = 0;
  let following = false;
  function stopFollowing() {
    if (following) gsap.ticker.remove(follow);
    following = false;
  }
  function hide() {
    owner = undefined;
    cursor.classList.remove('visible');
    stopFollowing();
  }
  function follow(_time: number, delta: number) {
    const amount = 1 - Math.exp(-30 * Math.min(delta / 1000, 0.05));
    x += (tx - x) * amount;
    y += (ty - y) * amount;
    if (Math.max(Math.abs(tx - x), Math.abs(ty - y)) < 0.1) {
      x = tx;
      y = ty;
      stopFollowing();
    }
    cursor.style.transform = `translate3d(${x}px, ${y}px, 0)`;
  }
  function trackCursor(event: PointerEvent) {
    const host = event.currentTarget as HTMLElement;
    if (event.pointerType === 'touch' || event.buttons || document.hidden ||
        host.matches('[aria-expanded="true"]') || host.closest('[inert]')) return hide();
    tx = Math.min(innerWidth - 124, event.clientX + 14);
    ty = Math.min(innerHeight - 52, event.clientY + 14);
    if (owner !== host) {
      owner = host;
      x = tx;
      y = ty;
      // Keep the three label boxes stable when the page moves under a still pointer.
      cursor.dataset.mode = host.dataset.cursor === 'Compare ↔' ? 'compare'
        : host.dataset.cursor === 'Play ▶' ? 'play' : 'case';
      cursor.classList.add('visible');
    }
    if (!following) {
      following = true;
      gsap.ticker.add(follow);
    }
  }
  for (const host of document.querySelectorAll<HTMLElement>('[data-cursor]')) {
    host.addEventListener('pointerenter', trackCursor, { signal });
    host.addEventListener('pointermove', trackCursor, { signal });
    host.addEventListener('pointerleave', hide, { signal });
    host.addEventListener('pointerdown', hide, { signal });
    host.addEventListener('pointercancel', hide, { signal });
    observer.observe(host);
  }

  for (const host of document.querySelectorAll<HTMLElement>('[data-tilt], [data-magnet]')) {
    const surface = host.firstElementChild as HTMLElement;
    const sheen = surface.querySelector<HTMLElement>('.sheen');
    let x = 0, y = 0, tx = 0, ty = 0;
    let running = false;
    function stop() {
      if (running) gsap.ticker.remove(tick);
      running = false;
    }
    function reset() {
      stop();
      x = y = tx = ty = 0;
      surface.style.removeProperty('transform');
      sheen?.style.removeProperty('--mx');
      sheen?.style.removeProperty('--my');
    }
    function tick(_time: number, delta: number) {
      const amount = 1 - Math.exp(-18 * Math.min(delta / 1000, 0.05));
      x += (tx - x) * amount;
      y += (ty - y) * amount;
      if (Math.max(Math.abs(tx - x), Math.abs(ty - y)) < 0.001) {
        x = tx;
        y = ty;
        stop();
        if (!x && !y) return reset();
      }
      if (sheen) {
        surface.style.transform = `perspective(1100px) rotateX(${-4 * y}deg) rotateY(${4 * x}deg)`;
        sheen.style.setProperty('--mx', 50 * x + '%');
        sheen.style.setProperty('--my', 50 * y + '%');
      } else {
        surface.style.transform = `translate3d(${6 * x}px, ${4 * y}px, 0)`;
      }
    }
    function aim(nextX: number, nextY: number) {
      tx = nextX;
      ty = nextY;
      if (!running && !document.hidden) {
        running = true;
        gsap.ticker.add(tick);
      }
    }
    function point(event: PointerEvent) {
      if (event.pointerType === 'touch') return;
      const rect = host.getBoundingClientRect();
      const unit = (n: number) => Math.max(-1, Math.min(1, n * 2 - 1));
      aim(unit((event.clientX - rect.left) / rect.width), unit((event.clientY - rect.top) / rect.height));
    }
    host.addEventListener('pointerenter', point, { signal });
    host.addEventListener('pointermove', point, { signal });
    host.addEventListener('pointerleave', () => aim(0, 0), { signal });
    host.addEventListener('pointercancel', reset, { signal });
    resets.set(host, reset);
    observer.observe(host);
  }
  function resetAll() {
    hide();
    resets.forEach(reset => reset());
  }
  document.getElementById('projects')!.addEventListener('scenechange', resetAll, { signal });
  window.addEventListener('resize', resetAll, { signal });
  document.addEventListener('visibilitychange', resetAll, { signal });
  window.addEventListener('blur', resetAll, { signal });
  return () => {
    controller.abort();
    observer.disconnect();
    resetAll();
  };
});
