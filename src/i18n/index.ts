import { ATOM_BY_Z } from '../data/atoms';
import { MOLECULE_BY_ID } from '../data/molecules';
import type {
  AchievementDefinition,
  AtomElement,
  MissionDefinition,
  MoleculeDefinition,
} from '../types/chemistry';
import en from './en.json';
import fr from './fr.json';

export type LocaleCode = 'fr' | 'en';

const locales: Record<LocaleCode, Record<string, unknown>> = {
  fr,
  en,
};

let currentLocale: LocaleCode = 'fr';

export function setLocale(locale: LocaleCode): void {
  currentLocale = locale;
  if (typeof document !== 'undefined') {
    document.documentElement.lang = locale;
  }
}

export function getLocale(): LocaleCode {
  return currentLocale;
}

export function t(
  key: string,
  params?: Record<string, string | number>,
  localeOverride?: LocaleCode
): string {
  const active = localeOverride ?? currentLocale;
  const parts = key.split('.');
  let node: unknown = locales[active];
  for (const part of parts) {
    if (node && typeof node === 'object' && part in node) {
      node = (node as Record<string, unknown>)[part];
    } else {
      return key;
    }
  }
  if (typeof node !== 'string') return key;
  if (!params) return node;
  return node.replace(/\{(\w+)\}/g, (_, k: string) =>
    k in params ? String(params[k]) : `{${k}}`
  );
}

export function getAtomName(atom: AtomElement, locale: LocaleCode = currentLocale): string {
  return locale === 'en' ? atom.name_en : atom.name_fr;
}

export function getMoleculeName(
  mol: MoleculeDefinition,
  locale: LocaleCode = currentLocale
): string {
  return locale === 'en' ? mol.name_en : mol.name_fr;
}

export function getMoleculeDescription(
  mol: MoleculeDefinition,
  locale: LocaleCode = currentLocale
): string {
  if (locale === 'fr') return mol.fun_description_fr;
  const ionPart = mol.is_ion
    ? mol.charge > 0
      ? `Positively charged cation (+${mol.charge})`
      : `Negatively charged anion (${mol.charge})`
    : 'Neutral compound';
  const ringPart = mol.has_ring ? ' featuring a cyclic ring structure' : '';
  return `${mol.name_en} (${mol.formula}) — ${ionPart}${ringPart}, composed of ${mol.atom_count} atoms (molar mass ${mol.academic_info_json.molar_mass} g/mol, Period ${mol.min_period_required}+).`;
}

export function getMissionText(
  mission: MissionDefinition,
  locale: LocaleCode = currentLocale
): { title: string; description: string } {
  if (locale === 'fr') {
    return { title: mission.title_fr, description: mission.description_fr };
  }

  const rewardAtom =
    mission.reward_atomic_number !== null
      ? ATOM_BY_Z.get(mission.reward_atomic_number)
      : undefined;
  const rewardLabel = rewardAtom ? `${rewardAtom.name_en} (${rewardAtom.symbol})` : 'the reward';

  const title = mission.is_period_gate
    ? `Period ${mission.required_period} Gate: ${rewardAtom?.name_en ?? 'Noble Gas'}`
    : rewardAtom
      ? `Unlock ${rewardAtom.name_en} (${rewardAtom.symbol})`
      : mission.title_fr;

  const p = mission.params_json;
  const target = p.targetCount ?? 1;
  if (MISSION_EN[mission.id]) {
    return MISSION_EN[mission.id];
  }
  let description = '';

  switch (mission.mission_type) {
    case 'specific_molecule': {
      const targetMol = p.moleculeSlug ? MOLECULE_BY_ID.get(p.moleculeSlug) : undefined;
      const molLabel = targetMol
        ? `${targetMol.name_en} (${targetMol.formula})`
        : p.moleculeSlug?.toUpperCase() ?? 'the target molecule';
      description = `Synthesize ${molLabel} in the 3D lab to unlock ${rewardLabel}.`;
      break;
    }
    case 'total_molecules':
      description = `Discover ${target} distinct molecule${target > 1 ? 's' : ''} in total to unlock ${rewardLabel}.`;
      break;
    case 'discover_with_atom': {
      const srcAtom = p.atomicNumber ? ATOM_BY_Z.get(p.atomicNumber) : undefined;
      const srcLabel = srcAtom ? `${srcAtom.name_en} (${srcAtom.symbol})` : `element Z=${p.atomicNumber}`;
      description = `Discover ${target} molecule${target > 1 ? 's' : ''} containing ${srcLabel} to unlock ${rewardLabel}.`;
      break;
    }
    case 'discover_ion':
      description = `Craft ${target} ion${target > 1 ? 's' : ''} using the electron (+e⁻ / −e⁻) control to unlock ${rewardLabel}.`;
      break;
    case 'discover_ring':
      description = `Build ${target} cyclic (ring) molecule${target > 1 ? 's' : ''} to unlock ${rewardLabel}.`;
      break;
    case 'discover_isomer':
      description = `Discover ${target} constitutional isomer pair${target > 1 ? 's' : ''} to unlock ${rewardLabel}.`;
      break;
    case 'daily_streak':
      description = `Complete ${target} Daily Molecule challenge${target > 1 ? 's' : ''} to unlock ${rewardLabel}.`;
      break;
    case 'quiz_3d':
      description = `Complete ${target} "What's its name?" 3D Quiz challenge${target > 1 ? 's' : ''} to unlock ${rewardLabel}.`;
      break;
    case 'period_elements_count':
      description =
        p.period && p.period > 0
          ? `Unlock ${target} elements from Period ${p.period} to unlock ${rewardLabel}.`
          : `Unlock ${target} elements across the periodic table to unlock ${rewardLabel}!`;
      if (p.minimumMoleculeCount !== undefined) {
        description += ` Also discover at least ${p.minimumMoleculeCount} molecules to complete the Codex.`;
      }
      break;
    case 'molecule_slugs':
      description = `Discover ${target} target molecule${target > 1 ? 's' : ''} from this thematic collection.`;
      break;
    case 'pharma_count':
      description = `Discover ${target} molecule${target > 1 ? 's' : ''} with a pharmaceutical note.`;
      break;
    case 'solution_count':
      description = `Discover ${target} solution${target > 1 ? 's' : ''} from the catalogue.`;
      break;
    case 'atom_count_min':
      description = `Discover ${target} molecule${target > 1 ? 's' : ''} containing at least ${p.minimumAtomCount ?? 50} atoms.`;
      break;
    default:
      description = mission.description_fr;
  }

  return { title, description };
}

const MISSION_EN: Record<string, { title: string; description: string }> = {
  'thematic-1': { title: 'Pain Relief & NSAIDs', description: 'Synthesize 5 pain-relief and anti-inflammatory molecules.' },
  'thematic-2': { title: 'Antibiotic Arsenal', description: 'Discover 5 major hospital antibiotics.' },
  'thematic-3': { title: 'Hospital Emergency Kit', description: 'Synthesize 5 key emergency-care molecules.' },
  'thematic-4': { title: 'Essential Vitamins', description: 'Discover 8 essential vitamins.' },
  'thematic-5': { title: 'The 20 Amino Acids', description: 'Build all 20 proteinogenic amino acids.' },
  'thematic-6': { title: 'Cellular Energy', description: 'Assemble glucose, energetic nucleotides, and NAD⁺.' },
  'thematic-7': { title: 'Omega-3 & Lipids', description: 'Discover the landmark lipids and omega-3 molecules.' },
  'thematic-8': { title: 'Living Breath & Light', description: 'Rebuild heme B and chlorophyll A.' },
  'thematic-9': { title: 'The Perfumer’s Organ', description: 'Discover 7 emblematic fragrance molecules.' },
  'thematic-10': { title: 'The Chemist’s Palette', description: 'Recreate historical and fluorescent colors.' },
  'thematic-11': { title: 'Mineralogy Cabinet', description: 'Collect 7 mineralogical treasures.' },
  'thematic-12': { title: 'Impossible Geometries', description: 'Build the 4 most distinctive endgame geometries.' },
  'thematic-13': { title: 'Master of Carbon', description: 'Synthesize C₆₀ and C₇₀ carbon cages.' },
  'thematic-14': { title: 'Codex Completion', description: 'Discover all 1,158 molecules in the catalogue.' },
};

const ACHIEVEMENT_EN: Record<string, { title: string; description: string }> = {
  noble_he: { title: 'Helium Badge (Period 1)', description: 'Complete Period 1 and unlock Helium (He).' },
  noble_ne: { title: 'Neon Badge (Period 2)', description: 'Complete Period 2 and unlock Neon (Ne) + Ions + Daily Challenge.' },
  noble_ar: { title: 'Argon Badge (Period 3)', description: 'Complete Period 3 and unlock Argon (Ar).' },
  noble_kr: { title: 'Krypton Badge (Period 4)', description: 'Complete Period 4 and unlock Krypton (Kr).' },
  noble_xe: { title: 'Xenon Badge (Period 5)', description: 'Complete Period 5 and unlock Xenon (Xe).' },
  noble_rn: { title: 'Radon Badge (Period 6)', description: 'Complete Period 6 and unlock Radon (Rn).' },
  noble_og: { title: 'Oganesson Badge (Period 7)', description: 'Unlock element 118 and complete the entire periodic table!' },
  first_breath: { title: 'First Breath', description: 'Discover Dihydrogen (H₂) or Dioxygen (O₂).' },
  organic_chemist: { title: 'Organic Chemist', description: 'Discover 10 molecules containing Carbon (C).' },
  mirror_mirror: { title: 'Mirror, Mirror', description: 'Discover your first constitutional isomer pair.' },
  fully_charged: { title: 'Fully Charged', description: 'Discover your first cation or anion.' },
  lord_of_rings: { title: 'Lord of the Rings', description: 'Discover 5 cyclic molecules.' },
  diligent_daily: { title: 'Lab Regular', description: 'Complete 7 Daily Molecule challenges.' },
  pharmacist: { title: 'Head Pharmacist', description: 'Synthesize Paracetamol, Aspirin, or Caffeine.' },
  master_mendeleev: { title: 'Master of Mendeleev', description: 'Unlock all 118 elements of the periodic table!' },
  codex_explorer: { title: 'Codex Explorer', description: 'Discover 50 distinct molecules in the lab.' },
  codex_scholar: { title: 'Molecular Scholar', description: 'Discover 150 distinct molecules.' },
  codex_savant: { title: 'Lab Savant', description: 'Discover 300 distinct molecules.' },
  codex_grandmaster: { title: 'Living Encyclopedia', description: 'Discover all 1,158 molecules in the Codex!' },
  organic_master: { title: 'Organic Grandmaster', description: 'Discover 50 molecules containing Carbon (C).' },
  ion_master: { title: 'High Voltage', description: 'Discover 15 different ions (cations or anions).' },
  ring_master: { title: 'Ring Architect', description: 'Discover 25 cyclic molecules.' },
  isomer_master: { title: 'Isomer Master', description: 'Discover 10 constitutional isomer families.' },
  genetic_code: { title: 'Genetic Code', description: 'Synthesize all 5 DNA & RNA nucleobases (A, G, C, T, U).' },
  neurochemist: { title: 'Neurochemist', description: 'Synthesize 3 neurotransmitters (Dopamine, Serotonin, Adrenaline, Noradrenaline, Acetylcholine, or Histamine).' },
  sweet_lab: { title: 'Sweet Alchemy', description: 'Synthesize both Glucose and Fructose (C₆H₁₂O₆ isomers).' },
  nuclear_pioneer: { title: 'Nuclear Pioneer', description: 'Synthesize 3 actinide or superheavy compounds (e.g. UO₂, UF₆, PuO₂, ThO₂, RfCl₄, HsO₄…).' },
  redox_master: { title: 'Redox Master', description: 'Synthesize 4 key redox species (Fe₂(SO₄)₃, K₂Cr₂O₇, KMnO₄, Na₂S₂O₃, S₄O₆²⁻, S₂O₈²⁻, I₃⁻, MnSO₄, Cr₂(SO₄)₃, or Ce(SO₄)₂).' },
  periodic_alchemist: { title: 'Universal Alchemist', description: 'Discover at least 1 molecule for each of the 111 reactive elements!' },
  pharma_apprentice: { title: 'Pharmacy Apprentice', description: 'Discover 15 molecules with a pharmaceutical note.' },
  pharma_collector: { title: 'Hospital Collector', description: 'Discover 50 molecules with a pharmaceutical note.' },
  pharmacopoeia_master: { title: 'Master Pharmacist', description: 'Discover 100 molecules with a pharmaceutical note.' },
  pharmacopoeia_grandmaster: { title: 'Medical Academy', description: 'Discover 200 molecules with a pharmaceutical note.' },
  solution_master: { title: 'Solutions Master', description: 'Discover all 32 solutions in the extended catalogue.' },
  noble_rebel: { title: 'Rulebreaker', description: 'Synthesize xenon difluoride, XeF₂, the game’s first noble-gas compound.' },
  molecular_titan: { title: 'Molecular Titan', description: 'Build a molecule containing at least 50 atoms.' },
  giant_architect: { title: 'Giant Architect', description: 'Build a giant molecule containing at least 100 atoms.' },
  carbon_master: { title: 'Carbon Master', description: 'Discover buckminsterfullerene C₆₀ and fullerene C₇₀.' },
};

export function getAchievementText(
  ach: AchievementDefinition,
  locale: LocaleCode = currentLocale
): { title: string; description: string } {
  if (locale === 'fr') {
    return { title: ach.title_fr, description: ach.description_fr };
  }
  return ACHIEVEMENT_EN[ach.code] ?? { title: ach.title_fr, description: ach.description_fr };
}
