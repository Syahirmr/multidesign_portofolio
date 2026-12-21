import { mountStage, closeLens } from './caseStage';
import type Lenis from 'lenis';

export function mountSheet(lenis: Lenis, cancelSnap: () => void, contact: () => void) {
  let unmount: (() => void) | undefined;
  const sheet = document.querySelector<HTMLDialogElement>('#case-sheet')!;
  const close = sheet.querySelector('button')!;
  const label = sheet.querySelector<HTMLElement>('.sheet-bar span')!;
  const content = sheet.querySelector<HTMLElement>('.sheet-content')!;
  const background = document.querySelectorAll<HTMLElement>('body > :is(.skip-link, header, main, footer)');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const title = document.title;
  let source: HTMLAnchorElement | undefined;
  let from = '';
  let animation: Animation | undefined;
  let pending: AbortController | undefined;
  let depth = 0, y = 0;
  let toContact = false;
  let restoration = history.scrollRestoration;

  // Native showModal/close synchronously resolve focus against a dirty layout.
  // Make the background inert ourselves, then focus after the next paint.
  function afterPaint(callback: () => void) {
    requestAnimationFrame(() => requestAnimationFrame(callback));
  }
  function setOpen(open: boolean) {
    sheet.open = open;
    background.forEach(el => el.inert = open);
  }

  function flip(reverse: boolean) {
    animation?.cancel();
    if (reduced.matches || !from) return;
    animation = sheet.animate([
      { transform: from, opacity: 0.35 },
      { transform: 'none', opacity: 1 },
    ], {
      duration: reverse ? 240 : 380, direction: reverse ? 'reverse' : 'normal',
      easing: reverse ? 'cubic-bezier(.55,0,.8,.45)' : 'cubic-bezier(.2,.8,.25,1)',
    });
    return animation;
  }

  function finish() {
    lenis.start();
    setOpen(false);
    document.title = title;
    unmount?.();
    afterPaint(() => {
      if (sheet.open) return;
      history.scrollRestoration = restoration;
      if (window.scrollY !== y) lenis.scrollTo(y, { immediate: true, force: true });
      source?.focus({ preventScroll: true });
      content.replaceChildren();
      if (toContact) contact();
      toContact = false;
    });
  }

  async function show(path: string, push: boolean, link?: HTMLAnchorElement) {
    pending?.abort();
    const request = pending = new AbortController();
    try {
      const response = await fetch(path, { signal: request.signal });
      if (!response.ok) throw new Error('Case unavailable');
      const doc = new DOMParser().parseFromString(await response.text(), 'text/html');
      if (request.signal.aborted) return;
      const article = doc.querySelector<HTMLElement>('main > .case-study');
      const nav = article?.querySelector('.case-nav');
      if (!article || !nav) throw new Error('Missing case content');

      const opening = !sheet.open;
      if (opening) {
        cancelSnap();
        source = link ?? Array.from(document.querySelectorAll<HTMLAnchorElement>('.project .text-link'))
          .find(a => a.pathname === path);
        const rect = source?.closest('.project')?.querySelector('.stage')?.getBoundingClientRect();
        from = rect ? 'translate(' + rect.x + 'px,' + rect.y + 'px) scale(' +
          rect.width / innerWidth + ',' + rect.height / innerHeight + ')' : '';
        y = window.scrollY;
        restoration = history.scrollRestoration;
        history.scrollRestoration = 'manual';
        lenis.stop();
      }
      if (!opening) sheet.scrollTop = 0;
      if (push) history.pushState({ caseDepth: ++depth }, '', path);
      document.title = doc.title;
      unmount?.();
      content.replaceChildren(article);
      const name = article.querySelector('h1')!.textContent!.replace(/\.$/, '');
      sheet.setAttribute('aria-label', name);
      label.textContent = name;
      if (opening) {
        setOpen(true);
        flip(false);
      } else if (!reduced.matches) {
        content.animate([{ opacity: 0, transform: 'translateY(16px)' }, { opacity: 1, transform: 'none' }],
          { duration: 210, easing: 'ease-out' });
      }
      unmount = mountStage(article, sheet);
      afterPaint(() => {
        if (sheet.open && !request.signal.aborted) {
          if (opening) sheet.scrollTop = 0;
          close.focus({ preventScroll: true });
        }
      });
    } catch {
      if (!request.signal.aborted) location.assign(path);
    }
  }

  function dismiss() {
    pending?.abort();
    if (depth) history.go(-depth);
  }
  close.addEventListener('click', dismiss);
  document.addEventListener('keydown', e => {
    if (!sheet.open) return;
    if (e.key === 'Escape') { e.preventDefault(); dismiss(); }
    if (e.key !== 'Tab') return;
    const last = sheet.querySelector<HTMLAnchorElement>('.case-nav a:last-child')!;
    if (e.shiftKey && document.activeElement === close || !e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      (e.shiftKey ? last : close).focus();
    }
  });
  document.addEventListener('click', e => {
    if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const link = e.target instanceof Element && e.target.closest<HTMLAnchorElement>('a[href]');
    if (!link || link.origin !== location.origin || link.target || !link.closest('.project, #case-sheet')) return;
    if (link.pathname.startsWith('/work/')) {
      e.preventDefault();
      show(link.pathname, true, link);
    } else if (sheet.open && link.pathname === '/' && link.hash) {
      e.preventDefault();
      toContact = link.hash === '#contact';
      dismiss();
    }
  });
  window.addEventListener('popstate', e => {
    pending?.abort();
    animation?.cancel();
    depth = e.state?.caseDepth ?? 0;
    if (depth) show(location.pathname, false);
    else if (sheet.open) {
      closeLens(sheet);
      const exit = flip(true);
      if (exit) exit.onfinish = finish;
      else finish();
    }
  });
}
