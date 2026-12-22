const drawer = document.querySelector('#drawer');
const opener = document.querySelector('.menu-open');
const background = document.querySelectorAll('body > :is(header,main,footer,.skip-link)');
let restore = false;

function toggle(open) {
  if (drawer.open === open) return;
  drawer.dispatchEvent(new Event('lock'));
  drawer.open = open;
  opener.setAttribute('aria-expanded', String(open));
  background.forEach(el => el.inert = open);
  requestAnimationFrame(() => requestAnimationFrame(() => {
    if (drawer.open !== open) return;
    if (open) drawer.focus({ preventScroll: true });
    else if (restore) opener.focus({ preventScroll: true });
  }));
}

export function openMenu(keyboard) {
  if (matchMedia('(min-width: 761px)').matches) return;
  restore = keyboard;
  if (!keyboard) opener.blur();
  toggle(true);
}

drawer.onclick = e => {
  if (e.target.closest('a,button')) toggle(false);
};
document.addEventListener('keydown', e => {
  if (!drawer.open) return;
  if (e.key === 'Escape') {
    e.preventDefault();
    toggle(false);
  }
  if (e.key === 'Tab') {
    const links = Array.from(drawer.querySelectorAll('button,a'));
    const i = links.indexOf(document.activeElement);
    e.preventDefault();
    links[e.shiftKey ? (i <= 0 ? links.length - 1 : i - 1) : (i + 1) % links.length].focus();
  }
});
matchMedia('(min-width: 761px)').onchange = e => { if (e.matches) toggle(false); };
