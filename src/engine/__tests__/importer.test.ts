import { describe, expect, it } from 'vitest';
import {
  parseMoleculesCsv,
  processImportBatch,
  type ImportRawMolecule,
} from '../../../scripts/import-molecules';

describe('Bulk Molecule Importer Pipeline', () => {
  it('filters out monoclonal antibodies (-mab), biologics, and salt formulations', () => {
    const entries: ImportRawMolecule[] = [
      {
        name_fr: 'Adalimumab',
        name_en: 'Adalimumab',
        graph: { nodes: [{ id: 'a0', symbol: 'C' }], edges: [] },
      },
      {
        name_fr: 'Insuline glargine',
        name_en: 'Insulin glargine',
        graph: { nodes: [{ id: 'a0', symbol: 'C' }], edges: [] },
      },
      {
        name_fr: 'Chlorhydrate de lidocaïne',
        name_en: 'Lidocaine hydrochloride',
        graph: { nodes: [{ id: 'a0', symbol: 'C' }], edges: [] },
      },
      {
        name_fr: 'Sulfate de magnésium',
        name_en: 'Magnesium sulfate',
        is_inorganic_salt: true,
        graph: {
          nodes: [
            { id: 's', symbol: 'S' },
            { id: 'o1', symbol: 'O' },
            { id: 'o2', symbol: 'O' },
            { id: 'o3', symbol: 'O' },
            { id: 'o4', symbol: 'O' },
            { id: 'mg', symbol: 'Mg' },
          ],
          edges: [
            { source: 's', target: 'o1' },
            { source: 's', target: 'o2' },
            { source: 's', target: 'o3' },
            { source: 's', target: 'o4' },
            { source: 'o1', target: 'mg' },
            { source: 'o2', target: 'mg' },
          ],
        },
      },
    ];

    const res = processImportBatch(entries, { maxAtoms: 35, filterPharmaBiologicsAndSalts: true });
    expect(res.accepted.length).toBe(1);
    expect(res.accepted[0].name_fr).toBe('Sulfate de magnésium');
    expect(res.rejected.length).toBe(3);
  });

  it('rejects molecules > maxAtoms, disconnected graphs, aberrant valences, and duplicate topologies', () => {
    const giantNodes = Array.from({ length: 40 }, (_, i) => ({ id: `c${i}`, symbol: 'C' }));
    const giantEdges = Array.from({ length: 39 }, (_, i) => ({ source: `c${i}`, target: `c${i + 1}` }));

    const entries: ImportRawMolecule[] = [
      // Too big (> 35)
      { name_fr: 'Chaîne géante', graph: { nodes: giantNodes, edges: giantEdges } },
      // Disconnected
      {
        name_fr: 'Fragments',
        graph: {
          nodes: [{ id: 'a', symbol: 'H' }, { id: 'b', symbol: 'H' }],
          edges: [],
        },
      },
      // Aberrant valence (H with 3 bonds)
      {
        name_fr: 'Hydrogène impossible',
        graph: {
          nodes: [
            { id: 'h0', symbol: 'H' },
            { id: 'h1', symbol: 'H' },
            { id: 'h2', symbol: 'H' },
            { id: 'h3', symbol: 'H' },
          ],
          edges: [
            { source: 'h0', target: 'h1' },
            { source: 'h0', target: 'h2' },
            { source: 'h0', target: 'h3' },
          ],
        },
      },
      // Valid H2 + duplicate H2
      {
        name_fr: 'Dihydrogène A',
        graph: {
          nodes: [{ id: 'x', symbol: 'H' }, { id: 'y', symbol: 'H' }],
          edges: [{ source: 'x', target: 'y' }],
        },
      },
      {
        name_fr: 'Dihydrogène B (doublon)',
        graph: {
          nodes: [{ id: 'p', symbol: 'H' }, { id: 'q', symbol: 'H' }],
          edges: [{ source: 'q', target: 'p' }],
        },
      },
    ];

    const res = processImportBatch(entries, { maxAtoms: 35 });
    expect(res.accepted.length).toBe(1);
    expect(res.rejected.length).toBe(4);
  });

  it('auto-detects constitutional isomer groups and generates valid SQL upsert', () => {
    const entries: ImportRawMolecule[] = [
      {
        name_fr: 'Éthanol',
        graph: {
          nodes: [
            { id: 'c1', symbol: 'C' }, { id: 'c2', symbol: 'C' }, { id: 'o', symbol: 'O' },
            { id: 'h1', symbol: 'H' }, { id: 'h2', symbol: 'H' }, { id: 'h3', symbol: 'H' },
            { id: 'h4', symbol: 'H' }, { id: 'h5', symbol: 'H' }, { id: 'h6', symbol: 'H' },
          ],
          edges: [
            { source: 'c1', target: 'c2' }, { source: 'c2', target: 'o' },
            { source: 'c1', target: 'h1' }, { source: 'c1', target: 'h2' }, { source: 'c1', target: 'h3' },
            { source: 'c2', target: 'h4' }, { source: 'c2', target: 'h5' }, { source: 'o', target: 'h6' },
          ],
        },
      },
      {
        name_fr: 'Éther diméthylique',
        graph: {
          nodes: [
            { id: 'c1', symbol: 'C' }, { id: 'o', symbol: 'O' }, { id: 'c2', symbol: 'C' },
            { id: 'h1', symbol: 'H' }, { id: 'h2', symbol: 'H' }, { id: 'h3', symbol: 'H' },
            { id: 'h4', symbol: 'H' }, { id: 'h5', symbol: 'H' }, { id: 'h6', symbol: 'H' },
          ],
          edges: [
            { source: 'c1', target: 'o' }, { source: 'o', target: 'c2' },
            { source: 'c1', target: 'h1' }, { source: 'c1', target: 'h2' }, { source: 'c1', target: 'h3' },
            { source: 'c2', target: 'h4' }, { source: 'c2', target: 'h5' }, { source: 'c2', target: 'h6' },
          ],
        },
      },
    ];

    const res = processImportBatch(entries);
    expect(res.accepted.length).toBe(2);
    expect(res.accepted[0].isomer_group_key).toBe('C2H6O');
    expect(res.accepted[1].isomer_group_key).toBe('C2H6O');
    expect(res.accepted[0].canonical_graph_hash).not.toBe(res.accepted[1].canonical_graph_hash);
    expect(res.accepted[0].atom_composition).toEqual({ 6: 2, 1: 6, 8: 1 });
    expect(res.accepted[1].atom_composition).toEqual({ 6: 2, 1: 6, 8: 1 });
  });

  it('parses CSV catalogs with embedded graph_json and deduplicates colliding slugs', () => {
    const h2Json = JSON.stringify({
      nodes: [{ id: 'a', symbol: 'H' }, { id: 'b', symbol: 'H' }],
      edges: [{ source: 'a', target: 'b' }],
    }).replace(/"/g, '""');
    const o2Json = JSON.stringify({
      nodes: [{ id: 'a', symbol: 'O' }, { id: 'b', symbol: 'O' }],
      edges: [{ source: 'a', target: 'b' }],
    }).replace(/"/g, '""');

    const csv = [
      'name_fr,name_en,charge,graph_json,chemical_family',
      `"Gaz test","Test gas",0,"${h2Json}","Diatomique"`,
      `"Gaz test","Test gas",0,"${o2Json}","Diatomique"`,
    ].join('\n');

    const parsed = parseMoleculesCsv(csv);
    expect(parsed.length).toBe(2);
    const res = processImportBatch(parsed);
    expect(res.accepted.length).toBe(2);
    expect(res.accepted[0].slug).toBe('test-gas');
    expect(res.accepted[1].slug).toBe('test-gas-2');
  });
});
