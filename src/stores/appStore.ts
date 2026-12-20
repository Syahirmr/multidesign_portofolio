import { atom } from 'nanostores';
import { en, id, chapters } from '../data/i18n';

const root = document.documentElement;
export const mode = atom<'studio'|'blueprint'>(root.dataset.mode === 'blueprint' ? 'blueprint' : 'studio');
export const locale = atom<'en'|'id'>(root.lang === 'id' ? 'id' : 'en');
export const activeChapter = atom<0|1|2|3>(0);

function sync(key: string, value: string) {
  try { localStorage.setItem(key, value); } catch { /* Private browsing */ }
  document.querySelectorAll<HTMLElement>('[data-' + key + '-option]').forEach(button => {
    button.setAttribute('aria-pressed', String(button.getAttribute('data-'+key+'-option') === value));
  });
}
mode.subscribe(value => {
  root.dataset.mode = value;
  sync('mode', value);
});
locale.subscribe(value => {
  root.lang = value;
  const copy = value === 'id' ? id : en;
  document.querySelectorAll<HTMLElement>('[data-i18n]').forEach(el => {
    el.textContent = copy[el.dataset.i18n as keyof typeof en];
  });
  sync('locale', value);
});
activeChapter.subscribe(index => {
  document.querySelectorAll('nav a').forEach(link => {
    if (link.getAttribute('href') === '#' + chapters[index]) link.setAttribute('aria-current','location');
    else link.removeAttribute('aria-current');
  });
});
