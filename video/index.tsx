import { AbsoluteFill, Composition, Easing, interpolate, registerRoot, useCurrentFrame } from 'remotion';
import { projects, projectNumber, type Project } from '../src/data/projects';

function Preview({ project, ordinal }: { project: Project; ordinal: string }) {
  const frame = useCurrentFrame();
  const beat = Math.min(2, Math.floor(frame / 54));
  return <AbsoluteFill style={{
    backgroundColor: '#17191b', color: '#f4f2ec', fontFamily: 'Arial',
    padding: '42px 46px', justifyContent: 'space-between',
  }}>
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center',
      paddingBottom: 17, borderBottom: '1px solid #63635f', font: '20px monospace', color: '#eaa37b' }}>
      <span>{ordinal} / {project.category.toUpperCase()}</span><span>PROJECT OVERVIEW</span>
    </div>
    <div style={{ fontSize: 58, lineHeight: 1, letterSpacing: -2, fontWeight: 600 }}>{project.title}</div>
    <div style={{ display: 'flex', gap: 12, height: 118 }}>
      {project.preview?.beats.map((label, i) => {
        const progress = interpolate(frame, [i * 54, i * 54 + 16], [0, 1], {
          extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic),
        });
        return <div key={label} style={{
          flex: 1, padding: '12px 14px', borderTop: '3px solid',
          borderColor: i === beat ? '#eaa37b' : '#555752',
          background: i === beat ? '#302822' : '#212326',
          opacity: 0.55 + progress * 0.45,
        }}>
          <div style={{ font: '16px monospace', color: '#eaa37b' }}>{projectNumber(i)}</div>
          <div style={{ fontSize: 22, marginTop: 9 }}>{label}</div>
        </div>;
      })}
    </div>
    <div style={{ display: 'flex', justifyContent: 'space-between', font: '18px monospace' }}>
      {project.metrics.map(([label, value]) => <span key={label}>{label} <strong>{value}</strong></span>)}
    </div>
  </AbsoluteFill>;
}

function Root() {
  return <>{projects.map((project, index) => project.preview && <Composition
    key={project.id} id={project.preview.file} component={Preview}
    width={960} height={540} fps={30} durationInFrames={180}
    defaultProps={{ project, ordinal: projectNumber(index) }}
  />)}</>;
}
registerRoot(Root);
