const drawer = document.querySelector<HTMLDialogElement>('#drawer')!;
const opener = document.querySelector<HTMLButtonElement>('.menu-open')!;
const background = document.querySelectorAll<HTMLElement>('body > :is(header,main,footer,.skip-link)');
const desktop = matchMedia('(min-width: 761px)');
let restore = false;

function toggle(open: boolean) {
  if (drawer.open === open) return;
  drawer.dispatchEvent(new Event('lock'));
  drawer.open = open;
  opener.setAttribute('aria-expanded', String(open));
  background.forEach(el => { el.inert = open; });
  requestAnimationFrame(() => requestAnimationFrame(() => {
    if (drawer.open !== open) return;
    if (open) drawer.focus({ preventScroll: true });
    else if (restore) opener.focus({ preventScroll: true });
  }));
}

export function openMenu(keyboard: boolean) {
  if (desktop.matches) return;
  restore = keyboard;
  if (!keyboard) opener.blur();
  toggle(true);
}

drawer.addEventListener('click', e => {
  if (e.target instanceof Element && e.target.closest('a,button')) toggle(false);
});

document.addEventListener('keydown', e => {
  if (!drawer.open) return;
  if (e.key === 'Escape') {
    e.preventDefault();
    toggle(false);
  }
  if (e.key === 'Tab') {
    const links = Array.from(drawer.querySelectorAll<HTMLElement>('button,a'));
    if (!links.length) return;
    const i = links.indexOf(document.activeElement as HTMLElement);
    e.preventDefault();
    links[e.shiftKey ? (i <= 0 ? links.length - 1 : i - 1) : (i + 1) % links.length].focus();
  }
});

desktop.addEventListener('change', e => {
  if (e.matches) toggle(false);
});
