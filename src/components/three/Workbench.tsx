import { useEffect, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { RoundedBox } from '@react-three/drei';
import { MathUtils, Vector3, type Group } from 'three';
import { gsap } from 'gsap';
import { scrollState } from '../../stores/scrollState';
import { previewUrl, projects } from '../../data/projects';
import AvatarSlot from './AvatarSlot';
import { Display } from './Display';

interface Props {
  index: number;
  inGallery: boolean;
  hasAvatar: boolean;
  previews: string[];
  select: (index: number) => void;
  onLost: () => void;
}

type Vector = [number, number, number];
const spacing = 10;

function Slab({ position, size, color }: { position: Vector; size: Vector; color: string }) {
  return <RoundedBox args={size} position={position} radius={.055} smoothness={2} castShadow receiveShadow>
    <meshStandardMaterial color={color} roughness={.66} />
  </RoundedBox>;
}

function Screen({ index, src }: { index: number; src?: string }) {
  return <group>
    <Slab position={[0, 0, 0]} size={[4.34, 2.55, .25]} color="#282c2c" />
    <Display project={projects[index]} index={index} src={src} />
    <mesh position={[1.96, -1.21, .132]}>
      <planeGeometry args={[.065, .018]} />
      <meshBasicMaterial color="#eda275" />
    </mesh>
  </group>;
}

function Bench({ index, src, hasAvatar }: { index: number; src?: string; hasAvatar: boolean }) {
  const monitor = useRef<Group>(null!);
  useFrame(() => {
    const assemble = MathUtils.smoothstep(scrollState.workbenchProgress, .13, .7);
    monitor.current.position.y = 1.7 + (1 - assemble) * .86;
    monitor.current.position.z = -1.25 + (1 - assemble) * .8;
    monitor.current.rotation.x = -.13 - (1 - assemble) * .32;
  });
  return <group>
    <Slab position={[0, -.25, .32]} size={[7.05, .5, 3.75]} color="#b9b2a6" />
    <Slab position={[0, -.56, .32]} size={[6.72, .15, 3.48]} color="#6f6d64" />
    <Slab position={[.72, .45, -1.09]} size={[.32, .94, .37]} color="#6e706a" />
    <group ref={monitor} position={[.72, 1.7, -1.25]}><Screen index={index} src={src} /></group>
    <Slab position={[.72, .04, .83]} size={[2.5, .08, .76]} color="#333733" />
    {[0, 1, 2].map(row => <mesh key={row} position={[.72, .084, .63 + row * .2]}>
      <boxGeometry args={[2.13, .006, .015]} />
      <meshBasicMaterial color="#858279" />
    </mesh>)}
    <group position={[-2.02, .22, .38]}><AvatarSlot hasAvatar={hasAvatar} /></group>
  </group>;
}

function Exhibit({ index, active, src, select }: { index: number; active: boolean; src?: string; select: Props['select'] }) {
  const side = index % 2 ? -1 : 1;
  return <group position={[side * 1.3, 0, -(index + 1) * spacing]}>
    <Slab position={[0, -.24, 0]} size={[6.6, .62, 3.3]} color={index % 2 ? '#a8a291' : '#c6bfb1'} />
    <Slab position={[0, .62, -1.14]} size={[.3, 1.32, .32]} color="#7b7b71" />
    <group position={[0, 1.95, -.8]} rotation={[-.1, -side * .14, 0]}
      onClick={event => { event.stopPropagation(); select(index); }}>
      <Screen index={index} src={src} />
    </group>
    <mesh position={[side * 2.9, .09, .17]} rotation-x={-Math.PI / 2}>
      <planeGeometry args={[.035, 2.8]} />
      <meshBasicMaterial color={active ? '#e5986b' : '#6f6c61'} />
    </mesh>
    <Slab position={[side * 3.3, 1.52, -1.57]} size={[.38, 4.1, .68]} color="#54564f" />
    <mesh position={[side * 3.08, 1.53, -1.22]}>
      <boxGeometry args={[.018, 3.4, .024]} />
      <meshBasicMaterial color="#ab987e" />
    </mesh>
  </group>;
}

interface Shot { from: Vector; at: Vector }
const intro: Shot[] = [
  { from: [7.9, 5.6, 12.1], at: [0, .4, -.5] },
  { from: [-3.65, 2.75, 7.8], at: [-.72, 1.05, -.22] },
  { from: [2.25, 2.45, 6.1], at: [.62, 1.44, -.83] },
];
const focus = (index: number): Shot => {
  const side = index % 2 ? -1 : 1;
  const depth = -(index + 1) * spacing;
  return { from: [side * 2.82, 2.65, depth + 6.8], at: [side * 1.22, 1.47, depth - .4] };
};

function Camera({ onLost }: Pick<Props, 'onLost'>) {
  const advance = useThree(state => state.advance);
  const canvas = useThree(state => state.gl.domElement);
  const aim = useRef(new Vector3(0, 1, 0));
  const goal = useRef(new Vector3());
  const target = useRef(new Vector3());
  const initialized = useRef(false);
  useEffect(() => {
    const fine = matchMedia('(hover: hover) and (pointer: fine)');
    const pointer = scrollState.pointer;
    function move(event: PointerEvent) {
      if (!fine.matches || event.pointerType === 'touch') return;
      const rect = canvas.getBoundingClientRect();
      pointer.x = (event.clientX - rect.left) * 2 / rect.width - 1;
      pointer.y = 1 - (event.clientY - rect.top) * 2 / rect.height;
    }
    function reset() { pointer.x = pointer.y = 0; }
    const tick = (time: number) => advance(time, false);
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) gsap.ticker.add(tick);
      else gsap.ticker.remove(tick);
    });
    observer.observe(canvas);
    canvas.addEventListener('pointermove', move);
    canvas.addEventListener('pointerleave', reset);
    canvas.addEventListener('webglcontextlost', onLost);
    return () => {
      observer.disconnect();
      gsap.ticker.remove(tick);
      canvas.removeEventListener('pointermove', move);
      canvas.removeEventListener('pointerleave', reset);
      canvas.removeEventListener('webglcontextlost', onLost);
      reset();
    };
  }, [advance, canvas, onLost]);

  useFrame(({ camera, size }, delta) => {
    const { workbenchProgress, galleryPosition, pointer, exitProgress } = scrollState;
    let a: Shot;
    let b: Shot;
    let t: number;
    let lift = 0;
    if (workbenchProgress < .76) {
      const first = workbenchProgress < .37;
      a = first ? intro[0] : intro[1];
      b = first ? intro[1] : intro[2];
      t = first ? MathUtils.smoothstep(workbenchProgress, 0, .37)
        : MathUtils.smoothstep(workbenchProgress, .43, .76);
    } else if (workbenchProgress < 1) {
      a = intro[2];
      b = focus(0);
      t = MathUtils.smoothstep(workbenchProgress, .79, 1);
      lift = Math.sin(t * Math.PI) * 2;
    } else {
      const index = Math.min(projects.length - 1, Math.floor(galleryPosition));
      a = focus(index);
      b = focus(Math.min(index + 1, projects.length - 1));
      t = galleryPosition - index;
      lift = Math.sin(t * Math.PI) * 2.7;
    }
    const lerp = MathUtils.lerp;
    const aspect = size.width / size.height;
    const viewOffset = Math.min(1.45, Math.max(0, 1.26 - aspect) * 3);
    if ('fov' in camera && typeof camera.fov === 'number') {
      const lens = MathUtils.clamp(39 + (1.36 - aspect) * 24, 39, 57);
      if (Math.abs(lens - camera.fov) > .01) {
        camera.fov = lens;
        camera.updateProjectionMatrix();
      }
    }
    const exit = MathUtils.smoothstep(exitProgress, .1, 1);
    goal.current.set(
      lerp(a.from[0], b.from[0], t) + pointer.x * .24 - lift * .72,
      lerp(a.from[1], b.from[1], t) + pointer.y * .13 + lift + exit * 3.0,
      lerp(a.from[2], b.from[2], t) + viewOffset + lift * .44 + exit * .65,
    );
    target.current.set(
      lerp(a.at[0], b.at[0], t),
      lerp(a.at[1], b.at[1], t),
      lerp(a.at[2], b.at[2], t),
    );
    const strength = initialized.current ? 1 - Math.exp(-7 * Math.min(.1, delta)) : 1;
    initialized.current = true;
    camera.position.lerp(goal.current, strength);
    aim.current.lerp(target.current, strength);
    camera.lookAt(aim.current);
  });
  return null;
}

export default function Workbench({ index, inGallery, hasAvatar, previews, select, onLost }: Props) {
  const [visible, setVisible] = useState(false);
  const host = useRef<HTMLDivElement>(null);
  const mobile = matchMedia('(max-width: 768px)').matches;
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    if (host.current) observer.observe(host.current);
    const onVisibility = () => { if (document.hidden) setVisible(false); else if (host.current) {
      const rect = host.current.getBoundingClientRect();
      setVisible(rect.top < innerHeight && rect.bottom > 0);
    } };
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      observer.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, []);
  const project = projects[index];
  const src = visible && previews.includes(project.id) ? previewUrl(project) : undefined;

  return <div className="canvas-host" ref={host}>
    <Canvas frameloop="never" gl={{ alpha: true, antialias: true }}
      dpr={[1, mobile ? 1.25 : 1.5]} camera={{ position: intro[0].from, fov: 39, far: spacing * (projects.length + 4) }}>
      <Camera onLost={onLost} />
      <fog attach="fog" args={['#272824', 12, 38]} />
      <hemisphereLight args={['#f5e7d7', '#777a75', 2.35]} />
      <directionalLight position={[2, 7, 3]} intensity={2.2} />
      <mesh rotation-x={-Math.PI / 2} position={[0, -.64, -spacing * projects.length / 2]}>
        <planeGeometry args={[84, spacing * (projects.length + 4)]} />
        <meshStandardMaterial color="#3e4039" roughness={.96} />
      </mesh>
      {[-4.4, 4.4].map(x => <mesh key={x} rotation-x={-Math.PI / 2} position={[x, -.626, -spacing * projects.length / 2]}>
        <planeGeometry args={[.028, spacing * (projects.length + 1)]} />
        <meshBasicMaterial color="#a27f66" />
      </mesh>)}
      {!inGallery && <Bench index={index} src={src} hasAvatar={hasAvatar} />}
      {projects.map(({ id }, i) => Math.abs(i - index) <= 2 &&
        <Exhibit key={id} index={i} active={i === index} src={inGallery && i === index ? src : undefined} select={select} />)}
    </Canvas>
  </div>;
}
