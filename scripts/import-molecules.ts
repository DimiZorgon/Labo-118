import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { ATOM_BY_SYMBOL, ATOM_BY_Z } from '../src/data/atoms';
import {
  computeAtomComposition,
  computeCanonicalGraphHash,
  computeDisplayFormula,
  computeHillFormula,
  deduceBondOrders,
  getConnectedComponents,
  getMaxBondCapacity,
  hasRing,
  parseRawMoleculeGraph,
} from '../src/engine/chemistry';
import type { AcademicInfo, MoleculeGraphJSON } from '../src/types/chemistry';

const TIER_REWARD_NA: Record<number, number> = {
  1: 1,
  2: 2,
  3: 3,
  4: 5,
  5: 8,
};

export interface ImportRawMolecule {
  slug?: string;
  name_fr: string;
  name_en?: string;
  formula?: string;
  charge?: number;
  is_solution?: boolean;
  graph?: MoleculeGraphJSON;
  fun_description_fr?: string;
  academic_info_json?: Partial<AcademicInfo>;
  reward_na?: number;
  difficulty_tier?: number;
  is_inorganic_salt?: boolean;
}

export interface ValidatedImportMolecule {
  slug: string;
  formula: string;
  hill_formula: string;
  canonical_graph_hash: string;
  graph_json: MoleculeGraphJSON;
  charge: number;
  is_ion: boolean;
  is_solution: boolean;
  isomer_group_key: string | null;
  name_fr: string;
  name_en: string;
  fun_description_fr: string;
  academic_info_json: AcademicInfo;
  atom_count: number;
  min_period_required: number;
  reward_na: number;
  difficulty_tier: number;
  has_ring: boolean;
  atom_composition: Record<number, number>;
}

export interface ImportRejectedEntry {
  name: string;
  reason: string;
}

export interface ImportBatchResult {
  accepted: ValidatedImportMolecule[];
  rejected: ImportRejectedEntry[];
}

export interface ImportOptions {
  maxAtoms?: number;
  filterPharmaBiologicsAndSalts?: boolean;
  existingHashes?: Set<string>;
}

// Patterns identifiant les biomolécules géantes / anticorps / biologiques (PDF hospitalier)
const BIOLOGIC_PATTERNS = [
  /mab\b/i,
  /cept\b/i,
  /kinra\b/i,
  /tinib\b.*peg/i,
  /\bpeg[-\s]?/i,
  /\binsulin/i,
  /\balbumin/i,
  /\bheparin/i,
  /\bepoetin/i,
  /\bdarbepoetin/i,
  /\bfilgrastim/i,
  /\binterferon/i,
  /\bimmunoglobulin/i,
  /\bvaccine|vaccin/i,
  /\bfactor\s+(vii|viii|ix|x|xiii)/i,
  /\bvancomycin/i,
  /\bteicoplanin/i,
  /\bdaptomycin/i,
  /\bsomatropin/i,
  /\bglucagon/i,
  /\boxytocin/i,
  /\bvasopressin/i,
  /\bliposom/i,
  /\bhuman\s+plasma/i,
];

// Formes salines / voies redondantes à filtrer sur les molécules organiques
const SALT_FORM_PATTERNS = [
  /\bhydrochloride\b/i,
  /\bdihydrochloride\b/i,
  /\bchlorhydrate\b/i,
  /\bmaleate\b/i,
  /\btartrate\b/i,
  /\bmesylate\b/i,
  /\bfumarate\b/i,
  /\bsuccinate\b/i,
  /\bbesylate\b/i,
  /\btosylate\b/i,
  /\bhemifumarate\b/i,
  /\bsodium\s+salt\b/i,
  /\bpotassium\s+salt\b/i,
  /\b(di|tri)?sodium\s+phosphate\b/i,
  /\bacetate\s+salt\b/i,
  /\bsulfate\s+salt\b/i,
];

export function shouldExcludePharmaEntry(entry: ImportRawMolecule): string | null {
  const combinedName = `${entry.name_fr ?? ''} ${entry.name_en ?? ''}`.trim();
  for (const rx of BIOLOGIC_PATTERNS) {
    if (rx.test(combinedName)) {
      return `Biologique / macromolécule exclue (${rx.source})`;
    }
  }
  if (!entry.is_inorganic_salt) {
    for (const rx of SALT_FORM_PATTERNS) {
      if (rx.test(combinedName)) {
        return `Forme saline / doublon de formulation exclu (${rx.source})`;
      }
    }
  }
  return null;
}

function slugify(name: string): string {
  return name
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

/**
 * Lightweight RFC-4180 CSV parser supporting quoted fields and escaped double quotes (""),
 * allowing bulk import of `.csv` files with a `graph_json` column alongside `.json`.
 */
export function parseMoleculesCsv(csvText: string): ImportRawMolecule[] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = '';
  let inQuotes = false;

  for (let i = 0; i < csvText.length; i++) {
    const ch = csvText[i];
    if (inQuotes) {
      if (ch === '"') {
        if (csvText[i + 1] === '"') {
          field += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        field += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      row.push(field);
      field = '';
    } else if (ch === '\r') {
      if (csvText[i + 1] === '\n') i++;
      row.push(field);
      rows.push(row);
      row = [];
      field = '';
    } else if (ch === '\n') {
      row.push(field);
      rows.push(row);
      row = [];
      field = '';
    } else {
      field += ch;
    }
  }
  if (field.length > 0 || row.length > 0) {
    row.push(field);
    rows.push(row);
  }

  const nonEmpty = rows.filter((r) => r.some((cell) => cell.trim() !== ''));
  if (nonEmpty.length < 2) return [];

  const headers = nonEmpty[0].map((h) => h.trim().toLowerCase());
  const colIdx = (name: string) => headers.indexOf(name);

  const out: ImportRawMolecule[] = [];
  for (let r = 1; r < nonEmpty.length; r++) {
    const cells = nonEmpty[r];
    const get = (name: string): string => {
      const idx = colIdx(name);
      return idx >= 0 && idx < cells.length ? cells[idx].trim() : '';
    };

    const graphRaw = get('graph_json') || get('graph');
    let graph: MoleculeGraphJSON | undefined;
    if (graphRaw) {
      try {
        graph = JSON.parse(graphRaw) as MoleculeGraphJSON;
      } catch {
        graph = undefined;
      }
    }

    const chargeVal = Number(get('charge') || '0');
    const rewardVal = get('reward_na') ? Number(get('reward_na')) : undefined;
    const tierVal = get('difficulty_tier') ? Number(get('difficulty_tier')) : undefined;
    const chemFamily = get('chemical_family');

    const solRaw = get('is_solution').toLowerCase();

    out.push({
      slug: get('slug') || undefined,
      name_fr: get('name_fr') || get('name') || get('name_en'),
      name_en: get('name_en') || undefined,
      formula: get('formula') || undefined,
      charge: Number.isFinite(chargeVal) ? chargeVal : 0,
      is_solution: solRaw === 'true' ? true : solRaw === 'false' ? false : undefined,
      graph,
      fun_description_fr: get('fun_description_fr') || undefined,
      academic_info_json: chemFamily ? { chemical_family: chemFamily } : undefined,
      reward_na: rewardVal !== undefined && Number.isFinite(rewardVal) ? rewardVal : undefined,
      difficulty_tier: tierVal !== undefined && Number.isFinite(tierVal) ? tierVal : undefined,
      is_inorganic_salt: get('is_inorganic_salt').toLowerCase() === 'true',
    });
  }
  return out;
}

export function processImportBatch(
  entries: ImportRawMolecule[],
  options: ImportOptions = {}
): ImportBatchResult {
  const maxAtoms = options.maxAtoms ?? 35;
  const filterPharma = options.filterPharmaBiologicsAndSalts ?? true;
  const seenHashes = new Set<string>(options.existingHashes ?? []);
  const seenSlugs = new Set<string>();

  const accepted: ValidatedImportMolecule[] = [];
  const rejected: ImportRejectedEntry[] = [];

  for (const raw of entries) {
    const label = raw.name_fr || raw.name_en || raw.slug || '(sans nom)';

    if (filterPharma) {
      const excl = shouldExcludePharmaEntry(raw);
      if (excl) {
        rejected.push({ name: label, reason: excl });
        continue;
      }
    }

    if (!raw.graph || !Array.isArray(raw.graph.nodes) || raw.graph.nodes.length === 0) {
      rejected.push({ name: label, reason: 'Graphe moléculaire manquant ou vide' });
      continue;
    }

    if (raw.graph.nodes.length > maxAtoms) {
      rejected.push({
        name: label,
        reason: `Trop grande pour l’assemblage 3D (${raw.graph.nodes.length} atomes > max ${maxAtoms})`,
      });
      continue;
    }

    const charge = raw.charge ?? 0;

    let parsed;
    try {
      parsed = parseRawMoleculeGraph(raw.graph, charge);
    } catch (err) {
      rejected.push({
        name: label,
        reason: err instanceof Error ? err.message : 'Erreur de parsing du graphe',
      });
      continue;
    }

    const { nodes, edges } = parsed;
    const components = getConnectedComponents(nodes, edges);
    const isSolution = Boolean(raw.is_solution);

    if (!isSolution && components.length !== 1) {
      rejected.push({ name: label, reason: 'Graphe non connexe (plusieurs fragments / sels disjoints)' });
      continue;
    }
    if (isSolution && components.length < 2) {
      rejected.push({ name: label, reason: 'Solution déclarée avec un seul fragment connexe' });
      continue;
    }

    // Check valence coherence (reject aberrant degrees > strict/counter-ion max or noble gas bonds)
    const degreeById = new Map<string, number>();
    for (const nd of nodes) degreeById.set(nd.id, 0);
    for (const e of edges) {
      degreeById.set(e.source, (degreeById.get(e.source) ?? 0) + 1);
      degreeById.set(e.target, (degreeById.get(e.target) ?? 0) + 1);
    }

    let valenceError: string | null = null;
    for (const nd of nodes) {
      const atom = ATOM_BY_Z.get(nd.atomicNumber);
      const deg = degreeById.get(nd.id) ?? 0;
      if (!atom) {
        valenceError = `Élément Z=${nd.atomicNumber} inconnu`;
        break;
      }
      if (atom.is_noble_gas && deg > 0) {
        valenceError = `Gaz noble inerte (${atom.symbol}) lié dans le graphe`;
        break;
      }
      const allowedMax = Math.max(
        atom.max_valence + (charge !== 0 ? 1 : 0),
        getMaxBondCapacity(nd.atomicNumber, 'strict', charge, isSolution)
      );
      if (deg > allowedMax) {
        valenceError = `Valence aberrante sur ${atom.symbol} (degré ${deg} > max ${allowedMax})`;
        break;
      }
    }
    if (valenceError) {
      rejected.push({ name: label, reason: valenceError });
      continue;
    }

    const deducedEdges = deduceBondOrders(nodes, edges, charge);
    const hash = computeCanonicalGraphHash(nodes, deducedEdges, charge);
    if (seenHashes.has(hash)) {
      rejected.push({ name: label, reason: `Doublon topologique détecté (${hash})` });
      continue;
    }
    seenHashes.add(hash);

    const hill = computeHillFormula(nodes, charge);
    const displayFormula = raw.formula || computeDisplayFormula(nodes, charge);
    const comp = computeAtomComposition(nodes);
    const ring = hasRing(nodes, deducedEdges);

    let molarMass = 0;
    let maxPeriod = 1;
    for (const nd of nodes) {
      const atom = ATOM_BY_SYMBOL.get(nd.symbol)!;
      molarMass += atom.atomic_mass;
      if (atom.period > maxPeriod) maxPeriod = atom.period;
    }
    const minPeriodRequired = charge !== 0 || isSolution ? Math.max(3, maxPeriod) : maxPeriod;
    const atomCount = nodes.length;
    const tier =
      raw.difficulty_tier ??
      (atomCount <= 4 ? 1 : atomCount <= 9 ? 2 : atomCount <= 16 ? 3 : atomCount <= 24 ? 4 : 5);
    const rewardNa = raw.reward_na ?? (TIER_REWARD_NA[tier] ?? 2);

    const baseSlug = raw.slug || slugify(raw.name_en || raw.name_fr) || `mol-${hash.slice(-8)}`;
    let uniqueSlug = baseSlug;
    let suffix = 2;
    while (seenSlugs.has(uniqueSlug)) {
      uniqueSlug = `${baseSlug}-${suffix++}`;
    }
    seenSlugs.add(uniqueSlug);

    accepted.push({
      slug: uniqueSlug,
      formula: displayFormula,
      hill_formula: hill,
      canonical_graph_hash: hash,
      graph_json: {
        nodes: raw.graph.nodes,
        edges: deducedEdges.map((e) => ({ source: e.source, target: e.target, order: e.order })),
      },
      charge,
      is_ion: charge !== 0,
      is_solution: isSolution,
      isomer_group_key: null,
      name_fr: raw.name_fr,
      name_en: raw.name_en || raw.name_fr,
      fun_description_fr:
        raw.fun_description_fr ||
        `Molécule ${displayFormula} issue du catalogue scientifique (${atomCount} atomes).`,
      academic_info_json: {
        molar_mass: Number(molarMass.toFixed(2)),
        geometry: raw.academic_info_json?.geometry || (ring ? 'Structure cyclique' : 'Géométrie 3D VSEPR'),
        polarity: raw.academic_info_json?.polarity || (charge !== 0 ? `Ion (${charge > 0 ? '+' : ''}${charge})` : 'Variable'),
        chemical_family: raw.academic_info_json?.chemical_family || 'Composé chimique',
        bonds_summary:
          raw.academic_info_json?.bonds_summary || `${deducedEdges.length} liaisons (${ring ? 'cyclique' : 'acyclique'})`,
        iupac_name: raw.academic_info_json?.iupac_name,
        pharma_note: raw.academic_info_json?.pharma_note,
      },
      atom_count: atomCount,
      min_period_required: minPeriodRequired,
      reward_na: rewardNa,
      difficulty_tier: tier,
      has_ring: ring,
      atom_composition: comp,
    });
  }

  // Automatic constitutional isomer detection across the batch (excluding multi-fragment solutions)
  const hillCounts = new Map<string, number>();
  for (const m of accepted) {
    if (m.is_solution) continue;
    hillCounts.set(m.hill_formula, (hillCounts.get(m.hill_formula) ?? 0) + 1);
  }
  for (const m of accepted) {
    if (!m.is_solution && (hillCounts.get(m.hill_formula) ?? 0) >= 2) {
      m.isomer_group_key = m.hill_formula;
    }
  }

  return { accepted, rejected };
}

async function runCli(): Promise<void> {
  const args = process.argv.slice(2);
  const inputPath = args.find((a) => !a.startsWith('--'));
  const maxAtomsArg = args.find((a) => a.startsWith('--max-atoms='));
  const outJsonArg = args.find((a) => a.startsWith('--out-json='));
  const noPharmaFilter = args.includes('--no-pharma-filter');

  if (!inputPath) {
    console.log(
      'Usage: npm run import:molecules -- <chemin/fichier.json|fichier.csv> [--max-atoms=35] [--out-json=out.json] [--no-pharma-filter]'
    );
    process.exit(1);
  }

  const absInput = path.resolve(process.cwd(), inputPath);
  let parsed: ImportRawMolecule[];
  try {
    const rawText = fs.readFileSync(absInput, 'utf8');
    parsed = absInput.toLowerCase().endsWith('.csv')
      ? parseMoleculesCsv(rawText)
      : (JSON.parse(rawText) as ImportRawMolecule[]);
    if (!Array.isArray(parsed)) {
      throw new Error('Le fichier doit contenir un tableau JSON ou un CSV valide.');
    }
  } catch (err) {
    console.error(
      `Erreur de lecture/parsing sur ${absInput} : ${err instanceof Error ? err.message : String(err)}`
    );
    process.exit(1);
  }
  const maxAtoms = maxAtomsArg ? Number(maxAtomsArg.split('=')[1]) : 35;

  const result = processImportBatch(parsed, {
    maxAtoms: Number.isFinite(maxAtoms) ? maxAtoms : 35,
    filterPharmaBiologicsAndSalts: !noPharmaFilter,
  });

  console.log(`Analyse terminée (${parsed.length} entrées) :`);
  console.log(`  ✓ Acceptées : ${result.accepted.length}`);
  console.log(`  ✗ Filtrées/Rejetées : ${result.rejected.length}`);
  for (const r of result.rejected.slice(0, 15)) {
    console.log(`    - ${r.name}: ${r.reason}`);
  }
  if (result.rejected.length > 15) {
    console.log(`    ... et ${result.rejected.length - 15} autres.`);
  }

  if (outJsonArg) {
    const outPath = path.resolve(process.cwd(), outJsonArg.split('=')[1]);
    try {
      fs.writeFileSync(outPath, JSON.stringify(result.accepted, null, 2), 'utf8');
      console.log(`Catalogue JSON validé écrit dans : ${outPath}`);
    } catch (err) {
      console.error(
        `Erreur d’écriture sur ${outPath} : ${err instanceof Error ? err.message : String(err)}`
      );
      process.exit(1);
    }
  }
}

const isDirectRun =
  process.argv[1] &&
  path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url));

if (isDirectRun) {
  runCli();
}
