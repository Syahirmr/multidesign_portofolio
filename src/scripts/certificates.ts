import { makeCamera } from './certificateCamera';
import { lenis } from './scrollEngine';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);
const root = document.querySelector<HTMLElement>('#credentials')!;
const lens = root.querySelector<HTMLElement>('.lens')!;
const cards = Array.from(root.querySelectorAll<HTMLButtonElement>('.cert'));
const filters = root.querySelectorAll<HTMLButtonElement>('.filters button');
const flights = cards.map(card => card.firstElementChild as HTMLElement);
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const phone = matchMedia('(width < 900px)');
const mouse = matchMedia('(hover: hover) and (pointer: fine)');
let shown = cards, chosen = 0;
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
    card.addEventListener(event, () => { if (!vault.open && active === card) lower(); });
  }
  card.addEventListener('click', () => inspect(i));
});
window.addEventListener('blur', lower);
document.addEventListener('visibilitychange', lower);
new IntersectionObserver(entries => { if (!entries[0].isIntersecting) lower(); }).observe(root);

// Each slot is flat for Flip. Its children own the entrance and the physical paper pose.
const fan = [[50,24,0],[29,31,8],[71,31,-9],[10,40,-8],[90,40,7],[25,76,5],[75,76,-6],[50,73,-4]];
const order = [0,5,1,6,2,7,3,4];
type Positions = Map<HTMLElement, DOMRect>;
const deck = root.querySelector<HTMLElement>('.fan')!;
function arrange(first?: Positions) {
  const box = first?.get(deck);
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
    const rect = first?.get(card);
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
phone.addEventListener('change', () => {
  const selected = chosen;
  arrange();
  if (vault.open) chosen = selected;
});
// Read all slot bounds together. FLIP needs no plugin registration or second layout pass.
function filterCards(button: HTMLButtonElement) {
  const first = reduced.matches || phone.matches || vault.open ? undefined :
    new Map([deck, ...cards].map(el => [el, el.getBoundingClientRect()] as const));
  shown = cards.filter(card => button === filters[0] || card.dataset.category === button.textContent);
  filters.forEach(item => item.setAttribute('aria-pressed', String(item === button)));
  arrange(first);
}
filters.forEach(button => button.addEventListener('click', () => filterCards(button)));

gsap.matchMedia().add('(min-width: 900px) and (prefers-reduced-motion: no-preference)', () => {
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
const camera = makeCamera(pad, reduced);
const caption = vault.querySelector<HTMLElement>('.cert-caption')!;
const controls = vault.querySelectorAll<HTMLButtonElement>('.inspect-bar button');
let zoom = 1, entry = 0;
let sequence: number[] = [];
function pan(scale: number, dx = 0, dy = 0) {
  if (closing) return;
  zoom = Math.min(4, Math.max(1, scale));
  camera.pan(zoom, dx, dy);
  controls[2].textContent = Math.round(zoom * 100) + '%';
}
const background = document.querySelectorAll<HTMLElement>(
  'body > :is(header,footer,.skip-link), main > :not(#vault)'
);
const print = vault.querySelector<HTMLElement>('.print')!;
const grid = Array.from(vault.querySelectorAll<HTMLImageElement>('.vault-grid img'));
const shade = vault.querySelector<HTMLElement>('.vault-shade')!;
const dismiss = vault.querySelector<HTMLButtonElement>('.dismiss')!;
const papers = cards.map(el => el.querySelector<HTMLElement>('.paper')!);
let origin: HTMLElement | null;
let motion: Animation[] = [];
let pending = 0, closing = false;
const ease = 'cubic-bezier(.2,.74,.2,1)';

function clearMotion() {
  camera.cancel();
  cancelAnimationFrame(pending);
  for (const a of motion) {
    a.onfinish = null;
    a.cancel();
  }
  motion = [];
  vault.classList.remove('preparing','travel');
  deck.style.opacity = '';
}

function release() {
  // Lenis reads scrollY and emits a scroll on start. Keep the page locked until it has reset.
  lenis.start();
  clearMotion();
  closing = vault.open = false;
  background.forEach(el => el.inert = false);
  requestAnimationFrame(() => requestAnimationFrame(() => {
    if (!vault.open) {
      lower();
      origin?.focus({ preventScroll: true });
    }
  }));
}

function close() {
  if (closing) return;
  if (!motion.length) return release();
  closing = true;
  if (!vault.classList.contains('inspect')) return reverse();
  camera.settle(() => {
    if (chosen === entry) return reverse();
    // Discard the entrance poses behind the opaque table, then take a fresh
    // snapshot of the fan for the *current* print (including any resized slots).
    clearMotion();
    pending = requestAnimationFrame(() => {
      pending = requestAnimationFrame(() => {
        travel(true, true);
      });
    });
  });
}

function reverse() {
  vault.classList.add('travel');
  // All tracks have the same clock, including the pause and the stagger.
  motion[0].onfinish = release;
  for (const a of motion) a.playbackRate = -1.22;
  for (const a of motion) a.play();
}

function travel(inspecting: boolean, returning = false) {
  // Only read once the dialog has a layout. Animate its actual prints, never a bitmap clone.
  const sources = papers.map(el => el.getBoundingClientRect());
  const targets = (inspecting ? [print] : grid).map(el => el.getBoundingClientRect());
  const cx = document.documentElement.clientWidth / 2, cy = innerHeight / 2;
  const angle = cards.map(card => card === active ? 0 : parseFloat(card.style.getPropertyValue('--rz')));
  const duration = inspecting ? (phone.matches ? 340 : 560) : 1000;
  function animate(el: Element, frames: Keyframe[], composite: CompositeOperation = 'replace') {
    // A newly targeted exit starts in reverse. Calling finish() first would queue
    // an entrance finish event and close the dialog before the return flight.
    motion.push(el.animate(frames, {
      duration: returning ? duration / 1.22 : duration,
      direction: returning ? 'reverse' : 'normal', fill: 'both', composite
    }));
  }
  const fade = (el: Element, start: number, end: number) =>
    animate(el, [{ opacity: 0 }, { opacity: 0, offset: start }, { opacity: 1, offset: end }, { opacity: 1 }]);
  function from(i: number, target: DOMRect) {
    const s = sources[i];
    const x = s.x + (s.width - target.width)/2 - target.x;
    const y = s.y + (s.height - target.height)/2 - target.y;
    const scale = s.width / target.width / (1 + Math.abs(angle[i]) * .011);
    // Match the measured footprint at depth, then drive the print straight toward the lens.
    const depth = inspecting ? 560 : 0;
    return 'translate3d(' + x + 'px,' + y + 'px,0) perspective(1400px) translateZ(-' + depth + 'px) rotateZ(' +
      angle[i] + 'deg) rotateX(' + (cards[i] === active ? 0 : 7) + 'deg) scale(' + scale * (1 + depth/1400) + ')';
  }
  deck.style.opacity = '';
  vault.classList.remove('preparing');
  vault.classList.add('travel');
  fade(shade, inspecting ? 0 : .32, inspecting ? .8 : .85);
  fade(vault.querySelector('.vault-bar')!, .52, .92);
  if (inspecting) {
    const index = chosen;
    animate(print, [
      { transform: from(index,targets[0]), easing: 'cubic-bezier(.36,.1,.15,1)' },
      { transform: 'translate3d(0,0,0) perspective(1400px) translateZ(0) rotateZ(0deg) rotateX(0deg) scale(1)' }
    ]);
    fade(vault.querySelector('.inspect-bar')!, .48, .94);
    fade(caption, .56, 1);
    for (const card of shown) {
      const i = cards.indexOf(card);
      if (i === index) {
        animate(card, [{ opacity: 0 }, { opacity: 0 }]);
        continue;
      }
      if (phone.matches) continue;
      const dx = sources[i].x - sources[index].x;
      const dy = sources[i].y - sources[index].y;
      const push = Math.min(1.8, cx * .68 / Math.max(1,Math.hypot(dx,dy)));
      animate(card, [
        { transform: 'translate3d(0,0,0)', easing: ease },
        { transform: 'translate3d(' + dx*push + 'px,' + dy*push + 'px,165px)' }
      ], 'add');
      animate(card, [{ opacity: 1 }, { opacity: .28 }]);
    }
  } else {
    animate(deck, [{ opacity: 0 }, { opacity: 0 }]);
    grid.forEach((el,i) => {
      const rect = targets[i];
      const x = cx - rect.x - rect.width/2, y = cy - rect.y - rect.height/2;
      const stack = 'translate3d(' + (x+i*1.4) + 'px,' + (y-i*4+12) +
        'px,0) perspective(1400px) rotateX(36deg) rotateZ(' + (i*.8-9) + 'deg) scale(' + cx*.42/rect.width + ')';
      const start = .43 + i*.032;
      const visible = shown.includes(cards[i]);
      animate(el, [
        { transform: visible ? from(i,rect) : stack, opacity: visible ? 1 : 0, easing: 'cubic-bezier(.35,.05,.18,1)' },
        { transform: stack, opacity: visible ? 1 : 0, offset: .33 },
        { transform: stack, opacity: 1, offset: start, easing: 'cubic-bezier(.36,0,.65,1)' },
        { transform: 'translate3d(' + x*.48 + 'px,' + (y*.48-48) + 'px,0) perspective(1400px) translateZ(125px) rotateY(' + Math.sign(x)*19 + 'deg) rotateX(13deg)', offset: start+.16, easing: ease },
        { transform: 'none', offset: start+.34 }
      ]);
      fade(el.nextElementSibling!, start+.2, start+.34);
    });
  }
  motion[0].onfinish = returning ? release : () => vault.classList.remove('travel');
}

function open(inspecting: boolean) {
  if (closing) return;
  const entering = !vault.open;
  const cinematic = !reduced.matches && (inspecting || !phone.matches);
  clearMotion();
  closing = false;
  vault.classList.toggle('inspect', inspecting);
  if (entering) {
    origin = document.activeElement as HTMLElement;
    stop();
    lenis.stop();
    vault.open = true;
    background.forEach(el => el.inert = true);
  }
  if (entering && cinematic) vault.classList.add('preparing');
  if (!entering && cinematic) deck.style.opacity = '0';
  pending = requestAnimationFrame(() => {
    pending = requestAnimationFrame(() => {
      if (!vault.contains(document.activeElement) || entering) dismiss.focus({ preventScroll: true });
      if (cinematic) {
        travel(inspecting);
        if (!entering) motion.forEach(a => a.finish());
      }
    });
  });
}
for (const query of [phone, reduced]) query.addEventListener('change', () => {
  if (closing) release();
  else clearMotion();
});
function focusPrint(i: number, glide: boolean) {
  chosen = i;
  if (zoom !== 1) controls[2].textContent = '100%';
  zoom = 1;
  camera.focus(i,glide);
  Array.from(caption.children).forEach((el,j) => el.setAttribute('aria-hidden', String(j !== i)));
}

function inspect(i: number) {
  if (closing) return;
  // The full vault may open a print outside the filter. Reveal its matching fan slot too.
  if (!shown.includes(cards[i])) filterCards(filters[0]);
  sequence = shown.map(card => cards.indexOf(card));
  controls[0].disabled = controls[4].disabled = sequence.length < 2;
  camera.layout(sequence);
  entry = i;
  focusPrint(i,false);
  open(true);
}
function step(direction: number) {
  if (closing || sequence.length < 2) return;
  const next = (sequence.indexOf(chosen) + direction + sequence.length) % sequence.length;
  focusPrint(sequence[next],true);
  origin = cards[chosen];
}
root.querySelector('.vault-launch')!.addEventListener('click', () => open(false));
root.querySelector('.view-cert')!.addEventListener('click', () => inspect(chosen));
vault.querySelector('.all-certs')!.addEventListener('click', () => open(false));
vault.querySelector('.dismiss')!.addEventListener('click', close);
vault.querySelectorAll('.vault-grid button').forEach((button,i) => button.addEventListener('click', () => inspect(i)));
controls.forEach((button,i) => button.addEventListener('click', () => {
  if (i === 0 || i === 4) step(i === 0 ? -1 : 1);
  else pan(i === 2 ? 1 : zoom + (i - 2) * 0.5);
}));
document.addEventListener('keydown', e => {
  if (!vault.open) return;
  if (e.key === 'Escape') return close();
  const inspecting = vault.classList.contains('inspect');
  if (e.key === 'Tab') {
    const first = vault.querySelector<HTMLButtonElement>('.all-certs')!;
    const last = inspecting ? controls[controls[4].disabled ? 3 : 4] : vault.querySelector<HTMLButtonElement>('.vault-grid button:last-child')!;
    if (!vault.contains(document.activeElement) || document.activeElement === (e.shiftKey ? first : last)) {
      e.preventDefault();
      (e.shiftKey ? last : first).focus();
    }
  }
  if (!inspecting) return;
  if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
    e.preventDefault();
    step(e.key === 'ArrowLeft' ? -1 : 1);
  }
});
pad.addEventListener('wheel', e => {
  e.preventDefault();
  pan(zoom - e.deltaY * 0.003);
}, { passive: false });
let touchX = 0, touchY = 0;
pad.addEventListener('pointerdown', e => {
  touchX = e.clientX;
  touchY = e.clientY;
  pad.setPointerCapture(e.pointerId);
});
pad.addEventListener('pointermove', e => {
  if (zoom > 1 && pad.hasPointerCapture(e.pointerId)) pan(zoom, e.movementX, e.movementY);
});
pad.addEventListener('pointerup', e => {
  const dx = e.clientX - touchX;
  if (zoom === 1 && e.pointerType === 'touch' && Math.abs(dx) > Math.max(45, Math.abs(e.clientY-touchY)*1.5))
    step(dx < 0 ? 1 : -1);
});
pad.addEventListener('dblclick', () => pan(zoom > 1 ? 1 : 2));
