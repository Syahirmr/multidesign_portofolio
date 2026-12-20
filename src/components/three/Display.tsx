import { useEffect, useMemo } from 'react';
import { CanvasTexture, SRGBColorSpace } from 'three';
import { projects, type ProjectIndex } from '../../data/projects';

function surface(width: number, height: number) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  return canvas.getContext('2d')!;
}

// A single texture plane can accept a video texture when videoSrc is supplied.
function display(index: ProjectIndex, label: boolean) {
  const project = projects[index];
  const ctx = surface(label ? 384 : 1152, label ? 384 : 600);
  ctx.fillStyle = '#161b20';
  ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
  ctx.fillStyle = '#ed813a';
  if (label) {
    ctx.fillRect(30, 34, 324, 16);
    ctx.font = 'bold 196px Arial';
    ctx.fillStyle = '#f4f4f2';
    ctx.fillText('0'+(index+1), 25, 253);
    ctx.font = 'bold 38px monospace';
    ctx.fillText(['RAG','SYNC','APP'][index], 35, 340);
    for(let i=0;i<17;i++) ctx.fillRect(200+i*9,300,i%3===0?6:3,45);
  } else {
    ctx.fillRect(50, 50, 18, 18);
    ctx.font = 'bold 30px monospace';
    ctx.fillText('0'+(index+1)+' / '+project.category.toUpperCase(), 90, 70);
    ctx.fillStyle = '#f4f4f2';
    ctx.font = 'bold 72px Arial';
    ctx.fillText(project.title, 48, 171, 1050);
    for (let y=220;y<581;y+=32) {
      for(let x=48;x<1120;x+=32){
        ctx.fillStyle = '#41484e';
        ctx.fillRect(x,y,3,3);
      }
    }
    project.metrics.forEach(([key, value], i) => {
      const x = 52 + i*360;
      ctx.fillStyle = '#c8ccce';
      ctx.font = '30px monospace';
      ctx.fillText(key, x, 332, 312);
      ctx.fillStyle = i===0 ? '#ed813a' : '#f4f4f2';
      ctx.font = 'bold 62px Arial';
      ctx.fillText(value, x, 420, 313);
      ctx.fillRect(x,515,310,6);
    });
  }
  return ctx;
}

function texture(ctx: CanvasRenderingContext2D) {
  const map = new CanvasTexture(ctx.canvas);
  map.colorSpace = SRGBColorSpace;
  map.anisotropy = 4;
  return map;
}

export function Display({index, label=false}: {index: ProjectIndex; label?: boolean}) {
  const map = useMemo(() => texture(display(index, label)), [index,label]);
  useEffect(() => () => map.dispose(), [map]);
  return <mesh position-z={label ? .115 : .145}>
    <planeGeometry args={label ? [.66,.66] : [3.58,1.87]} />
    <meshBasicMaterial map={map} toneMapped={false} />
  </mesh>;
}

export function Shadow() {
  const map = useMemo(() => {
    const ctx = surface(256,256);
    const gradient = ctx.createRadialGradient(128,128,6,128,128,128);
    gradient.addColorStop(0,'rgba(10,12,13,.56)');
    gradient.addColorStop(.6,'rgba(10,12,13,.24)');
    gradient.addColorStop(1,'rgba(10,12,13,0)');
    ctx.fillStyle = gradient;
    ctx.fillRect(0,0,256,256);
    return texture(ctx);
  }, []);
  useEffect(() => () => map.dispose(), [map]);
  return <mesh rotation-x={-Math.PI/2} position={[0,-1.55,0]}>
    <planeGeometry args={[9.8,5.6]} />
    <meshBasicMaterial map={map} transparent depthWrite={false} />
  </mesh>;
}
