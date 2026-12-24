import Lenis from 'lenis';
import 'lenis/dist/lenis.css';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);
gsap.ticker.lagSmoothing(0);
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
export const lenis = new Lenis({ autoRaf: false, smoothWheel: !reduced.matches });
const menu = document.querySelector<HTMLDialogElement>('#drawer')!;
const locks = Array.from(document.querySelectorAll('dialog'));
lenis.on('scroll', () => {
  // stop/start emit synthetic scroll events while changing overflow. Don't read geometry then.
  if (!lenis.isStopped && !locks.some(d => d.open)) ScrollTrigger.update();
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
const sections = ['hero', 'workbench', 'projects', 'credentials', 'contact'].map(id => document.getElementById(id)!);
const nav = document.querySelectorAll<HTMLAnchorElement>('header a, .drawer-links a, .switcher a');
const cards = Array.from(sections[2].querySelectorAll<HTMLElement>('.project'));
let headerH = 73;
let trackTravel = 0;
let deckGeom: { top: number; height: number }[] = [];
let starts: number[] = [], current = '';
let spy: IntersectionObserver;
const track = document.querySelector<HTMLElement>('.camera-track')!;
let camera: ScrollTrigger | undefined;

function measureLayout() {
  headerH = header.offsetHeight;
  trackTravel = track.offsetHeight + headerH - innerHeight;
  deckGeom = cards.map(card => ({
    top: parseFloat(getComputedStyle(card).top) || 0,
    height: card.offsetHeight,
  }));
}
ScrollTrigger.addEventListener('refreshInit', measureLayout);
measureLayout();

const progress = (p: number, a: number, b: number) => Math.max(0, Math.min(1, (p - a) / (b - a)));
const smooth = (t: number) => t * t * (3 - 2 * t);
const motion = gsap.matchMedia();
motion.add('(min-width: 769px) and (min-height: 541px) and (prefers-reduced-motion: no-preference)', () => {
  track.classList.add('is-pinned');
  const find = (s: string) => track.querySelector<HTMLElement>(s)!;
  const hero = find('.hero-track'), portrait = find('.portrait'), title = find('.hero-title');
  const watermark = find('.watermark'), veil = find('.curtain'), bench = sections[1];
  const identity = find('.identity'), progression = find('.progression'), thesis = find('.thesis');
  const steps = track.querySelectorAll<HTMLElement>('.steps li');
  const [human, android] = track.querySelectorAll<HTMLImageElement>('.portrait-depth img');
  const reveal = find('.portrait-reveal');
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
      if (node === hero) node.style.opacity = show ? '1' : '0';
    }
  }

  function render(self: ScrollTrigger) {
    // Keep the original dive and both story beats at their authored scroll distances.
    const p = self.progress * 0.4;
    const dive = smooth(progress(p, 0, 0.21));
    const cover = smooth(progress(p, 0.115, 0.185));
    const heroHidden = cover >= 1;
    if (hero.inert !== heroHidden) hero.inert = heroHidden;
    const benchOpen = p > 0.17;
    visible(hero, !heroHidden);
    visible(bench, benchOpen);
    visible(veil, cover > 0 && p < 0.4);
    if (!heroHidden) {
      const mix = reveal.getAttribute('aria-pressed') === 'true' ? 1 : progress(p, 0.02, 0.14);
      human.style.opacity = p ? String(1 - mix) : '';
      android.style.opacity = p ? String(mix) : '';
      place(portrait, 1, -8 * dive, 1 + dive * 0.18, dive * 2);
      place(watermark, 1 - dive, 6 * dive, 1 - dive * 0.12, -20 * dive);
      place(title, 1 - smooth(progress(p, 0.02, 0.125)), -9 * dive, 1, -14 * dive);
    }
    if (cover > 0 && p < 0.4) {
      const enter = smooth(progress(p, 0.32, 0.4));
      place(veil, cover * (1 - enter), 8 * (1 - cover - enter));
    }
    const b1In = benchOpen ? smooth(progress(p, 0.175, 0.22)) : 0;
    const b1Out = benchOpen ? smooth(progress(p, 0.26, 0.3)) : 1;
    const showB1 = benchOpen && b1In > 0 && b1Out < 1;
    visible(identity, showB1);
    if (showB1) {
      place(identity, b1In * (1 - b1Out), 0, 0.96 + 0.04 * b1In + 0.03 * b1Out, 12 * (1 - b1In) - 12 * b1Out);
    }
    const showB2 = p > 0.28;
    visible(progression, showB2);
    if (showB2) {
      steps.forEach((step, i) => {
        const stepIn = smooth(progress(p, 0.282 + i * 0.014, 0.318 + i * 0.014));
        place(step, stepIn, 0, 0.97 + 0.03 * stepIn, 14 * (1 - stepIn));
      });
      const thesisIn = smooth(progress(p, 0.326, 0.366));
      place(thesis, thesisIn, 0, 0.97 + 0.03 * thesisIn, 12 * (1 - thesisIn));
    }
  }

  camera = ScrollTrigger.create({ start: 0, scrub: true, end: () => trackTravel,
    onUpdate: render, onRefresh: render });
  render(camera);
  return () => {
    camera = undefined;
    track.classList.remove('is-pinned');
    hero.inert = false;
    styled.forEach(el => el.removeAttribute('style'));
    human.style.opacity = android.style.opacity = '';
  };
});

function sync(y: number) {
  y += 10;
  const id = sections[starts.findLastIndex(top => y >= top)]?.id;
  if (!id || id === current) return;
  current = id;
  for (const link of nav) {
    if (link.hash === '#' + id) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  }
}

// Compact viewports keep normal-flow Story Bridge with subtle GPU-only scroll reveals.
motion.add('((max-width: 768px) or (max-height: 540px)) and (prefers-reduced-motion: no-preference)', () => {
  const bench = sections[1];
  const nodes = Array.from(bench.querySelectorAll<HTMLElement>('.identity, .steps li, .thesis'));
  const triggers = nodes.map((el, i) => gsap.fromTo(el,
    { opacity: 0.25, y: i === 0 ? 18 : 14 },
    { opacity: 1, y: 0, ease: 'power1.out', scrollTrigger: {
      trigger: el, start: 'top 92%', end: 'top 62%', scrub: true,
    } }));
  return () => {
    triggers.forEach(t => { t.scrollTrigger?.kill(); t.kill(); });
    nodes.forEach(el => el.removeAttribute('style'));
  };
});

// Only the surface recedes. Measure the next card's normal-flow marker on refreshInit
// so sticky positioning never feeds back into scroll progress or anchor jumps.
motion.add('(min-height: 501px) and (prefers-reduced-motion: no-preference)', () => {
  const cleanup = cards.slice(0, -1).map((card, i) => {
    const next = cards[i + 1];
    const paper = card.querySelector<HTMLElement>('.folio')!;
    const dim = paper.querySelector<HTMLElement>('.dim')!;
    let lastP = -1;
    ScrollTrigger.create({
      trigger: next.previousElementSibling!,
      start: () => 'top ' + ((deckGeom[i + 1]?.top ?? 0) + (deckGeom[i + 1]?.height ?? 0)),
      end: () => 'top ' + (deckGeom[i + 1]?.top ?? 0),
      scrub: true,
      onUpdate({ progress }) {
        if (Math.abs(progress - lastP) < 0.001 && progress !== 0 && progress !== 1) return;
        lastP = progress;
        // Keep covered controls out of the tab order until the card reappears.
        const covered = progress === 1;
        if (card.inert !== covered) card.inert = covered;
        paper.style.transform = progress === 0 ? '' : 'scale(' + (1 - 0.06 * progress).toFixed(4) + ')';
        dim.style.opacity = progress === 0 ? '' : (0.14 * progress).toFixed(4);
      },
    });
    return () => {
      card.inert = false;
      paper.style.removeProperty('transform');
      dim.style.removeProperty('opacity');
    };
  });
  return () => cleanup.forEach(reset => reset());
});

ScrollTrigger.create({
  start: 0, end: 'max',
  // The two overlapping camera beats share one viewport, unlike the normal-flow chapters.
  onUpdate({ progress, end }) {
    const y = progress * end;
    if (camera && y < starts[2]) sync(y);
  },
  onRefresh() {
    const offset = headerH;
    const scrollTop = window.scrollY;
    starts = sections.map(section => section.getBoundingClientRect().top + scrollTop - offset);
    if (camera) {
      starts[0] = 0;
      starts[1] = camera.end * (0.185 / 0.4);
    }
    starts[4] = Math.min(starts[4], ScrollTrigger.maxScroll(window));
    spy?.disconnect();
    spy = new IntersectionObserver(() => sync(scrollY), { rootMargin: '0px 0px ' + (offset + 10 - innerHeight) + 'px' });
    sections.forEach(section => spy.observe(section));
    sync(scrollY);
  },
});

function go(target: HTMLElement, immediate = reduced.matches) {
  // Primary anchors were measured together on refresh, before the drawer changed overflow.
  let top = starts[sections.indexOf(target)] ?? (window.scrollY + target.getBoundingClientRect().top - headerH);
  if (target === sections[0]) top = 0;
  if (camera && target === sections[1]) top = camera.end * (0.24 / 0.4);
  if (target.matches('.landing')) {
    const idx = Math.max(0, Number(target.style.getPropertyValue('--level')) || 0);
    top -= (deckGeom[idx]?.top ?? 0) - headerH;
  }
  if (!immediate) prime();
  lenis.scrollTo(Math.max(0, Math.round(top)), {
    immediate, duration: 1.05, easing: t => 1 - (1 - t) ** 4,
  });
  if (!immediate) wake();
}

menu.addEventListener('lock', () => menu.open ? lenis.start() : lenis.stop());

let openCase: ReturnType<typeof import('./caseSheet').mountSheet> | undefined;
document.addEventListener('click', async event => {
  if (event.defaultPrevented || event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  const link = event.target instanceof Element && event.target.closest<HTMLAnchorElement>('a[href]');
  if (!link) return;
  if (link.closest('.project') && !link.target && link.origin === location.origin && link.pathname.startsWith('/work/')) {
    event.preventDefault();
    try {
      const { mountSheet } = await import('./caseSheet');
      openCase ??= mountSheet(lenis, () => go(sections[4]));
      openCase(link);
    } catch {
      location.assign(link.href);
    }
    return;
  }
  if (!link.matches('[href^="#"]')) return;
  const target = document.getElementById(link.hash.slice(1));
  if (!target) return;
  event.preventDefault();
  if (location.hash !== link.hash) history.pushState(null, '', link.hash);
  if (target.id === 'main') target.focus({ preventScroll: true });
  if (menu.contains(link)) requestAnimationFrame(() => requestAnimationFrame(() => go(target)));
  else go(target);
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
