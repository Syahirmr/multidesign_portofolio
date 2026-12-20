import { Suspense } from 'react';
import { Edges, useGLTF } from '@react-three/drei';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js';
import { Boundary } from './Boundary';

function Avatar() {
  const { scene } = useGLTF('/models/avatar.glb', false, false, loader => {
    const decoder = new DRACOLoader().setDecoderPath('/draco/');
    loader.setDRACOLoader(decoder);
  });
  return <primitive object={scene} />;
}

export default function AvatarSlot({ hasAvatar }: { hasAvatar: boolean }) {
  const marker = <group>
    <mesh position={[0,.03,0]}>
      <cylinderGeometry args={[.39,.41,.06,48]} />
      <meshStandardMaterial color="#373c42" />
      <Edges color="#a1a6aa" />
    </mesh>
    {[0,Math.PI/2].map(angle =>
      <mesh key={angle} rotation-y={angle} position={[0,.064,0]}>
        <boxGeometry args={[.56,.006,.018]} />
        <meshBasicMaterial color="#e87a35" />
      </mesh>)}
  </group>;
  return hasAvatar ? <Boundary fallback={marker}>
    <Suspense fallback={marker}><Avatar /></Suspense>
  </Boundary> : marker;
}
