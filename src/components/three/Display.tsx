import { useEffect, useMemo, useState } from 'react';
import { CanvasTexture, SRGBColorSpace, VideoTexture } from 'three';
import { projectNumber, type Project } from '../../data/projects';

function poster(project: Project, ordinal: number) {
  const canvas = document.createElement('canvas');
  canvas.width = 960;
  canvas.height = 540;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#17191b';
  ctx.fillRect(0, 0, 960, 540);
  ctx.fillStyle = '#eaa37b';
  ctx.font = '22px monospace';
  ctx.fillText(projectNumber(ordinal) + ' / ' + project.category.toUpperCase(), 52, 75);
  ctx.fillRect(52, 104, 856, 2);
  ctx.fillStyle = '#f4f2ec';
  ctx.font = 'bold 72px Arial';
  ctx.fillText(project.title, 52, 220, 856);
  project.metrics.forEach(([label, value], index) => {
    const x = 52 + index * 288;
    ctx.font = '20px monospace';
    ctx.fillStyle = '#aaa79f';
    ctx.fillText(label, x, 365, 270);
    ctx.font = 'bold 36px Arial';
    ctx.fillStyle = '#f4f2ec';
    ctx.fillText(value, x, 418, 270);
  });
  if (!project.metrics.length) {
    ctx.font = '24px monospace';
    ctx.fillStyle = '#aaa79f';
    ctx.fillText('RESEARCH & DEVELOPMENT', 52, 430);
  }
  const map = new CanvasTexture(canvas);
  map.colorSpace = SRGBColorSpace;
  return map;
}

function useVideoTexture(src?: string) {
  const [state, setState] = useState<{ src: string; map: VideoTexture }>();
  useEffect(() => {
    if (!src) return;
    const video = document.createElement('video');
    video.muted = true;
    video.defaultMuted = true;
    video.loop = true;
    video.playsInline = true;
    video.preload = 'auto';
    video.src = src;
    const map = new VideoTexture(video);
    map.colorSpace = SRGBColorSpace;
    let active = true;
    const onPlaying = () => { if (active) setState({ src, map }); };
    const onError = () => { if (active) setState(undefined); };
    video.addEventListener('playing', onPlaying);
    video.addEventListener('error', onError);
    video.play().catch(onError);
    return () => {
      active = false;
      setState(undefined);
      video.removeEventListener('playing', onPlaying);
      video.removeEventListener('error', onError);
      video.pause();
      video.removeAttribute('src');
      video.load();
      map.dispose();
    };
  }, [src]);
  return state?.src === src ? state?.map : undefined;
}

export function Display({ project, index, src }: { project: Project; index: number; src?: string }) {
  const still = useMemo(() => poster(project, index), [project, index]);
  useEffect(() => () => still.dispose(), [still]);
  const video = useVideoTexture(src);
  return <mesh position-z={.131}>
    <planeGeometry args={[4.12, 4.12 * 9 / 16]} />
    <meshBasicMaterial map={video ?? still} toneMapped={false} />
  </mesh>;
}
