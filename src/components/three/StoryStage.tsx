import { lazy, Suspense, useCallback, useEffect, useState } from 'react';
import { useStore } from '@nanostores/react';
import { projects, type ProjectIndex } from '../../data/projects';
import { activeChapter, activeProject, mode } from '../../stores/appStore';
import { Boundary } from './Boundary';

const Workbench = lazy(() => import('./Workbench'));

function select(index: ProjectIndex) {
  window.dispatchEvent(new CustomEvent('focus-project', { detail: index }));
}

export default function StoryStage({ hasAvatar }: { hasAvatar: boolean }) {
  // A deep link can update the stores before client:visible hydrates the SSR overview.
  const [hydrated, setHydrated] = useState(false);
  const chapter = useStore(activeChapter);
  const selected = useStore(activeProject);
  const index = hydrated ? selected : 0;
  const blueprint = useStore(mode) === 'blueprint';
  const [enabled, setEnabled] = useState(false);
  const [lost, setLost] = useState(false);
  const onLost = useCallback(() => setLost(true), []);
  useEffect(() => {
    setHydrated(true);
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    const connection = (navigator as Navigator & { connection?: EventTarget & { saveData: boolean } }).connection;
    const compact = matchMedia('(max-width:680px) and (max-height:640px)');
    function check() {
      if (compact.matches || motion.matches || navigator.hardwareConcurrency <= 2 || connection?.saveData) {
        setEnabled(false);
        return;
      }
      const gl = document.createElement('canvas').getContext('webgl2');
      setEnabled(Boolean(gl));
      gl?.getExtension('WEBGL_lose_context')?.loseContext();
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

  const project = projects[index];
  const overview = !hydrated || chapter < 2;
  const deck = <div className="deck">
    <p className="label">0{index+1} / {project.category}</p>
    <h3>{project.title}</h3>
    <div className="deck-lines" aria-hidden="true" />
    <p>{project.metrics[0][0]} <strong>{project.metrics[0][1]}</strong></p>
  </div>;
  return <div className="stage">
    <div className="stage-visual">
      {enabled && !lost ? <Boundary fallback={deck}>
        <Suspense fallback={deck}>
          <Workbench {...{ blueprint, index, select, hasAvatar, onLost }} />
        </Suspense>
      </Boundary> : deck}
    </div>
    <div className="story-copy" aria-live="polite">
      {overview ? <>
        <p className="label"><i /> 02 / Workbench</p>
        <h2>How I build<span>.</span></h2>
        <p>I start with a failure case. Can a chatbot find the right source? Can a workflow retry without writing the same row twice?</p>
        <ul><li>Retrieval and evaluation</li><li>n8n workflow automation</li><li>Flutter and Material 3</li></ul>
        <a className="cta" href="#projects">Explore projects ↓</a>
      </> : <>
        <p className="label"><i /> 03 / Projects &nbsp; · &nbsp; {project.category}</p>
        <h2>{project.title}<span>.</span></h2>
        <p>{project.summary}</p>
        <dl>{project.metrics.map(([key, value]) =>
          <div key={key}><dt>{key}</dt><dd>{value}</dd></div>)}</dl>
        <a href={project.url} className="cta">{project.cta} ↗</a>
      </>}
    </div>
    <div className="tabs" role="group" aria-label="Select a project">
      {projects.map((item, i) =>
        <button key={item.title} aria-pressed={!overview && index === i} onClick={() => select(i as ProjectIndex)}>
          <small>0{i+1}</small>{item.title}
        </button>)}
    </div>
  </div>;
}
