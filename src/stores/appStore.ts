import { atom } from 'nanostores';
import type { ProjectIndex } from '../data/projects';

export const mode = atom<'studio' | 'blueprint'>(
  typeof document !== 'undefined' && document.documentElement.dataset.mode === 'blueprint'
    ? 'blueprint' : 'studio'
);
export const activeChapter = atom<0 | 1 | 2 | 3>(0);
export const activeProject = atom<ProjectIndex>(0);
