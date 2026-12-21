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
motion.add('(prefers-reduced-motion: no-preference) and (min-height: 541px)', () => {
  const track = document.querySelector<HTMLElement>('.hero-track')!;
  const exit = gsap.timeline({
    defaults: { ease: 'none', duration: 1, force3D: true },
    scrollTrigger: {
      trigger: track, start: () => 'top ' + header.offsetHeight, scrub: true,
      end: 'bottom top',
    },
  });
  exit.to('.portrait', { scale: 1.22, xPercent: 3, yPercent: 2 }, 0)
    .to('.watermark', { yPercent: 32, scale: 0.88, opacity: 0 }, 0)
    .to('.hero-title', { yPercent: -28, opacity: 0.15 }, 0);
});

motion.add('(prefers-reduced-motion: no-preference)', () => {
  for (const row of document.querySelectorAll('.discipline, .project')) {
    const project = row.classList.contains('project');
    const content = project ? row.querySelector('.stage')! : row.firstElementChild!;
    gsap.from(content, {
      y: 24, scale: project ? 0.97 : 1, opacity: 0.2, ease: 'none',
      scrollTrigger: {
        trigger: row, start: 'clamp(top 97%)', end: 'clamp(top 60%)', scrub: true,
      },
    });
  }
});

function go(target: HTMLElement, immediate = reduced.matches) {
  const top = target === sections[0] ? 0 : window.scrollY + target.getBoundingClientRect().top - header.offsetHeight;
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
  if (event.target instanceof HTMLDetailsElement) {
    lenis.resize();
    ScrollTrigger.refresh();
  }
}, true);

const initial = document.getElementById(location.hash.slice(1));
if (initial) go(initial, true);
