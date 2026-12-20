import Lenis from 'lenis';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { chapters, type ProjectIndex } from '../data/projects';
import { activeChapter, activeProject, mode } from '../stores/appStore';
import { scrollState } from '../stores/scrollState';

gsap.registerPlugin(ScrollTrigger);
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const lenis = new Lenis({ autoRaf: false, smoothWheel: !reduced.matches });
lenis.on('scroll', ScrollTrigger.update);
gsap.ticker.lagSmoothing(0);
gsap.ticker.add(t => lenis.raf(t * 1000));

const toggle = document.querySelector<HTMLButtonElement>('[data-toggle]')!;
toggle.onclick = () => mode.set(mode.get() === 'studio' ? 'blueprint' : 'studio');
mode.subscribe(value => {
  document.documentElement.dataset.mode = value;
  try { localStorage.setItem('mode', value); } catch { /* Storage may be disabled. */ }
  toggle.setAttribute('aria-pressed', String(value === 'blueprint'));
  document.querySelectorAll<HTMLElement>('[data-mode-option]').forEach(button => {
    button.setAttribute('aria-pressed', String(button.dataset.modeOption === value));
  });
});
activeChapter.subscribe(index => {
  document.querySelectorAll('nav a').forEach(link => {
    if (link.getAttribute('href') === '#' + chapters[index]) link.setAttribute('aria-current','location');
    else link.removeAttribute('aria-current');
  });
});

const bench = document.getElementById('workbench')!;
const projects = document.getElementById('projects')!;
const contact = document.getElementById('contact')!;
const pin = document.querySelector<HTMLElement>('.story-pin')!;
const unit = gsap.utils.clamp(0, 1);
let benchStart = 0, projectStart = 0, travel = 1, contactStart = 0;
function sync() {
  const y = Math.round(window.scrollY);
  const benchT = unit((y - benchStart) / (projectStart - benchStart));
  const projectT = unit((y - projectStart) / travel);
  scrollState.workbenchProgress = benchT;
  scrollState.projectsProgress = projectT;
  const chapter = y >= contactStart ? 3 : y >= projectStart ? 2 : y >= benchStart ? 1 : 0;
  scrollState.activeChapterProgress = [
    unit(y / benchStart), benchT, projectT,
    unit((y - contactStart) / Math.max(1, lenis.limit - contactStart)),
  ][chapter];
  const project = Math.round(projectT * 2) as ProjectIndex;
  if (chapter !== activeChapter.get()) activeChapter.set(chapter);
  if (project !== activeProject.get()) activeProject.set(project);
}
function measure() {
  const top = (el: HTMLElement) => Math.round(el.getBoundingClientRect().top + window.scrollY);
  benchStart = top(bench);
  projectStart = top(projects);
  travel = Math.max(1, projects.offsetHeight - pin.offsetHeight);
  contactStart = Math.min(lenis.limit, top(contact) - innerHeight * .35);
  sync();
}
ScrollTrigger.create({ start: 0, end: 'max', onRefresh: measure, onUpdate: sync });
measure();
reduced.addEventListener('change', () => {
  const chapter = activeChapter.get();
  const progress = scrollState.activeChapterProgress;
  lenis.options.smoothWheel = !reduced.matches;
  lenis.resize();
  ScrollTrigger.refresh();
  if (chapter === 1) go(benchStart + progress * (projectStart - benchStart));
  if (chapter === 2) go(projectStart + progress * travel);
  if (chapter === 3) go(lenis.limit);
});

function go(y: number) {
  lenis.scrollTo(y, { immediate: reduced.matches, duration: 1.05, onComplete: sync });
}
document.addEventListener('click', event => {
  if (event.defaultPrevented || event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  const link = event.target instanceof Element && event.target.closest<HTMLAnchorElement>('a[href^="#"]');
  if (!link) return;
  const target = document.getElementById(link.hash.slice(1));
  if (!target) return;
  event.preventDefault();
  if (location.hash !== link.hash) history.pushState(null, '', link.hash);
  go(link.hash === '#hero' ? 0 : window.scrollY + target.getBoundingClientRect().top);
});
window.addEventListener('focus-project', event => {
  const index = (event as CustomEvent<ProjectIndex>).detail;
  if (location.hash !== '#projects') history.pushState(null, '', '#projects');
  go(projectStart + travel * index / 2);
});
if (location.hash === '#hero') go(0);
