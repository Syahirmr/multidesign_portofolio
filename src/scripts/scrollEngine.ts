import Lenis from 'lenis';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { chapters, projects } from '../data/projects';
import { activeChapter, activeProject } from '../stores/appStore';
import { scrollState } from '../stores/scrollState';

gsap.registerPlugin(ScrollTrigger);
gsap.ticker.lagSmoothing(0);
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const lenis = new Lenis({ autoRaf: false, smoothWheel: !reduced.matches });
lenis.on('scroll', ScrollTrigger.update);
gsap.ticker.add(time => lenis.raf(time * 1000));

const hero = document.querySelector<HTMLElement>('.hero-track')!;
const workbench = document.getElementById('workbench')!;
const gallery = document.getElementById('projects')!;
const contact = document.getElementById('contact')!;
const stops = projects.map(project => document.getElementById(project.id)!);
const clamp = gsap.utils.clamp(0, 1);
let benchTop = 0;
let galleryTop = 0;
let contactTop = 0;
let startPositions: number[] = [];
let pinHeight = 0;

function sync() {
  const y = Math.round(window.scrollY);
  const heroProgress = clamp(y / Math.max(1, benchTop - pinHeight));
  hero.style.setProperty('--push', String(heroProgress));
  const benchProgress = clamp((y - benchTop) / Math.max(1, galleryTop - benchTop));
  scrollState.workbenchProgress = benchProgress;
  let index = 0;
  while (index + 1 < startPositions.length && y >= startPositions[index + 1]) index++;
  const next = startPositions[index + 1];
  const progress = next === undefined ? 0 : clamp((y - startPositions[index]) / (next - startPositions[index]));
  scrollState.galleryPosition = index + gsap.parseEase('power2.inOut')(clamp((progress - .49) / .51));
  scrollState.exitProgress = clamp((y - contactTop + pinHeight) / Math.max(1, pinHeight));
  const chapter = y >= Math.min(contactTop, lenis.limit) ? 3 : y >= galleryTop ? 2 : y >= benchTop ? 1 : 0;
  if (chapter !== activeChapter.get()) activeChapter.set(chapter);
  const project = Math.min(projects.length - 1, Math.round(scrollState.galleryPosition));
  if (project !== activeProject.get()) activeProject.set(project);
}

function measure() {
  const top = (element: HTMLElement) => Math.round(window.scrollY + element.getBoundingClientRect().top);
  benchTop = top(workbench);
  galleryTop = top(gallery);
  contactTop = top(contact);
  pinHeight = document.querySelector('.story-pin')!.getBoundingClientRect().height;
  startPositions = stops.map(top);
  sync();
}

activeChapter.subscribe(index => {
  document.querySelectorAll('.site-header nav a').forEach(link => {
    if (link.getAttribute('href') === '#' + chapters[index]) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  });
});

ScrollTrigger.create({ start: 0, end: 'max', onRefresh: measure, onUpdate: sync });
measure();
reduced.addEventListener('change', () => {
  lenis.options.smoothWheel = !reduced.matches;
  lenis.resize();
  ScrollTrigger.refresh();
});

function go(target: HTMLElement) {
  const isChapter = target.id === 'hero' || target === workbench || target === gallery || target === contact;
  const y = target.id === 'hero' ? 0 : window.scrollY + target.getBoundingClientRect().top + (isChapter ? 0 : 1);
  lenis.scrollTo(Math.round(y), { immediate: reduced.matches, duration: 1.13, onComplete: sync });
}

document.addEventListener('click', event => {
  if (event.defaultPrevented || event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  const link = event.target instanceof Element && event.target.closest<HTMLAnchorElement>('a[href^="#"]');
  if (!link) return;
  const target = document.getElementById(link.hash.slice(1));
  if (!target) return;
  event.preventDefault();
  if (location.hash !== link.hash) history.pushState(null, '', link.hash);
  go(target);
});

window.addEventListener('focus-project', event => {
  const index = (event as CustomEvent<number>).detail;
  const target = stops[index];
  if (!target) return;
  if (location.hash !== '#' + target.id) history.pushState(null, '', '#' + target.id);
  go(target);
});

const initial = document.getElementById(location.hash.slice(1));
if (initial && (initial.id === 'hero' || stops.includes(initial))) {
  lenis.scrollTo(initial.id === 'hero' ? 0 : window.scrollY + initial.getBoundingClientRect().top + 1, { immediate: true });
}
