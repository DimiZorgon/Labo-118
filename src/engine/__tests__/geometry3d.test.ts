import { describe, expect, it } from 'vitest';
import { MOLECULE_BY_ID } from '../../data/molecules';
import { parseRawMoleculeGraph } from '../chemistry';
import { solveMoleculeGeometry3D } from '../geometry3d';
import type { GraphNode } from '../../types/chemistry';

function angleDeg(
  a: [number, number, number],
  center: [number, number, number],
  b: [number, number, number]
): number {
  const v1 = [a[0] - center[0], a[1] - center[1], a[2] - center[2]];
  const v2 = [b[0] - center[0], b[1] - center[1], b[2] - center[2]];
  const dot = v1[0] * v2[0] + v1[1] * v2[1] + v1[2] * v2[2];
  const m1 = Math.hypot(v1[0], v1[1], v1[2]);
  const m2 = Math.hypot(v2[0], v2[1], v2[2]);
  const cos = Math.max(-1, Math.min(1, dot / (m1 * m2)));
  return (Math.acos(cos) * 180) / Math.PI;
}

function layoutFromSlug(slug: string): GraphNode[] {
  const mol = MOLECULE_BY_ID.get(slug)!;
  const { nodes, edges } = parseRawMoleculeGraph(mol.graph_json, mol.charge);
  const initial: GraphNode[] = nodes.map((n) => ({ ...n, position: [0, 0, 0] }));
  return solveMoleculeGeometry3D(initial, edges, mol.charge);
}

describe('3D VSEPR & Force-Directed Geometry Solver', () => {
  it('places CO2 linearly (~180°)', () => {
    const placed = layoutFromSlug('co2');
    const c = placed.find((n) => n.symbol === 'C')!;
    const [o1, o2] = placed.filter((n) => n.symbol === 'O');
    expect(angleDeg(o1.position, c.position, o2.position)).toBeCloseTo(180, 0);
  });

  it('places H2O bent (~104.5°)', () => {
    const placed = layoutFromSlug('h2o');
    const o = placed.find((n) => n.symbol === 'O')!;
    const [h1, h2] = placed.filter((n) => n.symbol === 'H');
    expect(angleDeg(h1.position, o.position, h2.position)).toBeCloseTo(104.5, 0);
  });

  it('places CH4 tetrahedrally (~109.5°)', () => {
    const placed = layoutFromSlug('ch4');
    const c = placed.find((n) => n.symbol === 'C')!;
    const hs = placed.filter((n) => n.symbol === 'H');
    for (let i = 0; i < hs.length; i++) {
      for (let j = i + 1; j < hs.length; j++) {
        expect(angleDeg(hs[i].position, c.position, hs[j].position)).toBeCloseTo(109.5, 0);
      }
    }
  });

  it('places BF3 trigonal planar (120°)', () => {
    const placed = layoutFromSlug('bf3');
    const b = placed.find((n) => n.symbol === 'B')!;
    const fs = placed.filter((n) => n.symbol === 'F');
    expect(angleDeg(fs[0].position, b.position, fs[1].position)).toBeCloseTo(120, 0);
  });

  it('places NH3 trigonal pyramidal (~107°)', () => {
    const placed = layoutFromSlug('nh3');
    const n = placed.find((x) => x.symbol === 'N')!;
    const hs = placed.filter((x) => x.symbol === 'H');
    expect(angleDeg(hs[0].position, n.position, hs[1].position)).toBeCloseTo(107, 0);
  });

  it('produces finite non-overlapping coordinates for complex cyclic molecules (Benzene, Caffeine, Aspirin)', () => {
    for (const slug of ['benzene', 'caffeine', 'aspirin', 'paracetamol', 'cisplatin']) {
      const placed = layoutFromSlug(slug);
      expect(placed.length).toBeGreaterThan(3);
      for (const n of placed) {
        expect(Number.isFinite(n.position[0])).toBe(true);
        expect(Number.isFinite(n.position[1])).toBe(true);
        expect(Number.isFinite(n.position[2])).toBe(true);
      }
      // Verify no two atoms collapsed onto the same point
      for (let i = 0; i < placed.length; i++) {
        for (let j = i + 1; j < placed.length; j++) {
          const d = Math.hypot(
            placed[i].position[0] - placed[j].position[0],
            placed[i].position[1] - placed[j].position[1],
            placed[i].position[2] - placed[j].position[2]
          );
          expect(d, `Collapsed atoms in ${slug}`).toBeGreaterThan(0.35);
        }
      }
    }
  });

  it('handles empty, single-atom, and NaN inputs gracefully without throwing or producing NaN', () => {
    expect(solveMoleculeGeometry3D([], [], 0)).toEqual([]);
    const single = solveMoleculeGeometry3D(
      [{ id: 'a', atomicNumber: 1, symbol: 'H', position: [Number.NaN, 5, 2] }],
      [],
      0
    );
    expect(single[0].position).toEqual([0, 0, 0]);
  });
});
