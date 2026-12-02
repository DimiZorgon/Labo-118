import { ATOM_BY_SYMBOL } from './atoms';
import { EXTRA_MOLECULE_SPECS } from './moleculesExtra';
import { EXPANDED_MOLECULE_SEEDS } from './moleculesExpanded';
import { PRECOMPUTED_MOLECULE_HASHES } from './precomputedHashes';
import {
  computeAtomComposition,
  computeCanonicalGraphHash,
  computeDisplayFormula,
  computeHillFormula,
  hasRing,
  isConnectedGraph,
  parseRawMoleculeGraph,
} from '../engine/chemistry';
import type {
  AcademicInfo,
  AutoUnlockIsomer,
  MoleculeDefinition,
  MoleculeGraphJSON,
  RawMoleculeEdge,
  RawMoleculeNode,
} from '../types/chemistry';

export const TIER_REWARD_NA: Record<1 | 2 | 3 | 4 | 5, number> = {
  1: 1,
  2: 2,
  3: 3,
  4: 5,
  5: 8,
};

function skeletonWithH(
  heavySymbols: string[],
  heavyEdges: [number, number][],
  hCounts: number[] = []
): MoleculeGraphJSON {
  const nodes: RawMoleculeNode[] = heavySymbols.map((symbol, i) => ({
    id: `a${i}`,
    symbol,
  }));
  const edges: RawMoleculeEdge[] = heavyEdges.map(([u, v]) => ({
    source: `a${u}`,
    target: `a${v}`,
  }));

  let hIdx = 0;
  for (let i = 0; i < heavySymbols.length; i++) {
    const count = hCounts[i] ?? 0;
    for (let k = 0; k < count; k++) {
      const hId = `h${hIdx++}`;
      nodes.push({ id: hId, symbol: 'H' });
      edges.push({ source: `a${i}`, target: hId });
    }
  }
  return { nodes, edges };
}

interface RawMoleculeSeed {
  slug: string;
  name_fr: string;
  name_en: string;
  formulaOverride?: string;
  charge?: number;
  is_solution?: boolean;
  graph: MoleculeGraphJSON;
  fun_description_fr: string;
  academic: Omit<AcademicInfo, 'molar_mass'>;
  reward_na: number;
  difficulty_tier: 1 | 2 | 3 | 4 | 5;
  auto_unlock_isomers?: AutoUnlockIsomer[];
}

const RAW_SEEDS: RawMoleculeSeed[] = [
  // =========================================================================
  // PÉRIODE 1 — Tutoriel & départ
  // =========================================================================
  {
    slug: 'h2',
    name_fr: 'Dihydrogène',
    name_en: 'Hydrogen gas',
    graph: skeletonWithH(['H', 'H'], [[0, 1]]),
    fun_description_fr:
      'La toute première molécule de l’univers ! Ultra-légère, elle fait briller les étoiles et propulse les fusées.',
    academic: {
      geometry: 'Linéaire (180°)',
      polarity: 'Apolaire',
      chemical_family: 'Corps simple diatomique',
      bonds_summary: '1 liaison covalente simple H–H',
      iupac_name: 'Dihydrogène',
    },
    reward_na: 1,
    difficulty_tier: 1,
  },

  // =========================================================================
  // PÉRIODE 2 — Chimie de la vie, oxydes, hydrocarbures & isomères
  // =========================================================================
  {
    slug: 'o2',
    name_fr: 'Dioxygène',
    name_en: 'Oxygen gas',
    graph: skeletonWithH(['O', 'O'], [[0, 1]]),
    fun_description_fr:
      'L’air que nous respirons en contient 21 %. Sans lui, pas de feu… ni de respiration cellulaire !',
    academic: {
      geometry: 'Linéaire (180°)',
      polarity: 'Apolaire',
      chemical_family: 'Corps simple diatomique',
      bonds_summary: '1 liaison double O=O',
      iupac_name: 'Dioxygène',
    },
    reward_na: 1,
    difficulty_tier: 1,
  },
  {
    slug: 'o3',
    name_fr: 'Ozone',
    name_en: 'Ozone',
    graph: skeletonWithH(['O', 'O', 'O'], [[0, 1], [1, 2]]),
    fun_description_fr:
      'Notre bouclier anti-UV dans la stratosphère ! Il dégage aussi cette odeur fraîche après un orage.',
    academic: {
      geometry: 'Coudée (~116.8°)',
      polarity: 'Polaire',
      chemical_family: 'Allotrope de l’oxygène',
      bonds_summary: 'Liaisons O–O résonantes (ordre 1,5)',
      iupac_name: 'Trioxygène',
    },
    reward_na: 2,
    difficulty_tier: 2,
    auto_unlock_isomers: [
      {
        name_fr: 'Formes mésomères de l’ozone',
        type: 'tautomer',
        note_fr: 'Délocalisation des électrons π sur les deux liaisons O–O.',
      },
    ],
  },
  {
    slug: 'h2o',
    name_fr: 'Eau',
    name_en: 'Water',
    graph: skeletonWithH(['O'], [], [2]),
    fun_description_fr:
      'L’élixir de la vie ! Sa forme coudée en fait un solvant exceptionnel capable de faire flotter la glace.',
    academic: {
      geometry: 'Coudée (104.5°)',
      polarity: 'Fortement polaire',
      chemical_family: 'Oxyde d’hydrogène',
      bonds_summary: '2 liaisons simples O–H',
      iupac_name: 'Oxydane',
    },
    reward_na: 1,
    difficulty_tier: 1,
  },
  {
    slug: 'h2o2',
    name_fr: 'Peroxyde d’hydrogène',
    name_en: 'Hydrogen peroxide',
    formulaOverride: 'H2O2',
    graph: skeletonWithH(['O', 'O'], [[0, 1]], [1, 1]),
    fun_description_fr:
      'L’eau oxygénée de la trousse à pharmacie ! Elle mousse au contact d’une plaie en libérant du dioxygène.',
    academic: {
      geometry: 'Non planaire (angle dièdre ~111°)',
      polarity: 'Polaire',
      chemical_family: 'Peroxyde',
      bonds_summary: '1 liaison O–O, 2 liaisons O–H',
      iupac_name: 'Peroxyde d’hydrogène',
    },
    reward_na: 2,
    difficulty_tier: 2,
  },
  {
    slug: 'n2',
    name_fr: 'Diazote',
    name_en: 'Nitrogen gas',
    graph: skeletonWithH(['N', 'N'], [[0, 1]]),
    fun_description_fr:
      '78 % de l’atmosphère terrestre ! Sa triple liaison est si solide que peu d’êtres vivants arrivent à la casser.',
    academic: {
      geometry: 'Linéaire (180°)',
      polarity: 'Apolaire',
      chemical_family: 'Corps simple diatomique',
      bonds_summary: '1 liaison triple N≡N',
      iupac_name: 'Diazote',
    },
    reward_na: 1,
    difficulty_tier: 1,
  },
  {
    slug: 'nh3',
    name_fr: 'Ammoniac',
    name_en: 'Ammonia',
    formulaOverride: 'NH3',
    graph: skeletonWithH(['N'], [], [3]),
    fun_description_fr:
      'Gaz à l’odeur piquante indispensable aux engrais agricoles qui nourrissent la planète.',
    academic: {
      geometry: 'Pyramide trigonale (107°)',
      polarity: 'Polaire',
      chemical_family: 'Hydrure d’azote / Base faible',
      bonds_summary: '3 liaisons simples N–H',
      iupac_name: 'Azane',
    },
    reward_na: 1,
    difficulty_tier: 1,
  },
  {
    slug: 'n2h4',
    name_fr: 'Hydrazine',
    name_en: 'Hydrazine',
    formulaOverride: 'N2H4',
    graph: skeletonWithH(['N', 'N'], [[0, 1]], [2, 2]),
    fun_description_fr:
      'Un carburant spatial hyper-énergétique utilisé dans les propulseurs de satellites et sondes planétaires.',
    academic: {
      geometry: 'Pyramide sur chaque N',
      polarity: 'Polaire',
      chemical_family: 'Hydrure d’azote',
      bonds_summary: '1 liaison N–N, 4 liaisons N–H',
      iupac_name: 'Diazane',
    },
    reward_na: 2,
    difficulty_tier: 2,
  },
  {
    slug: 'no',
    name_fr: 'Monoxyde d’azote',
    name_en: 'Nitric oxide',
    formulaOverride: 'NO',
    graph: skeletonWithH(['N', 'O'], [[0, 1]]),
    fun_description_fr:
      'Une minuscule molécule messagère qui dilate nos vaisseaux sanguins — prix Nobel de médecine 1998 !',
    academic: {
      geometry: 'Linéaire (180°)',
      polarity: 'Faiblement polaire (radicalaire)',
      chemical_family: 'Oxyde d’azote',
      bonds_summary: 'Liaison multiple N=O (ordre 2,5)',
      iupac_name: 'Monoxyde d’azote',
    },
    reward_na: 2,
    difficulty_tier: 2,
  },
  {
    slug: 'no2',
    name_fr: 'Dioxyde d’azote',
    name_en: 'Nitrogen dioxide',
    formulaOverride: 'NO2',
    graph: skeletonWithH(['N', 'O', 'O'], [[0, 1], [0, 2]]),
    fun_description_fr:
      'Gaz brun-roux caractéristique de la pollution urbaine et des panaches de certains lancements de fusées.',
    academic: {
      geometry: 'Coudée (134°)',
      polarity: 'Polaire',
      chemical_family: 'Oxyde d’azote',
      bonds_summary: '2 liaisons N–O résonantes',
      iupac_name: 'Dioxyde d’azote',
    },
    reward_na: 2,
    difficulty_tier: 2,
  },
  {
    slug: 'n2o',
    name_fr: 'Protoxyde d’azote',
    name_en: 'Nitrous oxide',
    formulaOverride: 'N2O',
    graph: skeletonWithH(['N', 'N', 'O'], [[0, 1], [1, 2]]),
    fun_description_fr:
      'Surnommé « gaz hilarant », il est utilisé en médecine comme analgésique léger (MEOPA).',
    academic: {
      geometry: 'Linéaire (180°)',
      polarity: 'Faiblement polaire',
      chemical_family: 'Oxyde d’azote',
      bonds_summary: 'Liaisons résonantes N≡N–O / N=N=O',
      iupac_name: 'Oxyde de diazote',
    },
    reward_na: 2,
    difficulty_tier: 2,
  },
  {
    slug: 'hno3',
    name_fr: 'Acide nitrique',
    name_en: 'Nitric acid',
    formulaOverride: 'HNO3',
    graph: skeletonWithH(['N', 'O', 'O', 'O'], [[0, 1], [0, 2], [0, 3]], [0, 1, 0, 0]),
    fun_description_fr:
      'Un acide minéral puissant appelé « eau-forte » par les alchimistes, capable de graver le cuivre !',
    academic: {
      geometry: 'Trigonale plane autour de N (120°)',
      polarity: 'Fortement polaire',
      chemical_family: 'Acide fort (oxacide)',
      bonds_summary: '1 N=O, 1 N–O⁻, 1 N–OH',
      iupac_name: 'Acide nitrique',
    },
    reward_na: 2,
    difficulty_tier: 2,
  },
  {
    slug: 'ch4',
    name_fr: 'Méthane',
    name_en: 'Methane',
    graph: skeletonWithH(['C'], [], [4]),
    fun_description_fr:
      'Le plus simple des hydrocarbures : composant principal du gaz naturel… et des lacs glacés de Titan !',
    academic: {
      geometry: 'Tétraédrique (109.5°)',
      polarity: 'Apolaire',
      chemical_family: 'Alcane',
      bonds_summary: '4 liaisons simples C–H',
      iupac_name: 'Méthane',
    },
    reward_na: 1,
    difficulty_tier: 1,
  },
  {
    slug: 'co',
    name_fr: 'Monoxyde de carbone',
    name_en: 'Carbon monoxide',
    graph: skeletonWithH(['C', 'O'], [[0, 1]]),
    fun_description_fr:
      'Gaz incolore et inodore redoutable issu de combustions incomplètes : détecteur obligatoire !',
    academic: {
      geometry: 'Linéaire (180°)',
      polarity: 'Faiblement polaire',
      chemical_family: 'Oxyde de carbone',
      bonds_summary: '1 liaison triple C≡O',
      iupac_name: 'Monoxyde de carbone',
    },
    reward_na: 1,
    difficulty_tier: 1,
  },
  {
    slug: 'co2',
    name_fr: 'Dioxyde de carbone',
    name_en: 'Carbon dioxide',
    graph: skeletonWithH(['C', 'O', 'O'], [[0, 1], [0, 2]]),
    fun_description_fr:
      'Les bulles de ton soda, le carburant des plantes pour la photosynthèse et un acteur majeur du climat.',
    academic: {
      geometry: 'Linéaire (180°)',
      polarity: 'Apolaire (dipôles compensés)',
      chemical_family: 'Oxyde de carbone',
      bonds_summary: '2 liaisons doubles C=O',
      iupac_name: 'Dioxyde de carbone',
    },
    reward_na: 1,
    difficulty_tier: 1,
  },
  {
    slug: 'hcn',
    name_fr: 'Acide cyanhydrique',
    name_en: 'Hydrogen cyanide',
    formulaOverride: 'HCN',
    graph: skeletonWithH(['C', 'N'], [[0, 1]], [1, 0]),
    fun_description_fr:
      'Célèbre pour son odeur d’amande amère et sa présence dans les noyaux d’abricots et les nuages interstellaires.',
    academic: {
      geometry: 'Linéaire (180°)',
      polarity: 'Fortement polaire',
      chemical_family: 'Nitrile / Acide faible',
      bonds_summary: '1 C–H simple, 1 C≡N triple',
      iupac_name: 'Méthanenitrile',
    },
    reward_na: 2,
    difficulty_tier: 2,
  },
  {
    slug: 'c2h6',
    name_fr: 'Éthane',
    name_en: 'Ethane',
    graph: skeletonWithH(['C', 'C'], [[0, 1]], [3, 3]),
    fun_description_fr:
      'Le petit frère du méthane : deux carbones soudés entourés d’une couronne de six hydrogènes.',
    academic: {
      geometry: 'Double tétraèdre (109.5°)',
      polarity: 'Apolaire',
      chemical_family: 'Alcane',
      bonds_summary: '1 C–C simple, 6 C–H simples',
      iupac_name: 'Éthane',
    },
    reward_na: 1,
    difficulty_tier: 1,
  },
  {
    slug: 'c2h4',
    name_fr: 'Éthylène',
    name_en: 'Ethylene',
    graph: skeletonWithH(['C', 'C'], [[0, 1]], [2, 2]),
    fun_description_fr:
      'L’hormone végétale qui fait mûrir les bananes et les pommes ! Aussi la brique de base du polyéthylène.',
    academic: {
      geometry: 'Planaire trigonale (120°)',
      polarity: 'Apolaire',
      chemical_family: 'Alcène',
      bonds_summary: '1 C=C double, 4 C–H simples',
      iupac_name: 'Éthène',
    },
    reward_na: 2,
    difficulty_tier: 2,
  },
  {
    slug: 'c2h2',
    name_fr: 'Acétylène',
    name_en: 'Acetylene',
    graph: skeletonWithH(['C', 'C'], [[0, 1]], [1, 1]),
    fun_description_fr:
      'Sa flamme bleue atteint plus de 3 000 °C dans les chalumeaux des soudeurs !',
    academic: {
      geometry: 'Linéaire (180°)',
      polarity: 'Apolaire',
      chemical_family: 'Alcyne',
      bonds_summary: '1 C≡C triple, 2 C–H simples',
      iupac_name: 'Éthyne',
    },
    reward_na: 2,
    difficulty_tier: 2,
  },
  {
    slug: 'ch3oh',
    name_fr: 'Méthanol',
    name_en: 'Methanol',
    graph: skeletonWithH(['C', 'O'], [[0, 1]], [3, 1]),
    fun_description_fr:
      'Appelé jadis « esprit de bois », c’est l’alcool le plus simple — carburant de course mais toxique à boire !',
    academic: {
      geometry: 'Tétraédrique sur C, coudée sur O',
      polarity: 'Polaire',
      chemical_family: 'Alcool',
      bonds_summary: '3 C–H, 1 C–O, 1 O–H',
      iupac_name: 'Méthanol',
    },
    reward_na: 1,
    difficulty_tier: 1,
  },
  {
    slug: 'ch2o',
    name_fr: 'Formaldéhyde',
    name_en: 'Formaldehyde',
    graph: skeletonWithH(['C', 'O'], [[0, 1]], [2, 0]),
    fun_description_fr:
      'Le plus petit aldéhyde : célèbre sous le nom de formol pour conserver les spécimens biologiques.',
    academic: {
      geometry: 'Trigonale plane (120°)',
      polarity: 'Polaire',
      chemical_family: 'Aldéhyde',
      bonds_summary: '1 C=O double, 2 C–H simples',
      iupac_name: 'Méthanal',
    },
    reward_na: 2,
    difficulty_tier: 2,
  },
  {
    slug: 'hcooh',
    name_fr: 'Acide formique',
    name_en: 'Formic acid',
    graph: skeletonWithH(['C', 'O', 'O'], [[0, 1], [0, 2]], [1, 0, 1]),
    fun_description_fr:
      'Le venin piquant des fourmis rouges et des poils d’orties ! Son nom vient du latin « formica ».',
    academic: {
      geometry: 'Trigonale plane sur C (120°)',
      polarity: 'Polaire',
      chemical_family: 'Acide carboxylique',
      bonds_summary: '1 C=O, 1 C–OH, 1 C–H',
      iupac_name: 'Acide méthanoïque',
    },
    reward_na: 2,
    difficulty_tier: 2,
  },
  {
    slug: 'h2co3',
    name_fr: 'Acide carbonique',
    name_en: 'Carbonic acid',
    formulaOverride: 'H2CO3',
    graph: skeletonWithH(['C', 'O', 'O', 'O'], [[0, 1], [0, 2], [0, 3]], [0, 0, 1, 1]),
    fun_description_fr:
      'Il se forme dès que du CO₂ se dissout dans l’eau : il acidifie l’eau pétillante… et régule le pH de notre sang !',
    academic: {
      geometry: 'Trigonale plane autour de C',
      polarity: 'Polaire',
      chemical_family: 'Diacide faible',
      bonds_summary: '1 C=O, 2 C–OH',
      iupac_name: 'Acide carbonique',
    },
    reward_na: 2,
    difficulty_tier: 2,
  },

  // --- PAIRE D'ISOMÈRES 1 : C2H6O (Éthanol vs Éther diméthylique) ---
  {
    slug: 'ethanol',
    name_fr: 'Éthanol',
    name_en: 'Ethanol',
    graph: skeletonWithH(['C', 'C', 'O'], [[0, 1], [1, 2]], [3, 2, 1]),
    fun_description_fr:
      'Antiseptique hospitalier incontournable et produit de la fermentation des levures. Isomère de l’éther diméthylique !',
    academic: {
      geometry: 'Tétraédrique sur C, coudée sur O',
      polarity: 'Polaire (liaisons hydrogène)',
      chemical_family: 'Alcool primaire',
      bonds_summary: '1 C–C, 1 C–O, 1 O–H, 5 C–H',
      iupac_name: 'Éthanol',
      pharma_note: 'Présent au catalogue hospitalier (antiseptique / antidote).',
    },
    reward_na: 2,
    difficulty_tier: 2,
  },
  {
    slug: 'dimethyl-ether',
    name_fr: 'Éther diméthylique',
    name_en: 'Dimethyl ether',
    graph: skeletonWithH(['C', 'O', 'C'], [[0, 1], [1, 2]], [3, 0, 3]),
    fun_description_fr:
      'Exactement les mêmes atomes que l’éthanol (C₂H₆O), mais l’oxygène est au milieu ! Résultat : un gaz au lieu d’un liquide.',
    academic: {
      geometry: 'Coudée sur O (~111°), tétraédrique sur C',
      polarity: 'Modérément polaire',
      chemical_family: 'Éther-oxyde',
      bonds_summary: '2 C–O, 6 C–H',
      iupac_name: 'Méthoxyméthane',
    },
    reward_na: 2,
    difficulty_tier: 2,
  },

  // --- PAIRE D'ISOMÈRES 2 : C2H4O2 (Acide acétique vs Formiate de méthyle) ---
  {
    slug: 'acetic-acid',
    name_fr: 'Acide acétique',
    name_en: 'Acetic acid',
    graph: skeletonWithH(['C', 'C', 'O', 'O'], [[0, 1], [1, 2], [1, 3]], [3, 0, 0, 1]),
    fun_description_fr:
      'La molécule qui donne tout son caractère piquant au vinaigre ! Indispensable aussi pour synthétiser l’aspirine.',
    academic: {
      geometry: 'Tétraédrique (CH₃) + trigonale plane (COOH)',
      polarity: 'Fortement polaire',
      chemical_family: 'Acide carboxylique',
      bonds_summary: '1 C–C, 1 C=O, 1 C–OH, 3 C–H',
      iupac_name: 'Acide éthanoïque',
    },
    reward_na: 2,
    difficulty_tier: 2,
  },
  {
    slug: 'methyl-formate',
    name_fr: 'Formiate de méthyle',
    name_en: 'Methyl formate',
    graph: skeletonWithH(['C', 'O', 'O', 'C'], [[0, 1], [0, 2], [2, 3]], [1, 0, 0, 3]),
    fun_description_fr:
      'Isomère parfumé de l’acide acétique ! Cet ester léger a même été détecté dans les nuages moléculaires de la Voie lactée.',
    academic: {
      geometry: 'Trigonale plane sur C=O, tétraédrique sur CH₃',
      polarity: 'Polaire',
      chemical_family: 'Ester',
      bonds_summary: '1 C=O, 2 C–O, 4 C–H',
      iupac_name: 'Méthanoate de méthyle',
    },
    reward_na: 3,
    difficulty_tier: 3,
  },

  // --- PAIRE D'ISOMÈRES 3 : C3H6O (Acétone vs Propanal) ---
  {
    slug: 'acetone',
    name_fr: 'Acétone',
    name_en: 'Acetone',
    graph: skeletonWithH(['C', 'C', 'C', 'O'], [[0, 1], [1, 2], [1, 3]], [3, 0, 3, 0]),
    fun_description_fr:
      'Le dissolvant roi des laboratoires de chimie ! Notre corps en produit même un peu lors d’un jeûne prolongé.',
    academic: {
      geometry: 'Trigonale plane au centre (C=O)',
      polarity: 'Polaire aprotique',
      chemical_family: 'Cétone',
      bonds_summary: '2 C–C, 1 C=O, 6 C–H',
      iupac_name: 'Propan-2-one',
    },
    reward_na: 2,
    difficulty_tier: 2,
  },
  {
    slug: 'propanal',
    name_fr: 'Propanal',
    name_en: 'Propanal',
    graph: skeletonWithH(['C', 'C', 'C', 'O'], [[0, 1], [1, 2], [2, 3]], [3, 2, 1, 0]),
    fun_description_fr:
      'Isomère de l’acétone : il suffit de déplacer l’oxygène du carbone central vers le bout de la chaîne !',
    academic: {
      geometry: 'Chaîne tétraédrique + extrémité trigonale plane',
      polarity: 'Polaire',
      chemical_family: 'Aldéhyde',
      bonds_summary: '2 C–C, 1 C=O, 6 C–H',
      iupac_name: 'Propanal',
    },
    reward_na: 2,
    difficulty_tier: 2,
  },

  // --- PAIRE D'ISOMÈRES 4 : C3H8O (Propan-1-ol vs Propan-2-ol) ---
  {
    slug: 'propan-1-ol',
    name_fr: 'Propan-1-ol',
    name_en: 'Propan-1-ol',
    graph: skeletonWithH(['C', 'C', 'C', 'O'], [[0, 1], [1, 2], [2, 3]], [3, 2, 2, 1]),
    fun_description_fr:
      'Un alcool à 3 carbones avec le groupe –OH tout au bout. Très utilisé dans les gels hydroalcooliques !',
    academic: {
      geometry: 'Chaîne tétraédrique',
      polarity: 'Polaire',
      chemical_family: 'Alcool primaire',
      bonds_summary: '2 C–C, 1 C–O, 1 O–H, 7 C–H',
      iupac_name: 'Propan-1-ol',
    },
    reward_na: 2,
    difficulty_tier: 2,
  },
  {
    slug: 'propan-2-ol',
    name_fr: 'Propan-2-ol (Isopropanol)',
    name_en: 'Isopropanol',
    graph: skeletonWithH(['C', 'C', 'C', 'O'], [[0, 1], [1, 2], [1, 3]], [3, 1, 3, 1]),
    fun_description_fr:
      'L’alcool isopropylique qui nettoie l’électronique et désinfecte la peau sans laisser de traces !',
    academic: {
      geometry: 'Chaîne ramifiée tétraédrique',
      polarity: 'Polaire',
      chemical_family: 'Alcool secondaire',
      bonds_summary: '2 C–C, 1 C–O, 1 O–H, 7 C–H',
      iupac_name: 'Propan-2-ol',
    },
    reward_na: 2,
    difficulty_tier: 2,
  },

  // --- PAIRE D'ISOMÈRES 5 : C4H10 (Butane vs Isobutane) ---
  {
    slug: 'propane',
    name_fr: 'Propane',
    name_en: 'Propane',
    graph: skeletonWithH(['C', 'C', 'C'], [[0, 1], [1, 2]], [3, 2, 3]),
    fun_description_fr:
      'Gaz des barbecues et des montgolfières : trois carbones alignés comme un petit zigzag.',
    academic: {
      geometry: 'Chaîne tétraédrique (109.5°)',
      polarity: 'Apolaire',
      chemical_family: 'Alcane',
      bonds_summary: '2 C–C, 8 C–H',
      iupac_name: 'Propane',
    },
    reward_na: 2,
    difficulty_tier: 2,
  },
  {
    slug: 'butane',
    name_fr: 'Butane',
    name_en: 'Butane',
    graph: skeletonWithH(['C', 'C', 'C', 'C'], [[0, 1], [1, 2], [2, 3]], [3, 2, 2, 3]),
    fun_description_fr:
      'Le gaz liquide de nos briquets ! Quatre carbones bien rangés en file indienne.',
    academic: {
      geometry: 'Chaîne tétraédrique linéaire',
      polarity: 'Apolaire',
      chemical_family: 'Alcane',
      bonds_summary: '3 C–C, 10 C–H',
      iupac_name: 'Butane',
    },
    reward_na: 2,
    difficulty_tier: 2,
  },
  {
    slug: 'isobutane',
    name_fr: 'Isobutane',
    name_en: 'Isobutane',
    graph: skeletonWithH(['C', 'C', 'C', 'C'], [[0, 1], [0, 2], [0, 3]], [1, 3, 3, 3]),
    fun_description_fr:
      'L’isomère ramifié du butane en forme de trépied ! Utilisé comme gaz réfrigérant écologique dans nos frigos.',
    academic: {
      geometry: 'Ramifiée tétraédrique',
      polarity: 'Apolaire',
      chemical_family: 'Alcane ramifié',
      bonds_summary: '3 C–C, 10 C–H',
      iupac_name: '2-Méthylpropane',
    },
    reward_na: 2,
    difficulty_tier: 2,
  },

  // --- CYCLES & STÉRÉOISOMÈRES AUTO-DÉBLOQUÉS ---
  {
    slug: 'cyclopropane',
    name_fr: 'Cyclopropane',
    name_en: 'Cyclopropane',
    graph: skeletonWithH(['C', 'C', 'C'], [[0, 1], [1, 2], [2, 0]], [2, 2, 2]),
    fun_description_fr:
      'Un triangle de 3 carbones ultra-tendu ! Les liaisons sont tellement pliées qu’elles ressemblent à des bananes.',
    academic: {
      geometry: 'Cycle triangulaire plan (60°)',
      polarity: 'Apolaire',
      chemical_family: 'Cycloalcane',
      bonds_summary: '3 C–C en cycle, 6 C–H',
      iupac_name: 'Cyclopropane',
    },
    reward_na: 2,
    difficulty_tier: 2,
  },
  {
    slug: 'but-2-ene',
    name_fr: 'But-2-ène',
    name_en: 'But-2-ene',
    graph: skeletonWithH(['C', 'C', 'C', 'C'], [[0, 1], [1, 2], [2, 3]], [3, 1, 1, 3]),
    fun_description_fr:
      'Un alcène à double liaison centrale célèbre en chimie organique pour ses deux formes géométriques Cis et Trans !',
    academic: {
      geometry: 'Double liaison plane C=C (120°)',
      polarity: 'Apolaire (E) / faiblement polaire (Z)',
      chemical_family: 'Alcène',
      bonds_summary: '1 C=C double, 2 C–C simples, 8 C–H',
      iupac_name: 'But-2-ène',
    },
    reward_na: 2,
    difficulty_tier: 2,
    auto_unlock_isomers: [
      {
        name_fr: '(Z)-But-2-ène (Cis)',
        type: 'stereoisomer',
        note_fr: 'Les deux groupes –CH₃ sont du même côté de la double liaison C=C.',
      },
      {
        name_fr: '(E)-But-2-ène (Trans)',
        type: 'stereoisomer',
        note_fr: 'Les deux groupes –CH₃ sont de part et d’autre de la double liaison C=C.',
      },
    ],
  },
  {
    slug: 'but-1-ene',
    name_fr: 'But-1-ène',
    name_en: 'But-1-ene',
    graph: skeletonWithH(['C', 'C', 'C', 'C'], [[0, 1], [1, 2], [2, 3]], [2, 1, 2, 3]),
    fun_description_fr:
      'Isomère de position du but-2-ène : ici la double liaison s’est glissée tout au bout de la chaîne !',
    academic: {
      geometry: 'Trigonale plane en C1=C2, tétraédrique ailleurs',
      polarity: 'Très faiblement polaire',
      chemical_family: 'Alcène terminal',
      bonds_summary: '1 C=C, 2 C–C, 8 C–H',
      iupac_name: 'But-1-ène',
    },
    reward_na: 2,
    difficulty_tier: 2,
  },
  {
    slug: 'cyclobutane',
    name_fr: 'Cyclobutane',
    name_en: 'Cyclobutane',
    graph: skeletonWithH(['C', 'C', 'C', 'C'], [[0, 1], [1, 2], [2, 3], [3, 0]], [2, 2, 2, 2]),
    fun_description_fr:
      'Un carré de 4 carbones légèrement plissé — troisième membre de la famille C₄H₈ avec les butènes !',
    academic: {
      geometry: 'Cycle à 4 carbones légèrement plissé',
      polarity: 'Apolaire',
      chemical_family: 'Cycloalcane',
      bonds_summary: '4 C–C cycliques, 8 C–H',
      iupac_name: 'Cyclobutane',
    },
    reward_na: 3,
    difficulty_tier: 3,
  },
  {
    slug: 'benzene',
    name_fr: 'Benzène',
    name_en: 'Benzene',
    graph: skeletonWithH(
      ['C', 'C', 'C', 'C', 'C', 'C'],
      [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 0]],
      [1, 1, 1, 1, 1, 1]
    ),
    fun_description_fr:
      'L’hexagone mythique de la chimie organique ! Kekulé dit l’avoir imaginé en rêvant d’un serpent se mordant la queue.',
    academic: {
      geometry: 'Hexagone parfait plan (120°)',
      polarity: 'Apolaire',
      chemical_family: 'Hydrocarbure aromatique',
      bonds_summary: '6 liaisons C–C aromatiques conjuguées, 6 C–H',
      iupac_name: 'Benzène',
    },
    reward_na: 3,
    difficulty_tier: 3,
    auto_unlock_isomers: [
      {
        name_fr: 'Formes de Kekulé (résonance)',
        type: 'tautomer',
        note_fr: 'Les 6 électrons π forment un anneau délocalisé parfaitement symétrique.',
      },
    ],
  },
  {
    slug: 'cyclohexane',
    name_fr: 'Cyclohexane',
    name_en: 'Cyclohexane',
    graph: skeletonWithH(
      ['C', 'C', 'C', 'C', 'C', 'C'],
      [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 0]],
      [2, 2, 2, 2, 2, 2]
    ),
    fun_description_fr:
      'Le roi des cycles saturés ! Il adore adopter une forme de « chaise longue » pour éviter toute tension.',
    academic: {
      geometry: 'Conformation chaise (angles 109.5°)',
      polarity: 'Apolaire',
      chemical_family: 'Cycloalcane',
      bonds_summary: '6 C–C simples cycliques, 12 C–H',
      iupac_name: 'Cyclohexane',
    },
    reward_na: 3,
    difficulty_tier: 3,
    auto_unlock_isomers: [
      {
        name_fr: 'Conformères Chaise & Bateau',
        type: 'conformer',
        note_fr: 'Interconversion rapide en 3D par rotation autour des liaisons C–C.',
      },
    ],
  },
  {
    slug: 'urea',
    name_fr: 'Urée',
    name_en: 'Urea',
    graph: skeletonWithH(['C', 'O', 'N', 'N'], [[0, 1], [0, 2], [0, 3]], [0, 0, 2, 2]),
    fun_description_fr:
      'En 1828, sa synthèse artificielle par Wöhler prouva que la chimie du vivant suit exactement les mêmes lois que la chimie minérale !',
    academic: {
      geometry: 'Planaire autour du carbone central',
      polarity: 'Fortement polaire',
      chemical_family: 'Carbamide',
      bonds_summary: '1 C=O, 2 C–N, 4 N–H',
      iupac_name: 'Diaminométhanone',
    },
    reward_na: 2,
    difficulty_tier: 2,
  },
  {
    slug: 'ch3nh2',
    name_fr: 'Méthylamine',
    name_en: 'Methylamine',
    graph: skeletonWithH(['C', 'N'], [[0, 1]], [3, 2]),
    fun_description_fr:
      'De l’ammoniac où un hydrogène a cédé sa place à un méthyle : c’est une brique très courante en synthèse pharmaceutique.',
    academic: {
      geometry: 'Tétraédrique sur C, pyramidale sur N',
      polarity: 'Polaire',
      chemical_family: 'Amine primaire',
      bonds_summary: '1 C–N, 3 C–H, 2 N–H',
      iupac_name: 'Méthanamine',
    },
    reward_na: 2,
    difficulty_tier: 2,
  },
  {
    slug: 'glycine',
    name_fr: 'Glycine',
    name_en: 'Glycine',
    graph: skeletonWithH(['N', 'C', 'C', 'O', 'O'], [[0, 1], [1, 2], [2, 3], [2, 4]], [2, 2, 0, 0, 1]),
    fun_description_fr:
      'Le plus petit des 20 acides aminés qui construisent nos protéines — on en a même trouvé sur la comète Tchouri !',
    academic: {
      geometry: 'Chaîne tétraédrique + groupe carboxyle plan',
      polarity: 'Très polaire (zwitterion en solution)',
      chemical_family: 'Acide α-aminé',
      bonds_summary: '1 C–N, 1 C–C, 1 C=O, 1 C–OH, 2 N–H, 2 C–H',
      iupac_name: 'Acide 2-aminoéthanoïque',
    },
    reward_na: 3,
    difficulty_tier: 3,
  },
  {
    slug: 'hf',
    name_fr: 'Fluorure d’hydrogène',
    name_en: 'Hydrogen fluoride',
    formulaOverride: 'HF',
    graph: skeletonWithH(['F'], [], [1]),
    fun_description_fr:
      'Un acide si réactif qu’il attaque même le verre ! Il faut le conserver dans des flacons en plastique.',
    academic: {
      geometry: 'Linéaire (180°)',
      polarity: 'Très fortement polaire',
      chemical_family: 'Halogénure d’hydrogène',
      bonds_summary: '1 liaison polaire H–F',
      iupac_name: 'Fluorane',
    },
    reward_na: 2,
    difficulty_tier: 2,
  },
  {
    slug: 'cf4',
    name_fr: 'Tétrafluorométhane',
    name_en: 'Carbon tetrafluoride',
    graph: skeletonWithH(['C', 'F', 'F', 'F', 'F'], [[0, 1], [0, 2], [0, 3], [0, 4]]),
    fun_description_fr:
      'Un méthane blindé de 4 fluors ! Ses liaisons C–F sont parmi les plus solides de toute la chimie.',
    academic: {
      geometry: 'Tétraédrique (109.5°)',
      polarity: 'Apolaire',
      chemical_family: 'Perfluorocarbure',
      bonds_summary: '4 liaisons simples C–F',
      iupac_name: 'Tétrafluorométhane',
    },
    reward_na: 2,
    difficulty_tier: 2,
  },
  {
    slug: 'bf3',
    name_fr: 'Trifluorure de bore',
    name_en: 'Boron trifluoride',
    formulaOverride: 'BF3',
    graph: skeletonWithH(['B', 'F', 'F', 'F'], [[0, 1], [0, 2], [0, 3]]),
    fun_description_fr:
      'Un triangle parfaitement plat et un grand classique des cours de chimie comme « acide de Lewis » affamé d’électrons.',
    academic: {
      geometry: 'Trigonale plane (120°)',
      polarity: 'Apolaire',
      chemical_family: 'Halogénure de bore',
      bonds_summary: '3 liaisons simples B–F',
      iupac_name: 'Trifluoroborane',
    },
    reward_na: 2,
    difficulty_tier: 2,
  },
  {
    slug: 'lih',
    name_fr: 'Hydrure de lithium',
    name_en: 'Lithium hydride',
    formulaOverride: 'LiH',
    graph: skeletonWithH(['Li'], [], [1]),
    fun_description_fr:
      'Le plus léger des sels ! Utilisé pour stocker de grandes quantités d’hydrogène sous un tout petit volume.',
    academic: {
      geometry: 'Linéaire (liaison ionique)',
      polarity: 'Ionique (Li⁺ H⁻)',
      chemical_family: 'Hydrure métallique',
      bonds_summary: 'Liaison ionique Li–H',
      iupac_name: 'Hydrure de lithium',
    },
    reward_na: 2,
    difficulty_tier: 2,
  },
  {
    slug: 'lioh',
    name_fr: 'Hydroxyde de lithium',
    name_en: 'Lithium hydroxide',
    formulaOverride: 'LiOH',
    graph: skeletonWithH(['Li', 'O'], [[0, 1]], [0, 1]),
    fun_description_fr:
      'Le héros méconnu d’Apollo 13 ! Les cartouches de LiOH purifient l’air des cabines spatiales en absorbant le CO₂.',
    academic: {
      geometry: 'Linéaire / Ionique',
      polarity: 'Ionique / Polaire',
      chemical_family: 'Base forte',
      bonds_summary: 'Liaison ionique Li–O, covalente O–H',
      iupac_name: 'Hydroxyde de lithium',
    },
    reward_na: 2,
    difficulty_tier: 2,
  },
  {
    slug: 'beh2',
    name_fr: 'Hydrure de béryllium',
    name_en: 'Beryllium hydride',
    formulaOverride: 'BeH2',
    graph: skeletonWithH(['Be'], [], [2]),
    fun_description_fr:
      'Un modèle d’école de la géométrie VSEPR : parfaitement rectiligne à 180° !',
    academic: {
      geometry: 'Linéaire (180°)',
      polarity: 'Apolaire',
      chemical_family: 'Hydrure alcalino-terreux',
      bonds_summary: '2 liaisons covalentes Be–H',
      iupac_name: 'Dihydrure de béryllium',
    },
    reward_na: 2,
    difficulty_tier: 2,
  },

  // =========================================================================
  // PÉRIODE 3 — Sels, acides minéraux & SYSTÈME D'IONS
  // =========================================================================
  {
    slug: 'oh-minus',
    name_fr: 'Ion hydroxyde',
    name_en: 'Hydroxide ion',
    formulaOverride: 'OH-',
    charge: -1,
    graph: skeletonWithH(['O'], [], [1]),
    fun_description_fr:
      'Le champion du pH basique ! Plus une solution contient d’ions OH⁻, plus elle est alcaline.',
    academic: {
      geometry: 'Linéaire',
      polarity: 'Anion (-1)',
      chemical_family: 'Anion polyatomique / Base forte',
      bonds_summary: '1 liaison O–H',
      iupac_name: 'Hydroxyde',
    },
    reward_na: 2,
    difficulty_tier: 2,
  },
  {
    slug: 'nh4-plus',
    name_fr: 'Ion ammonium',
    name_en: 'Ammonium ion',
    formulaOverride: 'NH4+',
    charge: 1,
    graph: skeletonWithH(['N'], [], [4]),
    fun_description_fr:
      'Quand l’ammoniac capture un proton H⁺, il devient un tétraèdre parfait très apprécié des racines des plantes !',
    academic: {
      geometry: 'Tétraédrique (109.5°)',
      polarity: 'Cation (+1)',
      chemical_family: 'Cation polyatomique',
      bonds_summary: '4 liaisons équivalentes N–H',
      iupac_name: 'Azanium',
    },
    reward_na: 2,
    difficulty_tier: 2,
  },
  {
    slug: 'h3o-plus',
    name_fr: 'Ion oxonium (Hydronium)',
    name_en: 'Hydronium ion',
    formulaOverride: 'H3O+',
    charge: 1,
    graph: skeletonWithH(['O'], [], [3]),
    fun_description_fr:
      'La véritable forme des protons acides dans l’eau : une molécule d’eau qui porte un H⁺ sur le dos !',
    academic: {
      geometry: 'Pyramide trigonale (~113°)',
      polarity: 'Cation (+1)',
      chemical_family: 'Cation polyatomique / Acide',
      bonds_summary: '3 liaisons O–H',
      iupac_name: 'Oxonium',
    },
    reward_na: 2,
    difficulty_tier: 2,
  },
  {
    slug: 'no3-minus',
    name_fr: 'Ion nitrate',
    name_en: 'Nitrate ion',
    formulaOverride: 'NO3-',
    charge: -1,
    graph: skeletonWithH(['N', 'O', 'O', 'O'], [[0, 1], [0, 2], [0, 3]]),
    fun_description_fr:
      'Un triangle plat d’oxygènes autour de l’azote : essentiel aux plantes mais à surveiller dans les nappes phréatiques.',
    academic: {
      geometry: 'Trigonale plane (120°)',
      polarity: 'Anion (-1)',
      chemical_family: 'Oxoanion',
      bonds_summary: '3 liaisons N–O résonantes (1 N=O + 2 N–O⁻)',
      iupac_name: 'Nitrate',
    },
    reward_na: 3,
    difficulty_tier: 3,
  },
  {
    slug: 'co3-2minus',
    name_fr: 'Ion carbonate',
    name_en: 'Carbonate ion',
    formulaOverride: 'CO32-',
    charge: -2,
    graph: skeletonWithH(['C', 'O', 'O', 'O'], [[0, 1], [0, 2], [0, 3]]),
    fun_description_fr:
      'Le bâtisseur des coquillages, des récifs coralliens et des falaises de craie blanche !',
    academic: {
      geometry: 'Trigonale plane (120°)',
      polarity: 'Anion (-2)',
      chemical_family: 'Oxoanion',
      bonds_summary: '1 C=O, 2 C–O⁻ (résonantes)',
      iupac_name: 'Carbonate',
    },
    reward_na: 3,
    difficulty_tier: 3,
  },
  {
    slug: 'hco3-minus',
    name_fr: 'Ion hydrogénocarbonate',
    name_en: 'Bicarbonate ion',
    formulaOverride: 'HCO3-',
    charge: -1,
    graph: skeletonWithH(['C', 'O', 'O', 'O'], [[0, 1], [0, 2], [0, 3]], [0, 0, 0, 1]),
    fun_description_fr:
      'Le grand tampon du sang humain : il transporte le CO₂ de nos muscles jusqu’aux poumons.',
    academic: {
      geometry: 'Trigonale plane sur C',
      polarity: 'Anion (-1)',
      chemical_family: 'Oxoanion ampholyte',
      bonds_summary: '1 C=O, 1 C–O⁻, 1 C–OH',
      iupac_name: 'Hydrogénocarbonate',
    },
    reward_na: 3,
    difficulty_tier: 3,
  },
  {
    slug: 'so4-2minus',
    name_fr: 'Ion sulfate',
    name_en: 'Sulfate ion',
    formulaOverride: 'SO42-',
    charge: -2,
    graph: skeletonWithH(['S', 'O', 'O', 'O', 'O'], [[0, 1], [0, 2], [0, 3], [0, 4]]),
    fun_description_fr:
      'Un tétraèdre de 4 oxygènes autour du soufre, abondant dans l’eau de mer et le gypse du plâtre !',
    academic: {
      geometry: 'Tétraédrique (109.5°)',
      polarity: 'Anion (-2)',
      chemical_family: 'Oxoanion',
      bonds_summary: '2 S=O, 2 S–O⁻ (résonance)',
      iupac_name: 'Sulfate',
    },
    reward_na: 3,
    difficulty_tier: 3,
  },
  {
    slug: 'clo-minus',
    name_fr: 'Ion hypochlorite',
    name_en: 'Hypochlorite ion',
    formulaOverride: 'ClO-',
    charge: -1,
    graph: skeletonWithH(['Cl', 'O'], [[0, 1]]),
    fun_description_fr:
      'L’agent actif de l’eau de Javel et de la désinfection des piscines !',
    academic: {
      geometry: 'Linéaire',
      polarity: 'Anion (-1)',
      chemical_family: 'Oxoanion oxydant',
      bonds_summary: '1 liaison Cl–O',
      iupac_name: 'Hypochlorite',
    },
    reward_na: 2,
    difficulty_tier: 2,
  },
  {
    slug: 'cn-minus',
    name_fr: 'Ion cyanure',
    name_en: 'Cyanide ion',
    formulaOverride: 'CN-',
    charge: -1,
    graph: skeletonWithH(['C', 'N'], [[0, 1]]),
    fun_description_fr:
      'Un petit anion à triple liaison redoutable : il se fixe irréversiblement sur les enzymes respiratoires.',
    academic: {
      geometry: 'Linéaire (180°)',
      polarity: 'Anion (-1)',
      chemical_family: 'Anion pseudo-halogénure',
      bonds_summary: '1 liaison triple C≡N',
      iupac_name: 'Cyanure',
    },
    reward_na: 3,
    difficulty_tier: 3,
  },
  {
    slug: 'po4-3minus',
    name_fr: 'Ion phosphate',
    name_en: 'Phosphate ion',
    formulaOverride: 'PO43-',
    charge: -3,
    graph: skeletonWithH(['P', 'O', 'O', 'O', 'O'], [[0, 1], [0, 2], [0, 3], [0, 4]]),
    fun_description_fr:
      'La colonne vertébrale de notre ADN et la batterie énergétique (ATP) de toutes nos cellules !',
    academic: {
      geometry: 'Tétraédrique (109.5°)',
      polarity: 'Anion (-3)',
      chemical_family: 'Oxoanion biologique',
      bonds_summary: '1 P=O, 3 P–O⁻ (résonance)',
      iupac_name: 'Phosphate',
    },
    reward_na: 3,
    difficulty_tier: 3,
  },
  {
    slug: 'nacl',
    name_fr: 'Chlorure de sodium',
    name_en: 'Sodium chloride',
    formulaOverride: 'NaCl',
    graph: skeletonWithH(['Na', 'Cl'], [[0, 1]]),
    fun_description_fr:
      'Le sel de table et le sérum physiologique des hôpitaux : un métal explosif + un gaz toxique = vital !',
    academic: {
      geometry: 'Paire ionique / Réseau cubique',
      polarity: 'Ionique (Na⁺ Cl⁻)',
      chemical_family: 'Halogénure alcalin',
      bonds_summary: 'Liaison ionique Na–Cl',
      iupac_name: 'Chlorure de sodium',
    },
    reward_na: 1,
    difficulty_tier: 1,
  },
  {
    slug: 'hcl',
    name_fr: 'Chlorure d’hydrogène',
    name_en: 'Hydrogen chloride',
    formulaOverride: 'HCl',
    graph: skeletonWithH(['Cl'], [], [1]),
    fun_description_fr:
      'Dissous dans l’eau, il devient l’acide chlorhydrique — le même que celui sécrété par notre estomac !',
    academic: {
      geometry: 'Linéaire (180°)',
      polarity: 'Polaire',
      chemical_family: 'Acide fort / Halogénure d’hydrogène',
      bonds_summary: '1 liaison covalente polaire H–Cl',
      iupac_name: 'Chlorane',
    },
    reward_na: 1,
    difficulty_tier: 1,
  },
  {
    slug: 'cl2',
    name_fr: 'Dichlore',
    name_en: 'Chlorine gas',
    graph: skeletonWithH(['Cl', 'Cl'], [[0, 1]]),
    fun_description_fr:
      'Gaz jaune-vert très réactif dont le nom vient du grec « khloros » (vert pâle).',
    academic: {
      geometry: 'Linéaire (180°)',
      polarity: 'Apolaire',
      chemical_family: 'Dihalogène',
      bonds_summary: '1 liaison simple Cl–Cl',
      iupac_name: 'Dichlore',
    },
    reward_na: 1,
    difficulty_tier: 1,
  },
  {
    slug: 'naoh',
    name_fr: 'Hydroxyde de sodium (Soude)',
    name_en: 'Sodium hydroxide',
    formulaOverride: 'NaOH',
    graph: skeletonWithH(['Na', 'O'], [[0, 1]], [0, 1]),
    fun_description_fr:
      'La soude caustique ! Mélangée à de l’huile d’olive, elle déclenche la réaction de saponification pour faire du savon.',
    academic: {
      geometry: 'Ionique Na⁺ + OH⁻',
      polarity: 'Ionique / Base forte',
      chemical_family: 'Hydroxyde alcalin',
      bonds_summary: 'Liaison ionique Na–O, covalente O–H',
      iupac_name: 'Hydroxyde de sodium',
    },
    reward_na: 2,
    difficulty_tier: 2,
  },
  {
    slug: 'h2s',
    name_fr: 'Sulfure d’hydrogène',
    name_en: 'Hydrogen sulfide',
    formulaOverride: 'H2S',
    graph: skeletonWithH(['S'], [], [2]),
    fun_description_fr:
      'Le cousin soufré de l’eau, célèbre pour son odeur d’œuf pourri autour des sources volcaniques !',
    academic: {
      geometry: 'Coudée (~92°)',
      polarity: 'Polaire',
      chemical_family: 'Hydrure de soufre',
      bonds_summary: '2 liaisons simples S–H',
      iupac_name: 'Sulfane',
    },
    reward_na: 1,
    difficulty_tier: 1,
  },
  {
    slug: 'so2',
    name_fr: 'Dioxyde de soufre',
    name_en: 'Sulfur dioxide',
    formulaOverride: 'SO2',
    graph: skeletonWithH(['S', 'O', 'O'], [[0, 1], [0, 2]]),
    fun_description_fr:
      'Émis par les volcans et utilisé à toute petite dose comme sulfite antioxydant dans la vinification.',
    academic: {
      geometry: 'Coudée (119°)',
      polarity: 'Polaire',
      chemical_family: 'Oxyde de soufre',
      bonds_summary: '2 liaisons doubles S=O',
      iupac_name: 'Dioxyde de soufre',
    },
    reward_na: 2,
    difficulty_tier: 2,
  },
  {
    slug: 'so3',
    name_fr: 'Trioxyde de soufre',
    name_en: 'Sulfur trioxide',
    formulaOverride: 'SO3',
    graph: skeletonWithH(['S', 'O', 'O', 'O'], [[0, 1], [0, 2], [0, 3]]),
    fun_description_fr:
      'Ajoutez une goutte d’eau à ce triangle de soufre et vous obtenez instantanément de l’acide sulfurique !',
    academic: {
      geometry: 'Trigonale plane (120°)',
      polarity: 'Apolaire',
      chemical_family: 'Oxyde de soufre',
      bonds_summary: '3 liaisons doubles S=O',
      iupac_name: 'Trioxyde de soufre',
    },
    reward_na: 2,
    difficulty_tier: 2,
  },
  {
    slug: 'h2so4',
    name_fr: 'Acide sulfurique',
    name_en: 'Sulfuric acid',
    formulaOverride: 'H2SO4',
    graph: skeletonWithH(['S', 'O', 'O', 'O', 'O'], [[0, 1], [0, 2], [0, 3], [0, 4]], [0, 0, 0, 1, 1]),
    fun_description_fr:
      'L’ancien « huile de vitriol » des alchimistes : produit chimique le plus fabriqué au monde et cœur des batteries auto.',
    academic: {
      geometry: 'Tétraédrique autour de S',
      polarity: 'Fortement polaire',
      chemical_family: 'Diacide fort',
      bonds_summary: '2 S=O, 2 S–OH',
      iupac_name: 'Acide sulfurique',
    },
    reward_na: 3,
    difficulty_tier: 3,
  },
  {
    slug: 'sio2',
    name_fr: 'Dioxyde de silicium (Silice)',
    name_en: 'Silicon dioxide',
    formulaOverride: 'SiO2',
    graph: skeletonWithH(['Si', 'O', 'O'], [[0, 1], [0, 2]]),
    fun_description_fr:
      'Du sable des plages jusqu’au cristal de quartz et aux fibres optiques qui transportent Internet !',
    academic: {
      geometry: 'Unité linéaire (réseau tétraédrique solide)',
      polarity: 'Apolaire',
      chemical_family: 'Oxyde de métalloïde',
      bonds_summary: '2 liaisons Si=O (monomère)',
      iupac_name: 'Dioxyde de silicium',
    },
    reward_na: 2,
    difficulty_tier: 2,
  },
  {
    slug: 'sih4',
    name_fr: 'Silane',
    name_en: 'Silane',
    formulaOverride: 'SiH4',
    graph: skeletonWithH(['Si'], [], [4]),
    fun_description_fr:
      'L’alter ego silicium du méthane ! Il sert à déposer des couches ultrafines de silicium dans les puces électroniques.',
    academic: {
      geometry: 'Tétraédrique (109.5°)',
      polarity: 'Apolaire',
      chemical_family: 'Hydrure de silicium',
      bonds_summary: '4 liaisons Si–H',
      iupac_name: 'Silane',
    },
    reward_na: 2,
    difficulty_tier: 2,
  },
  {
    slug: 'ph3',
    name_fr: 'Phosphine',
    name_en: 'Phosphine',
    formulaOverride: 'PH3',
    graph: skeletonWithH(['P'], [], [3]),
    fun_description_fr:
      'Cousine de l’ammoniac, elle fait parler d’elle en astrobiologie pour sa mystérieuse détection dans les nuages de Vénus !',
    academic: {
      geometry: 'Pyramide trigonale (~93.5°)',
      polarity: 'Faiblement polaire',
      chemical_family: 'Hydrure de phosphore',
      bonds_summary: '3 liaisons P–H',
      iupac_name: 'Phosphane',
    },
    reward_na: 2,
    difficulty_tier: 2,
  },
  {
    slug: 'h3po4',
    name_fr: 'Acide phosphorique',
    name_en: 'Phosphoric acid',
    formulaOverride: 'H3PO4',
    graph: skeletonWithH(['P', 'O', 'O', 'O', 'O'], [[0, 1], [0, 2], [0, 3], [0, 4]], [0, 0, 1, 1, 1]),
    fun_description_fr:
      'L’additif E338 qui donne son goût acidulé aux colas — et un excellent antirouille !',
    academic: {
      geometry: 'Tétraédrique autour de P',
      polarity: 'Fortement polaire',
      chemical_family: 'Triacide minéral',
      bonds_summary: '1 P=O, 3 P–OH',
      iupac_name: 'Acide phosphorique',
    },
    reward_na: 3,
    difficulty_tier: 3,
  },
  {
    slug: 'mgo',
    name_fr: 'Oxyde de magnésium',
    name_en: 'Magnesium oxide',
    formulaOverride: 'MgO',
    graph: skeletonWithH(['Mg', 'O'], [[0, 1]]),
    fun_description_fr:
      'Poudre blanche réfractaire qui résiste à 2 800 °C — aussi utilisée comme antiacide doux !',
    academic: {
      geometry: 'Paire ionique',
      polarity: 'Ionique (Mg²⁺ O²⁻)',
      chemical_family: 'Oxyde basique',
      bonds_summary: 'Liaison ionique Mg–O',
      iupac_name: 'Oxyde de magnésium',
    },
    reward_na: 2,
    difficulty_tier: 2,
  },
  {
    slug: 'mgcl2',
    name_fr: 'Chlorure de magnésium',
    name_en: 'Magnesium chloride',
    formulaOverride: 'MgCl2',
    graph: skeletonWithH(['Mg', 'Cl', 'Cl'], [[0, 1], [0, 2]]),
    fun_description_fr:
      'Le nigari qui coagule le tofu ! Utilisé en pharmacie hospitalière pour corriger les déficits en magnésium.',
    academic: {
      geometry: 'Linéaire (molécule gazeuse / sel ionique)',
      polarity: 'Ionique',
      chemical_family: 'Sel minéral pharmaceutique',
      bonds_summary: '2 liaisons ioniques Mg–Cl',
      iupac_name: 'Dichlorure de magnésium',
      pharma_note: 'Catalogue hospitalier : électrolyte injectable / oral.',
    },
    reward_na: 2,
    difficulty_tier: 2,
  },
  {
    slug: 'mgso4',
    name_fr: 'Sulfate de magnésium',
    name_en: 'Magnesium sulfate',
    formulaOverride: 'MgSO4',
    graph: skeletonWithH(
      ['S', 'O', 'O', 'O', 'O', 'Mg'],
      [[0, 1], [0, 2], [0, 3], [0, 4], [1, 5], [2, 5]]
    ),
    fun_description_fr:
      'Le célèbre « sel d’Epsom » des bains relaxants, et médicament d’urgence majeur en obstétrique hospitalière !',
    academic: {
      geometry: 'Sulfate tétraédrique chélatant Mg²⁺',
      polarity: 'Ionique',
      chemical_family: 'Sel minéral pharmaceutique',
      bonds_summary: 'Sulfate S–O/S=O + coordination Mg–O',
      iupac_name: 'Sulfate de magnésium',
      pharma_note: 'Catalogue hospitalier : prévention de l’éclampsie & torsades de pointes.',
    },
    reward_na: 3,
    difficulty_tier: 3,
  },
  {
    slug: 'nahco3',
    name_fr: 'Bicarbonate de sodium',
    name_en: 'Sodium bicarbonate',
    formulaOverride: 'NaHCO3',
    graph: skeletonWithH(
      ['C', 'O', 'O', 'O', 'Na'],
      [[0, 1], [0, 2], [0, 3], [1, 4]],
      [0, 0, 0, 1, 0]
    ),
    fun_description_fr:
      'Le couteau suisse de la maison et de l’hôpital : il fait gonfler les gâteaux et neutralise les acidoses !',
    academic: {
      geometry: 'Ion HCO₃⁻ plan + cation Na⁺',
      polarity: 'Ionique',
      chemical_family: 'Sel tampon pharmaceutique',
      bonds_summary: '1 C=O, 1 C–OH, 1 C–O–Na',
      iupac_name: 'Hydrogénocarbonate de sodium',
      pharma_note: 'Catalogue hospitalier : alcalinisant injectable.',
    },
    reward_na: 3,
    difficulty_tier: 3,
  },
  {
    slug: 'alcl3',
    name_fr: 'Chlorure d’aluminium',
    name_en: 'Aluminium chloride',
    formulaOverride: 'AlCl3',
    graph: skeletonWithH(['Al', 'Cl', 'Cl', 'Cl'], [[0, 1], [0, 2], [0, 3]]),
    fun_description_fr:
      'Catalyseur vedette des réactions de Friedel-Crafts pour greffer des branches sur le benzène.',
    academic: {
      geometry: 'Trigonale plane (120°)',
      polarity: 'Apolaire',
      chemical_family: 'Halogénure métallique / Acide de Lewis',
      bonds_summary: '3 liaisons Al–Cl',
      iupac_name: 'Trichlorure d’aluminium',
    },
    reward_na: 2,
    difficulty_tier: 2,
  },
  {
    slug: 'al2o3',
    name_fr: 'Alumine',
    name_en: 'Aluminium oxide',
    formulaOverride: 'Al2O3',
    graph: skeletonWithH(['Al', 'O', 'Al', 'O', 'O'], [[0, 1], [1, 2], [0, 3], [2, 4]]),
    fun_description_fr:
      'Avec une pincée d’impuretés, cet oxyde forme les rubis rouges et les saphirs bleus !',
    academic: {
      geometry: 'Oxyde ponté (corindon cristallin)',
      polarity: 'Ionique / Covalente polaire',
      chemical_family: 'Oxyde métallique',
      bonds_summary: 'Liaisons Al–O',
      iupac_name: 'Trioxyde de dialuminium',
    },
    reward_na: 3,
    difficulty_tier: 3,
  },

  // =========================================================================
  // PÉRIODE 4+ & PETITES MOLÉCULES EMBLÉMATIQUES DU CATALOGUE PHARMACEUTIQUE
  // =========================================================================
  {
    slug: 'kcl',
    name_fr: 'Chlorure de potassium',
    name_en: 'Potassium chloride',
    formulaOverride: 'KCl',
    graph: skeletonWithH(['K', 'Cl'], [[0, 1]]),
    fun_description_fr:
      'Sel de régime sans sodium et électrolyte hospitalier vital pour le rythme cardiaque.',
    academic: {
      geometry: 'Paire ionique',
      polarity: 'Ionique (K⁺ Cl⁻)',
      chemical_family: 'Sel minéral pharmaceutique',
      bonds_summary: 'Liaison ionique K–Cl',
      iupac_name: 'Chlorure de potassium',
      pharma_note: 'Catalogue hospitalier : recharge potassique.',
    },
    reward_na: 2,
    difficulty_tier: 2,
  },
  {
    slug: 'cacl2',
    name_fr: 'Chlorure de calcium',
    name_en: 'Calcium chloride',
    formulaOverride: 'CaCl2',
    graph: skeletonWithH(['Ca', 'Cl', 'Cl'], [[0, 1], [0, 2]]),
    fun_description_fr:
      'Absorbeur d’humidité, déneigeant hivernal, agent de sphérification en cuisine moléculaire et médicament d’urgence !',
    academic: {
      geometry: 'Linéaire (sel ionique)',
      polarity: 'Ionique',
      chemical_family: 'Sel minéral pharmaceutique',
      bonds_summary: '2 liaisons ioniques Ca–Cl',
      iupac_name: 'Dichlorure de calcium',
      pharma_note: 'Catalogue hospitalier : hypocalcémie aiguë & hyperkaliémie.',
    },
    reward_na: 2,
    difficulty_tier: 2,
  },
  {
    slug: 'fe2o3',
    name_fr: 'Oxyde de fer(III) (Hématite)',
    name_en: 'Iron(III) oxide',
    formulaOverride: 'Fe2O3',
    graph: skeletonWithH(['Fe', 'O', 'Fe', 'O', 'O'], [[0, 1], [1, 2], [0, 3], [2, 4]]),
    fun_description_fr:
      'La molécule qui donne sa couleur rouge rouille à la planète Mars et aux peintures ocre de Lascaux !',
    academic: {
      geometry: 'Oxyde ponté',
      polarity: 'Ionique',
      chemical_family: 'Oxyde métallique',
      bonds_summary: 'Liaisons Fe–O',
      iupac_name: 'Trioxyde de difer',
    },
    reward_na: 3,
    difficulty_tier: 3,
  },
  {
    slug: 'as2o3',
    name_fr: 'Trioxyde d’arsenic',
    name_en: 'Arsenic trioxide',
    formulaOverride: 'As2O3',
    graph: skeletonWithH(['As', 'O', 'As', 'O', 'O'], [[0, 1], [1, 2], [0, 3], [2, 4]]),
    fun_description_fr:
      'Poison légendaire devenu un traitement hospitalier salvateur contre la leucémie aiguë promyélocytaire !',
    academic: {
      geometry: 'Unité pontée As–O–As',
      polarity: 'Polaire',
      chemical_family: 'Oxyde de métalloïde / Antinéoplasique',
      bonds_summary: 'Liaisons As–O',
      iupac_name: 'Trioxyde de diarsenic',
      pharma_note: 'Catalogue hospitalier : onco-hématologie (Trisenox).',
    },
    reward_na: 3,
    difficulty_tier: 3,
  },
  {
    slug: 'hydroxyurea',
    name_fr: 'Hydroxyurée',
    name_en: 'Hydroxyurea',
    graph: skeletonWithH(['C', 'O', 'N', 'N', 'O'], [[0, 1], [0, 2], [0, 3], [3, 4]], [0, 0, 2, 1, 1]),
    fun_description_fr:
      'De l’urée augmentée d’un simple oxygène : un médicament essentiel contre la drépanocytose !',
    academic: {
      geometry: 'Planaire autour du carbonyle',
      polarity: 'Très polaire',
      chemical_family: 'Antimétabolite / Carbamide',
      bonds_summary: '1 C=O, 2 C–N, 1 N–O, 1 O–H, 3 N–H',
      iupac_name: 'Hydroxyurée',
      pharma_note: 'Catalogue hospitalier : hématologie (Hydrea / Siklos).',
    },
    reward_na: 3,
    difficulty_tier: 3,
  },

  // --- PAIRE D'ISOMÈRES 6 (PHARMA) : C6H6O2 (Hydroquinone vs Résorcinol) ---
  {
    slug: 'hydroquinone',
    name_fr: 'Hydroquinone',
    name_en: 'Hydroquinone',
    graph: skeletonWithH(
      ['C', 'C', 'C', 'C', 'C', 'C', 'O', 'O'],
      [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 0], [0, 6], [3, 7]],
      [0, 1, 1, 0, 1, 1, 1, 1]
    ),
    fun_description_fr:
      'Deux groupes –OH face à face (position para) sur un benzène : célèbre en dermatologie et chez le scarabée bombardier !',
    academic: {
      geometry: 'Cycle aromatique plan',
      polarity: 'Polaire',
      chemical_family: 'Diphénol (para)',
      bonds_summary: 'Cycle benzénique + 2 groupes phénol –OH (1,4)',
      iupac_name: 'Benzène-1,4-diol',
      pharma_note: 'Catalogue hospitalier : agent dépigmentant dermatologique.',
    },
    reward_na: 5,
    difficulty_tier: 4,
  },
  {
    slug: 'resorcinol',
    name_fr: 'Résorcinol',
    name_en: 'Resorcinol',
    graph: skeletonWithH(
      ['C', 'C', 'C', 'C', 'C', 'C', 'O', 'O'],
      [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 0], [0, 6], [2, 7]],
      [0, 1, 0, 1, 1, 1, 1, 1]
    ),
    fun_description_fr:
      'Isomère de l’hydroquinone avec les deux –OH en position 1,3 (méta) ! Utilisé en pharmacie comme antiseptique cutané.',
    academic: {
      geometry: 'Cycle aromatique plan',
      polarity: 'Polaire',
      chemical_family: 'Diphénol (méta)',
      bonds_summary: 'Cycle benzénique + 2 groupes phénol –OH (1,3)',
      iupac_name: 'Benzène-1,3-diol',
      pharma_note: 'Catalogue hospitalier : dermatologie kératolytique.',
    },
    reward_na: 5,
    difficulty_tier: 4,
  },
  {
    slug: 'phloroglucinol',
    name_fr: 'Phloroglucinol',
    name_en: 'Phloroglucinol',
    graph: skeletonWithH(
      ['C', 'C', 'C', 'C', 'C', 'C', 'O', 'O', 'O'],
      [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 0], [0, 6], [2, 7], [4, 8]],
      [0, 1, 0, 1, 0, 1, 1, 1, 1]
    ),
    fun_description_fr:
      'Une étoile symétrique à 3 groupes –OH bien connue en France sous le nom de Spasfon contre les maux de ventre !',
    academic: {
      geometry: 'Cycle aromatique plan symétrique (D3h)',
      polarity: 'Fortement polaire',
      chemical_family: 'Triphénol / Antispasmodique',
      bonds_summary: 'Cycle benzénique + 3 groupes –OH (1,3,5)',
      iupac_name: 'Benzène-1,3,5-triol',
      pharma_note: 'Catalogue hospitalier : antispasmodique musculotrope.',
    },
    reward_na: 5,
    difficulty_tier: 4,
  },
  {
    slug: 'fluorouracil',
    name_fr: '5-Fluorouracile (5-FU)',
    name_en: 'Fluorouracil',
    graph: skeletonWithH(
      ['N', 'C', 'N', 'C', 'C', 'C', 'O', 'O', 'F'],
      [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 0], [1, 6], [3, 7], [4, 8]],
      [1, 0, 1, 0, 0, 1, 0, 0, 0]
    ),
    fun_description_fr:
      'Un cheval de Troie moléculaire : il imite l’uracile de l’ARN avec un atome de Fluor pour stopper les cellules tumorales.',
    academic: {
      geometry: 'Cycle pyrimidinedione plan',
      polarity: 'Polaire',
      chemical_family: 'Antimétabolite fluoropyrimidine',
      bonds_summary: 'Hétérocycle à 6 atomes + 2 C=O + 1 C–F',
      iupac_name: '5-Fluoro-1H-pyrimidine-2,4-dione',
      pharma_note: 'Catalogue hospitalier : chimiothérapie majeure (oncologie).',
    },
    reward_na: 5,
    difficulty_tier: 4,
  },
  {
    slug: 'nicotinamide',
    name_fr: 'Nicotinamide (Vitamine B3)',
    name_en: 'Nicotinamide',
    graph: skeletonWithH(
      ['N', 'C', 'C', 'C', 'C', 'C', 'C', 'O', 'N'],
      [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 0], [2, 6], [6, 7], [6, 8]],
      [0, 1, 0, 1, 1, 1, 0, 0, 2]
    ),
    fun_description_fr:
      'La vitamine B3 essentielle à notre métabolisme cellulaire (NAD⁺) — aucun lien addictif avec la nicotine !',
    academic: {
      geometry: 'Cycle pyridine plan + groupe amide plan',
      polarity: 'Polaire',
      chemical_family: 'Vitamine B / Amide hétérocyclique',
      bonds_summary: 'Cycle aromatique pyridine + amide –CONH₂',
      iupac_name: 'Pyridine-3-carboxamide',
      pharma_note: 'Catalogue hospitalier : vitamine hydrosoluble (PP).',
    },
    reward_na: 5,
    difficulty_tier: 4,
  },
  {
    slug: 'histamine',
    name_fr: 'Histamine',
    name_en: 'Histamine',
    graph: skeletonWithH(
      ['N', 'C', 'N', 'C', 'C', 'C', 'C', 'N'],
      [[0, 1], [1, 2], [2, 3], [3, 4], [4, 0], [4, 5], [5, 6], [6, 7]],
      [1, 1, 0, 1, 0, 2, 2, 2]
    ),
    fun_description_fr:
      'Le messager des allergies (d’où les antihistaminiques !), mais aussi un neurotransmetteur qui nous maintient éveillés.',
    academic: {
      geometry: 'Cycle imidazole plan + chaîne éthylamine',
      polarity: 'Polaire',
      chemical_family: 'Amine biogène / Imidazole',
      bonds_summary: 'Cycle imidazole à 5 atomes + chaîne –CH₂–CH₂–NH₂',
      iupac_name: '2-(1H-Imidazol-4-yl)éthanamine',
      pharma_note: 'Catalogue hospitalier : médiateur immunitaire & tests allergologiques.',
    },
    reward_na: 5,
    difficulty_tier: 4,
  },
  {
    slug: 'dopamine',
    name_fr: 'Dopamine',
    name_en: 'Dopamine',
    graph: skeletonWithH(
      ['C', 'C', 'C', 'C', 'C', 'C', 'O', 'O', 'C', 'C', 'N'],
      [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 0], [0, 6], [1, 7], [3, 8], [8, 9], [9, 10]],
      [0, 0, 1, 0, 1, 1, 1, 1, 2, 2, 2]
    ),
    fun_description_fr:
      'Le célèbre neurotransmetteur de la motivation et de la récompense — utilisé en réanimation pour soutenir le cœur !',
    academic: {
      geometry: 'Cycle catéchol plan + chaîne éthylamine',
      polarity: 'Polaire',
      chemical_family: 'Catécholamine',
      bonds_summary: 'Benzène + 2 –OH (ortho) + chaîne –CH₂CH₂NH₂',
      iupac_name: '4-(2-Aminoéthyl)benzène-1,2-diol',
      pharma_note: 'Catalogue hospitalier : catécholamine de réanimation.',
    },
    reward_na: 8,
    difficulty_tier: 5,
  },
  {
    slug: 'paracetamol',
    name_fr: 'Paracétamol',
    name_en: 'Paracetamol',
    graph: skeletonWithH(
      ['C', 'C', 'C', 'C', 'C', 'C', 'O', 'N', 'C', 'O', 'C'],
      [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 0], [0, 6], [3, 7], [7, 8], [8, 9], [8, 10]],
      [0, 1, 1, 0, 1, 1, 1, 1, 0, 0, 3]
    ),
    fun_description_fr:
      'L’antalgique et antipyrétique le plus connu de nos pharmacies : un cycle benzénique coiffé d’un –OH et d’un amide !',
    academic: {
      geometry: 'Cycle aromatique plan + groupe acétamide',
      polarity: 'Polaire',
      chemical_family: 'Para-aminophénol / Antalgique',
      bonds_summary: 'Cycle benzénique + –OH + –NH–CO–CH₃',
      iupac_name: 'N-(4-Hydroxyphényl)acétamide',
      pharma_note: 'Catalogue hospitalier : antalgique palier 1 & antipyrétique.',
    },
    reward_na: 8,
    difficulty_tier: 5,
  },
  {
    slug: 'aspirin',
    name_fr: 'Aspirine (Acide acétylsalicylique)',
    name_en: 'Aspirin',
    graph: skeletonWithH(
      ['C', 'C', 'C', 'C', 'C', 'C', 'C', 'O', 'O', 'O', 'C', 'O', 'C'],
      [
        [0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 0],
        [0, 6], [6, 7], [6, 8],
        [1, 9], [9, 10], [10, 11], [10, 12],
      ],
      [0, 0, 1, 1, 1, 1, 0, 0, 1, 0, 0, 0, 3]
    ),
    fun_description_fr:
      'Inspirée de l’écorce de saule blanc depuis l’Antiquité : antidouleur, anti-inflammatoire et antiagrégant plaquettaire !',
    academic: {
      geometry: 'Cycle aromatique plan + ester & acide en ortho',
      polarity: 'Polaire',
      chemical_family: 'Salicylé / AINS',
      bonds_summary: 'Cycle benzénique + –COOH + –O–CO–CH₃',
      iupac_name: 'Acide 2-acétoxybenzoïque',
      pharma_note: 'Catalogue hospitalier : antiagrégant & anti-inflammatoire.',
    },
    reward_na: 8,
    difficulty_tier: 5,
  },
  {
    slug: 'ascorbic-acid',
    name_fr: 'Acide ascorbique (Vitamine C)',
    name_en: 'Ascorbic acid',
    graph: skeletonWithH(
      ['C', 'C', 'C', 'C', 'O', 'O', 'O', 'O', 'C', 'O', 'C', 'O'],
      [
        [0, 1], [1, 2], [2, 3], [3, 4], [4, 0],
        [0, 5], [1, 6], [2, 7],
        [3, 8], [8, 9], [8, 10], [10, 11],
      ],
      [0, 0, 0, 1, 0, 0, 1, 1, 1, 1, 2, 1]
    ),
    fun_description_fr:
      'L’antioxydant star des agrumes qui a sauvé les marins du scorbut !',
    academic: {
      geometry: 'Cycle lactone à 5 atomes + chaîne diol',
      polarity: 'Très polaire (hydrosoluble)',
      chemical_family: 'Vitamine hydrosoluble / Lactone',
      bonds_summary: 'Cycle furanone + 4 groupes –OH + 1 C=O + 1 C=C',
      iupac_name: 'Acide (5R)-5-[(1S)-1,2-dihydroxyéthyl]-3,4-dihydroxyfurane-2(5H)-one',
      pharma_note: 'Catalogue hospitalier : prévention/traitement des carences & antioxydant.',
    },
    reward_na: 8,
    difficulty_tier: 5,
    auto_unlock_isomers: [
      {
        name_fr: 'Acide L-ascorbique & D-ascorbique',
        type: 'stereoisomer',
        note_fr: 'Seule la forme L possède pleinement l’activité biologique de vitamine C.',
      },
    ],
  },
  {
    slug: 'caffeine',
    name_fr: 'Caféine',
    name_en: 'Caffeine',
    graph: skeletonWithH(
      ['N', 'C', 'N', 'C', 'C', 'C', 'N', 'C', 'N', 'O', 'O', 'C', 'C', 'C'],
      [
        [0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 0],
        [4, 6], [6, 7], [7, 8], [8, 3],
        [1, 9], [5, 10],
        [0, 11], [2, 12], [6, 13],
      ],
      [0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 3, 3, 3]
    ),
    fun_description_fr:
      'Le carburant des étudiants en révision ! Elle bloque les récepteurs de la fatigue dans le cerveau — et aide même les nouveau-nés prématurés.',
    academic: {
      geometry: 'Double cycle purine plan + 3 méthyles',
      polarity: 'Modérément polaire',
      chemical_family: 'Alcaloïde méthylxanthine',
      bonds_summary: 'Cycles fusionnés 6+5 (purine) + 2 C=O + 3 –CH₃',
      iupac_name: '1,3,7-Triméthylpurine-2,6-dione',
      pharma_note: 'Catalogue hospitalier : traitement de l’apnée du prématuré.',
    },
    reward_na: 8,
    difficulty_tier: 5,
  },
  {
    slug: 'cisplatin',
    name_fr: 'Cisplatine',
    name_en: 'Cisplatin',
    formulaOverride: 'Pt(NH3)2Cl2',
    graph: skeletonWithH(['Pt', 'N', 'N', 'Cl', 'Cl'], [[0, 1], [0, 2], [0, 3], [0, 4]], [0, 3, 3, 0, 0]),
    fun_description_fr:
      'Découverte par hasard grâce à une électrode de platine, cette petite molécule métallique a révolutionné l’oncologie !',
    academic: {
      geometry: 'Plan carré autour du Platine (90°)',
      polarity: 'Polaire (isomère cis)',
      chemical_family: 'Complexe organométallique / Chimiothérapie',
      bonds_summary: '2 liaisons Pt–NH₃, 2 liaisons Pt–Cl',
      iupac_name: 'cis-Diamminedichloroplatine(II)',
      pharma_note: 'Catalogue hospitalier : agent alkylant majeur en cancérologie.',
    },
    reward_na: 8,
    difficulty_tier: 5,
    auto_unlock_isomers: [
      {
        name_fr: 'Transplatine (isomère géométrique trans)',
        type: 'stereoisomer',
        note_fr: 'Même connectivité autour du Platine mais ligands Cl opposés à 180° — biologiquement inactif !',
      },
    ],
  },

  // =========================================================================
  // EXTENSION ORGANIQUE : ALDEHYDES, ESTERS, ÉTHERS, THIOLS, AROMATIQUES & HÉTÉROCYCLES
  // =========================================================================
  // --- PAIRE D'ISOMÈRES 7 : C2H4O (Acétaldéhyde vs Oxyde d'éthylène) ---
  {
    slug: 'acetaldehyde',
    name_fr: 'Acétaldéhyde (Éthanal)',
    name_en: 'Acetaldehyde',
    graph: skeletonWithH(['C', 'C', 'O'], [[0, 1], [1, 2]], [3, 1, 0]),
    fun_description_fr:
      'Le premier produit de dégradation de l’alcool dans le foie, à l’odeur fruitée de pomme verte.',
    academic: {
      geometry: 'C méthyle tétraédrique + C=O trigonal plan',
      polarity: 'Polaire',
      chemical_family: 'Aldéhyde',
      bonds_summary: '1 C–C, 1 C=O, 4 C–H',
      iupac_name: 'Éthanal',
    },
    reward_na: 2,
    difficulty_tier: 2,
  },
  {
    slug: 'ethylene-oxide',
    name_fr: 'Oxyde d’éthylène (Oxirane)',
    name_en: 'Ethylene oxide',
    graph: skeletonWithH(['C', 'C', 'O'], [[0, 1], [1, 2], [2, 0]], [2, 2, 0]),
    fun_description_fr:
      'Un petit triangle très tendu à 2 carbones et 1 oxygène : ultra-réactif, il sert à stériliser le matériel médical.',
    academic: {
      geometry: 'Cycle époxyde à 3 atomes (~60°)',
      polarity: 'Polaire',
      chemical_family: 'Époxyde / Éther cyclique',
      bonds_summary: '1 C–C, 2 C–O (cycle), 4 C–H',
      iupac_name: 'Oxirane',
    },
    reward_na: 2,
    difficulty_tier: 2,
  },
  {
    slug: 'propene',
    name_fr: 'Propène',
    name_en: 'Propene',
    graph: skeletonWithH(['C', 'C', 'C'], [[0, 1], [1, 2]], [3, 1, 2]),
    fun_description_fr:
      'Isomère du cyclopropane, c’est la brique élémentaire du polypropylène (boîtes alimentaires et seringues).',
    academic: {
      geometry: 'Double liaison C=C planaire (120°) + méthyle',
      polarity: 'Faiblement polaire',
      chemical_family: 'Alcène',
      bonds_summary: '1 C=C, 1 C–C, 6 C–H',
      iupac_name: 'Propène',
    },
    reward_na: 2,
    difficulty_tier: 2,
  },
  {
    slug: 'propyne',
    name_fr: 'Propyne',
    name_en: 'Propyne',
    graph: skeletonWithH(['C', 'C', 'C'], [[0, 1], [1, 2]], [3, 0, 1]),
    fun_description_fr:
      'Un alcyne à triple liaison carbone-carbone étudié comme carburant spatial propre.',
    academic: {
      geometry: 'Segment C–C≡C–H linéaire (180°)',
      polarity: 'Faiblement polaire',
      chemical_family: 'Alcyne',
      bonds_summary: '1 C≡C, 1 C–C, 4 C–H',
      iupac_name: 'Prop-1-yne',
    },
    reward_na: 2,
    difficulty_tier: 2,
  },
  // --- PAIRE D'ISOMÈRES 8 : C3H6O2 (Acide propanoïque vs Acétate de méthyle) ---
  {
    slug: 'propanoic-acid',
    name_fr: 'Acide propanoïque',
    name_en: 'Propanoic acid',
    graph: skeletonWithH(['C', 'C', 'C', 'O', 'O'], [[0, 1], [1, 2], [2, 3], [2, 4]], [3, 2, 0, 0, 1]),
    fun_description_fr:
      'L’acide responsable de l’arôme piquant de l’emmental et un conservateur naturel anti-moisissures.',
    academic: {
      geometry: 'Chaîne alkyle + carboxyle trigonal plan',
      polarity: 'Polaire',
      chemical_family: 'Acide carboxylique',
      bonds_summary: '2 C–C, 1 C=O, 1 C–OH, 5 C–H',
      iupac_name: 'Acide propanoïque',
    },
    reward_na: 3,
    difficulty_tier: 3,
  },
  {
    slug: 'methyl-acetate',
    name_fr: 'Acétate de méthyle',
    name_en: 'Methyl acetate',
    graph: skeletonWithH(['C', 'C', 'O', 'O', 'C'], [[0, 1], [1, 2], [1, 3], [3, 4]], [3, 0, 0, 0, 3]),
    fun_description_fr:
      'Un ester fruité très utilisé comme solvant doux dans les vernis et peintures.',
    academic: {
      geometry: 'Ester trigonal plan autour du carbonyle',
      polarity: 'Polaire',
      chemical_family: 'Ester',
      bonds_summary: '1 C–C, 1 C=O, 2 C–O, 6 C–H',
      iupac_name: 'Éthanoate de méthyle',
    },
    reward_na: 3,
    difficulty_tier: 3,
  },
  {
    slug: 'ethylene-glycol',
    name_fr: 'Éthylène glycol',
    name_en: 'Ethylene glycol',
    graph: skeletonWithH(['O', 'C', 'C', 'O'], [[0, 1], [1, 2], [2, 3]], [1, 2, 2, 1]),
    fun_description_fr:
      'Le célèbre antigel des radiateurs automobiles et précurseur des bouteilles en plastique PET.',
    academic: {
      geometry: 'Tétraédrique sur chaque carbone',
      polarity: 'Très polaire',
      chemical_family: 'Diol',
      bonds_summary: '1 C–C, 2 C–O, 2 O–H, 4 C–H',
      iupac_name: 'Éthane-1,2-diol',
    },
    reward_na: 2,
    difficulty_tier: 2,
  },
  {
    slug: 'glycerol',
    name_fr: 'Glycérol (Glycérine)',
    name_en: 'Glycerol',
    graph: skeletonWithH(['O', 'C', 'C', 'C', 'O', 'O'], [[0, 1], [1, 2], [2, 3], [2, 4], [3, 5]], [1, 2, 1, 2, 1, 1]),
    fun_description_fr:
      'La colonne vertébrale des triglycérides (graisses biologiques) et l’agent hydratant des savons doux.',
    academic: {
      geometry: 'Chaîne à 3 carbones tétraédriques',
      polarity: 'Très polaire (3 liaisons H)',
      chemical_family: 'Triol / Polyol',
      bonds_summary: '2 C–C, 3 C–O, 3 O–H, 5 C–H',
      iupac_name: 'Propane-1,2,3-triol',
    },
    reward_na: 3,
    difficulty_tier: 3,
  },
  {
    slug: 'lactic-acid',
    name_fr: 'Acide lactique',
    name_en: 'Lactic acid',
    graph: skeletonWithH(['C', 'C', 'O', 'C', 'O', 'O'], [[0, 1], [1, 2], [1, 3], [3, 4], [3, 5]], [3, 1, 1, 0, 0, 1]),
    fun_description_fr:
      'Produit dans nos muscles lors d’un sprint et par les bactéries du yaourt qui lui donnent son goût acidulé.',
    academic: {
      geometry: 'Carbone central chiral tétraédrique + carboxyle plan',
      polarity: 'Très polaire',
      chemical_family: 'Acide alpha-hydroxylé',
      bonds_summary: '2 C–C, 1 C=O, 2 C–O, 2 O–H, 4 C–H',
      iupac_name: 'Acide 2-hydroxypropanoïque',
    },
    reward_na: 3,
    difficulty_tier: 3,
    auto_unlock_isomers: [
      {
        name_fr: 'Acide L-(+)-lactique & D-(−)-lactique',
        type: 'stereoisomer',
        note_fr: 'Énantiomères images miroir : nos muscles produisent exclusivement l’isomère L.',
      },
    ],
  },
  // --- PAIRE D'ISOMÈRES 9 : C4H10O (Butan-1-ol vs Éther diéthylique) ---
  {
    slug: 'butan-1-ol',
    name_fr: 'Butan-1-ol',
    name_en: 'Butan-1-ol',
    graph: skeletonWithH(['C', 'C', 'C', 'C', 'O'], [[0, 1], [1, 2], [2, 3], [3, 4]], [3, 2, 2, 2, 1]),
    fun_description_fr:
      'Un alcool à 4 carbones utilisé comme biocarburant de nouvelle génération et solvant industriel.',
    academic: {
      geometry: 'Chaîne zig-zag tétraédrique',
      polarity: 'Polaire',
      chemical_family: 'Alcool primaire',
      bonds_summary: '3 C–C, 1 C–O, 1 O–H, 9 C–H',
      iupac_name: 'Butan-1-ol',
    },
    reward_na: 3,
    difficulty_tier: 3,
  },
  {
    slug: 'diethyl-ether',
    name_fr: 'Éther diéthylique',
    name_en: 'Diethyl ether',
    graph: skeletonWithH(['C', 'C', 'O', 'C', 'C'], [[0, 1], [1, 2], [2, 3], [3, 4]], [3, 2, 0, 2, 3]),
    fun_description_fr:
      'L’un des premiers anesthésiques généraux de l’histoire de la chirurgie — très volatil et inflammable !',
    academic: {
      geometry: 'Coudée autour de l’oxygène (~112°)',
      polarity: 'Faiblement polaire',
      chemical_family: 'Éther-oxyde',
      bonds_summary: '2 C–C, 2 C–O, 10 C–H',
      iupac_name: 'Éthoxyéthane',
    },
    reward_na: 3,
    difficulty_tier: 3,
  },
  // --- PAIRE D'ISOMÈRES 10 : C4H8O2 (Acide butyrique vs Acétate d'éthyle) ---
  {
    slug: 'butyric-acid',
    name_fr: 'Acide butyrique',
    name_en: 'Butyric acid',
    graph: skeletonWithH(['C', 'C', 'C', 'C', 'O', 'O'], [[0, 1], [1, 2], [2, 3], [3, 4], [3, 5]], [3, 2, 2, 0, 0, 1]),
    fun_description_fr:
      'L’acide gras à l’odeur tenace de beurre rance — indispensable pourtant à la santé de notre microbiote intestinal !',
    academic: {
      geometry: 'Chaîne aliphatique + groupe carboxyle plan',
      polarity: 'Polaire',
      chemical_family: 'Acide carboxylique',
      bonds_summary: '3 C–C, 1 C=O, 1 C–OH, 7 C–H',
      iupac_name: 'Acide butanoïque',
    },
    reward_na: 3,
    difficulty_tier: 3,
  },
  {
    slug: 'ethyl-acetate',
    name_fr: 'Acétate d’éthyle',
    name_en: 'Ethyl acetate',
    graph: skeletonWithH(['C', 'C', 'O', 'O', 'C', 'C'], [[0, 1], [1, 2], [1, 3], [3, 4], [4, 5]], [3, 0, 0, 0, 2, 3]),
    fun_description_fr:
      'Isomère parfumé de l’acide butyrique ! Son odeur de poire sert à décaféiner le café et dans les dissolvants.',
    academic: {
      geometry: 'Plan autour de la fonction ester',
      polarity: 'Modérément polaire',
      chemical_family: 'Ester',
      bonds_summary: '2 C–C, 1 C=O, 2 C–O, 8 C–H',
      iupac_name: 'Éthanoate d’éthyle',
    },
    reward_na: 3,
    difficulty_tier: 3,
  },
  {
    slug: 'acetonitrile',
    name_fr: 'Acétonitrile',
    name_en: 'Acetonitrile',
    graph: skeletonWithH(['C', 'C', 'N'], [[0, 1], [1, 2]], [3, 0, 0]),
    fun_description_fr:
      'Le solvant roi de la chromatographie liquide (HPLC) dans les laboratoires de chimie analytique.',
    academic: {
      geometry: 'Linéaire sur C–C≡N (180°)',
      polarity: 'Très polaire (aprotique)',
      chemical_family: 'Nitrile',
      bonds_summary: '1 C–C, 1 C≡N, 3 C–H',
      iupac_name: 'Éthanenitrile',
    },
    reward_na: 2,
    difficulty_tier: 2,
  },
  // --- PAIRE D'ISOMÈRES 11 : C2H7N (Éthylamine vs Diméthylamine) ---
  {
    slug: 'ethylamine',
    name_fr: 'Éthylamine',
    name_en: 'Ethylamine',
    graph: skeletonWithH(['C', 'C', 'N'], [[0, 1], [1, 2]], [3, 2, 2]),
    fun_description_fr:
      'Une amine primaire à odeur ammoniacale utilisée pour synthétiser médicaments et herbicides.',
    academic: {
      geometry: 'Tétraédrique sur C + pyramidale sur N',
      polarity: 'Polaire',
      chemical_family: 'Amine primaire',
      bonds_summary: '1 C–C, 1 C–N, 5 C–H, 2 N–H',
      iupac_name: 'Éthanamine',
    },
    reward_na: 2,
    difficulty_tier: 2,
  },
  {
    slug: 'dimethylamine',
    name_fr: 'Diméthylamine',
    name_en: 'Dimethylamine',
    graph: skeletonWithH(['C', 'N', 'C'], [[0, 1], [1, 2]], [3, 1, 3]),
    fun_description_fr:
      'Isomère de l’éthylamine : une amine secondaire produite par les poissons marins et la chimie fine.',
    academic: {
      geometry: 'Pyramidale trigonale sur l’azote',
      polarity: 'Polaire',
      chemical_family: 'Amine secondaire',
      bonds_summary: '2 C–N, 6 C–H, 1 N–H',
      iupac_name: 'N-Méthylméthanamine',
    },
    reward_na: 2,
    difficulty_tier: 2,
  },
  // --- PAIRE D'ISOMÈRES 12 (SOUFRÉE) : C2H6S (Éthanethiol vs Diméthylsulfure) ---
  {
    slug: 'ethanethiol',
    name_fr: 'Éthanethiol',
    name_en: 'Ethanethiol',
    graph: skeletonWithH(['C', 'C', 'S'], [[0, 1], [1, 2]], [3, 2, 1]),
    fun_description_fr:
      'Ajouté en traces infimes dans le gaz de ville (naturellement inodore) pour détecter immédiatement les fuites !',
    academic: {
      geometry: 'Coudée autour du Soufre (~96°)',
      polarity: 'Faiblement polaire',
      chemical_family: 'Thiol (Mercaptan)',
      bonds_summary: '1 C–C, 1 C–S, 1 S–H, 5 C–H',
      iupac_name: 'Éthanethiol',
    },
    reward_na: 3,
    difficulty_tier: 3,
  },
  {
    slug: 'dimethyl-sulfide',
    name_fr: 'Diméthylsulfure (DMS)',
    name_en: 'Dimethyl sulfide',
    graph: skeletonWithH(['C', 'S', 'C'], [[0, 1], [1, 2]], [3, 0, 3]),
    fun_description_fr:
      'Le parfum marin émis par le phytoplancton océanique qui aide même à former les nuages au-dessus des océans !',
    academic: {
      geometry: 'Coudée autour du Soufre (~99°)',
      polarity: 'Faiblement polaire',
      chemical_family: 'Thioéther',
      bonds_summary: '2 C–S, 6 C–H',
      iupac_name: '(Méthylsulfanyl)méthane',
    },
    reward_na: 3,
    difficulty_tier: 3,
  },
  {
    slug: 'dichloromethane',
    name_fr: 'Dichlorométhane',
    name_en: 'Dichloromethane',
    graph: skeletonWithH(['C', 'Cl', 'Cl'], [[0, 1], [0, 2]], [2, 0, 0]),
    fun_description_fr:
      'Solvant dense et très volatil classique des extractions en chimie organique.',
    academic: {
      geometry: 'Tétraédrique déformée',
      polarity: 'Modérément polaire',
      chemical_family: 'Halogénoalcane',
      bonds_summary: '2 C–Cl, 2 C–H',
      iupac_name: 'Dichlorométhane',
    },
    reward_na: 2,
    difficulty_tier: 2,
  },
  {
    slug: 'chloroform',
    name_fr: 'Chloroforme',
    name_en: 'Chloroform',
    graph: skeletonWithH(['C', 'Cl', 'Cl', 'Cl'], [[0, 1], [0, 2], [0, 3]], [1, 0, 0, 0]),
    fun_description_fr:
      'Célèbre anesthésique du XIXe siècle et solvant de référence pour la spectroscopie RMN (CDCl₃).',
    academic: {
      geometry: 'Tétraédrique (~111°)',
      polarity: 'Faiblement polaire',
      chemical_family: 'Trihalométhane',
      bonds_summary: '3 C–Cl, 1 C–H',
      iupac_name: 'Trichlorométhane',
    },
    reward_na: 2,
    difficulty_tier: 2,
  },
  {
    slug: 'carbon-tetrachloride',
    name_fr: 'Tétrachlorure de carbone',
    name_en: 'Carbon tetrachloride',
    graph: skeletonWithH(['C', 'Cl', 'Cl', 'Cl', 'Cl'], [[0, 1], [0, 2], [0, 3], [0, 4]], [0, 0, 0, 0, 0]),
    fun_description_fr:
      'Un tétraèdre parfaitement symétrique dont les dipôles s’annulent exactement : apolaire malgré 4 atomes de Chlore !',
    academic: {
      geometry: 'Tétraédrique parfaite (109.5°)',
      polarity: 'Apolaire',
      chemical_family: 'Halogénoalcane perchloré',
      bonds_summary: '4 liaisons C–Cl',
      iupac_name: 'Tétrachlorométhane',
    },
    reward_na: 2,
    difficulty_tier: 2,
  },
  {
    slug: 'phenol',
    name_fr: 'Phénol',
    name_en: 'Phenol',
    graph: skeletonWithH(
      ['C', 'C', 'C', 'C', 'C', 'C', 'O'],
      [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 0], [0, 6]],
      [0, 1, 1, 1, 1, 1, 1]
    ),
    fun_description_fr:
      'Le premier antiseptique chirurgical utilisé par Joseph Lister en 1865 et brique de base de l’aspirine.',
    academic: {
      geometry: 'Cycle aromatique plan',
      polarity: 'Polaire (acide faible)',
      chemical_family: 'Phénol / Aromatique',
      bonds_summary: 'Cycle benzénique + 1 groupe –OH',
      iupac_name: 'Phénol',
    },
    reward_na: 3,
    difficulty_tier: 3,
  },
  {
    slug: 'toluene',
    name_fr: 'Toluène',
    name_en: 'Toluene',
    graph: skeletonWithH(
      ['C', 'C', 'C', 'C', 'C', 'C', 'C'],
      [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 0], [0, 6]],
      [0, 1, 1, 1, 1, 1, 3]
    ),
    fun_description_fr:
      'Un benzène coiffé d’un méthyle : solvant aromatique et précurseur du TNT.',
    academic: {
      geometry: 'Cycle aromatique plan + méthyle tétraédrique',
      polarity: 'Très faiblement polaire',
      chemical_family: 'Hydrocarbure aromatique',
      bonds_summary: 'Cycle benzénique + –CH₃',
      iupac_name: 'Méthylbenzène',
    },
    reward_na: 3,
    difficulty_tier: 3,
  },
  {
    slug: 'aniline',
    name_fr: 'Aniline',
    name_en: 'Aniline',
    graph: skeletonWithH(
      ['C', 'C', 'C', 'C', 'C', 'C', 'N'],
      [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 0], [0, 6]],
      [0, 1, 1, 1, 1, 1, 2]
    ),
    fun_description_fr:
      'À l’origine des tout premiers colorants synthétiques (mauvéine) et de la synthèse du paracétamol.',
    academic: {
      geometry: 'Cycle aromatique plan + amine',
      polarity: 'Polaire (base faible)',
      chemical_family: 'Amine aromatique',
      bonds_summary: 'Cycle benzénique + –NH₂',
      iupac_name: 'Phénylamine',
    },
    reward_na: 3,
    difficulty_tier: 3,
  },
  {
    slug: 'styrene',
    name_fr: 'Styrène',
    name_en: 'Styrene',
    graph: skeletonWithH(
      ['C', 'C', 'C', 'C', 'C', 'C', 'C', 'C'],
      [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 0], [0, 6], [6, 7]],
      [0, 1, 1, 1, 1, 1, 1, 2]
    ),
    fun_description_fr:
      'Le monomère qui se polymérise en chaînes géantes pour donner le polystyrène.',
    academic: {
      geometry: 'Cycle benzénique + vinyle C=C plan',
      polarity: 'Apolaire',
      chemical_family: 'Hydrocarbure aromatique / Monomère',
      bonds_summary: 'Cycle benzénique + –CH=CH₂',
      iupac_name: 'Phényléthène',
    },
    reward_na: 5,
    difficulty_tier: 4,
  },
  {
    slug: 'benzoic-acid',
    name_fr: 'Acide benzoïque',
    name_en: 'Benzoic acid',
    graph: skeletonWithH(
      ['C', 'C', 'C', 'C', 'C', 'C', 'C', 'O', 'O'],
      [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 0], [0, 6], [6, 7], [6, 8]],
      [0, 1, 1, 1, 1, 1, 0, 0, 1]
    ),
    fun_description_fr:
      'Découvert dans la résine de benjoin, il préserve sodas et confitures des levures et moisissures.',
    academic: {
      geometry: 'Cycle aromatique plan + carboxyle coplanaire',
      polarity: 'Polaire',
      chemical_family: 'Acide carboxylique aromatique',
      bonds_summary: 'Cycle benzénique + –COOH',
      iupac_name: 'Acide benzoïque',
    },
    reward_na: 5,
    difficulty_tier: 4,
  },
  {
    slug: 'salicylic-acid',
    name_fr: 'Acide salicylique',
    name_en: 'Salicylic acid',
    graph: skeletonWithH(
      ['C', 'C', 'C', 'C', 'C', 'C', 'C', 'O', 'O', 'O'],
      [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 0], [0, 6], [6, 7], [6, 8], [1, 9]],
      [0, 0, 1, 1, 1, 1, 0, 0, 1, 1]
    ),
    fun_description_fr:
      'Extrait de l’écorce de saule : actif dermatologique anti-imperfections et ancêtre direct de l’aspirine.',
    academic: {
      geometry: 'Cycle benzénique + –COOH et –OH en ortho',
      polarity: 'Polaire',
      chemical_family: 'Acide phénolique / Salicylé',
      bonds_summary: 'Benzène + –COOH + –OH (1,2)',
      iupac_name: 'Acide 2-hydroxybenzoïque',
      pharma_note: 'Kératolytique dermatologique & précurseur de l’aspirine.',
    },
    reward_na: 5,
    difficulty_tier: 4,
  },
  {
    slug: 'pyridine',
    name_fr: 'Pyridine',
    name_en: 'Pyridine',
    graph: skeletonWithH(
      ['N', 'C', 'C', 'C', 'C', 'C'],
      [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 0]],
      [0, 1, 1, 1, 1, 1]
    ),
    fun_description_fr:
      'Un benzène où un carbone a été remplacé par un azote : squelette clé des vitamines B3 et B6.',
    academic: {
      geometry: 'Hexagone aromatique plan',
      polarity: 'Polaire (basique)',
      chemical_family: 'Hétérocycle aromatique azoté',
      bonds_summary: 'Cycle aromatique à 6 chaînons (5 C + 1 N)',
      iupac_name: 'Pyridine',
    },
    reward_na: 3,
    difficulty_tier: 3,
  },
  {
    slug: 'furan',
    name_fr: 'Furanne',
    name_en: 'Furan',
    graph: skeletonWithH(
      ['O', 'C', 'C', 'C', 'C'],
      [[0, 1], [1, 2], [2, 3], [3, 4], [4, 0]],
      [0, 1, 1, 1, 1]
    ),
    fun_description_fr:
      'Un pentagone aromatique à 1 oxygène présent dans l’arôme du café torréfié et la biomasse végétale.',
    academic: {
      geometry: 'Pentagone aromatique plan',
      polarity: 'Faiblement polaire',
      chemical_family: 'Hétérocycle aromatique oxygéné',
      bonds_summary: 'Cycle à 5 chaînons (4 C + 1 O) + 2 C=C',
      iupac_name: 'Furanne',
    },
    reward_na: 3,
    difficulty_tier: 3,
  },
  {
    slug: 'pyrrole',
    name_fr: 'Pyrrole',
    name_en: 'Pyrrole',
    graph: skeletonWithH(
      ['N', 'C', 'C', 'C', 'C'],
      [[0, 1], [1, 2], [2, 3], [3, 4], [4, 0]],
      [1, 1, 1, 1, 1]
    ),
    fun_description_fr:
      'Quatre anneaux pyrrole assemblés forment l’hème de notre sang et la chlorophylle des plantes !',
    academic: {
      geometry: 'Pentagone aromatique plan',
      polarity: 'Polaire',
      chemical_family: 'Hétérocycle aromatique azoté',
      bonds_summary: 'Cycle à 5 chaînons (4 C + 1 NH) + 2 C=C',
      iupac_name: '1H-Pyrrole',
    },
    reward_na: 3,
    difficulty_tier: 3,
  },
  {
    slug: 'thiophene',
    name_fr: 'Thiophène',
    name_en: 'Thiophene',
    graph: skeletonWithH(
      ['S', 'C', 'C', 'C', 'C'],
      [[0, 1], [1, 2], [2, 3], [3, 4], [4, 0]],
      [0, 1, 1, 1, 1]
    ),
    fun_description_fr:
      'Le cousin soufré du furanne : utilisé dans les polymères conducteurs et les écrans OLED.',
    academic: {
      geometry: 'Pentagone aromatique plan',
      polarity: 'Faiblement polaire',
      chemical_family: 'Hétérocycle aromatique soufré',
      bonds_summary: 'Cycle à 5 chaînons (4 C + 1 S) + 2 C=C',
      iupac_name: 'Thiophène',
    },
    reward_na: 3,
    difficulty_tier: 3,
  },

  // =========================================================================
  // EXTENSION IONS (ANIONS & CATIONS POLYATOMIQUES)
  // =========================================================================
  {
    slug: 'formate-minus',
    name_fr: 'Ion formiate',
    name_en: 'Formate ion',
    formulaOverride: 'HCOO-',
    charge: -1,
    graph: skeletonWithH(['C', 'O', 'O'], [[0, 1], [0, 2]], [1, 0, 0]),
    fun_description_fr:
      'La base conjuguée de l’acide des fourmis ! Ses deux oxygènes se partagent équitablement la charge négative.',
    academic: {
      geometry: 'Trigonale plane (120°)',
      polarity: 'Anion (−1)',
      chemical_family: 'Carboxylate',
      bonds_summary: '1 C–H, liaisons C–O résonantes (ordre 1.5)',
      iupac_name: 'Méthanoate',
    },
    reward_na: 2,
    difficulty_tier: 2,
  },
  {
    slug: 'acetate-minus',
    name_fr: 'Ion acétate',
    name_en: 'Acetate ion',
    formulaOverride: 'CH3COO-',
    charge: -1,
    graph: skeletonWithH(['C', 'C', 'O', 'O'], [[0, 1], [1, 2], [1, 3]], [3, 0, 0, 0]),
    fun_description_fr:
      'L’ion issu du vinaigre ! Crucial dans le métabolisme énergétique (acétyl-CoA) et les tampons de biologie.',
    academic: {
      geometry: 'Carboxylate trigonal plan + méthyle',
      polarity: 'Anion (−1)',
      chemical_family: 'Carboxylate',
      bonds_summary: '1 C–C, C–O/C=O résonants, 3 C–H',
      iupac_name: 'Éthanoate',
    },
    reward_na: 2,
    difficulty_tier: 2,
  },
  {
    slug: 'no2-minus',
    name_fr: 'Ion nitrite',
    name_en: 'Nitrite ion',
    formulaOverride: 'NO2-',
    charge: -1,
    graph: skeletonWithH(['N', 'O', 'O'], [[0, 1], [0, 2]]),
    fun_description_fr:
      'Intermédiaire clé du cycle de l’azote dans les sols et conservateur historique des salaisons.',
    academic: {
      geometry: 'Coudée (~115°, doublet non liant sur N)',
      polarity: 'Anion (−1)',
      chemical_family: 'Oxoanion azoté',
      bonds_summary: '1 N=O, 1 N–O⁻ (résonance)',
      iupac_name: 'Nitrite',
    },
    reward_na: 2,
    difficulty_tier: 2,
  },
  {
    slug: 'so3-2minus',
    name_fr: 'Ion sulfite',
    name_en: 'Sulfite ion',
    formulaOverride: 'SO32-',
    charge: -2,
    graph: skeletonWithH(['S', 'O', 'O', 'O'], [[0, 1], [0, 2], [0, 3]]),
    fun_description_fr:
      'L’antioxydant qui protège le vin et les fruits secs de l’oxydation.',
    academic: {
      geometry: 'Pyramidale trigonale (~106°)',
      polarity: 'Anion (−2)',
      chemical_family: 'Oxoanion soufré',
      bonds_summary: '1 S=O, 2 S–O⁻ (résonance)',
      iupac_name: 'Sulfite',
    },
    reward_na: 2,
    difficulty_tier: 2,
  },
  {
    slug: 'hso4-minus',
    name_fr: 'Ion hydrogénosulfate',
    name_en: 'Hydrogen sulfate ion',
    formulaOverride: 'HSO4-',
    charge: -1,
    graph: skeletonWithH(['S', 'O', 'O', 'O', 'O'], [[0, 1], [0, 2], [0, 3], [0, 4]], [0, 1, 0, 0, 0]),
    fun_description_fr:
      'L’étape intermédiaire de la dissociation de l’acide sulfurique dans l’eau.',
    academic: {
      geometry: 'Tétraédrique autour du Soufre',
      polarity: 'Anion acide (−1)',
      chemical_family: 'Oxoanion soufré',
      bonds_summary: '2 S=O, 1 S–OH, 1 S–O⁻',
      iupac_name: 'Hydrogénosulfate',
    },
    reward_na: 3,
    difficulty_tier: 3,
  },
  {
    slug: 'hpo4-2minus',
    name_fr: 'Ion hydrogénophosphate',
    name_en: 'Hydrogen phosphate ion',
    formulaOverride: 'HPO42-',
    charge: -2,
    graph: skeletonWithH(['P', 'O', 'O', 'O', 'O'], [[0, 1], [0, 2], [0, 3], [0, 4]], [0, 1, 0, 0, 0]),
    fun_description_fr:
      'Avec son jumeau H₂PO₄⁻, il forme le tampon phosphate qui stabilise le pH à l’intérieur de nos cellules.',
    academic: {
      geometry: 'Tétraédrique autour du Phosphore',
      polarity: 'Anion (−2)',
      chemical_family: 'Oxoanion phosphoré',
      bonds_summary: '1 P=O, 1 P–OH, 2 P–O⁻',
      iupac_name: 'Hydrogénophosphate',
    },
    reward_na: 3,
    difficulty_tier: 3,
  },
  {
    slug: 'h2po4-minus',
    name_fr: 'Ion dihydrogénophosphate',
    name_en: 'Dihydrogen phosphate ion',
    formulaOverride: 'H2PO4-',
    charge: -1,
    graph: skeletonWithH(['P', 'O', 'O', 'O', 'O'], [[0, 1], [0, 2], [0, 3], [0, 4]], [0, 1, 1, 0, 0]),
    fun_description_fr:
      'L’autre moitié du tampon biologique phosphate et ingrédient des engrais phosphatés solubles.',
    academic: {
      geometry: 'Tétraédrique autour du Phosphore',
      polarity: 'Anion (−1)',
      chemical_family: 'Oxoanion phosphoré',
      bonds_summary: '1 P=O, 2 P–OH, 1 P–O⁻',
      iupac_name: 'Dihydrogénophosphate',
    },
    reward_na: 3,
    difficulty_tier: 3,
  },
  {
    slug: 'clo3-minus',
    name_fr: 'Ion chlorate',
    name_en: 'Chlorate ion',
    formulaOverride: 'ClO3-',
    charge: -1,
    graph: skeletonWithH(['Cl', 'O', 'O', 'O'], [[0, 1], [0, 2], [0, 3]]),
    fun_description_fr:
      'Un oxydant vigoureux utilisé historiquement dans les allumettes et les feux d’artifice.',
    academic: {
      geometry: 'Pyramidale trigonale (~107°)',
      polarity: 'Anion (−1)',
      chemical_family: 'Oxoanion halogéné',
      bonds_summary: '2 Cl=O, 1 Cl–O⁻',
      iupac_name: 'Chlorate',
    },
    reward_na: 3,
    difficulty_tier: 3,
  },
  {
    slug: 'clo4-minus',
    name_fr: 'Ion perchlorate',
    name_en: 'Perchlorate ion',
    formulaOverride: 'ClO4-',
    charge: -1,
    graph: skeletonWithH(['Cl', 'O', 'O', 'O', 'O'], [[0, 1], [0, 2], [0, 3], [0, 4]]),
    fun_description_fr:
      'Détecté jusque dans le sol martien par les rovers de la NASA ! Sa symétrie tétraédrique le rend très stable.',
    academic: {
      geometry: 'Tétraédrique (109.5°)',
      polarity: 'Anion (−1)',
      chemical_family: 'Oxoanion halogéné',
      bonds_summary: '3 Cl=O, 1 Cl–O⁻ (résonants)',
      iupac_name: 'Perchlorate',
    },
    reward_na: 3,
    difficulty_tier: 3,
  },
  {
    slug: 's2o3-2minus',
    name_fr: 'Ion thiosulfate',
    name_en: 'Thiosulfate ion',
    formulaOverride: 'S2O32-',
    charge: -2,
    graph: skeletonWithH(['S', 'S', 'O', 'O', 'O'], [[0, 1], [0, 2], [0, 3], [0, 4]]),
    fun_description_fr:
      'Célèbre pour son dosage de l’iode en TP de chimie et comme antidote contre l’empoisonnement au cyanure !',
    academic: {
      geometry: 'Tétraédrique (un O du sulfate remplacé par S)',
      polarity: 'Anion (−2)',
      chemical_family: 'Thiooxoanion',
      bonds_summary: '1 S=S, 1 S=O, 2 S–O⁻',
      iupac_name: 'Thiosulfate',
      pharma_note: 'Catalogue hospitalier : antidote (Thiosulfate de sodium).',
    },
    reward_na: 3,
    difficulty_tier: 3,
  },
  {
    slug: 'scn-minus',
    name_fr: 'Ion thiocyanate',
    name_en: 'Thiocyanate ion',
    formulaOverride: 'SCN-',
    charge: -1,
    graph: skeletonWithH(['S', 'C', 'N'], [[0, 1], [1, 2]]),
    fun_description_fr:
      'En présence de Fer(III), il forme un complexe rouge sang spectaculaire en laboratoire !',
    academic: {
      geometry: 'Linéaire (180°)',
      polarity: 'Anion (−1)',
      chemical_family: 'Pseudohalogénure',
      bonds_summary: 'S=C=N⁻ / ⁻S–C≡N (résonance)',
      iupac_name: 'Thiocyanate',
    },
    reward_na: 2,
    difficulty_tier: 2,
  },
  {
    slug: 'ocn-minus',
    name_fr: 'Ion cyanate',
    name_en: 'Cyanate ion',
    formulaOverride: 'OCN-',
    charge: -1,
    graph: skeletonWithH(['O', 'C', 'N'], [[0, 1], [1, 2]]),
    fun_description_fr:
      'Son dérivé d’ammonium a permis à Wöhler en 1828 de synthétiser l’urée et de fonder la chimie organique !',
    academic: {
      geometry: 'Linéaire (180°)',
      polarity: 'Anion (−1)',
      chemical_family: 'Pseudohalogénure',
      bonds_summary: '⁻O–C≡N / O=C=N⁻ (résonance)',
      iupac_name: 'Cyanate',
    },
    reward_na: 2,
    difficulty_tier: 2,
  },
  {
    slug: 'n3-minus',
    name_fr: 'Ion azoture',
    name_en: 'Azide ion',
    formulaOverride: 'N3-',
    charge: -1,
    graph: skeletonWithH(['N', 'N', 'N'], [[0, 1], [1, 2]]),
    fun_description_fr:
      'Sous forme d’azoture de sodium, il libère instantanément du diazote pour gonfler les airbags !',
    academic: {
      geometry: 'Linéaire symétrique (180°)',
      polarity: 'Anion (−1)',
      chemical_family: 'Pseudohalogénure azoté',
      bonds_summary: '2 liaisons doubles N⁻=N⁺=N⁻',
      iupac_name: 'Azoture',
    },
    reward_na: 2,
    difficulty_tier: 2,
  },
  {
    slug: 'mno4-minus',
    name_fr: 'Ion permanganate',
    name_en: 'Permanganate ion',
    formulaOverride: 'MnO4-',
    charge: -1,
    graph: skeletonWithH(['Mn', 'O', 'O', 'O', 'O'], [[0, 1], [0, 2], [0, 3], [0, 4]]),
    fun_description_fr:
      'Sa couleur violette intense le rend mythique pour les titrages d’oxydoréduction sans aucun indicateur !',
    academic: {
      geometry: 'Tétraédrique (109.5°)',
      polarity: 'Anion (−1)',
      chemical_family: 'Oxoanion métallique (Mn VII)',
      bonds_summary: '3 Mn=O, 1 Mn–O⁻',
      iupac_name: 'Tétraoxidomanganate(1−)',
    },
    reward_na: 3,
    difficulty_tier: 3,
  },
  {
    slug: 'cro4-2minus',
    name_fr: 'Ion chromate',
    name_en: 'Chromate ion',
    formulaOverride: 'CrO42-',
    charge: -2,
    graph: skeletonWithH(['Cr', 'O', 'O', 'O', 'O'], [[0, 1], [0, 2], [0, 3], [0, 4]]),
    fun_description_fr:
      'Un tétraèdre jaune vif au chrome(VI) qui vire à l’orange (dichromate) en milieu acide.',
    academic: {
      geometry: 'Tétraédrique (109.5°)',
      polarity: 'Anion (−2)',
      chemical_family: 'Oxoanion métallique (Cr VI)',
      bonds_summary: '2 Cr=O, 2 Cr–O⁻',
      iupac_name: 'Tétraoxidochromate(2−)',
    },
    reward_na: 3,
    difficulty_tier: 3,
  },
  {
    slug: 'no-plus',
    name_fr: 'Ion nitrosonium',
    name_en: 'Nitrosonium ion',
    formulaOverride: 'NO+',
    charge: 1,
    graph: skeletonWithH(['N', 'O'], [[0, 1]]),
    fun_description_fr:
      'Isoélectronique du diazote N₂ avec une solide triple liaison N≡O⁺.',
    academic: {
      geometry: 'Linéaire (180°)',
      polarity: 'Cation (+1)',
      chemical_family: 'Cation nitrosyle',
      bonds_summary: '1 liaison triple N≡O⁺',
      iupac_name: 'Oxonitrogène(1+)',
    },
    reward_na: 2,
    difficulty_tier: 2,
  },
  {
    slug: 'no2-plus',
    name_fr: 'Ion nitronium',
    name_en: 'Nitronium ion',
    formulaOverride: 'NO2+',
    charge: 1,
    graph: skeletonWithH(['N', 'O', 'O'], [[0, 1], [0, 2]]),
    fun_description_fr:
      'L’électrophile réactif indispensable pour greffer un groupe nitro sur le benzène !',
    academic: {
      geometry: 'Linéaire (180°, comme CO₂)',
      polarity: 'Cation (+1)',
      chemical_family: 'Oxocation azoté',
      bonds_summary: '2 liaisons doubles O=N⁺=O',
      iupac_name: 'Dioxonitrogène(1+)',
    },
    reward_na: 2,
    difficulty_tier: 2,
  },
  {
    slug: 'methylammonium-plus',
    name_fr: 'Ion méthylammonium',
    name_en: 'Methylammonium ion',
    formulaOverride: 'CH3NH3+',
    charge: 1,
    graph: skeletonWithH(['C', 'N'], [[0, 1]], [3, 3]),
    fun_description_fr:
      'La forme protonée de la méthylamine et cation star des cellules solaires à pérovskite hybride !',
    academic: {
      geometry: 'Tétraédrique sur C et sur N',
      polarity: 'Cation (+1)',
      chemical_family: 'Ammonium organique',
      bonds_summary: '1 C–N, 3 C–H, 3 N–H',
      iupac_name: 'Méthanaminium',
    },
    reward_na: 2,
    difficulty_tier: 2,
  },

  // =========================================================================
  // EXTENSION MÉTAUX, OXYDES & HALOGÉNURES (PÉRIODES 2 À 6)
  // =========================================================================
  {
    slug: 'li2co3',
    name_fr: 'Carbonate de lithium',
    name_en: 'Lithium carbonate',
    formulaOverride: 'Li2CO3',
    graph: skeletonWithH(['C', 'O', 'O', 'O', 'Li', 'Li'], [[0, 1], [0, 2], [0, 3], [1, 4], [2, 5]]),
    fun_description_fr:
      'Indispensable à la fabrication des batteries lithium-ion et utilisé en médecine comme régulateur de l’humeur.',
    academic: {
      geometry: 'Carbonate plan coordonné à 2 Li⁺',
      polarity: 'Ionique',
      chemical_family: 'Sel alcalin / Pharmaceutique',
      bonds_summary: 'Carbonate C=O/C–O + liaisons ioniques Li–O',
      iupac_name: 'Carbonate de dilithium',
      pharma_note: 'Catalogue hospitalier : thymorégulateur de référence.',
    },
    reward_na: 3,
    difficulty_tier: 3,
  },
  {
    slug: 'cao',
    name_fr: 'Oxyde de calcium (Chaux vive)',
    name_en: 'Calcium oxide',
    formulaOverride: 'CaO',
    graph: skeletonWithH(['Ca', 'O'], [[0, 1]]),
    fun_description_fr:
      'La chaux vive utilisée depuis l’Antiquité romaine pour les mortiers et chauffée au théâtre pour la lumière « limelight » !',
    academic: {
      geometry: 'Paire ionique (cristal type NaCl)',
      polarity: 'Ionique',
      chemical_family: 'Oxyde alcalino-terreux',
      bonds_summary: 'Liaison ionique Ca–O',
      iupac_name: 'Oxyde de calcium',
    },
    reward_na: 2,
    difficulty_tier: 2,
  },
  {
    slug: 'caco3',
    name_fr: 'Carbonate de calcium (Calcaire)',
    name_en: 'Calcium carbonate',
    formulaOverride: 'CaCO3',
    graph: skeletonWithH(['C', 'O', 'O', 'O', 'Ca'], [[0, 1], [0, 2], [0, 3], [1, 4], [2, 4]]),
    fun_description_fr:
      'La molécule des coquillages, du marbre, de la craie des tableaux et des récifs coralliens !',
    academic: {
      geometry: 'Carbonate plan chélatant Ca²⁺',
      polarity: 'Ionique',
      chemical_family: 'Carbonate minéral',
      bonds_summary: '1 C=O, 2 C–O, coordination Ca–O',
      iupac_name: 'Carbonate de calcium',
    },
    reward_na: 3,
    difficulty_tier: 3,
  },
  {
    slug: 'tio2',
    name_fr: 'Dioxyde de titane',
    name_en: 'Titanium dioxide',
    formulaOverride: 'TiO2',
    graph: skeletonWithH(['Ti', 'O', 'O'], [[0, 1], [0, 2]]),
    fun_description_fr:
      'Le pigment blanc le plus éclatant au monde : dans les peintures, le papier, et les crèmes solaires minérales.',
    academic: {
      geometry: 'Linéaire (molécule) / Octaédrique (rutile)',
      polarity: 'Polaire / Semi-conducteur',
      chemical_family: 'Oxyde de métal de transition',
      bonds_summary: '2 liaisons Ti=O',
      iupac_name: 'Dioxyde de titane',
    },
    reward_na: 3,
    difficulty_tier: 3,
  },
  {
    slug: 'v2o5',
    name_fr: 'Pentoxyde de divanadium',
    name_en: 'Vanadium(V) oxide',
    formulaOverride: 'V2O5',
    graph: skeletonWithH(['V', 'O', 'V', 'O', 'O', 'O', 'O'], [[0, 1], [1, 2], [0, 3], [0, 4], [2, 5], [2, 6]]),
    fun_description_fr:
      'Poudre jaune-orange servant de catalyseur industriel géant pour produire l’acide sulfurique.',
    academic: {
      geometry: 'Deux centres V=O pontés par un O',
      polarity: 'Covalent polaire',
      chemical_family: 'Oxyde de métal de transition',
      bonds_summary: '4 V=O terminales + pont V–O–V',
      iupac_name: 'Pentaoxyde de divanadium',
    },
    reward_na: 3,
    difficulty_tier: 3,
  },
  {
    slug: 'cro3',
    name_fr: 'Trioxyde de chrome',
    name_en: 'Chromium trioxide',
    formulaOverride: 'CrO3',
    graph: skeletonWithH(['Cr', 'O', 'O', 'O'], [[0, 1], [0, 2], [0, 3]]),
    fun_description_fr:
      'Cristaux rouge sombre et oxydant puissant utilisé pour le chromage brillant des métaux.',
    academic: {
      geometry: 'Trigonale plane (120°)',
      polarity: 'Apolaire (monomère)',
      chemical_family: 'Oxyde acide de transition (Cr VI)',
      bonds_summary: '3 liaisons doubles Cr=O',
      iupac_name: 'Trioxyde de chrome',
    },
    reward_na: 3,
    difficulty_tier: 3,
  },
  {
    slug: 'mno2',
    name_fr: 'Dioxyde de manganèse',
    name_en: 'Manganese dioxide',
    formulaOverride: 'MnO2',
    graph: skeletonWithH(['Mn', 'O', 'O'], [[0, 1], [0, 2]]),
    fun_description_fr:
      'Le catalyseur noir qui fait jaillir un panache de dioxygène dans l’eau oxygénée — et le cœur des piles alcalines !',
    academic: {
      geometry: 'Linéaire (molécule) / Rutile (cristal)',
      polarity: 'Apolaire',
      chemical_family: 'Oxyde de métal de transition',
      bonds_summary: '2 liaisons Mn=O',
      iupac_name: 'Dioxyde de manganèse',
    },
    reward_na: 3,
    difficulty_tier: 3,
  },
  {
    slug: 'kmno4',
    name_fr: 'Permanganate de potassium',
    name_en: 'Potassium permanganate',
    formulaOverride: 'KMnO4',
    graph: skeletonWithH(['Mn', 'O', 'O', 'O', 'O', 'K'], [[0, 1], [0, 2], [0, 3], [0, 4], [1, 5]]),
    fun_description_fr:
      'Ces cristaux violets métallisés colorent tout un bécher d’eau d’un seul grain et désinfectent en dermatologie.',
    academic: {
      geometry: 'Tétraèdre MnO₄⁻ associé à K⁺',
      polarity: 'Ionique',
      chemical_family: 'Sel oxydant de transition',
      bonds_summary: '3 Mn=O + 1 Mn–O–K',
      iupac_name: 'Permanganate de potassium',
    },
    reward_na: 3,
    difficulty_tier: 3,
  },
  {
    slug: 'feo',
    name_fr: 'Oxyde de fer(II) (Wüstite)',
    name_en: 'Iron(II) oxide',
    formulaOverride: 'FeO',
    graph: skeletonWithH(['Fe', 'O'], [[0, 1]]),
    fun_description_fr:
      'Un minéral noir présent dans le manteau profond de la Terre et dans les laitiers de sidérurgie.',
    academic: {
      geometry: 'Paire ionique',
      polarity: 'Ionique',
      chemical_family: 'Oxyde ferreux',
      bonds_summary: 'Liaison Fe–O',
      iupac_name: 'Oxyde de fer(II)',
    },
    reward_na: 2,
    difficulty_tier: 2,
  },
  {
    slug: 'fecl2',
    name_fr: 'Chlorure de fer(II)',
    name_en: 'Iron(II) chloride',
    formulaOverride: 'FeCl2',
    graph: skeletonWithH(['Fe', 'Cl', 'Cl'], [[0, 1], [0, 2]]),
    fun_description_fr:
      'Cristaux vert pâle utilisés pour dépolluer les eaux usées et réduire les composés nitrés.',
    academic: {
      geometry: 'Linéaire (molécule) / Cristallin',
      polarity: 'Ionique',
      chemical_family: 'Halogénure de transition',
      bonds_summary: '2 liaisons Fe–Cl',
      iupac_name: 'Dichlorure de fer',
    },
    reward_na: 2,
    difficulty_tier: 2,
  },
  {
    slug: 'fecl3',
    name_fr: 'Chlorure de fer(III)',
    name_en: 'Iron(III) chloride',
    formulaOverride: 'FeCl3',
    graph: skeletonWithH(['Fe', 'Cl', 'Cl', 'Cl'], [[0, 1], [0, 2], [0, 3]]),
    fun_description_fr:
      'Le « perchlorure de fer » qui grave les circuits imprimés en cuivre et catalyse la synthèse organique !',
    academic: {
      geometry: 'Trigonale plane (monomère gazeux)',
      polarity: 'Apolaire',
      chemical_family: 'Acide de Lewis / Halogénure ferrique',
      bonds_summary: '3 liaisons Fe–Cl',
      iupac_name: 'Trichlorure de fer',
    },
    reward_na: 3,
    difficulty_tier: 3,
  },
  {
    slug: 'cocl2',
    name_fr: 'Chlorure de cobalt(II)',
    name_en: 'Cobalt(II) chloride',
    formulaOverride: 'CoCl2',
    graph: skeletonWithH(['Co', 'Cl', 'Cl'], [[0, 1], [0, 2]]),
    fun_description_fr:
      'Bleu profond quand il est sec, rose bonbon dès qu’il absorbe l’humidité : le caméléon des dessiccateurs !',
    academic: {
      geometry: 'Linéaire (anhydre)',
      polarity: 'Ionique',
      chemical_family: 'Halogénure de transition',
      bonds_summary: '2 liaisons Co–Cl',
      iupac_name: 'Dichlorure de cobalt',
    },
    reward_na: 3,
    difficulty_tier: 3,
  },
  {
    slug: 'nio',
    name_fr: 'Oxyde de nickel(II)',
    name_en: 'Nickel(II) oxide',
    formulaOverride: 'NiO',
    graph: skeletonWithH(['Ni', 'O'], [[0, 1]]),
    fun_description_fr:
      'Oxyde vert-noir utilisé dans les électrodes de batteries, les céramiques et la catalyse.',
    academic: {
      geometry: 'Paire ionique',
      polarity: 'Ionique',
      chemical_family: 'Oxyde de transition',
      bonds_summary: 'Liaison Ni–O',
      iupac_name: 'Oxyde de nickel(II)',
    },
    reward_na: 2,
    difficulty_tier: 2,
  },
  {
    slug: 'cuo',
    name_fr: 'Oxyde de cuivre(II)',
    name_en: 'Copper(II) oxide',
    formulaOverride: 'CuO',
    graph: skeletonWithH(['Cu', 'O'], [[0, 1]]),
    fun_description_fr:
      'Poudre noire formée quand on chauffe du fil de cuivre à la flamme, qui colore les glaçures de poterie en bleu-vert.',
    academic: {
      geometry: 'Paire ionique',
      polarity: 'Ionique',
      chemical_family: 'Oxyde cuivrique',
      bonds_summary: 'Liaison Cu–O',
      iupac_name: 'Oxyde de cuivre(II)',
    },
    reward_na: 2,
    difficulty_tier: 2,
  },
  {
    slug: 'cu2o',
    name_fr: 'Oxyde de cuivre(I)',
    name_en: 'Copper(I) oxide',
    formulaOverride: 'Cu2O',
    graph: skeletonWithH(['Cu', 'O', 'Cu'], [[0, 1], [1, 2]]),
    fun_description_fr:
      'Le précipité rouge brique emblématique du test à la liqueur de Fehling révélant le glucose !',
    academic: {
      geometry: 'Linéaire autour de O (Cu–O–Cu)',
      polarity: 'Semi-ionique',
      chemical_family: 'Oxyde cuivreux',
      bonds_summary: '2 liaisons Cu–O',
      iupac_name: 'Oxyde de cuivre(I)',
    },
    reward_na: 3,
    difficulty_tier: 3,
  },
  {
    slug: 'cucl2',
    name_fr: 'Chlorure de cuivre(II)',
    name_en: 'Copper(II) chloride',
    formulaOverride: 'CuCl2',
    graph: skeletonWithH(['Cu', 'Cl', 'Cl'], [[0, 1], [0, 2]]),
    fun_description_fr:
      'Donne aux feux d’artifice leur magnifique couleur bleu-turquoise !',
    academic: {
      geometry: 'Linéaire (monomère)',
      polarity: 'Ionique',
      chemical_family: 'Halogénure de cuivre',
      bonds_summary: '2 liaisons Cu–Cl',
      iupac_name: 'Dichlorure de cuivre',
    },
    reward_na: 3,
    difficulty_tier: 3,
  },
  {
    slug: 'cuso4',
    name_fr: 'Sulfate de cuivre(II)',
    name_en: 'Copper(II) sulfate',
    formulaOverride: 'CuSO4',
    graph: skeletonWithH(['S', 'O', 'O', 'O', 'O', 'Cu'], [[0, 1], [0, 2], [0, 3], [0, 4], [1, 5], [2, 5]]),
    fun_description_fr:
      'Blanc lorsqu’il est sec, il vire immédiatement au bleu roi au contact d’une seule goutte d’eau : le détecteur d’eau du collège !',
    academic: {
      geometry: 'Sulfate tétraédrique coordonné à Cu²⁺',
      polarity: 'Ionique',
      chemical_family: 'Sulfate métallique',
      bonds_summary: '2 S=O, 2 S–O–Cu',
      iupac_name: 'Sulfate de cuivre(II)',
    },
    reward_na: 3,
    difficulty_tier: 3,
  },
  {
    slug: 'zno',
    name_fr: 'Oxyde de zinc',
    name_en: 'Zinc oxide',
    formulaOverride: 'ZnO',
    graph: skeletonWithH(['Zn', 'O'], [[0, 1]]),
    fun_description_fr:
      'Oxyde blanc amphotère présent dans les crèmes apaisantes pour bébés et les filtres UV minéraux.',
    academic: {
      geometry: 'Paire ionique (cristal wurtzite)',
      polarity: 'Ionique / Semi-conducteur',
      chemical_family: 'Oxyde amphotère',
      bonds_summary: 'Liaison Zn–O',
      iupac_name: 'Oxyde de zinc',
    },
    reward_na: 2,
    difficulty_tier: 2,
  },
  {
    slug: 'zns',
    name_fr: 'Sulfure de zinc',
    name_en: 'Zinc sulfide',
    formulaOverride: 'ZnS',
    graph: skeletonWithH(['Zn', 'S'], [[0, 1]]),
    fun_description_fr:
      'Dopé au cuivre, il brille dans le noir sur les aiguilles de montres et a servi à Rutherford pour découvrir le noyau atomique !',
    academic: {
      geometry: 'Réseau tétraédrique (blende/wurtzite)',
      polarity: 'Covalent polaire',
      chemical_family: 'Sulfure métallique / Luminophore',
      bonds_summary: 'Liaison Zn–S',
      iupac_name: 'Sulfure de zinc',
    },
    reward_na: 2,
    difficulty_tier: 2,
  },
  {
    slug: 'hbr',
    name_fr: 'Bromure d’hydrogène',
    name_en: 'Hydrogen bromide',
    formulaOverride: 'HBr',
    graph: skeletonWithH(['H', 'Br'], [[0, 1]]),
    fun_description_fr:
      'En solution aqueuse, il forme l’acide bromhydrique, un acide encore plus fort que l’acide chlorhydrique !',
    academic: {
      geometry: 'Linéaire (180°)',
      polarity: 'Polaire',
      chemical_family: 'Halogénure d’hydrogène',
      bonds_summary: '1 liaison covalente H–Br',
      iupac_name: 'Bromure d’hydrogène',
    },
    reward_na: 2,
    difficulty_tier: 2,
  },
  {
    slug: 'br2',
    name_fr: 'Dibrome',
    name_en: 'Bromine',
    graph: skeletonWithH(['Br', 'Br'], [[0, 1]]),
    fun_description_fr:
      'Le seul élément non métallique liquide à température ambiante : un liquide brun-rouge fumant.',
    academic: {
      geometry: 'Linéaire (180°)',
      polarity: 'Apolaire',
      chemical_family: 'Dihalogène',
      bonds_summary: '1 liaison simple Br–Br',
      iupac_name: 'Dibrome',
    },
    reward_na: 2,
    difficulty_tier: 2,
  },
  {
    slug: 'agcl',
    name_fr: 'Chlorure d’argent',
    name_en: 'Silver chloride',
    formulaOverride: 'AgCl',
    graph: skeletonWithH(['Ag', 'Cl'], [[0, 1]]),
    fun_description_fr:
      'Le précipité blanc cailleboté qui noircit à la lumière — à la base de la photographie argentique !',
    academic: {
      geometry: 'Paire ionique',
      polarity: 'Ionique (insoluble dans l’eau)',
      chemical_family: 'Halogénure d’argent',
      bonds_summary: 'Liaison Ag–Cl',
      iupac_name: 'Chlorure d’argent(I)',
    },
    reward_na: 3,
    difficulty_tier: 3,
  },
  {
    slug: 'ag2o',
    name_fr: 'Oxyde d’argent(I)',
    name_en: 'Silver(I) oxide',
    formulaOverride: 'Ag2O',
    graph: skeletonWithH(['Ag', 'O', 'Ag'], [[0, 1], [1, 2]]),
    fun_description_fr:
      'Poudre brun-noir utilisée dans les piles boutons pour montres et en synthèse organique.',
    academic: {
      geometry: 'Linéaire autour de O (Ag–O–Ag)',
      polarity: 'Ionique / Covalente',
      chemical_family: 'Oxyde métallique',
      bonds_summary: '2 liaisons Ag–O',
      iupac_name: 'Oxyde d’argent(I)',
    },
    reward_na: 3,
    difficulty_tier: 3,
  },
  {
    slug: 'agno3',
    name_fr: 'Nitrate d’argent',
    name_en: 'Silver nitrate',
    formulaOverride: 'AgNO3',
    graph: skeletonWithH(['Ag', 'O', 'N', 'O', 'O'], [[0, 1], [1, 2], [2, 3], [2, 4]]),
    fun_description_fr:
      'Le réactif indispensable pour détecter les ions chlorures (et le « crayon infernal » historique des médecins).',
    academic: {
      geometry: 'Nitrate plan associé à Ag⁺',
      polarity: 'Ionique',
      chemical_family: 'Nitrate métallique',
      bonds_summary: '1 N=O, 2 N–O, 1 Ag–O',
      iupac_name: 'Nitrate d’argent(I)',
    },
    reward_na: 3,
    difficulty_tier: 3,
  },
  {
    slug: 'sncl4',
    name_fr: 'Tétrachlorure d’étain',
    name_en: 'Tin(IV) chloride',
    formulaOverride: 'SnCl4',
    graph: skeletonWithH(['Sn', 'Cl', 'Cl', 'Cl', 'Cl'], [[0, 1], [0, 2], [0, 3], [0, 4]]),
    fun_description_fr:
      'Un liquide moléculaire fumant à l’air humide, très utilisé pour déposer des couches conductrices sur le verre.',
    academic: {
      geometry: 'Tétraédrique (109.5°)',
      polarity: 'Apolaire',
      chemical_family: 'Halogénure covalent / Acide de Lewis',
      bonds_summary: '4 liaisons Sn–Cl',
      iupac_name: 'Tétrachlorure d’étain(IV)',
    },
    reward_na: 3,
    difficulty_tier: 3,
  },
  {
    slug: 'hi',
    name_fr: 'Iodure d’hydrogène',
    name_en: 'Hydrogen iodide',
    formulaOverride: 'HI',
    graph: skeletonWithH(['H', 'I'], [[0, 1]]),
    fun_description_fr:
      'L’un des hydracides les plus puissants : la liaison H–I longue cède très facilement son proton !',
    academic: {
      geometry: 'Linéaire (180°)',
      polarity: 'Faiblement polaire',
      chemical_family: 'Halogénure d’hydrogène',
      bonds_summary: '1 liaison H–I',
      iupac_name: 'Iodure d’hydrogène',
    },
    reward_na: 2,
    difficulty_tier: 2,
  },
  {
    slug: 'i2',
    name_fr: 'Diiode',
    name_en: 'Iodine',
    graph: skeletonWithH(['I', 'I'], [[0, 1]]),
    fun_description_fr:
      'Cristaux gris-violet qui subliment en fumée pourpre et colorent l’amidon en bleu nuit !',
    academic: {
      geometry: 'Linéaire (180°)',
      polarity: 'Apolaire',
      chemical_family: 'Dihalogène',
      bonds_summary: '1 liaison simple I–I',
      iupac_name: 'Diiode',
    },
    reward_na: 2,
    difficulty_tier: 2,
  },
  {
    slug: 'baso4',
    name_fr: 'Sulfate de baryum',
    name_en: 'Barium sulfate',
    formulaOverride: 'BaSO4',
    graph: skeletonWithH(['S', 'O', 'O', 'O', 'O', 'Ba'], [[0, 1], [0, 2], [0, 3], [0, 4], [1, 5], [2, 5]]),
    fun_description_fr:
      'Totalement insoluble et opaque aux rayons X : il sert de produit de contraste pour radiographies digestives !',
    academic: {
      geometry: 'Sulfate tétraédrique associé à Ba²⁺',
      polarity: 'Ionique (insoluble)',
      chemical_family: 'Sulfate alcalino-terreux',
      bonds_summary: '2 S=O, 2 S–O–Ba',
      iupac_name: 'Sulfate de baryum',
      pharma_note: 'Agent de contraste radiologique digestif.',
    },
    reward_na: 3,
    difficulty_tier: 3,
  },
  {
    slug: 'aucl3',
    name_fr: 'Chlorure d’or(III)',
    name_en: 'Gold(III) chloride',
    formulaOverride: 'AuCl3',
    graph: skeletonWithH(['Au', 'Cl', 'Cl', 'Cl'], [[0, 1], [0, 2], [0, 3]]),
    fun_description_fr:
      'Sel rouge-orangé soluble obtenu avec l’eau régale : le point de départ pour fabriquer des nanoparticules d’or !',
    academic: {
      geometry: 'Plan en T (monomère) / Dimère plan carré',
      polarity: 'Covalent polaire',
      chemical_family: 'Halogénure de métal noble',
      bonds_summary: '3 liaisons Au–Cl',
      iupac_name: 'Trichlorure d’or(III)',
    },
    reward_na: 3,
    difficulty_tier: 3,
  },
  {
    slug: 'hgs',
    name_fr: 'Sulfure de mercure(II) (Cinabre)',
    name_en: 'Mercury(II) sulfide',
    formulaOverride: 'HgS',
    graph: skeletonWithH(['Hg', 'S'], [[0, 1]]),
    fun_description_fr:
      'Le minerai rouge vermillon d’où l’on extrait le mercure et qui teintait les fresques antiques.',
    academic: {
      geometry: 'Chaînes hélicoïdales Hg–S',
      polarity: 'Covalent polaire',
      chemical_family: 'Sulfure métallique',
      bonds_summary: 'Liaison Hg–S',
      iupac_name: 'Sulfure de mercure(II)',
    },
    reward_na: 3,
    difficulty_tier: 3,
  },
  {
    slug: 'pbo2',
    name_fr: 'Dioxyde de plomb',
    name_en: 'Lead(IV) dioxide',
    formulaOverride: 'PbO2',
    graph: skeletonWithH(['Pb', 'O', 'O'], [[0, 1], [0, 2]]),
    fun_description_fr:
      'La matière active de l’électrode positive dans les batteries au plomb des voitures.',
    academic: {
      geometry: 'Linéaire (molécule) / Rutile',
      polarity: 'Polaire / Oxydant fort',
      chemical_family: 'Oxyde métallique (Pb IV)',
      bonds_summary: '2 liaisons Pb=O',
      iupac_name: 'Dioxyde de plomb(IV)',
    },
    reward_na: 3,
    difficulty_tier: 3,
  },

  // =========================================================================
  // SOLUTIONS AQUEUSES & DISSOCIATIONS IONIQUES (R4a — Multi-composants)
  // =========================================================================
  {
    slug: 'hcl-aq',
    name_fr: 'Acide chlorhydrique (solution aqueuse)',
    name_en: 'Hydrochloric acid (aqueous)',
    formulaOverride: 'H3O+ + Cl-',
    charge: 0,
    is_solution: true,
    graph: skeletonWithH(['O', 'Cl'], [], [3, 0]),
    fun_description_fr:
      'Dans l’eau, l’acide chlorhydrique est totalement dissocié en ions oxonium H₃O⁺ et chlorure Cl⁻ : c’est l’acide de notre estomac !',
    academic: {
      geometry: 'Pyramidal trigonal (H₃O⁺) + ion sphérique Cl⁻',
      polarity: 'Paire d’ions hydratée (acide fort)',
      chemical_family: 'Solution acide forte',
      bonds_summary: '3 liaisons O–H dans H₃O⁺ + contre-ion Cl⁻',
      iupac_name: 'Chlorure d’oxonium en solution',
      pharma_note: 'Suc gastrique physiologique (pH 1–2).',
    },
    reward_na: 2,
    difficulty_tier: 2,
  },
  {
    slug: 'nacl-aq',
    name_fr: 'Chlorure de sodium (solution)',
    name_en: 'Sodium chloride (aqueous)',
    formulaOverride: 'Na+ + Cl-',
    charge: 0,
    is_solution: true,
    graph: skeletonWithH(['Na', 'Cl'], [], [0, 0]),
    fun_description_fr:
      'Quand le sel de table se dissout, les ions Na⁺ et Cl⁻ se séparent librement : c’est ce qui rend l’eau salée conductrice d’électricité.',
    academic: {
      geometry: 'Ions monoatomiques dissociés (Na⁺, Cl⁻)',
      polarity: 'Électrolyte fort (dissociation ionique)',
      chemical_family: 'Solution saline neutre',
      bonds_summary: 'Interactions électrostatiques entre Na⁺ et Cl⁻',
      iupac_name: 'Chlorure de sodium dissocié',
    },
    reward_na: 2,
    difficulty_tier: 2,
  },
  {
    slug: 'naoh-aq',
    name_fr: 'Soude caustique (solution)',
    name_en: 'Sodium hydroxide (aqueous)',
    formulaOverride: 'Na+ + OH-',
    charge: 0,
    is_solution: true,
    graph: skeletonWithH(['Na', 'O'], [], [0, 1]),
    fun_description_fr:
      'Une base forte incontournable en chimie et en savonnerie : ses ions OH⁻ saponifient les graisses et neutralisent les acides.',
    academic: {
      geometry: 'Ion Na⁺ + anion linéaire OH⁻',
      polarity: 'Électrolyte fort (base forte)',
      chemical_family: 'Solution basique forte',
      bonds_summary: '1 liaison O–H dans OH⁻ + cation Na⁺',
      iupac_name: 'Hydroxyde de sodium en solution',
    },
    reward_na: 2,
    difficulty_tier: 2,
  },
  {
    slug: 'nh4cl-aq',
    name_fr: 'Chlorure d’ammonium (solution)',
    name_en: 'Ammonium chloride (aqueous)',
    formulaOverride: 'NH4+ + Cl-',
    charge: 0,
    is_solution: true,
    graph: skeletonWithH(['N', 'Cl'], [], [4, 0]),
    fun_description_fr:
      'Sa dissolution absorbe de la chaleur (réaction endothermique) : on l’utilise dans les poches réfrigérantes instantanées !',
    academic: {
      geometry: 'Tétraédrique (NH₄⁺) + ion sphérique Cl⁻',
      polarity: 'Paire d’ions en solution (légèrement acide)',
      chemical_family: 'Sel d’ammonium en solution',
      bonds_summary: '4 liaisons N–H dans NH₄⁺ + contre-ion Cl⁻',
      iupac_name: 'Chlorure d’ammonium en solution',
    },
    reward_na: 2,
    difficulty_tier: 2,
  },
  {
    slug: 'nh4no3-aq',
    name_fr: 'Nitrate d’ammonium (solution)',
    name_en: 'Ammonium nitrate (aqueous)',
    formulaOverride: 'NH4+ + NO3-',
    charge: 0,
    is_solution: true,
    graph: skeletonWithH(['N', 'N', 'O', 'O', 'O'], [[1, 2], [1, 3], [1, 4]], [4, 0, 0, 0, 0]),
    fun_description_fr:
      'Un sel très soluble composé de deux ions polyatomiques complémentaires : le cation ammonium et l’anion nitrate.',
    academic: {
      geometry: 'Tétraédrique (NH₄⁺) + plan trigonal (NO₃⁻)',
      polarity: 'Électrolyte ionique polyatomique',
      chemical_family: 'Nitrate d’ammonium en solution',
      bonds_summary: '4 N–H (NH₄⁺) + 1 N=O et 2 N–O⁻ (NO₃⁻)',
      iupac_name: 'Nitrate d’ammonium en solution',
    },
    reward_na: 3,
    difficulty_tier: 3,
  },
  {
    slug: 'cacl2-aq',
    name_fr: 'Chlorure de calcium (solution)',
    name_en: 'Calcium chloride (aqueous)',
    formulaOverride: 'Ca2+ + 2 Cl-',
    charge: 0,
    is_solution: true,
    graph: skeletonWithH(['Ca', 'Cl', 'Cl'], [], [0, 0, 0]),
    fun_description_fr:
      'Chaque ion Ca²⁺ libère deux ions Cl⁻ en solution : il fait fondre la glace sur les routes bien en dessous de 0 °C.',
    academic: {
      geometry: '3 ions monoatomiques dissociés (Ca²⁺, 2 Cl⁻)',
      polarity: 'Électrolyte fort (1:2)',
      chemical_family: 'Halogénure alcalino-terreux en solution',
      bonds_summary: 'Dissociation ionique complète sans liaison covalente',
      iupac_name: 'Dichlorure de calcium en solution',
      pharma_note: 'Utilisé en perfusion contre l’hypocalcémie aiguë.',
    },
    reward_na: 2,
    difficulty_tier: 2,
  },
  {
    slug: 'na2so4-aq',
    name_fr: 'Sulfate de sodium (solution)',
    name_en: 'Sodium sulfate (aqueous)',
    formulaOverride: '2 Na+ + SO42-',
    charge: 0,
    is_solution: true,
    graph: skeletonWithH(['Na', 'Na', 'S', 'O', 'O', 'O', 'O'], [[2, 3], [2, 4], [2, 5], [2, 6]]),
    fun_description_fr:
      'Deux cations Na⁺ équilibrent exactement la double charge négative de l’ion sulfate tétraédrique SO₄²⁻.',
    academic: {
      geometry: '2 cations Na⁺ + tétraèdre SO₄²⁻',
      polarity: 'Électrolyte fort (2:1)',
      chemical_family: 'Sulfate alcalin en solution',
      bonds_summary: '2 S=O + 2 S–O⁻ dans SO₄²⁻, 2 contre-ions Na⁺',
      iupac_name: 'Sulfate de disodium en solution',
    },
    reward_na: 3,
    difficulty_tier: 3,
  },
  {
    slug: 'h2so4-aq',
    name_fr: 'Acide sulfurique (première dissociation)',
    name_en: 'Sulfuric acid (first dissociation)',
    formulaOverride: 'H3O+ + HSO4-',
    charge: 0,
    is_solution: true,
    graph: skeletonWithH(['O', 'S', 'O', 'O', 'O', 'O'], [[1, 2], [1, 3], [1, 4], [1, 5]], [3, 0, 1, 0, 0, 0]),
    fun_description_fr:
      'La première acidité de l’acide sulfurique est totale dans l’eau : elle forme un ion oxonium H₃O⁺ et un ion hydrogénosulfate HSO₄⁻.',
    academic: {
      geometry: 'Pyramidal trigonal (H₃O⁺) + tétraédrique (HSO₄⁻)',
      polarity: 'Solution acide forte',
      chemical_family: 'Oxoacide fort en solution',
      bonds_summary: '3 O–H (H₃O⁺) + 2 S=O, 1 S–OH, 1 S–O⁻ (HSO₄⁻)',
      iupac_name: 'Hydrogénosulfate d’oxonium en solution',
    },
    reward_na: 3,
    difficulty_tier: 3,
  },
  {
    slug: 'nahco3-aq',
    name_fr: 'Bicarbonate de sodium (solution)',
    name_en: 'Sodium bicarbonate (aqueous)',
    formulaOverride: 'Na+ + HCO3-',
    charge: 0,
    is_solution: true,
    graph: skeletonWithH(['Na', 'C', 'O', 'O', 'O'], [[1, 2], [1, 3], [1, 4]], [0, 0, 0, 0, 1]),
    fun_description_fr:
      'En solution, le bicarbonate forme un couple tampon doux (Na⁺ + HCO₃⁻) qui régule le pH sanguin et apaise les brûlures d’estomac.',
    academic: {
      geometry: 'Cation Na⁺ + plan trigonal HCO₃⁻',
      polarity: 'Électrolyte amphotère (tampon)',
      chemical_family: 'Hydrogénocarbonate en solution',
      bonds_summary: '1 C=O, 1 C–OH, 1 C–O⁻ + contre-ion Na⁺',
      iupac_name: 'Hydrogénocarbonate de sodium en solution',
      pharma_note: 'Antiacide et solution tampon alcalinisante.',
    },
    reward_na: 3,
    difficulty_tier: 3,
  },
  {
    slug: 'saline-aq',
    name_fr: 'Sérum physiologique (NaCl hydraté)',
    name_en: 'Saline solution (Na+ + Cl- + H2O)',
    formulaOverride: 'Na+ + Cl- + H2O',
    charge: 0,
    is_solution: true,
    graph: skeletonWithH(['Na', 'Cl', 'O'], [], [0, 0, 2]),
    fun_description_fr:
      'Une solution isotonique d’ions Na⁺ et Cl⁻ dans l’eau pure (0,9 %) : identique au plasma sanguin pour nettoyer les yeux et perfuser.',
    academic: {
      geometry: 'Ions Na⁺ et Cl⁻ + molécule coudée H₂O (104,5°)',
      polarity: 'Solution aqueuse isotonique',
      chemical_family: 'Solution physiologique',
      bonds_summary: '2 liaisons O–H dans H₂O + ions Na⁺ et Cl⁻',
      iupac_name: 'Chlorure de sodium aqueux isotonique',
      pharma_note: 'Soluté de réhydratation et de rinçage médical standard.',
    },
    reward_na: 3,
    difficulty_tier: 3,
  },

  // =========================================================================
  // ENRICHISSEMENT ORGANIQUE — ALCANES, ALCÈNES, ALCYNES, FONCTIONS & CYCLES (R4b)
  // =========================================================================
  {
    slug: 'pentane',
    name_fr: 'Pentane (n-pentane)',
    name_en: 'Pentane',
    graph: skeletonWithH(['C', 'C', 'C', 'C', 'C'], [[0, 1], [1, 2], [2, 3], [3, 4]], [3, 2, 2, 2, 3]),
    fun_description_fr:
      'Un liquide très volatil (ébullition à 36 °C) qui bout presque dans la main et sert à gonfler les mousses isolantes.',
    academic: {
      geometry: 'Chaîne tétraédrique en zigzag (sp³)',
      polarity: 'Apolaire',
      chemical_family: 'Alcane linéaire',
      bonds_summary: '4 liaisons C–C et 12 liaisons C–H',
      iupac_name: 'Pentane',
    },
    reward_na: 2,
    difficulty_tier: 2,
  },
  {
    slug: 'isopentane',
    name_fr: 'Isopentane (2-méthylbutane)',
    name_en: 'Isopentane',
    graph: skeletonWithH(['C', 'C', 'C', 'C', 'C'], [[0, 1], [1, 2], [2, 3], [1, 4]], [3, 1, 2, 3, 3]),
    fun_description_fr:
      'Cet isomère ramifié du pentane bout dès 28 °C : il s’évapore à température ambiante dans les centrales géothermiques.',
    academic: {
      geometry: 'Tétraédrique ramifiée (sp³)',
      polarity: 'Apolaire',
      chemical_family: 'Alcane ramifié',
      bonds_summary: '4 liaisons C–C et 12 liaisons C–H',
      iupac_name: '2-Méthylbutane',
    },
    reward_na: 3,
    difficulty_tier: 3,
  },
  {
    slug: 'neopentane',
    name_fr: 'Néopentane (2,2-diméthylpropane)',
    name_en: 'Neopentane',
    graph: skeletonWithH(['C', 'C', 'C', 'C', 'C'], [[0, 1], [0, 2], [0, 3], [0, 4]], [0, 3, 3, 3, 3]),
    fun_description_fr:
      'Une molécule presque sphérique en forme de croix parfaite : c’est le seul alcane C₅H₁₂ qui est gazeux à 20 °C !',
    academic: {
      geometry: 'Symétrie tétraédrique parfaite (Td)',
      polarity: 'Apolaire',
      chemical_family: 'Alcane ramifié',
      bonds_summary: '4 liaisons C–C symétriques et 12 C–H',
      iupac_name: '2,2-Diméthylpropane',
    },
    reward_na: 3,
    difficulty_tier: 3,
  },
  {
    slug: 'cyclopentane',
    name_fr: 'Cyclopentane',
    name_en: 'Cyclopentane',
    graph: skeletonWithH(['C', 'C', 'C', 'C', 'C'], [[0, 1], [1, 2], [2, 3], [3, 4], [4, 0]], [2, 2, 2, 2, 2]),
    fun_description_fr:
      'Un anneau à 5 carbones sans quasi aucune tension d’angle : il remplace les anciens gaz CFC dans l’isolation des réfrigérateurs.',
    academic: {
      geometry: 'Cycle à 5 chaînons en enveloppe',
      polarity: 'Apolaire',
      chemical_family: 'Cycloalcane',
      bonds_summary: '5 liaisons C–C cycliques et 10 C–H',
      iupac_name: 'Cyclopentane',
    },
    reward_na: 3,
    difficulty_tier: 3,
  },
  {
    slug: 'methylpropene',
    name_fr: 'Isobutène (méthylpropène)',
    name_en: 'Isobutylene',
    graph: skeletonWithH(['C', 'C', 'C', 'C'], [[0, 1], [0, 2], [0, 3]], [0, 2, 3, 3]),
    fun_description_fr:
      'Un alcène ramifié clé de la pétrochimie : il permet de fabriquer le caoutchouc butyle des chambres à air.',
    academic: {
      geometry: 'Plan trigonal autour de C=C',
      polarity: 'Quasi apolaire',
      chemical_family: 'Alcène ramifié',
      bonds_summary: '1 double liaison C=C, 2 C–C et 8 C–H',
      iupac_name: '2-Méthylpropène',
    },
    reward_na: 2,
    difficulty_tier: 2,
  },
  {
    slug: 'buta-1,3-diene',
    name_fr: 'Buta-1,3-diène',
    name_en: '1,3-Butadiene',
    graph: skeletonWithH(['C', 'C', 'C', 'C'], [[0, 1], [1, 2], [2, 3]], [2, 1, 1, 2]),
    fun_description_fr:
      'Deux doubles liaisons conjuguées qui polymérisent pour créer le caoutchouc synthétique des pneus de voiture.',
    academic: {
      geometry: 'Planaire conjuguée (sp²)',
      polarity: 'Apolaire',
      chemical_family: 'Diène conjugué',
      bonds_summary: '2 doubles liaisons C=C conjuguées + 1 C–C',
      iupac_name: 'Buta-1,3-diène',
    },
    reward_na: 3,
    difficulty_tier: 3,
  },
  {
    slug: 'cyclopentene',
    name_fr: 'Cyclopentène',
    name_en: 'Cyclopentene',
    graph: skeletonWithH(['C', 'C', 'C', 'C', 'C'], [[0, 1], [1, 2], [2, 3], [3, 4], [4, 0]], [1, 1, 2, 2, 2]),
    fun_description_fr:
      'Un cycle à 5 carbones muni d’une double liaison réactive : c’est un monomère souple utilisé pour fabriquer des élastomères spéciaux.',
    academic: {
      geometry: 'Cycle à 5 chaînons en enveloppe plane sur C=C',
      polarity: 'Apolaire',
      chemical_family: 'Cycloalcène',
      bonds_summary: '1 double liaison C=C, 4 C–C cycliques et 8 C–H',
      iupac_name: 'Cyclopentène',
    },
    reward_na: 3,
    difficulty_tier: 3,
  },
  {
    slug: 'but-1-yne',
    name_fr: 'But-1-yne',
    name_en: '1-Butyne',
    graph: skeletonWithH(['C', 'C', 'C', 'C'], [[0, 1], [1, 2], [2, 3]], [1, 0, 2, 3]),
    fun_description_fr:
      'Un alcyne vrai avec une triple liaison en bout de chaîne, dont l’hydrogène terminal est légèrement acide.',
    academic: {
      geometry: 'Linéaire sur C≡C–C (180°)',
      polarity: 'Très faiblement polaire',
      chemical_family: 'Alcyne terminal',
      bonds_summary: '1 triple liaison C≡C, 2 C–C et 6 C–H',
      iupac_name: 'But-1-yne',
    },
    reward_na: 3,
    difficulty_tier: 3,
  },
  {
    slug: 'but-2-yne',
    name_fr: 'But-2-yne',
    name_en: '2-Butyne',
    graph: skeletonWithH(['C', 'C', 'C', 'C'], [[0, 1], [1, 2], [2, 3]], [3, 0, 0, 3]),
    fun_description_fr:
      'Un alcyne interne parfaitement symétrique : ses quatre carbones forment une tige rigide linéaire en son centre.',
    academic: {
      geometry: 'Linéaire centrale (sp – sp)',
      polarity: 'Apolaire',
      chemical_family: 'Alcyne interne',
      bonds_summary: '1 triple liaison C≡C centrale, 2 C–C et 6 C–H',
      iupac_name: 'But-2-yne',
    },
    reward_na: 3,
    difficulty_tier: 3,
  },
  {
    slug: 'butan-2-ol',
    name_fr: 'Butan-2-ol',
    name_en: '2-Butanol',
    graph: skeletonWithH(['C', 'C', 'C', 'C', 'O'], [[0, 1], [1, 2], [2, 3], [1, 4]], [3, 1, 2, 3, 1]),
    fun_description_fr:
      'Un alcool secondaire chiral : son carbone C2 porte quatre groupes différents et existe en deux images miroir.',
    academic: {
      geometry: 'Tétraédrique chirale autour de C2',
      polarity: 'Polaire (liaisons hydrogène)',
      chemical_family: 'Alcool secondaire',
      bonds_summary: '3 C–C, 1 C–O, 1 O–H et 9 C–H',
      iupac_name: 'Butan-2-ol',
    },
    auto_unlock_isomers: [
      {
        name_fr: '(R)-Butan-2-ol / (S)-Butan-2-ol',
        type: 'stereoisomer',
        note_fr: 'Énantiomères miroirs autour du carbone asymétrique C2.',
      },
    ],
    reward_na: 3,
    difficulty_tier: 3,
  },
  {
    slug: 'tert-butanol',
    name_fr: 'tert-Butanol (2-méthylpropan-2-ol)',
    name_en: 'tert-Butanol',
    graph: skeletonWithH(['C', 'C', 'C', 'C', 'O'], [[0, 1], [0, 2], [0, 3], [0, 4]], [0, 3, 3, 3, 1]),
    fun_description_fr:
      'Un alcool tertiaire si compact et symétrique qu’il cristallise en solide dès 25 °C !',
    academic: {
      geometry: 'Tétraédrique ramifiée',
      polarity: 'Polaire protique encombré',
      chemical_family: 'Alcool tertiaire',
      bonds_summary: '3 C–C, 1 C–O, 1 O–H et 9 C–H',
      iupac_name: '2-Méthylpropan-2-ol',
    },
    reward_na: 3,
    difficulty_tier: 3,
  },
  {
    slug: 'cyclohexanol',
    name_fr: 'Cyclohexanol',
    name_en: 'Cyclohexanol',
    graph: skeletonWithH(
      ['C', 'C', 'C', 'C', 'C', 'C', 'O'],
      [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 0], [0, 6]],
      [1, 2, 2, 2, 2, 2, 1]
    ),
    fun_description_fr:
      'Un alcool cyclique à odeur de camphre : c’est un précurseur industriel majeur de la fabrication du nylon.',
    academic: {
      geometry: 'Conformation chaise à 6 chaînons',
      polarity: 'Polaire (groupe –OH)',
      chemical_family: 'Alcool cyclique',
      bonds_summary: '6 C–C cycliques, 1 C–O, 1 O–H et 11 C–H',
      iupac_name: 'Cyclohexanol',
    },
    reward_na: 3,
    difficulty_tier: 3,
  },
  {
    slug: 'butanal',
    name_fr: 'Butanal',
    name_en: 'Butanal',
    graph: skeletonWithH(['C', 'C', 'C', 'C', 'O'], [[0, 1], [1, 2], [2, 3], [3, 4]], [3, 2, 2, 1, 0]),
    fun_description_fr:
      'Un aldéhyde à 4 carbones dont l’odeur piquante rappelle le beurre rance à haute dose mais fruitée très dilué.',
    academic: {
      geometry: 'Plan trigonal sur le carbonyle C=O',
      polarity: 'Polaire',
      chemical_family: 'Aldéhyde',
      bonds_summary: '1 C=O, 3 C–C et 8 C–H',
      iupac_name: 'Butanal',
    },
    reward_na: 3,
    difficulty_tier: 3,
  },
  {
    slug: 'benzaldehyde',
    name_fr: 'Benzaldéhyde',
    name_en: 'Benzaldehyde',
    graph: skeletonWithH(
      ['C', 'C', 'C', 'C', 'C', 'C', 'C', 'O'],
      [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 0], [0, 6], [6, 7]],
      [0, 1, 1, 1, 1, 1, 1, 0]
    ),
    fun_description_fr:
      'La molécule responsable du parfum caractéristique de l’amande amère et des noyaux de cerise !',
    academic: {
      geometry: 'Planaire conjuguée (cycle aromatique + CHO)',
      polarity: 'Polaire',
      chemical_family: 'Aldéhyde aromatique',
      bonds_summary: 'Cycle benzénique + 1 C–C + 1 C=O',
      iupac_name: 'Benzaldéhyde',
    },
    reward_na: 3,
    difficulty_tier: 3,
  },
  {
    slug: 'butanone',
    name_fr: 'Butanone (méthyléthylcétone)',
    name_en: 'Butanone',
    graph: skeletonWithH(['C', 'C', 'C', 'C', 'O'], [[0, 1], [1, 2], [2, 3], [1, 4]], [3, 0, 2, 3, 0]),
    fun_description_fr:
      'Un solvant industriel ultra-efficace pour les vernis, colles et résines, cousin direct de l’acétone.',
    academic: {
      geometry: 'Plan trigonal sur le carbonyle C=O interne',
      polarity: 'Polaire aprotique',
      chemical_family: 'Cétone aliphatique',
      bonds_summary: '1 C=O, 3 C–C et 8 C–H',
      iupac_name: 'Butan-2-one',
    },
    reward_na: 3,
    difficulty_tier: 3,
  },
  {
    slug: 'cyclohexanone',
    name_fr: 'Cyclohexanone',
    name_en: 'Cyclohexanone',
    graph: skeletonWithH(
      ['C', 'C', 'C', 'C', 'C', 'C', 'O'],
      [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 0], [0, 6]],
      [0, 2, 2, 2, 2, 2, 0]
    ),
    fun_description_fr:
      'Une cétone cyclique à odeur de menthe poivrée, intermédiaire indispensable pour synthétiser le nylon-6.',
    academic: {
      geometry: 'Cycle chaise avec carbonyle plan sp²',
      polarity: 'Polaire aprotique',
      chemical_family: 'Cétone cyclique',
      bonds_summary: '6 C–C cycliques, 1 C=O et 10 C–H',
      iupac_name: 'Cyclohexanone',
    },
    reward_na: 3,
    difficulty_tier: 3,
  },
  {
    slug: 'acetophenone',
    name_fr: 'Acétophénone',
    name_en: 'Acetophenone',
    graph: skeletonWithH(
      ['C', 'C', 'C', 'C', 'C', 'C', 'C', 'O', 'C'],
      [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 0], [0, 6], [6, 7], [6, 8]],
      [0, 1, 1, 1, 1, 1, 0, 0, 3]
    ),
    fun_description_fr:
      'La plus simple des cétones aromatiques : son arôme doux de fleur d’oranger et de cerise parfume savons et crèmes.',
    academic: {
      geometry: 'Cycle benzénique plan conjugué au carbonyle',
      polarity: 'Polaire',
      chemical_family: 'Cétone aromatique',
      bonds_summary: 'Cycle benzénique + C=O + groupe méthyle',
      iupac_name: '1-Phényléthan-1-one',
    },
    reward_na: 5,
    difficulty_tier: 4,
  },
  {
    slug: 'oxalic-acid',
    name_fr: 'Acide oxalique',
    name_en: 'Oxalic acid',
    graph: skeletonWithH(['O', 'C', 'O', 'C', 'O', 'O'], [[0, 1], [1, 2], [1, 3], [3, 4], [3, 5]], [1, 0, 0, 0, 0, 1]),
    fun_description_fr:
      'Présent dans l’oseille et la rhubarbe, ce diacide minimaliste enlève les taches de rouille en complexant le fer !',
    academic: {
      geometry: 'Planaire (2 groupes carboxyle liés)',
      polarity: 'Très polaire (diacide fort)',
      chemical_family: 'Acide dicarboxylique',
      bonds_summary: '1 C–C, 2 C=O, 2 C–OH et 2 O–H',
      iupac_name: 'Acide éthanedioïque',
    },
    reward_na: 3,
    difficulty_tier: 3,
  },
  {
    slug: 'succinic-acid',
    name_fr: 'Acide succinique',
    name_en: 'Succinic acid',
    graph: skeletonWithH(
      ['O', 'C', 'O', 'C', 'C', 'C', 'O', 'O'],
      [[0, 1], [1, 2], [1, 3], [3, 4], [4, 5], [5, 6], [5, 7]],
      [1, 0, 0, 2, 2, 0, 0, 1]
    ),
    fun_description_fr:
      'Découvert dans l’ambre fossile, ce diacide joue un rôle central dans le cycle de Krebs qui produit notre énergie cellulaire.',
    academic: {
      geometry: 'Chaîne C4 flexible terminée par 2 carboxyles plans',
      polarity: 'Polaire (soluble dans l’eau)',
      chemical_family: 'Acide dicarboxylique',
      bonds_summary: '3 C–C, 2 C=O, 2 C–OH et 4 C–H',
      iupac_name: 'Acide butanedioïque',
      pharma_note: 'Métabolite clé de la respiration cellulaire (cycle de Krebs).',
    },
    reward_na: 3,
    difficulty_tier: 3,
  },
  {
    slug: 'maleic-acid',
    name_fr: 'Acide maléique',
    name_en: 'Maleic acid',
    graph: skeletonWithH(
      ['O', 'C', 'O', 'C', 'C', 'C', 'O', 'O'],
      [[0, 1], [1, 2], [1, 3], [3, 4], [4, 5], [5, 6], [5, 7]],
      [1, 0, 0, 1, 1, 0, 0, 1]
    ),
    fun_description_fr:
      'Un diacide insaturé cis dont les deux groupes acides sont du même côté : son isomère trans est l’acide fumarique !',
    academic: {
      geometry: 'Planaire cis autour de C=C',
      polarity: 'Très polaire',
      chemical_family: 'Acide dicarboxylique insaturé',
      bonds_summary: '1 C=C, 2 C–C, 2 C=O et 2 C–OH',
      iupac_name: 'Acide (2Z)-but-2-ènedioïque',
    },
    auto_unlock_isomers: [
      {
        name_fr: 'Acide fumarique (trans)',
        type: 'stereoisomer',
        note_fr: 'Stéréoisomère trans (E) de l’acide maléique, présent dans le cycle de Krebs.',
      },
    ],
    reward_na: 3,
    difficulty_tier: 3,
  },
  {
    slug: 'citric-acid',
    name_fr: 'Acide citrique',
    name_en: 'Citric acid',
    graph: skeletonWithH(
      ['C', 'O', 'C', 'O', 'O', 'C', 'C', 'O', 'O', 'C', 'C', 'O', 'O'],
      [
        [0, 1], [0, 2], [2, 3], [2, 4],
        [0, 5], [5, 6], [6, 7], [6, 8],
        [0, 9], [9, 10], [10, 11], [10, 12],
      ],
      [0, 1, 0, 0, 1, 2, 0, 0, 1, 2, 0, 0, 1]
    ),
    fun_description_fr:
      'Le secret de l’acidité du citron ! Ce triacide à 21 atomes lance le fameux cycle de l’acide citrique dans nos mitochondries.',
    academic: {
      geometry: 'Centre tétraédrique portant 3 fonctions carboxyle',
      polarity: 'Très polaire (3 pKa acides)',
      chemical_family: 'Acide tricarboxylique (hydroxyacide)',
      bonds_summary: '3 groupes –COOH, 1 groupe –OH et 5 C–C',
      iupac_name: 'Acide 2-hydroxypropane-1,2,3-tricarboxylique',
      pharma_note: 'Anticoagulant sanguin par chélation du calcium et excipient effervescent.',
    },
    reward_na: 8,
    difficulty_tier: 5,
  },
  {
    slug: 'acrylic-acid',
    name_fr: 'Acide acrylique',
    name_en: 'Acrylic acid',
    graph: skeletonWithH(['C', 'C', 'C', 'O', 'O'], [[0, 1], [1, 2], [2, 3], [2, 4]], [2, 1, 0, 0, 1]),
    fun_description_fr:
      'Le monomère à la base des résines acryliques et des polymères superabsorbants capables de retenir 300 fois leur poids en eau.',
    academic: {
      geometry: 'Planaire conjuguée (C=C–C=O)',
      polarity: 'Polaire',
      chemical_family: 'Acide carboxylique insaturé',
      bonds_summary: '1 C=C, 1 C–C, 1 C=O et 1 C–OH',
      iupac_name: 'Acide prop-2-énoïque',
    },
    reward_na: 3,
    difficulty_tier: 3,
  },
  {
    slug: 'ethyl-formate',
    name_fr: 'Formiate d’éthyle',
    name_en: 'Ethyl formate',
    graph: skeletonWithH(['C', 'O', 'O', 'C', 'C'], [[0, 1], [0, 2], [2, 3], [3, 4]], [1, 0, 0, 2, 3]),
    fun_description_fr:
      'Cet ester au parfum de rhum et de framboise a même été détecté dans les nuages moléculaires au cœur de la Voie lactée !',
    academic: {
      geometry: 'Groupe ester plan + chaîne éthyle',
      polarity: 'Modérément polaire',
      chemical_family: 'Ester carboxylique',
      bonds_summary: '1 C=O, 2 C–O, 1 C–C et 6 C–H',
      iupac_name: 'Méthanoate d’éthyle',
    },
    reward_na: 3,
    difficulty_tier: 3,
  },
  {
    slug: 'propyl-acetate',
    name_fr: 'Acétate de propyle',
    name_en: 'Propyl acetate',
    graph: skeletonWithH(
      ['C', 'C', 'O', 'O', 'C', 'C', 'C'],
      [[0, 1], [1, 2], [1, 3], [3, 4], [4, 5], [5, 6]],
      [3, 0, 0, 0, 2, 2, 3]
    ),
    fun_description_fr:
      'Un ester fruité à l’odeur fraîche de poire mûre, couramment employé en parfumerie et comme solvant doux.',
    academic: {
      geometry: 'Ester plan + chaîne propyle flexible',
      polarity: 'Modérément polaire',
      chemical_family: 'Ester carboxylique',
      bonds_summary: '1 C=O, 2 C–O, 3 C–C et 10 C–H',
      iupac_name: 'Éthanoate de propyle',
    },
    reward_na: 3,
    difficulty_tier: 3,
  },
  {
    slug: 'methyl-salicylate',
    name_fr: 'Salicylate de méthyle',
    name_en: 'Methyl salicylate',
    graph: skeletonWithH(
      ['C', 'C', 'C', 'C', 'C', 'C', 'C', 'O', 'O', 'C', 'O'],
      [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 0], [0, 6], [6, 7], [6, 8], [8, 9], [1, 10]],
      [0, 0, 1, 1, 1, 1, 0, 0, 0, 3, 1]
    ),
    fun_description_fr:
      'L’essence de gaulthérie (« wintergreen »), célèbre odeur des baumes chauffants pour sportifs : c’est un cousin direct de l’aspirine !',
    academic: {
      geometry: 'Cycle aromatique plan avec liaison H intramoléculaire',
      polarity: 'Modérément polaire',
      chemical_family: 'Ester phénolique aromatique',
      bonds_summary: 'Cycle benzénique + fonction ester + groupe phénol –OH',
      iupac_name: '2-Hydroxybenzoate de méthyle',
      pharma_note: 'Analgésique et rubéfiant topique contre les douleurs musculaires.',
    },
    reward_na: 5,
    difficulty_tier: 4,
  },
  {
    slug: 'tetrahydrofuran',
    name_fr: 'Tétrahydrofurane (THF)',
    name_en: 'Tetrahydrofuran',
    graph: skeletonWithH(['O', 'C', 'C', 'C', 'C'], [[0, 1], [1, 2], [2, 3], [3, 4], [4, 0]], [0, 2, 2, 2, 2]),
    fun_description_fr:
      'Un éther cyclique à 5 atomes ultra-polyvalent : c’est l’un des solvants favoris des chimistes pour les réactions de Grignard.',
    academic: {
      geometry: 'Cycle à 5 chaînons en enveloppe',
      polarity: 'Polaire aprotique',
      chemical_family: 'Éther cyclique (hétérocycle)',
      bonds_summary: '2 C–O, 3 C–C cycliques et 8 C–H',
      iupac_name: 'Oxolane',
    },
    reward_na: 3,
    difficulty_tier: 3,
  },
  {
    slug: '1,4-dioxane',
    name_fr: '1,4-Dioxane',
    name_en: '1,4-Dioxane',
    graph: skeletonWithH(['O', 'C', 'C', 'O', 'C', 'C'], [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 0]], [0, 2, 2, 0, 2, 2]),
    fun_description_fr:
      'Un cycle à 6 chaînons symétrique contenant deux oxygènes opposés : sa symétrie annule son moment dipolaire malgré ses liaisons C–O !',
    academic: {
      geometry: 'Conformation chaise centro-symétrique (C₂h)',
      polarity: 'Faiblement polaire (moment dipolaire quasi nul)',
      chemical_family: 'Diéther cyclique',
      bonds_summary: '4 C–O, 2 C–C et 8 C–H',
      iupac_name: '1,4-Dioxane',
    },
    reward_na: 3,
    difficulty_tier: 3,
  },
  {
    slug: 'anisole',
    name_fr: 'Anisole (méthoxybenzène)',
    name_en: 'Anisole',
    graph: skeletonWithH(
      ['C', 'C', 'C', 'C', 'C', 'C', 'O', 'C'],
      [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 0], [0, 6], [6, 7]],
      [0, 1, 1, 1, 1, 1, 0, 3]
    ),
    fun_description_fr:
      'Un éther aromatique à l’odeur agréable d’anis et de fenouil, très utilisé en parfumerie et en synthèse organique.',
    academic: {
      geometry: 'Cycle benzénique plan + pont éther C–O–CH₃',
      polarity: 'Faiblement polaire',
      chemical_family: 'Éther aromatique',
      bonds_summary: 'Cycle benzénique + 2 liaisons C–O + 8 C–H',
      iupac_name: 'Méthoxybenzène',
    },
    reward_na: 3,
    difficulty_tier: 3,
  },
  {
    slug: 'trimethylamine',
    name_fr: 'Triméthylamine',
    name_en: 'Trimethylamine',
    graph: skeletonWithH(['N', 'C', 'C', 'C'], [[0, 1], [0, 2], [0, 3]], [0, 3, 3, 3]),
    fun_description_fr:
      'Cette amine tertiaire en pyramide est responsable de l’odeur caractéristique du poisson… qui disparaît avec un filet de citron acide !',
    academic: {
      geometry: 'Pyramidal trigonal autour de N',
      polarity: 'Modérément polaire (base de Brønsted)',
      chemical_family: 'Amine tertiaire',
      bonds_summary: '3 liaisons C–N et 9 C–H',
      iupac_name: 'N,N-Diméthylméthanamine',
    },
    reward_na: 2,
    difficulty_tier: 2,
  },
  {
    slug: 'ethylenediamine',
    name_fr: 'Éthylènediamine',
    name_en: 'Ethylenediamine',
    graph: skeletonWithH(['N', 'C', 'C', 'N'], [[0, 1], [1, 2], [2, 3]], [2, 2, 2, 2]),
    fun_description_fr:
      'Une diamine bidentate capable d’attraper les ions métalliques comme une pince moléculaire pour former des complexes stables.',
    academic: {
      geometry: 'Chaîne tétraédrique portant 2 groupes –NH₂',
      polarity: 'Polaire (ligand chélatant)',
      chemical_family: 'Diamine aliphatique',
      bonds_summary: '1 C–C, 2 C–N, 4 N–H et 4 C–H',
      iupac_name: 'Éthane-1,2-diamine',
    },
    reward_na: 2,
    difficulty_tier: 2,
  },
  {
    slug: 'formamide',
    name_fr: 'Formamide',
    name_en: 'Formamide',
    graph: skeletonWithH(['C', 'O', 'N'], [[0, 1], [0, 2]], [1, 0, 2]),
    fun_description_fr:
      'Le plus petit des amides : ce liquide très polaire pourrait avoir joué un rôle clé dans l’apparition des premières bases de l’ARN.',
    academic: {
      geometry: 'Planaire (résonance amide C–N partiellement double)',
      polarity: 'Très polaire (constante diélectrique élevée)',
      chemical_family: 'Amide primaire',
      bonds_summary: '1 C=O, 1 C–N, 2 N–H et 1 C–H',
      iupac_name: 'Méthanamide',
    },
    reward_na: 2,
    difficulty_tier: 2,
  },
  {
    slug: 'acetamide',
    name_fr: 'Acétamide',
    name_en: 'Acetamide',
    graph: skeletonWithH(['C', 'C', 'O', 'N'], [[0, 1], [1, 2], [1, 3]], [3, 0, 0, 2]),
    fun_description_fr:
      'Un cristal blanc dérivé du vinaigre et de l’ammoniac : il illustre la liaison peptidique qui relie les protéines entre elles.',
    academic: {
      geometry: 'Groupe amide plan sp² + méthyle tétraédrique',
      polarity: 'Très polaire (liaisons H intermoléculaires)',
      chemical_family: 'Amide primaire',
      bonds_summary: '1 C–C, 1 C=O, 1 C–N, 2 N–H et 3 C–H',
      iupac_name: 'Éthanamide',
    },
    reward_na: 2,
    difficulty_tier: 2,
  },
  {
    slug: 'dimethylformamide',
    name_fr: 'Diméthylformamide (DMF)',
    name_en: 'Dimethylformamide',
    graph: skeletonWithH(['C', 'O', 'N', 'C', 'C'], [[0, 1], [0, 2], [2, 3], [2, 4]], [1, 0, 0, 3, 3]),
    fun_description_fr:
      'Un solvant polaire aprotique star des synthèses pharmaceutiques : il dissout aussi bien les sels que les polymères plastiques.',
    academic: {
      geometry: 'Plan autour de C(=O)–N(CH₃)₂',
      polarity: 'Très polaire aprotique',
      chemical_family: 'Amide tertiaire',
      bonds_summary: '1 C=O, 3 C–N et 7 C–H',
      iupac_name: 'N,N-Diméthylméthanamide',
    },
    reward_na: 3,
    difficulty_tier: 3,
  },
  {
    slug: 'alanine',
    name_fr: 'Alanine',
    name_en: 'Alanine',
    graph: skeletonWithH(['N', 'C', 'C', 'C', 'O', 'O'], [[0, 1], [1, 2], [1, 3], [3, 4], [3, 5]], [2, 1, 3, 0, 0, 1]),
    fun_description_fr:
      'L’un des 20 acides aminés essentiels à la construction de nos protéines : juste une glycine dotée d’un petit groupe méthyle !',
    academic: {
      geometry: 'Carbone α tétraédrique chiral',
      polarity: 'Très polaire (zwitterion dans l’eau)',
      chemical_family: 'Acide α-aminé',
      bonds_summary: '1 C–N, 2 C–C, 1 C=O, 1 C–OH',
      iupac_name: 'Acide 2-aminopropanoïque',
      pharma_note: 'Acide aminé protéinogène majeur impliqué dans le métabolisme du glucose.',
    },
    auto_unlock_isomers: [
      {
        name_fr: 'L-Alanine / D-Alanine',
        type: 'stereoisomer',
        note_fr: 'La forme L compose nos protéines ; la forme D entre dans la paroi bactérienne.',
      },
    ],
    reward_na: 3,
    difficulty_tier: 3,
  },
  {
    slug: 'serine',
    name_fr: 'Sérine',
    name_en: 'Serine',
    graph: skeletonWithH(
      ['N', 'C', 'C', 'O', 'C', 'O', 'O'],
      [[0, 1], [1, 2], [2, 3], [1, 4], [4, 5], [4, 6]],
      [2, 1, 2, 1, 0, 0, 1]
    ),
    fun_description_fr:
      'Isolée à l’origine dans la soie, cette brique protéique porte un groupe alcool –OH essentiel au site actif de nombreuses enzymes.',
    academic: {
      geometry: 'Carbone α tétraédrique chiral',
      polarity: 'Très polaire hydrophile',
      chemical_family: 'Acide α-aminé hydroxylé',
      bonds_summary: '1 C–N, 2 C–C, 1 C–OH alcool, 1 –COOH',
      iupac_name: 'Acide 2-amino-3-hydroxypropanoïque',
      pharma_note: 'Précurseur de neurotransmetteurs et constituant des phospholipides membranaires.',
    },
    auto_unlock_isomers: [
      {
        name_fr: 'L-Sérine / D-Sérine',
        type: 'stereoisomer',
        note_fr: 'La D-sérine agit comme co-agoniste des récepteurs NMDA cérébraux.',
      },
    ],
    reward_na: 3,
    difficulty_tier: 3,
  },
  {
    slug: 'cysteine',
    name_fr: 'Cystéine',
    name_en: 'Cysteine',
    graph: skeletonWithH(
      ['N', 'C', 'C', 'S', 'C', 'O', 'O'],
      [[0, 1], [1, 2], [2, 3], [1, 4], [4, 5], [4, 6]],
      [2, 1, 2, 1, 0, 0, 1]
    ),
    fun_description_fr:
      'Grâce à son groupe thiol soufré –SH, deux cystéines forment des ponts disulfure qui sculptent nos protéines et donnent leurs boucles aux cheveux !',
    academic: {
      geometry: 'Carbone α tétraédrique chiral',
      polarity: 'Polaire (groupe thiol –SH réactif)',
      chemical_family: 'Acide α-aminé soufré',
      bonds_summary: '1 C–S, 1 S–H, 1 C–N, 2 C–C, 1 –COOH',
      iupac_name: 'Acide 2-amino-3-sulfanylpropanoïque',
      pharma_note: 'Précurseur du glutathion antioxydant (dérivé N-acétylcystéine mucolytique).',
    },
    auto_unlock_isomers: [
      {
        name_fr: 'L-Cystéine / D-Cystéine',
        type: 'stereoisomer',
        note_fr: 'Seule la L-cystéine est incorporée dans les protéines humaines.',
      },
    ],
    reward_na: 3,
    difficulty_tier: 3,
  },
  {
    slug: 'nitromethane',
    name_fr: 'Nitrométhane',
    name_en: 'Nitromethane',
    graph: skeletonWithH(['C', 'N', 'O', 'O'], [[0, 1], [1, 2], [1, 3]], [3, 0, 0, 0]),
    fun_description_fr:
      'Un liquide riche en oxygène interne qui sert de carburant haute performance pour les dragsters et les moteurs de modélisme.',
    academic: {
      geometry: 'Méthyle tétraédrique + groupe –NO₂ plan',
      polarity: 'Très polaire',
      chemical_family: 'Composé nitré aliphatique',
      bonds_summary: '1 C–N, 1 N=O, 1 N–O⁻ (résonance) et 3 C–H',
      iupac_name: 'Nitrométhane',
    },
    reward_na: 2,
    difficulty_tier: 2,
  },
  {
    slug: 'nitrobenzene',
    name_fr: 'Nitrobenzène',
    name_en: 'Nitrobenzene',
    graph: skeletonWithH(
      ['C', 'C', 'C', 'C', 'C', 'C', 'N', 'O', 'O'],
      [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 0], [0, 6], [6, 7], [6, 8]],
      [0, 1, 1, 1, 1, 1, 0, 0, 0]
    ),
    fun_description_fr:
      'Un liquide jaune pâle huileux obtenu par nitration du benzène, point de départ industriel vers l’aniline et le paracétamol.',
    academic: {
      geometry: 'Planaire conjuguée (cycle benzénique + –NO₂)',
      polarity: 'Fortement polaire',
      chemical_family: 'Composé nitré aromatique',
      bonds_summary: 'Cycle benzénique + C–N + groupe –NO₂',
      iupac_name: 'Nitrobenzène',
    },
    reward_na: 3,
    difficulty_tier: 3,
  },
  {
    slug: 'chloromethane',
    name_fr: 'Chlorométhane',
    name_en: 'Chloromethane',
    graph: skeletonWithH(['C', 'Cl'], [[0, 1]], [3, 0]),
    fun_description_fr:
      'Un gaz produit naturellement par les océans et les feux de forêt, utilisé industriellement pour fabriquer les silicones.',
    academic: {
      geometry: 'Tétraédrique (C₃v)',
      polarity: 'Polaire',
      chemical_family: 'Halogénoalcane (chloré)',
      bonds_summary: '1 liaison C–Cl et 3 liaisons C–H',
      iupac_name: 'Chlorométhane',
    },
    reward_na: 2,
    difficulty_tier: 2,
  },
  {
    slug: 'chloroethane',
    name_fr: 'Chloroéthane',
    name_en: 'Chloroethane',
    graph: skeletonWithH(['C', 'C', 'Cl'], [[0, 1], [1, 2]], [3, 2, 0]),
    fun_description_fr:
      'En s’évaporant instantanément à 12 °C sur la peau, ce gaz liquéfié produit un froid intense utilisé en spray anesthésiant local !',
    academic: {
      geometry: 'Tétraédrique',
      polarity: 'Polaire',
      chemical_family: 'Halogénoalcane (chloré)',
      bonds_summary: '1 C–C, 1 C–Cl et 5 C–H',
      iupac_name: 'Chloroéthane',
      pharma_note: 'Cryoanesthésique topique de courte durée par évaporation rapide.',
    },
    reward_na: 2,
    difficulty_tier: 2,
  },
  {
    slug: 'bromoethane',
    name_fr: 'Bromoéthane',
    name_en: 'Bromoethane',
    graph: skeletonWithH(['C', 'C', 'Br'], [[0, 1], [1, 2]], [3, 2, 0]),
    fun_description_fr:
      'Un réactif électrophile précieux en synthèse organique pour greffer facilement des chaînes éthyle sur d’autres molécules.',
    academic: {
      geometry: 'Tétraédrique',
      polarity: 'Polaire',
      chemical_family: 'Halogénoalcane (bromé)',
      bonds_summary: '1 C–C, 1 C–Br et 5 C–H',
      iupac_name: 'Bromoéthane',
    },
    reward_na: 2,
    difficulty_tier: 2,
  },
  {
    slug: 'iodomethane',
    name_fr: 'Iodométhane (iodure de méthyle)',
    name_en: 'Iodomethane',
    graph: skeletonWithH(['C', 'I'], [[0, 1]], [3, 0]),
    fun_description_fr:
      'Un liquide dense à cause du lourd atome d’iode : c’est l’agent de méthylation le plus réactif de la chimie organique.',
    academic: {
      geometry: 'Tétraédrique (C₃v)',
      polarity: 'Polaire',
      chemical_family: 'Halogénoalcane (iodé)',
      bonds_summary: '1 liaison C–I et 3 liaisons C–H',
      iupac_name: 'Iodométhane',
    },
    reward_na: 2,
    difficulty_tier: 2,
  },
  {
    slug: 'chlorobenzene',
    name_fr: 'Chlorobenzène',
    name_en: 'Chlorobenzene',
    graph: skeletonWithH(
      ['C', 'C', 'C', 'C', 'C', 'C', 'Cl'],
      [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 0], [0, 6]],
      [0, 1, 1, 1, 1, 1, 0]
    ),
    fun_description_fr:
      'Un solvant aromatique à haut point d’ébullition (132 °C) et précurseur robuste de colorants et de principes actifs.',
    academic: {
      geometry: 'Planaire (cycle aromatique substitué)',
      polarity: 'Faiblement polaire',
      chemical_family: 'Halogénure d’aryle',
      bonds_summary: 'Cycle benzénique + 1 liaison C–Cl + 5 C–H',
      iupac_name: 'Chlorobenzène',
    },
    reward_na: 3,
    difficulty_tier: 3,
  },
  {
    slug: 'methanethiol',
    name_fr: 'Méthanethiol (méthylmercaptan)',
    name_en: 'Methanethiol',
    graph: skeletonWithH(['C', 'S'], [[0, 1]], [3, 1]),
    fun_description_fr:
      'L’équivalent soufré du méthanol : son odeur de chou pourri sert en traces infimes à odoriser le gaz naturel pour détecter les fuites !',
    academic: {
      geometry: 'Coudée autour du soufre (~96°)',
      polarity: 'Faiblement polaire',
      chemical_family: 'Thiol (organosoufré)',
      bonds_summary: '1 C–S, 1 S–H et 3 C–H',
      iupac_name: 'Méthanethiol',
    },
    reward_na: 2,
    difficulty_tier: 2,
  },
  {
    slug: 'dimethyl-sulfoxide',
    name_fr: 'Diméthylsulfoxyde (DMSO)',
    name_en: 'Dimethyl sulfoxide',
    graph: skeletonWithH(['C', 'S', 'C', 'O'], [[0, 1], [1, 2], [1, 3]], [3, 0, 3, 0]),
    fun_description_fr:
      'Un solvant cryoprotecteur magique qui traverse la peau instantanément et empêche les cellules congelées d’éclater !',
    academic: {
      geometry: 'Pyramidal trigonal autour du soufre',
      polarity: 'Très polaire aprotique',
      chemical_family: 'Sulfoxyde (organosoufré)',
      bonds_summary: '2 C–S, 1 S=O et 6 C–H',
      iupac_name: 'Méthylsulfinylméthane',
      pharma_note: 'Cryoprotecteur cellulaire et solvant transdermique en laboratoire.',
    },
    reward_na: 3,
    difficulty_tier: 3,
  },
  {
    slug: 'catechol',
    name_fr: 'Catéchol (pyrocatéchine)',
    name_en: 'Catechol',
    graph: skeletonWithH(
      ['C', 'C', 'C', 'C', 'C', 'C', 'O', 'O'],
      [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 0], [0, 6], [1, 7]],
      [0, 0, 1, 1, 1, 1, 1, 1]
    ),
    fun_description_fr:
      'Deux groupes –OH voisins sur un noyau benzénique : c’est le motif chimique qui donne naissance à la dopamine et à l’adrénaline !',
    academic: {
      geometry: 'Planaire aromatique (ortho-diphénol)',
      polarity: 'Polaire',
      chemical_family: 'Diphénol aromatique',
      bonds_summary: 'Cycle benzénique + 2 liaisons C–OH en position ortho',
      iupac_name: 'Benzène-1,2-diol',
      pharma_note: 'Motif catécholamine fondamental de la dopamine et de la noradrénaline.',
    },
    reward_na: 5,
    difficulty_tier: 4,
  },
  {
    slug: 'naphthalene',
    name_fr: 'Naphtalène',
    name_en: 'Naphthalene',
    graph: skeletonWithH(
      ['C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C'],
      [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 0], [4, 6], [6, 7], [7, 8], [8, 9], [9, 5]],
      [1, 1, 1, 1, 0, 0, 1, 1, 1, 1]
    ),
    fun_description_fr:
      'Deux cycles benzéniques soudés l’un à l’autre : c’est la célèbre molécule blanche des anciennes boules antimites.',
    academic: {
      geometry: 'Bicyclique parfaitement planaire (10 électrons π)',
      polarity: 'Apolaire',
      chemical_family: 'Hydrocarbure aromatique polycyclique (HAP)',
      bonds_summary: '11 liaisons C–C/C=C aromatiques conjuguées et 8 C–H',
      iupac_name: 'Naphtalène',
    },
    reward_na: 5,
    difficulty_tier: 4,
  },
  {
    slug: 'indole',
    name_fr: 'Indole',
    name_en: 'Indole',
    graph: skeletonWithH(
      ['C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'N'],
      [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 0], [4, 6], [6, 7], [7, 8], [8, 5]],
      [1, 1, 1, 1, 0, 0, 1, 1, 1]
    ),
    fun_description_fr:
      'Un cycle benzénique fusionné à un cycle azoté à 5 atomes : ce squelette bicyclique forme le tryptophane et la sérotonine !',
    academic: {
      geometry: 'Hétérocycle bicyclique aromatique plan (10 π)',
      polarity: 'Modérément polaire',
      chemical_family: 'Hétérocycle azoté aromatique',
      bonds_summary: 'Système aromatique bicyclique à 8 C + 1 N–H',
      iupac_name: '1H-Indole',
      pharma_note: 'Noyau central de la sérotonine, de la mélatonine et de nombreux alcaloïdes.',
    },
    reward_na: 5,
    difficulty_tier: 4,
  },
  {
    slug: 'imidazole',
    name_fr: 'Imidazole',
    name_en: 'Imidazole',
    graph: skeletonWithH(['N', 'C', 'N', 'C', 'C'], [[0, 1], [1, 2], [2, 3], [3, 4], [4, 0]], [1, 1, 0, 1, 1]),
    fun_description_fr:
      'Un anneau aromatique à 5 atomes avec deux azotes aux rôles opposés : il capte et libère les protons au cœur de l’hémoglobine.',
    academic: {
      geometry: 'Cycle aromatique plan à 5 chaînons (6 π)',
      polarity: 'Polaire amphotère',
      chemical_family: 'Hétérocycle diazoté (azole)',
      bonds_summary: 'Cycle conjugué à 3 C et 2 N (1 N–H, 1 N=C)',
      iupac_name: '1H-Imidazole',
      pharma_note: 'Chaîne latérale de l’histidine et noyau des antifongiques azolés.',
    },
    reward_na: 3,
    difficulty_tier: 3,
  },
  {
    slug: 'acetyl-chloride',
    name_fr: 'Chlorure d’acétyle',
    name_en: 'Acetyl chloride',
    graph: skeletonWithH(['C', 'C', 'O', 'Cl'], [[0, 1], [1, 2], [1, 3]], [3, 0, 0, 0]),
    fun_description_fr:
      'Un dérivé d’acide hyper-réactif qui réagit vivement avec l’eau et sert à fabriquer l’aspirine à partir de l’acide salicylique.',
    academic: {
      geometry: 'Plan trigonal sur le carbonyle C(=O)Cl',
      polarity: 'Polaire',
      chemical_family: 'Halogénure d’acyle',
      bonds_summary: '1 C–C, 1 C=O, 1 C–Cl et 3 C–H',
      iupac_name: 'Chlorure d’éthanoyle',
    },
    reward_na: 3,
    difficulty_tier: 3,
  },
];

// Build full MoleculeDefinition objects with exact engine-computed hashes, formulas, and isomer groups
const RAW_SLUGS = new Set(RAW_SEEDS.map((seed) => seed.slug));
// The graph matcher cannot distinguish duplicate aliases or cis/trans acids without stereochemistry.
const REDUNDANT_EXTRA_SLUGS = new Set([
  'buta-1-3-diene',
  'isobutene',
  'dioxane',
  'dmf',
  'dmso',
]);
const ALL_SEEDS: RawMoleculeSeed[] = [
  ...RAW_SEEDS.filter((seed) => seed.slug !== 'maleic-acid'),
  ...EXTRA_MOLECULE_SPECS.filter(
    (seed) => !RAW_SLUGS.has(seed.slug) && !REDUNDANT_EXTRA_SLUGS.has(seed.slug)
  ).map(
    ({ heavy, edges, hCounts, ...seed }) => ({
      ...seed,
      graph: skeletonWithH(heavy, edges, hCounts),
    })
  ),
  ...EXPANDED_MOLECULE_SEEDS.filter(
    (seed) => !RAW_SLUGS.has(seed.slug)
      && !EXTRA_MOLECULE_SPECS.some((extra) => extra.slug === seed.slug)
  ).map((seed) => ({ ...seed })),
];

function buildMolecules(): MoleculeDefinition[] {
  const seedSlugs = new Set<string>();
  const prelim = ALL_SEEDS.map((seed) => {
    if (seedSlugs.has(seed.slug)) {
      throw new Error(`Duplicate molecule slug: ${seed.slug}`);
    }
    seedSlugs.add(seed.slug);
    const charge = seed.charge ?? 0;
    const { nodes, edges } = parseRawMoleculeGraph(seed.graph, charge);
    const isSolution = seed.is_solution ?? !isConnectedGraph(nodes, edges);
    const hillFormula = computeHillFormula(nodes, charge);
    const displayFormula = seed.formulaOverride ?? computeDisplayFormula(nodes, charge);
    const hash =
      PRECOMPUTED_MOLECULE_HASHES[seed.slug] ?? computeCanonicalGraphHash(nodes, edges, charge);
    const composition = computeAtomComposition(nodes);
    const ring = hasRing(nodes, edges);

    // Compute exact molar mass from ATOM_BY_SYMBOL
    let molarMass = 0;
    let maxAtomPeriod = 1;
    for (const nd of nodes) {
      const atom = ATOM_BY_SYMBOL.get(nd.symbol)!;
      molarMass += atom.atomic_mass;
      if (atom.period > maxAtomPeriod) maxAtomPeriod = atom.period;
    }
    const minPeriodRequired = charge !== 0 || isSolution ? Math.max(3, maxAtomPeriod) : maxAtomPeriod;

    return {
      hillFormula,
      def: {
        id: seed.slug,
        slug: seed.slug,
        formula: displayFormula,
        canonical_graph_hash: hash,
        graph_json: {
          nodes: seed.graph.nodes,
          edges: edges.map((e) => ({ source: e.source, target: e.target, order: e.order })),
        },
        charge,
        is_ion: charge !== 0,
        is_solution: isSolution,
        isomer_group_key: null as string | null,
        auto_unlock_isomers: seed.auto_unlock_isomers ?? null,
        name_fr: seed.name_fr,
        name_en: seed.name_en,
        fun_description_fr: seed.fun_description_fr,
        academic_info_json: {
          ...seed.academic,
          molar_mass: Number(molarMass.toFixed(2)),
        },
        atom_count: nodes.length,
        min_period_required: minPeriodRequired,
        reward_na: TIER_REWARD_NA[seed.difficulty_tier],
        difficulty_tier: seed.difficulty_tier,
        has_ring: ring,
        atom_composition: composition,
      },
    };
  });

  const hashSlugs = new Map<string, string>();
  for (const item of prelim) {
    const existing = hashSlugs.get(item.def.canonical_graph_hash);
    if (existing) {
      throw new Error(`Canonical graph hash collision: ${existing} / ${item.def.slug}`);
    }
    hashSlugs.set(item.def.canonical_graph_hash, item.def.slug);
  }

  // Automatically detect constitutional isomer groups (same Hill formula & charge, count >= 2, excluding solutions)
  const hillCounts = new Map<string, number>();
  for (const item of prelim) {
    if (item.def.is_solution) continue;
    hillCounts.set(item.hillFormula, (hillCounts.get(item.hillFormula) ?? 0) + 1);
  }

  return prelim.map(({ hillFormula, def }) => ({
    ...def,
    isomer_group_key:
      !def.is_solution && (hillCounts.get(hillFormula) ?? 0) >= 2 ? hillFormula : null,
  }));
}

export const MOLECULES: MoleculeDefinition[] = buildMolecules();

export const MOLECULE_BY_HASH: Map<string, MoleculeDefinition> = new Map(
  MOLECULES.map((m) => [m.canonical_graph_hash, m])
);

export const MOLECULE_BY_ID: Map<string, MoleculeDefinition> = new Map(
  MOLECULES.map((m) => [m.id, m])
);
