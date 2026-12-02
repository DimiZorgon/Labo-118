import path from 'node:path';
import type { Plugin } from 'vite';

const TARGET_SUFFIX = path.normalize('/src/data/precomputedHashes.ts');

/**
 * Precomputes canonical Weisfeiler-Lehman graph hashes for all molecules during `vite build`
 * so the browser skips ~500ms-1.2s of synchronous graph hashing on startup.
 */
export function moleculeHashesPlugin(): Plugin {
  let serializedExport: string | null = null;

  return {
    name: 'labo118-molecule-hashes',
    apply: 'build',

    async buildStart() {
      if (serializedExport !== null) return;
      const { MOLECULES } = await import('../src/data/molecules.ts');
      const hashes: Record<string, string> = {};
      for (const mol of MOLECULES) {
        hashes[mol.slug] = mol.canonical_graph_hash;
      }
      serializedExport = `export const PRECOMPUTED_MOLECULE_HASHES = ${JSON.stringify(hashes)};\n`;
    },

    load(id) {
      const cleanId = path.normalize(id.split('?')[0]);
      if (cleanId.endsWith(TARGET_SUFFIX) && serializedExport !== null) {
        return serializedExport;
      }
      return null;
    },
  };
}
