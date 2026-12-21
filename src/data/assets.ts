import { existsSync } from 'node:fs';
import { projects, type Figure } from './projects';

export function available(src?: string): src is string {
  return !!src && existsSync('public' + src);
}

export function hasFigure(figure: Figure) {
  if (!available(figure.src)) return false;
  if (figure.kind === 'comparison') return available(figure.compareSrc);
  if (figure.kind === 'video') return available(figure.poster);
  return true;
}

const slugs = new Set<string>();
for (const project of projects) {
  if (slugs.has(project.slug)) throw new Error('Duplicate slug ' + project.slug);
  slugs.add(project.slug);
  for (const { url } of project.links) {
    if (new URL(url).protocol !== 'https:') throw new Error('Invalid project link ' + url);
  }
  for (const figure of project.figures) {
    if (!figure.alt.trim()) throw new Error('Missing alt text for ' + figure.src);
  }
}
