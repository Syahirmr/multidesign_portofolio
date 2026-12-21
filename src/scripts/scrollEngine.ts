import { mountSheet } from './caseSheet';
import Lenis from 'lenis';
import 'lenis/dist/lenis.css';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { activeChapter } from '../stores/appStore';

gsap.registerPlugin(ScrollTrigger);
gsap.ticker.lagSmoothing(0);
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const lenis = new Lenis({ autoRaf: false, smoothWheel: !reduced.matches });
const sheet = document.querySelector<HTMLDialogElement>('#case-sheet')!;
lenis.on('scroll', () => {
  // stop/start emit synthetic scroll events while changing overflow. Don't read geometry then.
  if (!lenis.isStopped && !sheet.open) ScrollTrigger.update();
});

// Advance only during smooth scroll. The GSAP wake-up tick can run synchronously.
let running = false;
function tick(time: number) {
  lenis.raf(time * 1000);
  if (lenis.isScrolling !== 'smooth') {
    gsap.ticker.remove(tick);
    running = false;
  }
}
function prime() {
  if (running || reduced.matches) return;
  gsap.ticker.wake();
  lenis.raf(gsap.ticker.time * 1000);
}
function wake() {
  if (running || reduced.matches) return;
  running = true;
  gsap.ticker.add(tick);
}
lenis.on('virtual-scroll', ({ event }) => {
  // Lenis processes wheel input after emitting virtual-scroll.
  if (event.type === 'wheel') {
    prime();
    queueMicrotask(wake);
  }
});
reduced.addEventListener('change', () => {
  lenis.options.smoothWheel = !reduced.matches;
  lenis.resize();
  ScrollTrigger.refresh();
});

const header = document.querySelector('header')!;
const sections = Array.from(document.querySelectorAll<HTMLAnchorElement>('.switcher a'),
  link => document.getElementById(link.hash.slice(1))!);
const nav = document.querySelectorAll('.pill a, .switcher a');
let starts: number[] = [];
activeChapter.subscribe(index => {
  for (const link of nav) {
    if (link.getAttribute('href') === '#' + sections[index].id) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  }
});

function sync(trigger: ScrollTrigger) {
  const y = trigger.progress * trigger.end + 1;
  activeChapter.set(y >= starts[3] ? 3 : y >= starts[2] ? 2 : y >= starts[1] ? 1 : 0);
}
const track = document.querySelector<HTMLElement>('.camera-track')!;
const projects = sections[2];
const slides = Array.from(projects.querySelectorAll<HTMLElement>('.project'));
const stops = projects.querySelectorAll<HTMLAnchorElement>('.stops a');
const numbers = projects.querySelectorAll<HTMLElement>('.index b');
const points = slides.map((_, i) => 0.46 + 0.12 * i);
const directional = ScrollTrigger.snapDirectional(points);
const ease = (t: number) => 1 - (1 - t) ** 3;
let camera: ScrollTrigger | undefined;
let snapping = false, timer = 0, direction = 0;

function cancelSnap() {
  clearTimeout(timer);
  direction = 0;
  if (snapping) {
    snapping = false;
    lenis.scrollTo(window.scrollY, { immediate: true, force: true });
  }
}
function settle() {
  if (!camera || !direction || lenis.isStopped || reduced.matches) return;
  // Read Lenis' destination once. Waiting for every inertia frame adds almost a second.
  const p = lenis.targetScroll / camera.end;
  const sign = direction;
  direction = 0;
  if (camera.progress < 0.4 || camera.progress >= 1 || p <= 0.4 || p >= 1 ||
      (sign < 0 && p <= points[0]) || (sign > 0 && p >= points.at(-1)!)) return;

  // Let one normal wheel notch advance, but absorb small touchpad drift.
  const nearest = points.reduce((a, b) => Math.abs(a - p) <= Math.abs(b - p) ? a : b);
  const distance = Math.abs(p - nearest);
  if (distance < 0.002) return;
  const dest = distance > 0.02 ? directional(p, sign) : nearest;
  prime();
  snapping = true;
  lenis.scrollTo(Math.round(dest * camera.end), {
    duration: 0.32, easing: ease, lock: false, onComplete: () => { snapping = false; },
  });
  wake();
}
window.addEventListener('wheel', event => {
  cancelSnap();
  if (!camera || lenis.isStopped || event.ctrlKey || event.composedPath().some(el =>
    el instanceof HTMLElement && el.hasAttribute('data-lenis-prevent'))) return;
  direction = Math.sign(event.deltaY);
  if (direction) timer = window.setTimeout(settle, 150);
}, { capture: true, passive: true });
window.addEventListener('blur', cancelSnap);
for (const event of ['touchstart', 'pointerdown', 'keydown']) {
  window.addEventListener(event, cancelSnap, { capture: true, passive: true });
}

const progress = (p: number, a: number, b: number) => Math.max(0, Math.min(1, (p - a) / (b - a)));
const motion = gsap.matchMedia();
motion.add('(min-width: 769px) and (min-height: 541px) and (prefers-reduced-motion: no-preference)', () => {
  track.classList.add('is-pinned');
  const find = (s: string) => track.querySelector<HTMLElement>(s)!;
  const hero = find('.hero-track'), portrait = find('.portrait'), title = find('.hero-title');
  const watermark = find('.watermark'), veil = find('.curtain'), bench = sections[1];
  const fields = track.querySelectorAll<HTMLElement>('.fields li');
  const [human, android] = track.querySelectorAll<HTMLImageElement>('.portrait-depth img');
  const reveal = find('.portrait-reveal');
  const frames = slides.map(slide => ({
    stage: slide.querySelector<HTMLElement>('.stage')!,
    copy: slide.querySelector<HTMLElement>('.project-copy')!,
    metric: slide.querySelector<HTMLElement>('.result')!,
  }));
  let current = -2;
  const styled = new Set<HTMLElement>();
  function place(node: HTMLElement, opacity: number, x = 0, scale = 1, y = 0) {
    styled.add(node);
    node.style.opacity = String(opacity);
    node.style.transform = 'translate3d(' + x + '%, ' + y + '%, 0) scale(' + scale + ')';
  }
  function visible(node: HTMLElement, show: boolean) {
    styled.add(node);
    const value = show ? 'visible' : 'hidden';
    if (node.style.visibility !== value) {
      node.style.visibility = value;
      if (node === projects || node === hero) node.style.opacity = show ? '1' : '0';
    }
  }

  function render({ progress: p }: ScrollTrigger) {
    const dive = progress(p, 0, 0.265);
    const cover = progress(p, 0.15, 0.225);
    const enter = progress(p, 0.37, 0.425);
    const index = p < 0.38 ? -1 : Math.min(4, Math.max(0, Math.floor((p - 0.4) / 0.12)));
    if (current !== index) {
      current = index;
      hero.inert = p >= 0.38;
      projects.inert = index < 0;
      slides.forEach((slide, i) => {
        slide.inert = i !== index;
        numbers[i].style.visibility = i === Math.max(index, 0) ? 'visible' : 'hidden';
        if (i === index) stops[i].setAttribute('aria-current', 'step');
        else stops[i].removeAttribute('aria-current');
      });
      projects.dispatchEvent(new Event('scenechange'));
    }
    visible(hero, cover < 1);
    visible(bench, p > 0.22 && p < 0.37);
    visible(veil, cover > 0 && enter < 1);
    visible(projects, enter > 0);
    if (cover < 1) {
      const mix = reveal.getAttribute('aria-pressed') === 'true' ? 1 : progress(p, 0.025, 0.175);
      human.style.opacity = p ? String(1 - mix) : '';
      android.style.opacity = p ? String(mix) : '';
      place(portrait, 1, -9 * dive, 1 + dive * 0.2, dive * 2);
      place(watermark, 1 - dive, 6 * dive, 1 - dive * 0.12, -22 * dive);
      place(title, 1 - progress(p, 0.025, 0.15), -10 * dive, 1, -15 * dive);
    }
    if (enter < 1 && cover > 0) {
      const intro = progress(p, 0.22, 0.275);
      const split = progress(p, 0.33, 0.37);
      place(veil, cover * (1 - enter), 8 * (1 - cover - enter));
      place(bench, intro * (1 - split), 0, 0.94 + intro * 0.06 + split * 0.08, 6 * (1 - intro - split));
      fields.forEach((field, i) => place(field, 1 - split, (i - 1) * split * 90));
    }
    // Only adjacent surfaces move. Inactive images keep their layout boxes and lose their layers.
    slides.forEach((slide, i) => {
      const offset = p - points[i];
      const inside = enter > 0 && (i === 0 || offset >= -0.075) && (i === 4 || offset <= 0.075);
      if (!inside) {
        if (slide.classList.contains('in-frame')) {
          slide.classList.remove('in-frame');
          for (const part of Object.values(frames[i])) part.removeAttribute('style');
        }
        return;
      }
      if (!slide.classList.contains('in-frame')) slide.classList.add('in-frame');
      const incoming = i === 0 ? enter : progress(offset, -0.075, -0.045);
      const outgoing = i === 4 ? 0 : progress(offset, 0.045, 0.075);
      const z = 1 - incoming - outgoing;
      const { stage, copy, metric } = frames[i];
      const alpha = i === 0 ? incoming : progress(incoming, 0.32, 1);
      place(stage, alpha * (1 - progress(outgoing, 0, 0.68)), 9 * z, 1 + z * (z > 0 ? 0.06 : 0.08));
      place(copy, Math.max(0, 1 - 2 * Math.abs(z)), -12 * z);
      place(metric, 1, -9 * z);
    });
  }

  camera = ScrollTrigger.create({ start: 0, end: () => track.offsetHeight + header.offsetHeight - innerHeight,
    onUpdate: render, onRefresh: render });
  render(camera);
  return () => {
    cancelSnap();
    camera = undefined;
    track.classList.remove('is-pinned');
    hero.inert = projects.inert = false;
    slides.forEach(slide => {
      slide.inert = false;
      slide.classList.remove('in-frame');
    });
    styled.forEach(el => el.removeAttribute('style'));
    human.style.opacity = android.style.opacity = '';
  };
});

ScrollTrigger.create({
  start: 0, end: 'max', onUpdate: sync,
  onRefresh(self) {
    const offset = header.offsetHeight;
    starts = sections.map(section => section.getBoundingClientRect().top + window.scrollY - offset);
    if (camera) {
      starts[0] = 0;
      starts[1] = camera.end * 0.23;
      starts[2] = camera.end * 0.38;
    }
    starts[3] = Math.min(starts[3], ScrollTrigger.maxScroll(window));
    sync(self);
  },
});

function go(target: HTMLElement, immediate = reduced.matches) {
  const scene = slides.indexOf(target);
  let top = window.scrollY + target.getBoundingClientRect().top - header.offsetHeight;
  if (target === sections[0]) top = 0;
  if (camera && (target === projects || scene >= 0 || target === sections[1])) {
    top = camera.end * (target === sections[1] ? 0.305 : points[Math.max(0, scene)]);
  }
  if (!immediate) prime();
  lenis.scrollTo(Math.max(0, Math.round(top)), {
    immediate, duration: 1.05, easing: t => 1 - (1 - t) ** 4,
  });
  if (!immediate) wake();
}

document.addEventListener('click', event => {
  if (event.defaultPrevented || event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  const link = event.target instanceof Element && event.target.closest<HTMLAnchorElement>('a[href^="#"]');
  if (!link) return;
  const target = document.getElementById(link.hash.slice(1));
  if (!target) return;
  event.preventDefault();
  cancelSnap();
  if (location.hash !== link.hash) history.pushState(null, '', link.hash);
  if (target.id === 'main') target.focus({ preventScroll: true });
  go(target);
});

document.addEventListener('toggle', event => {
  if (event.target instanceof HTMLDetailsElement || event.target instanceof HTMLVideoElement) {
    lenis.resize();
    ScrollTrigger.refresh();
  }
}, true);

lenis.resize();
ScrollTrigger.refresh();
const initial = document.getElementById(location.hash.slice(1));
if (initial) go(initial, true);
mountSheet(lenis, cancelSnap, () => go(sections[3]));
