import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);
const root = document.querySelector<HTMLElement>('#credentials')!;
const lens = root.querySelector<HTMLElement>('.lens')!;
const cards = Array.from(root.querySelectorAll<HTMLButtonElement>('.cert'));
const filters = root.querySelectorAll<HTMLButtonElement>('.filters button');
const flights = cards.map(card => card.firstElementChild as HTMLElement);
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const phone = matchMedia('(max-width: 768px)');
const mouse = matchMedia('(hover: hover) and (pointer: fine)');
let shown = cards, chosen = 0, revision = 0;
let active: HTMLElement | undefined;
let pitch = 0, yaw = 0, targetX = 0, targetY = 0;
let moving = false;

function stop() {
  if (moving) gsap.ticker.remove(tilt);
  moving = false;
}
function lower() {
  stop();
  active?.classList.remove('raised');
  active = undefined;
  pitch = yaw = 0;
}
function tilt(_: number, ms: number) {
  const k = 1 - Math.exp(-22 * Math.min(0.05, ms / 1000));
  pitch += (targetX - pitch) * k;
  yaw += (targetY - yaw) * k;
  active?.style.setProperty('--pitch', pitch + 'deg');
  active?.style.setProperty('--yaw', yaw + 'deg');
  if (Math.max(Math.abs(targetX - pitch), Math.abs(targetY - yaw)) < 0.02) stop();
}
function raise(card: HTMLElement) {
  if (card === active || reduced.matches || phone.matches) return;
  lower();
  active = card;
  card.classList.add('raised');
}
cards.forEach((card, i) => {
  card.addEventListener('pointermove', e => {
    if (e.pointerType === 'touch' || !mouse.matches || phone.matches || reduced.matches) return;
    const box = card.getBoundingClientRect();
    targetX = (0.5 - (e.clientY - box.top) / box.height) * 12;
    targetY = ((e.clientX - box.left) / box.width - 0.5) * 14;
    raise(card);
    chosen = i;
    if (!moving) { moving = true; gsap.ticker.add(tilt); }
  });
  card.addEventListener('focus', () => { chosen = i; if (card.matches(':focus-visible')) raise(card); });
  for (const event of ['pointerleave','pointercancel','blur']) {
    card.addEventListener(event, () => { if (active === card) lower(); });
  }
  card.addEventListener('click', () => inspect(i));
});
window.addEventListener('blur', lower);
document.addEventListener('visibilitychange', lower);
new IntersectionObserver(entries => { if (!entries[0].isIntersecting) lower(); }).observe(root);

// Each slot is flat for Flip. Its children own the entrance and the physical paper pose.
const fan = [[50,24,0],[29,31,8],[71,31,-9],[10,40,-8],[90,40,7],[25,76,5],[75,76,-6],[50,73,-4]];
const order = [0,5,1,6,2,7,3,4];
type Frame = { bounds: DOMRect };
type Positions = { getElementState(el: Element): Frame };
const deck = root.querySelector<HTMLElement>('.fan')!;
function arrange(first?: Positions) {
  const box = first?.getElementState(deck).bounds;
  lower();
  const count = shown.length;
  const rows = Math.ceil(count / 2);
  const slots = count === 8 ? order.map(i => cards[i]) : shown;
  cards.forEach(card => {
    const i = slots.indexOf(card);
    card.inert = i < 0;
    card.setAttribute('aria-hidden', String(i < 0));
    if (i < 0) return;
    let [x,y,r] = fan[i];
    if (count === 5) [x,y] = [x, y + 15];
    if (count < 3) [x,y,r] = count === 1 ? [50,50,-3] : [37 + 26*i,50,i ? 6 : -6];
    if (phone.matches) {
      x = count % 2 && i === count - 1 ? 50 : i % 2 ? 74 : 26;
      y = 50 + (Math.floor(i / 2) - (rows - 1) / 2) * 24;
      r = i % 2 ? 4 : -4;
    }
    // Invert the pre-measured Flip state against the new slot without a second layout pass.
    const rect = first?.getElementState(card).bounds;
    card.getAnimations().forEach(animation => animation.cancel());
    const height = phone.matches ? (y - 50) * 1.22 + 'vw' : (y - 50) + 'cqh';
    const pose = 'translate3d(' + (x - 50) + 'cqw,' + height + ',0)';
    card.style.transform = pose;
    if (rect && box) {
      const dx = rect.x + rect.width / 2 - box.x - box.width * x / 100;
      const dy = rect.y + box.width * (phone.matches ? 0.165 : 0.074) - box.y - box.height * y / 100;
      card.animate([{ transform: 'translate3d(' + dx + 'px,' + dy + 'px,0) ' + pose }, { transform: pose }],
        { duration: 480, easing: 'cubic-bezier(.2,.8,.25,1)' });
    }
    card.style.setProperty('--inset-x', (x < 15 ? 14 : x > 85 ? -14 : 0) + '%');
    card.style.setProperty('--inset-y', (y < 35 ? 13 : y > 65 ? -12 : 0) + '%');
    card.style.zIndex = String(10 - i);
    card.style.setProperty('--rz', r + 'deg');
    card.style.setProperty('--ry', (50 - x) * 0.16 + 'deg');
    card.style.setProperty('--z', (phone.matches ? 0 : i === 0 ? 125 : 12 - 10*i) + 'px');
  });
  chosen = cards.indexOf(slots[0]);
}
arrange();
deck.classList.add('ready');
phone.addEventListener('change', () => arrange());
// Load and register Flip once, near this stage. Keep its registration probes off the interaction path.
let flipReady: Promise<typeof import('gsap/Flip').Flip> | undefined;
function loadFlip() {
  return flipReady ??= import('gsap/Flip').then(({ Flip }) => {
    gsap.registerPlugin(Flip);
    return Flip;
  });
}
const nearby = new IntersectionObserver(entries => {
  if (entries[0].isIntersecting && !reduced.matches) {
    nearby.disconnect();
    void loadFlip();
  }
}, { rootMargin: '350px' });
nearby.observe(root);
filters.forEach(button => button.addEventListener('click', async () => {
  const request = ++revision;
  const subset = cards.filter(card => button === filters[0] || card.dataset.category === button.textContent);
  const apply = (first?: Positions) => {
    shown = subset;
    filters.forEach(item => item.setAttribute('aria-pressed', String(item === button)));
    arrange(first);
  };
  if (reduced.matches) return apply();
  const Flip = await loadFlip();
  if (revision !== request) return;
  apply(Flip.getState([deck, ...cards], { simple: true }) as unknown as Positions);
}));

gsap.matchMedia().add('(prefers-reduced-motion: no-preference)', () => {
  const timeline = gsap.timeline({ scrollTrigger: {
    trigger: root, start: 'top bottom', end: 'bottom top', scrub: true,
  } });
  timeline.fromTo(lens, { opacity: 0.96, rotateX: 0, yPercent: 0, transformPerspective: 1400 },
    { opacity: 0, rotateX: -80, yPercent: -70, duration: 0.38, ease: 'power1.out' }, 0);
  flights.forEach((el,i) => {
    const side = i % 2 ? 1 : -1;
    timeline.fromTo(el, { xPercent: side * (i % 3 ? 80 : -130), yPercent: 95, z: -510, rotateZ: side*23, opacity: 0 },
      { xPercent: 0, yPercent: 0, z: 0, rotateZ: 0, opacity: 1, duration: 0.34, ease: 'power2.out' }, 0.045 + i*0.009)
      .to(el, { xPercent: side*80, yPercent: -70, z: -560, rotateZ: -side*17, opacity: 0,
        duration: 0.34, ease: 'power1.inOut' }, 0.61 + i*0.006);
  });
  return lower;
});

const vault = document.querySelector<HTMLDialogElement>('#vault')!;
const pad = vault.querySelector<HTMLElement>('.zoom-pad')!;
const image = pad.querySelector('img')!;
const controls = vault.querySelectorAll<HTMLButtonElement>('.inspect-bar button');
let zoom = 1, x = 0, y = 0, width = 0, height = 0;
new ResizeObserver(([entry]) => {
  width = entry.contentRect.width;
  height = entry.contentRect.height;
}).observe(pad);
function pan(scale: number, dx = 0, dy = 0) {
  zoom = Math.min(4, Math.max(1, scale));
  const bound = (amount: number, size: number) => Math.max(-size*(zoom-1)/2, Math.min(size*(zoom-1)/2, amount));
  x = bound(x + dx, width);
  y = bound(y + dy, height);
  image.style.transform = 'translate3d(' + x + 'px,' + y + 'px,0) scale(' + zoom + ')';
  controls[2].textContent = Math.round(zoom * 100) + '%';
}
const background = document.querySelectorAll<HTMLElement>(
  'body > :is(header,footer,.skip-link), main > :not(#vault)'
);
let origin: HTMLElement | null;
function setVault(show: boolean) {
  if (show) origin = document.activeElement as HTMLElement;
  vault.open = show;
  background.forEach(el => el.inert = show);
  requestAnimationFrame(() => requestAnimationFrame(() => {
    if (show === vault.open) (show ? vault.querySelector<HTMLElement>('.dismiss') : origin)?.focus({ preventScroll: true });
  }));
}
function open(inspecting: boolean) {
  lower();
  vault.classList.toggle('inspect', inspecting);
  if (!vault.open) setVault(true);
}
function inspect(i: number) {
  chosen = (i + cards.length) % cards.length;
  const card = cards[chosen];
  image.src = card.querySelector('img')!.src;
  image.alt = card.querySelector('img')!.alt;
  vault.querySelector('p')!.textContent = [image.alt,card.dataset.issuer,card.dataset.year].join(' · ');
  open(true);
  pan(1);
  if (!reduced.matches) pad.animate([{ transform:'perspective(1400px) translateZ(-280px) rotateX(9deg)',opacity:0.2 },
    { transform:'none',opacity:1 }], { duration:360, easing:'cubic-bezier(.18,.7,.22,1)' });
}
root.querySelector('.vault-launch')!.addEventListener('click', () => open(false));
root.querySelector('.view-cert')!.addEventListener('click', () => inspect(chosen));
vault.querySelector('.all-certs')!.addEventListener('click', () => open(false));
vault.querySelector('.dismiss')!.addEventListener('click', () => setVault(false));
vault.querySelectorAll('.vault-grid button').forEach((button,i) => button.addEventListener('click', () => inspect(i)));
controls.forEach((button,i) => button.addEventListener('click', () => {
  if (i === 0 || i === 4) inspect(chosen + (i === 0 ? -1 : 1));
  else pan(i === 2 ? 1 : zoom + (i - 2) * 0.5);
}));
document.addEventListener('keydown', e => {
  if (!vault.open) return;
  if (e.key === 'Escape') return setVault(false);
  const inspecting = vault.classList.contains('inspect');
  if (e.key === 'Tab') {
    const first = vault.querySelector<HTMLButtonElement>('.all-certs')!;
    const last = inspecting ? controls[4] : vault.querySelector<HTMLButtonElement>('.vault-grid button:last-child')!;
    if (!vault.contains(document.activeElement) || document.activeElement === (e.shiftKey ? first : last)) {
      e.preventDefault();
      (e.shiftKey ? last : first).focus();
    }
  }
  if (!inspecting) return;
  if (e.key === 'ArrowLeft') inspect(chosen - 1);
  if (e.key === 'ArrowRight') inspect(chosen + 1);
});
pad.addEventListener('wheel', e => {
  e.preventDefault();
  pan(zoom - e.deltaY * 0.003);
}, { passive: false });
pad.addEventListener('pointerdown', e => pad.setPointerCapture(e.pointerId));
pad.addEventListener('pointermove', e => { if (pad.hasPointerCapture(e.pointerId)) pan(zoom, e.movementX, e.movementY); });
pad.addEventListener('dblclick', () => pan(zoom > 1 ? 1 : 2));
