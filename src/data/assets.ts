import { existsSync, readFileSync } from 'node:fs';
import { projects, type Figure } from './projects';

export function available(src?: string): src is string {
  return !!src && existsSync('public' + src);
}

// prepare-coco-pair.py writes simple lossy WebP (VP8). Check the actual
// keyframe dimensions, so stale metadata never mounts a misaligned slider.
function matchesSquare(src: string | undefined, side: number) {
  if (!available(src)) return false;
  const data = readFileSync('public' + src);
  return data.length >= 30 && data.toString('ascii', 8, 16) === 'WEBPVP8 '
    && data.readUInt32LE(4) + 8 === data.length
    && (data.readUInt16LE(26) & 0x3fff) === side
    && (data.readUInt16LE(28) & 0x3fff) === side;
}

export function hasFigure(figure: Figure) {
  if (!available(figure.src)) return false;
  if (figure.kind === 'comparison') return figure.width === figure.height
    && matchesSquare(figure.src, figure.width) && matchesSquare(figure.compareSrc, figure.width);
  if (figure.kind === 'video') return available(figure.poster);
  return true;
}

// The captured screens differ from the planned dashboard and baseline views.
// Match the descriptions to the images actually shipped under those filenames.
const captures: Record<string, Pick<Figure, 'alt' | 'caption'>> = {
  '/images/projects/siagabanjir.webp': {
    alt: 'SiagaBanjir home screen with flood preparedness topics',
    caption: 'Starting a question from the preparedness guide.',
  },
  '/images/projects/tirai.webp': {
    alt: 'TIRAI landing page with staff sign-in and donor registration',
    caption: 'Entry points for staff and donors.',
  },
  '/images/projects/agentic-campus-similarity.webp': {
    alt: 'Thesis analysis progress showing an archive scan and a proposal revision',
    caption: 'Archive review and proposal verification.',
  },
};

const additions: Record<string, Figure> = {
  tirai: {
    kind: 'image', src: '/images/projects/tirai-login.webp', width: 1600, height: 900,
    alt: 'TIRAI sign-in form with empty username and password fields',
    caption: 'Signing in to TIRAI.',
  },
  'coco-colorization': {
    kind: 'comparison', src: '/images/projects/coco-bw.webp',
    compareSrc: '/images/projects/coco-color.webp', width: 799, height: 799,
    alt: 'A tree in a field in grayscale and with colors predicted by V2',
    caption: 'Grayscale input and V2 prediction.',
  },
};

const slugs = new Set<string>();
for (const project of projects) {
  if (slugs.has(project.slug)) throw new Error('Duplicate slug ' + project.slug);
  slugs.add(project.slug);
  const extra = additions[project.slug];
  if (extra && hasFigure(extra) && !project.figures.some(f => f.src === extra.src)) {
    project.figures.splice(1, 0, extra);
  }
  for (const { url } of project.links) {
    if (new URL(url).protocol !== 'https:') throw new Error('Invalid project link ' + url);
  }
  for (const figure of project.figures) {
    const capture = captures[figure.src];
    if (capture && available(figure.src)) Object.assign(figure, capture);
    if (!figure.alt.trim()) throw new Error('Missing alt text for ' + figure.src);
  }
}
