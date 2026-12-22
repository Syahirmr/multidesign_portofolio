import { mountSheet } from './caseSheet';
import Lenis from 'lenis';
import 'lenis/dist/lenis.css';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { activeChapter } from '../stores/appStore';

gsap.registerPlugin(ScrollTrigger);
gsap.ticker.lagSmoothing(0);
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
export const lenis = new Lenis({ autoRaf: false, smoothWheel: !reduced.matches });
const sheet = document.querySelector<HTMLDialogElement>('#case-sheet')!;
const vault = document.querySelector<HTMLDialogElement>('#vault')!;
lenis.on('scroll', () => {
  // stop/start emit synthetic scroll events while changing overflow. Don't read geometry then.
  if (!lenis.isStopped && !sheet.open && !vault.open) ScrollTrigger.update();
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
const points = slides.map((_, i) => 0.46 + 0.12 * i);
const directional = ScrollTrigger.snapDirectional(points);
const HOLD_DEADZONE = 0.024;
const ease = (t: number) => 1 - (1 - t) ** 4;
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
  // Read Lenis' destination once. Stay hands-off inside the 40% reading hold zone.
  const p = lenis.targetScroll / camera.end;
  const sign = direction;
  direction = 0;
  if (camera.progress < 0.4 || camera.progress >= 1 || p <= 0.4 || p >= 1 ||
      (sign < 0 && p <= points[0]) || (sign > 0 && p >= points.at(-1)!)) return;

  const nearest = points.reduce((a, b) => Math.abs(a - p) <= Math.abs(b - p) ? a : b);
  const distance = Math.abs(p - nearest);
  if (distance <= HOLD_DEADZONE) return;
  const dest = directional(p, sign);
  prime();
  snapping = true;
  lenis.scrollTo(Math.round(dest * camera.end), {
    duration: 0.5, easing: ease, lock: false, onComplete: () => { snapping = false; },
  });
  wake();
}
window.addEventListener('wheel', event => {
  cancelSnap();
  if (!camera || lenis.isStopped || event.ctrlKey || event.composedPath().some(el =>
    el instanceof HTMLElement && el.hasAttribute('data-lenis-prevent'))) return;
  direction = Math.sign(event.deltaY);
  if (direction) timer = window.setTimeout(settle, 240);
}, { capture: true, passive: true });
window.addEventListener('blur', cancelSnap);
for (const event of ['touchstart', 'pointerdown', 'keydown']) {
  window.addEventListener(event, cancelSnap, { capture: true, passive: true });
}

const progress = (p: number, a: number, b: number) => Math.max(0, Math.min(1, (p - a) / (b - a)));
const smooth = (t: number) => t * t * (3 - 2 * t);
const motion = gsap.matchMedia();
motion.add('(min-width: 769px) and (min-height: 541px) and (prefers-reduced-motion: no-preference)', () => {
  track.classList.add('is-pinned');
  const find = (s: string) => track.querySelector<HTMLElement>(s)!;
  const hero = find('.hero-track'), portrait = find('.portrait'), title = find('.hero-title');
  const watermark = find('.watermark'), veil = find('.curtain'), bench = sections[1];
  const lens = find('.reel-lens');
  const identity = find('.identity'), progression = find('.progression'), thesis = find('.thesis');
  const steps = track.querySelectorAll<HTMLElement>('.steps li');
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
    const dive = smooth(progress(p, 0, 0.21));
    const cover = smooth(progress(p, 0.115, 0.185));
    const enterRaw = progress(p, 0.398, 0.448);
    const enter = smooth(enterRaw);
    const index = p < 0.4 ? -1 : Math.min(4, Math.max(0, Math.floor((p - 0.4) / 0.12)));
    const heroHidden = cover >= 1;
    if (hero.inert !== heroHidden) hero.inert = heroHidden;
    if (current !== index) {
      current = index;
      projects.inert = index < 0;
      slides.forEach((slide, i) => {
        slide.inert = i !== index;
        if (i === index) stops[i].setAttribute('aria-current', 'step');
        else stops[i].removeAttribute('aria-current');
      });
      projects.dispatchEvent(new Event('scenechange'));
    }
    const benchOpen = p > 0.17 && p < 0.435;
    visible(hero, !heroHidden);
    visible(bench, benchOpen);
    visible(veil, cover > 0 && enter < 1);
    visible(projects, enter > 0);
    const opening = smooth(progress(p, 0.385, 0.451));
    if (opening > 0 && opening < 1) {
      const fold = Math.sin(Math.PI * opening);
      lens.style.opacity = String(fold * 0.96);
      lens.style.transform = 'perspective(1400px) translateY(' + (fold - 1) * 100 +
        '%) rotateX(' + (opening - 0.5) * 128 + 'deg)';
    } else if (lens.style.opacity) lens.removeAttribute('style');
    if (!heroHidden) {
      const mix = reveal.getAttribute('aria-pressed') === 'true' ? 1 : progress(p, 0.02, 0.14);
      human.style.opacity = p ? String(1 - mix) : '';
      android.style.opacity = p ? String(mix) : '';
      place(portrait, 1, -8 * dive, 1 + dive * 0.18, dive * 2);
      place(watermark, 1 - dive, 6 * dive, 1 - dive * 0.12, -20 * dive);
      place(title, 1 - smooth(progress(p, 0.02, 0.125)), -9 * dive, 1, -14 * dive);
    }
    if (cover > 0 && enter < 1) {
      place(veil, cover * (1 - enter), 8 * (1 - cover - enter));
    }
    const b1In = benchOpen ? smooth(progress(p, 0.175, 0.22)) : 0;
    const b1Out = benchOpen ? smooth(progress(p, 0.26, 0.3)) : 1;
    const showB1 = benchOpen && b1In > 0 && b1Out < 1;
    visible(identity, showB1);
    if (showB1) {
      place(identity, b1In * (1 - b1Out), 0, 0.96 + 0.04 * b1In + 0.03 * b1Out, 12 * (1 - b1In) - 12 * b1Out);
    }
    const b2Out = benchOpen ? smooth(progress(p, 0.388, 0.43)) : 1;
    const showB2 = benchOpen && p > 0.28 && b2Out < 1;
    visible(progression, showB2);
    if (showB2) {
      place(progression, 1 - b2Out, 0, 1 + 0.03 * b2Out, -8 * b2Out);
      steps.forEach((step, i) => {
        const stepIn = smooth(progress(p, 0.282 + i * 0.014, 0.318 + i * 0.014));
        place(step, stepIn * (1 - b2Out), (i - 1) * b2Out * 16, 0.97 + 0.03 * stepIn, 14 * (1 - stepIn));
      });
      const thesisIn = smooth(progress(p, 0.326, 0.366));
      place(thesis, thesisIn * (1 - b2Out), 0, 0.97 + 0.03 * thesisIn, 12 * (1 - thesisIn));
    }
    // 60% smooth cross-overlap (0.072 / 0.12) leaving a 40% hold zone (±0.024). At most 2 slides active.
    slides.forEach((slide, i) => {
      const offset = p - points[i];
      const inside = enter > 0 && (i === 0 || offset >= -0.096) && (i === 4 || offset <= 0.096);
      if (!inside) {
        if (slide.classList.contains('in-frame')) {
          slide.classList.remove('in-frame');
          for (const part of Object.values(frames[i])) part.removeAttribute('style');
        }
        return;
      }
      if (!slide.classList.contains('in-frame')) slide.classList.add('in-frame');
      const inRaw = i === 0 ? enterRaw : progress(offset, -0.096, -0.024);
      const outRaw = i === 4 ? 0 : progress(offset, 0.024, 0.096);
      const inE = smooth(inRaw);
      const outE = smooth(outRaw);
      const { stage, copy, metric } = frames[i];
      const stageAlpha = (i === 0 ? inE : smooth(progress(inRaw, 0.05, 0.88)))
        * (1 - smooth(progress(outRaw, 0.12, 0.95)));
      const copyAlpha = (i === 0 ? smooth(progress(inRaw, 0.22, 0.92)) : smooth(progress(inRaw, 0.52, 0.96)))
        * (1 - smooth(progress(outRaw, 0.04, 0.48)));
      place(stage, stageAlpha, 6 * (1 - inE) - 6 * outE, 1 + 0.06 * (1 - inE) - 0.08 * outE);
      place(copy, copyAlpha, -8 * (1 - inE) + 8 * outE);
      place(metric, 1, -6 * (1 - inE) + 6 * outE);
    });
  }

  camera = ScrollTrigger.create({ start: 0, end: () => track.offsetHeight + header.offsetHeight - innerHeight,
    onUpdate: render, onRefresh: render });
  render(camera);
  return () => {
    cancelSnap();
    lens.removeAttribute('style');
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
      starts[1] = camera.end * 0.185;
      starts[2] = camera.end * 0.4;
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
    top = camera.end * (target === sections[1] ? 0.24 : points[Math.max(0, scene)]);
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
