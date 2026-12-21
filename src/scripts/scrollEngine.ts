import Lenis from 'lenis';
import 'lenis/dist/lenis.css';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { activeChapter } from '../stores/appStore';

gsap.registerPlugin(ScrollTrigger);
gsap.ticker.lagSmoothing(0);
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const lenis = new Lenis({ autoRaf: false, smoothWheel: !reduced.matches });
lenis.on('scroll', ScrollTrigger.update);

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

function sync() {
  const y = window.scrollY + 1;
  activeChapter.set(y >= starts[3] ? 3 : y >= starts[2] ? 2 : y >= starts[1] ? 1 : 0);
}
ScrollTrigger.create({
  start: 0, end: 'max', onUpdate: sync,
  onRefresh() {
    const offset = header.offsetHeight;
    starts = sections.map(section => section.getBoundingClientRect().top + window.scrollY - offset);
    starts[3] = Math.min(starts[3], ScrollTrigger.maxScroll(window));
    sync();
  },
});

const motion = gsap.matchMedia();
const track = document.querySelector<HTMLElement>('#projects')!;
const slides = Array.from(track.querySelectorAll<HTMLElement>('.project'));
const stops = track.querySelectorAll<HTMLAnchorElement>('.stops a');
const counter = track.querySelector('.rail b')!;
let reel: ScrollTrigger | undefined;

motion.add('(prefers-reduced-motion: no-preference) and (min-height: 541px)', () => {
  const exit = gsap.timeline({
    defaults: { ease: 'none', duration: 1, force3D: true },
    scrollTrigger: {
      trigger: '.hero-track', start: () => 'top ' + header.offsetHeight,
      end: 'bottom top', scrub: true,
    },
  });
  exit.to('.portrait', { scale: 1.2, xPercent: 3, yPercent: 2 }, 0)
    .to('.watermark', { yPercent: 32, scale: 0.88, opacity: 0 }, 0)
    .to('.hero-title', { yPercent: -28, opacity: 0 }, 0);

  const bridge = gsap.timeline({
    defaults: { ease: 'none' },
    scrollTrigger: { trigger: '#workbench', start: 'top bottom', end: 'bottom top', scrub: true,
      invalidateOnRefresh: true },
  });
  bridge.fromTo('.curtain', { yPercent: 84, autoAlpha: 1 },
    { yPercent: 0, duration: 0.78 }, 0)
    .to('.curtain', { yPercent: -84, duration: 1 }, 1)
    .from('#craft', { yPercent: 32, opacity: 0.1, duration: 0.64 }, 0.12)
    .from('.fields', { y: 32, opacity: 0, duration: 0.46 }, 0.34)
    .to('.fields li', {
      x: i => (i - 1) * innerWidth * 0.18, y: i => i === 1 ? -32 : 24,
      opacity: 0, duration: 0.55,
    }, 1.02)
    .to('#craft', { yPercent: -20, opacity: 0, duration: 0.48 }, 1.05);
});

// CSS owns the sticky viewport. ScrollTrigger drives only the layers inside it.
// Each scene occupies one unit, with the wipe centered on its boundary.
motion.add('(min-width: 769px) and (min-height: 541px) and (prefers-reduced-motion: no-preference)', () => {
  track.classList.add('is-pinned');
  let current = -1;
  function activate(progress: number) {
    const active = Math.min(slides.length - 1, Math.floor(progress * slides.length));
    if (current === active) return;
    current = active;
    counter.textContent = String(active + 1).padStart(2, '0');
    slides.forEach((slide, i) => {
      slide.inert = i !== active;
      if (i === active) stops[i].setAttribute('aria-current', 'step');
      else stops[i].removeAttribute('aria-current');
    });
    track.dispatchEvent(new Event('scenechange'));
  }
  const sequence = gsap.timeline({ defaults: { ease: 'none' } });
  sequence.to({}, { duration: slides.length }, 0);
  slides.forEach((slide, i) => {
    if (!i) return;
    const start = i - 0.3;
    const previous = slides[i - 1];
    const stage = slide.querySelector('.stage')!;
    sequence.to(previous.querySelector('.stage')!, {
      transformPerspective: 1100, scale: 0.92, rotationX: 2.5, autoAlpha: 0, duration: 0.6,
    }, start)
      .to(previous.querySelector('.project-copy')!, { y: -20, autoAlpha: 0, duration: 0.27 }, start)
      .fromTo(stage, { clipPath: 'inset(100% 0% 0% 0%)', scale: 1.04 },
        { clipPath: 'inset(0% 0% 0% 0%)', scale: 1, duration: 0.6 }, start)
      .from(stage.firstElementChild!, { yPercent: 8, duration: 0.6 }, start)
      .from(slide.querySelector('.project-copy')!, { y: 24, autoAlpha: 0, duration: 0.32 }, i - 0.02);
  });
  reel = ScrollTrigger.create({
    trigger: track, start: 'top top', end: 'bottom bottom', animation: sequence, scrub: true,
    onUpdate: self => activate(self.progress), onRefresh: self => activate(self.progress),
  });
  activate(reel.progress);
  return () => {
    track.classList.remove('is-pinned');
    slides.forEach(slide => slide.inert = false);
    reel = undefined;
  };
});

function go(target: HTMLElement, immediate = reduced.matches) {
  const scene = slides.indexOf(target);
  let top = window.scrollY + target.getBoundingClientRect().top - header.offsetHeight;
  if (target === sections[0]) top = 0;
  if (reel && (target === track || scene >= 0)) {
    top = reel.start + (scene < 0 ? 0 : (scene + 0.5) / slides.length * (reel.end - reel.start));
  }
  if (!immediate) prime();
  lenis.scrollTo(Math.max(0, Math.round(top)), {
    immediate, duration: 1.05, easing: t => 1 - (1 - t) ** 4, onComplete: sync,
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
