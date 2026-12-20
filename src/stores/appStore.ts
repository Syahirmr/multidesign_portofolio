import { atom } from 'nanostores';

export const activeChapter = atom<0 | 1 | 2 | 3>(0);
export const activeProject = atom(0);
