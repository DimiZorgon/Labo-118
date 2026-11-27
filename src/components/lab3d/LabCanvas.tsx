import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree, type ThreeEvent } from '@react-three/fiber';
import { Line, OrbitControls } from '@react-three/drei';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import * as THREE from 'three';
import { ATOM_BY_Z } from '../../data/atoms';
import { canAcceptMoreBonds, getRemainingBondPorts } from '../../engine/chemistry';
import { useGameStore } from '../../store/useGameStore';
import { AtomMesh } from './AtomMesh';
import { BondMesh } from './BondMesh';

const SNAP_RADIUS = 2.6;

interface GhostPreview {
  position: [number, number, number];
  snapTargetId: string | null;
  snapTargetPos: [number, number, number] | null;
  atomZ: number;
}

interface SceneBridgeApi {
  projectClientPoint: (clientX: number, clientY: number) => THREE.Vector3 | null;
  updateDragPreview: (clientX: number, clientY: number, atomZ: number) => void;
  clearDragPreview: () => void;
}

function findNearestSnappableNode(
  point: THREE.Vector3,
  incomingZ: number,
  nodes: ReturnType<typeof useGameStore.getState>['nodes'],
  edges: ReturnType<typeof useGameStore.getState>['edges'],
  difficultyMode: ReturnType<typeof useGameStore.getState>['difficultyMode'],
  charge: number,
  excludeNodeId?: string
) {
  const incomingAtom = ATOM_BY_Z.get(incomingZ);
  if (!incomingAtom || incomingAtom.is_noble_gas) {
    return { bestId: null, bestPos: null };
  }

  // When moving an existing node, check whether that node itself can still accept another bond
  if (
    excludeNodeId &&
    !canAcceptMoreBonds(excludeNodeId, nodes, edges, difficultyMode, charge)
  ) {
    return { bestId: null, bestPos: null };
  }

  let bestId: string | null = null;
  let bestPos: [number, number, number] | null = null;
  let bestDist = SNAP_RADIUS;

  for (const n of nodes) {
    if (n.id === excludeNodeId) continue;
    // Skip nodes already bonded to the dragged node
    if (
      excludeNodeId &&
      edges.some(
        (e) =>
          (e.source === excludeNodeId && e.target === n.id) ||
          (e.source === n.id && e.target === excludeNodeId)
      )
    ) {
      continue;
    }

    const d = Math.hypot(
      n.position[0] - point.x,
      n.position[1] - point.y,
      n.position[2] - point.z
    );
    if (d < bestDist && canAcceptMoreBonds(n.id, nodes, edges, difficultyMode, charge)) {
      bestDist = d;
      bestId = n.id;
      bestPos = n.position;
    }
  }
  return { bestId, bestPos };
}

function WorkbenchScene({
  draggingAtomZ,
  onSceneReady,
}: {
  draggingAtomZ: number | null;
  onSceneReady: (api: SceneBridgeApi) => void;
}) {
  const { camera, gl } = useThree();
  const controlsRef = useRef<OrbitControlsImpl>(null);
  const interactionPlaneRef = useRef<THREE.Mesh>(null);

  const nodes = useGameStore((s) => s.nodes);
  const edges = useGameStore((s) => s.edges);
  const charge = useGameStore((s) => s.charge);
  const selectedAtomZ = useGameStore((s) => s.selectedAtomZ);
  const activeTool = useGameStore((s) => s.activeTool);
  const difficultyMode = useGameStore((s) => s.difficultyMode);
  const linkSourceNodeId = useGameStore((s) => s.linkSourceNodeId);
  const cameraResetTrigger = useGameStore((s) => s.cameraResetTrigger);

  const addAtomAtPosition = useGameStore((s) => s.addAtomAtPosition);
  const bondNodes = useGameStore((s) => s.bondNodes);
  const removeAtom = useGameStore((s) => s.removeAtom);
  const removeEdge = useGameStore((s) => s.removeEdge);
  const beginAtomMove = useGameStore((s) => s.beginAtomMove);
  const moveAtomPosition = useGameStore((s) => s.moveAtomPosition);
  const finishAtomMove = useGameStore((s) => s.finishAtomMove);
  const setLinkSourceNodeId = useGameStore((s) => s.setLinkSourceNodeId);

  const [ghost, setGhost] = useState<GhostPreview | null>(null);
  const [draggedNodeId, setDraggedNodeId] = useState<string | null>(null);
  const [dragSnap, setDragSnap] = useState<{
    targetId: string;
    targetPos: [number, number, number];
  } | null>(null);

  const dragAnchorRef = useRef(new THREE.Vector3(0, 0, 0));
  const dragSnapRef = useRef<string | null>(null);
  const justDraggedRef = useRef(false);

  const dragPlane = useMemo(() => new THREE.Plane(new THREE.Vector3(0, 0, 1), 0), []);
  const raycaster = useMemo(() => new THREE.Raycaster(), []);
  const camDir = useMemo(() => new THREE.Vector3(), []);

  // Keep the invisible raycast plane ALWAYS aligned with the camera view so clicking/dragging
  // works smoothly at ANY 360° orbit angle (never edge-on to world XY!).
  useFrame(() => {
    const planeMesh = interactionPlaneRef.current;
    if (!planeMesh) return;
    planeMesh.quaternion.copy(camera.quaternion);
    if (draggedNodeId) {
      planeMesh.position.copy(dragAnchorRef.current);
    } else {
      planeMesh.position.set(0, 0, 0);
    }
  });

  const projectClientPoint = useCallback(
    (clientX: number, clientY: number) => {
      const rect = gl.domElement.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return null;
      const ndc = new THREE.Vector2(
        ((clientX - rect.left) / rect.width) * 2 - 1,
        -((clientY - rect.top) / rect.height) * 2 + 1
      );
      camera.getWorldDirection(camDir);
      dragPlane.setFromNormalAndCoplanarPoint(camDir, new THREE.Vector3(0, 0, 0));
      raycaster.setFromCamera(ndc, camera);
      const hit = new THREE.Vector3();
      return raycaster.ray.intersectPlane(dragPlane, hit) ? hit : null;
    },
    [camera, gl, camDir, dragPlane, raycaster]
  );

  // Expose projection + live drag-over preview bridge for HTML5 Drag & Drop from AtomDock
  useEffect(() => {
    onSceneReady({
      projectClientPoint,
      updateDragPreview: (clientX: number, clientY: number, atomZ: number) => {
        const hit = projectClientPoint(clientX, clientY);
        if (!hit) {
          setGhost(null);
          return;
        }
        const state = useGameStore.getState();
        const { bestId, bestPos } = findNearestSnappableNode(
          hit,
          atomZ,
          state.nodes,
          state.edges,
          state.difficultyMode,
          state.charge
        );
        setGhost({
          position: [hit.x, hit.y, hit.z],
          snapTargetId: bestId,
          snapTargetPos: bestPos,
          atomZ,
        });
      },
      clearDragPreview: () => setGhost(null),
    });
  }, [projectClientPoint, onSceneReady]);

  // Global pointerup / pointercancel guard so dragging an existing atom NEVER gets stuck
  // (even when releasing over another atom or outside the canvas)
  useEffect(() => {
    if (!draggedNodeId) return;
    const finishDrag = () => {
      const nodeId = draggedNodeId;
      const targetId = dragSnapRef.current;
      dragSnapRef.current = null;
      setDraggedNodeId(null);
      setDragSnap(null);
      justDraggedRef.current = true;
      window.setTimeout(() => {
        justDraggedRef.current = false;
      }, 60);
      finishAtomMove(nodeId, targetId);
    };
    window.addEventListener('pointerup', finishDrag);
    window.addEventListener('pointercancel', finishDrag);
    return () => {
      window.removeEventListener('pointerup', finishDrag);
      window.removeEventListener('pointercancel', finishDrag);
    };
  }, [draggedNodeId, finishAtomMove]);

  // Smooth camera reset
  useEffect(() => {
    if (cameraResetTrigger === 0) return;
    camera.position.set(0, 1.8, 7.6);
    if (controlsRef.current) {
      controlsRef.current.target.set(0, 0, 0);
      controlsRef.current.update();
    }
  }, [cameraResetTrigger, camera]);

  // Escape cancels link selection
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setLinkSourceNodeId(null);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [setLinkSourceNodeId]);

  const activeZ = ghost?.atomZ ?? draggingAtomZ ?? selectedAtomZ;
  const activeAtom = ATOM_BY_Z.get(activeZ);
  const nodeMap = useMemo(() => new Map(nodes.map((n) => [n.id, n])), [nodes]);
  const draggedNode = draggedNodeId ? nodeMap.get(draggedNodeId) ?? null : null;

  const handlePlanePointerMove = useCallback(
    (e: ThreeEvent<PointerEvent>) => {
      if (draggedNodeId) {
        moveAtomPosition(draggedNodeId, [e.point.x, e.point.y, e.point.z]);
        const moving = nodeMap.get(draggedNodeId);
        if (moving) {
          const { bestId, bestPos } = findNearestSnappableNode(
            e.point,
            moving.atomicNumber,
            nodes,
            edges,
            difficultyMode,
            charge,
            draggedNodeId
          );
          dragSnapRef.current = bestId;
          setDragSnap(bestId && bestPos ? { targetId: bestId, targetPos: bestPos } : null);
        }
        return;
      }

      if (activeTool !== 'place') {
        setGhost(null);
        return;
      }

      const { bestId, bestPos } = findNearestSnappableNode(
        e.point,
        selectedAtomZ,
        nodes,
        edges,
        difficultyMode,
        charge
      );
      setGhost({
        position: [e.point.x, e.point.y, e.point.z],
        snapTargetId: bestId,
        snapTargetPos: bestPos,
        atomZ: selectedAtomZ,
      });
    },
    [
      draggedNodeId,
      moveAtomPosition,
      nodeMap,
      activeTool,
      selectedAtomZ,
      nodes,
      edges,
      difficultyMode,
      charge,
    ]
  );

  const handlePlaneClick = useCallback(
    (e: ThreeEvent<MouseEvent>) => {
      if (draggedNodeId || justDraggedRef.current) return;
      if (activeTool !== 'place') return;
      if (e.delta > 6) return; // Ignore orbit drag release

      const { bestId } = findNearestSnappableNode(
        e.point,
        selectedAtomZ,
        nodes,
        edges,
        difficultyMode,
        charge
      );
      addAtomAtPosition(selectedAtomZ, [e.point.x, e.point.y, e.point.z], bestId);
    },
    [draggedNodeId, activeTool, nodes, edges, difficultyMode, charge, addAtomAtPosition, selectedAtomZ]
  );

  const handleAtomClick = useCallback(
    (nodeId: string, e: ThreeEvent<MouseEvent>) => {
      if (draggedNodeId || justDraggedRef.current) return;
      if (e.delta > 6) return;
      if (activeTool === 'move') return;
      if (activeTool === 'erase') {
        removeAtom(nodeId);
        return;
      }
      if (activeTool === 'link') {
        if (!linkSourceNodeId) {
          setLinkSourceNodeId(nodeId);
        } else if (linkSourceNodeId === nodeId) {
          setLinkSourceNodeId(null);
        } else {
          bondNodes(linkSourceNodeId, nodeId);
        }
        return;
      }
      // In 'place' mode: clicking an existing atom directly snaps a new bonded atom onto it!
      const target = nodeMap.get(nodeId);
      if (!target) return;
      const offset: [number, number, number] = [
        target.position[0] + 1.1 + (Math.random() - 0.5) * 0.4,
        target.position[1] + (Math.random() - 0.5) * 0.8,
        target.position[2] + (Math.random() - 0.5) * 0.5,
      ];
      addAtomAtPosition(selectedAtomZ, offset, nodeId);
    },
    [
      draggedNodeId,
      activeTool,
      removeAtom,
      linkSourceNodeId,
      setLinkSourceNodeId,
      bondNodes,
      nodeMap,
      addAtomAtPosition,
      selectedAtomZ,
    ]
  );

  const handleAtomPointerDown = useCallback(
    (nodeId: string, e: ThreeEvent<PointerEvent>) => {
      if (e.button === 2) return; // Ignore right-click
      if (activeTool === 'move' || e.shiftKey) {
        const node = nodeMap.get(nodeId);
        if (node) {
          dragAnchorRef.current.set(node.position[0], node.position[1], node.position[2]);
        }
        beginAtomMove();
        setGhost(null);
        setDraggedNodeId(nodeId);
      }
    },
    [activeTool, nodeMap, beginAtomMove]
  );

  const handleAtomContextMenu = useCallback(
    (nodeId: string) => {
      removeAtom(nodeId);
    },
    [removeAtom]
  );

  const handleBondClick = useCallback(
    (edgeId: string) => {
      if (activeTool === 'erase') {
        removeEdge(edgeId);
      }
    },
    [activeTool, removeEdge]
  );

  const handleBondContextMenu = useCallback(
    (edgeId: string) => {
      removeEdge(edgeId);
    },
    [removeEdge]
  );

  return (
    <>
      {/* Éclairage doux type studio cahier de sciences */}
      <ambientLight intensity={1.15} />
      <directionalLight position={[6, 9, 8]} intensity={1.1} />
      <directionalLight position={[-6, -4, -6]} intensity={0.45} />

      {/* Plan de travail discret (grille légère) */}
      <gridHelper args={[18, 18, '#94a3b8', '#e2e8f0']} position={[0, -2.8, 0]} />

      {/* Plan raycast invisible toujours face caméra pour cliquer / glisser / déplacer à 360° */}
      <mesh
        ref={interactionPlaneRef}
        visible={false}
        onPointerMove={handlePlanePointerMove}
        onPointerOut={() => {
          if (!draggedNodeId) setGhost(null);
        }}
        onClick={handlePlaneClick}
      >
        <planeGeometry args={[80, 80]} />
        <meshBasicMaterial side={THREE.DoubleSide} />
      </mesh>

      {/* Atomes de la scène */}
      {nodes.map((node) => {
        const openPorts = getRemainingBondPorts(
          node.id,
          nodes,
          edges,
          difficultyMode,
          charge
        );
        return (
          <AtomMesh
            key={node.id}
            id={node.id}
            atomicNumber={node.atomicNumber}
            symbol={node.symbol}
            targetPosition={node.position}
            isLinkSource={linkSourceNodeId === node.id}
            isSnapTarget={ghost?.snapTargetId === node.id || dragSnap?.targetId === node.id}
            isDragged={draggedNodeId === node.id}
            openPorts={openPorts}
            showPortHint={difficultyMode === 'simplified'}
            activeTool={activeTool}
            onAtomClick={handleAtomClick}
            onAtomContextMenu={handleAtomContextMenu}
            onAtomPointerDown={handleAtomPointerDown}
          />
        );
      })}

      {/* Liaisons automatiques (simples, doubles, triples) */}
      {edges.map((edge) => {
        const a = nodeMap.get(edge.source);
        const b = nodeMap.get(edge.target);
        if (!a || !b) return null;
        return (
          <BondMesh
            key={edge.id}
            id={edge.id}
            start={a.position}
            end={b.position}
            order={edge.order}
            onBondClick={handleBondClick}
            onBondContextMenu={handleBondContextMenu}
          />
        );
      })}

      {/* Liaison fantôme verte lors du déplacement d'un atome proche d'un autre */}
      {draggedNode && dragSnap && (
        <Line
          points={[dragSnap.targetPos, draggedNode.position]}
          color="#10b981"
          lineWidth={3}
          dashed
          dashSize={0.22}
          gapSize={0.14}
        />
      )}

      {/* Aperçu fantôme + liaison en pointillés lors de l'aimantation (clic ou drag-and-drop) */}
      {ghost && (activeTool === 'place' || draggingAtomZ !== null) && activeAtom && !draggedNodeId && (
        <group>
          <mesh position={ghost.position} scale={activeAtom.radius_visual}>
            <sphereGeometry args={[1, 18, 18]} />
            <meshStandardMaterial
              color={activeAtom.cpk_color}
              transparent
              opacity={0.45}
              depthWrite={false}
            />
          </mesh>
          {ghost.snapTargetPos && (
            <Line
              points={[ghost.snapTargetPos, ghost.position]}
              color="#10b981"
              lineWidth={3}
              dashed
              dashSize={0.22}
              gapSize={0.14}
            />
          )}
        </group>
      )}

      <OrbitControls
        ref={controlsRef}
        enabled={!draggedNodeId}
        enableDamping
        dampingFactor={0.08}
        minDistance={2.8}
        maxDistance={22}
        makeDefault
      />
    </>
  );
}

export function LabCanvas({ draggingAtomZ }: { draggingAtomZ: number | null }) {
  const apiRef = useRef<SceneBridgeApi | null>(null);

  const nodes = useGameStore((s) => s.nodes);
  const edges = useGameStore((s) => s.edges);
  const charge = useGameStore((s) => s.charge);
  const difficultyMode = useGameStore((s) => s.difficultyMode);
  const selectedAtomZ = useGameStore((s) => s.selectedAtomZ);
  const addAtomAtPosition = useGameStore((s) => s.addAtomAtPosition);

  const handleSceneReady = useCallback((api: SceneBridgeApi) => {
    apiRef.current = api;
  }, []);

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'copy';
    const previewZ = draggingAtomZ ?? selectedAtomZ;
    apiRef.current?.updateDragPreview(e.clientX, e.clientY, previewZ);
  };

  const handleDragLeave = () => {
    apiRef.current?.clearDragPreview();
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    apiRef.current?.clearDragPreview();
    const zStr = e.dataTransfer.getData('application/x-labo118-atom');
    const z = Number(zStr);
    if (!Number.isInteger(z) || z < 1 || z > 118) return;

    const hit = apiRef.current?.projectClientPoint(e.clientX, e.clientY) ?? new THREE.Vector3(0, 0, 0);
    const { bestId } = findNearestSnappableNode(hit, z, nodes, edges, difficultyMode, charge);
    addAtomAtPosition(z, [hit.x, hit.y, hit.z], bestId);
  };

  return (
    <div
      id="lab-3d-viewport"
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      className="relative h-full w-full touch-none select-none"
      aria-label="Espace d’assemblage moléculaire 3D"
    >
      <Canvas
        camera={{ position: [0, 1.8, 7.6], fov: 44 }}
        dpr={[1, 2]}
        gl={{ antialias: true, alpha: true }}
      >
        <WorkbenchScene draggingAtomZ={draggingAtomZ} onSceneReady={handleSceneReady} />
      </Canvas>
    </div>
  );
}
