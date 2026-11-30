export type ElementBlock = 's' | 'p' | 'd' | 'f';

export type ElementFamily =
  | 'nonmetal'
  | 'noble_gas'
  | 'alkali_metal'
  | 'alkaline_earth'
  | 'metalloid'
  | 'halogen'
  | 'post_transition'
  | 'transition_metal'
  | 'lanthanide'
  | 'actinide';

export interface AtomElement {
  atomic_number: number;
  symbol: string;
  name_fr: string;
  name_en: string;
  atomic_mass: number;
  period: number;
  group_num: number | null; // null for lanthanides/actinides display row, or column 3
  block: ElementBlock;
  family: ElementFamily;
  electron_config: string;
  ionization_ev: number | null;
  electronegativity: number | null;
  max_valence: number;
  allowed_valences: number[];
  cpk_color: string;
  radius_visual: number;
  is_noble_gas: boolean;
  unlock_order_hint: string;
}

export interface GraphNode {
  id: string;
  atomicNumber: number;
  symbol: string;
  position: [number, number, number];
  formalCharge?: number;
}

export interface GraphEdge {
  id: string;
  source: string;
  target: string;
  order: 1 | 2 | 3;
}

export interface RawMoleculeNode {
  id: string;
  symbol: string;
  charge?: number;
}

export interface RawMoleculeEdge {
  source: string;
  target: string;
  order?: 1 | 2 | 3;
}

export interface MoleculeGraphJSON {
  nodes: RawMoleculeNode[];
  edges: RawMoleculeEdge[];
}

export interface AcademicInfo {
  molar_mass: number;
  geometry: string;
  polarity: string;
  chemical_family: string;
  bonds_summary: string;
  iupac_name?: string;
  pharma_note?: string;
}

export interface AutoUnlockIsomer {
  name_fr: string;
  type: 'stereoisomer' | 'conformer' | 'tautomer';
  note_fr: string;
}

export interface MoleculeDefinition {
  id: string; // deterministic slug or UUID
  slug: string;
  formula: string;
  canonical_graph_hash: string;
  graph_json: MoleculeGraphJSON;
  charge: number;
  is_ion: boolean;
  is_solution?: boolean;
  isomer_group_key: string | null;
  auto_unlock_isomers: AutoUnlockIsomer[] | null;
  name_fr: string;
  name_en: string;
  fun_description_fr: string;
  academic_info_json: AcademicInfo;
  atom_count: number;
  min_period_required: number;
  reward_na: number;
  difficulty_tier: number;
  has_ring: boolean;
  /** Map of atomic_number -> quantity */
  atom_composition: Record<number, number>;
}

export type DifficultyMode = 'strict' | 'simplified';

export type MissionType =
  | 'discover_with_atom'
  | 'discover_isomer'
  | 'discover_ion'
  | 'discover_ring'
  | 'daily_streak'
  | 'quiz_3d'
  | 'total_molecules'
  | 'specific_molecule'
  | 'molecule_slugs'
  | 'pharma_count'
  | 'solution_count'
  | 'atom_count_min'
  | 'period_elements_count';

export interface MissionParams {
  targetCount?: number;
  atomicNumber?: number;
  moleculeSlug?: string;
  moleculeSlugs?: string[];
  minimumAtomCount?: number;
  period?: number;
  minimumMoleculeCount?: number;
}

export interface MissionDefinition {
  id: string;
  title_fr: string;
  description_fr: string;
  mission_type: MissionType;
  params_json: MissionParams;
  reward_atomic_number: number | null;
  reward_na: number;
  is_period_gate: boolean;
  required_period: number;
  sort_order: number;
}

export interface AchievementCondition {
  kind:
    | 'noble_badge'
    | 'specific_any'
    | 'molecules_with_atom'
    | 'isomer_pairs'
    | 'ions_count'
    | 'rings_count'
    | 'daily_count'
    | 'total_atoms'
    | 'total_molecules'
    | 'pharma_count'
    | 'solution_count'
    | 'atom_count_min'
    | 'elements_with_discovery';
  atomicNumber?: number;
  moleculeSlugs?: string[];
  minimumAtomCount?: number;
  target: number;
}

export interface AchievementDefinition {
  id: string;
  code: string;
  title_fr: string;
  description_fr: string;
  icon: string;
  is_noble_badge: boolean;
  reward_na: number;
  condition_json: AchievementCondition;
}

export type ActiveTool = 'place' | 'move' | 'link' | 'erase';
export type ActiveView = 'lab' | 'periodic' | 'codex' | 'missions';
export type DiscoverySource = 'sandbox' | 'daily' | 'auto_isomer' | 'quiz';

export interface HintLevelInfo {
  level: 1 | 2 | 3;
  cost: number;
  label: string;
  content: string;
  startAtomZ?: number;
  startAtomSymbol?: string;
}

export interface HintState {
  targetMoleculeId: string;
  unlockedLevel: 0 | 1 | 2 | 3;
}

export interface UserDiscoveryRecord {
  moleculeId: string;
  discoveredAt: string;
  discoveredVia: DiscoverySource;
}

export interface WorkbenchSnapshot {
  nodes: GraphNode[];
  edges: GraphEdge[];
  charge: number;
}

export interface PlayerProgressSnapshot {
  unlockedAtoms: Set<number>;
  discoveredMolecules: Set<string>;
  currentPeriod: number;
  dailyCompletionsCount: number;
  quizCompletionsCount?: number;
}
