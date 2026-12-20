import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { useStore } from '@nanostores/react';
import { previewUrl, projectNumber, projects } from '../../data/projects';
import { activeChapter, activeProject } from '../../stores/appStore';
import { Boundary } from './Boundary';

const Workbench = lazy(() => import('./Workbench'));

function select(index: number) {
  window.dispatchEvent(new CustomEvent('focus-project', { detail: index }));
}

interface Props { hasAvatar: boolean; previews: string[] }

export default function StoryStage({ hasAvatar, previews }: Props) {
  const [hydrated, setHydrated] = useState(false);
  const chapter = useStore(activeChapter);
  const selected = useStore(activeProject);
  const index = hydrated ? selected : 0;
  const inGallery = hydrated && chapter >= 2;
  const [enabled, setEnabled] = useState(false);
  const [lost, setLost] = useState(false);
  const [preview, setPreview] = useState<string>();
  const dialog = useRef<HTMLDialogElement>(null);
  const activeLink = useRef<HTMLAnchorElement>(null);
  const onLost = useCallback(() => setLost(true), []);

  useEffect(() => {
    setHydrated(true);
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    const compact = matchMedia('(max-height: 540px)');
    const connection = (navigator as Navigator & { connection?: EventTarget & { saveData: boolean } }).connection;
    function check() {
      if (motion.matches || compact.matches || navigator.hardwareConcurrency <= 2 || connection?.saveData) {
        setEnabled(false);
        return;
      }
      try {
        const gl = document.createElement('canvas').getContext('webgl2');
        setEnabled(Boolean(gl));
        gl?.getExtension('WEBGL_lose_context')?.loseContext();
      } catch {
        setEnabled(false);
      }
    }
    check();
    motion.addEventListener('change', check);
    compact.addEventListener('change', check);
    connection?.addEventListener('change', check);
    return () => {
      motion.removeEventListener('change', check);
      compact.removeEventListener('change', check);
      connection?.removeEventListener('change', check);
    };
  }, []);

  useEffect(() => {
    const current = activeLink.current;
    const track = current?.parentElement;
    if (!current || !track) return;
    if (current.offsetLeft < track.scrollLeft) track.scrollLeft = current.offsetLeft;
    else if (current.offsetLeft + current.offsetWidth > track.scrollLeft + track.clientWidth) {
      track.scrollLeft = current.offsetLeft + current.offsetWidth - track.clientWidth;
    }
  }, [inGallery, index]);

  const project = projects[index];
  const src = previews.includes(project.id) ? previewUrl(project) : undefined;
  const deck = <div className="deck" aria-hidden="true">
    <p className="eyebrow">{inGallery ? projectNumber(index) + ' / ' + project.category : 'WORKBENCH'}</p>
    <div className="deck-title">{inGallery ? project.title : 'From question to evidence'}</div>
    <div className="deck-index">{inGallery ? projectNumber(index) : '↘'}</div>
  </div>;

  return <div className="stage">
    <div className="stage-visual">
      {enabled && !lost ? <Boundary fallback={deck}>
        <Suspense fallback={deck}>
          <Workbench {...{ index, inGallery, select, hasAvatar, previews, onLost }} />
        </Suspense>
      </Boundary> : deck}
    </div>
    <div className="story-copy" aria-live="polite">
      {!inGallery ? <section key="workbench">
        <p className="eyebrow">WORKBENCH</p>
        <h2>Build it.<br />Prove it.</h2>
        <p>Can a chatbot find the right source? Can a workflow retry without writing the same row twice? I start with questions like these, then measure the result.</p>
        <a className="text-link" href="#projects">View selected work <span aria-hidden="true">↓</span></a>
      </section> : <section key={project.id}>
        <p className="eyebrow">{projectNumber(index)} / {projectNumber(projects.length - 1)} · {project.category}</p>
        <h2>{project.title}</h2>
        <p>{project.summary}</p>
        {!!project.metrics.length && <dl>{project.metrics.map(([key, value]) =>
          <div key={key}><dt>{key}</dt><dd>{value}</dd></div>)}</dl>}
        <div className="project-actions">
          {project.link && <a className="text-link" href={project.link.url}>{project.link.label} <span aria-hidden="true">↗</span></a>}
          {src && <button className="text-link" onClick={() => {
            setPreview(src);
            dialog.current?.showModal();
          }}>Watch preview <span aria-hidden="true">▶</span></button>}
          {index === projects.length - 1 && <a className="text-link" href="#contact">Contact <span aria-hidden="true">↓</span></a>}
        </div>
      </section>}
    </div>
    <nav className="project-index" aria-label="Project index">
      {projects.map((item, i) => {
        const active = inGallery && index === i;
        return <a key={item.id} href={'#' + item.id} ref={active ? activeLink : undefined} aria-current={active ? 'location' : undefined}>
          <small>{projectNumber(i)}</small>{item.title}
        </a>;
      })}
    </nav>
    <dialog ref={dialog} className="preview-dialog" aria-label="Project preview" onClose={() => setPreview(undefined)}>
      <form method="dialog"><button type="submit">Close ×</button></form>
      {preview && <video src={preview} muted controls playsInline preload="metadata" />}
    </dialog>
  </div>;
}
