import { createContext, useContext, useEffect, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Edges, RoundedBox } from '@react-three/drei';
import { Color, MathUtils, type Group, type MeshStandardMaterial } from 'three';
import { gsap } from 'gsap';
import { scrollState } from '../../stores/scrollState';
import { projects, type ProjectIndex } from '../../data/projects';
import AvatarSlot from './AvatarSlot';
import { Display, Shadow } from './Display';

interface Props {
  blueprint: boolean;
  index: ProjectIndex;
  select: (index: ProjectIndex) => void;
  hasAvatar: boolean;
  onLost: () => void;
}

const Blueprint = createContext(false);
const paint = {
  clay: [new Color('#eae9e2'), new Color('#29323c')],
  graphite: [new Color('#35393d'), new Color('#151c24')],
  steel: [new Color('#93999b'), new Color('#45505d')],
  accent: [new Color('#d96b27'), new Color('#e87a35')],
};
type Triple = [number,number,number];

function Block({at, size, finish='clay', radius=.04}: {
  at: Triple; size: Triple; finish?: keyof typeof paint; radius?: number;
}) {
  const blueprint = useContext(Blueprint);
  const material = useRef<MeshStandardMaterial>(null!);
  const colors = paint[finish];
  useFrame((_, dt) => {
    material.current.color.lerp(colors[blueprint ? 1 : 0], 1-Math.exp(-9*dt));
  });
  return <group position={at}>
    <RoundedBox args={size} radius={radius} smoothness={2} castShadow receiveShadow>
      <meshStandardMaterial ref={material} color={colors[0]} roughness={.72} metalness={finish==='steel' ? .55 : .08}/>
    </RoundedBox>
    {blueprint && <mesh>
      <boxGeometry args={size}/>
      <meshBasicMaterial visible={false} />
      <Edges color={finish==='accent' ? '#e87a35' : '#92a5b5'} />
    </mesh>}
  </group>;
}

function Cartridge({slot, index, select}: Pick<Props,'index'|'select'> & {slot: ProjectIndex}) {
  const cartridge = useRef<Group>(null!);
  const active = slot===index;
  const rack = slot < index ? slot : slot-1;
  const homeX = active ? -.64 : 1.62 + rack*1.02;
  useFrame(({clock},dt) => {
    const item = cartridge.current;
    const t = scrollState.workbenchProgress;
    const dock = MathUtils.smoothstep(t,.48,1);
    const lift = Math.abs(homeX-item.position.x);
    const hover = .05*Math.sin(clock.elapsedTime*1.6 + slot*2);
    const y = active ? -.12 - .46*dock + (1-dock)*hover : -.02 + hover;
    // Clear the dock before sliding across to the other bay.
    item.position.y = MathUtils.damp(item.position.y, y+Math.min(lift,.78), 9,dt);
    item.position.x = MathUtils.damp(item.position.x,homeX,6,dt);
    item.position.z = MathUtils.damp(item.position.z,active ? 1.09 : .16,7,dt);
    item.rotation.y = MathUtils.damp(item.rotation.y,active ? .04 : -.19,6,dt);
  });
  return <group ref={cartridge} position={[slot===0 ? -.64 : slot+.62,0,.16]}
    onClick={event => { event.stopPropagation(); select(slot); }}>
    <Block at={[0,0,0]} size={[.84,1.16,.22]} radius={.065} finish={active?'accent':'steel'} />
    <group position-y={.115}><Display index={slot} label /></group>
    <Block at={[0,-.415,.112]} size={[.55,.10,.012]} radius={.005} finish="graphite" />
    {Array.from({length:7},(_,i) =>
      <mesh key={i} position={[(i-3)*.072,-.415,.122]}>
        <boxGeometry args={[.038,.078,.01]} />
        <meshBasicMaterial color="#d4b17d" />
      </mesh>)}
  </group>;
}

// R3F advances on the same clock as Lenis and sleeps offscreen.
function Driver({ onLost }: Pick<Props,'onLost'>) {
  const advance = useThree(state=>state.advance);
  const canvas = useThree(state=>state.gl.domElement);
  useEffect(() => {
    const fine = matchMedia('(hover:hover) and (pointer:fine)');
    const pointer = scrollState.pointer;
    function move(e: PointerEvent) {
      if (!fine.matches || e.pointerType==='touch') return;
      const rect = canvas.getBoundingClientRect();
      pointer.x = (e.clientX-rect.left)*2/rect.width-1;
      pointer.y = 1-(e.clientY-rect.top)*2/rect.height;
    }
    function reset() { pointer.x=pointer.y=0; }
    const tick = (time:number) => advance(time,false);
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) gsap.ticker.add(tick);
      else gsap.ticker.remove(tick);
    });
    observer.observe(canvas);
    canvas.addEventListener('pointermove',move);
    canvas.addEventListener('pointerleave',reset);
    canvas.addEventListener('webglcontextlost',onLost);
    return () => {
      observer.disconnect();
      gsap.ticker.remove(tick);
      canvas.removeEventListener('pointermove',move);
      canvas.removeEventListener('pointerleave',reset);
      canvas.removeEventListener('webglcontextlost',onLost);
      reset();
    };
  }, [advance,canvas,onLost]);
  useFrame(({camera,size},dt) => {
    const {workbenchProgress:t,projectsProgress:p,pointer} = scrollState;
    const angle = .42 - t*.32 - p*.4 + pointer.x*.045;
    const distance = Math.max(9.4,14.6*size.height/size.width) + (1-t)*2;
    const damp = (a:number,b:number) => MathUtils.damp(a,b,6,dt);
    camera.position.x = damp(camera.position.x,Math.sin(angle)*distance);
    camera.position.y = damp(camera.position.y,distance*(.42-t*.17+pointer.y*.04));
    camera.position.z = damp(camera.position.z,Math.cos(angle)*distance);
    camera.lookAt(0,-.02,0);
  });
  return null;
}

export default function Workbench({ blueprint,index,select,hasAvatar,onLost }: Props) {
  const [mobile,setMobile] = useState(() => matchMedia('(max-width: 768px)').matches);
  useEffect(() => {
    const media = matchMedia('(max-width: 768px)');
    const resize = () => setMobile(media.matches);
    media.addEventListener('change',resize);
    return () => media.removeEventListener('change',resize);
  },[]);
  return <Canvas frameloop="never" gl={{alpha:true,antialias:true}} shadows="percentage"
    dpr={[1,mobile ? 1.25 : 1.5]} camera={{position:[4.4,4.6,10],fov:32}}>
    <Driver onLost={onLost} />
    <hemisphereLight intensity={1.65} color="#ffffff" groundColor="#a5a09a" />
    <directionalLight position={[-4,7,4]} intensity={2.25} castShadow
      shadow-mapSize={[1024,1024]} shadow-normalBias={.018} />
    <directionalLight position={[4,3,-4]} intensity={1.2} />
    <Blueprint.Provider value={blueprint}>
      <Shadow />
      <Block at={[0,-1.41,0]} size={[6.35,.18,2.92]} finish="graphite" />
      <Block at={[0,-1.20,0]} size={[6.72,.34,3.3]} radius={.1} />
      <Block at={[-.65,-.96,-.58]} size={[1.86,.14,1.1]} finish="steel" />
      <Block at={[-.65,-.51,-.66]} size={[.48,1,.24]} finish="graphite" />
      <group position={[-.65,.92,-.54]} rotation-x={-.13}>
        <Block at={[0,0,0]} size={[3.88,2.17,.28]} radius={.09} finish="graphite" />
        <Display index={index} />
      </group>
      <Block at={[-.64,-.895,1.09]} size={[1.65,.27,.77]} finish="graphite" />
      <Block at={[-.64,-.755,1.09]} size={[1.1,.02,.32]} radius={.009} finish="accent" />
      <Block at={[2.12,-.83,.16]} size={[2.15,.4,1.1]} finish="steel" />
      {[1.62,2.64].map(x=><Block key={x} at={[x,-.625,.16]} size={[.9,.022,.29]} radius={.01} finish="graphite" />)}
      <group position={[-2.73,-1.03,.68]}><AvatarSlot hasAvatar={hasAvatar} /></group>
      {projects.map((project,i)=><Cartridge key={project.title} slot={i as ProjectIndex} {...{index,select}} />)}
    </Blueprint.Provider>
  </Canvas>;
}
