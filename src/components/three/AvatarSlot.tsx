import { Suspense, useEffect, useMemo } from 'react';
import { useAnimations, useGLTF } from '@react-three/drei';
import { Box3, Vector3 } from 'three';
import { clone } from 'three/examples/jsm/utils/SkeletonUtils.js';
import { Boundary } from './Boundary';

function Avatar() {
  const { scene, animations } = useGLTF('/models/avatar.glb', '/draco/');
  const model = useMemo(() => {
    const object = clone(scene);
    const box = new Box3().setFromObject(object);
    const size = box.getSize(new Vector3());
    const center = box.getCenter(new Vector3());
    return { object, scale: 2.48 / Math.max(size.x, size.y, size.z, .001), center, floor: box.min.y };
  }, [scene]);
  const { actions, names } = useAnimations(animations, model.object);
  useEffect(() => {
    const clip = names.find(name => /idle/i.test(name));
    const action = clip && actions[clip];
    if (!action) return;
    action.reset().play();
    return () => { action.stop(); };
  }, [actions, names]);
  return <group scale={model.scale}>
    <group position={[-model.center.x, -model.floor, -model.center.z]}>
      <primitive object={model.object} />
    </group>
  </group>;
}

function Marker() {
  return <group position-y={.012}>
    <mesh rotation-x={-Math.PI / 2}>
      <ringGeometry args={[.31, .325, 64]} />
      <meshBasicMaterial color="#f4ab81" />
    </mesh>
    {[0, Math.PI / 2].map(angle => <mesh key={angle} rotation-y={angle}>
      <boxGeometry args={[.9, .006, .012]} />
      <meshBasicMaterial color="#978c82" />
    </mesh>)}
  </group>;
}

export default function AvatarSlot({ hasAvatar }: { hasAvatar: boolean }) {
  return <group>
    <mesh position-y={-.12}>
      <cylinderGeometry args={[.65, .68, .24, 48]} />
      <meshStandardMaterial color="#d4cac0" roughness={.65} />
    </mesh>
    {hasAvatar ? <Boundary fallback={<Marker />}>
      <Suspense fallback={<Marker />}><Avatar /></Suspense>
    </Boundary> : <Marker />}
  </group>;
}
