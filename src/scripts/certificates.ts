import { makeCamera, type Slot } from './certificateCamera';
import { lenis } from './scrollEngine';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);
const root = document.querySelector<HTMLElement>('#credentials')!;
const lens = root.querySelector<HTMLElement>('.lens')!;
const cards = Array.from(root.querySelectorAll<HTMLButtonElement>('.cert'));
const filters = root.querySelectorAll<HTMLButtonElement>('.filters button');
const flights = cards.map(card => card.firstElementChild as HTMLElement);
const papers = cards.map(el => el.querySelector<HTMLElement>('.paper')!);
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const compact = matchMedia('(width < 900px)');
const phone = matchMedia('(width < 640px)');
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
  active?.style.removeProperty('--pitch');
  active?.style.removeProperty('--yaw');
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
  if (card === active || reduced.matches || compact.matches) return;
  lower();
  active = card;
  card.classList.add('raised');
}
cards.forEach((card, i) => {
  card.addEventListener('pointermove', e => {
    if (vault.open || lenis.isScrolling || e.pointerType === 'touch' || !mouse.matches || compact.matches || reduced.matches) return;
    const box = card.getBoundingClientRect();
    targetX = (0.5 - (e.clientY - box.top) / box.height) * 12;
    targetY = ((e.clientX - box.left) / box.width - 0.5) * 14;
    raise(card);
    chosen = i;
    if (!moving) { moving = true; gsap.ticker.add(tilt); }
  });
  card.addEventListener('focus', () => { chosen = i; });
  for (const event of ['pointerleave','pointercancel','blur']) {
    card.addEventListener(event, () => { if (!vault.open && active === card) lower(); });
  }
  card.addEventListener('click', event => inspect(i, event));
});
window.addEventListener('blur', lower);
document.addEventListener('visibilitychange', lower);
new IntersectionObserver(entries => { if (!entries[0].isIntersecting) lower(); }).observe(root);

// Each slot is flat for Flip. Its children own the entrance and the physical paper pose.
const fan = [[50,24,0],[29,31,8],[71,31,-9],[10,40,-8],[90,40,7],[25,76,5],[75,76,-6],[50,73,-4]];
const order = [0,5,1,6,2,7,3,4];
type Positions = Map<HTMLElement, DOMRect>;
const deck = root.querySelector<HTMLElement>('.fan')!;
const table: Slot[] = [];
function arrange(first?: Positions) {
  const box = first?.get(deck);
  lower();
  const count = shown.length;
  const rows = Math.ceil(count / 2);
  const slots = count === 8 ? order.map(i => cards[i]) : shown;
  table.length = 0;
  cards.forEach((card,id) => {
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
    } else if (compact.matches) {
      const cols = Math.min(3, count);
      const tRows = Math.ceil(count / cols);
      const col = i % cols, tRow = Math.floor(i / cols);
      const rowLen = tRow === tRows - 1 && count % cols ? count % cols : cols;
      x = 50 + (col - (rowLen - 1) / 2) * 30;
      y = 50 + (tRow - (tRows - 1) / 2) * 30;
      r = (col - (rowLen - 1) / 2) * 5;
    }
    const row = phone.matches ? Math.floor(i/2) : compact.matches ? Math.floor(i/3) : Number(count === 8 && i >= 5);
    const layer = 10 - i;
    table.push({ id, x, y, angle: r, row, layer });
    // Invert the pre-measured Flip state against the new slot without a second layout pass.
    const rect = first?.get(card);
    card.getAnimations().forEach(animation => animation.cancel());
    const height = (y - 50) + 'cqh';
    const pose = 'translate3d(' + (x - 50) + 'cqw,' + height + ',0)';
    card.style.transform = pose;
    if (rect && box) {
      const dx = rect.x + rect.width / 2 - box.x - box.width * x / 100;
      const dy = rect.y + rect.height / 2 - box.y - box.height * y / 100;
      card.animate([{ transform: 'translate3d(' + dx + 'px,' + dy + 'px,0) ' + pose }, { transform: pose }],
        { duration: compact.matches ? 340 : 480, easing: 'cubic-bezier(.2,.8,.25,1)' });
    }
    card.style.setProperty('--inset-x', (x < 15 ? 14 : x > 85 ? -14 : 0) + '%');
    card.style.setProperty('--inset-y', (y < 35 ? 13 : y > 65 ? -12 : 0) + '%');
    card.style.zIndex = String(layer);
    card.style.setProperty('--rz', r + 'deg');
    card.style.setProperty('--ry', (50 - x) * 0.16 + 'deg');
    const zVal = phone.matches ? (i === 0 ? 48 : 8 - 4*i) : compact.matches ? (i === 0 ? 80 : 10 - 6*i) : (i === 0 ? 125 : 12 - 10*i);
    card.style.setProperty('--z', zVal + 'px');
  });
  table.sort((a,b) => a.row - b.row || a.x - b.x);
  chosen = cards.indexOf(slots[0]);
}
arrange();
deck.classList.add('ready');
for (const q of [phone, compact]) q.addEventListener('change', () => {
  const selected = chosen;
  arrange();
  if (vault.open) {
    chosen = selected;
    if (vault.classList.contains('inspect')) {
      placePrints();
      focusPrint(selected,false);
    }
  }
});
// Read all slot bounds together. FLIP needs no plugin registration or second layout pass.
function filterCards(button: HTMLButtonElement) {
  const first = reduced.matches || vault.open ? undefined :
    new Map([deck, ...cards].map(el => [el, el.getBoundingClientRect()] as const));
  shown = cards.filter(card => button === filters[0] || card.dataset.category === button.value);
  filters.forEach(item => item.setAttribute('aria-pressed', String(item === button)));
  arrange(first);
}
filters.forEach(button => button.addEventListener('click', () => filterCards(button)));

const credMotion = gsap.matchMedia();
function bindFanMotion(amp: number) {
  const timeline = gsap.timeline({ scrollTrigger: {
    trigger: root, start: 'top bottom', end: 'bottom top', scrub: true,
    onUpdate: () => { if (active) lower(); },
  } });
  timeline.fromTo(lens, { opacity: 0.96, rotateX: 0, yPercent: 0, transformPerspective: 1400 },
    { opacity: 0, rotateX: -80 * amp, yPercent: -70 * amp, duration: 0.38, ease: 'power1.out' }, 0);
  flights.forEach((el,i) => {
    const side = i % 2 ? 1 : -1;
    const enter = 0.045 + i*0.009, exit = 0.61 + i*0.006;
    // Opacity below 1 flattens a preserve-3d parent. Fade only the paper so
    // crossing the hold zone never changes the flight's perspective context.
    timeline.fromTo(el, { xPercent: side * (i % 3 ? 80 : -130) * amp, yPercent: 95 * amp, z: -510 * amp, rotateZ: side*23*amp },
      { xPercent: 0, yPercent: 0, z: 0, rotateZ: 0, duration: 0.34, ease: 'power2.out' }, enter)
      .fromTo(papers[i], { opacity: 0 }, { opacity: 1, duration: 0.34, ease: 'power2.out' }, enter)
      .to(el, { xPercent: side*80*amp, yPercent: -70*amp, z: -560*amp, rotateZ: -side*17*amp,
        duration: 0.34, ease: 'power1.inOut' }, exit)
      .fromTo(papers[i], { opacity: 1 },
        { opacity: 0, duration: 0.34, ease: 'power1.inOut', immediateRender: false }, exit);
  });
  return lower;
}
credMotion.add('(min-width: 900px) and (prefers-reduced-motion: no-preference)', () => bindFanMotion(1));
credMotion.add('(max-width: 899px) and (prefers-reduced-motion: no-preference)', () => bindFanMotion(0.45));

const vault = document.querySelector<HTMLDialogElement>('#vault')!;
const pad = vault.querySelector<HTMLElement>('.zoom-pad')!;
const camera = makeCamera(pad, deck, reduced);
const caption = vault.querySelector<HTMLElement>('.cert-caption')!;
const bar = vault.querySelector<HTMLElement>('.inspect-bar')!;
const controls = bar.querySelectorAll<HTMLButtonElement>('button');
let zoom = 1;
let sequence: number[] = [];
function pan(scale: number, dx = 0, dy = 0) {
  if (closing) return;
  if (switching) finishSwitch(true);
  zoom = Math.min(4, Math.max(1, scale));
  camera.pan(zoom, dx, dy);
  controls[2].textContent = Math.round(zoom * 100) + '%';
}
const background = document.querySelectorAll<HTMLElement>(
  'body > :is(header,footer,.skip-link), main > :not(#vault)'
);
const print = vault.querySelector<HTMLElement>('.print')!;
const gallery = vault.querySelector<HTMLElement>('.vault-grid')!;
const grid = Array.from(vault.querySelectorAll<HTMLImageElement>('.vault-grid img'));
const shade = vault.querySelector<HTMLElement>('.vault-shade')!;
let origin: HTMLElement | null;
let openedByKeyboard = false;
let motion: Animation[] = [];
let pending = 0, closing = false;
const ease = 'cubic-bezier(.2,.74,.2,1)';
let switching: { inspecting: boolean; tracks: Animation[]; closeAfter?: boolean } | undefined;

function finishSwitch(inspecting: boolean) {
  if (!switching) return;
  const { closeAfter } = switching;
  for (const a of switching.tracks) {
    a.onfinish = null;
    a.cancel();
  }
  switching = undefined;
  // Discard the previous entry tracks. The next exit must use the current
  // filter and mode, even when the dialog originally opened on the fan.
  clearMotion();
  vault.classList.toggle('inspect', inspecting);
  vault.classList.remove('switching','flying');
  gallery.inert = false;
  grid[chosen].style.visibility = '';
  if (closeAfter) {
    closing = false;
    close();
  }
}

// Both layouts coexist only during FLIP. The camera counter-rotates the
// focused image, so translations after its pose are in screen coordinates.
function switchView(inspecting: boolean) {
  if (switching) {
    if (switching.inspecting === inspecting) return;
    switching.inspecting = inspecting;
    if (!switching.tracks.length) return finishSwitch(inspecting);
    for (const a of switching.tracks) a.reverse();
    return;
  }
  if (vault.classList.contains('inspect') === inspecting) return;
  if (inspecting) vault.focus({ preventScroll: true });
  if (reduced.matches) {
    vault.classList.toggle('inspect', inspecting);
    return;
  }
  const tracks: Animation[] = [];
  switching = { inspecting, tracks };
  function prepare() {
    vault.classList.add('switching');
    gallery.inert = true;
    pending = requestAnimationFrame(() => {
      pending = requestAnimationFrame(() => {
        const tile = grid[chosen];
        const image = print.querySelector<HTMLImageElement>('img[aria-hidden=false]')!;
        const source = tile.getBoundingClientRect();
        const target = image.getBoundingClientRect();
        const x = source.left - target.left + (source.width - target.width)/2;
        const y = source.top - target.top + (source.height - target.height)/2;
        const inverse = 'translate3d(' + x + 'px,' + y + 'px,0) scale(' + source.width / target.width + ')';
        const duration = compact.matches ? 340 : 480;
        function move(el: Element, frames: Keyframe[], pseudoElement?: string) {
          tracks.push(el.animate(frames, { duration, pseudoElement, fill: 'both', direction: inspecting ? 'normal' : 'reverse' }));
        }
        tile.style.visibility = 'hidden';
        vault.classList.add('flying');
        const pose = image.style.transform;
        move(image, [{ transform: pose + ' ' + inverse, easing: 'cubic-bezier(.32,0,.2,1)' }, { transform: pose }]);
        move(shade, [{ opacity: 0 }, { opacity: 1 }], '::before');
        move(gallery, [{ transform: 'none', opacity: 1, easing: ease },
          { transform: 'perspective(1400px) translateZ(-110px)', opacity: 0, offset: .76 }, { opacity: 0 }]);
        for (const el of [bar, caption, ...print.querySelectorAll('.table-lines, img[aria-hidden=true]:not([hidden])')]) {
          move(el, [{ opacity: 0 }, { opacity: 0, offset: .48 }, { opacity: el.matches('img') ? .62 : 1 }]);
        }
        tracks[0].onfinish = () => { if (switching) finishSwitch(switching.inspecting); };
      });
    });
  }
  if (inspecting) prepare();
  else camera.settle(prepare);
}

function clearMotion() {
  camera.cancel();
  cancelAnimationFrame(pending);
  for (const a of motion) {
    a.onfinish = null;
    a.cancel();
  }
  motion = [];
  vault.classList.remove('preparing','travel');
}

function release() {
  // Lenis reads scrollY and emits a scroll on start. Keep the page locked until it has reset.
  lenis.start();
  clearMotion();
  lower();
  closing = false;
  vault.close();
  background.forEach(el => el.inert = false);
  requestAnimationFrame(() => requestAnimationFrame(() => {
    if (vault.open) return;
    if (openedByKeyboard) origin?.focus({ preventScroll: true });
    else (document.activeElement as HTMLElement | null)?.blur();
  }));
}

function close() {
  if (closing) return;
  if (switching) {
    closing = true;
    switching.closeAfter = true;
    return switchView(false);
  }
  const inspecting = vault.classList.contains('inspect');
  if (reduced.matches || vault.classList.contains('preparing')) return release();
  closing = true;
  if (!inspecting) {
    if (motion.length) return reverse();
    pending = requestAnimationFrame(() => {
      pending = requestAnimationFrame(() => travel(false,true));
    });
    return;
  }
  camera.settle(() => {
    clearMotion();
    pending = requestAnimationFrame(() => {
      pending = requestAnimationFrame(() => travel(true,true));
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
  const sources = inspecting ? [] : papers.map(el => el.getBoundingClientRect());
  const targets = inspecting ? [] : grid.map(el => el.getBoundingClientRect());
  const overview = inspecting ? [deck, cards[chosen], print].map(el => el.getBoundingClientRect()) : [];
  const cx = document.documentElement.clientWidth / 2, cy = innerHeight / 2;
  const angle = inspecting ? [] : cards.map(card => parseFloat(card.style.getPropertyValue('--rz')));
  const baseDuration = inspecting ? (compact.matches ? 340 : 560) : (compact.matches ? 420 : 1000);
  const duration = Math.round(baseDuration / (returning ? 1.22 : 1));
  function animate(el: Element, frames: Keyframe[]) {
    // A newly targeted exit starts in reverse. Calling finish() first would queue
    // an entrance finish event and close the dialog before the return flight.
    motion.push(el.animate(frames, {
      duration,
      direction: returning ? 'reverse' : 'normal',
      // Let finished tiles paint at native grid size. Retain their clocks for reverse().
      fill: el instanceof HTMLImageElement && !returning ? 'backwards' : 'both'
    }));
  }
  const fade = (el: Element, start: number, end: number) =>
    animate(el, [{ opacity: 0 }, { opacity: 0, offset: start }, { opacity: 1, offset: end }, { opacity: 1 }]);
  function from(i: number, target: DOMRect) {
    const s = sources[i];
    const x = s.x + (s.width - target.width)/2 - target.x;
    const y = s.y + (s.height - target.height)/2 - target.y;
    const scale = s.width / target.width / (1 + Math.abs(angle[i]) * .011);
    return 'translate3d(' + x + 'px,' + y + 'px,0) perspective(1400px) translateZ(0) rotateZ(' +
      angle[i] + 'deg) rotateX(7deg) scale(' + scale + ')';
  }
  vault.classList.remove('preparing');
  vault.classList.add('travel');
  fade(shade, inspecting ? 0 : .32, inspecting ? .32 : .85);
  fade(vault.querySelector('.vault-bar')!, .52, .92);
  animate(deck, [{ opacity: 0 }, { opacity: 0 }]);
  if (inspecting) {
    camera.dive(overview[0],overview[1],overview[2],duration,returning);
    fade(bar, .48, .94);
    fade(caption, .56, 1);
  } else {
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

function open(inspecting: boolean, event?: MouseEvent) {
  if (closing) return;
  if (vault.open) return switchView(inspecting);
  const cinematic = !reduced.matches;
  clearMotion();
  closing = false;
  vault.classList.toggle('inspect', inspecting);
  openedByKeyboard = event?.detail === 0;
  origin = event?.currentTarget as HTMLElement ?? document.activeElement as HTMLElement;
  // Prevent the native dialog from restoring a pointer-focused trigger on close.
  if (!openedByKeyboard) (document.activeElement as HTMLElement | null)?.blur();
  lower();
  lenis.stop();
  vault.classList.toggle('preparing', cinematic);
  vault.showModal();
  vault.focus({ preventScroll: true });
  background.forEach(el => el.inert = true);
  if (!cinematic) return;
  pending = requestAnimationFrame(() => {
    pending = requestAnimationFrame(() => {
      travel(inspecting);
    });
  });
}
for (const query of [phone, compact, reduced]) query.addEventListener('change', () => {
  if (switching) {
    switching.closeAfter = false;
    finishSwitch(switching.inspecting);
  }
  if (closing) release();
  else clearMotion();
});
function focusPrint(i: number, glide: boolean) {
  chosen = i;
  if (zoom !== 1) controls[2].textContent = '100%';
  zoom = 1;
  camera.focus(i, glide, compact.matches ? 400 : 640);
  Array.from(caption.children).forEach((el,j) => el.setAttribute('aria-hidden', String(j !== i)));
}

function placePrints() {
  sequence = table.map(slot => slot.id);
  controls[0].disabled = controls[4].disabled = sequence.length < 2;
  camera.layout(table);
}

function inspect(i: number, event?: MouseEvent) {
  if (closing) return;
  // The full vault may open a print outside the filter. Reveal its matching fan slot too.
  if (!shown.includes(cards[i])) filterCards(filters[0]);
  placePrints();
  focusPrint(i,false);
  open(true, event);
}
function step(direction: number) {
  if (closing || sequence.length < 2) return;
  if (switching) finishSwitch(true);
  const next = (sequence.indexOf(chosen) + direction + sequence.length) % sequence.length;
  focusPrint(sequence[next],true);
  if (openedByKeyboard) origin = cards[chosen];
}
root.querySelector<HTMLButtonElement>('.vault-launch')!.addEventListener('click', event => open(false, event));
root.querySelector<HTMLButtonElement>('.view-cert')!.addEventListener('click', event => inspect(chosen, event));
vault.querySelector('.all-certs')!.addEventListener('click', () => open(false));
vault.querySelector('.dismiss')!.addEventListener('click', close);
vault.querySelectorAll('.vault-grid button').forEach((button,i) => button.addEventListener('click', () => inspect(i)));
controls.forEach((button,i) => button.addEventListener('click', () => {
  if (i === 0 || i === 4) step(i === 0 ? -1 : 1);
  else pan(i === 2 ? 1 : zoom + (i - 2) * 0.5);
}));
document.addEventListener('keydown', e => {
  if (!vault.open) return;
  if (e.key === 'Escape') {
    e.preventDefault();
    return close();
  }
  const inspecting = switching?.inspecting ?? vault.classList.contains('inspect');
  if (e.key === 'Tab') {
    const first = vault.querySelector<HTMLButtonElement>('.all-certs')!;
    const last = inspecting ? controls[controls[4].disabled ? 3 : 4] : vault.querySelector<HTMLButtonElement>('.vault-grid button:last-child')!;
    if (document.activeElement === vault || !vault.contains(document.activeElement) || document.activeElement === (e.shiftKey ? first : last)) {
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
vault.addEventListener('cancel', e => { e.preventDefault(); close(); });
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
  if (zoom === 1 && e.pointerType === 'touch' && Math.abs(dx) > Math.max(36, Math.abs(e.clientY-touchY)*1.2))
    step(dx < 0 ? 1 : -1);
});
pad.addEventListener('dblclick', () => pan(zoom > 1 ? 1 : 2));
