import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { lenis } from './scrollEngine';

const field = document.querySelector<HTMLElement>('.slip-field')!;
const slips = Array.from(field.querySelectorAll<HTMLAnchorElement>('.field-slip'));
const reader = document.querySelector<HTMLDialogElement>('#slip-reader')!;
const background = document.querySelectorAll<HTMLElement>('body > :is(.skip-link,header,main,footer)');
const view = reader.querySelector<HTMLElement>('.slip-view')!;
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const mouse = matchMedia('(hover: hover) and (pointer: fine)');

// Depth in px, pitch, yaw and roll. Keep the prints in document order.
const poses = [
  [-38, 3, 5, -3], [32, -2, -3, 1], [-14, 2, -5, 3],
  [14, -3, 4, -2], [-40, 3, -4, 2], [6, -2, -5, -2],
];

const journeyMotion = gsap.matchMedia();
function bindJourneyMotion(amp: number) {
  const controller = new AbortController();
  const { signal } = controller;
  const prints = slips.map((slip, i) => {
    const path = slip.parentElement!.parentElement!;
    path.style.setProperty('--phase', -i * 2.1 + 's');
    return { slip, path, pose: poses[i % poses.length], lift: 0, dim: 0, x: 0, y: 0, lastOp: '' };
  });
  let lastPaint = -2, travel = 0, visible = false, running = false;
  let hover = -1, pitch = 0, yaw = 0;

  function paint() {
    lastPaint = travel;
    prints.forEach((p) => {
      const { path, slip, pose: [z, rx, ry, rz], lift, dim, x, y } = p;
      const rest = 1 - lift;
      const depth = (z * rest + 64 * lift - dim * 24) * amp;
      const drift = -travel * (z + 28) * 0.58 * amp;
      path.style.transform = 'translate3d(0,' + drift.toFixed(2) + 'px,' + depth.toFixed(2) + 'px)';
      slip.style.transform = 'rotateX(' + ((rx * rest + x) * amp).toFixed(2) + 'deg) rotateY(' +
        (((ry + travel * 2) * rest + y) * amp).toFixed(2) + 'deg) rotateZ(' + (((rz - travel * 1.5) * rest) * amp).toFixed(2) + 'deg)';
      const nextOp = (1 - dim * 0.18).toFixed(3);
      if (nextOp !== p.lastOp) {
        p.lastOp = nextOp;
        slip.style.opacity = nextOp;
      }
    });
  }
  function stop() {
    if (running) gsap.ticker.remove(tick);
    running = false;
  }
  function reset() {
    stop();
    hover = -1;
    for (const p of prints) p.lift = p.dim = p.x = p.y = 0;
    paint();
  }
  function tick(_time: number, ms: number) {
    const amount = 1 - Math.exp(-19 * ms / 1000);
    let moving = false;
    function damp(value: number, target: number) {
      if (Math.abs(value - target) < 0.001) return target;
      moving = true;
      return value + amount * (target - value);
    }
    prints.forEach((p, i) => {
      const active = i === hover;
      p.lift = damp(p.lift, Number(active));
      p.dim = damp(p.dim, Number(!active && hover >= 0));
      p.x = damp(p.x, active ? pitch : 0);
      p.y = damp(p.y, active ? yaw : 0);
    });
    paint();
    if (!moving) stop();
  }
  function aim(index: number) {
    hover = index;
    if (!running) {
      running = true;
      gsap.ticker.add(tick);
    }
  }
  slips.forEach((slip, i) => {
    slip.addEventListener('pointermove', e => {
      if (e.pointerType === 'touch' || !mouse.matches || !visible || document.hidden ||
          reader.open || ScrollTrigger.isScrolling() || lenis.isScrolling) return;
      const unit = (n: number) => Math.max(-1, Math.min(1, n * 2 - 1));
      pitch = -4 * unit(e.offsetY / slip.offsetHeight);
      yaw = 4 * unit(e.offsetX / slip.offsetWidth);
      aim(i);
    }, { signal });
    const leave = () => { if (i === hover && !reader.open) aim(-1); };
    slip.addEventListener('pointerleave', leave, { signal });
    slip.addEventListener('pointercancel', leave, { signal });
  });

  // CSS owns the tiny idle motion. Neither drift nor tilt needs an idle JS ticker.
  function sync() {
    const awake = visible && !document.hidden;
    field.classList.toggle('in-view', awake);
    field.classList.toggle('paused', reader.open);
    reset();
  }
  const navH = innerWidth <= 920 ? 59 : 73;
  const observer = new IntersectionObserver(entries => {
    visible = entries[entries.length - 1].isIntersecting;
    sync();
  }, { rootMargin: '-' + navH + 'px 0px 0px' });
  observer.observe(field);
  document.addEventListener('visibilitychange', sync, { signal });
  const modal = new MutationObserver(sync);
  modal.observe(reader, { attributes: true, attributeFilter: ['open'] });
  window.addEventListener('blur', reset, { signal });
  const scrub = ScrollTrigger.create({
    trigger: field, start: 'top bottom', end: 'bottom top', scrub: true,
    onUpdate(self) {
      travel = self.progress * 2 - 1;
      if (hover >= 0) aim(-1);
      if (!running && visible && !reader.open && !document.hidden && Math.abs(travel - lastPaint) >= .003) paint();
    },
  });
  travel = scrub.progress * 2 - 1;
  paint();
  return () => {
    stop();
    controller.abort();
    observer.disconnect();
    modal.disconnect();
    field.classList.remove('in-view', 'paused');
    for (const { path, slip } of prints) {
      path.removeAttribute('style');
      slip.removeAttribute('style');
    }
  };
}
journeyMotion.add('(min-width: 900px) and (prefers-reduced-motion: no-preference)', () => bindJourneyMotion(1));
journeyMotion.add('(min-width: 640px) and (max-width: 899px) and (prefers-reduced-motion: no-preference)', () => bindJourneyMotion(0.55));
journeyMotion.add('(max-width: 639px) and (prefers-reduced-motion: no-preference)', () => bindJourneyMotion(0.35));

let index = 0, keyboard = false, closing = false;
let origin: HTMLElement;
let flight: Animation | undefined;
let frame = 0;
const controls = reader.querySelectorAll('button');
const ease = 'cubic-bezier(.2,.78,.18,1)';

function cancel() {
  cancelAnimationFrame(frame);
  flight?.cancel();
  flight = undefined;
}

function display() {
  const slip = slips[index];
  const image = slip.querySelector('img')!;
  const ratio = Number(image.getAttribute('width')) / Number(image.getAttribute('height'));
  const room = slip.querySelector('.slip-story') ? 340 : 260;
  view.style.setProperty('--size', 'min(1050px, max(300px, calc((100dvh - ' + room + 'px) * ' + ratio + ' + 38px)))');
  const paper = document.createElement('div');
  paper.className = 'field-slip';
  for (const child of slip.children) paper.append(child.cloneNode(true));
  view.replaceChildren(paper);
}

function invert(from: DOMRect, to: DOMRect) {
  const x = from.left + from.width / 2 - to.left - to.width / 2;
  const y = from.top + from.height / 2 - to.top - to.height / 2;
  return 'translate3d(' + x + 'px,' + y + 'px,0) scale(' + from.width / to.width + ',' + from.height / to.height + ')';
}

function openSlip(i: number, event: MouseEvent) {
  if (event.button || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  if (reader.open || closing) return;
  // Move outside the field's perspective only when opened, never mid-scroll on lazy load.
  if (reader.parentElement !== document.body) document.body.append(reader);
  index = i;
  keyboard = event.detail === 0;
  origin = slips[i];
  const from = origin.getBoundingClientRect();
  if (!keyboard) origin.blur();
  lenis.stop();
  display();
  view.style.opacity = reduced.matches ? '1' : '0';
  reader.setAttribute('data-lock', '');
  reader.open = true;
  background.forEach(el => el.inert = true);
  // Let the browser lay out the reader before measuring the FLIP destination.
  frame = requestAnimationFrame(() => {
    frame = requestAnimationFrame(() => {
      reader.focus({ preventScroll: true });
      if (reduced.matches) return;
      const start = invert(from, view.getBoundingClientRect());
      view.style.opacity = '1';
      flight = view.animate([{ transform: start }, { transform: 'none' }], { duration: 440, easing: ease });
    });
  });
}

function change(direction: number) {
  if (closing) return;
  cancel();
  index = (index + direction + slips.length) % slips.length;
  display();
  frame = requestAnimationFrame(() => {
    frame = requestAnimationFrame(() => { reader.scrollTop = 0; });
  });
  view.style.opacity = '1';
  if (!reduced.matches) flight = view.animate([
    { transform: 'translate3d(' + direction * 16 + 'px,0,0)', opacity: 0.65 },
    { transform: 'none', opacity: 1 },
  ], { duration: 230, easing: ease });
}

function release() {
  // Let the final animation frame commit before Lenis reads the scroll offset.
  // Keep the reader open through start() to skip its synthetic scroll update.
  requestAnimationFrame(() => requestAnimationFrame(() => {
    lenis.start();
    reader.open = false;
    cancel();
    background.forEach(el => el.inert = false);
    view.replaceChildren();
    requestAnimationFrame(() => {
      closing = false;
      if (keyboard) origin.focus({ preventScroll: true });
      else origin.blur();
      reader.removeAttribute('data-lock');
    });
  }));
}

function closeSlip() {
  if (closing || !reader.open) return;
  closing = true;
  cancel();
  if (reduced.matches || view.style.opacity === '0') return release();
  frame = requestAnimationFrame(() => {
    const to = slips[index].getBoundingClientRect();
    const end = invert(to, view.getBoundingClientRect());
    const visible = to.bottom > 0 && to.top < innerHeight;
    flight = view.animate([
      { transform: 'none', opacity: 1 },
      { transform: visible ? end : 'scale(.96)', opacity: visible ? 1 : 0 },
    ], { duration: 320, easing: ease, fill: 'forwards' });
    flight.onfinish = release;
  });
}

slips.forEach((slip, i) => slip.addEventListener('click', event => openSlip(i, event)));
controls[0].onclick = () => change(-1);
controls[1].onclick = closeSlip;
controls[2].onclick = () => change(1);
reader.addEventListener('click', e => { if (e.target === reader) closeSlip(); });
reader.addEventListener('cancel', e => { e.preventDefault(); closeSlip(); });
let swipeX = 0, swipeY = 0;
reader.addEventListener('pointerdown', e => {
  if (e.pointerType !== 'touch') return;
  swipeX = e.clientX;
  swipeY = e.clientY;
});
reader.addEventListener('pointerup', e => {
  if (e.pointerType !== 'touch' || !reader.open) return;
  const dx = e.clientX - swipeX;
  if (Math.abs(dx) > Math.max(40, Math.abs(e.clientY - swipeY) * 1.2)) {
    change(dx < 0 ? 1 : -1);
  }
});
document.addEventListener('keydown', e => {
  if (!reader.open) return;
  if (e.key === 'Escape') {
    e.preventDefault();
    closeSlip();
  }
  if (e.key === 'Tab') {
    const current = Array.from(controls).indexOf(document.activeElement as HTMLButtonElement);
    e.preventDefault();
    controls[e.shiftKey ? (current <= 0 ? 2 : current - 1) : (current + 1) % 3].focus({ preventScroll: true });
  }
  if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
    e.preventDefault();
    change(e.key === 'ArrowLeft' ? -1 : 1);
  }
});
