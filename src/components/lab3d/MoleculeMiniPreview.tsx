import { useMemo } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import { useViewport } from '../../hooks/useViewport';
import { parseRawMoleculeGraph } from '../../engine/chemistry';
import { solveMoleculeGeometry3D } from '../../engine/geometry3d';
import { getMoleculeName, t } from '../../i18n';
import { useGameStore } from '../../store/useGameStore';
import type { GraphNode, MoleculeDefinition } from '../../types/chemistry';
import { AtomMesh } from './AtomMesh';
import { BondMesh } from './BondMesh';
import { WebGLErrorBoundary } from '../ui/WebGLErrorBoundary';

interface MoleculeMiniPreviewProps {
  molecule: MoleculeDefinition;
  heightClass?: string;
  accessibleLabel?: string;
  ariaLabel?: string;
  hideLabel?: boolean;
}

export function MoleculeMiniPreview({
  molecule,
  heightClass,
  accessibleLabel,
  ariaLabel,
  hideLabel = false,
}: MoleculeMiniPreviewProps) {
  const locale = useGameStore((s) => s.locale);
  const { isShortLandscape } = useViewport();
  const resolvedHeightClass = isShortLandscape ? 'h-28' : (heightClass ?? 'h-44 sm:h-52');
  const resolvedAriaLabel =
    ariaLabel ??
    accessibleLabel ??
    (hideLabel
      ? t('quiz.previewAria', undefined, locale)
      : `3D: ${getMoleculeName(molecule, locale)}`);
  const { nodes, edges, cameraDist } = useMemo(() => {
    const parsed = parseRawMoleculeGraph(molecule.graph_json, molecule.charge);
    const initial: GraphNode[] = parsed.nodes.map((n) => ({
      ...n,
      position: [0, 0, 0],
    }));
    const solved = solveMoleculeGeometry3D(initial, parsed.edges, molecule.charge, 110);

    let maxRadius = 1.4;
    for (const nd of solved) {
      const r = Math.hypot(nd.position[0], nd.position[1], nd.position[2]) + 0.6;
      if (r > maxRadius) maxRadius = r;
    }
    return {
      nodes: solved,
      edges: parsed.edges,
      cameraDist: Math.max(3.6, maxRadius * 2.35),
    };
  }, [molecule]);

  const nodeMap = useMemo(() => new Map(nodes.map((n) => [n.id, n])), [nodes]);

  return (
    <div
      className={`relative w-full shrink-0 overflow-hidden rounded-xl border-2 border-zinc-900 notebook-paper ${resolvedHeightClass}`}
      aria-label={resolvedAriaLabel}
    >
      <WebGLErrorBoundary compact>
        <Canvas camera={{ position: [0, 1.1, cameraDist], fov: 42 }} dpr={[1, 2]} gl={{ alpha: true, antialias: true }}>
          <ambientLight intensity={1.2} />
          <directionalLight position={[5, 8, 6]} intensity={1.1} />
          <directionalLight position={[-5, -4, -5]} intensity={0.45} />

          {nodes.map((n) => (
            <AtomMesh
              key={n.id}
              id={n.id}
              atomicNumber={n.atomicNumber}
              symbol={n.symbol}
              targetPosition={n.position}
              interactive={false}
            />
          ))}

          {edges.map((e) => {
            const a = nodeMap.get(e.source);
            const b = nodeMap.get(e.target);
            if (!a || !b) return null;
            return (
              <BondMesh
                key={e.id}
                id={e.id}
                start={a.position}
                end={b.position}
                order={e.order}
                interactive={false}
              />
            );
          })}

          <OrbitControls autoRotate autoRotateSpeed={1.4} enablePan={false} minDistance={2.2} maxDistance={16} />
        </Canvas>
      </WebGLErrorBoundary>
      <span className="pointer-events-none absolute right-2 bottom-1.5 rounded bg-white/85 px-1.5 py-0.5 text-[10px] font-semibold text-zinc-600">
        {t('codex.rotate3d', undefined, locale)}
      </span>
    </div>
  );
}
