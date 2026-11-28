import { useLayoutEffect, useMemo, useRef } from 'react';
import { useFrame, type ThreeEvent } from '@react-three/fiber';
import * as THREE from 'three';

const unitCylinderGeo = new THREE.CylinderGeometry(1, 1, 1, 12);
const upVec = new THREE.Vector3(0, 1, 0);

interface BondMeshProps {
  id: string;
  start: [number, number, number];
  end: [number, number, number];
  order: 1 | 2 | 3;
  interactive?: boolean;
  onBondClick?: (id: string, e: ThreeEvent<MouseEvent>) => void;
  onBondContextMenu?: (id: string, e: ThreeEvent<MouseEvent>) => void;
}

export function BondMesh({
  id,
  start,
  end,
  order,
  interactive = true,
  onBondClick,
  onBondContextMenu,
}: BondMeshProps) {
  const groupRef = useRef<THREE.Group>(null);
  const curStart = useRef(new THREE.Vector3(...start));
  const curEnd = useRef(new THREE.Vector3(...end));
  const targetStartRef = useRef(start);
  const targetEndRef = useRef(end);
  targetStartRef.current = start;
  targetEndRef.current = end;

  const offsets = useMemo<[number, number][]>(() => {
    if (order === 1) return [[0, 0]];
    if (order === 2)
      return [
        [-0.085, 0],
        [0.085, 0],
      ];
    return [
      [-0.105, -0.05],
      [0.105, -0.05],
      [0, 0.095],
    ];
  }, [order]);

  const radius = order === 1 ? 0.072 : order === 2 ? 0.052 : 0.044;

  const dir = useMemo(() => new THREE.Vector3(), []);
  const mid = useMemo(() => new THREE.Vector3(), []);
  const quat = useMemo(() => new THREE.Quaternion(), []);

  const syncTransform = () => {
    const grp = groupRef.current;
    if (!grp) return;
    dir.subVectors(curEnd.current, curStart.current);
    const length = Math.max(0.01, dir.length());
    mid.addVectors(curStart.current, curEnd.current).multiplyScalar(0.5);
    dir.normalize();
    quat.setFromUnitVectors(upVec, dir);

    grp.position.copy(mid);
    grp.quaternion.copy(quat);
    grp.scale.set(1, length, 1);
  };

  // Position synchronously on mount so bonds never flash at [0,0,0] for 1 frame
  useLayoutEffect(() => {
    curStart.current.set(...targetStartRef.current);
    curEnd.current.set(...targetEndRef.current);
    syncTransform();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useFrame((_, delta) => {
    const alpha = Math.min(1, delta * 12);
    const s = targetStartRef.current;
    const e = targetEndRef.current;
    curStart.current.x = THREE.MathUtils.lerp(curStart.current.x, s[0], alpha);
    curStart.current.y = THREE.MathUtils.lerp(curStart.current.y, s[1], alpha);
    curStart.current.z = THREE.MathUtils.lerp(curStart.current.z, s[2], alpha);
    curEnd.current.x = THREE.MathUtils.lerp(curEnd.current.x, e[0], alpha);
    curEnd.current.y = THREE.MathUtils.lerp(curEnd.current.y, e[1], alpha);
    curEnd.current.z = THREE.MathUtils.lerp(curEnd.current.z, e[2], alpha);
    syncTransform();
  });

  return (
    <group ref={groupRef}>
      {interactive && (onBondClick || onBondContextMenu) && (
        <mesh
          geometry={unitCylinderGeo}
          scale={[0.22, 1, 0.22]}
          onClick={
            onBondClick
              ? (e) => {
                  e.stopPropagation();
                  onBondClick(id, e);
                }
              : undefined
          }
          onContextMenu={
            onBondContextMenu
              ? (e) => {
                  e.stopPropagation();
                  e.nativeEvent.preventDefault();
                  onBondContextMenu(id, e);
                }
              : undefined
          }
        >
          <meshBasicMaterial transparent opacity={0} depthWrite={false} />
        </mesh>
      )}
      {offsets.map(([ox, oz], idx) => (
        <group key={idx} position={[ox, 0, oz]}>
          {/* Bâtonnet clair */}
          <mesh geometry={unitCylinderGeo} scale={[radius, 1, radius]}>
            <meshStandardMaterial color="#e2e8f0" roughness={0.45} metalness={0.1} />
          </mesh>
          {/* Contour encre noire net */}
          <mesh geometry={unitCylinderGeo} scale={[radius * 1.28, 1.005, radius * 1.28]}>
            <meshBasicMaterial color="#18181b" side={THREE.BackSide} />
          </mesh>
        </group>
      ))}
    </group>
  );
}
