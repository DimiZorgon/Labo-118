import { useLayoutEffect, useMemo, useRef } from 'react';
import { useFrame, type ThreeEvent } from '@react-three/fiber';
import * as THREE from 'three';
import { ATOM_BY_Z } from '../../data/atoms';
import type { ActiveTool } from '../../types/chemistry';
import { getContrastTextColor } from '../../utils/colorContrast';

// Shared geometry & sprite texture cache for lightweight 60fps rendering
const unitSphereGeo = new THREE.SphereGeometry(1, 24, 24);
const outlineSphereGeo = new THREE.SphereGeometry(1, 20, 20);
const spriteTextureCache = new Map<string, THREE.CanvasTexture>();

function getSymbolSpriteTexture(symbol: string, bgColor: string): THREE.CanvasTexture {
  const key = `${symbol}|${bgColor}`;
  const cached = spriteTextureCache.get(key);
  if (cached) return cached;

  const size = 192;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, size, size);

  const textColor = getContrastTextColor(bgColor);
  const strokeColor = textColor === '#ffffff' ? '#18181b' : '#ffffff';

  ctx.font = `800 ${symbol.length > 1 ? 82 : 96}px "Fredoka", "Plus Jakarta Sans", sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round';
  ctx.lineWidth = 14;
  ctx.strokeStyle = strokeColor;
  ctx.strokeText(symbol, size / 2, size / 2 + 4);
  ctx.fillStyle = textColor;
  ctx.fillText(symbol, size / 2, size / 2 + 4);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  spriteTextureCache.set(key, texture);
  return texture;
}

interface AtomMeshProps {
  id: string;
  atomicNumber: number;
  symbol: string;
  targetPosition: [number, number, number];
  isLinkSource?: boolean;
  isSnapTarget?: boolean;
  isDragged?: boolean;
  openPorts?: number;
  showPortHint?: boolean;
  activeTool?: ActiveTool;
  interactive?: boolean;
  onAtomClick?: (id: string, e: ThreeEvent<MouseEvent>) => void;
  onAtomContextMenu?: (id: string, e: ThreeEvent<MouseEvent>) => void;
  onAtomPointerDown?: (id: string, e: ThreeEvent<PointerEvent>) => void;
}

export function AtomMesh({
  id,
  atomicNumber,
  symbol,
  targetPosition,
  isLinkSource = false,
  isSnapTarget = false,
  isDragged = false,
  openPorts = 0,
  showPortHint = false,
  activeTool = 'place',
  interactive = true,
  onAtomClick,
  onAtomContextMenu,
  onAtomPointerDown,
}: AtomMeshProps) {
  const groupRef = useRef<THREE.Group>(null);
  const spriteRef = useRef<THREE.Sprite>(null);
  const posRef = useRef(new THREE.Vector3(...targetPosition));
  const targetRef = useRef(targetPosition);
  targetRef.current = targetPosition;
  const toCameraVec = useMemo(() => new THREE.Vector3(), []);

  const atom = ATOM_BY_Z.get(atomicNumber);
  const color = atom?.cpk_color ?? '#94a3b8';
  const radius = atom?.radius_visual ?? 0.5;

  const spriteTexture = useMemo(() => getSymbolSpriteTexture(symbol, color), [symbol, color]);

  // Set exact starting position synchronously on mount without fighting useFrame lerp on updates
  useLayoutEffect(() => {
    const grp = groupRef.current;
    if (!grp) return;
    posRef.current.set(targetRef.current[0], targetRef.current[1], targetRef.current[2]);
    grp.position.copy(posRef.current);
  }, []);

  // Smooth VSEPR lerp toward target position + camera-facing front offset for depth-tested symbol
  useFrame((state, delta) => {
    const grp = groupRef.current;
    if (!grp) return;
    const target = targetRef.current;
    const alpha = isDragged ? 1 : Math.min(1, delta * 12);
    posRef.current.x = THREE.MathUtils.lerp(posRef.current.x, target[0], alpha);
    posRef.current.y = THREE.MathUtils.lerp(posRef.current.y, target[1], alpha);
    posRef.current.z = THREE.MathUtils.lerp(posRef.current.z, target[2], alpha);
    grp.position.copy(posRef.current);

    // Offset symbol sprite onto the front face of this sphere toward the camera
    // so depthTest=true keeps foreground atoms occluding background labels cleanly.
    const spr = spriteRef.current;
    if (spr) {
      toCameraVec.subVectors(state.camera.position, posRef.current);
      if (toCameraVec.lengthSq() > 1e-6) {
        toCameraVec.normalize().multiplyScalar(radius * 1.09);
        spr.position.copy(toCameraVec);
      }
    }
  });

  const outlineColor = isDragged
    ? '#f59e0b'
    : isLinkSource
      ? '#2563eb'
      : isSnapTarget
        ? '#10b981'
        : activeTool === 'erase'
          ? '#e11d48'
          : activeTool === 'move'
            ? '#0284c7'
            : '#18181b';

  const outlineScale = isDragged || isLinkSource || isSnapTarget ? radius * 1.16 : radius * 1.075;
  const needsHitSphere = interactive && radius < 0.56;

  const pointerHandlers = interactive
    ? {
        onClick: onAtomClick
          ? (e: ThreeEvent<MouseEvent>) => {
              e.stopPropagation();
              onAtomClick(id, e);
            }
          : undefined,
        onContextMenu: onAtomContextMenu
          ? (e: ThreeEvent<MouseEvent>) => {
              e.stopPropagation();
              e.nativeEvent.preventDefault();
              onAtomContextMenu(id, e);
            }
          : undefined,
        onPointerDown: onAtomPointerDown
          ? (e: ThreeEvent<PointerEvent>) => {
              e.stopPropagation();
              onAtomPointerDown(id, e);
            }
          : undefined,
      }
    : {};

  return (
    <group ref={groupRef}>
      {/* Zone de frappe tactile élargie pour les petits atomes (ex: H = 0.38) */}
      {needsHitSphere && (
        <mesh geometry={unitSphereGeo} scale={0.56} {...pointerHandlers}>
          <meshBasicMaterial transparent opacity={0} depthWrite={false} />
        </mesh>
      )}

      {/* Bille principale mate/stylisée CPK */}
      <mesh
        geometry={unitSphereGeo}
        scale={radius}
        {...(!needsHitSphere ? pointerHandlers : {})}
      >
        <meshStandardMaterial color={color} roughness={0.5} metalness={0.08} />
      </mesh>

      {/* Contour manga net (inverted hull ultra-léger) */}
      <mesh geometry={outlineSphereGeo} scale={outlineScale}>
        <meshBasicMaterial color={outlineColor} side={THREE.BackSide} />
      </mesh>

      {/* Aide visuelle ports libres (Mode Découverte Simplifié ou aimantation) */}
      {(showPortHint && openPorts > 0) || isSnapTarget ? (
        <mesh rotation={[Math.PI / 2, 0, 0]} scale={radius * 1.32}>
          <ringGeometry args={[0.92, 1.02, 28]} />
          <meshBasicMaterial
            color={isSnapTarget ? '#10b981' : '#3b82f6'}
            transparent
            opacity={isSnapTarget ? 0.85 : 0.35}
            side={THREE.DoubleSide}
          />
        </mesh>
      ) : null}

      {/* Symbole chimique haute netteté positionné devant sa propre sphère (occultation 3D correcte) */}
      <sprite ref={spriteRef} scale={[radius * 1.35, radius * 1.35, 1]}>
        <spriteMaterial map={spriteTexture} transparent depthTest depthWrite={false} />
      </sprite>
    </group>
  );
}
