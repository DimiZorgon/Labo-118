// Extension complète du catalogue Labo 118 — 588 nouvelles molécules (Lots 1 à 6 fusionnés)
// Format RawMoleculeSeed compatible avec src/data/molecules.ts (skeletonWithH + TIER_REWARD_NA)
// À placer dans src/data/moleculesExpanded.ts et importer dans src/data/molecules.ts.
// Total combiné avec molecules.ts + moleculesExtra.ts : 570 + 588 = 1 158 molécules uniques.

import type {
  AcademicInfo,
  AutoUnlockIsomer,
  MoleculeGraphJSON,
  RawMoleculeEdge,
  RawMoleculeNode,
} from '../types/chemistry';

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

export interface ExpandedMoleculeSeed {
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

export const EXPANDED_MOLECULE_SEEDS: ExpandedMoleculeSeed[] = [
  // =========================================================================
  // LOT 1 — Chimie minérale, complexes, minéraux et premiers alcanes (1–100)
  // =========================================================================
  {
    slug: 'pbo',
    name_fr: 'Oxyde de plomb(II) (Litharge)',
    name_en: 'Lead(II) oxide',
    formulaOverride: 'PbO',
    graph: skeletonWithH(['Pb', 'O'], [[0, 1]]),
    fun_description_fr:
      'Poudre jaune-rouge utilisée depuis des siècles pour fabriquer le cristal au plomb et les glaçures céramiques.',
    academic: {
      geometry: 'Paire ionique / Réseau tétragonal',
      polarity: 'Ionique / Polaire',
      chemical_family: 'Oxyde post-transition',
      bonds_summary: 'Liaison Pb–O',
      iupac_name: 'Oxyde de plomb(II)',
    },
    reward_na: 2,
    difficulty_tier: 2,
  },
  {
    slug: 'pb3o4',
    name_fr: 'Minium (Oxyde de plomb(II,IV))',
    name_en: 'Red lead (Minium)',
    formulaOverride: 'Pb3O4',
    graph: skeletonWithH(['O', 'Pb', 'O', 'Pb', 'O', 'Pb', 'O'], [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6]]),
    fun_description_fr:
      'Pigment rouge-orangé vif qui a donné son nom aux « miniatures » enluminées du Moyen Âge et servait d’antirouille naval.',
    academic: {
      geometry: 'Oxyde mixte Pb(II)/Pb(IV)',
      polarity: 'Ionique',
      chemical_family: 'Oxyde métallique à valence mixte',
      bonds_summary: 'Liaisons Pb–O et Pb=O',
      iupac_name: 'Tétraoxyde de triplomb',
    },
    reward_na: 3,
    difficulty_tier: 3,
  },
  {
    slug: 'coo',
    name_fr: 'Oxyde de cobalt(II)',
    name_en: 'Cobalt(II) oxide',
    formulaOverride: 'CoO',
    graph: skeletonWithH(['Co', 'O'], [[0, 1]]),
    fun_description_fr:
      'Le secret du célèbre « bleu de cobalt » qui colore les vitraux des cathédrales et la porcelaine de Limoges !',
    academic: {
      geometry: 'Paire ionique / Réseau cubique',
      polarity: 'Ionique',
      chemical_family: 'Oxyde de métal de transition',
      bonds_summary: 'Liaison Co–O',
      iupac_name: 'Oxyde de cobalt(II)',
    },
    reward_na: 2,
    difficulty_tier: 2,
  },
  {
    slug: 'sno',
    name_fr: 'Oxyde d’étain(II)',
    name_en: 'Tin(II) oxide',
    formulaOverride: 'SnO',
    graph: skeletonWithH(['Sn', 'O'], [[0, 1]]),
    fun_description_fr:
      'Oxyde bleu-noir amphotère utilisé pour fabriquer le verre rouge rubis et comme catalyseur d’estérification.',
    academic: {
      geometry: 'Paire ionique / Réseau lamellaire',
      polarity: 'Ionique / Polaire',
      chemical_family: 'Oxyde post-transition',
      bonds_summary: 'Liaison Sn–O',
      iupac_name: 'Oxyde d’étain(II)',
    },
    reward_na: 2,
    difficulty_tier: 2,
  },
  {
    slug: 'u3o8',
    name_fr: 'Octaoxyde de triuranium',
    name_en: 'Triuranium octoxide',
    formulaOverride: 'U3O8',
    graph: skeletonWithH(
      ['U', 'U', 'U', 'O', 'O', 'O', 'O', 'O', 'O', 'O', 'O'],
      [[0, 3], [0, 4], [0, 5], [1, 5], [1, 6], [1, 7], [1, 8], [2, 8], [2, 9], [2, 10]]
    ),
    fun_description_fr:
      'Forme oxydée la plus stable de l’uranium dans la nature, composant majeur du « yellowcake » après calcination.',
    academic: {
      geometry: 'Oxyde mixte U(V)/U(VI) ponté',
      polarity: 'Ionique / Céramique',
      chemical_family: 'Oxyde d’actinide',
      bonds_summary: 'Ponts U–O–U et liaisons U=O terminales',
      iupac_name: 'Octaoxyde de triuranium',
    },
    reward_na: 5,
    difficulty_tier: 4,
  },
  {
    slug: 'bao',
    name_fr: 'Oxyde de baryum (Baryte)',
    name_en: 'Barium oxide',
    formulaOverride: 'BaO',
    graph: skeletonWithH(['Ba', 'O'], [[0, 1]]),
    fun_description_fr:
      'Poudre blanche très hygroscopique qui améliore l’indice de réfraction des verres optiques et revêt les cathodes chaudes.',
    academic: {
      geometry: 'Paire ionique / Réseau cubique',
      polarity: 'Fortement ionique',
      chemical_family: 'Oxyde alcalino-terreux',
      bonds_summary: 'Liaison ionique Ba–O',
      iupac_name: 'Oxyde de baryum',
    },
    reward_na: 2,
    difficulty_tier: 2,
  },
  {
    slug: 'sro',
    name_fr: 'Oxyde de strontium',
    name_en: 'Strontium oxide',
    formulaOverride: 'SrO',
    graph: skeletonWithH(['Sr', 'O'], [[0, 1]]),
    fun_description_fr:
      'Oxyde fortement basique autrefois intégré dans le verre des tubes cathodiques pour bloquer les rayons X.',
    academic: {
      geometry: 'Paire ionique / Réseau cubique',
      polarity: 'Fortement ionique',
      chemical_family: 'Oxyde alcalino-terreux',
      bonds_summary: 'Liaison ionique Sr–O',
      iupac_name: 'Oxyde de strontium',
    },
    reward_na: 2,
    difficulty_tier: 2,
  },
  {
    slug: 'ko2',
    name_fr: 'Superoxyde de potassium',
    name_en: 'Potassium superoxide',
    formulaOverride: 'KO2',
    graph: skeletonWithH(['K', 'O', 'O'], [[0, 1], [1, 2]]),
    fun_description_fr:
      'Absorbe le CO₂ expiré tout en libérant du dioxygène pur : un régénérateur d’air vital dans les capsules spatiales et les mines !',
    academic: {
      geometry: 'Coudée / Ionique K⁺ + O₂⁻',
      polarity: 'Ionique',
      chemical_family: 'Superoxyde alcalin',
      bonds_summary: 'Liaison ionique K–O et liaison O–O',
      iupac_name: 'Superoxyde de potassium',
    },
    reward_na: 2,
    difficulty_tier: 2,
  },
  {
    slug: 'k2o',
    name_fr: 'Oxyde de potassium',
    name_en: 'Potassium oxide',
    formulaOverride: 'K2O',
    graph: skeletonWithH(['K', 'O', 'K'], [[0, 1], [1, 2]]),
    fun_description_fr:
      'Oxyde alcalin jaune pâle extrêmement réactif avec l’eau ; il sert d’unité de référence pour mesurer la potasse des engrais.',
    academic: {
      geometry: 'Linéaire K–O–K',
      polarity: 'Fortement ionique',
      chemical_family: 'Oxyde alcalin',
      bonds_summary: '2 liaisons ioniques K–O',
      iupac_name: 'Oxyde de dipotassium',
    },
    reward_na: 2,
    difficulty_tier: 2,
  },
  {
    slug: 'p4o6',
    name_fr: 'Hexaoxyde de tétraphosphore',
    name_en: 'Phosphorus trioxide',
    formulaOverride: 'P4O6',
    graph: skeletonWithH(
      ['P', 'P', 'P', 'P', 'O', 'O', 'O', 'O', 'O', 'O'],
      [
        [0, 4], [4, 1], [1, 5], [5, 2], [2, 6], [6, 0], [0, 7], [7, 3],
        [1, 8], [8, 3], [2, 9], [9, 3],
      ]
    ),
    fun_description_fr:
      'Le petit frère cage de P₄O₁₀ (sans les 4 oxygènes terminaux) : c’est l’anhydride de l’acide phosphoreux !',
    academic: {
      geometry: 'Cage adamantane tétraédrique (Td)',
      polarity: 'Apolaire',
      chemical_family: 'Oxyde de phosphore',
      bonds_summary: '12 liaisons simples P–O en cage',
      iupac_name: 'Hexaoxyde de tétraphosphore',
    },
    reward_na: 5,
    difficulty_tier: 4,
  },
  {
    slug: 'cdo',
    name_fr: 'Oxyde de cadmium',
    name_en: 'Cadmium oxide',
    formulaOverride: 'CdO',
    graph: skeletonWithH(['Cd', 'O'], [[0, 1]]),
    fun_description_fr:
      'Poudre brun-rouge semi-conductrice et conductrice transparente étudiée pour les cellules photovoltaïques.',
    academic: {
      geometry: 'Paire ionique / Réseau cubique',
      polarity: 'Ionique / Semi-conducteur',
      chemical_family: 'Oxyde de métal de transition',
      bonds_summary: 'Liaison Cd–O',
      iupac_name: 'Oxyde de cadmium',
    },
    reward_na: 2,
    difficulty_tier: 2,
  },
  {
    slug: 'ruo2',
    name_fr: 'Dioxyde de ruthénium',
    name_en: 'Ruthenium(IV) oxide',
    formulaOverride: 'RuO2',
    graph: skeletonWithH(['Ru', 'O', 'O'], [[0, 1], [0, 2]]),
    fun_description_fr:
      'Oxyde bleu-noir conducteur utilisé dans les résistances électroniques de précision et l’électrolyse industrielle du chlore.',
    academic: {
      geometry: 'Linéaire (monomère) / Rutile',
      polarity: 'Conducteur métallique',
      chemical_family: 'Oxyde de platinoïde',
      bonds_summary: '2 liaisons Ru=O',
      iupac_name: 'Dioxyde de ruthénium',
    },
    reward_na: 3,
    difficulty_tier: 3,
  },
  {
    slug: 'nah',
    name_fr: 'Hydrure de sodium',
    name_en: 'Sodium hydride',
    formulaOverride: 'NaH',
    graph: skeletonWithH(['Na'], [], [1]),
    fun_description_fr:
      'Base forte incontournable en synthèse organique : son ion hydrure H⁻ arrache les protons acides en dégageant du dihydrogène !',
    academic: {
      geometry: 'Paire ionique linéaire',
      polarity: 'Ionique (Na⁺ H⁻)',
      chemical_family: 'Hydrure métallique',
      bonds_summary: 'Liaison ionique Na–H',
      iupac_name: 'Hydrure de sodium',
    },
    reward_na: 2,
    difficulty_tier: 2,
  },
  {
    slug: 'cah2',
    name_fr: 'Hydrure de calcium',
    name_en: 'Calcium hydride',
    formulaOverride: 'CaH2',
    graph: skeletonWithH(['Ca'], [], [2]),
    fun_description_fr:
      'Agent desséchant très efficace pour sécher les solvants organiques ; au contact de l’eau, il libère instantanément du dihydrogène.',
    academic: {
      geometry: 'Linéaire H–Ca–H',
      polarity: 'Ionique (Ca²⁺, 2 H⁻)',
      chemical_family: 'Hydrure alcalino-terreux',
      bonds_summary: '2 liaisons ioniques Ca–H',
      iupac_name: 'Dihydrure de calcium',
    },
    reward_na: 2,
    difficulty_tier: 2,
  },
  {
    slug: 'b2h6',
    name_fr: 'Diborane',
    name_en: 'Diborane',
    formulaOverride: 'B2H6',
    graph: skeletonWithH(['B', 'B'], [[0, 1]], [3, 3]),
    fun_description_fr:
      'Célèbre pour ses liaisons atypiques à 3 centres et 2 électrons (ponts B–H–B) : un réactif clé de l’hydroboration et du dopage silicium !',
    academic: {
      geometry: 'Pontée à 2 hydrogènes (D2h)',
      polarity: 'Apolaire',
      chemical_family: 'Hydrure de bore (Borane)',
      bonds_summary: 'Liaisons B–H terminales et pontées 3c–2e',
      iupac_name: 'Diborane(6)',
    },
    reward_na: 3,
    difficulty_tier: 3,
  },
  {
    slug: 'nabh4',
    name_fr: 'Borohydrure de sodium',
    name_en: 'Sodium borohydride',
    formulaOverride: 'NaBH4',
    is_solution: true,
    graph: skeletonWithH(['Na', 'B'], [], [0, 4]),
    fun_description_fr:
      'Le réducteur doux favori des chimistes organiciens : il transforme proprement aldéhydes et cétones en alcools, même dans l’éthanol !',
    academic: {
      geometry: 'Cation Na⁺ + tétraèdre BH₄⁻ (109,5°)',
      polarity: 'Ionique (Na⁺, BH₄⁻)',
      chemical_family: 'Hydrure complexe réducteur',
      bonds_summary: '4 liaisons B–H dans BH₄⁻ + contre-ion Na⁺',
      iupac_name: 'Tétrahydruroborate de sodium',
    },
    reward_na: 3,
    difficulty_tier: 3,
  },
  {
    slug: 'lialh4',
    name_fr: 'Hydrure de lithium et d’aluminium',
    name_en: 'Lithium aluminium hydride',
    formulaOverride: 'LiAlH4',
    is_solution: true,
    graph: skeletonWithH(['Li', 'Al'], [], [0, 4]),
    fun_description_fr:
      'Le « bulldozer » des réducteurs en chimie organique : il réduit esters, amides et acides carboxyliques et réagit violemment avec l’eau !',
    academic: {
      geometry: 'Cation Li⁺ + tétraèdre AlH₄⁻ (109,5°)',
      polarity: 'Ionique (Li⁺, AlH₄⁻)',
      chemical_family: 'Hydrure complexe réducteur',
      bonds_summary: '4 liaisons Al–H dans AlH₄⁻ + contre-ion Li⁺',
      iupac_name: 'Tétrahydruroaluminate de lithium',
    },
    reward_na: 3,
    difficulty_tier: 3,
  },
  {
    slug: 'c2n2',
    name_fr: 'Cyanogène',
    name_en: 'Cyanogen',
    formulaOverride: 'C2N2',
    graph: skeletonWithH(['N', 'C', 'C', 'N'], [[0, 1], [1, 2], [2, 3]]),
    fun_description_fr:
      'Gaz pseudohalogène à deux triples liaisons dont la flamme avec le dioxygène dépasse 4 500 °C — la deuxième flamme chimique la plus chaude !',
    academic: {
      geometry: 'Linéaire (180°)',
      polarity: 'Apolaire',
      chemical_family: 'Pseudohalogène / Dinitrile',
      bonds_summary: '2 liaisons triples C≡N, 1 C–C centrale',
      iupac_name: 'Éthanedinitrile',
    },
    reward_na: 2,
    difficulty_tier: 2,
  },
  {
    slug: 'hclo2',
    name_fr: 'Acide chloreux',
    name_en: 'Chlorous acid',
    formulaOverride: 'HClO2',
    graph: skeletonWithH(['Cl', 'O', 'O'], [[0, 1], [0, 2]], [0, 0, 1]),
    fun_description_fr:
      'Acide oxydant instable au degré +III du chlore, intermédiaire entre l’acide hypochloreux et l’acide chlorique.',
    academic: {
      geometry: 'Coudée autour de Cl',
      polarity: 'Polaire',
      chemical_family: 'Oxacide halogéné',
      bonds_summary: '1 Cl=O, 1 Cl–OH',
      iupac_name: 'Acide chloreux',
    },
    reward_na: 2,
    difficulty_tier: 2,
  },
  {
    slug: 'h3po2',
    name_fr: 'Acide hypophosphoreux',
    name_en: 'Hypophosphorous acid',
    formulaOverride: 'H3PO2',
    graph: skeletonWithH(['P', 'O', 'O'], [[0, 1], [0, 2]], [2, 0, 1]),
    fun_description_fr:
      'Encore plus piégeur que H₃PO₃ : malgré ses 3 hydrogènes, c’est un MONOACIDE car deux H sont liés directement au phosphore !',
    academic: {
      geometry: 'Tétraédrique autour de P',
      polarity: 'Polaire',
      chemical_family: 'Oxacide phosphoré réducteur',
      bonds_summary: '1 P=O, 2 P–H, 1 P–OH',
      iupac_name: 'Acide phosphinique',
    },
    reward_na: 3,
    difficulty_tier: 3,
  },
  {
    slug: 'h2cro4',
    name_fr: 'Acide chromique',
    name_en: 'Chromic acid',
    formulaOverride: 'H2CrO4',
    graph: skeletonWithH(['Cr', 'O', 'O', 'O', 'O'], [[0, 1], [0, 2], [0, 3], [0, 4]], [0, 0, 0, 1, 1]),
    fun_description_fr:
      'Oxydant rouge sombre très puissant utilisé pour le nettoyage de verrerie de labo et l’oxydation de Jones des alcools.',
    academic: {
      geometry: 'Tétraédrique autour de Cr',
      polarity: 'Fortement polaire',
      chemical_family: 'Oxacide métallique (Cr VI)',
      bonds_summary: '2 Cr=O, 2 Cr–OH',
      iupac_name: 'Acide chromique',
    },
    reward_na: 3,
    difficulty_tier: 3,
  },
  {
    slug: 'hmno4',
    name_fr: 'Acide permanganique',
    name_en: 'Permanganic acid',
    formulaOverride: 'HMnO4',
    graph: skeletonWithH(['Mn', 'O', 'O', 'O', 'O'], [[0, 1], [0, 2], [0, 3], [0, 4]], [0, 0, 0, 0, 1]),
    fun_description_fr:
      'L’acide conjugué violet foncé de l’ion permanganate : un acide fort et un oxydant redoutable en solution aqueuse.',
    academic: {
      geometry: 'Tétraédrique autour de Mn',
      polarity: 'Fortement polaire',
      chemical_family: 'Oxacide métallique (Mn VII)',
      bonds_summary: '3 Mn=O, 1 Mn–OH',
      iupac_name: 'Acide permanganique',
    },
    reward_na: 3,
    difficulty_tier: 3,
  },
  {
    slug: 'h4sio4',
    name_fr: 'Acide orthosilicique',
    name_en: 'Orthosilicic acid',
    formulaOverride: 'H4SiO4',
    graph: skeletonWithH(['Si', 'O', 'O', 'O', 'O'], [[0, 1], [0, 2], [0, 3], [0, 4]], [0, 1, 1, 1, 1]),
    fun_description_fr:
      'La forme dissoute de la silice dans l’océan que les diatomées microscopiques assemblent pour bâtir leurs carapaces de verre !',
    academic: {
      geometry: 'Tétraédrique autour de Si',
      polarity: 'Fortement polaire',
      chemical_family: 'Oxacide de métalloïde',
      bonds_summary: '4 liaisons Si–OH',
      iupac_name: 'Acide orthosilicique',
    },
    reward_na: 3,
    difficulty_tier: 3,
  },
  {
    slug: 'hbf4',
    name_fr: 'Acide tétrafluoroborique',
    name_en: 'Tetrafluoroboric acid',
    formulaOverride: 'HBF4',
    is_solution: true,
    graph: skeletonWithH(['H', 'B', 'F', 'F', 'F', 'F'], [[1, 2], [1, 3], [1, 4], [1, 5]]),
    fun_description_fr:
      'Un acide fort non oxydant très prisé en synthèse organométallique parce que son anion BF₄⁻ ne se coordonne presque pas aux métaux.',
    academic: {
      geometry: 'Proton H⁺ + tétraèdre BF₄⁻',
      polarity: 'Fortement ionique / Acide fort',
      chemical_family: 'Acide fluoré fort',
      bonds_summary: '4 liaisons B–F dans BF₄⁻ + proton H⁺',
      iupac_name: 'Acide tétrafluoroborique',
    },
    reward_na: 3,
    difficulty_tier: 3,
  },
  {
    slug: 'hpf6',
    name_fr: 'Acide hexafluorophosphorique',
    name_en: 'Hexafluorophosphoric acid',
    formulaOverride: 'HPF6',
    is_solution: true,
    graph: skeletonWithH(
      ['H', 'P', 'F', 'F', 'F', 'F', 'F', 'F'],
      [[1, 2], [1, 3], [1, 4], [1, 5], [1, 6], [1, 7]]
    ),
    fun_description_fr:
      'Source de l’anion octaédrique PF₆⁻, l’électrolyte phare des batteries lithium-ion de nos téléphones et voitures électriques !',
    academic: {
      geometry: 'Proton H⁺ + octaèdre PF₆⁻',
      polarity: 'Fortement ionique / Acide fort',
      chemical_family: 'Acide fluoré hypervalent',
      bonds_summary: '6 liaisons P–F dans PF₆⁻ + proton H⁺',
      iupac_name: 'Acide hexafluorophosphorique',
    },
    reward_na: 5,
    difficulty_tier: 4,
  },
  {
    slug: 'hso3cl',
    name_fr: 'Acide chlorosulfonique',
    name_en: 'Chlorosulfonic acid',
    formulaOverride: 'HSO3Cl',
    graph: skeletonWithH(['S', 'O', 'O', 'O', 'Cl'], [[0, 1], [0, 2], [0, 3], [0, 4]], [0, 0, 0, 1, 0]),
    fun_description_fr:
      'Un dérivé fumant de l’acide sulfurique utilisé pour fabriquer les détergents sulfonés et la saccharine.',
    academic: {
      geometry: 'Tétraédrique autour de S',
      polarity: 'Fortement polaire',
      chemical_family: 'Oxacide halogéné soufré',
      bonds_summary: '2 S=O, 1 S–Cl, 1 S–OH',
      iupac_name: 'Acide chlorosulfurique',
    },
    reward_na: 3,
    difficulty_tier: 3,
  },
  {
    slug: 'h3nso3',
    name_fr: 'Acide sulfamique',
    name_en: 'Sulfamic acid',
    formulaOverride: 'H3NSO3',
    graph: skeletonWithH(['N', 'S', 'O', 'O', 'O'], [[0, 1], [1, 2], [1, 3], [1, 4]], [2, 0, 0, 0, 1]),
    fun_description_fr:
      'Solide cristallin blanc bien plus sûr à manipuler que l’acide chlorhydrique : c’est le détartrant star des cafetières !',
    academic: {
      geometry: 'Tétraédrique autour de S',
      polarity: 'Très polaire (zwitterion solide)',
      chemical_family: 'Acide aminosulfonique',
      bonds_summary: '1 S–NH₂, 2 S=O, 1 S–OH',
      iupac_name: 'Acide sulfamique',
    },
    reward_na: 3,
    difficulty_tier: 3,
  },
  {
    slug: 'hscn',
    name_fr: 'Acide thiocyanique',
    name_en: 'Thiocyanic acid',
    formulaOverride: 'HSCN',
    graph: skeletonWithH(['S', 'C', 'N'], [[0, 1], [1, 2]], [1, 0, 0]),
    fun_description_fr:
      'Acide conjugué de l’ion thiocyanate SCN⁻, présent en traces dans notre salive où il contribue aux défenses antibactériennes.',
    academic: {
      geometry: 'Coudée sur S + segment S–C≡N linéaire',
      polarity: 'Polaire',
      chemical_family: 'Acide pseudohalogéné',
      bonds_summary: '1 S–H, 1 S–C, 1 C≡N',
      iupac_name: 'Acide thiocyanique',
    },
    reward_na: 2,
    difficulty_tier: 2,
  },
  {
    slug: 'hocn',
    name_fr: 'Acide cyanique',
    name_en: 'Cyanic acid',
    formulaOverride: 'HOCN',
    graph: skeletonWithH(['O', 'C', 'N'], [[0, 1], [1, 2]], [1, 0, 0]),
    fun_description_fr:
      'Premier exemple historique d’isomérie étudié par Liebig et Wöhler en 1824 avec l’acide fulminique explosif !',
    academic: {
      geometry: 'Coudée sur O + segment O–C≡N linéaire',
      polarity: 'Polaire',
      chemical_family: 'Acide pseudohalogéné',
      bonds_summary: '1 O–H, 1 O–C, 1 C≡N',
      iupac_name: 'Acide cyanique',
    },
    reward_na: 2,
    difficulty_tier: 2,
  },
  {
    slug: 'hio3',
    name_fr: 'Acide iodique',
    name_en: 'Iodic acid',
    formulaOverride: 'HIO3',
    graph: skeletonWithH(['I', 'O', 'O', 'O'], [[0, 1], [0, 2], [0, 3]], [0, 0, 0, 1]),
    fun_description_fr:
      'Contrairement aux acides chlorique et bromique, cet oxacide d’iode forme de beaux cristaux blancs stables à température ambiante !',
    academic: {
      geometry: 'Pyramide trigonale autour de I',
      polarity: 'Fortement polaire',
      chemical_family: 'Oxacide halogéné',
      bonds_summary: '2 I=O, 1 I–OH',
      iupac_name: 'Acide iodique',
    },
    reward_na: 3,
    difficulty_tier: 3,
  },
  {
    slug: 'baoh2',
    name_fr: 'Hydroxyde de baryum (Eau de baryte)',
    name_en: 'Barium hydroxide',
    formulaOverride: 'Ba(OH)2',
    graph: skeletonWithH(['Ba', 'O', 'O'], [[0, 1], [0, 2]], [0, 1, 1]),
    fun_description_fr:
      'Base forte célèbre pour une réaction endothermique spectaculaire avec le thiocyanate d’ammonium qui gèle instantanément le bécher !',
    academic: {
      geometry: 'Linéaire HO–Ba–OH',
      polarity: 'Ionique / Base forte',
      chemical_family: 'Hydroxyde alcalino-terreux',
      bonds_summary: '2 Ba–O, 2 O–H',
      iupac_name: 'Dihydroxyde de baryum',
    },
    reward_na: 2,
    difficulty_tier: 2,
  },
  {
    slug: 'nh4oh',
    name_fr: 'Hydroxyde d’ammonium (Ammoniaque)',
    name_en: 'Ammonium hydroxide',
    formulaOverride: 'NH4OH',
    is_solution: true,
    graph: skeletonWithH(['N', 'O'], [], [4, 1]),
    fun_description_fr:
      'La solution aqueuse d’ammoniac utilisée comme nettoyant dégraissant et base faible classique en travaux pratiques de chimie.',
    academic: {
      geometry: 'Tétraèdre NH₄⁺ + anion linéaire OH⁻',
      polarity: 'Ionique / Base faible',
      chemical_family: 'Base aqueuse azotée',
      bonds_summary: '4 N–H (NH₄⁺) + 1 O–H (OH⁻)',
      iupac_name: 'Hydroxyde d’ammonium',
    },
    reward_na: 2,
    difficulty_tier: 2,
  },
  {
    slug: 'hg2cl2',
    name_fr: 'Chlorure de mercure(I) (Calomel)',
    name_en: 'Mercury(I) chloride (Calomel)',
    formulaOverride: 'Hg2Cl2',
    graph: skeletonWithH(['Cl', 'Hg', 'Hg', 'Cl'], [[0, 1], [1, 2], [2, 3]]),
    fun_description_fr:
      'Sa liaison directe métal–métal Hg–Hg en fait l’électrode de référence au calomel saturé bien connue en électrochimie !',
    academic: {
      geometry: 'Linéaire Cl–Hg–Hg–Cl (180°)',
      polarity: 'Apolaire',
      chemical_family: 'Halogénure de mercure(I)',
      bonds_summary: '1 liaison Hg–Hg, 2 liaisons Hg–Cl',
      iupac_name: 'Dichlorure de dimercure',
    },
    reward_na: 3,
    difficulty_tier: 3,
  },
  {
    slug: 'pbcl2',
    name_fr: 'Chlorure de plomb(II)',
    name_en: 'Lead(II) chloride',
    formulaOverride: 'PbCl2',
    graph: skeletonWithH(['Pb', 'Cl', 'Cl'], [[0, 1], [0, 2]]),
    fun_description_fr:
      'Sel blanc très peu soluble dans l’eau froide qui recristallise en fines aiguilles soyeuses lorsqu’on laisse refroidir une solution chaude.',
    academic: {
      geometry: 'Coudée (gaz) / Réseau orthorhombique',
      polarity: 'Ionique',
      chemical_family: 'Halogénure post-transition',
      bonds_summary: '2 liaisons Pb–Cl',
      iupac_name: 'Dichlorure de plomb(II)',
    },
    reward_na: 2,
    difficulty_tier: 2,
  },
  {
    slug: 'khco3',
    name_fr: 'Bicarbonate de potassium',
    name_en: 'Potassium bicarbonate',
    formulaOverride: 'KHCO3',
    graph: skeletonWithH(['C', 'O', 'O', 'O', 'K'], [[0, 1], [0, 2], [0, 3], [1, 4]], [0, 0, 0, 1, 0]),
    fun_description_fr:
      'Utilisé pour désacidifier le vin, éteindre les feux d’hydrocarbures (poudre Purple-K) et protéger les vignes bio contre l’oïdium !',
    academic: {
      geometry: 'Ion HCO₃⁻ plan + cation K⁺',
      polarity: 'Ionique',
      chemical_family: 'Hydrogénocarbonate alcalin',
      bonds_summary: '1 C=O, 1 C–OH, 1 C–O–K',
      iupac_name: 'Hydrogénocarbonate de potassium',
    },
    reward_na: 3,
    difficulty_tier: 3,
  },
  {
    slug: 'nh4-2co3',
    name_fr: 'Carbonate d’ammonium',
    name_en: 'Ammonium carbonate',
    formulaOverride: '(NH4)2CO3',
    is_solution: true,
    graph: skeletonWithH(['N', 'N', 'C', 'O', 'O', 'O'], [[2, 3], [2, 4], [2, 5]], [4, 4, 0, 0, 0, 0]),
    fun_description_fr:
      'L’ancêtre de la levure chimique (« sel de corne de cerf ») et des sels odorants utilisés autrefois pour ranimer les évanouissements !',
    academic: {
      geometry: '2 tétraèdres NH₄⁺ + plan trigonal CO₃²⁻',
      polarity: 'Ionique',
      chemical_family: 'Sel d’ammonium',
      bonds_summary: '8 N–H (2 NH₄⁺) + carbonate CO₃²⁻',
      iupac_name: 'Carbonate de diammonium',
    },
    reward_na: 3,
    difficulty_tier: 3,
  },
  {
    slug: 'baco3',
    name_fr: 'Carbonate de baryum (Withérite)',
    name_en: 'Barium carbonate',
    formulaOverride: 'BaCO3',
    graph: skeletonWithH(['C', 'O', 'O', 'O', 'Ba'], [[0, 1], [0, 2], [0, 3], [1, 4], [2, 4]]),
    fun_description_fr:
      'Minéral blanc insoluble utilisé dans les émaux céramiques, les aimants ferrites et la production de verres spéciaux.',
    academic: {
      geometry: 'Carbonate plan chélaté à Ba²⁺',
      polarity: 'Ionique',
      chemical_family: 'Carbonate alcalino-terreux',
      bonds_summary: '1 C=O, 2 C–O–Ba',
      iupac_name: 'Carbonate de baryum',
    },
    reward_na: 3,
    difficulty_tier: 3,
  },
  {
    slug: 'cuco3',
    name_fr: 'Carbonate de cuivre(II)',
    name_en: 'Copper(II) carbonate',
    formulaOverride: 'CuCO3',
    graph: skeletonWithH(['C', 'O', 'O', 'O', 'Cu'], [[0, 1], [0, 2], [0, 3], [1, 4], [2, 4]]),
    fun_description_fr:
      'Composé vert-gris très sensible à l’humidité qui se transforme facilement en malachite, la patine verte des statues en bronze !',
    academic: {
      geometry: 'Carbonate plan chélaté à Cu²⁺',
      polarity: 'Ionique',
      chemical_family: 'Carbonate de transition',
      bonds_summary: '1 C=O, 2 C–O–Cu',
      iupac_name: 'Carbonate de cuivre(II)',
    },
    reward_na: 3,
    difficulty_tier: 3,
  },
  {
    slug: 'nh4-2so4',
    name_fr: 'Sulfate d’ammonium',
    name_en: 'Ammonium sulfate',
    formulaOverride: '(NH4)2SO4',
    is_solution: true,
    graph: skeletonWithH(
      ['N', 'N', 'S', 'O', 'O', 'O', 'O'],
      [[2, 3], [2, 4], [2, 5], [2, 6]],
      [4, 4, 0, 0, 0, 0, 0]
    ),
    fun_description_fr:
      'Engrais azoté et soufré majeur, également utilisé en biochimie pour précipiter et purifier les protéines par relargage.',
    academic: {
      geometry: '2 tétraèdres NH₄⁺ + tétraèdre SO₄²⁻',
      polarity: 'Ionique',
      chemical_family: 'Sulfate d’ammonium',
      bonds_summary: '8 N–H (2 NH₄⁺) + sulfate SO₄²⁻',
      iupac_name: 'Sulfate de diammonium',
    },
    reward_na: 3,
    difficulty_tier: 3,
  },
  {
    slug: 'cano3-2',
    name_fr: 'Nitrate de calcium (Salpêtre de Norvège)',
    name_en: 'Calcium nitrate',
    formulaOverride: 'Ca(NO3)2',
    graph: skeletonWithH(
      ['Ca', 'O', 'N', 'O', 'O', 'O', 'N', 'O', 'O'],
      [[0, 1], [1, 2], [2, 3], [2, 4], [0, 5], [5, 6], [6, 7], [6, 8]]
    ),
    fun_description_fr:
      'Engrais très soluble qui apporte calcium et azote aux plantes, et accélérateur de prise dans les bétons par temps froid.',
    academic: {
      geometry: '2 groupes nitrates plans reliés à Ca²⁺',
      polarity: 'Ionique',
      chemical_family: 'Nitrate alcalino-terreux',
      bonds_summary: '2 groupes –O–NO₂ sur Ca',
      iupac_name: 'Dinitrate de calcium',
    },
    reward_na: 3,
    difficulty_tier: 3,
  },
  {
    slug: 'pbno3-2',
    name_fr: 'Nitrate de plomb(II)',
    name_en: 'Lead(II) nitrate',
    formulaOverride: 'Pb(NO3)2',
    graph: skeletonWithH(
      ['Pb', 'O', 'N', 'O', 'O', 'O', 'N', 'O', 'O'],
      [[0, 1], [1, 2], [2, 3], [2, 4], [0, 5], [5, 6], [6, 7], [6, 8]]
    ),
    fun_description_fr:
      'L’un des rares sels de plomb bien solubles dans l’eau : mélangé à KI, il déclenche l’expérience étincelante de la « pluie d’or » !',
    academic: {
      geometry: '2 groupes nitrates plans reliés à Pb²⁺',
      polarity: 'Ionique',
      chemical_family: 'Nitrate post-transition',
      bonds_summary: '2 groupes –O–NO₂ sur Pb',
      iupac_name: 'Dinitrate de plomb(II)',
    },
    reward_na: 3,
    difficulty_tier: 3,
  },
  {
    slug: 'na3po4',
    name_fr: 'Phosphate trisodique',
    name_en: 'Trisodium phosphate',
    formulaOverride: 'Na3PO4',
    graph: skeletonWithH(
      ['P', 'O', 'O', 'O', 'O', 'Na', 'Na', 'Na'],
      [[0, 1], [0, 2], [0, 3], [0, 4], [1, 5], [2, 6], [3, 7]]
    ),
    fun_description_fr:
      'Sel fortement alcalin utilisé comme dégraissant industriel puissant, adjuvant alimentaire (E339) et traitement anticalcaire.',
    academic: {
      geometry: 'Tétraèdre PO₄³⁻ + 3 cations Na⁺',
      polarity: 'Ionique',
      chemical_family: 'Phosphate alcalin',
      bonds_summary: '1 P=O, 3 P–O–Na',
      iupac_name: 'Phosphate de trisodium',
    },
    reward_na: 3,
    difficulty_tier: 3,
  },
  {
    slug: 'ca3po4-2',
    name_fr: 'Phosphate tricalcique',
    name_en: 'Tricalcium phosphate',
    formulaOverride: 'Ca3(PO4)2',
    graph: skeletonWithH(
      ['P', 'O', 'O', 'O', 'O', 'P', 'O', 'O', 'O', 'O', 'Ca', 'Ca', 'Ca'],
      [
        [0, 1], [0, 2], [0, 3], [0, 4], [5, 6], [5, 7], [5, 8], [5, 9],
        [10, 1], [10, 6], [11, 2], [11, 7], [12, 3], [12, 8],
      ]
    ),
    fun_description_fr:
      'Parent direct de la matière minérale de nos os et de nos dents, utilisé comme biomatériau pour réparer les fractures osseuses !',
    academic: {
      geometry: '2 tétraèdres PO₄³⁻ pontés par 3 Ca²⁺',
      polarity: 'Ionique',
      chemical_family: 'Phosphate alcalino-terreux',
      bonds_summary: '2 P=O, 6 ponts P–O–Ca',
      iupac_name: 'Bis(phosphate) de tricalcium',
      pharma_note: 'Substitut osseux biocompatible et complément calcique.',
    },
    reward_na: 5,
    difficulty_tier: 4,
  },
  {
    slug: 'nh4-3po4',
    name_fr: 'Phosphate d’ammonium',
    name_en: 'Ammonium phosphate',
    formulaOverride: '(NH4)3PO4',
    is_solution: true,
    graph: skeletonWithH(
      ['N', 'N', 'N', 'P', 'O', 'O', 'O', 'O'],
      [[3, 4], [3, 5], [3, 6], [3, 7]],
      [4, 4, 4, 0, 0, 0, 0, 0]
    ),
    fun_description_fr:
      'Sel riche en azote et en phosphore servant à la fois d’engrais agricole et d’agent ignifuge dans les extincteurs à poudre.',
    academic: {
      geometry: '3 tétraèdres NH₄⁺ + tétraèdre PO₄³⁻',
      polarity: 'Ionique',
      chemical_family: 'Phosphate d’ammonium',
      bonds_summary: '12 N–H (3 NH₄⁺) + phosphate PO₄³⁻',
      iupac_name: 'Phosphate de triammonium',
    },
    reward_na: 3,
    difficulty_tier: 3,
  },
  {
    slug: 'caclo-2',
    name_fr: 'Hypochlorite de calcium',
    name_en: 'Calcium hypochlorite',
    formulaOverride: 'Ca(ClO)2',
    graph: skeletonWithH(['Ca', 'O', 'Cl', 'O', 'Cl'], [[0, 1], [1, 2], [0, 3], [3, 4]]),
    fun_description_fr:
      'Le « chlore choc » en galets solides utilisé pour désinfecter les piscines et potabiliser l’eau en urgence !',
    academic: {
      geometry: 'Linéaire Cl–O–Ca–O–Cl',
      polarity: 'Ionique / Oxydant',
      chemical_family: 'Hypochlorite alcalino-terreux',
      bonds_summary: '2 Ca–O, 2 O–Cl',
      iupac_name: 'Dihypochlorite de calcium',
    },
    reward_na: 2,
    difficulty_tier: 2,
  },
  {
    slug: 'naclo3',
    name_fr: 'Chlorate de sodium',
    name_en: 'Sodium chlorate',
    formulaOverride: 'NaClO3',
    graph: skeletonWithH(['Na', 'O', 'Cl', 'O', 'O'], [[0, 1], [1, 2], [2, 3], [2, 4]]),
    fun_description_fr:
      'Génère le dioxyde de chlore pour blanchir le papier et sert dans les bougies à oxygène d’urgence des avions de ligne !',
    academic: {
      geometry: 'Pyramide trigonale (ClO₃⁻) + Na⁺',
      polarity: 'Ionique / Oxydant',
      chemical_family: 'Chlorate alcalin',
      bonds_summary: '2 Cl=O, 1 Cl–O–Na',
      iupac_name: 'Chlorate de sodium',
    },
    reward_na: 3,
    difficulty_tier: 3,
  },
  {
    slug: 'nh4clo4',
    name_fr: 'Perchlorate d’ammonium',
    name_en: 'Ammonium perchlorate',
    formulaOverride: 'NH4ClO4',
    is_solution: true,
    graph: skeletonWithH(['N', 'Cl', 'O', 'O', 'O', 'O'], [[1, 2], [1, 3], [1, 4], [1, 5]], [4, 0, 0, 0, 0, 0]),
    fun_description_fr:
      'Le comburant solide qui propulse les boosters latéraux d’Ariane 5 et 6 et faisait décoller la navette spatiale américaine !',
    academic: {
      geometry: 'Tétraèdre NH₄⁺ + tétraèdre ClO₄⁻',
      polarity: 'Ionique / Oxydant',
      chemical_family: 'Perchlorate d’ammonium',
      bonds_summary: '4 N–H (NH₄⁺) + perchlorate ClO₄⁻',
      iupac_name: 'Perchlorate d’ammonium',
    },
    reward_na: 3,
    difficulty_tier: 3,
  },
  {
    slug: 'pbcro4',
    name_fr: 'Chromate de plomb(II) (Jaune de chrome)',
    name_en: 'Lead(II) chromate',
    formulaOverride: 'PbCrO4',
    graph: skeletonWithH(['Cr', 'O', 'O', 'O', 'O', 'Pb'], [[0, 1], [0, 2], [0, 3], [0, 4], [1, 5], [2, 5]]),
    fun_description_fr:
      'Le célèbre « jaune de chrome » lumineux des bus scolaires américains et des Tournesols de Van Gogh !',
    academic: {
      geometry: 'Tétraèdre CrO₄²⁻ chélaté à Pb²⁺',
      polarity: 'Ionique',
      chemical_family: 'Chromate métallique / Pigment',
      bonds_summary: '2 Cr=O, 2 Cr–O–Pb',
      iupac_name: 'Chromate de plomb(II)',
    },
    reward_na: 3,
    difficulty_tier: 3,
  },
  {
    slug: 'na2s2o5',
    name_fr: 'Métabisulfite de sodium',
    name_en: 'Sodium metabisulfite',
    formulaOverride: 'Na2S2O5',
    graph: skeletonWithH(
      ['Na', 'O', 'S', 'O', 'O', 'S', 'O', 'O', 'Na'],
      [[0, 1], [1, 2], [2, 3], [2, 4], [2, 5], [5, 6], [5, 7], [7, 8]]
    ),
    fun_description_fr:
      'Antioxydant et conservateur E223 très connu en œnologie pour stériliser les fûts et empêcher le vin de tourner au vinaigre.',
    academic: {
      geometry: 'Asymétrique O₃S–SO₂²⁻ + 2 Na⁺',
      polarity: 'Ionique / Réducteur',
      chemical_family: 'Disulfite alcalin',
      bonds_summary: '1 liaison S–S, 3 S=O, 2 S–O–Na',
      iupac_name: 'Disulfite de disodium',
    },
    reward_na: 3,
    difficulty_tier: 3,
  },
  {
    slug: 'nh4-2s2o8',
    name_fr: 'Persulfate d’ammonium',
    name_en: 'Ammonium persulfate',
    formulaOverride: '(NH4)2S2O8',
    is_solution: true,
    graph: skeletonWithH(
      ['N', 'N', 'O', 'S', 'O', 'O', 'O', 'O', 'S', 'O', 'O', 'O'],
      [[2, 3], [3, 4], [3, 5], [3, 6], [6, 7], [7, 8], [8, 9], [8, 10], [8, 11]],
      [4, 4, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]
    ),
    fun_description_fr:
      'Initiateur radicalaire star des gels de polyacrylamide en biologie moléculaire et agent de gravure doux pour circuits imprimés.',
    academic: {
      geometry: '2 tétraèdres NH₄⁺ + peroxodisulfate S₂O₈²⁻',
      polarity: 'Ionique / Oxydant fort',
      chemical_family: 'Persulfate d’ammonium',
      bonds_summary: '8 N–H + pont peroxo O–O et 2 groupes SO₃',
      iupac_name: 'Peroxodisulfate de diammonium',
    },
    reward_na: 5,
    difficulty_tier: 4,
  },
  {
    slug: 'na2b4o7',
    name_fr: 'Borax (Tétraborate de sodium)',
    name_en: 'Borax (Sodium tetraborate)',
    formulaOverride: 'Na2B4O7',
    graph: skeletonWithH(
      ['B', 'B', 'B', 'B', 'O', 'O', 'O', 'O', 'O', 'O', 'O', 'Na', 'Na'],
      [
        [0, 4], [4, 1], [0, 5], [5, 2], [2, 6], [6, 1], [0, 7], [7, 3],
        [3, 8], [8, 1], [2, 9], [9, 11], [3, 10], [10, 12],
      ]
    ),
    fun_description_fr:
      'Minéral des lacs salés asséchés utilisé pour fabriquer le verre Pyrex, souder l’or chez les bijoutiers… et créer du slime !',
    academic: {
      geometry: 'Double cycle borate bicyclique + 2 Na⁺',
      polarity: 'Ionique',
      chemical_family: 'Borate alcalin',
      bonds_summary: 'Ponts B–O–B cycliques + 2 B–O–Na',
      iupac_name: 'Heptaoxotétraborate de disodium',
    },
    reward_na: 5,
    difficulty_tier: 4,
  },
  {
    slug: 'kalso4-2',
    name_fr: 'Alun de potassium',
    name_en: 'Potassium alum',
    formulaOverride: 'KAl(SO4)2',
    graph: skeletonWithH(
      ['S', 'O', 'O', 'O', 'O', 'S', 'O', 'O', 'O', 'O', 'Al', 'K'],
      [
        [0, 1], [0, 2], [0, 3], [0, 4], [5, 6], [5, 7], [5, 8], [5, 9],
        [10, 1], [10, 2], [10, 6], [11, 7],
      ]
    ),
    fun_description_fr:
      'La fameuse « pierre d’alun » naturelle qui calme le feu du rasoir, fixe les teintures textiles et fait pousser de superbes cristaux octaédriques !',
    academic: {
      geometry: '2 sulfates tétraédriques reliés à Al³⁺ et K⁺',
      polarity: 'Ionique',
      chemical_family: 'Sulfate double (Alun)',
      bonds_summary: '4 S=O, 3 S–O–Al, 1 S–O–K',
      iupac_name: 'Bis(sulfate) d’aluminium et de potassium',
    },
    reward_na: 5,
    difficulty_tier: 4,
  },
  {
    slug: 'na2sio3',
    name_fr: 'Silicate de sodium (Verre soluble)',
    name_en: 'Sodium silicate',
    formulaOverride: 'Na2SiO3',
    graph: skeletonWithH(['Na', 'O', 'Si', 'O', 'O', 'Na'], [[0, 1], [1, 2], [2, 3], [2, 4], [4, 5]]),
    fun_description_fr:
      'Plongez des cristaux colorés métalliques dans du « verre soluble » et vous verrez pousser un fascinant jardin chimique !',
    academic: {
      geometry: 'Plan trigonal (monomère) / Chaînes silicates',
      polarity: 'Ionique',
      chemical_family: 'Silicate alcalin',
      bonds_summary: '1 Si=O, 2 Si–O–Na',
      iupac_name: 'Métasilicate de disodium',
    },
    reward_na: 3,
    difficulty_tier: 3,
  },
  {
    slug: 'na3alf6',
    name_fr: 'Cryolithe',
    name_en: 'Cryolite',
    formulaOverride: 'Na3AlF6',
    is_solution: true,
    graph: skeletonWithH(
      ['Na', 'Na', 'Na', 'Al', 'F', 'F', 'F', 'F', 'F', 'F'],
      [[3, 4], [3, 5], [3, 6], [3, 7], [3, 8], [3, 9]]
    ),
    fun_description_fr:
      'Surnommée « pierre de glace » au Groenland : son bain fondu dissout l’alumine à 960 °C et a rendu l’aluminium abordable !',
    academic: {
      geometry: '3 cations Na⁺ + octaèdre AlF₆³⁻',
      polarity: 'Ionique',
      chemical_family: 'Fluoroaluminate alcalin',
      bonds_summary: '6 liaisons Al–F dans AlF₆³⁻ + 3 Na⁺',
      iupac_name: 'Hexafluoroaluminate de trisodium',
    },
    reward_na: 5,
    difficulty_tier: 4,
  },
  {
    slug: 'kscn',
    name_fr: 'Thiocyanate de potassium',
    name_en: 'Potassium thiocyanate',
    formulaOverride: 'KSCN',
    graph: skeletonWithH(['K', 'S', 'C', 'N'], [[0, 1], [1, 2], [2, 3]]),
    fun_description_fr:
      'Ajoutez une goutte de KSCN à une solution de fer(III) et elle vire aussitôt au rouge sang de cinéma !',
    academic: {
      geometry: 'Linéaire SCN⁻ + K⁺',
      polarity: 'Ionique',
      chemical_family: 'Thiocyanate alcalin',
      bonds_summary: '1 K–S, 1 S–C, 1 C≡N',
      iupac_name: 'Thiocyanate de potassium',
    },
    reward_na: 2,
    difficulty_tier: 2,
  },
  {
    slug: 'k4fe-cn-6',
    name_fr: 'Ferrocyanure de potassium',
    name_en: 'Potassium ferrocyanide',
    formulaOverride: 'K4Fe(CN)6',
    is_solution: true,
    graph: skeletonWithH(
      ['K', 'K', 'K', 'K', 'Fe', 'C', 'N', 'C', 'N', 'C', 'N', 'C', 'N', 'C', 'N', 'C', 'N'],
      [
        [4, 5], [5, 6], [4, 7], [7, 8], [4, 9], [9, 10], [4, 11], [11, 12],
        [4, 13], [13, 14], [4, 15], [15, 16],
      ]
    ),
    fun_description_fr:
      'Malgré le mot « cyanure », ses 6 ligands sont si solidement soudés au fer qu’il est utilisé comme anti-agglomérant (E536) dans le sel de table !',
    academic: {
      geometry: 'Complexe octaédrique [Fe(CN)₆]⁴⁻ + 4 K⁺',
      polarity: 'Ionique',
      chemical_family: 'Complexe cyanure de fer(II)',
      bonds_summary: '6 liaisons Fe–C et 6 triples liaisons C≡N',
      iupac_name: 'Hexacyanoferrate(II) de tétrapotassium',
    },
    reward_na: 5,
    difficulty_tier: 4,
  },
  {
    slug: 'k3fe-cn-6',
    name_fr: 'Ferricyanure de potassium',
    name_en: 'Potassium ferricyanide',
    formulaOverride: 'K3Fe(CN)6',
    is_solution: true,
    graph: skeletonWithH(
      ['K', 'K', 'K', 'Fe', 'C', 'N', 'C', 'N', 'C', 'N', 'C', 'N', 'C', 'N', 'C', 'N'],
      [
        [3, 4], [4, 5], [3, 6], [6, 7], [3, 8], [8, 9], [3, 10], [10, 11],
        [3, 12], [12, 13], [3, 14], [14, 15],
      ]
    ),
    fun_description_fr:
      'Cristaux rouge rubis qui donnent les célèbres tirages photo bleus « cyanotypes » et anciens plans d’architecte (blueprints) !',
    academic: {
      geometry: 'Complexe octaédrique [Fe(CN)₆]³⁻ + 3 K⁺',
      polarity: 'Ionique',
      chemical_family: 'Complexe cyanure de fer(III)',
      bonds_summary: '6 liaisons Fe–C et 6 triples liaisons C≡N',
      iupac_name: 'Hexacyanoferrate(III) de tripotassium',
    },
    reward_na: 5,
    difficulty_tier: 4,
  },
  {
    slug: 'prussian-blue',
    name_fr: 'Bleu de Prusse',
    name_en: 'Prussian blue',
    formulaOverride: 'Fe4(Fe(CN)6)3',
    graph: skeletonWithH(
      ['Fe', 'Fe', 'Fe', 'Fe', 'Fe', 'Fe', 'Fe', 'C', 'N', 'C', 'N', 'C', 'N', 'C', 'N', 'C', 'N', 'C', 'N', 'C', 'N', 'C', 'N', 'C', 'N', 'C', 'N', 'C', 'N', 'C', 'N', 'C', 'N', 'C', 'N', 'C', 'N', 'C', 'N', 'C', 'N', 'C', 'N'],
      [
        [0, 7], [7, 8], [0, 9], [9, 10], [0, 11], [11, 12], [0, 13], [13, 14],
        [0, 15], [15, 16], [0, 17], [17, 18], [1, 19], [19, 20], [1, 21], [21, 22],
        [1, 23], [23, 24], [1, 25], [25, 26], [1, 27], [27, 28], [1, 29], [29, 30],
        [2, 31], [31, 32], [2, 33], [33, 34], [2, 35], [35, 36], [2, 37], [37, 38],
        [2, 39], [39, 40], [2, 41], [41, 42], [3, 8], [3, 10], [3, 20], [3, 22],
        [3, 32], [4, 12], [4, 14], [4, 24], [4, 26], [4, 34], [5, 16], [5, 28],
        [5, 36], [5, 38], [6, 18], [6, 30], [6, 40], [6, 42],
      ]
    ),
    fun_description_fr:
      'Premier pigment synthétique moderne (1706), immortalisé dans La Grande Vague de Hokusai — et antidote médical contre le thallium et le césium radioactif !',
    academic: {
      geometry: 'Réseau cubique de ponts Fe(II)–C≡N–Fe(III)',
      polarity: 'Complexe de coordination insoluble',
      chemical_family: 'Pigment / Complexe à valence mixte',
      bonds_summary: '18 ponts Fe–C≡N–Fe entre 7 centres fer',
      iupac_name: 'Tris[hexacyanoferrate(II)] de tétrafer(III)',
      pharma_note: 'Antidote hospitalier (Radiogardase) des intoxications au césium-137 et au thallium.',
    },
    reward_na: 8,
    difficulty_tier: 5,
  },
  {
    slug: 'pb-n3-2',
    name_fr: 'Azoture de plomb',
    name_en: 'Lead(II) azide',
    formulaOverride: 'Pb(N3)2',
    graph: skeletonWithH(['N', 'N', 'N', 'Pb', 'N', 'N', 'N'], [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6]]),
    fun_description_fr:
      'Explosif primaire très sensible aux chocs utilisé en quantités milligrammiques dans les détonateurs industriels et miniers.',
    academic: {
      geometry: '2 groupes azotures linéaires sur Pb²⁺',
      polarity: 'Ionique / Covalent',
      chemical_family: 'Azoture métallique',
      bonds_summary: '2 liaisons Pb–N et 2 chaînes N=N=N',
      iupac_name: 'Diazoture de plomb(II)',
    },
    reward_na: 3,
    difficulty_tier: 3,
  },
  {
    slug: 'cufes2',
    name_fr: 'Chalcopyrite',
    name_en: 'Chalcopyrite',
    formulaOverride: 'CuFeS2',
    graph: skeletonWithH(['Cu', 'Fe', 'S', 'S'], [[0, 2], [0, 3], [1, 2], [1, 3]]),
    fun_description_fr:
      'Le principal minerai de cuivre de la planète, aux reflets jaune laiton irisés qui le font souvent confondre avec la pyrite ou l’or !',
    academic: {
      geometry: 'Motif cyclique Cu–S₂–Fe (réseau tétragonal)',
      polarity: 'Semi-conducteur',
      chemical_family: 'Sulfure double métallique',
      bonds_summary: '2 liaisons Cu–S, 2 liaisons Fe–S',
      iupac_name: 'Disulfure de cuivre et de fer',
    },
    reward_na: 3,
    difficulty_tier: 3,
  },
  {
    slug: 'sb2s3',
    name_fr: 'Stibnite (Trisulfure d’antimoine)',
    name_en: 'Stibnite (Antimony trisulfide)',
    formulaOverride: 'Sb2S3',
    graph: skeletonWithH(['Sb', 'S', 'Sb', 'S', 'S'], [[0, 1], [1, 2], [0, 3], [2, 4]]),
    fun_description_fr:
      'Minerai gris métallique en longues aiguilles qui servait de khôl dans l’Égypte antique et compose aujourd’hui le frottoir des allumettes !',
    academic: {
      geometry: 'Sulfure ponté S=Sb–S–Sb=S',
      polarity: 'Semi-conducteur',
      chemical_family: 'Sulfure de métalloïde',
      bonds_summary: '2 Sb=S terminales et pont Sb–S–Sb',
      iupac_name: 'Trisulfure de diantimoine',
    },
    reward_na: 3,
    difficulty_tier: 3,
  },
  {
    slug: 'as4s4',
    name_fr: 'Réalgar',
    name_en: 'Realgar',
    formulaOverride: 'As4S4',
    graph: skeletonWithH(
      ['As', 'As', 'As', 'As', 'S', 'S', 'S', 'S'],
      [[0, 1], [2, 3], [0, 4], [4, 2], [0, 5], [5, 3], [1, 6], [6, 2], [1, 7], [7, 3]]
    ),
    fun_description_fr:
      'Minéral rouge rubis spectaculaire en forme de cage berceau, utilisé jadis comme pigment et dans la pyrotechnie blanche !',
    academic: {
      geometry: 'Cage berceau (D2d)',
      polarity: 'Apolaire',
      chemical_family: 'Sulfure d’arsenic',
      bonds_summary: '2 liaisons As–As et 8 liaisons As–S',
      iupac_name: 'Tétrasulfure de tétraarsenic',
    },
    reward_na: 5,
    difficulty_tier: 4,
  },
  {
    slug: 'as2s3',
    name_fr: 'Orpiment (Trisulfure d’arsenic)',
    name_en: 'Orpiment (Arsenic trisulfide)',
    formulaOverride: 'As2S3',
    graph: skeletonWithH(['As', 'S', 'As', 'S', 'S'], [[0, 1], [1, 2], [0, 3], [2, 4]]),
    fun_description_fr:
      'Son nom vient du latin « auripigmentum » (pigment d’or) : ce minéral jaune vif a longtemps fasciné les peintres et les alchimistes !',
    academic: {
      geometry: 'Sulfure ponté S=As–S–As=S',
      polarity: 'Covalent polaire',
      chemical_family: 'Sulfure de métalloïde',
      bonds_summary: '2 As=S terminales et pont As–S–As',
      iupac_name: 'Trisulfure de diarsenic',
    },
    reward_na: 3,
    difficulty_tier: 3,
  },
  {
    slug: 'ag2s',
    name_fr: 'Sulfure d’argent (Acanthite)',
    name_en: 'Silver sulfide',
    formulaOverride: 'Ag2S',
    graph: skeletonWithH(['Ag', 'S', 'Ag'], [[0, 1], [1, 2]]),
    fun_description_fr:
      'C’est cette fine pellicule noire qui ternit l’argenterie au contact de l’air soufré ou du jaune d’œuf !',
    academic: {
      geometry: 'Coudée Ag–S–Ag',
      polarity: 'Semi-conducteur / Ionique',
      chemical_family: 'Sulfure de métal noble',
      bonds_summary: '2 liaisons Ag–S',
      iupac_name: 'Sulfure de diargent',
    },
    reward_na: 2,
    difficulty_tier: 2,
  },
  {
    slug: 'b4c',
    name_fr: 'Carbure de bore',
    name_en: 'Boron carbide',
    formulaOverride: 'B4C',
    graph: skeletonWithH(
      ['C', 'B', 'B', 'B', 'B'],
      [[0, 1], [0, 2], [0, 3], [0, 4], [1, 2], [2, 3], [3, 4], [4, 1]]
    ),
    fun_description_fr:
      'Surnommé « diamant noir » : ultra-léger et presque aussi dur que le diamant, il équipe les gilets pare-balles et les barres de contrôle nucléaires !',
    academic: {
      geometry: 'Cluster covalent B₄C',
      polarity: 'Covalent réfractaire',
      chemical_family: 'Carbure céramique',
      bonds_summary: '4 liaisons C–B et 4 liaisons B–B',
      iupac_name: 'Carbure de tétrabore',
    },
    reward_na: 3,
    difficulty_tier: 3,
  },
  {
    slug: 'tic',
    name_fr: 'Carbure de titane',
    name_en: 'Titanium carbide',
    formulaOverride: 'TiC',
    graph: skeletonWithH(['Ti', 'C'], [[0, 1]]),
    fun_description_fr:
      'Céramique noire ultra-dure (point de fusion 3 160 °C) revêtant les outils de coupe et les boucliers thermiques spatiaux.',
    academic: {
      geometry: 'Unité diatomique / Réseau cubique',
      polarity: 'Céramique métallique',
      chemical_family: 'Carbure réfractaire',
      bonds_summary: 'Liaison Ti–C',
      iupac_name: 'Carbure de titane',
    },
    reward_na: 2,
    difficulty_tier: 2,
  },
  {
    slug: 'si3n4',
    name_fr: 'Nitrure de silicium',
    name_en: 'Silicon nitride',
    formulaOverride: 'Si3N4',
    graph: skeletonWithH(
      ['Si', 'Si', 'Si', 'N', 'N', 'N', 'N'],
      [[0, 3], [3, 1], [1, 4], [4, 2], [2, 5], [5, 0], [6, 0], [6, 1], [6, 2]]
    ),
    fun_description_fr:
      'Céramique technique si légère et résistante aux chocs thermiques qu’elle compose les billes de roulements des moteurs de fusée !',
    academic: {
      geometry: 'Réseau tricyclique Si–N',
      polarity: 'Covalent réfractaire',
      chemical_family: 'Céramique nitrure',
      bonds_summary: '9 liaisons covalentes Si–N',
      iupac_name: 'Tétranitrure de trisilicium',
    },
    reward_na: 3,
    difficulty_tier: 3,
  },
  {
    slug: 'tin',
    name_fr: 'Nitrure de titane',
    name_en: 'Titanium nitride',
    formulaOverride: 'TiN',
    graph: skeletonWithH(['Ti', 'N'], [[0, 1]]),
    fun_description_fr:
      'C’est ce revêtement doré ultra-résistant qui donne leur couleur or aux forets de perceuse haut de gamme et aux prothèses médicales !',
    academic: {
      geometry: 'Unité diatomique / Réseau cubique',
      polarity: 'Céramique conductrice',
      chemical_family: 'Nitrure de transition',
      bonds_summary: 'Liaison Ti–N',
      iupac_name: 'Nitrure de titane',
    },
    reward_na: 2,
    difficulty_tier: 2,
  },
  {
    slug: 'cdte',
    name_fr: 'Tellurure de cadmium',
    name_en: 'Cadmium telluride',
    formulaOverride: 'CdTe',
    graph: skeletonWithH(['Cd', 'Te'], [[0, 1]]),
    fun_description_fr:
      'Semi-conducteur à couche mince très performant qui équipe certains des plus grands parcs solaires photovoltaïques au monde.',
    academic: {
      geometry: 'Unité diatomique / Réseau blende',
      polarity: 'Semi-conducteur II–VI',
      chemical_family: 'Tellurure métallique',
      bonds_summary: 'Liaison Cd–Te',
      iupac_name: 'Tellurure de cadmium',
    },
    reward_na: 3,
    difficulty_tier: 3,
  },
  {
    slug: 'znse',
    name_fr: 'Séléniure de zinc',
    name_en: 'Zinc selenide',
    formulaOverride: 'ZnSe',
    graph: skeletonWithH(['Zn', 'Se'], [[0, 1]]),
    fun_description_fr:
      'Cristal jaune-orangé parfaitement transparent à l’infrarouge, utilisé pour les lentilles des lasers CO₂ industriels !',
    academic: {
      geometry: 'Unité diatomique / Réseau blende',
      polarity: 'Semi-conducteur II–VI',
      chemical_family: 'Séléniure métallique',
      bonds_summary: 'Liaison Zn–Se',
      iupac_name: 'Séléniure de zinc',
    },
    reward_na: 2,
    difficulty_tier: 2,
  },
  {
    slug: 'bi2te3',
    name_fr: 'Tellurure de bismuth',
    name_en: 'Bismuth telluride',
    formulaOverride: 'Bi2Te3',
    graph: skeletonWithH(['Bi', 'Te', 'Bi', 'Te', 'Te'], [[0, 1], [1, 2], [0, 3], [2, 4]]),
    fun_description_fr:
      'Le champion des matériaux thermoélectriques (modules Peltier) : un courant le refroidit, une différence de chaleur produit de l’électricité !',
    academic: {
      geometry: 'Motif ponté Te=Bi–Te–Bi=Te (lamellaire)',
      polarity: 'Semi-conducteur thermoélectrique',
      chemical_family: 'Tellurure post-transition',
      bonds_summary: 'Liaisons Bi–Te',
      iupac_name: 'Tritellurure de dibismuth',
    },
    reward_na: 3,
    difficulty_tier: 3,
  },
  {
    slug: 'so2cl2',
    name_fr: 'Chlorure de sulfuryle',
    name_en: 'Sulfuryl chloride',
    formulaOverride: 'SO2Cl2',
    graph: skeletonWithH(['S', 'O', 'O', 'Cl', 'Cl'], [[0, 1], [0, 2], [0, 3], [0, 4]]),
    fun_description_fr:
      'Liquide fumant qui libère facilement du chlore actif pour chlorer sélectivement les molécules organiques en laboratoire.',
    academic: {
      geometry: 'Tétraédrique autour de S',
      polarity: 'Polaire',
      chemical_family: 'Oxyhalogénure de soufre',
      bonds_summary: '2 S=O, 2 S–Cl',
      iupac_name: 'Dichlorure de sulfuryle',
    },
    reward_na: 3,
    difficulty_tier: 3,
  },
  {
    slug: 'haucl4',
    name_fr: 'Acide chloraurique',
    name_en: 'Chloroauric acid',
    formulaOverride: 'HAuCl4',
    is_solution: true,
    graph: skeletonWithH(['H', 'Au', 'Cl', 'Cl', 'Cl', 'Cl'], [[1, 2], [1, 3], [1, 4], [1, 5]]),
    fun_description_fr:
      'C’est le composé jaune-or obtenu quand on dissout de l’or pur dans l’eau régale : le précurseur universel des nanoparticules d’or !',
    academic: {
      geometry: 'Proton H⁺ + plan carré [AuCl₄]⁻',
      polarity: 'Ionique / Acide fort',
      chemical_family: 'Complexe halogéné d’or(III)',
      bonds_summary: '4 liaisons Au–Cl dans AuCl₄⁻ + H⁺',
      iupac_name: 'Acide tétrachloroaurique(III)',
    },
    reward_na: 5,
    difficulty_tier: 4,
  },
  {
    slug: 'h2ptcl6',
    name_fr: 'Acide chloroplatinique',
    name_en: 'Chloroplatinic acid',
    formulaOverride: 'H2PtCl6',
    is_solution: true,
    graph: skeletonWithH(
      ['H', 'H', 'Pt', 'Cl', 'Cl', 'Cl', 'Cl', 'Cl', 'Cl'],
      [[2, 3], [2, 4], [2, 5], [2, 6], [2, 7], [2, 8]]
    ),
    fun_description_fr:
      'Point de départ des catalyseurs au platine de nos pots catalytiques et du célèbre catalyseur de Speier pour fabriquer les silicones !',
    academic: {
      geometry: '2 protons H⁺ + octaèdre [PtCl₆]²⁻',
      polarity: 'Ionique / Acide fort',
      chemical_family: 'Complexe halogéné de platine(IV)',
      bonds_summary: '6 liaisons Pt–Cl dans PtCl₆²⁻ + 2 H⁺',
      iupac_name: 'Acide hexachloroplatinique(IV)',
    },
    reward_na: 5,
    difficulty_tier: 4,
  },
  {
    slug: 'ferrocene',
    name_fr: 'Ferrocène',
    name_en: 'Ferrocene',
    formulaOverride: 'Fe(C5H5)2',
    graph: skeletonWithH(
      ['Fe', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C'],
      [
        [0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 1], [0, 6], [6, 7],
        [7, 8], [8, 9], [9, 10], [10, 6],
      ],
      [0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1]
    ),
    fun_description_fr:
      'La toute première molécule « sandwich » de l’histoire (Prix Nobel 1973) : un atome de fer pris en tenaille entre deux pentagones aromatiques !',
    academic: {
      geometry: 'Sandwich métallocène (D5h / D5d)',
      polarity: 'Apolaire',
      chemical_family: 'Organométallique / Métallocène',
      bonds_summary: '2 cycles cyclopentadiényles coordonnés au Fer(II)',
      iupac_name: 'Bis(η⁵-cyclopentadiényl)fer(II)',
    },
    reward_na: 5,
    difficulty_tier: 4,
  },
  {
    slug: 'fe-co-5',
    name_fr: 'Pentacarbonyle de fer',
    name_en: 'Iron pentacarbonyl',
    formulaOverride: 'Fe(CO)5',
    graph: skeletonWithH(
      ['Fe', 'C', 'O', 'C', 'O', 'C', 'O', 'C', 'O', 'C', 'O'],
      [[0, 1], [1, 2], [0, 3], [3, 4], [0, 5], [5, 6], [0, 7], [7, 8], [0, 9], [9, 10]]
    ),
    fun_description_fr:
      'Un liquide jaune pâle volatil composé de fer au degré d’oxydation zéro ! Il suit exactement la règle des 18 électrons.',
    academic: {
      geometry: 'Bipyramide trigonale (D3h)',
      polarity: 'Apolaire',
      chemical_family: 'Carbonyle métallique',
      bonds_summary: '5 liaisons Fe–C et 5 triples liaisons C≡O',
      iupac_name: 'Pentacarbonylfer(0)',
    },
    reward_na: 5,
    difficulty_tier: 4,
  },
  {
    slug: 'ni-co-4',
    name_fr: 'Tétracarbonyle de nickel',
    name_en: 'Nickel tetracarbonyl',
    formulaOverride: 'Ni(CO)4',
    graph: skeletonWithH(
      ['Ni', 'C', 'O', 'C', 'O', 'C', 'O', 'C', 'O'],
      [[0, 1], [1, 2], [0, 3], [3, 4], [0, 5], [5, 6], [0, 7], [7, 8]]
    ),
    fun_description_fr:
      'Découvert par Ludwig Mond en 1890 : ce liquide très toxique permet de purifier le nickel à 99,99 % par simple chauffage !',
    academic: {
      geometry: 'Tétraédrique (Td)',
      polarity: 'Apolaire',
      chemical_family: 'Carbonyle métallique',
      bonds_summary: '4 liaisons Ni–C et 4 triples liaisons C≡O',
      iupac_name: 'Tétracarbonylnickel(0)',
    },
    reward_na: 5,
    difficulty_tier: 4,
  },
  {
    slug: 'cr-co-6',
    name_fr: 'Hexacarbonyle de chrome',
    name_en: 'Chromium hexacarbonyl',
    formulaOverride: 'Cr(CO)6',
    graph: skeletonWithH(
      ['Cr', 'C', 'O', 'C', 'O', 'C', 'O', 'C', 'O', 'C', 'O', 'C', 'O'],
      [
        [0, 1], [1, 2], [0, 3], [3, 4], [0, 5], [5, 6], [0, 7], [7, 8],
        [0, 9], [9, 10], [0, 11], [11, 12],
      ]
    ),
    fun_description_fr:
      'Solide blanc qui sublime sans fondre : un modèle d’école d’octaèdre parfait obéissant à la règle des 18 électrons !',
    academic: {
      geometry: 'Octaédrique parfaite (Oh)',
      polarity: 'Apolaire',
      chemical_family: 'Carbonyle métallique',
      bonds_summary: '6 liaisons Cr–C et 6 triples liaisons C≡O',
      iupac_name: 'Hexacarbonylchrome(0)',
    },
    reward_na: 5,
    difficulty_tier: 4,
  },
  {
    slug: 'batio3',
    name_fr: 'Titanate de baryum',
    name_en: 'Barium titanate',
    formulaOverride: 'BaTiO3',
    graph: skeletonWithH(['Ti', 'O', 'O', 'O', 'Ba'], [[0, 1], [0, 2], [0, 3], [1, 4], [2, 4]]),
    fun_description_fr:
      'Céramique ferroélectrique et piézoélectrique vedette des condensateurs multicouches miniatures qui peuplent nos cartes électroniques !',
    academic: {
      geometry: 'Structure pérovskite ABO₃',
      polarity: 'Ferroélectrique / Ionique',
      chemical_family: 'Oxyde mixte (Pérovskite)',
      bonds_summary: '1 Ti=O, 2 ponts Ti–O–Ba',
      iupac_name: 'Trioxotitanate de baryum',
    },
    reward_na: 3,
    difficulty_tier: 3,
  },
  {
    slug: 'linbo3',
    name_fr: 'Niobate de lithium',
    name_en: 'Lithium niobate',
    formulaOverride: 'LiNbO3',
    graph: skeletonWithH(['Nb', 'O', 'O', 'O', 'Li'], [[0, 1], [0, 2], [0, 3], [1, 4]]),
    fun_description_fr:
      'Cristal optique non linéaire star des télécoms : il module les faisceaux laser à très haute vitesse dans la fibre optique !',
    academic: {
      geometry: 'Motif NbO₃ coordonné à Li⁺ (trigonal)',
      polarity: 'Ferroélectrique / Ionique',
      chemical_family: 'Oxyde mixte optique',
      bonds_summary: '2 Nb=O, 1 pont Nb–O–Li',
      iupac_name: 'Trioxoniobate de lithium',
    },
    reward_na: 3,
    difficulty_tier: 3,
  },
  {
    slug: 'licoo2',
    name_fr: 'Oxyde de lithium-cobalt',
    name_en: 'Lithium cobalt oxide',
    formulaOverride: 'LiCoO2',
    graph: skeletonWithH(['Li', 'O', 'Co', 'O'], [[0, 1], [1, 2], [2, 3]]),
    fun_description_fr:
      'La cathode historique qui a permis à Sony de commercialiser les premières batteries lithium-ion en 1991 (Prix Nobel de chimie 2019) !',
    academic: {
      geometry: 'Feuillets CoO₂ intercalés de Li⁺',
      polarity: 'Ionique / Conducteur',
      chemical_family: 'Oxyde mixte de batterie',
      bonds_summary: '1 Li–O, 2 liaisons Co–O',
      iupac_name: 'Dioxyde de lithium et de cobalt(III)',
    },
    reward_na: 3,
    difficulty_tier: 3,
  },
  {
    slug: 'lifepo4',
    name_fr: 'Phosphate de fer et de lithium (LFP)',
    name_en: 'Lithium iron phosphate',
    formulaOverride: 'LiFePO4',
    graph: skeletonWithH(
      ['P', 'O', 'O', 'O', 'O', 'Li', 'Fe'],
      [[0, 1], [0, 2], [0, 3], [0, 4], [1, 5], [2, 6], [3, 6]]
    ),
    fun_description_fr:
      'La chimie LFP des batteries nouvelle génération : sans cobalt, ultra-sûre et capable d’encaisser des milliers de cycles de charge !',
    academic: {
      geometry: 'Tétraèdre PO₄³⁻ coordonné à Li⁺ et Fe²⁺ (olivine)',
      polarity: 'Ionique',
      chemical_family: 'Phosphate mixte de batterie',
      bonds_summary: '1 P=O, 1 P–O–Li, 2 P–O–Fe',
      iupac_name: 'Phosphate de fer(II) et de lithium',
    },
    reward_na: 5,
    difficulty_tier: 4,
  },
  {
    slug: 'ybco',
    name_fr: 'Supraconducteur YBCO (YBa₂Cu₃O₇)',
    name_en: 'YBCO superconductor',
    formulaOverride: 'YBa2Cu3O7',
    graph: skeletonWithH(
      ['Y', 'Ba', 'Ba', 'Cu', 'Cu', 'Cu', 'O', 'O', 'O', 'O', 'O', 'O', 'O'],
      [
        [0, 6], [0, 7], [0, 8], [1, 6], [1, 9], [2, 7], [2, 10], [3, 8],
        [3, 11], [4, 9], [4, 11], [5, 10], [5, 12],
      ]
    ),
    fun_description_fr:
      'Le premier supraconducteur au-dessus du point d’ébullition de l’azote liquide (93 K) : star des démonstrations de lévitation magnétique !',
    academic: {
      geometry: 'Pérovskite triple en couches CuO₂',
      polarity: 'Oxyde supraconducteur',
      chemical_family: 'Céramique supraconductrice (Cuprate)',
      bonds_summary: 'Réseau oxygéné Y–O, Ba–O et plans Cu–O',
      iupac_name: 'Heptaoxyde d’yttrium, dibaryum et tricuivre',
    },
    reward_na: 8,
    difficulty_tier: 5,
  },
  {
    slug: 'dolomite',
    name_fr: 'Dolomite',
    name_en: 'Dolomite',
    formulaOverride: 'CaMg(CO3)2',
    graph: skeletonWithH(
      ['C', 'O', 'O', 'O', 'C', 'O', 'O', 'O', 'Ca', 'Mg'],
      [[0, 1], [0, 2], [0, 3], [4, 5], [4, 6], [4, 7], [8, 1], [8, 5], [9, 2], [9, 6]]
    ),
    fun_description_fr:
      'La roche carbonatée qui a donné son nom aux spectaculaires montagnes des Dolomites dans les Alpes italiennes !',
    academic: {
      geometry: '2 carbonates plans pontés par Ca²⁺ et Mg²⁺',
      polarity: 'Ionique',
      chemical_family: 'Carbonate double minéral',
      bonds_summary: '2 C=O, 2 C–O–Ca, 2 C–O–Mg',
      iupac_name: 'Bis(carbonate) de calcium et de magnésium',
    },
    reward_na: 5,
    difficulty_tier: 4,
  },
  {
    slug: 'apatite',
    name_fr: 'Fluorapatite',
    name_en: 'Fluorapatite',
    formulaOverride: 'Ca5(PO4)3F',
    graph: skeletonWithH(
      ['P', 'O', 'O', 'O', 'O', 'P', 'O', 'O', 'O', 'O', 'P', 'O', 'O', 'O', 'O', 'Ca', 'Ca', 'Ca', 'Ca', 'Ca', 'F'],
      [
        [0, 1], [0, 2], [0, 3], [0, 4], [5, 6], [5, 7], [5, 8], [5, 9],
        [10, 11], [10, 12], [10, 13], [10, 14], [15, 1], [15, 6], [16, 2], [16, 11],
        [17, 7], [17, 12], [18, 3], [18, 8], [19, 13], [19, 20],
      ]
    ),
    fun_description_fr:
      'C’est ce minéral ultra-dur que forme le fluor des dentifrices à la surface de nos dents pour résister aux attaques acides !',
    academic: {
      geometry: '3 tétraèdres PO₄³⁻ pontés par 5 Ca²⁺ et 1 F⁻ (hexagonal)',
      polarity: 'Ionique',
      chemical_family: 'Minéral phosphaté',
      bonds_summary: '3 P=O, 9 ponts P–O–Ca et 1 liaison Ca–F',
      iupac_name: 'Fluorure tris(phosphate) de pentacalcium',
    },
    reward_na: 8,
    difficulty_tier: 5,
  },
  {
    slug: 'malachite',
    name_fr: 'Malachite',
    name_en: 'Malachite',
    formulaOverride: 'Cu2CO3(OH)2',
    graph: skeletonWithH(
      ['C', 'O', 'O', 'O', 'Cu', 'Cu', 'O', 'O'],
      [[0, 1], [0, 2], [0, 3], [1, 4], [2, 5], [4, 6], [5, 7]],
      [0, 0, 0, 0, 0, 0, 1, 1]
    ),
    fun_description_fr:
      'Pierre verte rubanée prisée depuis l’Antiquité : c’est aussi elle qui donne sa couleur vert-de-gris à la statue de la Liberté !',
    academic: {
      geometry: 'Carbonate pontant 2 centres Cu(OH)⁺',
      polarity: 'Ionique',
      chemical_family: 'Carbonate basique de cuivre',
      bonds_summary: '1 C=O, 2 C–O–Cu, 2 Cu–OH',
      iupac_name: 'Carbonate dihydroxyde de dicuivre(II)',
    },
    reward_na: 5,
    difficulty_tier: 4,
  },
  {
    slug: 'azurite',
    name_fr: 'Azurite',
    name_en: 'Azurite',
    formulaOverride: 'Cu3(CO3)2(OH)2',
    graph: skeletonWithH(
      ['O', 'Cu', 'O', 'C', 'O', 'O', 'Cu', 'O', 'C', 'O', 'O', 'Cu', 'O'],
      [
        [0, 1], [1, 2], [2, 3], [3, 4], [3, 5], [5, 6], [6, 7], [7, 8],
        [8, 9], [8, 10], [10, 11], [11, 12],
      ],
      [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1]
    ),
    fun_description_fr:
      'Minéral d’un bleu outremer profond broyé par les peintres de la Renaissance pour peindre les ciels — qui verdit lentement en malachite !',
    academic: {
      geometry: 'Chaîne alternée Cu–CO₃–Cu–CO₃–Cu terminée par –OH',
      polarity: 'Ionique',
      chemical_family: 'Carbonate basique de cuivre',
      bonds_summary: '2 C=O, 4 C–O–Cu, 2 Cu–OH',
      iupac_name: 'Bis(carbonate) dihydroxyde de tricuivre(II)',
    },
    reward_na: 5,
    difficulty_tier: 4,
  },
  {
    slug: 'talc',
    name_fr: 'Talc',
    name_en: 'Talc',
    formulaOverride: 'Mg3Si4O10(OH)2',
    graph: skeletonWithH(
      ['Si', 'Si', 'Si', 'Si', 'O', 'O', 'O', 'O', 'O', 'O', 'O', 'O', 'O', 'O', 'O', 'O', 'Mg', 'Mg', 'Mg'],
      [
        [0, 4], [4, 1], [1, 5], [5, 2], [2, 6], [6, 3], [3, 7], [7, 0],
        [0, 8], [8, 2], [1, 9], [9, 3], [0, 10], [1, 11], [2, 12], [3, 13],
        [16, 10], [16, 11], [17, 12], [17, 14], [18, 13], [18, 15],
      ],
      [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 0, 0, 0]
    ),
    fun_description_fr:
      'Le minéral le plus tendre de l’échelle de Mohs (dureté 1) : ses feuillets glissent sans effort les uns sur les autres au toucher !',
    academic: {
      geometry: 'Feuillets phyllosilicates Si₄O₁₀ liés à Mg²⁺ et –OH',
      polarity: 'Silicate en feuillets',
      chemical_family: 'Phyllosilicate de magnésium',
      bonds_summary: '16 liaisons Si–O, 6 Mg–O, 2 O–H',
      iupac_name: 'Dihydroxyde décaoxotétrasilicate de trimagnésium',
    },
    reward_na: 8,
    difficulty_tier: 5,
  },
  {
    slug: 'kaolinite',
    name_fr: 'Kaolinite (Argile blanche)',
    name_en: 'Kaolinite',
    formulaOverride: 'Al2Si2O5(OH)4',
    graph: skeletonWithH(
      ['Si', 'Si', 'Al', 'Al', 'O', 'O', 'O', 'O', 'O', 'O', 'O', 'O', 'O'],
      [
        [0, 4], [4, 1], [0, 5], [5, 1], [0, 6], [6, 2], [0, 7], [7, 3],
        [1, 8], [8, 2], [1, 9], [2, 10], [3, 11], [3, 12],
      ],
      [0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1]
    ),
    fun_description_fr:
      'L’argile blanche ultra-pure qui a permis aux potiers chinois de créer la porcelaine fine… et sert aussi dans le papier glacé !',
    academic: {
      geometry: 'Feuillets argileux Si₂O₅ / Al(OH)₂',
      polarity: 'Silicate hydraté',
      chemical_family: 'Phyllosilicate d’aluminium (Argile)',
      bonds_summary: '8 Si–O, 6 Al–O, 4 O–H',
      iupac_name: 'Tétrahydroxyde pentaoxodisilicate de dialuminium',
    },
    reward_na: 8,
    difficulty_tier: 5,
  },
  {
    slug: 'olivine',
    name_fr: 'Olivine (Forstérite)',
    name_en: 'Olivine (Forsterite)',
    formulaOverride: 'Mg2SiO4',
    graph: skeletonWithH(
      ['Si', 'O', 'O', 'O', 'O', 'Mg', 'Mg'],
      [[0, 1], [0, 2], [0, 3], [0, 4], [1, 5], [2, 5], [3, 6], [4, 6]]
    ),
    fun_description_fr:
      'Le minéral vert olive qui compose la majeure partie du manteau supérieur terrestre et brille sous le nom de péridot en joaillerie !',
    academic: {
      geometry: 'Tétraèdre SiO₄⁴⁻ ponté à 2 Mg²⁺',
      polarity: 'Ionique / Silicate',
      chemical_family: 'Nésosilicate de magnésium',
      bonds_summary: '4 Si–O et 4 Mg–O',
      iupac_name: 'Tétraoxosilicate de dimagnésium',
    },
    reward_na: 3,
    difficulty_tier: 3,
  },
  {
    slug: 'zircon',
    name_fr: 'Zircon',
    name_en: 'Zircon',
    formulaOverride: 'ZrSiO4',
    graph: skeletonWithH(
      ['Si', 'O', 'O', 'O', 'O', 'Zr'],
      [[0, 1], [0, 2], [0, 3], [0, 4], [1, 5], [2, 5], [3, 5], [4, 5]]
    ),
    fun_description_fr:
      'Les plus vieux minéraux terrestres connus (4,4 milliards d’années !) : de véritables capsules temporelles pour dater l’âge de la Terre.',
    academic: {
      geometry: 'Tétraèdre SiO₄⁴⁻ coordonné à Zr⁴⁺',
      polarity: 'Ionique / Réfractaire',
      chemical_family: 'Nésosilicate de zirconium',
      bonds_summary: '4 Si–O et 4 Zr–O',
      iupac_name: 'Tétraoxosilicate de zirconium(IV)',
    },
    reward_na: 3,
    difficulty_tier: 3,
  },
  {
    slug: 'beryl',
    name_fr: 'Béryl (Émeraude / Aigue-marine)',
    name_en: 'Beryl',
    formulaOverride: 'Be3Al2Si6O18',
    graph: skeletonWithH(
      ['Si', 'Si', 'Si', 'Si', 'Si', 'Si', 'O', 'O', 'O', 'O', 'O', 'O', 'O', 'O', 'O', 'O', 'O', 'O', 'O', 'O', 'O', 'O', 'O', 'O', 'Be', 'Be', 'Be', 'Al', 'Al'],
      [
        [0, 6], [6, 1], [1, 7], [7, 2], [2, 8], [8, 3], [3, 9], [9, 4],
        [4, 10], [10, 5], [5, 11], [11, 0], [0, 12], [0, 13], [1, 14], [1, 15],
        [2, 16], [2, 17], [3, 18], [3, 19], [4, 20], [4, 21], [5, 22], [5, 23],
        [24, 12], [24, 14], [25, 16], [25, 18], [26, 20], [26, 22], [27, 13], [27, 15],
        [27, 17], [28, 19], [28, 21], [28, 23],
      ]
    ),
    fun_description_fr:
      'Avec une trace de chrome, ce cyclosilicate hexagonal devient l’émeraude ; avec un soupçon de fer, il se pare du bleu limpide de l’aigue-marine !',
    academic: {
      geometry: 'Anneau cyclosilicate Si₆O₁₈¹²⁻ relié à 3 Be²⁺ et 2 Al³⁺',
      polarity: 'Silicate cyclique',
      chemical_family: 'Cyclosilicate (Gemme)',
      bonds_summary: '24 liaisons Si–O, 6 Be–O, 6 Al–O',
      iupac_name: 'Cyclohexasilicate de tribéryllium et dialuminium',
    },
    reward_na: 8,
    difficulty_tier: 5,
  },
  {
    slug: 'spinel',
    name_fr: 'Spinelle',
    name_en: 'Spinel',
    formulaOverride: 'MgAl2O4',
    graph: skeletonWithH(
      ['Al', 'Al', 'Mg', 'O', 'O', 'O', 'O'],
      [[0, 3], [3, 1], [0, 4], [4, 1], [0, 5], [5, 2], [1, 6], [6, 2]]
    ),
    fun_description_fr:
      'Gemme rouge rubis si trompeuse que le célèbre « Rubis du Prince Noir » de la couronne britannique est en réalité un spinelle !',
    academic: {
      geometry: 'Réseau cubique d’aluminate de magnésium',
      polarity: 'Ionique / Céramique',
      chemical_family: 'Oxyde double (Spinelle)',
      bonds_summary: '6 Al–O et 2 Mg–O',
      iupac_name: 'Tétraoxoaluminate de magnésium',
    },
    reward_na: 3,
    difficulty_tier: 3,
  },
  {
    slug: 'ilmenite',
    name_fr: 'Ilménite',
    name_en: 'Ilmenite',
    formulaOverride: 'FeTiO3',
    graph: skeletonWithH(['Ti', 'O', 'O', 'O', 'Fe'], [[0, 1], [0, 2], [0, 3], [1, 4], [2, 4]]),
    fun_description_fr:
      'Principal minerai mondial de titane — et ressource abondante sur la Lune pour produire un jour de l’oxygène sur place !',
    academic: {
      geometry: 'Oxyde mixte trigonal Fe(II)/Ti(IV)',
      polarity: 'Ionique / Faiblement magnétique',
      chemical_family: 'Oxyde mixte de transition',
      bonds_summary: '1 Ti=O, 2 ponts Ti–O–Fe',
      iupac_name: 'Trioxotitanate de fer(II)',
    },
    reward_na: 3,
    difficulty_tier: 3,
  },
  {
    slug: 'scheelite',
    name_fr: 'Scheelite (Tungstate de calcium)',
    name_en: 'Scheelite (Calcium tungstate)',
    formulaOverride: 'CaWO4',
    graph: skeletonWithH(['W', 'O', 'O', 'O', 'O', 'Ca'], [[0, 1], [0, 2], [0, 3], [0, 4], [1, 5], [2, 5]]),
    fun_description_fr:
      'Minerai de tungstène qui brille d’une superbe fluorescence bleu glacier sous lampe UV — autrefois utilisé dans les écrans de radiographie !',
    academic: {
      geometry: 'Tétraèdre WO₄²⁻ chélaté à Ca²⁺',
      polarity: 'Ionique / Luminophore',
      chemical_family: 'Tungstate minéral',
      bonds_summary: '2 W=O, 2 W–O–Ca',
      iupac_name: 'Tétraoxotungstate de calcium',
    },
    reward_na: 3,
    difficulty_tier: 3,
  },
  {
    slug: 'xef2',
    name_fr: 'Difluorure de xénon',
    name_en: 'Xenon difluoride',
    formulaOverride: 'XeF2',
    graph: skeletonWithH(['Xe', 'F', 'F'], [[0, 1], [0, 2]]),
    fun_description_fr:
      'La molécule qui a brisé le dogme des « gaz inertes » en 1962 : le fluor est si électronégatif qu’il force même le xénon à réagir !',
    academic: {
      geometry: 'Linéaire (180°, AX₂E₃)',
      polarity: 'Apolaire',
      chemical_family: 'Composé de gaz noble',
      bonds_summary: '2 liaisons hypervalentes Xe–F',
      iupac_name: 'Difluorure de xénon',
    },
    reward_na: 5,
    difficulty_tier: 4,
  },
  {
    slug: 'heptane',
    name_fr: 'Heptane',
    name_en: 'Heptane',
    graph: skeletonWithH(
      ['C', 'C', 'C', 'C', 'C', 'C', 'C'],
      [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6]],
      [3, 2, 2, 2, 2, 2, 3]
    ),
    fun_description_fr:
      'Définit le zéro de l’indice d’octane dans les carburants automobiles : il s’enflamme trop tôt sous compression !',
    academic: {
      geometry: 'Chaîne zigzag tétraédrique (sp³)',
      polarity: 'Apolaire',
      chemical_family: 'Alcane linéaire',
      bonds_summary: '6 liaisons C–C et 16 C–H',
      iupac_name: 'Heptane',
    },
    reward_na: 3,
    difficulty_tier: 3,
  },
  {
    slug: 'octane',
    name_fr: 'Octane',
    name_en: 'Octane',
    graph: skeletonWithH(
      ['C', 'C', 'C', 'C', 'C', 'C', 'C', 'C'],
      [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7]],
      [3, 2, 2, 2, 2, 2, 2, 3]
    ),
    fun_description_fr:
      'Hydrocarbure à 8 carbones présent dans l’essence, cousin linéaire du célèbre isooctane qui sert de référence anti-détonante.',
    academic: {
      geometry: 'Chaîne zigzag tétraédrique (sp³)',
      polarity: 'Apolaire',
      chemical_family: 'Alcane linéaire',
      bonds_summary: '7 liaisons C–C et 18 C–H',
      iupac_name: 'Octane',
    },
    reward_na: 3,
    difficulty_tier: 3,
  },
  {
    slug: 'isooctane',
    name_fr: 'Isooctane (2,2,4-triméthylpentane)',
    name_en: 'Isooctane',
    graph: skeletonWithH(
      ['C', 'C', 'C', 'C', 'C', 'C', 'C', 'C'],
      [[0, 1], [1, 2], [1, 3], [3, 4], [4, 5], [4, 6], [4, 7]],
      [3, 1, 3, 2, 0, 3, 3, 3]
    ),
    fun_description_fr:
      'L’étalon absolu qui définit l’indice 100 de l’essence sans plomb : sa forme ramifiée résiste remarquablement à l’auto-allumage !',
    academic: {
      geometry: 'Chaîne fortement ramifiée tétraédrique',
      polarity: 'Apolaire',
      chemical_family: 'Alcane ramifié',
      bonds_summary: '7 liaisons C–C et 18 C–H',
      iupac_name: '2,2,4-Triméthylpentane',
    },
    reward_na: 3,
    difficulty_tier: 3,
  },
  {
    slug: 'nonane',
    name_fr: 'Nonane',
    name_en: 'Nonane',
    graph: skeletonWithH(
      ['C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C'],
      [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 8]],
      [3, 2, 2, 2, 2, 2, 2, 2, 3]
    ),
    fun_description_fr:
      'Alcane liquide à 9 carbones composant notable du kérosène d’aviation et des solvants pétroliers.',
    academic: {
      geometry: 'Chaîne zigzag tétraédrique (sp³)',
      polarity: 'Apolaire',
      chemical_family: 'Alcane linéaire',
      bonds_summary: '8 liaisons C–C et 20 C–H',
      iupac_name: 'Nonane',
    },
    reward_na: 3,
    difficulty_tier: 3,
  },

  // =========================================================================
  // LOT 2 — Hydrocarbures, HAP, fullerènes, terpènes, alcools, phénols, éthers & aldéhydes (101–200)
  // =========================================================================
  {
    slug: 'decane',
    name_fr: 'Décane',
    name_en: 'Decane',
    graph: skeletonWithH(
      ['C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C'],
      [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 8], [8, 9]],
      [3, 2, 2, 2, 2, 2, 2, 2, 2, 3]
    ),
    fun_description_fr:
      'Alcane à 10 carbones présent dans le kérosène et l’essence ; il existe sous 75 formes isomères de constitution différentes !',
    academic: {
      geometry: 'Chaîne zigzag tétraédrique (sp³)',
      polarity: 'Apolaire',
      chemical_family: 'Alcane linéaire',
      bonds_summary: '9 liaisons C–C et 22 C–H',
      iupac_name: 'Décane',
    },
    reward_na: 3,
    difficulty_tier: 3,
  },
  {
    slug: 'undecane',
    name_fr: 'Undécane',
    name_en: 'Undecane',
    graph: skeletonWithH(
      ['C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C'],
      [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 8], [8, 9], [9, 10]],
      [3, 2, 2, 2, 2, 2, 2, 2, 2, 2, 3]
    ),
    fun_description_fr:
      'L’alcane à 11 carbones utilisé comme phéromone d’alarme par de nombreuses espèces de fourmis pour alerter la colonie !',
    academic: {
      geometry: 'Chaîne zigzag tétraédrique (sp³)',
      polarity: 'Apolaire',
      chemical_family: 'Alcane linéaire',
      bonds_summary: '10 liaisons C–C et 24 C–H',
      iupac_name: 'Undécane',
    },
    reward_na: 3,
    difficulty_tier: 3,
  },
  {
    slug: 'dodecane',
    name_fr: 'Dodécane',
    name_en: 'Dodecane',
    graph: skeletonWithH(
      ['C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C'],
      [
        [0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 8],
        [8, 9], [9, 10], [10, 11],
      ],
      [3, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 3]
    ),
    fun_description_fr:
      'Un hydrocarbure liquide à 12 carbones qui sert de modèle chimique standard pour simuler la combustion du kérosène spatial (RP-1).',
    academic: {
      geometry: 'Chaîne zigzag tétraédrique (sp³)',
      polarity: 'Apolaire',
      chemical_family: 'Alcane linéaire',
      bonds_summary: '11 liaisons C–C et 26 C–H',
      iupac_name: 'Dodécane',
    },
    reward_na: 3,
    difficulty_tier: 3,
  },
  {
    slug: 'hexadecane',
    name_fr: 'Hexadécane (Cétane)',
    name_en: 'Hexadecane (Cetane)',
    graph: skeletonWithH(
      ['C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C'],
      [
        [0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 8],
        [8, 9], [9, 10], [10, 11], [11, 12], [12, 13], [13, 14], [14, 15],
      ],
      [3, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 3]
    ),
    fun_description_fr:
      'L’étalon 100 de l’indice de cétane des moteurs diesel : il s’auto-enflamme très rapidement sous haute pression !',
    academic: {
      geometry: 'Chaîne zigzag tétraédrique (sp³)',
      polarity: 'Apolaire',
      chemical_family: 'Alcane linéaire',
      bonds_summary: '15 liaisons C–C et 34 C–H',
      iupac_name: 'Hexadécane',
    },
    reward_na: 5,
    difficulty_tier: 4,
  },
  {
    slug: 'eicosane',
    name_fr: 'Éicosane',
    name_en: 'Eicosane',
    graph: skeletonWithH(
      ['C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C'],
      [
        [0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 8],
        [8, 9], [9, 10], [10, 11], [11, 12], [12, 13], [13, 14], [14, 15], [15, 16],
        [16, 17], [17, 18], [18, 19],
      ],
      [3, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 3]
    ),
    fun_description_fr:
      'À 20 carbones, cet alcane devient une cire solide blanche qui fond juste à la température du corps humain (36,7 °C) !',
    academic: {
      geometry: 'Chaîne zigzag tétraédrique (sp³)',
      polarity: 'Apolaire',
      chemical_family: 'Alcane / Paraffine',
      bonds_summary: '19 liaisons C–C et 42 C–H',
      iupac_name: 'Éicosane',
    },
    reward_na: 5,
    difficulty_tier: 4,
  },
  {
    slug: 'triacontane',
    name_fr: 'Triacontane',
    name_en: 'Triacontane',
    graph: skeletonWithH(
      ['C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C'],
      [
        [0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 8],
        [8, 9], [9, 10], [10, 11], [11, 12], [12, 13], [13, 14], [14, 15], [15, 16],
        [16, 17], [17, 18], [18, 19], [19, 20], [20, 21], [21, 22], [22, 23], [23, 24],
        [24, 25], [25, 26], [26, 27], [27, 28], [28, 29],
      ],
      [3, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 3]
    ),
    fun_description_fr:
      'Une longue chaîne cireuse de 30 carbones qui imperméabilise naturellement la cuticule des feuilles végétales et la cire d’abeille.',
    academic: {
      geometry: 'Chaîne zigzag tétraédrique (sp³)',
      polarity: 'Apolaire',
      chemical_family: 'Alcane / Cire naturelle',
      bonds_summary: '29 liaisons C–C et 62 C–H',
      iupac_name: 'Triacontane',
    },
    reward_na: 8,
    difficulty_tier: 5,
  },
  {
    slug: 'cycloheptane',
    name_fr: 'Cycloheptane',
    name_en: 'Cycloheptane',
    graph: skeletonWithH(
      ['C', 'C', 'C', 'C', 'C', 'C', 'C'],
      [[0, 1], [0, 6], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6]],
      [2, 2, 2, 2, 2, 2, 2]
    ),
    fun_description_fr:
      'Un anneau souple à 7 carbones qui ondule en conformation « chaise tordue » pour relâcher ses tensions stériques.',
    academic: {
      geometry: 'Cycle à 7 chaînons plissé',
      polarity: 'Apolaire',
      chemical_family: 'Cycloalcane',
      bonds_summary: '7 liaisons C–C cycliques et 14 C–H',
      iupac_name: 'Cycloheptane',
    },
    reward_na: 3,
    difficulty_tier: 3,
  },
  {
    slug: 'cyclooctane',
    name_fr: 'Cyclooctane',
    name_en: 'Cyclooctane',
    graph: skeletonWithH(
      ['C', 'C', 'C', 'C', 'C', 'C', 'C', 'C'],
      [[0, 1], [0, 7], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7]],
      [2, 2, 2, 2, 2, 2, 2, 2]
    ),
    fun_description_fr:
      'Anneau à 8 carbones qui préfère une élégante conformation « bateau-chaise » afin d’éviter que ses hydrogènes internes ne se bousculent.',
    academic: {
      geometry: 'Cycle à 8 chaînons (bateau-chaise)',
      polarity: 'Apolaire',
      chemical_family: 'Cycloalcane',
      bonds_summary: '8 liaisons C–C cycliques et 16 C–H',
      iupac_name: 'Cyclooctane',
    },
    reward_na: 3,
    difficulty_tier: 3,
  },
  {
    slug: 'methylcyclohexane',
    name_fr: 'Méthylcyclohexane',
    name_en: 'Methylcyclohexane',
    graph: skeletonWithH(
      ['C', 'C', 'C', 'C', 'C', 'C', 'C'],
      [[0, 1], [1, 2], [1, 6], [2, 3], [3, 4], [4, 5], [5, 6]],
      [3, 1, 2, 2, 2, 2, 2]
    ),
    fun_description_fr:
      'Solvant du liquide correcteur blanc (Tipp-Ex) et exemple d’école de l’équilibre chaise équatorial/axial !',
    academic: {
      geometry: 'Cycle chaise + méthyle équatorial',
      polarity: 'Apolaire',
      chemical_family: 'Cycloalcane substitué',
      bonds_summary: '7 liaisons C–C et 14 C–H',
      iupac_name: 'Méthylcyclohexane',
    },
    reward_na: 3,
    difficulty_tier: 3,
  },
  {
    slug: 'decalin',
    name_fr: 'Décaline',
    name_en: 'Decalin',
    graph: skeletonWithH(
      ['C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C'],
      [[0, 1], [0, 9], [1, 2], [2, 3], [3, 4], [3, 8], [4, 5], [5, 6], [6, 7], [7, 8], [8, 9]],
      [2, 2, 2, 1, 2, 2, 2, 2, 1, 2]
    ),
    fun_description_fr:
      'Deux cycles cyclohexane soudés l’un à l’autre : version totalement hydrogénée du naphtalène qui existe en formes cis et trans !',
    academic: {
      geometry: 'Double chaise bicyclique (10 C)',
      polarity: 'Apolaire',
      chemical_family: 'Cycloalcane bicyclique',
      bonds_summary: '11 liaisons C–C et 18 C–H',
      iupac_name: 'Décahydronaphtalène',
    },
    reward_na: 5,
    difficulty_tier: 4,
    auto_unlock_isomers: [
      {
        name_fr: 'cis-Décaline & trans-Décaline',
        type: 'stereoisomer',
        note_fr: 'La trans-décaline est rigide tandis que la cis-décaline peut inverser ses deux cycles.',
      },
    ],
  },
  {
    slug: 'adamantane',
    name_fr: 'Adamantane',
    name_en: 'Adamantane',
    graph: skeletonWithH(
      ['C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C'],
      [
        [0, 1], [0, 5], [1, 2], [1, 8], [2, 3], [3, 4], [3, 9], [4, 5],
        [5, 6], [6, 7], [7, 8], [7, 9],
      ],
      [2, 1, 2, 1, 2, 1, 2, 1, 2, 2]
    ),
    fun_description_fr:
      'Une minuscule cage de 10 carbones identique à la maille élémentaire du diamant — d’où son nom grec « adamas » (indomptable) !',
    academic: {
      geometry: 'Cage tétraédrique symétrique (Td)',
      polarity: 'Apolaire',
      chemical_family: 'Polycycloalcane (Diamantoïde)',
      bonds_summary: '12 liaisons C–C en cage et 16 C–H',
      iupac_name: 'Tricyclo[3.3.1.1³,⁷]décane',
    },
    reward_na: 5,
    difficulty_tier: 4,
  },
  {
    slug: 'cubane',
    name_fr: 'Cubane',
    name_en: 'Cubane',
    graph: skeletonWithH(
      ['C', 'C', 'C', 'C', 'C', 'C', 'C', 'C'],
      [
        [0, 1], [0, 3], [0, 7], [1, 2], [1, 6], [2, 3], [2, 5], [3, 4],
        [4, 5], [4, 7], [5, 6], [6, 7],
      ],
      [1, 1, 1, 1, 1, 1, 1, 1]
    ),
    fun_description_fr:
      'Longtemps cru impossible à synthétiser à cause de ses angles à 90°, ce cube parfait de 8 carbones renferme une énergie de tension colossale !',
    academic: {
      geometry: 'Cube régulier (Oh, angles 90°)',
      polarity: 'Apolaire',
      chemical_family: 'Hydrocarbure de Platon',
      bonds_summary: '12 arêtes C–C cubiques et 8 C–H',
      iupac_name: 'Pentacyclo[4.2.0.0²,⁵.0³,⁸.0⁴,⁷]octane',
    },
    reward_na: 5,
    difficulty_tier: 4,
  },
  {
    slug: 'norbornane',
    name_fr: 'Norbornane',
    name_en: 'Norbornane',
    graph: skeletonWithH(
      ['C', 'C', 'C', 'C', 'C', 'C', 'C'],
      [[0, 1], [0, 5], [1, 2], [2, 3], [2, 6], [3, 4], [4, 5], [5, 6]],
      [2, 2, 1, 2, 2, 1, 2]
    ),
    fun_description_fr:
      'Un cyclohexane forcé en conformation « bateau » par un pont méthylène au milieu : c’est la charpente du camphre !',
    academic: {
      geometry: 'Bicyclique ponté (bicyclo[2.2.1])',
      polarity: 'Apolaire',
      chemical_family: 'Cycloalcane bicyclique',
      bonds_summary: '8 liaisons C–C et 12 C–H',
      iupac_name: 'Bicyclo[2.2.1]heptane',
    },
    reward_na: 3,
    difficulty_tier: 3,
  },
  {
    slug: 'pent-1-ene',
    name_fr: 'Pent-1-ène',
    name_en: '1-Pentene',
    graph: skeletonWithH(['C', 'C', 'C', 'C', 'C'], [[0, 1], [1, 2], [2, 3], [3, 4]], [2, 1, 2, 2, 3]),
    fun_description_fr:
      'Un alcène terminal très volatil issu du craquage pétrolier, utilisé comme comonomère dans la fabrication du polyéthylène.',
    academic: {
      geometry: 'Double liaison C=C plane + chaîne propyle',
      polarity: 'Très faiblement polaire',
      chemical_family: 'Alcène terminal',
      bonds_summary: '1 C=C, 3 C–C et 10 C–H',
      iupac_name: 'Pent-1-ène',
    },
    reward_na: 3,
    difficulty_tier: 3,
  },
  {
    slug: 'hex-1-ene',
    name_fr: 'Hex-1-ène',
    name_en: '1-Hexene',
    graph: skeletonWithH(
      ['C', 'C', 'C', 'C', 'C', 'C'],
      [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5]],
      [2, 1, 2, 2, 2, 3]
    ),
    fun_description_fr:
      'Alpha-oléfine industrielle majeure qui donne souplesse et résistance aux sacs et films en polyéthylène linéaire !',
    academic: {
      geometry: 'Double liaison C=C plane + chaîne butyle',
      polarity: 'Très faiblement polaire',
      chemical_family: 'Alcène terminal',
      bonds_summary: '1 C=C, 4 C–C et 12 C–H',
      iupac_name: 'Hex-1-ène',
    },
    reward_na: 3,
    difficulty_tier: 3,
  },
  {
    slug: 'oct-1-ene',
    name_fr: 'Oct-1-ène',
    name_en: '1-Octene',
    graph: skeletonWithH(
      ['C', 'C', 'C', 'C', 'C', 'C', 'C', 'C'],
      [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7]],
      [2, 1, 2, 2, 2, 2, 2, 3]
    ),
    fun_description_fr:
      'Alcène à 8 carbones servant à fabriquer des plastifiants, des lubrifiants synthétiques et des élastomères haute performance.',
    academic: {
      geometry: 'Double liaison C=C plane + chaîne hexyle',
      polarity: 'Très faiblement polaire',
      chemical_family: 'Alcène terminal',
      bonds_summary: '1 C=C, 6 C–C et 16 C–H',
      iupac_name: 'Oct-1-ène',
    },
    reward_na: 3,
    difficulty_tier: 3,
  },
  {
    slug: 'cycloocta-1-5-diene',
    name_fr: 'Cycloocta-1,5-diène (COD)',
    name_en: '1,5-Cyclooctadiene',
    graph: skeletonWithH(
      ['C', 'C', 'C', 'C', 'C', 'C', 'C', 'C'],
      [[0, 1], [0, 7], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7]],
      [1, 1, 2, 2, 1, 1, 2, 2]
    ),
    fun_description_fr:
      'Ligand chouchou de la chimie organométallique : ses deux doubles liaisons enlacent facilement le rhodium, le nickel ou l’iridium !',
    academic: {
      geometry: 'Cycle à 8 en conformation bateau tordu',
      polarity: 'Apolaire',
      chemical_family: 'Cyclodiène / Ligand',
      bonds_summary: '2 C=C, 6 C–C cycliques et 12 C–H',
      iupac_name: '(1Z,5Z)-Cycloocta-1,5-diène',
    },
    reward_na: 3,
    difficulty_tier: 3,
  },
  {
    slug: 'norbornene',
    name_fr: 'Norbornène',
    name_en: 'Norbornene',
    graph: skeletonWithH(
      ['C', 'C', 'C', 'C', 'C', 'C', 'C'],
      [[0, 1], [0, 5], [1, 2], [2, 3], [2, 6], [3, 4], [4, 5], [5, 6]],
      [1, 1, 1, 2, 2, 1, 2]
    ),
    fun_description_fr:
      'Grâce à la tension de son pont bicyclique, sa double liaison s’ouvre avec enthousiasme en métathèse des oléfines (Prix Nobel 2005) !',
    academic: {
      geometry: 'Bicyclique ponté avec C=C tendue',
      polarity: 'Très faiblement polaire',
      chemical_family: 'Cycloalcène bicyclique',
      bonds_summary: '1 C=C, 7 C–C et 10 C–H',
      iupac_name: 'Bicyclo[2.2.1]hept-2-ène',
    },
    reward_na: 3,
    difficulty_tier: 3,
  },
  {
    slug: 'diacetylene',
    name_fr: 'Diacétylène (Butadiyne)',
    name_en: 'Diacetylene',
    graph: skeletonWithH(['C', 'C', 'C', 'C'], [[0, 1], [1, 2], [2, 3]], [1, 0, 0, 1]),
    fun_description_fr:
      'Une aiguille parfaitement droite à deux triples liaisons conjuguées, abondante dans la brume orangée de Titan et les nuages interstellaires !',
    academic: {
      geometry: 'Linéaire (180°)',
      polarity: 'Apolaire',
      chemical_family: 'Diyne conjugué',
      bonds_summary: '2 C≡C, 1 C–C et 2 C–H',
      iupac_name: 'Buta-1,3-diyne',
    },
    reward_na: 2,
    difficulty_tier: 2,
  },
  {
    slug: 'cumene',
    name_fr: 'Cumène (Isopropylbenzène)',
    name_en: 'Cumene',
    graph: skeletonWithH(
      ['C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C'],
      [[0, 1], [1, 2], [1, 3], [3, 4], [3, 8], [4, 5], [5, 6], [6, 7], [7, 8]],
      [3, 1, 3, 0, 1, 1, 1, 1, 1]
    ),
    fun_description_fr:
      'Intermédiaire industriel géant : le procédé au cumène produit simultanément l’essentiel du phénol et de l’acétone mondiaux !',
    academic: {
      geometry: 'Cycle benzénique plan + groupe isopropyle',
      polarity: 'Très faiblement polaire',
      chemical_family: 'Hydrocarbure aromatique',
      bonds_summary: 'Benzène + –CH(CH₃)₂',
      iupac_name: '(Propan-2-yl)benzène',
    },
    reward_na: 5,
    difficulty_tier: 4,
  },
  {
    slug: 'mesitylene',
    name_fr: 'Mésitylène',
    name_en: 'Mesitylene',
    graph: skeletonWithH(
      ['C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C'],
      [[0, 1], [1, 2], [1, 8], [2, 3], [3, 4], [3, 5], [5, 6], [6, 7], [6, 8]],
      [3, 0, 1, 0, 3, 1, 0, 3, 1]
    ),
    fun_description_fr:
      'Un benzène symétrique étoilé de 3 méthyles (1,3,5), utilisé comme solvant et étalon interne en spectroscopie RMN.',
    academic: {
      geometry: 'Cycle benzénique symétrique (D3h)',
      polarity: 'Apolaire',
      chemical_family: 'Hydrocarbure aromatique',
      bonds_summary: 'Benzène + 3 méthyles (1,3,5)',
      iupac_name: '1,3,5-Triméthylbenzène',
    },
    reward_na: 5,
    difficulty_tier: 4,
  },
  {
    slug: 'durene',
    name_fr: 'Durène',
    name_en: 'Durene',
    graph: skeletonWithH(
      ['C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C'],
      [[0, 1], [1, 2], [1, 8], [2, 3], [3, 4], [3, 5], [5, 6], [5, 7], [7, 8], [8, 9]],
      [3, 0, 1, 0, 3, 0, 3, 1, 0, 3]
    ),
    fun_description_fr:
      'Sa haute symétrie lui permet de cristalliser en solide dès 79 °C ; son oxydation donne des polyimides (Kapton) résistant au vide spatial !',
    academic: {
      geometry: 'Cycle benzénique symétrique (D2h)',
      polarity: 'Apolaire',
      chemical_family: 'Hydrocarbure aromatique',
      bonds_summary: 'Benzène + 4 méthyles (1,2,4,5)',
      iupac_name: '1,2,4,5-Tétraméthylbenzène',
    },
    reward_na: 5,
    difficulty_tier: 4,
  },
  {
    slug: 'p-cymene',
    name_fr: 'Para-cymène',
    name_en: 'p-Cymene',
    graph: skeletonWithH(
      ['C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C'],
      [[0, 1], [1, 2], [1, 9], [2, 3], [3, 4], [4, 5], [4, 8], [5, 6], [5, 7], [8, 9]],
      [3, 0, 1, 1, 0, 1, 3, 3, 1, 1]
    ),
    fun_description_fr:
      'Hydrocarbure aromatique naturel qui parfume les graines de cumin et les feuilles de thym !',
    academic: {
      geometry: 'Benzène para-disubstitué plan',
      polarity: 'Apolaire',
      chemical_family: 'Monoterpène aromatique',
      bonds_summary: 'Benzène + méthyle + isopropyle (1,4)',
      iupac_name: '1-Méthyl-4-(propan-2-yl)benzène',
    },
    reward_na: 5,
    difficulty_tier: 4,
  },
  {
    slug: 'biphenyl',
    name_fr: 'Biphényle',
    name_en: 'Biphenyl',
    graph: skeletonWithH(
      ['C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C'],
      [
        [0, 1], [0, 11], [1, 2], [2, 3], [3, 4], [3, 10], [4, 5], [4, 9],
        [5, 6], [6, 7], [7, 8], [8, 9], [10, 11],
      ],
      [1, 1, 1, 0, 0, 1, 1, 1, 1, 1, 1, 1]
    ),
    fun_description_fr:
      'Deux cycles benzéniques reliés par une simple liaison : base de la chimie des cristaux liquides de nos anciens écrans LCD !',
    academic: {
      geometry: 'Deux cycles benzéniques vrillés (~44°)',
      polarity: 'Apolaire',
      chemical_family: 'Hydrocarbure aromatique',
      bonds_summary: '2 cycles benzéniques reliés par C–C',
      iupac_name: '1,1’-Biphényle',
    },
    reward_na: 5,
    difficulty_tier: 4,
  },
  {
    slug: 'diphenylmethane',
    name_fr: 'Diphénylméthane',
    name_en: 'Diphenylmethane',
    graph: skeletonWithH(
      ['C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C'],
      [
        [0, 1], [0, 12], [1, 2], [2, 3], [3, 4], [3, 11], [4, 5], [5, 6],
        [5, 10], [6, 7], [7, 8], [8, 9], [9, 10], [11, 12],
      ],
      [1, 1, 1, 0, 2, 0, 1, 1, 1, 1, 1, 1, 1]
    ),
    fun_description_fr:
      'Deux noyaux benzéniques articulés autour d’un pont –CH₂– : son odeur de géranium parfume les savons et détergents.',
    academic: {
      geometry: 'Pont tétraédrique CH₂ entre 2 phényles',
      polarity: 'Apolaire',
      chemical_family: 'Hydrocarbure aromatique',
      bonds_summary: '2 benzènes + 2 liaisons C–CH₂',
      iupac_name: 'Diphénylméthane',
    },
    reward_na: 5,
    difficulty_tier: 4,
  },
  {
    slug: 'triphenylmethane',
    name_fr: 'Triphénylméthane',
    name_en: 'Triphenylmethane',
    graph: skeletonWithH(
      ['C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C'],
      [
        [0, 1], [0, 18], [1, 2], [2, 3], [3, 4], [3, 17], [4, 5], [4, 11],
        [5, 6], [5, 10], [6, 7], [7, 8], [8, 9], [9, 10], [11, 12], [11, 16],
        [12, 13], [13, 14], [14, 15], [15, 16], [17, 18],
      ],
      [1, 1, 1, 0, 1, 0, 1, 1, 1, 1, 1, 0, 1, 1, 1, 1, 1, 1, 1]
    ),
    fun_description_fr:
      'Une hélice à trois pales de benzène qui forme la charpente de colorants mythiques comme le vert de malachite et la phénolphtaléine !',
    academic: {
      geometry: 'Hélice à 3 cycles phényles sur un C central',
      polarity: 'Apolaire',
      chemical_family: 'Hydrocarbure polyaromatique',
      bonds_summary: '3 benzènes sur un carbone CH',
      iupac_name: 'Triphénylméthane',
    },
    reward_na: 8,
    difficulty_tier: 5,
  },
  {
    slug: 'stilbene',
    name_fr: 'Stilbène',
    name_en: 'Stilbene',
    graph: skeletonWithH(
      ['C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C'],
      [
        [0, 1], [0, 13], [1, 2], [2, 3], [3, 4], [3, 12], [4, 5], [5, 6],
        [6, 7], [6, 11], [7, 8], [8, 9], [9, 10], [10, 11], [12, 13],
      ],
      [1, 1, 1, 0, 1, 1, 0, 1, 1, 1, 1, 1, 1, 1]
    ),
    fun_description_fr:
      'Son nom vient du grec « stilbein » (briller) : il fluoresce intensément en bleu et forme le squelette du resvératrol !',
    academic: {
      geometry: 'Système conjugué plan (forme E)',
      polarity: 'Apolaire',
      chemical_family: 'Diaryléthène conjugué',
      bonds_summary: '2 benzènes reliés par –CH=CH–',
      iupac_name: '1,2-Diphényléthène',
    },
    reward_na: 5,
    difficulty_tier: 4,
    auto_unlock_isomers: [
      {
        name_fr: '(E)-Stilbène (trans) & (Z)-Stilbène (cis)',
        type: 'stereoisomer',
        note_fr: 'Photo-isomérisation réversible sous lumière UV.',
      },
    ],
  },
  {
    slug: 'tolane',
    name_fr: 'Tolane (Diphénylacétylène)',
    name_en: 'Diphenylacetylene (Tolane)',
    graph: skeletonWithH(
      ['C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C'],
      [
        [0, 1], [0, 13], [1, 2], [2, 3], [3, 4], [3, 12], [4, 5], [5, 6],
        [6, 7], [6, 11], [7, 8], [8, 9], [9, 10], [10, 11], [12, 13],
      ],
      [1, 1, 1, 0, 0, 0, 0, 1, 1, 1, 1, 1, 1, 1]
    ),
    fun_description_fr:
      'Deux cycles benzéniques maintenus parfaitement alignés par une tige rigide à triple liaison –C≡C– : une brique phare de l’électronique moléculaire !',
    academic: {
      geometry: 'Planaire avec axe central linéaire C≡C',
      polarity: 'Apolaire',
      chemical_family: 'Diarylalcyne',
      bonds_summary: '2 benzènes reliés par –C≡C–',
      iupac_name: '1,2-Diphényléthyne',
    },
    reward_na: 5,
    difficulty_tier: 4,
  },
  {
    slug: 'tetralin',
    name_fr: 'Tétraline',
    name_en: 'Tetralin',
    graph: skeletonWithH(
      ['C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C'],
      [[0, 1], [0, 5], [1, 2], [2, 3], [3, 4], [3, 9], [4, 5], [4, 6], [6, 7], [7, 8], [8, 9]],
      [1, 1, 1, 0, 0, 1, 2, 2, 2, 2]
    ),
    fun_description_fr:
      'Mi-benzène, mi-cyclohexane : c’est un naphtalène dont un seul des deux cycles a été hydrogéné !',
    academic: {
      geometry: 'Cycle benzénique plan + cycle demi-chaise',
      polarity: 'Apolaire',
      chemical_family: 'Hydrocarbure benzocyclique',
      bonds_summary: 'Benzène fusionné à un cycle C₄ saturé',
      iupac_name: '1,2,3,4-Tétrahydronaphtalène',
    },
    reward_na: 5,
    difficulty_tier: 4,
  },
  {
    slug: 'indene',
    name_fr: 'Indène',
    name_en: 'Indene',
    graph: skeletonWithH(
      ['C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C'],
      [[0, 1], [0, 5], [1, 2], [2, 3], [3, 4], [3, 8], [4, 5], [4, 6], [6, 7], [7, 8]],
      [1, 1, 1, 0, 0, 1, 1, 1, 2]
    ),
    fun_description_fr:
      'Un cycle benzénique soudé à un cyclopentène : cousin hydrocarboné de l’indole utilisé dans les résines et catalyseurs métallocènes.',
    academic: {
      geometry: 'Bicyclique quasi plan (6+5)',
      polarity: 'Faiblement polaire',
      chemical_family: 'Hydrocarbure bicyclique',
      bonds_summary: 'Benzène fusionné à un cyclopentène',
      iupac_name: '1H-Indène',
    },
    reward_na: 5,
    difficulty_tier: 4,
  },
  {
    slug: 'indane',
    name_fr: 'Indane',
    name_en: 'Indane',
    graph: skeletonWithH(
      ['C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C'],
      [[0, 1], [0, 5], [1, 2], [2, 3], [3, 4], [3, 8], [4, 5], [4, 6], [6, 7], [7, 8]],
      [1, 1, 1, 0, 0, 1, 2, 2, 2]
    ),
    fun_description_fr:
      'Version saturée de l’indène (benzène + cyclopentane), naturellement présente dans le goudron de houille et le pétrole.',
    academic: {
      geometry: 'Benzène plan + cycle à 5 en enveloppe',
      polarity: 'Apolaire',
      chemical_family: 'Hydrocarbure bicyclique',
      bonds_summary: 'Benzène fusionné à un cyclopentane',
      iupac_name: '2,3-Dihydro-1H-indène',
    },
    reward_na: 5,
    difficulty_tier: 4,
  },
  {
    slug: 'azulene',
    name_fr: 'Azulène',
    name_en: 'Azulene',
    graph: skeletonWithH(
      ['C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C'],
      [[0, 1], [0, 9], [1, 2], [2, 3], [3, 4], [3, 7], [4, 5], [5, 6], [6, 7], [7, 8], [8, 9]],
      [1, 1, 1, 0, 1, 1, 1, 0, 1, 1]
    ),
    fun_description_fr:
      'L’isomère bleu roi spectaculaire du naphtalène ! Sa fusion inhabituelle 7+5 crée un dipôle naturel malgré l’absence d’hétéroatome !',
    academic: {
      geometry: 'Bicyclique aromatique plan (7+5, 10 π)',
      polarity: 'Modérément polaire (1,08 D)',
      chemical_family: 'Hydrocarbure aromatique non-benzénoïde',
      bonds_summary: 'Heptagone et pentagone fusionnés conjugués',
      iupac_name: 'Azulène',
    },
    reward_na: 5,
    difficulty_tier: 4,
  },
  {
    slug: 'anthracene',
    name_fr: 'Anthracène',
    name_en: 'Anthracene',
    graph: skeletonWithH(
      ['C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C'],
      [
        [0, 1], [0, 13], [1, 2], [2, 3], [3, 4], [3, 12], [4, 5], [5, 6],
        [5, 10], [6, 7], [7, 8], [8, 9], [9, 10], [10, 11], [11, 12], [12, 13],
      ],
      [1, 1, 1, 0, 1, 0, 1, 1, 1, 1, 0, 1, 0, 1]
    ),
    fun_description_fr:
      'Trois hexagones aromatiques alignés qui émettent une vive fluorescence bleue sous UV et servent de détecteur de particules !',
    academic: {
      geometry: 'Tricyclique linéaire plan (14 π)',
      polarity: 'Apolaire',
      chemical_family: 'Hydrocarbure aromatique polycyclique (HAP)',
      bonds_summary: '3 cycles benzéniques fusionnés en ligne',
      iupac_name: 'Anthracène',
    },
    reward_na: 5,
    difficulty_tier: 4,
  },
  {
    slug: 'phenanthrene',
    name_fr: 'Phénanthrène',
    name_en: 'Phenanthrene',
    graph: skeletonWithH(
      ['C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C'],
      [
        [0, 1], [0, 5], [1, 2], [2, 3], [3, 4], [3, 13], [4, 5], [4, 6],
        [6, 7], [7, 8], [8, 9], [8, 13], [9, 10], [10, 11], [11, 12], [12, 13],
      ],
      [1, 1, 1, 0, 0, 1, 1, 1, 0, 1, 1, 1, 1, 0]
    ),
    fun_description_fr:
      'L’isomère coudé de l’anthracène : encore plus stable que lui, il forme la charpente de base de la morphine et des stéroïdes !',
    academic: {
      geometry: 'Tricyclique coudé plan (14 π)',
      polarity: 'Apolaire',
      chemical_family: 'Hydrocarbure aromatique polycyclique (HAP)',
      bonds_summary: '3 cycles benzéniques fusionnés en angle',
      iupac_name: 'Phénanthrène',
    },
    reward_na: 5,
    difficulty_tier: 4,
  },
  {
    slug: 'fluorene',
    name_fr: 'Fluorène',
    name_en: 'Fluorene',
    graph: skeletonWithH(
      ['C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C'],
      [
        [0, 1], [0, 5], [1, 2], [2, 3], [3, 4], [3, 12], [4, 5], [4, 6],
        [6, 7], [7, 8], [7, 12], [8, 9], [9, 10], [10, 11], [11, 12],
      ],
      [1, 1, 1, 0, 0, 1, 2, 0, 1, 1, 1, 1, 0]
    ),
    fun_description_fr:
      'Son nom vient de sa belle fluorescence violette ! Ses dérivés (polyfluorènes) créent la lumière bleue des écrans OLED.',
    academic: {
      geometry: 'Tricyclique plan (6–5–6)',
      polarity: 'Apolaire',
      chemical_family: 'Hydrocarbure polycyclique',
      bonds_summary: '2 benzènes pontés par C–C et –CH₂–',
      iupac_name: '9H-Fluorène',
    },
    reward_na: 5,
    difficulty_tier: 4,
  },
  {
    slug: 'acenaphthene',
    name_fr: 'Acénaphtène',
    name_en: 'Acenaphthene',
    graph: skeletonWithH(
      ['C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C'],
      [
        [0, 1], [0, 9], [1, 2], [2, 3], [2, 7], [3, 4], [4, 5], [5, 6],
        [6, 7], [6, 11], [7, 8], [8, 9], [8, 10], [10, 11],
      ],
      [1, 1, 0, 1, 1, 1, 0, 0, 0, 1, 2, 2]
    ),
    fun_description_fr:
      'Un naphtalène surmonté d’un pont éthylène formant un cycle à 5 : utilisé pour synthétiser colorants fluorescents et résines.',
    academic: {
      geometry: 'Tricyclique quasi plan (6–6–5)',
      polarity: 'Apolaire',
      chemical_family: 'Hydrocarbure aromatique polycyclique (HAP)',
      bonds_summary: 'Naphtalène + pont –CH₂–CH₂–',
      iupac_name: '1,2-Dihydroacénaphtylène',
    },
    reward_na: 5,
    difficulty_tier: 4,
  },
  {
    slug: 'pyrene',
    name_fr: 'Pyrène',
    name_en: 'Pyrene',
    graph: skeletonWithH(
      ['C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C'],
      [
        [0, 1], [0, 13], [1, 2], [2, 3], [2, 14], [3, 4], [4, 5], [5, 6],
        [5, 15], [6, 7], [7, 8], [8, 9], [9, 10], [9, 15], [10, 11], [11, 12],
        [12, 13], [12, 14], [14, 15],
      ],
      [1, 1, 0, 1, 1, 0, 1, 1, 1, 0, 1, 1, 0, 1, 0, 0]
    ),
    fun_description_fr:
      'Quatre hexagones soudés en losange : une sonde fluorescente ultra-sensible qui change de spectre selon la polarité de son environnement !',
    academic: {
      geometry: 'Tétracyclique compact plan (16 π)',
      polarity: 'Apolaire',
      chemical_family: 'Hydrocarbure aromatique polycyclique (HAP)',
      bonds_summary: '4 cycles benzéniques péri-condensés',
      iupac_name: 'Pyrène',
    },
    reward_na: 5,
    difficulty_tier: 4,
  },
  {
    slug: 'fluoranthene',
    name_fr: 'Fluoranthène',
    name_en: 'Fluoranthene',
    graph: skeletonWithH(
      ['C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C'],
      [
        [0, 1], [0, 5], [1, 2], [2, 3], [3, 4], [3, 14], [4, 5], [4, 6],
        [6, 7], [6, 15], [7, 8], [8, 9], [9, 10], [10, 11], [10, 15], [11, 12],
        [12, 13], [13, 14], [14, 15],
      ],
      [1, 1, 1, 0, 0, 1, 0, 1, 1, 1, 0, 1, 1, 1, 0, 0]
    ),
    fun_description_fr:
      'Isomère du pyrène où un naphtalène et un benzène s’assemblent autour d’un pentagone central : un HAP non-alternant très étudié !',
    academic: {
      geometry: 'Tétracyclique plan (6–6–5–6)',
      polarity: 'Apolaire',
      chemical_family: 'Hydrocarbure aromatique polycyclique (HAP)',
      bonds_summary: 'Naphtalène + benzène reliés par un cycle 5',
      iupac_name: 'Fluoranthène',
    },
    reward_na: 5,
    difficulty_tier: 4,
  },
  {
    slug: 'chrysene',
    name_fr: 'Chrysène',
    name_en: 'Chrysene',
    graph: skeletonWithH(
      ['C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C'],
      [
        [0, 1], [0, 5], [1, 2], [2, 3], [3, 4], [3, 9], [4, 5], [4, 6],
        [6, 7], [7, 8], [8, 9], [8, 17], [9, 10], [10, 11], [11, 12], [12, 13],
        [12, 17], [13, 14], [14, 15], [15, 16], [16, 17],
      ],
      [1, 1, 1, 0, 0, 1, 1, 1, 0, 0, 1, 1, 0, 1, 1, 1, 1, 0]
    ),
    fun_description_fr:
      'Quatre cycles aromatiques en zigzag dont le nom vient du grec « khrysos » (or) à cause des cristaux dorés impurs de sa découverte.',
    academic: {
      geometry: 'Tétracyclique en zigzag plan (18 π)',
      polarity: 'Apolaire',
      chemical_family: 'Hydrocarbure aromatique polycyclique (HAP)',
      bonds_summary: '4 cycles benzéniques fusionnés en escalier',
      iupac_name: 'Chrysène',
    },
    reward_na: 8,
    difficulty_tier: 5,
  },
  {
    slug: 'tetracene',
    name_fr: 'Tétracène (Naphtacène)',
    name_en: 'Tetracene',
    graph: skeletonWithH(
      ['C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C'],
      [
        [0, 1], [0, 17], [1, 2], [2, 3], [3, 4], [3, 16], [4, 5], [5, 6],
        [5, 14], [6, 7], [7, 8], [7, 12], [8, 9], [9, 10], [10, 11], [11, 12],
        [12, 13], [13, 14], [14, 15], [15, 16], [16, 17],
      ],
      [1, 1, 1, 0, 1, 0, 1, 0, 1, 1, 1, 1, 0, 1, 0, 1, 0, 1]
    ),
    fun_description_fr:
      'Quatre hexagones alignés d’un bel orange vif : un semi-conducteur organique utilisé dans les transistors souples et cellules solaires !',
    academic: {
      geometry: 'Tétracyclique linéaire plan (18 π)',
      polarity: 'Apolaire',
      chemical_family: 'Acène / Semi-conducteur organique',
      bonds_summary: '4 cycles benzéniques fusionnés en ligne',
      iupac_name: 'Tétracène',
    },
    reward_na: 8,
    difficulty_tier: 5,
  },
  {
    slug: 'pentacene',
    name_fr: 'Pentacène',
    name_en: 'Pentacene',
    graph: skeletonWithH(
      ['C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C'],
      [
        [0, 1], [0, 21], [1, 2], [2, 3], [3, 4], [3, 20], [4, 5], [5, 6],
        [5, 18], [6, 7], [7, 8], [7, 16], [8, 9], [9, 10], [9, 14], [10, 11],
        [11, 12], [12, 13], [13, 14], [14, 15], [15, 16], [16, 17], [17, 18], [18, 19],
        [19, 20], [20, 21],
      ],
      [1, 1, 1, 0, 1, 0, 1, 0, 1, 0, 1, 1, 1, 1, 0, 1, 0, 1, 0, 1, 0, 1]
    ),
    fun_description_fr:
      'Célèbre pour être la toute première molécule dont les liaisons atomiques individuelles ont été photographiées au microscope AFM en 2009 !',
    academic: {
      geometry: 'Pentacyclique linéaire plan (22 π)',
      polarity: 'Apolaire',
      chemical_family: 'Acène / Semi-conducteur organique',
      bonds_summary: '5 cycles benzéniques fusionnés en ligne',
      iupac_name: 'Pentacène',
    },
    reward_na: 8,
    difficulty_tier: 5,
  },
  {
    slug: 'benzo-a-pyrene',
    name_fr: 'Benzo[a]pyrène',
    name_en: 'Benzo[a]pyrene',
    graph: skeletonWithH(
      ['C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C'],
      [
        [0, 1], [0, 5], [1, 2], [2, 3], [3, 4], [3, 17], [4, 5], [4, 6],
        [6, 7], [7, 8], [7, 18], [8, 9], [9, 10], [10, 11], [10, 19], [11, 12],
        [12, 13], [13, 14], [14, 15], [14, 19], [15, 16], [16, 17], [17, 18], [18, 19],
      ],
      [1, 1, 1, 0, 0, 1, 1, 0, 1, 1, 0, 1, 1, 1, 0, 1, 1, 0, 0, 0]
    ),
    fun_description_fr:
      'Le HAP cancérogène de référence issu des combustions incomplètes (fumée de tabac, suies) : son métabolite s’intercale directement dans l’ADN.',
    academic: {
      geometry: 'Pentacyclique plan (20 π)',
      polarity: 'Apolaire',
      chemical_family: 'Hydrocarbure aromatique polycyclique (HAP)',
      bonds_summary: 'Pyrène fusionné à un 5e cycle benzénique',
      iupac_name: 'Benzo[a]pyrène',
    },
    reward_na: 8,
    difficulty_tier: 5,
  },
  {
    slug: 'coronene',
    name_fr: 'Coronène',
    name_en: 'Coronene',
    graph: skeletonWithH(
      ['C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C'],
      [
        [0, 1], [0, 17], [1, 2], [2, 3], [2, 19], [3, 4], [4, 5], [5, 6],
        [5, 20], [6, 7], [7, 8], [8, 9], [8, 21], [9, 10], [10, 11], [11, 12],
        [11, 22], [12, 13], [13, 14], [14, 15], [14, 23], [15, 16], [16, 17], [17, 18],
        [18, 19], [18, 23], [19, 20], [20, 21], [21, 22], [22, 23],
      ],
      [1, 1, 0, 1, 1, 0, 1, 1, 0, 1, 1, 0, 1, 1, 0, 1, 1, 0, 0, 0, 0, 0, 0, 0]
    ),
    fun_description_fr:
      'Une couronne parfaite de 6 hexagones autour d’un 7e central : un véritable nano-flocon de graphène surnommé « superbenzène » !',
    academic: {
      geometry: 'Heptacyclique plan symétrique (D6h)',
      polarity: 'Apolaire',
      chemical_family: 'Hydrocarbure aromatique polycyclique (HAP)',
      bonds_summary: '7 cycles benzéniques en rosace (24 C)',
      iupac_name: 'Coronène',
    },
    reward_na: 8,
    difficulty_tier: 5,
  },
  {
    slug: 'buckminsterfullerene',
    name_fr: 'Buckminsterfullerène (C₆₀)',
    name_en: 'Buckminsterfullerene (C60)',
    formulaOverride: 'C60',
    graph: skeletonWithH(
      ['C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C'],
      [
        [0, 1], [0, 4], [0, 8], [1, 2], [1, 11], [2, 3], [2, 14], [3, 4],
        [3, 17], [4, 5], [5, 6], [5, 19], [6, 7], [6, 21], [7, 8], [7, 24],
        [8, 9], [9, 10], [9, 25], [10, 11], [10, 28], [11, 12], [12, 13], [12, 29],
        [13, 14], [13, 32], [14, 15], [15, 16], [15, 33], [16, 17], [16, 36], [17, 18],
        [18, 19], [18, 37], [19, 20], [20, 21], [20, 39], [21, 22], [22, 23], [22, 41],
        [23, 24], [23, 43], [24, 25], [25, 26], [26, 27], [26, 44], [27, 28], [27, 46],
        [28, 29], [29, 30], [30, 31], [30, 47], [31, 32], [31, 49], [32, 33], [33, 34],
        [34, 35], [34, 50], [35, 36], [35, 52], [36, 37], [37, 38], [38, 39], [38, 53],
        [39, 40], [40, 41], [40, 54], [41, 42], [42, 43], [42, 56], [43, 44], [44, 45],
        [45, 46], [45, 57], [46, 47], [47, 48], [48, 49], [48, 58], [49, 50], [50, 51],
        [51, 52], [51, 59], [52, 53], [53, 54], [54, 55], [55, 56], [55, 59], [56, 57],
        [57, 58], [58, 59],
      ]
    ),
    fun_description_fr:
      'Un ballon de football nanométrique à 12 pentagones et 20 hexagones de carbone pur (Prix Nobel de chimie 1996) !',
    academic: {
      geometry: 'Icosaèdre tronqué sphérique (Ih)',
      polarity: 'Apolaire',
      chemical_family: 'Allotrope du carbone / Fullerène',
      bonds_summary: '90 liaisons C–C conjuguées (12 pentagones, 20 hexagones)',
      iupac_name: '(C₆₀-Ih)[5,6]fullerène',
    },
    reward_na: 8,
    difficulty_tier: 5,
  },
  {
    slug: 'fullerene-c70',
    name_fr: 'Fullerène C₇₀',
    name_en: 'Fullerene C70',
    formulaOverride: 'C70',
    graph: skeletonWithH(
      ['C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C'],
      [
        [0, 1], [0, 4], [0, 5], [1, 2], [1, 6], [2, 3], [2, 7], [3, 4],
        [3, 8], [4, 9], [5, 10], [5, 11], [6, 12], [6, 13], [7, 14], [7, 15],
        [8, 16], [8, 17], [9, 18], [9, 19], [10, 19], [10, 20], [11, 12], [11, 21],
        [12, 22], [13, 14], [13, 23], [14, 24], [15, 16], [15, 25], [16, 26], [17, 18],
        [17, 27], [18, 28], [19, 29], [20, 21], [20, 30], [21, 31], [22, 23], [22, 32],
        [23, 33], [24, 25], [24, 34], [25, 35], [26, 27], [26, 36], [27, 37], [28, 29],
        [28, 38], [29, 39], [30, 39], [30, 40], [31, 32], [31, 41], [32, 42], [33, 34],
        [33, 43], [34, 44], [35, 36], [35, 45], [36, 46], [37, 38], [37, 47], [38, 48],
        [39, 49], [40, 41], [40, 50], [41, 51], [42, 43], [42, 52], [43, 53], [44, 45],
        [44, 54], [45, 55], [46, 47], [46, 56], [47, 57], [48, 49], [48, 58], [49, 59],
        [50, 59], [50, 60], [51, 52], [51, 60], [52, 61], [53, 54], [53, 61], [54, 62],
        [55, 56], [55, 62], [56, 63], [57, 58], [57, 63], [58, 64], [59, 64], [60, 65],
        [61, 66], [62, 67], [63, 68], [64, 69], [65, 66], [65, 69], [66, 67], [67, 68],
        [68, 69],
      ]
    ),
    fun_description_fr:
      'Le cousin ovale du C₆₀ en forme de ballon de rugby ! Il contient une ceinture supplémentaire de 10 carbones et absorbe fortement la lumière visible.',
    academic: {
      geometry: 'Ellipsoïde symétrique (D5h)',
      polarity: 'Apolaire',
      chemical_family: 'Allotrope du carbone / Fullerène',
      bonds_summary: '105 liaisons C–C conjuguées (12 pentagones, 25 hexagones)',
      iupac_name: '(C₇₀-D5h(6))[5,6]fullerène',
    },
    reward_na: 8,
    difficulty_tier: 5,
  },
  {
    slug: 'limonene',
    name_fr: 'Limonène',
    name_en: 'Limonene',
    graph: skeletonWithH(
      ['C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C'],
      [[0, 1], [1, 2], [1, 9], [2, 3], [3, 4], [4, 5], [4, 8], [5, 6], [5, 7], [8, 9]],
      [3, 0, 1, 2, 1, 0, 2, 3, 2, 2]
    ),
    fun_description_fr:
      'Le parfum frais des zestes d’orange et de citron ! Un dégraissant naturel écologique célèbre pour sa chiralité olfactive.',
    academic: {
      geometry: 'Cycle cyclohexène chiral + isopropényle',
      polarity: 'Apolaire',
      chemical_family: 'Monoterpène cyclique',
      bonds_summary: '2 C=C, 8 C–C et 16 C–H',
      iupac_name: '1-Méthyl-4-(prop-1-én-2-yl)cyclohex-1-ène',
    },
    reward_na: 5,
    difficulty_tier: 4,
    auto_unlock_isomers: [
      {
        name_fr: '(R)-(+)-Limonène & (S)-(−)-Limonène',
        type: 'stereoisomer',
        note_fr: 'L’énantiomère (R) sent l’orange douce ; le (S) évoque plutôt le pin et la térébenthine.',
      },
    ],
  },
  {
    slug: 'alpha-pinene',
    name_fr: 'Alpha-pinène',
    name_en: 'Alpha-pinene',
    graph: skeletonWithH(
      ['C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C'],
      [[0, 1], [1, 2], [1, 6], [2, 3], [3, 4], [4, 5], [4, 7], [5, 6], [6, 7], [7, 8], [7, 9]],
      [3, 0, 1, 2, 1, 2, 1, 0, 3, 3]
    ),
    fun_description_fr:
      'L’odeur vivifiante des forêts de pins et de sapins ! Principal constituant de l’essence de térébenthine.',
    academic: {
      geometry: 'Bicyclique (cycle 6 + cycle 4 tendu)',
      polarity: 'Apolaire',
      chemical_family: 'Monoterpène bicyclique',
      bonds_summary: '1 C=C intracyclique, 10 C–C et 16 C–H',
      iupac_name: '2,6,6-Triméthylbicyclo[3.1.1]hept-2-ène',
    },
    reward_na: 5,
    difficulty_tier: 4,
  },
  {
    slug: 'beta-pinene',
    name_fr: 'Bêta-pinène',
    name_en: 'Beta-pinene',
    graph: skeletonWithH(
      ['C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C'],
      [[0, 1], [1, 2], [1, 6], [2, 3], [3, 4], [4, 5], [4, 7], [5, 6], [6, 7], [7, 8], [7, 9]],
      [2, 0, 2, 2, 1, 2, 1, 0, 3, 3]
    ),
    fun_description_fr:
      'Isomère de l’alpha-pinène avec une double liaison exocyclique : il donne leurs notes boisées au romarin, au persil et au pin maritime.',
    academic: {
      geometry: 'Bicyclique (6+4) + double liaison exocyclique',
      polarity: 'Apolaire',
      chemical_family: 'Monoterpène bicyclique',
      bonds_summary: '1 C=C exocyclique, 10 C–C et 16 C–H',
      iupac_name: '6,6-Diméthyl-2-méthylidènebicyclo[3.1.1]heptane',
    },
    reward_na: 5,
    difficulty_tier: 4,
  },
  {
    slug: 'myrcene',
    name_fr: 'Myrcène (β-Myrcène)',
    name_en: 'Myrcene',
    graph: skeletonWithH(
      ['C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C'],
      [[0, 1], [1, 2], [1, 3], [3, 4], [4, 5], [5, 6], [6, 7], [6, 8], [8, 9]],
      [3, 0, 3, 1, 2, 2, 0, 2, 1, 2]
    ),
    fun_description_fr:
      'Terpène acyclique parfumé du houblon, de la mangue et de la verveine : une brique industrielle clé de la parfumerie !',
    academic: {
      geometry: 'Chaîne acyclique + diène conjugué plan',
      polarity: 'Apolaire',
      chemical_family: 'Monoterpène acyclique',
      bonds_summary: '3 C=C, 6 C–C et 16 C–H',
      iupac_name: '7-Méthyl-3-méthylidèneocta-1,6-diène',
    },
    reward_na: 5,
    difficulty_tier: 4,
  },
  {
    slug: 'camphene',
    name_fr: 'Camphène',
    name_en: 'Camphene',
    graph: skeletonWithH(
      ['C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C'],
      [[0, 1], [1, 2], [1, 7], [2, 3], [2, 6], [3, 4], [4, 5], [5, 6], [5, 7], [7, 8], [7, 9]],
      [2, 0, 1, 2, 2, 1, 2, 0, 3, 3]
    ),
    fun_description_fr:
      'Un terpène bicyclique solide à l’odeur boisée de sapin et de camphre, intermédiaire clé de la synthèse du camphre à partir du pin !',
    academic: {
      geometry: 'Squelette norbornane + =CH₂ exocyclique',
      polarity: 'Apolaire',
      chemical_family: 'Monoterpène bicyclique',
      bonds_summary: '1 C=C, 10 C–C et 16 C–H',
      iupac_name: '2,2-Diméthyl-3-méthylidènebicyclo[2.2.1]heptane',
    },
    reward_na: 5,
    difficulty_tier: 4,
  },
  {
    slug: 'alpha-terpinene',
    name_fr: 'Alpha-terpinène',
    name_en: 'Alpha-terpinene',
    graph: skeletonWithH(
      ['C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C'],
      [[0, 1], [1, 2], [1, 9], [2, 3], [3, 4], [4, 5], [4, 8], [5, 6], [5, 7], [8, 9]],
      [3, 0, 1, 1, 0, 1, 3, 3, 2, 2]
    ),
    fun_description_fr:
      'Monoterpène antioxydant à odeur citronnée et épicée présent dans la cardamome, la marjolaine et l’huile d’arbre à thé.',
    academic: {
      geometry: 'Cycle cyclohexa-1,3-diène + méthyle & isopropyle',
      polarity: 'Apolaire',
      chemical_family: 'Monoterpène cyclique',
      bonds_summary: '2 C=C conjuguées, 8 C–C et 16 C–H',
      iupac_name: '1-Méthyl-4-(propan-2-yl)cyclohexa-1,3-diène',
    },
    reward_na: 5,
    difficulty_tier: 4,
  },
  {
    slug: 'caryophyllene',
    name_fr: 'Bêta-caryophyllène',
    name_en: 'Beta-caryophyllene',
    graph: skeletonWithH(
      ['C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C'],
      [
        [0, 1], [1, 2], [1, 14], [2, 3], [3, 4], [4, 5], [5, 6], [5, 7],
        [7, 8], [7, 12], [8, 9], [9, 10], [9, 11], [9, 12], [12, 13], [13, 14],
      ],
      [3, 0, 1, 2, 2, 0, 2, 1, 2, 0, 3, 3, 1, 2, 2]
    ),
    fun_description_fr:
      'Sesquiterpène épicé du poivre noir et du clou de girofle possédant un très rare cycle à 9 carbones soudé à un carré à 4 carbones !',
    academic: {
      geometry: 'Bicyclique rare (cycle 9 + cycle 4)',
      polarity: 'Apolaire',
      chemical_family: 'Sesquiterpène bicyclique',
      bonds_summary: '2 C=C, 14 C–C et 24 C–H',
      iupac_name: '(1R,4E,9S)-4,11,11-Triméthyl-8-méthylidènebicyclo[7.2.0]undéc-4-ène',
    },
    reward_na: 8,
    difficulty_tier: 5,
  },
  {
    slug: 'humulene',
    name_fr: 'Alpha-humulène',
    name_en: 'Alpha-humulene',
    graph: skeletonWithH(
      ['C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C'],
      [
        [0, 1], [0, 14], [1, 2], [1, 3], [3, 4], [4, 5], [5, 6], [6, 7],
        [6, 8], [6, 9], [9, 10], [10, 11], [11, 12], [11, 13], [13, 14],
      ],
      [1, 0, 3, 2, 1, 1, 0, 3, 3, 2, 1, 0, 3, 2, 2]
    ),
    fun_description_fr:
      'Un grand anneau souple à 11 carbones qui donne son arôme floral et boisé caractéristique aux fleurs de houblon (Humulus lupulus) !',
    academic: {
      geometry: 'Macrocycle à 11 carbones (3 C=C trans)',
      polarity: 'Apolaire',
      chemical_family: 'Sesquiterpène monocyclique',
      bonds_summary: '3 C=C, 12 C–C et 24 C–H',
      iupac_name: '(1E,4E,8E)-2,6,6,9-Tétraméthylcycloundéca-1,4,8-triène',
    },
    reward_na: 8,
    difficulty_tier: 5,
  },
  {
    slug: 'beta-farnesene',
    name_fr: 'Bêta-farnésène',
    name_en: 'Beta-farnesene',
    graph: skeletonWithH(
      ['C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C'],
      [
        [0, 1], [1, 2], [1, 3], [3, 4], [4, 5], [5, 6], [6, 7], [6, 8],
        [8, 9], [9, 10], [10, 11], [11, 12], [11, 13], [13, 14],
      ],
      [3, 0, 3, 1, 2, 2, 0, 3, 1, 2, 2, 0, 2, 1, 2]
    ),
    fun_description_fr:
      'Le parfum vert de la peau de pomme… qui sert aussi de phéromone d’alarme aux pucerons pour avertir leurs voisins d’un danger !',
    academic: {
      geometry: 'Chaîne acyclique ramifiée (3 unités isoprène)',
      polarity: 'Apolaire',
      chemical_family: 'Sesquiterpène acyclique',
      bonds_summary: '4 C=C, 10 C–C et 24 C–H',
      iupac_name: '(6E)-7,11-Diméthyl-3-méthylidènedodéca-1,6,10-triène',
    },
    reward_na: 5,
    difficulty_tier: 4,
  },
  {
    slug: 'squalene',
    name_fr: 'Squalène',
    name_en: 'Squalene',
    graph: skeletonWithH(
      ['C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C'],
      [
        [0, 1], [1, 2], [1, 3], [3, 4], [4, 5], [5, 6], [6, 7], [6, 8],
        [8, 9], [9, 10], [10, 11], [11, 12], [11, 13], [13, 14], [14, 15], [15, 16],
        [16, 17], [17, 18], [17, 19], [19, 20], [20, 21], [21, 22], [22, 23], [22, 24],
        [24, 25], [25, 26], [26, 27], [27, 28], [27, 29],
      ],
      [3, 0, 3, 1, 2, 2, 0, 3, 1, 2, 2, 0, 3, 1, 2, 2, 1, 0, 3, 2, 2, 1, 0, 3, 2, 2, 1, 0, 3, 3]
    ),
    fun_description_fr:
      'Découvert dans le foie de requin (« Squalus ») et abondant dans l’huile d’olive : ce triterpène se replie en 4 cycles pour former notre cholestérol !',
    academic: {
      geometry: 'Chaîne triterpénique symétrique à 6 doubles liaisons',
      polarity: 'Apolaire',
      chemical_family: 'Triterpène acyclique',
      bonds_summary: '6 C=C, 23 C–C et 50 C–H',
      iupac_name: '(6E,10E,14E,18E)-2,6,10,15,19,23-Hexaméthyltétracosa-2,6,10,14,18,22-hexaène',
    },
    reward_na: 8,
    difficulty_tier: 5,
  },
  {
    slug: 'lycopene',
    name_fr: 'Lycopène',
    name_en: 'Lycopene',
    graph: skeletonWithH(
      ['C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C'],
      [
        [0, 1], [1, 2], [1, 3], [3, 4], [4, 5], [5, 6], [6, 7], [6, 8],
        [8, 9], [9, 10], [10, 11], [11, 12], [11, 13], [13, 14], [14, 15], [15, 16],
        [16, 17], [16, 18], [18, 19], [19, 20], [20, 21], [21, 22], [22, 23], [22, 24],
        [24, 25], [25, 26], [26, 27], [27, 28], [27, 29], [29, 30], [30, 31], [31, 32],
        [32, 33], [32, 34], [34, 35], [35, 36], [36, 37], [37, 38], [37, 39],
      ],
      [3, 0, 3, 1, 2, 2, 0, 3, 1, 1, 1, 0, 3, 1, 1, 1, 0, 3, 1, 1, 1, 1, 0, 3, 1, 1, 1, 0, 3, 1, 1, 1, 0, 3, 2, 2, 1, 0, 3, 3]
    ),
    fun_description_fr:
      'Ses 11 doubles liaisons conjuguées absorbent la lumière bleu-vert et donnent leur rouge éclatant aux tomates mûres et aux pastèques !',
    academic: {
      geometry: 'Longue chaîne conjuguée linéaire plane (40 C)',
      polarity: 'Apolaire',
      chemical_family: 'Caroténoïde / Tétraterpène',
      bonds_summary: '13 C=C (11 conjuguées), 26 C–C et 56 C–H',
      iupac_name: 'ψ,ψ-Carotène',
    },
    reward_na: 8,
    difficulty_tier: 5,
  },
  {
    slug: 'beta-carotene',
    name_fr: 'Bêta-carotène',
    name_en: 'Beta-carotene',
    graph: skeletonWithH(
      ['C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C'],
      [
        [0, 1], [1, 2], [1, 39], [2, 3], [2, 34], [3, 4], [4, 5], [5, 6],
        [5, 7], [7, 8], [8, 9], [9, 10], [10, 11], [10, 12], [12, 13], [13, 14],
        [14, 15], [15, 16], [16, 17], [16, 18], [18, 19], [19, 20], [20, 21], [21, 22],
        [21, 23], [23, 24], [24, 25], [25, 26], [25, 31], [26, 27], [26, 28], [28, 29],
        [29, 30], [30, 31], [31, 32], [31, 33], [34, 35], [34, 36], [34, 37], [37, 38],
        [38, 39],
      ],
      [3, 0, 0, 1, 1, 0, 3, 1, 1, 1, 0, 3, 1, 1, 1, 1, 0, 3, 1, 1, 1, 0, 3, 1, 1, 0, 0, 3, 2, 2, 2, 0, 3, 3, 0, 3, 3, 2, 2, 2]
    ),
    fun_description_fr:
      'Le pigment orange des carottes ! Coupé en deux dans notre organisme, il fournit directement deux molécules de vitamine A pour la vision.',
    academic: {
      geometry: 'Chaîne polyène conjuguée entre 2 cycles β-ionone',
      polarity: 'Apolaire',
      chemical_family: 'Caroténoïde / Provitamine A',
      bonds_summary: '11 C=C conjuguées, 30 C–C et 56 C–H',
      iupac_name: 'β,β-Carotène',
    },
    reward_na: 8,
    difficulty_tier: 5,
  },
  {
    slug: 'alpha-carotene',
    name_fr: 'Alpha-carotène',
    name_en: 'Alpha-carotene',
    graph: skeletonWithH(
      ['C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C'],
      [
        [0, 1], [1, 2], [1, 39], [2, 3], [2, 34], [3, 4], [4, 5], [5, 6],
        [5, 7], [7, 8], [8, 9], [9, 10], [10, 11], [10, 12], [12, 13], [13, 14],
        [14, 15], [15, 16], [16, 17], [16, 18], [18, 19], [19, 20], [20, 21], [21, 22],
        [21, 23], [23, 24], [24, 25], [25, 26], [25, 31], [26, 27], [26, 28], [28, 29],
        [29, 30], [30, 31], [31, 32], [31, 33], [34, 35], [34, 36], [34, 37], [37, 38],
        [38, 39],
      ],
      [3, 0, 0, 1, 1, 0, 3, 1, 1, 1, 0, 3, 1, 1, 1, 1, 0, 3, 1, 1, 1, 0, 3, 1, 1, 1, 0, 3, 1, 2, 2, 0, 3, 3, 0, 3, 3, 2, 2, 2]
    ),
    fun_description_fr:
      'Isomère du bêta-carotène abondant dans les potirons et les carottes : une seule double liaison déplacée dans l’un de ses deux cycles !',
    academic: {
      geometry: 'Polyène conjugué entre 1 cycle β et 1 cycle ε',
      polarity: 'Apolaire',
      chemical_family: 'Caroténoïde / Provitamine A',
      bonds_summary: '11 C=C (10 conjuguées), 30 C–C et 56 C–H',
      iupac_name: '(6’R)-β,ε-Carotène',
    },
    reward_na: 8,
    difficulty_tier: 5,
  },
  {
    slug: 'trichloroethylene',
    name_fr: 'Trichloroéthylène',
    name_en: 'Trichloroethylene',
    graph: skeletonWithH(['Cl', 'C', 'C', 'Cl', 'Cl'], [[0, 1], [1, 2], [2, 3], [2, 4]], [0, 1, 0, 0, 0]),
    fun_description_fr:
      'Solvant chloré ininflammable très efficace jadis utilisé pour dégraisser les pièces métalliques et décaféiner le café.',
    academic: {
      geometry: 'Planaire (angles ~120°)',
      polarity: 'Faiblement polaire',
      chemical_family: 'Halogénoalcène',
      bonds_summary: '1 C=C, 3 C–Cl et 1 C–H',
      iupac_name: '1,1,2-Trichloroéthène',
    },
    reward_na: 2,
    difficulty_tier: 2,
  },
  {
    slug: 'tetrachloroethylene',
    name_fr: 'Tétrachloroéthylène (Perchloroéthylène)',
    name_en: 'Tetrachloroethylene',
    graph: skeletonWithH(['Cl', 'C', 'Cl', 'C', 'Cl', 'Cl'], [[0, 1], [1, 2], [1, 3], [3, 4], [3, 5]]),
    fun_description_fr:
      'Le solvant historique du nettoyage à sec des pressings, parfaitement symétrique et donc apolaire malgré ses 4 chlores !',
    academic: {
      geometry: 'Planaire symétrique (D2h)',
      polarity: 'Apolaire',
      chemical_family: 'Halogénoalcène perchloré',
      bonds_summary: '1 C=C et 4 C–Cl',
      iupac_name: 'Tétrachloroéthène',
    },
    reward_na: 2,
    difficulty_tier: 2,
  },
  {
    slug: 'p-dichlorobenzene',
    name_fr: 'Paradichlorobenzène',
    name_en: '1,4-Dichlorobenzene',
    graph: skeletonWithH(
      ['Cl', 'C', 'C', 'C', 'C', 'Cl', 'C', 'C'],
      [[0, 1], [1, 2], [1, 7], [2, 3], [3, 4], [4, 5], [4, 6], [6, 7]],
      [0, 0, 1, 1, 0, 0, 1, 1]
    ),
    fun_description_fr:
      'Cristaux blancs qui subliment lentement à température ambiante : bien connu dans les blocs désodorisants et anciens antimites.',
    academic: {
      geometry: 'Cycle benzénique symétrique (D2h)',
      polarity: 'Apolaire',
      chemical_family: 'Halogénure d’aryle',
      bonds_summary: 'Cycle benzénique + 2 C–Cl (1,4)',
      iupac_name: '1,4-Dichlorobenzène',
    },
    reward_na: 3,
    difficulty_tier: 3,
  },
  {
    slug: 'freon-12',
    name_fr: 'Fréon-12 (Dichlorodifluorométhane)',
    name_en: 'Dichlorodifluoromethane (Freon-12)',
    graph: skeletonWithH(['F', 'C', 'F', 'Cl', 'Cl'], [[0, 1], [1, 2], [1, 3], [1, 4]]),
    fun_description_fr:
      'Ancien gaz phare des réfrigérateurs et aérosols, banni par le protocole de Montréal (1987) pour sauver la couche d’ozone !',
    academic: {
      geometry: 'Tétraédrique (C2v)',
      polarity: 'Faiblement polaire',
      chemical_family: 'Chlorofluorocarbure (CFC)',
      bonds_summary: '2 C–F et 2 C–Cl',
      iupac_name: 'Dichlorodifluorométhane',
    },
    reward_na: 2,
    difficulty_tier: 2,
  },
  {
    slug: 'pentan-1-ol',
    name_fr: 'Pentan-1-ol',
    name_en: '1-Pentanol',
    graph: skeletonWithH(
      ['C', 'C', 'C', 'C', 'C', 'O'],
      [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5]],
      [3, 2, 2, 2, 2, 1]
    ),
    fun_description_fr:
      'Alcool primaire à 5 carbones qui sert à synthétiser des esters fruités (banane, poire) et comme solvant pour résines.',
    academic: {
      geometry: 'Chaîne zigzag tétraédrique + –OH',
      polarity: 'Polaire',
      chemical_family: 'Alcool primaire',
      bonds_summary: '4 C–C, 1 C–O, 1 O–H et 11 C–H',
      iupac_name: 'Pentan-1-ol',
    },
    reward_na: 3,
    difficulty_tier: 3,
  },
  {
    slug: 'isoamyl-alcohol',
    name_fr: 'Alcool isoamylique',
    name_en: 'Isoamyl alcohol',
    graph: skeletonWithH(
      ['C', 'C', 'C', 'C', 'C', 'O'],
      [[0, 1], [1, 2], [1, 3], [3, 4], [4, 5]],
      [3, 1, 3, 2, 2, 1]
    ),
    fun_description_fr:
      'Produit par les levures de fermentation, c’est le précurseur direct de l’acétate d’isoamyle (arôme de banane) et sert à extraire l’ADN !',
    academic: {
      geometry: 'Chaîne ramifiée tétraédrique + –OH',
      polarity: 'Polaire',
      chemical_family: 'Alcool primaire ramifié',
      bonds_summary: '4 C–C, 1 C–O, 1 O–H et 11 C–H',
      iupac_name: '3-Méthylbutan-1-ol',
    },
    reward_na: 3,
    difficulty_tier: 3,
  },
  {
    slug: 'hexan-1-ol',
    name_fr: 'Hexan-1-ol',
    name_en: '1-Hexanol',
    graph: skeletonWithH(
      ['C', 'C', 'C', 'C', 'C', 'C', 'O'],
      [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6]],
      [3, 2, 2, 2, 2, 2, 1]
    ),
    fun_description_fr:
      'Un alcool gras léger à l’odeur fraîche d’herbe fraîchement coupée, très utilisé en parfumerie et en arômes alimentaires.',
    academic: {
      geometry: 'Chaîne zigzag tétraédrique + –OH',
      polarity: 'Modérément polaire',
      chemical_family: 'Alcool primaire',
      bonds_summary: '5 C–C, 1 C–O, 1 O–H et 13 C–H',
      iupac_name: 'Hexan-1-ol',
    },
    reward_na: 3,
    difficulty_tier: 3,
  },
  {
    slug: 'octan-1-ol',
    name_fr: 'Octan-1-ol',
    name_en: '1-Octanol',
    graph: skeletonWithH(
      ['C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'O'],
      [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 8]],
      [3, 2, 2, 2, 2, 2, 2, 2, 1]
    ),
    fun_description_fr:
      'L’étalon de référence en pharmacie pour mesurer la lipophilie d’un médicament grâce au célèbre coefficient de partage octanol/eau (Log P) !',
    academic: {
      geometry: 'Chaîne alkyle hydrophobe + tête –OH',
      polarity: 'Amphiphile',
      chemical_family: 'Alcool gras primaire',
      bonds_summary: '7 C–C, 1 C–O, 1 O–H et 17 C–H',
      iupac_name: 'Octan-1-ol',
    },
    reward_na: 3,
    difficulty_tier: 3,
  },
  {
    slug: 'lauryl-alcohol',
    name_fr: 'Alcool laurylique (Dodécan-1-ol)',
    name_en: 'Lauryl alcohol',
    graph: skeletonWithH(
      ['C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'O'],
      [
        [0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 8],
        [8, 9], [9, 10], [10, 11], [11, 12],
      ],
      [3, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 1]
    ),
    fun_description_fr:
      'Dérivé de l’huile de coco, cet alcool gras à 12 carbones est sulfaté par millions de tonnes pour fabriquer le SDS des shampoings !',
    academic: {
      geometry: 'Longue chaîne C12 + tête polaire –OH',
      polarity: 'Amphiphile',
      chemical_family: 'Alcool gras',
      bonds_summary: '11 C–C, 1 C–O, 1 O–H et 25 C–H',
      iupac_name: 'Dodécan-1-ol',
    },
    reward_na: 5,
    difficulty_tier: 4,
  },
  {
    slug: 'cetyl-alcohol',
    name_fr: 'Alcool cétylique (Hexadécan-1-ol)',
    name_en: 'Cetyl alcohol',
    graph: skeletonWithH(
      ['C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'O'],
      [
        [0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 8],
        [8, 9], [9, 10], [10, 11], [11, 12], [12, 13], [13, 14], [14, 15], [15, 16],
      ],
      [3, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 1]
    ),
    fun_description_fr:
      'Isolé à l’origine dans le blanc de baleine (« cetus »), cet alcool cireux donne leur texture onctueuse aux crèmes hydratantes et après-shampoings.',
    academic: {
      geometry: 'Longue chaîne C16 + tête polaire –OH',
      polarity: 'Amphiphile',
      chemical_family: 'Alcool gras',
      bonds_summary: '15 C–C, 1 C–O, 1 O–H et 33 C–H',
      iupac_name: 'Hexadécan-1-ol',
    },
    reward_na: 5,
    difficulty_tier: 4,
  },
  {
    slug: 'stearyl-alcohol',
    name_fr: 'Alcool stéarylique (Octadécan-1-ol)',
    name_en: 'Stearyl alcohol',
    graph: skeletonWithH(
      ['C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'O'],
      [
        [0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 8],
        [8, 9], [9, 10], [10, 11], [11, 12], [12, 13], [13, 14], [14, 15], [15, 16],
        [16, 17], [17, 18],
      ],
      [3, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 1]
    ),
    fun_description_fr:
      'Cire blanche à 18 carbones issue d’huiles végétales, utilisée comme émollient, épaississant cosmétique et film anti-évaporation sur les lacs.',
    academic: {
      geometry: 'Longue chaîne C18 + tête polaire –OH',
      polarity: 'Amphiphile',
      chemical_family: 'Alcool gras',
      bonds_summary: '17 C–C, 1 C–O, 1 O–H et 37 C–H',
      iupac_name: 'Octadécan-1-ol',
    },
    reward_na: 5,
    difficulty_tier: 4,
  },
  {
    slug: 'propargyl-alcohol',
    name_fr: 'Alcool propargylique',
    name_en: 'Propargyl alcohol',
    graph: skeletonWithH(['C', 'C', 'C', 'O'], [[0, 1], [1, 2], [2, 3]], [1, 0, 2, 1]),
    fun_description_fr:
      'Le plus petit alcool portant une triple liaison C≡C : un réactif polyvalent très prisé en chimie « click » et comme inhibiteur de corrosion.',
    academic: {
      geometry: 'Segment H–C≡C–C linéaire + –CH₂OH',
      polarity: 'Polaire',
      chemical_family: 'Alcool alcynique',
      bonds_summary: '1 C≡C, 1 C–C, 1 C–O, 1 O–H et 3 C–H',
      iupac_name: 'Prop-2-yn-1-ol',
    },
    reward_na: 2,
    difficulty_tier: 2,
  },
  {
    slug: 'propylene-glycol',
    name_fr: 'Propylène glycol',
    name_en: 'Propylene glycol',
    graph: skeletonWithH(['C', 'C', 'O', 'C', 'O'], [[0, 1], [1, 2], [1, 3], [3, 4]], [3, 1, 1, 2, 1]),
    fun_description_fr:
      'Cousin non toxique de l’éthylène glycol : présent dans les machines à fumée de concert, les cosmétiques, les médicaments et les antigels alimentaires !',
    academic: {
      geometry: 'Chaîne tétraédrique chirale à 2 –OH',
      polarity: 'Fortement polaire',
      chemical_family: 'Diol / Polyol',
      bonds_summary: '2 C–C, 2 C–O, 2 O–H et 6 C–H',
      iupac_name: 'Propane-1,2-diol',
    },
    reward_na: 3,
    difficulty_tier: 3,
  },
  {
    slug: 'pentaerythritol',
    name_fr: 'Pentaérythritol',
    name_en: 'Pentaerythritol',
    graph: skeletonWithH(
      ['C', 'C', 'O', 'C', 'O', 'C', 'O', 'C', 'O'],
      [[0, 1], [0, 3], [0, 5], [0, 7], [1, 2], [3, 4], [5, 6], [7, 8]],
      [0, 2, 1, 2, 1, 2, 1, 2, 1]
    ),
    fun_description_fr:
      'Une croix parfaite d’un carbone central entouré de 4 bras –CH₂OH : brique de base des peintures alkydes, des lubrifiants… et du PETN !',
    academic: {
      geometry: 'Tétraédrique parfaitement symétrique (Td)',
      polarity: 'Très polaire',
      chemical_family: 'Tétrol / Polyol',
      bonds_summary: '4 C–C, 4 C–O, 4 O–H et 8 C–H',
      iupac_name: '2,2-Bis(hydroxyméthyl)propane-1,3-diol',
    },
    reward_na: 3,
    difficulty_tier: 3,
  },
  {
    slug: 'menthol',
    name_fr: 'Menthol',
    name_en: 'Menthol',
    graph: skeletonWithH(
      ['C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'O', 'C'],
      [
        [0, 1], [1, 2], [1, 10], [2, 3], [3, 4], [4, 5], [4, 8], [5, 6],
        [5, 7], [8, 9], [8, 10],
      ],
      [3, 1, 2, 2, 1, 1, 3, 3, 1, 1, 2]
    ),
    fun_description_fr:
      'Il ne refroidit pas vraiment la bouche : il trompe nos neurones en activant directement le récepteur du froid TRPM8 !',
    academic: {
      geometry: 'Cycle cyclohexane chaise (3 substituants équatoriaux)',
      polarity: 'Modérément polaire',
      chemical_family: 'Alcool monoterpénique',
      bonds_summary: 'Cycle 6 C + méthyle + isopropyle + –OH',
      iupac_name: '(1R,2S,5R)-2-Isopropyl-5-méthylcyclohexan-1-ol',
      pharma_note: 'Agent rafraîchissant, décongestionnant et analgésique topique léger.',
    },
    reward_na: 5,
    difficulty_tier: 4,
  },
  {
    slug: 'geraniol',
    name_fr: 'Géraniol',
    name_en: 'Geraniol',
    graph: skeletonWithH(
      ['C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'O'],
      [[0, 1], [1, 2], [1, 3], [3, 4], [4, 5], [5, 6], [6, 7], [6, 8], [8, 9], [9, 10]],
      [3, 0, 3, 1, 2, 2, 0, 3, 1, 2, 1]
    ),
    fun_description_fr:
      'Le parfum suave de la rose et du géranium ! Les abeilles l’utilisent aussi pour marquer les fleurs riches en nectar.',
    academic: {
      geometry: 'Chaîne terpénique linéaire + –OH',
      polarity: 'Modérément polaire',
      chemical_family: 'Alcool monoterpénique',
      bonds_summary: '2 C=C, 7 C–C, 1 C–OH et 17 C–H',
      iupac_name: '(2E)-3,7-Diméthylocta-2,6-dién-1-ol',
    },
    reward_na: 5,
    difficulty_tier: 4,
    auto_unlock_isomers: [
      {
        name_fr: 'Nérol (isomère Z)',
        type: 'stereoisomer',
        note_fr: 'Stéréoisomère géométrique (Z) du géraniol, à l’arôme plus frais de fleur d’oranger.',
      },
    ],
  },
  {
    slug: 'linalool',
    name_fr: 'Linalol',
    name_en: 'Linalool',
    graph: skeletonWithH(
      ['C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'O', 'C', 'C'],
      [[0, 1], [1, 2], [1, 3], [3, 4], [4, 5], [5, 6], [6, 7], [6, 8], [6, 9], [9, 10]],
      [3, 0, 3, 1, 2, 2, 0, 3, 1, 1, 2]
    ),
    fun_description_fr:
      'L’arôme apaisant de la lavande et de la bergamote : présent dans plus de 200 plantes et dans la majorité des parfums et savons !',
    academic: {
      geometry: 'Chaîne terpénique + carbone chiral –C(OH)(CH₃)CH=CH₂',
      polarity: 'Modérément polaire',
      chemical_family: 'Alcool monoterpénique tertiaire',
      bonds_summary: '2 C=C, 7 C–C, 1 C–OH et 17 C–H',
      iupac_name: '3,7-Diméthylocta-1,6-dién-3-ol',
    },
    reward_na: 5,
    difficulty_tier: 4,
  },
  {
    slug: 'citronellol',
    name_fr: 'Citronellol',
    name_en: 'Citronellol',
    graph: skeletonWithH(
      ['C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'O'],
      [[0, 1], [1, 2], [1, 3], [3, 4], [4, 5], [5, 6], [6, 7], [6, 8], [8, 9], [9, 10]],
      [3, 0, 3, 1, 2, 2, 1, 3, 2, 2, 1]
    ),
    fun_description_fr:
      'Alcool floral à odeur de rose et de citronnelle : l’un des principaux ingrédients des bougies et sprays répulsifs anti-moustiques !',
    academic: {
      geometry: 'Chaîne terpénique chirale + –OH',
      polarity: 'Modérément polaire',
      chemical_family: 'Alcool monoterpénique',
      bonds_summary: '1 C=C, 8 C–C, 1 C–OH et 19 C–H',
      iupac_name: '3,7-Diméthyloct-6-én-1-ol',
    },
    reward_na: 5,
    difficulty_tier: 4,
  },
  {
    slug: 'alpha-terpineol',
    name_fr: 'Alpha-terpinéol',
    name_en: 'Alpha-terpineol',
    graph: skeletonWithH(
      ['C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'O', 'C', 'C'],
      [
        [0, 1], [1, 2], [1, 10], [2, 3], [3, 4], [4, 5], [4, 9], [5, 6],
        [5, 7], [5, 8], [9, 10],
      ],
      [3, 0, 1, 2, 1, 0, 3, 3, 1, 2, 2]
    ),
    fun_description_fr:
      'Parfum délicat de fleur de lilas présent dans l’huile de pin et le thé fumé Lapsang Souchong.',
    academic: {
      geometry: 'Cycle cyclohexène + groupe –C(CH₃)₂OH',
      polarity: 'Modérément polaire',
      chemical_family: 'Alcool monoterpénique cyclique',
      bonds_summary: '1 C=C, 9 C–C, 1 C–OH et 17 C–H',
      iupac_name: '2-(4-Méthylcyclohex-3-én-1-yl)propan-2-ol',
    },
    reward_na: 5,
    difficulty_tier: 4,
  },
  {
    slug: 'borneol',
    name_fr: 'Bornéol',
    name_en: 'Borneol',
    graph: skeletonWithH(
      ['C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'O', 'C'],
      [
        [0, 1], [1, 2], [1, 3], [1, 6], [3, 4], [3, 10], [4, 5], [5, 6],
        [6, 7], [6, 8], [8, 9], [8, 10],
      ],
      [3, 0, 3, 1, 2, 2, 0, 3, 1, 1, 2]
    ),
    fun_description_fr:
      'Alcool bicyclique cristallin à odeur camphrée extrait des arbres de Bornéo : c’est la forme réduite directe du camphre !',
    academic: {
      geometry: 'Squelette bicyclo[2.2.1] (bornane) + –OH endo',
      polarity: 'Modérément polaire',
      chemical_family: 'Alcool monoterpénique bicyclique',
      bonds_summary: '11 C–C bicycliques, 1 C–OH et 17 C–H',
      iupac_name: '(1R,2S,4R)-1,7,7-Triméthylbicyclo[2.2.1]heptan-2-ol',
    },
    reward_na: 5,
    difficulty_tier: 4,
    auto_unlock_isomers: [
      {
        name_fr: 'Isobornéol',
        type: 'stereoisomer',
        note_fr: 'Diastéréoisomère exo portant le groupe –OH sur l’autre face du pont bicyclique.',
      },
    ],
  },
  {
    slug: 'farnesol',
    name_fr: 'Farnésol',
    name_en: 'Farnesol',
    graph: skeletonWithH(
      ['C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'O'],
      [
        [0, 1], [1, 2], [1, 3], [3, 4], [4, 5], [5, 6], [6, 7], [6, 8],
        [8, 9], [9, 10], [10, 11], [11, 12], [11, 13], [13, 14], [14, 15],
      ],
      [3, 0, 3, 1, 2, 2, 0, 3, 1, 2, 2, 0, 3, 1, 2, 1]
    ),
    fun_description_fr:
      'Alcool sesquiterpénique au parfum délicat de muguet ; dans nos cellules, sa forme pyrophosphate sert à ancrer des protéines aux membranes.',
    academic: {
      geometry: 'Longue chaîne sesquiterpénique (3 C=C) + –OH',
      polarity: 'Faiblement polaire',
      chemical_family: 'Alcool sesquiterpénique',
      bonds_summary: '3 C=C, 11 C–C, 1 C–OH et 25 C–H',
      iupac_name: '(2E,6E)-3,7,11-Triméthyldodéca-2,6,10-trién-1-ol',
    },
    reward_na: 5,
    difficulty_tier: 4,
  },
  {
    slug: '2-phenylethanol',
    name_fr: '2-Phényléthanol',
    name_en: '2-Phenylethanol',
    graph: skeletonWithH(
      ['O', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C'],
      [[0, 1], [1, 2], [2, 3], [3, 4], [3, 8], [4, 5], [5, 6], [6, 7], [7, 8]],
      [1, 2, 2, 0, 1, 1, 1, 1, 1]
    ),
    fun_description_fr:
      'L’essence florale reine de la rose, de l’œillet et de la jacinthe — également produit par les levures pour parfumer le vin et la bière !',
    academic: {
      geometry: 'Cycle benzénique plan + chaîne –CH₂CH₂OH',
      polarity: 'Polaire',
      chemical_family: 'Alcool aromatique',
      bonds_summary: 'Benzène + 2 C–C + 1 C–OH',
      iupac_name: '2-Phényléthan-1-ol',
    },
    reward_na: 3,
    difficulty_tier: 3,
  },
  {
    slug: 'm-cresol',
    name_fr: 'Méta-crésol',
    name_en: 'm-Cresol',
    graph: skeletonWithH(
      ['C', 'C', 'C', 'C', 'C', 'C', 'O', 'C'],
      [[0, 1], [1, 2], [1, 7], [2, 3], [3, 4], [4, 5], [5, 6], [5, 7]],
      [3, 0, 1, 1, 1, 0, 1, 1]
    ),
    fun_description_fr:
      'Le troisième frère crésol (position 1,3) qui complète le trio avec o- et p-crésol ! Utilisé comme conservateur dans certaines insulines injectables.',
    academic: {
      geometry: 'Cycle benzénique plan (1,3-disubstitué)',
      polarity: 'Polaire',
      chemical_family: 'Phénol substitué',
      bonds_summary: 'Benzène + –OH + –CH₃ (méta)',
      iupac_name: '3-Méthylphénol',
      pharma_note: 'Conservateur antimicrobien de formulations injectables (insuline).',
    },
    reward_na: 3,
    difficulty_tier: 3,
  },
  {
    slug: 'pyrogallol',
    name_fr: 'Pyrogallol',
    name_en: 'Pyrogallol',
    graph: skeletonWithH(
      ['O', 'C', 'C', 'C', 'C', 'C', 'O', 'C', 'O'],
      [[0, 1], [1, 2], [1, 7], [2, 3], [3, 4], [4, 5], [5, 6], [5, 7], [7, 8]],
      [1, 0, 1, 1, 1, 0, 1, 0, 1]
    ),
    fun_description_fr:
      'Isomère 1,2,3 du phloroglucinol : tellement avide d’oxygène en milieu basique qu’il servait jadis à mesurer le taux d’O₂ de l’air et à développer les photos !',
    academic: {
      geometry: 'Cycle benzénique plan (1,2,3-triol)',
      polarity: 'Fortement polaire',
      chemical_family: 'Triphénol / Réducteur',
      bonds_summary: 'Benzène + 3 groupes –OH adjacents',
      iupac_name: 'Benzène-1,2,3-triol',
    },
    reward_na: 5,
    difficulty_tier: 4,
  },
  {
    slug: '1-naphthol',
    name_fr: '1-Naphtol (α-Naphtol)',
    name_en: '1-Naphthol',
    graph: skeletonWithH(
      ['O', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C'],
      [
        [0, 1], [1, 2], [1, 10], [2, 3], [3, 4], [4, 5], [5, 6], [5, 10],
        [6, 7], [7, 8], [8, 9], [9, 10],
      ],
      [1, 0, 1, 1, 1, 0, 1, 1, 1, 1, 0]
    ),
    fun_description_fr:
      'Dérivé phénolique du naphtalène célèbre pour le test de Molisch qui colore les glucides en anneau violet !',
    academic: {
      geometry: 'Naphtalène plan + –OH en position 1',
      polarity: 'Polaire',
      chemical_family: 'Phénol polycyclique',
      bonds_summary: 'Naphtalène + 1 groupe –OH (α)',
      iupac_name: 'Naphtalén-1-ol',
    },
    reward_na: 5,
    difficulty_tier: 4,
  },
  {
    slug: '2-naphthol',
    name_fr: '2-Naphtol (β-Naphtol)',
    name_en: '2-Naphthol',
    graph: skeletonWithH(
      ['O', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C'],
      [
        [0, 1], [1, 2], [1, 10], [2, 3], [3, 4], [4, 5], [4, 9], [5, 6],
        [6, 7], [7, 8], [8, 9], [9, 10],
      ],
      [1, 0, 1, 1, 0, 1, 1, 1, 1, 0, 1]
    ),
    fun_description_fr:
      'Isomère du 1-naphtol utilisé par milliers de tonnes pour synthétiser des colorants azoïques vifs (Soudan) et le ligand chiral BINOL !',
    academic: {
      geometry: 'Naphtalène plan + –OH en position 2',
      polarity: 'Polaire',
      chemical_family: 'Phénol polycyclique',
      bonds_summary: 'Naphtalène + 1 groupe –OH (β)',
      iupac_name: 'Naphtalén-2-ol',
    },
    reward_na: 5,
    difficulty_tier: 4,
  },
  {
    slug: 'thymol',
    name_fr: 'Thymol',
    name_en: 'Thymol',
    graph: skeletonWithH(
      ['C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'O', 'C'],
      [
        [0, 1], [1, 2], [1, 10], [2, 3], [3, 4], [4, 5], [4, 8], [5, 6],
        [5, 7], [8, 9], [8, 10],
      ],
      [3, 0, 1, 1, 0, 1, 3, 3, 0, 1, 1]
    ),
    fun_description_fr:
      'Le principe actif aromatique et antiseptique du thym : il parfume les bains de bouche et protège les ruches contre l’acarien Varroa !',
    academic: {
      geometry: 'Benzène plan + –OH, méthyle et isopropyle',
      polarity: 'Modérément polaire',
      chemical_family: 'Monoterpène phénolique',
      bonds_summary: 'Benzène + –OH + –CH₃ + –CH(CH₃)₂',
      iupac_name: '2-Isopropyl-5-méthylphénol',
      pharma_note: 'Antiseptique buccal, antifongique et antiparasitaire apicole.',
    },
    reward_na: 5,
    difficulty_tier: 4,
  },
  {
    slug: 'carvacrol',
    name_fr: 'Carvacrol',
    name_en: 'Carvacrol',
    graph: skeletonWithH(
      ['C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'O'],
      [[0, 1], [1, 2], [1, 9], [2, 3], [3, 4], [4, 5], [4, 8], [5, 6], [5, 7], [8, 9], [9, 10]],
      [3, 0, 1, 1, 0, 1, 3, 3, 1, 0, 1]
    ),
    fun_description_fr:
      'Isomère de position du thymol qui donne toute sa chaleur aromatique à l’origan et à la sarriette des pizzas méditerranéennes !',
    academic: {
      geometry: 'Benzène plan + –OH voisin du méthyle',
      polarity: 'Modérément polaire',
      chemical_family: 'Monoterpène phénolique',
      bonds_summary: 'Benzène + –OH + –CH₃ + –CH(CH₃)₂',
      iupac_name: '5-Isopropyl-2-méthylphénol',
    },
    reward_na: 5,
    difficulty_tier: 4,
  },
  {
    slug: 'bisphenol-a',
    name_fr: 'Bisphénol A (BPA)',
    name_en: 'Bisphenol A',
    graph: skeletonWithH(
      ['C', 'C', 'C', 'C', 'C', 'C', 'C', 'O', 'C', 'C', 'C', 'C', 'C', 'C', 'O', 'C', 'C'],
      [
        [0, 1], [1, 2], [1, 3], [1, 10], [3, 4], [3, 9], [4, 5], [5, 6],
        [6, 7], [6, 8], [8, 9], [10, 11], [10, 16], [11, 12], [12, 13], [13, 14],
        [13, 15], [15, 16],
      ],
      [3, 0, 3, 0, 1, 1, 0, 1, 1, 1, 0, 1, 1, 0, 1, 1, 1]
    ),
    fun_description_fr:
      'Monomère historique des polycarbonates et résines époxy, désormais interdit dans les biberons et contenants alimentaires pour son effet perturbateur endocrinien.',
    academic: {
      geometry: 'Centre tétraédrique C(CH₃)₂ entre 2 phénols',
      polarity: 'Modérément polaire',
      chemical_family: 'Diphénol / Monomère',
      bonds_summary: '2 phénols pontés par –C(CH₃)₂–',
      iupac_name: '4,4’-(Propane-2,2-diyl)diphénol',
    },
    reward_na: 5,
    difficulty_tier: 4,
  },
  {
    slug: 'bht',
    name_fr: 'BHT (Hydroxytoluène butylé)',
    name_en: 'Butylated hydroxytoluene (BHT)',
    graph: skeletonWithH(
      ['C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'O', 'C', 'C', 'C', 'C', 'C', 'C'],
      [
        [0, 1], [1, 2], [1, 15], [2, 3], [3, 4], [3, 8], [4, 5], [4, 6],
        [4, 7], [8, 9], [8, 10], [10, 11], [10, 15], [11, 12], [11, 13], [11, 14],
      ],
      [3, 0, 1, 0, 0, 3, 3, 3, 0, 1, 0, 0, 3, 3, 3, 1]
    ),
    fun_description_fr:
      'Ses deux énormes boucliers tert-butyles protègent le groupe phénol et piègent les radicaux libres : l’antioxydant E321 des huiles et carburants !',
    academic: {
      geometry: 'Phénol encombré par 2 groupes tert-butyle',
      polarity: 'Faiblement polaire',
      chemical_family: 'Phénol encombré / Antioxydant',
      bonds_summary: 'Toluène + –OH + 2 tert-butyles',
      iupac_name: '2,6-Di-tert-butyl-4-méthylphénol',
    },
    reward_na: 5,
    difficulty_tier: 4,
  },
  {
    slug: 'mtbe',
    name_fr: 'MTBE (Méthyl tert-butyl éther)',
    name_en: 'Methyl tert-butyl ether (MTBE)',
    graph: skeletonWithH(
      ['C', 'O', 'C', 'C', 'C', 'C'],
      [[0, 1], [1, 2], [2, 3], [2, 4], [2, 5]],
      [3, 0, 0, 3, 3, 3]
    ),
    fun_description_fr:
      'Solvant éthéré très sûr (qui forme très peu de peroxydes explosifs) et additif oxygéné historique augmentant l’indice d’octane de l’essence.',
    academic: {
      geometry: 'Oxygène coudé entre méthyle et tert-butyle',
      polarity: 'Faiblement polaire',
      chemical_family: 'Éther-oxyde ramifié',
      bonds_summary: '3 C–C, 2 C–O et 12 C–H',
      iupac_name: '2-Méthoxy-2-méthylpropane',
    },
    reward_na: 3,
    difficulty_tier: 3,
  },
  {
    slug: 'diphenyl-ether',
    name_fr: 'Éther diphénylique',
    name_en: 'Diphenyl ether',
    graph: skeletonWithH(
      ['C', 'C', 'C', 'C', 'O', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C'],
      [
        [0, 1], [0, 12], [1, 2], [2, 3], [3, 4], [3, 11], [4, 5], [5, 6],
        [5, 10], [6, 7], [7, 8], [8, 9], [9, 10], [11, 12],
      ],
      [1, 1, 1, 0, 0, 0, 1, 1, 1, 1, 1, 1, 1]
    ),
    fun_description_fr:
      'Deux cycles benzéniques pontés par un oxygène : très stable à haute température (fluide caloporteur) et à l’odeur fraîche de géranium.',
    academic: {
      geometry: 'Deux phényles coudés sur O (~120°)',
      polarity: 'Faiblement polaire',
      chemical_family: 'Éther diarylique',
      bonds_summary: '2 cycles benzéniques reliés par –O–',
      iupac_name: 'Phénoxybenzène',
    },
    reward_na: 5,
    difficulty_tier: 4,
  },
  {
    slug: 'anethole',
    name_fr: 'Anéthol',
    name_en: 'Anethole',
    graph: skeletonWithH(
      ['C', 'O', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C'],
      [
        [0, 1], [1, 2], [2, 3], [2, 10], [3, 4], [4, 5], [5, 6], [5, 9],
        [6, 7], [7, 8], [9, 10],
      ],
      [3, 0, 0, 1, 1, 0, 1, 1, 3, 1, 1]
    ),
    fun_description_fr:
      'La star du pastis, de l’anis étoilé et du fenouil ! Quand on ajoute de l’eau au pastis, l’anéthol précipite en micro-gouttelettes (effet Ouzo) !',
    academic: {
      geometry: 'Benzène conjugué plan + –OCH₃ + –CH=CHCH₃',
      polarity: 'Faiblement polaire',
      chemical_family: 'Phénylpropène / Arôme',
      bonds_summary: 'Anisole + chaîne propényle (para)',
      iupac_name: '1-Méthoxy-4-[(1E)-prop-1-én-1-yl]benzène',
    },
    reward_na: 5,
    difficulty_tier: 4,
  },
  {
    slug: 'eucalyptol',
    name_fr: 'Eucalyptol (1,8-Cinéole)',
    name_en: 'Eucalyptol (1,8-Cineole)',
    graph: skeletonWithH(
      ['C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'O'],
      [
        [0, 1], [1, 2], [1, 6], [1, 10], [2, 3], [3, 4], [4, 5], [4, 7],
        [5, 6], [7, 8], [7, 9], [7, 10],
      ],
      [3, 0, 2, 2, 1, 2, 2, 0, 3, 3, 0]
    ),
    fun_description_fr:
      'Le parfum frais et camphré des feuilles d’eucalyptus, de laurier et de romarin — utilisé en inhalations pour dégager les bronches !',
    academic: {
      geometry: 'Cage bicyclique oxygénée rigide',
      polarity: 'Faiblement polaire',
      chemical_family: 'Éther monoterpénique cyclique',
      bonds_summary: 'Cycle 6 C ponté par –C(CH₃)₂–O–',
      iupac_name: '1,3,3-Triméthyl-2-oxabicyclo[2.2.2]octane',
      pharma_note: 'Expectorant et antiseptique des voies respiratoires.',
    },
    reward_na: 5,
    difficulty_tier: 4,
  },
  {
    slug: '18-crown-6',
    name_fr: '18-Couronne-6',
    name_en: '18-Crown-6',
    graph: skeletonWithH(
      ['C', 'C', 'O', 'C', 'C', 'O', 'C', 'C', 'O', 'C', 'C', 'O', 'C', 'C', 'O', 'C', 'C', 'O'],
      [
        [0, 1], [0, 17], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7],
        [7, 8], [8, 9], [9, 10], [10, 11], [11, 12], [12, 13], [13, 14], [14, 15],
        [15, 16], [16, 17],
      ],
      [2, 2, 0, 2, 2, 0, 2, 2, 0, 2, 2, 0, 2, 2, 0, 2, 2, 0]
    ),
    fun_description_fr:
      'Un anneau moléculaire dont la cavité centrale épouse au picomètre près la taille d’un ion potassium K⁺ (Prix Nobel de chimie 1987) !',
    academic: {
      geometry: 'Macrocycle couronne à 18 atomes (6 O)',
      polarity: 'Polaire (cavité hydrophile)',
      chemical_family: 'Éther couronne / Macrocycle',
      bonds_summary: '12 C–O, 6 C–C cycliques et 24 C–H',
      iupac_name: '1,4,7,10,13,16-Hexaoxacyclooctadécane',
    },
    reward_na: 8,
    difficulty_tier: 5,
  },
  {
    slug: 'crotonaldehyde',
    name_fr: 'Crotonaldéhyde',
    name_en: 'Crotonaldehyde',
    graph: skeletonWithH(['C', 'C', 'C', 'C', 'O'], [[0, 1], [1, 2], [2, 3], [3, 4]], [3, 1, 1, 1, 0]),
    fun_description_fr:
      'Un aldéhyde insaturé lacrymogène à odeur piquante servant d’intermédiaire pour fabriquer l’acide sorbique conservateur.',
    academic: {
      geometry: 'Système conjugué C=C–C=O plan',
      polarity: 'Polaire',
      chemical_family: 'Aldéhyde α,β-insaturé',
      bonds_summary: '1 C=C, 1 C=O, 2 C–C et 6 C–H',
      iupac_name: '(2E)-But-2-énal',
    },
    reward_na: 3,
    difficulty_tier: 3,
  },
  {
    slug: 'glyoxal',
    name_fr: 'Glyoxal',
    name_en: 'Glyoxal',
    graph: skeletonWithH(['O', 'C', 'C', 'O'], [[0, 1], [1, 2], [2, 3]], [0, 1, 1, 0]),
    fun_description_fr:
      'Le plus petit dialdéhyde du monde : deux groupes –CHO collés dos à dos qui réticulent la cellulose pour rendre le papier résistant à l’eau !',
    academic: {
      geometry: 'Planaire conjuguée (trans, C2h)',
      polarity: 'Polaire',
      chemical_family: 'Dialdéhyde',
      bonds_summary: '1 C–C, 2 C=O et 2 C–H',
      iupac_name: 'Éthanedial',
    },
    reward_na: 2,
    difficulty_tier: 2,
  },
  {
    slug: 'glutaraldehyde',
    name_fr: 'Glutaraldéhyde',
    name_en: 'Glutaraldehyde',
    graph: skeletonWithH(
      ['O', 'C', 'C', 'C', 'C', 'C', 'O'],
      [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6]],
      [0, 1, 2, 2, 2, 1, 0]
    ),
    fun_description_fr:
      'Un dialdéhyde redoutable qui ponte les protéines entre elles : désinfectant hospitalier d’endoscopes et fixateur de microscopie électronique !',
    academic: {
      geometry: 'Chaîne flexible C5 terminée par 2 C=O',
      polarity: 'Polaire',
      chemical_family: 'Dialdéhyde',
      bonds_summary: '4 C–C, 2 C=O et 8 C–H',
      iupac_name: 'Pentanedial',
      pharma_note: 'Désinfectant de haut niveau pour matériel médical thermosensible.',
    },
    reward_na: 3,
    difficulty_tier: 3,
  },
  {
    slug: 'salicylaldehyde',
    name_fr: 'Salicylaldéhyde',
    name_en: 'Salicylaldehyde',
    graph: skeletonWithH(
      ['O', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'O'],
      [[0, 1], [1, 2], [2, 3], [2, 7], [3, 4], [4, 5], [5, 6], [6, 7], [7, 8]],
      [0, 1, 0, 1, 1, 1, 1, 0, 1]
    ),
    fun_description_fr:
      'Parfum caractéristique du sarrasin et de la reine-des-prés ; c’est le point de départ classique pour fabriquer la coumarine !',
    academic: {
      geometry: 'Benzène plan avec liaison H interne –OH···O=C',
      polarity: 'Polaire',
      chemical_family: 'Aldéhyde phénolique',
      bonds_summary: 'Benzène + –CHO + –OH (ortho)',
      iupac_name: '2-Hydroxybenzaldéhyde',
    },
    reward_na: 3,
    difficulty_tier: 3,
  },
  {
    slug: 'ethylvanillin',
    name_fr: 'Éthylvanilline',
    name_en: 'Ethylvanillin',
    graph: skeletonWithH(
      ['C', 'C', 'O', 'C', 'C', 'C', 'C', 'O', 'C', 'C', 'C', 'O'],
      [
        [0, 1], [1, 2], [2, 3], [3, 4], [3, 10], [4, 5], [5, 6], [5, 8],
        [6, 7], [8, 9], [9, 10], [10, 11],
      ],
      [3, 2, 0, 0, 1, 0, 1, 0, 1, 1, 0, 1]
    ),
    fun_description_fr:
      'Remplacez un seul méthyle de la vanilline par un éthyle et vous obtenez un arôme de vanille trois à quatre fois plus intense !',
    academic: {
      geometry: 'Benzène plan trisubstitué + éthyle',
      polarity: 'Polaire',
      chemical_family: 'Aldéhyde phénolique / Arôme',
      bonds_summary: 'Benzène + –CHO + –OH + –OCH₂CH₃',
      iupac_name: '3-Éthoxy-4-hydroxybenzaldéhyde',
    },
    reward_na: 5,
    difficulty_tier: 4,
  },
  {
    slug: 'furfural',
    name_fr: 'Furfural',
    name_en: 'Furfural',
    graph: skeletonWithH(
      ['O', 'C', 'C', 'C', 'C', 'C', 'O'],
      [[0, 1], [1, 2], [2, 3], [2, 6], [3, 4], [4, 5], [5, 6]],
      [0, 1, 0, 1, 1, 1, 0]
    ),
    fun_description_fr:
      'Produit directement à partir de rafles de maïs et de son de blé (« furfur » en latin) : une plateforme vedette de la chimie verte biosourcée !',
    academic: {
      geometry: 'Cycle furanne aromatique plan + –CHO',
      polarity: 'Polaire',
      chemical_family: 'Aldéhyde hétérocyclique',
      bonds_summary: 'Cycle furanne + groupe –CHO',
      iupac_name: 'Furane-2-carbaldéhyde',
    },
    reward_na: 3,
    difficulty_tier: 3,
  },
  {
    slug: 'citral',
    name_fr: 'Citral',
    name_en: 'Citral',
    graph: skeletonWithH(
      ['C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'O'],
      [[0, 1], [1, 2], [1, 3], [3, 4], [4, 5], [5, 6], [6, 7], [6, 8], [8, 9], [9, 10]],
      [3, 0, 3, 1, 2, 2, 0, 3, 1, 1, 0]
    ),
    fun_description_fr:
      'L’essence citronnée intense de la citronnelle et de la verveine odorante — et matière première clé pour synthétiser la vitamine A !',
    academic: {
      geometry: 'Chaîne terpénique + aldéhyde conjugué plan',
      polarity: 'Polaire',
      chemical_family: 'Aldéhyde monoterpénique',
      bonds_summary: '2 C=C, 1 C=O, 7 C–C et 16 C–H',
      iupac_name: '3,7-Diméthylocta-2,6-diénal',
    },
    reward_na: 5,
    difficulty_tier: 4,
    auto_unlock_isomers: [
      {
        name_fr: 'Géranial (Citral A, E) & Néral (Citral B, Z)',
        type: 'stereoisomer',
        note_fr: 'Le citral naturel est un mélange des deux stéréoisomères géométriques E et Z.',
      },
    ],
  },

  // =========================================================================
  // LOT 3 — Cétones, acides carboxyliques, esters, amines, acides aminés, glucides, lipides & nucléotides (201–300)
  // =========================================================================
  {
    slug: 'citronellal',
    name_fr: 'Citronellal',
    name_en: 'Citronellal',
    graph: skeletonWithH(
      ['C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'O'],
      [[0, 1], [1, 2], [1, 3], [3, 4], [4, 5], [5, 6], [6, 7], [6, 8], [8, 9], [9, 10]],
      [3, 0, 3, 1, 2, 2, 1, 3, 2, 1, 0]
    ),
    fun_description_fr:
      'L’aldéhyde citronné qui donne à la citronnelle et à l’eucalyptus citronné leur pouvoir répulsif contre les moustiques !',
    academic: {
      geometry: 'Chaîne terpénique chirale + –CHO plan',
      polarity: 'Polaire',
      chemical_family: 'Aldéhyde monoterpénique',
      bonds_summary: '1 C=C, 1 C=O, 8 C–C et 18 C–H',
      iupac_name: '3,7-Diméthyloct-6-énal',
    },
    reward_na: 5,
    difficulty_tier: 4,
  },
  {
    slug: 'chloral',
    name_fr: 'Chloral (Trichloroacétaldéhyde)',
    name_en: 'Chloral',
    graph: skeletonWithH(
      ['O', 'C', 'C', 'Cl', 'Cl', 'Cl'],
      [[0, 1], [1, 2], [2, 3], [2, 4], [2, 5]],
      [0, 1, 0, 0, 0, 0]
    ),
    fun_description_fr:
      'Aldéhyde trichloré très réactif : avec une goutte d’eau, il forme l’hydrate de chloral (premier somnifère de synthèse) et servait à fabriquer le DDT.',
    academic: {
      geometry: 'CCl₃ tétraédrique + –CHO trigonal plan',
      polarity: 'Polaire',
      chemical_family: 'Aldéhyde chloré',
      bonds_summary: '1 C–C, 1 C=O, 3 C–Cl et 1 C–H',
      iupac_name: '2,2,2-Trichloroéthanal',
    },
    reward_na: 2,
    difficulty_tier: 2,
  },
  {
    slug: 'pentan-2-one',
    name_fr: 'Pentan-2-one',
    name_en: '2-Pentanone',
    graph: skeletonWithH(
      ['C', 'C', 'C', 'C', 'O', 'C'],
      [[0, 1], [1, 2], [2, 3], [3, 4], [3, 5]],
      [3, 2, 2, 0, 0, 3]
    ),
    fun_description_fr:
      'Cétone volatile au goût piquant produite par les moisissures du roquefort et du bleu d’Auvergne !',
    academic: {
      geometry: 'Chaîne alkyle + carbonyle C=O trigonal plan',
      polarity: 'Polaire aprotique',
      chemical_family: 'Cétone aliphatique',
      bonds_summary: '4 C–C, 1 C=O et 10 C–H',
      iupac_name: 'Pentan-2-one',
    },
    reward_na: 3,
    difficulty_tier: 3,
  },
  {
    slug: 'mibk',
    name_fr: 'Méthylisobutylcétone (MIBK)',
    name_en: 'Methyl isobutyl ketone (MIBK)',
    graph: skeletonWithH(
      ['C', 'C', 'C', 'C', 'C', 'O', 'C'],
      [[0, 1], [1, 2], [1, 3], [3, 4], [4, 5], [4, 6]],
      [3, 1, 3, 2, 0, 0, 3]
    ),
    fun_description_fr:
      'Solvant industriel phare des peintures automobiles et des extractions liquide-liquide de métaux précieux.',
    academic: {
      geometry: 'Chaîne ramifiée + carbonyle C=O plan',
      polarity: 'Polaire aprotique',
      chemical_family: 'Cétone ramifiée',
      bonds_summary: '5 C–C, 1 C=O et 12 C–H',
      iupac_name: '4-Méthylpentan-2-one',
    },
    reward_na: 3,
    difficulty_tier: 3,
  },
  {
    slug: 'cyclopentanone',
    name_fr: 'Cyclopentanone',
    name_en: 'Cyclopentanone',
    graph: skeletonWithH(
      ['O', 'C', 'C', 'C', 'C', 'C'],
      [[0, 1], [1, 2], [1, 5], [2, 3], [3, 4], [4, 5]],
      [0, 0, 2, 2, 2, 2]
    ),
    fun_description_fr:
      'Cétone cyclique à 5 carbones à l’odeur fraîche de menthe, point de départ des parfums de jasmin synthétiques.',
    academic: {
      geometry: 'Pentagone plissé avec carbonyle sp²',
      polarity: 'Polaire aprotique',
      chemical_family: 'Cétone cyclique',
      bonds_summary: '5 C–C cycliques, 1 C=O et 8 C–H',
      iupac_name: 'Cyclopentanone',
    },
    reward_na: 3,
    difficulty_tier: 3,
  },
  {
    slug: 'benzophenone',
    name_fr: 'Benzophénone',
    name_en: 'Benzophenone',
    graph: skeletonWithH(
      ['O', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C'],
      [
        [0, 1], [1, 2], [1, 8], [2, 3], [2, 7], [3, 4], [4, 5], [5, 6],
        [6, 7], [8, 9], [8, 13], [9, 10], [10, 11], [11, 12], [12, 13],
      ],
      [0, 0, 0, 1, 1, 1, 1, 1, 0, 1, 1, 1, 1, 1]
    ),
    fun_description_fr:
      'Deux cycles benzéniques reliés par un carbonyle : absorbe efficacement les UV dans les crèmes solaires et sert de photo-initiateur !',
    academic: {
      geometry: 'Carbonyle plan encadré par 2 phényles vrillés',
      polarity: 'Polaire',
      chemical_family: 'Cétone diarylique',
      bonds_summary: '2 benzènes + 1 groupe C=O',
      iupac_name: 'Diphénylméthanone',
    },
    reward_na: 5,
    difficulty_tier: 4,
  },
  {
    slug: 'acetylacetone',
    name_fr: 'Acétylacétone',
    name_en: 'Acetylacetone',
    graph: skeletonWithH(
      ['C', 'C', 'O', 'C', 'C', 'O', 'C'],
      [[0, 1], [1, 2], [1, 3], [3, 4], [4, 5], [4, 6]],
      [3, 0, 0, 2, 0, 0, 3]
    ),
    fun_description_fr:
      'Célèbre pour son équilibre tautomère céto-énolique et son pouvoir chélateur (ligand acac) capable de capturer presque tous les métaux !',
    academic: {
      geometry: 'Dicétone 1,3 flexible (énol cyclique par liaison H)',
      polarity: 'Polaire',
      chemical_family: 'β-Dicétone / Ligand',
      bonds_summary: '4 C–C, 2 C=O et 8 C–H',
      iupac_name: 'Pentane-2,4-dione',
    },
    reward_na: 3,
    difficulty_tier: 3,
    auto_unlock_isomers: [
      {
        name_fr: 'Forme énol (4-Hydroxypent-3-én-2-one)',
        type: 'tautomer',
        note_fr: 'Stabilisée par une liaison hydrogène intramoléculaire formant un pseudo-cycle à 6 atomes.',
      },
    ],
  },
  {
    slug: 'camphor',
    name_fr: 'Camphre',
    name_en: 'Camphor',
    graph: skeletonWithH(
      ['C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'O', 'C'],
      [
        [0, 1], [1, 2], [1, 3], [1, 6], [3, 4], [3, 10], [4, 5], [5, 6],
        [6, 7], [6, 8], [8, 9], [8, 10],
      ],
      [3, 0, 3, 1, 2, 2, 0, 3, 0, 0, 2]
    ),
    fun_description_fr:
      'Cristaux blancs sublimables extraits du camphrier : utilisé dans le baume du Tigre, les anti-mites et jadis pour plastifier le celluloïd des films !',
    academic: {
      geometry: 'Cage bicyclique bornane + cétone C=O',
      polarity: 'Polaire',
      chemical_family: 'Cétone monoterpénique bicyclique',
      bonds_summary: '11 C–C bicycliques, 1 C=O et 16 C–H',
      iupac_name: '1,7,7-Triméthylbicyclo[2.2.1]heptan-2-one',
      pharma_note: 'Rubéfiant, antiprurigineux et décongestionnant topique.',
    },
    reward_na: 5,
    difficulty_tier: 4,
  },
  {
    slug: 'carvone',
    name_fr: 'Carvone',
    name_en: 'Carvone',
    graph: skeletonWithH(
      ['C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'O'],
      [[0, 1], [1, 2], [1, 9], [2, 3], [3, 4], [4, 5], [4, 8], [5, 6], [5, 7], [8, 9], [9, 10]],
      [3, 0, 1, 2, 1, 0, 2, 3, 2, 0, 0]
    ),
    fun_description_fr:
      'Le cas d’école le plus célèbre de la chiralité olfactive : la forme (R) sent la menthe verte, son image miroir (S) sent les graines de carvi !',
    academic: {
      geometry: 'Cycle cyclohexénone chiral + isopropényle',
      polarity: 'Polaire',
      chemical_family: 'Cétone monoterpénique',
      bonds_summary: '2 C=C, 1 C=O, 8 C–C et 14 C–H',
      iupac_name: '2-Méthyl-5-(prop-1-én-2-yl)cyclohex-2-én-1-one',
    },
    reward_na: 5,
    difficulty_tier: 4,
    auto_unlock_isomers: [
      {
        name_fr: '(R)-(−)-Carvone (menthe) & (S)-(+)-Carvone (carvi)',
        type: 'stereoisomer',
        note_fr: 'Nos récepteurs olfactifs chiraux distinguent nettement les deux énantiomères.',
      },
    ],
  },
  {
    slug: 'menthone',
    name_fr: 'Menthone',
    name_en: 'Menthone',
    graph: skeletonWithH(
      ['C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'O', 'C'],
      [
        [0, 1], [1, 2], [1, 10], [2, 3], [3, 4], [4, 5], [4, 8], [5, 6],
        [5, 7], [8, 9], [8, 10],
      ],
      [3, 1, 2, 2, 1, 1, 3, 3, 0, 0, 2]
    ),
    fun_description_fr:
      'La version oxydée (cétone) du menthol, abondante dans l’huile essentielle de menthe poivrée et de géranium.',
    academic: {
      geometry: 'Cycle cyclohexanone chaise + méthyle & isopropyle',
      polarity: 'Polaire',
      chemical_family: 'Cétone monoterpénique',
      bonds_summary: '10 C–C, 1 C=O et 18 C–H',
      iupac_name: '(2S,5R)-2-Isopropyl-5-méthylcyclohexan-1-one',
    },
    reward_na: 5,
    difficulty_tier: 4,
  },
  {
    slug: 'p-benzoquinone',
    name_fr: 'Para-benzoquinone',
    name_en: '1,4-Benzoquinone',
    graph: skeletonWithH(
      ['O', 'C', 'C', 'C', 'C', 'O', 'C', 'C'],
      [[0, 1], [1, 2], [1, 7], [2, 3], [3, 4], [4, 5], [4, 6], [6, 7]],
      [0, 0, 1, 1, 0, 0, 1, 1]
    ),
    fun_description_fr:
      'La forme oxydée jaune vif de l’hydroquinone : c’est aussi la molécule brûlante projetée par le scarabée bombardier contre ses prédateurs !',
    academic: {
      geometry: 'Cycle cyclohexadiènedione parfaitement plan (D2h)',
      polarity: 'Apolaire (dipôles compensés)',
      chemical_family: 'Quinone / Oxydant',
      bonds_summary: '2 C=C, 2 C=O, 4 C–C et 4 C–H',
      iupac_name: 'Cyclohexa-2,5-diène-1,4-dione',
    },
    reward_na: 3,
    difficulty_tier: 3,
  },
  {
    slug: 'valeric-acid',
    name_fr: 'Acide valérique (Acide pentanoïque)',
    name_en: 'Valeric acid',
    graph: skeletonWithH(
      ['C', 'C', 'C', 'C', 'C', 'O', 'O'],
      [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [4, 6]],
      [3, 2, 2, 2, 0, 0, 1]
    ),
    fun_description_fr:
      'Extrait de la racine de valériane, célèbre pour son odeur tenace… qui se transforme en délicieux parfum de pomme dès qu’on l’estérifie !',
    academic: {
      geometry: 'Chaîne C5 + carboxyle trigonal plan',
      polarity: 'Polaire',
      chemical_family: 'Acide carboxylique',
      bonds_summary: '4 C–C, 1 C=O, 1 C–OH et 9 C–H',
      iupac_name: 'Acide pentanoïque',
    },
    reward_na: 3,
    difficulty_tier: 3,
  },
  {
    slug: 'caproic-acid',
    name_fr: 'Acide caproïque (Acide hexanoïque)',
    name_en: 'Caproic acid',
    graph: skeletonWithH(
      ['C', 'C', 'C', 'C', 'C', 'C', 'O', 'O'],
      [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [5, 7]],
      [3, 2, 2, 2, 2, 0, 0, 1]
    ),
    fun_description_fr:
      'Son nom vient du latin « capra » (chèvre) : cet acide gras à 6 carbones donne leur note typique aux fromages de chèvre affinés !',
    academic: {
      geometry: 'Chaîne C6 + carboxyle trigonal plan',
      polarity: 'Polaire',
      chemical_family: 'Acide gras saturé (C6:0)',
      bonds_summary: '5 C–C, 1 C=O, 1 C–OH et 11 C–H',
      iupac_name: 'Acide hexanoïque',
    },
    reward_na: 3,
    difficulty_tier: 3,
  },
  {
    slug: 'caprylic-acid',
    name_fr: 'Acide caprylique (Acide octanoïque)',
    name_en: 'Caprylic acid',
    graph: skeletonWithH(
      ['C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'O', 'O'],
      [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 8], [7, 9]],
      [3, 2, 2, 2, 2, 2, 2, 0, 0, 1]
    ),
    fun_description_fr:
      'Acide gras à chaîne moyenne (C8) abondant dans l’huile de noix de coco et le lait maternel, connu pour ses propriétés antifongiques.',
    academic: {
      geometry: 'Chaîne C8 + carboxyle trigonal plan',
      polarity: 'Amphiphile',
      chemical_family: 'Acide gras saturé (C8:0)',
      bonds_summary: '7 C–C, 1 C=O, 1 C–OH et 15 C–H',
      iupac_name: 'Acide octanoïque',
    },
    reward_na: 3,
    difficulty_tier: 3,
  },
  {
    slug: 'capric-acid',
    name_fr: 'Acide caprique (Acide décanoïque)',
    name_en: 'Capric acid',
    graph: skeletonWithH(
      ['C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'O', 'O'],
      [
        [0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 8],
        [8, 9], [9, 10], [9, 11],
      ],
      [3, 2, 2, 2, 2, 2, 2, 2, 2, 0, 0, 1]
    ),
    fun_description_fr:
      'Troisième membre de la famille caprine (C10) présent dans l’huile de coco et de palmiste, utilisé pour fabriquer esters et lubrifiants.',
    academic: {
      geometry: 'Chaîne C10 + carboxyle trigonal plan',
      polarity: 'Amphiphile',
      chemical_family: 'Acide gras saturé (C10:0)',
      bonds_summary: '9 C–C, 1 C=O, 1 C–OH et 19 C–H',
      iupac_name: 'Acide décanoïque',
    },
    reward_na: 3,
    difficulty_tier: 3,
  },
  {
    slug: 'methacrylic-acid',
    name_fr: 'Acide méthacrylique',
    name_en: 'Methacrylic acid',
    graph: skeletonWithH(
      ['C', 'C', 'C', 'C', 'O', 'O'],
      [[0, 1], [1, 2], [1, 3], [3, 4], [3, 5]],
      [3, 0, 2, 0, 0, 1]
    ),
    fun_description_fr:
      'De l’acide acrylique doté d’un méthyle supplémentaire : le précurseur direct du méthacrylate de méthyle et du verre acrylique Plexiglas !',
    academic: {
      geometry: 'Système conjugué C=C–COOH plan',
      polarity: 'Polaire',
      chemical_family: 'Acide carboxylique insaturé',
      bonds_summary: '1 C=C, 2 C–C, 1 C=O, 1 C–OH et 5 C–H',
      iupac_name: 'Acide 2-méthylprop-2-énoïque',
    },
    reward_na: 3,
    difficulty_tier: 3,
  },
  {
    slug: 'glutaric-acid',
    name_fr: 'Acide glutarique',
    name_en: 'Glutaric acid',
    graph: skeletonWithH(
      ['O', 'C', 'O', 'C', 'C', 'C', 'C', 'O', 'O'],
      [[0, 1], [1, 2], [1, 3], [3, 4], [4, 5], [5, 6], [6, 7], [6, 8]],
      [0, 0, 1, 2, 2, 2, 0, 0, 1]
    ),
    fun_description_fr:
      'Un diacide à 5 carbones très soluble dans l’eau, maillon intermédiaire du métabolisme de la lysine et du tryptophane.',
    academic: {
      geometry: 'Chaîne C5 + 2 carboxyles terminaux',
      polarity: 'Très polaire',
      chemical_family: 'Acide dicarboxylique',
      bonds_summary: '4 C–C, 2 C=O, 2 C–OH et 6 C–H',
      iupac_name: 'Acide pentanedioïque',
    },
    reward_na: 3,
    difficulty_tier: 3,
  },
  {
    slug: 'adipic-acid',
    name_fr: 'Acide adipique',
    name_en: 'Adipic acid',
    graph: skeletonWithH(
      ['O', 'C', 'O', 'C', 'C', 'C', 'C', 'C', 'O', 'O'],
      [[0, 1], [1, 2], [1, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 8], [7, 9]],
      [0, 0, 1, 2, 2, 2, 2, 0, 0, 1]
    ),
    fun_description_fr:
      'L’un des deux monomères géants (avec l’hexaméthylènediamine) qui forment le Nylon 6,6 — fabriqué à plus de 3 millions de tonnes par an !',
    academic: {
      geometry: 'Chaîne C6 + 2 carboxyles terminaux',
      polarity: 'Très polaire',
      chemical_family: 'Acide dicarboxylique / Monomère',
      bonds_summary: '5 C–C, 2 C=O, 2 C–OH et 8 C–H',
      iupac_name: 'Acide hexanedioïque',
    },
    reward_na: 3,
    difficulty_tier: 3,
  },
  {
    slug: 'glycolic-acid',
    name_fr: 'Acide glycolique',
    name_en: 'Glycolic acid',
    graph: skeletonWithH(['O', 'C', 'C', 'O', 'O'], [[0, 1], [1, 2], [2, 3], [2, 4]], [1, 2, 0, 0, 1]),
    fun_description_fr:
      'Le plus petit des acides de fruits (AHA), extrait de la canne à sucre et très prisé en dermatologie pour les peelings exfoliants !',
    academic: {
      geometry: 'Carboxyle plan + groupe –CH₂OH',
      polarity: 'Très polaire',
      chemical_family: 'Acide α-hydroxylé (AHA)',
      bonds_summary: '1 C–C, 1 C=O, 2 C–OH et 2 C–H',
      iupac_name: 'Acide 2-hydroxyéthanoïque',
      pharma_note: 'Agent kératolytique et exfoliant en dermatologie.',
    },
    reward_na: 2,
    difficulty_tier: 2,
  },
  {
    slug: 'malic-acid',
    name_fr: 'Acide malique',
    name_en: 'Malic acid',
    graph: skeletonWithH(
      ['O', 'C', 'O', 'C', 'C', 'O', 'C', 'O', 'O'],
      [[0, 1], [1, 2], [1, 3], [3, 4], [4, 5], [4, 6], [6, 7], [6, 8]],
      [0, 0, 1, 2, 1, 1, 0, 0, 1]
    ),
    fun_description_fr:
      'L’acide acidulé des pommes vertes (« malum » en latin), de la rhubarbe et des bonbons qui piquent — maillon du cycle de Krebs !',
    academic: {
      geometry: 'Chaîne C4 chirale + 2 –COOH + 1 –OH',
      polarity: 'Très polaire',
      chemical_family: 'Acide dicarboxylique hydroxylé',
      bonds_summary: '3 C–C, 2 C=O, 3 C–OH et 3 C–H',
      iupac_name: 'Acide 2-hydroxybutanedioïque',
    },
    reward_na: 3,
    difficulty_tier: 3,
  },
  {
    slug: 'phthalic-acid',
    name_fr: 'Acide phtalique',
    name_en: 'Phthalic acid',
    graph: skeletonWithH(
      ['O', 'C', 'O', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'O', 'O'],
      [
        [0, 1], [1, 2], [1, 3], [3, 4], [3, 8], [4, 5], [5, 6], [6, 7],
        [7, 8], [8, 9], [9, 10], [9, 11],
      ],
      [0, 0, 1, 0, 1, 1, 1, 1, 0, 0, 0, 1]
    ),
    fun_description_fr:
      'Deux fonctions acide carboxylique côte à côte (ortho) sur un benzène : il se déshydrate aisément à chaud en anhydride phtalique !',
    academic: {
      geometry: 'Benzène plan + 2 –COOH en ortho (1,2)',
      polarity: 'Très polaire',
      chemical_family: 'Diacide aromatique',
      bonds_summary: 'Benzène + 2 groupes –COOH (1,2)',
      iupac_name: 'Acide benzène-1,2-dicarboxylique',
    },
    reward_na: 5,
    difficulty_tier: 4,
  },
  {
    slug: 'terephthalic-acid',
    name_fr: 'Acide téréphtalique',
    name_en: 'Terephthalic acid',
    graph: skeletonWithH(
      ['O', 'C', 'O', 'C', 'C', 'C', 'C', 'C', 'O', 'O', 'C', 'C'],
      [
        [0, 1], [1, 2], [1, 3], [3, 4], [3, 11], [4, 5], [5, 6], [6, 7],
        [6, 10], [7, 8], [7, 9], [10, 11],
      ],
      [0, 0, 1, 0, 1, 1, 0, 0, 0, 1, 1, 1]
    ),
    fun_description_fr:
      'Isomère para (1,4) de l’acide phtalique : assemblé avec l’éthylène glycol, il fabrique toutes les bouteilles en PET et les polaires en polyester !',
    academic: {
      geometry: 'Benzène symétrique + 2 –COOH en para (1,4)',
      polarity: 'Polaire',
      chemical_family: 'Diacide aromatique / Monomère',
      bonds_summary: 'Benzène + 2 groupes –COOH (1,4)',
      iupac_name: 'Acide benzène-1,4-dicarboxylique',
    },
    reward_na: 5,
    difficulty_tier: 4,
  },
  {
    slug: 'cinnamic-acid',
    name_fr: 'Acide cinnamique',
    name_en: 'Cinnamic acid',
    graph: skeletonWithH(
      ['O', 'C', 'O', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C'],
      [
        [0, 1], [1, 2], [1, 3], [3, 4], [4, 5], [5, 6], [5, 10], [6, 7],
        [7, 8], [8, 9], [9, 10],
      ],
      [0, 0, 1, 1, 1, 0, 1, 1, 1, 1, 1]
    ),
    fun_description_fr:
      'Extrait de l’huile de cannelle et du beurre de karité : un maillon végétal essentiel qui mène à la lignine du bois et aux flavonoïdes.',
    academic: {
      geometry: 'Système conjugué benzène–CH=CH–COOH plan',
      polarity: 'Polaire',
      chemical_family: 'Acide carboxylique aromatique',
      bonds_summary: 'Benzène + –CH=CH–COOH',
      iupac_name: 'Acide (2E)-3-phénylprop-2-énoïque',
    },
    reward_na: 5,
    difficulty_tier: 4,
  },
  {
    slug: 'gallic-acid',
    name_fr: 'Acide gallique',
    name_en: 'Gallic acid',
    graph: skeletonWithH(
      ['O', 'C', 'O', 'C', 'C', 'C', 'O', 'C', 'O', 'C', 'O', 'C'],
      [
        [0, 1], [1, 2], [1, 3], [3, 4], [3, 11], [4, 5], [5, 6], [5, 7],
        [7, 8], [7, 9], [9, 10], [9, 11],
      ],
      [0, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 1]
    ),
    fun_description_fr:
      'Tiré des noix de galle du chêne et présent dans le thé : combiné au sulfate de fer, il formait l’encre ferrogallique indélébile des manuscrits médiévaux !',
    academic: {
      geometry: 'Benzène plan + –COOH + 3 –OH adjacents',
      polarity: 'Très polaire',
      chemical_family: 'Acide phénolique / Tanin',
      bonds_summary: 'Benzène + –COOH + 3 –OH (3,4,5)',
      iupac_name: 'Acide 3,4,5-trihydroxybenzoïque',
    },
    reward_na: 5,
    difficulty_tier: 4,
  },
  {
    slug: 'tfa',
    name_fr: 'Acide trifluoroacétique (TFA)',
    name_en: 'Trifluoroacetic acid (TFA)',
    graph: skeletonWithH(
      ['O', 'C', 'O', 'C', 'F', 'F', 'F'],
      [[0, 1], [1, 2], [1, 3], [3, 4], [3, 5], [3, 6]],
      [0, 0, 1, 0, 0, 0, 0]
    ),
    fun_description_fr:
      'Trois atomes de fluor suffisent à le rendre 30 000 fois plus acide que le vinaigre ! Indispensable en synthèse peptidique et en HPLC.',
    academic: {
      geometry: 'CF₃ tétraédrique + carboxyle plan',
      polarity: 'Très polaire (acide fort organique)',
      chemical_family: 'Acide carboxylique fluoré',
      bonds_summary: '1 C–C, 3 C–F, 1 C=O et 1 C–OH',
      iupac_name: 'Acide 2,2,2-trifluoroéthanoïque',
    },
    reward_na: 3,
    difficulty_tier: 3,
  },
  {
    slug: 'trichloroacetic-acid',
    name_fr: 'Acide trichloroacétique (TCA)',
    name_en: 'Trichloroacetic acid',
    graph: skeletonWithH(
      ['O', 'C', 'O', 'C', 'Cl', 'Cl', 'Cl'],
      [[0, 1], [1, 2], [1, 3], [3, 4], [3, 5], [3, 6]],
      [0, 0, 1, 0, 0, 0, 0]
    ),
    fun_description_fr:
      'Acide organique fort utilisé en biochimie pour précipiter les protéines et en dermatologie contre les verrues rebelles.',
    academic: {
      geometry: 'CCl₃ tétraédrique + carboxyle plan',
      polarity: 'Très polaire',
      chemical_family: 'Acide carboxylique chloré',
      bonds_summary: '1 C–C, 3 C–Cl, 1 C=O et 1 C–OH',
      iupac_name: 'Acide 2,2,2-trichloroéthanoïque',
      pharma_note: 'Agent cautérisant et kératolytique dermatologique.',
    },
    reward_na: 3,
    difficulty_tier: 3,
  },
  {
    slug: 'acetic-anhydride',
    name_fr: 'Anhydride acétique',
    name_en: 'Acetic anhydride',
    graph: skeletonWithH(
      ['C', 'C', 'O', 'O', 'C', 'O', 'C'],
      [[0, 1], [1, 2], [1, 3], [3, 4], [4, 5], [4, 6]],
      [3, 0, 0, 0, 0, 0, 3]
    ),
    fun_description_fr:
      'Le réactif incontournable des TP de lycée et de fac qui transforme l’acide salicylique en aspirine en quelques minutes !',
    academic: {
      geometry: 'Deux acétyles pontés par un oxygène',
      polarity: 'Polaire',
      chemical_family: 'Anhydride d’acide',
      bonds_summary: '2 C–C, 2 C=O, 2 C–O et 6 C–H',
      iupac_name: 'Anhydride éthanoïque',
    },
    reward_na: 3,
    difficulty_tier: 3,
  },
  {
    slug: 'maleic-anhydride',
    name_fr: 'Anhydride maléique',
    name_en: 'Maleic anhydride',
    graph: skeletonWithH(
      ['O', 'C', 'C', 'C', 'C', 'O', 'O'],
      [[0, 1], [1, 2], [1, 6], [2, 3], [3, 4], [4, 5], [4, 6]],
      [0, 0, 1, 1, 0, 0, 0]
    ),
    fun_description_fr:
      'Un pentagone ultra-réactif chouchou des réactions de Diels-Alder et précurseur des résines polyester des coques de bateaux !',
    academic: {
      geometry: 'Cycle furanedione parfaitement plan (C2v)',
      polarity: 'Fortement polaire',
      chemical_family: 'Anhydride cyclique insaturé',
      bonds_summary: '1 C=C, 2 C=O, 2 C–O, 2 C–C et 2 C–H',
      iupac_name: 'Furane-2,5-dione',
    },
    reward_na: 3,
    difficulty_tier: 3,
  },
  {
    slug: 'phthalic-anhydride',
    name_fr: 'Anhydride phtalique',
    name_en: 'Phthalic anhydride',
    graph: skeletonWithH(
      ['O', 'C', 'O', 'C', 'O', 'C', 'C', 'C', 'C', 'C', 'C'],
      [
        [0, 1], [1, 2], [1, 10], [2, 3], [3, 4], [3, 5], [5, 6], [5, 10],
        [6, 7], [7, 8], [8, 9], [9, 10],
      ],
      [0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 0]
    ),
    fun_description_fr:
      'Brique industrielle géante servant à fabriquer plastifiants, peintures alkydes et indicateurs colorés comme la phénolphtaléine !',
    academic: {
      geometry: 'Bicyclique aromatique plan (6+5)',
      polarity: 'Fortement polaire',
      chemical_family: 'Anhydride cyclique aromatique',
      bonds_summary: 'Benzène fusionné à un anhydride à 5 chaînons',
      iupac_name: '2-Benzofurane-1,3-dione',
    },
    reward_na: 5,
    difficulty_tier: 4,
  },
  {
    slug: 'benzoyl-chloride',
    name_fr: 'Chlorure de benzoyle',
    name_en: 'Benzoyl chloride',
    graph: skeletonWithH(
      ['O', 'C', 'Cl', 'C', 'C', 'C', 'C', 'C', 'C'],
      [[0, 1], [1, 2], [1, 3], [3, 4], [3, 8], [4, 5], [5, 6], [6, 7], [7, 8]],
      [0, 0, 0, 0, 1, 1, 1, 1, 1]
    ),
    fun_description_fr:
      'Liquide fumant et lacrymogène utilisé pour introduire des groupes benzoyle protecteurs et fabriquer le peroxyde de benzoyle anti-acné.',
    academic: {
      geometry: 'Benzène plan + groupe –COCl coplanaire',
      polarity: 'Polaire',
      chemical_family: 'Halogénure d’acyle aromatique',
      bonds_summary: 'Benzène + 1 C=O + 1 C–Cl',
      iupac_name: 'Chlorure de benzoyle',
    },
    reward_na: 3,
    difficulty_tier: 3,
  },
  {
    slug: 'butyl-acetate',
    name_fr: 'Acétate de butyle',
    name_en: 'Butyl acetate',
    graph: skeletonWithH(
      ['C', 'C', 'C', 'C', 'O', 'C', 'O', 'C'],
      [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [5, 7]],
      [3, 2, 2, 2, 0, 0, 0, 3]
    ),
    fun_description_fr:
      'Un ester fruité à odeur de pomme et de banane utilisé dans les vernis à ongles, les laques… et comme phéromone d’alarme des abeilles !',
    academic: {
      geometry: 'Fonction ester plane + chaîne butyle',
      polarity: 'Modérément polaire',
      chemical_family: 'Ester carboxylique',
      bonds_summary: '4 C–C, 1 C=O, 2 C–O et 12 C–H',
      iupac_name: 'Éthanoate de butyle',
    },
    reward_na: 3,
    difficulty_tier: 3,
  },
  {
    slug: 'isoamyl-acetate',
    name_fr: 'Acétate d’isoamyle',
    name_en: 'Isoamyl acetate',
    graph: skeletonWithH(
      ['C', 'C', 'C', 'C', 'C', 'O', 'C', 'O', 'C'],
      [[0, 1], [1, 2], [1, 3], [3, 4], [4, 5], [5, 6], [6, 7], [6, 8]],
      [3, 1, 3, 2, 2, 0, 0, 0, 3]
    ),
    fun_description_fr:
      'Le grand classique des TP d’estérification au lycée : quelques gouttes suffisent à embaumer toute la salle d’une odeur de bonbon Arlequin à la banane !',
    academic: {
      geometry: 'Ester plan + chaîne isoamyle ramifiée',
      polarity: 'Modérément polaire',
      chemical_family: 'Ester carboxylique / Arôme',
      bonds_summary: '5 C–C, 1 C=O, 2 C–O et 14 C–H',
      iupac_name: 'Éthanoate de 3-méthylbutyle',
    },
    reward_na: 3,
    difficulty_tier: 3,
  },
  {
    slug: 'benzyl-acetate',
    name_fr: 'Acétate de benzyle',
    name_en: 'Benzyl acetate',
    graph: skeletonWithH(
      ['C', 'C', 'O', 'O', 'C', 'C', 'C', 'C', 'C', 'C', 'C'],
      [
        [0, 1], [1, 2], [1, 3], [3, 4], [4, 5], [5, 6], [5, 10], [6, 7],
        [7, 8], [8, 9], [9, 10],
      ],
      [3, 0, 0, 0, 2, 0, 1, 1, 1, 1, 1]
    ),
    fun_description_fr:
      'L’ester floral majeur de l’huile essentielle de jasmin et d’ylang-ylang, très prisé en parfumerie fine !',
    academic: {
      geometry: 'Benzène plan + pont –CH₂–O–CO–CH₃',
      polarity: 'Modérément polaire',
      chemical_family: 'Ester aromatique / Arôme',
      bonds_summary: 'Benzène + fonction ester acétate',
      iupac_name: 'Éthanoate de benzyle',
    },
    reward_na: 5,
    difficulty_tier: 4,
  },
  {
    slug: 'vinyl-acetate',
    name_fr: 'Acétate de vinyle',
    name_en: 'Vinyl acetate',
    graph: skeletonWithH(
      ['C', 'C', 'O', 'C', 'O', 'C'],
      [[0, 1], [1, 2], [2, 3], [3, 4], [3, 5]],
      [2, 1, 0, 0, 0, 3]
    ),
    fun_description_fr:
      'Le monomère qui polymérise pour former la colle blanche vinylique (colle à bois, colle d’écolier) et les bases de chewing-gum !',
    academic: {
      geometry: 'Ester plan + groupe vinyle C=C',
      polarity: 'Modérément polaire',
      chemical_family: 'Ester insaturé / Monomère',
      bonds_summary: '1 C=C, 1 C=O, 2 C–O, 1 C–C et 6 C–H',
      iupac_name: 'Éthanoate d’éthényle',
    },
    reward_na: 3,
    difficulty_tier: 3,
  },
  {
    slug: 'methyl-methacrylate',
    name_fr: 'Méthacrylate de méthyle (MMA)',
    name_en: 'Methyl methacrylate',
    graph: skeletonWithH(
      ['C', 'C', 'C', 'C', 'O', 'O', 'C'],
      [[0, 1], [1, 2], [1, 3], [3, 4], [3, 5], [5, 6]],
      [3, 0, 2, 0, 0, 0, 3]
    ),
    fun_description_fr:
      'Le monomère transparent du Plexiglas (PMMA), utilisé pour les vitres d’aquariums géants, les lentilles intraoculaires et les ciments osseux !',
    academic: {
      geometry: 'Système conjugué plan C=C–COOCH₃',
      polarity: 'Modérément polaire',
      chemical_family: 'Ester insaturé / Monomère',
      bonds_summary: '1 C=C, 1 C=O, 2 C–O, 2 C–C et 8 C–H',
      iupac_name: '2-Méthylprop-2-énoate de méthyle',
    },
    reward_na: 3,
    difficulty_tier: 3,
  },
  {
    slug: 'methyl-benzoate',
    name_fr: 'Benzoate de méthyle',
    name_en: 'Methyl benzoate',
    graph: skeletonWithH(
      ['C', 'O', 'C', 'O', 'C', 'C', 'C', 'C', 'C', 'C'],
      [[0, 1], [1, 2], [2, 3], [2, 4], [4, 5], [4, 9], [5, 6], [6, 7], [7, 8], [8, 9]],
      [3, 0, 0, 0, 0, 1, 1, 1, 1, 1]
    ),
    fun_description_fr:
      'Ester aromatique au parfum doux et fruité d’ylang-ylang et de goyave (feijoa) utilisé en parfumerie.',
    academic: {
      geometry: 'Benzène plan + ester –COOCH₃ coplanaire',
      polarity: 'Modérément polaire',
      chemical_family: 'Ester aromatique',
      bonds_summary: 'Benzène + 1 C=O + 2 C–O + –CH₃',
      iupac_name: 'Benzoate de méthyle',
    },
    reward_na: 5,
    difficulty_tier: 4,
  },
  {
    slug: 'ethyl-butyrate',
    name_fr: 'Butyrate d’éthyle',
    name_en: 'Ethyl butyrate',
    graph: skeletonWithH(
      ['C', 'C', 'C', 'C', 'O', 'O', 'C', 'C'],
      [[0, 1], [1, 2], [2, 3], [3, 4], [3, 5], [5, 6], [6, 7]],
      [3, 2, 2, 0, 0, 0, 2, 3]
    ),
    fun_description_fr:
      'Magie de la chimie : en estérifiant l’acide butyrique (odeur de beurre rance) avec l’éthanol, on obtient un délicieux parfum d’ananas et de jus d’orange !',
    academic: {
      geometry: 'Ester plan + chaînes propyle et éthyle',
      polarity: 'Modérément polaire',
      chemical_family: 'Ester carboxylique / Arôme',
      bonds_summary: '4 C–C, 1 C=O, 2 C–O et 12 C–H',
      iupac_name: 'Butanoate d’éthyle',
    },
    reward_na: 3,
    difficulty_tier: 3,
  },
  {
    slug: 'dimethyl-carbonate',
    name_fr: 'Carbonate de diméthyle (DMC)',
    name_en: 'Dimethyl carbonate',
    graph: skeletonWithH(
      ['C', 'O', 'C', 'O', 'O', 'C'],
      [[0, 1], [1, 2], [2, 3], [2, 4], [4, 5]],
      [3, 0, 0, 0, 0, 3]
    ),
    fun_description_fr:
      'Un réactif de chimie verte biodégradable qui remplace le phosgène toxique et sert de solvant électrolyte dans les batteries lithium-ion !',
    academic: {
      geometry: 'Centre carbonate plan + 2 méthyles',
      polarity: 'Faiblement polaire',
      chemical_family: 'Carbonate organique',
      bonds_summary: '1 C=O, 4 C–O et 6 C–H',
      iupac_name: 'Carbonate de diméthyle',
    },
    reward_na: 3,
    difficulty_tier: 3,
  },
  {
    slug: 'gbl',
    name_fr: 'Gamma-butyrolactone (GBL)',
    name_en: 'Gamma-butyrolactone (GBL)',
    graph: skeletonWithH(
      ['O', 'C', 'C', 'C', 'C', 'O'],
      [[0, 1], [1, 2], [1, 5], [2, 3], [3, 4], [4, 5]],
      [0, 0, 2, 2, 2, 0]
    ),
    fun_description_fr:
      'Un ester refermé en pentagone (lactone) utilisé industriellement comme solvant puissant et précurseur direct du GHB.',
    academic: {
      geometry: 'Cycle lactone à 5 chaînons quasi plan',
      polarity: 'Fortement polaire',
      chemical_family: 'Lactone (Ester cyclique)',
      bonds_summary: '3 C–C, 2 C–O, 1 C=O et 6 C–H',
      iupac_name: 'Oxolan-2-one',
    },
    reward_na: 3,
    difficulty_tier: 3,
  },
  {
    slug: 'epsilon-caprolactone',
    name_fr: 'Epsilon-caprolactone',
    name_en: 'Epsilon-caprolactone',
    graph: skeletonWithH(
      ['O', 'C', 'C', 'C', 'C', 'C', 'C', 'O'],
      [[0, 1], [1, 2], [1, 7], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7]],
      [0, 0, 2, 2, 2, 2, 2, 0]
    ),
    fun_description_fr:
      'Lactone à 7 chaînons qui s’ouvre par polymérisation pour donner la polycaprolactone (PCL), un plastique biodégradable utilisé en fils de suture !',
    academic: {
      geometry: 'Cycle lactone à 7 chaînons plissé',
      polarity: 'Polaire',
      chemical_family: 'Lactone / Monomère',
      bonds_summary: '5 C–C, 2 C–O, 1 C=O et 10 C–H',
      iupac_name: 'Oxépan-2-one',
    },
    reward_na: 3,
    difficulty_tier: 3,
  },
  {
    slug: 'diethylamine',
    name_fr: 'Diéthylamine',
    name_en: 'Diethylamine',
    graph: skeletonWithH(['C', 'C', 'N', 'C', 'C'], [[0, 1], [1, 2], [2, 3], [3, 4]], [3, 2, 1, 2, 3]),
    fun_description_fr:
      'Amine secondaire liquide volatile à odeur ammoniacale, base organique courante et précurseur de médicaments comme la lidocaïne.',
    academic: {
      geometry: 'Azote pyramidal + 2 chaînes éthyle',
      polarity: 'Polaire (basique)',
      chemical_family: 'Amine secondaire',
      bonds_summary: '2 C–C, 2 C–N, 1 N–H et 10 C–H',
      iupac_name: 'N-Éthyléthanamine',
    },
    reward_na: 3,
    difficulty_tier: 3,
  },
  {
    slug: 'triethylamine',
    name_fr: 'Triéthylamine (Et₃N)',
    name_en: 'Triethylamine',
    graph: skeletonWithH(
      ['C', 'C', 'N', 'C', 'C', 'C', 'C'],
      [[0, 1], [1, 2], [2, 3], [2, 5], [3, 4], [5, 6]],
      [3, 2, 0, 2, 3, 2, 3]
    ),
    fun_description_fr:
      'La base organique la plus utilisée au quotidien dans les laboratoires de synthèse pour piéger l’acide chlorhydrique dégagé par les réactions !',
    academic: {
      geometry: 'Pyramide trigonale autour de N + 3 éthyles',
      polarity: 'Faiblement polaire (base)',
      chemical_family: 'Amine tertiaire',
      bonds_summary: '3 C–C, 3 C–N et 15 C–H',
      iupac_name: 'N,N-Diéthyléthanamine',
    },
    reward_na: 3,
    difficulty_tier: 3,
  },
  {
    slug: 'hexamethylenediamine',
    name_fr: 'Hexaméthylènediamine',
    name_en: 'Hexamethylenediamine',
    graph: skeletonWithH(
      ['N', 'C', 'C', 'C', 'C', 'C', 'C', 'N'],
      [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7]],
      [2, 2, 2, 2, 2, 2, 2, 2]
    ),
    fun_description_fr:
      'Le binôme inséparable de l’acide adipique pour tisser le Nylon 6,6 : la fameuse expérience du « fil de nylon » tiré entre deux phases liquides !',
    academic: {
      geometry: 'Chaîne linéaire C6 terminée par 2 –NH₂',
      polarity: 'Polaire (dibase)',
      chemical_family: 'Diamine aliphatique / Monomère',
      bonds_summary: '5 C–C, 2 C–N, 4 N–H et 12 C–H',
      iupac_name: 'Hexane-1,6-diamine',
    },
    reward_na: 3,
    difficulty_tier: 3,
  },
  {
    slug: 'cadaverine',
    name_fr: 'Cadavérine',
    name_en: 'Cadaverine',
    graph: skeletonWithH(
      ['N', 'C', 'C', 'C', 'C', 'C', 'N'],
      [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6]],
      [2, 2, 2, 2, 2, 2, 2]
    ),
    fun_description_fr:
      'Juste un carbone de plus que la putrescine ! Issue de la décarboxylation bactérienne de la lysine, son nom ne laisse aucun doute sur son odeur…',
    academic: {
      geometry: 'Chaîne linéaire C5 terminée par 2 –NH₂',
      polarity: 'Polaire (dibase)',
      chemical_family: 'Polyamine biologique',
      bonds_summary: '4 C–C, 2 C–N, 4 N–H et 10 C–H',
      iupac_name: 'Pentane-1,5-diamine',
    },
    reward_na: 3,
    difficulty_tier: 3,
  },
  {
    slug: 'diphenylamine',
    name_fr: 'Diphénylamine',
    name_en: 'Diphenylamine',
    graph: skeletonWithH(
      ['C', 'C', 'C', 'C', 'N', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C'],
      [
        [0, 1], [0, 12], [1, 2], [2, 3], [3, 4], [3, 11], [4, 5], [5, 6],
        [5, 10], [6, 7], [7, 8], [8, 9], [9, 10], [11, 12],
      ],
      [1, 1, 1, 0, 1, 0, 1, 1, 1, 1, 1, 1, 1]
    ),
    fun_description_fr:
      'Antioxydant qui stabilise les poudres propulsives et protège la peau des pommes contre le brunissement en chambre froide !',
    academic: {
      geometry: 'Azote pontant 2 cycles benzéniques vrillés',
      polarity: 'Faiblement polaire',
      chemical_family: 'Amine diarylique',
      bonds_summary: '2 benzènes reliés par –NH–',
      iupac_name: 'N-Phénylaniline',
    },
    reward_na: 5,
    difficulty_tier: 4,
  },
  {
    slug: 'ethanolamine',
    name_fr: 'Éthanolamine (MEA)',
    name_en: 'Ethanolamine',
    graph: skeletonWithH(['N', 'C', 'C', 'O'], [[0, 1], [1, 2], [2, 3]], [2, 2, 2, 1]),
    fun_description_fr:
      'Mi-alcool, mi-amine : cette petite molécule capture chimiquement le CO₂ dans les fumées industrielles et les sous-marins, et compose nos membranes cellulaires !',
    academic: {
      geometry: 'Chaîne C2 portant –NH₂ et –OH',
      polarity: 'Très polaire',
      chemical_family: 'Alcanolamine',
      bonds_summary: '1 C–C, 1 C–N, 1 C–O, 2 N–H, 1 O–H et 4 C–H',
      iupac_name: '2-Aminoéthan-1-ol',
    },
    reward_na: 2,
    difficulty_tier: 2,
  },
  {
    slug: 'triethanolamine',
    name_fr: 'Triéthanolamine (TEA)',
    name_en: 'Triethanolamine',
    graph: skeletonWithH(
      ['O', 'C', 'C', 'N', 'C', 'C', 'O', 'C', 'C', 'O'],
      [[0, 1], [1, 2], [2, 3], [3, 4], [3, 7], [4, 5], [5, 6], [7, 8], [8, 9]],
      [1, 2, 2, 0, 2, 2, 1, 2, 2, 1]
    ),
    fun_description_fr:
      'Trois bras éthanol autour d’un azote central : régulateur de pH et émulsifiant très courant dans les gels cosmétiques, shampoings et ciments.',
    academic: {
      geometry: 'Azote pyramidal portant 3 bras –CH₂CH₂OH',
      polarity: 'Très polaire',
      chemical_family: 'Alcanolamine tertiaire',
      bonds_summary: '3 C–N, 3 C–C, 3 C–OH et 12 C–H',
      iupac_name: '2,2’,2’’-Nitrilotri(éthan-1-ol)',
    },
    reward_na: 3,
    difficulty_tier: 3,
  },
  {
    slug: 'edta',
    name_fr: 'EDTA (Acide éthylènediaminetétraacétique)',
    name_en: 'EDTA',
    graph: skeletonWithH(
      ['O', 'C', 'O', 'C', 'N', 'C', 'C', 'O', 'O', 'C', 'C', 'N', 'C', 'C', 'O', 'O', 'C', 'C', 'O', 'O'],
      [
        [0, 1], [1, 2], [1, 3], [3, 4], [4, 5], [4, 9], [5, 6], [6, 7],
        [6, 8], [9, 10], [10, 11], [11, 12], [11, 16], [12, 13], [13, 14], [13, 15],
        [16, 17], [17, 18], [17, 19],
      ],
      [1, 0, 0, 2, 0, 2, 0, 0, 1, 2, 2, 0, 2, 0, 0, 1, 2, 0, 0, 1]
    ),
    fun_description_fr:
      'La « pince de crabe » moléculaire ultime : ses 6 bras (2 azotes + 4 carboxylates) enferment Ca²⁺ ou Pb²⁺ dans une cage octaédrique !',
    academic: {
      geometry: 'Ligand hexadentate chélateur (2 N + 4 –COOH)',
      polarity: 'Très polaire',
      chemical_family: 'Acide aminopolycarboxylique / Chélateur',
      bonds_summary: '2 amines + 4 groupes –CH₂COOH',
      iupac_name: 'Acide 2,2’,2’’,2’’’-(éthane-1,2-diyldinitrilo)tétraacétique',
      pharma_note: 'Antidote chélateur du saturnisme (plomb) et anticoagulant des tubes de prise de sang.',
    },
    reward_na: 8,
    difficulty_tier: 5,
  },
  {
    slug: 'dmac',
    name_fr: 'Diméthylacétamide (DMAc)',
    name_en: 'Dimethylacetamide (DMAc)',
    graph: skeletonWithH(
      ['C', 'C', 'O', 'N', 'C', 'C'],
      [[0, 1], [1, 2], [1, 3], [3, 4], [3, 5]],
      [3, 0, 0, 0, 3, 3]
    ),
    fun_description_fr:
      'Grand frère du DMF : un solvant polaire aprotique ultra-puissant indispensable pour filer les fibres élastiques d’élasthanne (Lycra) !',
    academic: {
      geometry: 'Groupe amide plan sp² + 3 méthyles',
      polarity: 'Très polaire aprotique',
      chemical_family: 'Amide tertiaire / Solvant',
      bonds_summary: '1 C–C, 1 C=O, 3 C–N et 9 C–H',
      iupac_name: 'N,N-Diméthyléthanamide',
    },
    reward_na: 3,
    difficulty_tier: 3,
  },
  {
    slug: 'acrylamide',
    name_fr: 'Acrylamide',
    name_en: 'Acrylamide',
    graph: skeletonWithH(['C', 'C', 'C', 'O', 'N'], [[0, 1], [1, 2], [2, 3], [2, 4]], [2, 1, 0, 0, 2]),
    fun_description_fr:
      'Monomère des gels d’électrophorèse en biologie ; il se forme aussi en traces lors de la cuisson à très haute température des frites et du café (réaction de Maillard) !',
    academic: {
      geometry: 'Système conjugué plan C=C–CONH₂',
      polarity: 'Très polaire',
      chemical_family: 'Amide insaturé / Monomère',
      bonds_summary: '1 C=C, 1 C–C, 1 C=O, 1 C–NH₂ et 3 C–H',
      iupac_name: 'Prop-2-énamide',
    },
    reward_na: 3,
    difficulty_tier: 3,
  },
  {
    slug: 'caprolactam',
    name_fr: 'Caprolactame',
    name_en: 'Caprolactam',
    graph: skeletonWithH(
      ['O', 'C', 'C', 'C', 'C', 'C', 'C', 'N'],
      [[0, 1], [1, 2], [1, 7], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7]],
      [0, 0, 2, 2, 2, 2, 2, 1]
    ),
    fun_description_fr:
      'Un anneau amide à 7 atomes qui s’ouvre à chaud pour s’enchaîner en Nylon 6 — le matériau des cordes de guitare, filets et vêtements techniques !',
    academic: {
      geometry: 'Cycle lactame à 7 chaînons plissé',
      polarity: 'Polaire',
      chemical_family: 'Lactame / Monomère',
      bonds_summary: '5 C–C, 2 C–N, 1 C=O, 1 N–H et 10 C–H',
      iupac_name: 'Azépan-2-one',
    },
    reward_na: 3,
    difficulty_tier: 3,
  },
  {
    slug: 'nmp',
    name_fr: 'N-Méthyl-2-pyrrolidone (NMP)',
    name_en: 'N-Methyl-2-pyrrolidone (NMP)',
    graph: skeletonWithH(
      ['C', 'N', 'C', 'C', 'C', 'C', 'O'],
      [[0, 1], [1, 2], [1, 5], [2, 3], [3, 4], [4, 5], [5, 6]],
      [3, 0, 2, 2, 2, 0, 0]
    ),
    fun_description_fr:
      'Lactame méthylé à 5 chaînons très polaire utilisé comme solvant clé pour enduire les électrodes des batteries lithium-ion.',
    academic: {
      geometry: 'Cycle pyrrolidone à 5 chaînons + N–CH₃',
      polarity: 'Très polaire aprotique',
      chemical_family: 'Lactame / Solvant',
      bonds_summary: '3 C–C, 3 C–N, 1 C=O et 9 C–H',
      iupac_name: '1-Méthylpyrrolidin-2-one',
    },
    reward_na: 3,
    difficulty_tier: 3,
  },
  {
    slug: 'benzonitrile',
    name_fr: 'Benzonitrile',
    name_en: 'Benzonitrile',
    graph: skeletonWithH(
      ['N', 'C', 'C', 'C', 'C', 'C', 'C', 'C'],
      [[0, 1], [1, 2], [2, 3], [2, 7], [3, 4], [4, 5], [5, 6], [6, 7]],
      [0, 0, 0, 1, 1, 1, 1, 1]
    ),
    fun_description_fr:
      'Un benzène prolongé d’une triple liaison –C≡N à l’odeur d’amande amère : solvant utile et ligand de complexes métalliques.',
    academic: {
      geometry: 'Benzène plan + segment C–C≡N linéaire',
      polarity: 'Fortement polaire',
      chemical_family: 'Nitrile aromatique',
      bonds_summary: 'Benzène + 1 C–C + 1 C≡N',
      iupac_name: 'Benzonitrile',
    },
    reward_na: 3,
    difficulty_tier: 3,
  },
  {
    slug: 'allicin',
    name_fr: 'Allicine',
    name_en: 'Allicin',
    graph: skeletonWithH(
      ['C', 'C', 'C', 'S', 'S', 'O', 'C', 'C', 'C'],
      [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [4, 6], [6, 7], [7, 8]],
      [2, 1, 2, 0, 0, 0, 2, 1, 2]
    ),
    fun_description_fr:
      'L’arme chimique défensive de l’ail frais ! Inexistante dans la gousse intacte, elle jaillit instantanément dès qu’on l’écrase ou la coupe.',
    academic: {
      geometry: 'Thiosulfinate asymétrique + 2 groupes allyle',
      polarity: 'Polaire',
      chemical_family: 'Organosoufré / Thiosulfinate',
      bonds_summary: '2 C=C, 1 S–S, 1 S=O, 2 C–S et 10 C–H',
      iupac_name: 'S-Prop-2-én-1-yl prop-2-ène-1-sulfinothioate',
    },
    reward_na: 5,
    difficulty_tier: 4,
  },
  {
    slug: 'quinoline',
    name_fr: 'Quinoléine',
    name_en: 'Quinoline',
    graph: skeletonWithH(
      ['C', 'C', 'C', 'C', 'N', 'C', 'C', 'C', 'C', 'C'],
      [[0, 1], [0, 9], [1, 2], [2, 3], [3, 4], [3, 8], [4, 5], [5, 6], [6, 7], [7, 8], [8, 9]],
      [1, 1, 1, 0, 0, 1, 1, 1, 0, 1]
    ),
    fun_description_fr:
      'Un naphtalène avec un atome d’azote : c’est la charpente bicyclique emblématique de la quinine et des antipaludéens !',
    academic: {
      geometry: 'Bicyclique aromatique plan (10 π)',
      polarity: 'Polaire (base faible)',
      chemical_family: 'Hétérocycle azoté aromatique',
      bonds_summary: 'Benzène fusionné à une pyridine',
      iupac_name: 'Quinoléine',
    },
    reward_na: 5,
    difficulty_tier: 4,
  },
  {
    slug: 'carbazole',
    name_fr: 'Carbazole',
    name_en: 'Carbazole',
    graph: skeletonWithH(
      ['C', 'C', 'C', 'C', 'C', 'C', 'N', 'C', 'C', 'C', 'C', 'C', 'C'],
      [
        [0, 1], [0, 5], [1, 2], [2, 3], [3, 4], [3, 12], [4, 5], [4, 6],
        [6, 7], [7, 8], [7, 12], [8, 9], [9, 10], [10, 11], [11, 12],
      ],
      [1, 1, 1, 0, 0, 1, 1, 0, 1, 1, 1, 1, 0]
    ),
    fun_description_fr:
      'Un pyrrole pris en sandwich entre deux cycles benzéniques : sa capacité à transporter les charges positives en fait une star des écrans OLED !',
    academic: {
      geometry: 'Tricyclique aromatique plan (6–5–6)',
      polarity: 'Modérément polaire',
      chemical_family: 'Hétérocycle azoté polycyclique',
      bonds_summary: '2 benzènes fusionnés à un pyrrole',
      iupac_name: '9H-Carbazole',
    },
    reward_na: 5,
    difficulty_tier: 4,
  },
  {
    slug: 'leucine',
    name_fr: 'Leucine',
    name_en: 'Leucine',
    graph: skeletonWithH(
      ['C', 'C', 'C', 'C', 'C', 'N', 'C', 'O', 'O'],
      [[0, 1], [1, 2], [1, 3], [3, 4], [4, 5], [4, 6], [6, 7], [6, 8]],
      [3, 1, 3, 2, 1, 2, 0, 0, 1]
    ),
    fun_description_fr:
      'Acide aminé essentiel ramifié (BCAA) qui active directement le signal cellulaire mTOR déclenchant la synthèse des protéines musculaires !',
    academic: {
      geometry: 'Carbone α chiral + chaîne isobutyle',
      polarity: 'Chaîne latérale hydrophobe',
      chemical_family: 'Acide α-aminé essentiel',
      bonds_summary: '5 C–C, 1 C–N, 1 C=O, 1 C–OH',
      iupac_name: 'Acide (2S)-2-amino-4-méthylpentanoïque',
      pharma_note: 'Acide aminé essentiel des solutés de nutrition parentérale.',
    },
    reward_na: 5,
    difficulty_tier: 4,
  },
  {
    slug: 'isoleucine',
    name_fr: 'Isoleucine',
    name_en: 'Isoleucine',
    graph: skeletonWithH(
      ['C', 'C', 'C', 'C', 'C', 'N', 'C', 'O', 'O'],
      [[0, 1], [1, 2], [2, 3], [2, 4], [4, 5], [4, 6], [6, 7], [6, 8]],
      [3, 2, 1, 3, 1, 2, 0, 0, 1]
    ),
    fun_description_fr:
      'Isomère de constitution de la leucine possédant deux carbones chiraux : indispensable à la fabrication de l’hémoglobine.',
    academic: {
      geometry: '2 centres chiraux + chaîne sec-butyle',
      polarity: 'Chaîne latérale hydrophobe',
      chemical_family: 'Acide α-aminé essentiel',
      bonds_summary: '5 C–C, 1 C–N, 1 C=O, 1 C–OH',
      iupac_name: 'Acide (2S,3S)-2-amino-3-méthylpentanoïque',
    },
    reward_na: 5,
    difficulty_tier: 4,
  },
  {
    slug: 'phenylalanine',
    name_fr: 'Phénylalanine',
    name_en: 'Phenylalanine',
    graph: skeletonWithH(
      ['N', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'O', 'O'],
      [
        [0, 1], [1, 2], [1, 9], [2, 3], [3, 4], [3, 8], [4, 5], [5, 6],
        [6, 7], [7, 8], [9, 10], [9, 11],
      ],
      [2, 1, 2, 0, 1, 1, 1, 1, 1, 0, 0, 1]
    ),
    fun_description_fr:
      'Acide aminé aromatique essentiel converti par notre corps en tyrosine puis en dopamine — c’est aussi l’un des deux blocs de l’aspartame !',
    academic: {
      geometry: 'Benzène plan + chaîne alanine chirale',
      polarity: 'Amphiphile (cycle hydrophobe)',
      chemical_family: 'Acide α-aminé aromatique essentiel',
      bonds_summary: 'Benzène + –CH₂–CH(NH₂)–COOH',
      iupac_name: 'Acide (2S)-2-amino-3-phénylpropanoïque',
    },
    reward_na: 5,
    difficulty_tier: 4,
  },
  {
    slug: 'tyrosine',
    name_fr: 'Tyrosine',
    name_en: 'Tyrosine',
    graph: skeletonWithH(
      ['N', 'C', 'C', 'C', 'C', 'C', 'C', 'O', 'C', 'C', 'C', 'O', 'O'],
      [
        [0, 1], [1, 2], [1, 10], [2, 3], [3, 4], [3, 9], [4, 5], [5, 6],
        [6, 7], [6, 8], [8, 9], [10, 11], [10, 12],
      ],
      [2, 1, 2, 0, 1, 1, 0, 1, 1, 1, 0, 0, 1]
    ),
    fun_description_fr:
      'Découverte dans la caséine du fromage (« tyros » en grec) : elle est le précurseur direct de la dopamine, de l’adrénaline, de la mélanine et des hormones thyroïdiennes !',
    academic: {
      geometry: 'Phénol plan + chaîne alanine chirale',
      polarity: 'Polaire',
      chemical_family: 'Acide α-aminé aromatique',
      bonds_summary: 'Phénol + –CH₂–CH(NH₂)–COOH (para)',
      iupac_name: 'Acide (2S)-2-amino-3-(4-hydroxyphényl)propanoïque',
    },
    reward_na: 5,
    difficulty_tier: 4,
  },
  {
    slug: 'tryptophan',
    name_fr: 'Tryptophane',
    name_en: 'Tryptophan',
    graph: skeletonWithH(
      ['N', 'C', 'C', 'C', 'C', 'N', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'O', 'O'],
      [
        [0, 1], [1, 2], [1, 12], [2, 3], [3, 4], [3, 11], [4, 5], [5, 6],
        [6, 7], [6, 11], [7, 8], [8, 9], [9, 10], [10, 11], [12, 13], [12, 14],
      ],
      [2, 1, 2, 0, 1, 1, 0, 1, 1, 1, 1, 0, 0, 0, 1]
    ),
    fun_description_fr:
      'Le plus volumineux des 20 acides aminés standards : grâce à son cycle indole, il donne naissance à la sérotonine et à la mélatonine du sommeil !',
    academic: {
      geometry: 'Noyau indole plan + chaîne alanine chirale',
      polarity: 'Amphiphile',
      chemical_family: 'Acide α-aminé aromatique essentiel',
      bonds_summary: 'Indole + –CH₂–CH(NH₂)–COOH',
      iupac_name: 'Acide (2S)-2-amino-3-(1H-indol-3-yl)propanoïque',
    },
    reward_na: 5,
    difficulty_tier: 4,
  },
  {
    slug: 'threonine',
    name_fr: 'Thréonine',
    name_en: 'Threonine',
    graph: skeletonWithH(
      ['C', 'C', 'O', 'C', 'N', 'C', 'O', 'O'],
      [[0, 1], [1, 2], [1, 3], [3, 4], [3, 5], [5, 6], [5, 7]],
      [3, 1, 1, 1, 2, 0, 0, 1]
    ),
    fun_description_fr:
      'Le dernier des 20 acides aminés protéinogènes à avoir été découvert (1935) ! Possède deux carbones chiraux et un groupe alcool secondaire.',
    academic: {
      geometry: '2 centres chiraux + –OH + –NH₂ + –COOH',
      polarity: 'Très polaire',
      chemical_family: 'Acide α-aminé essentiel polaire',
      bonds_summary: '3 C–C, 1 C–N, 1 C=O, 2 C–OH',
      iupac_name: 'Acide (2S,3R)-2-amino-3-hydroxybutanoïque',
    },
    reward_na: 3,
    difficulty_tier: 3,
  },
  {
    slug: 'methionine',
    name_fr: 'Méthionine',
    name_en: 'Methionine',
    graph: skeletonWithH(
      ['C', 'S', 'C', 'C', 'C', 'N', 'C', 'O', 'O'],
      [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [4, 6], [6, 7], [6, 8]],
      [3, 0, 2, 2, 1, 2, 0, 0, 1]
    ),
    fun_description_fr:
      'Le signal « START » universel : presque toutes nos protéines commencent par une méthionine (codon AUG) lors de leur fabrication par le ribosome !',
    academic: {
      geometry: 'Carbone α chiral + chaîne thioéther –CH₂CH₂SCH₃',
      polarity: 'Modérément hydrophobe',
      chemical_family: 'Acide α-aminé soufré essentiel',
      bonds_summary: '3 C–C, 2 C–S, 1 C–N, 1 –COOH',
      iupac_name: 'Acide (2S)-2-amino-4-(méthylsulfanyl)butanoïque',
    },
    reward_na: 5,
    difficulty_tier: 4,
  },
  {
    slug: 'asparagine',
    name_fr: 'Asparagine',
    name_en: 'Asparagine',
    graph: skeletonWithH(
      ['N', 'C', 'O', 'C', 'C', 'N', 'C', 'O', 'O'],
      [[0, 1], [1, 2], [1, 3], [3, 4], [4, 5], [4, 6], [6, 7], [6, 8]],
      [2, 0, 0, 2, 1, 2, 0, 0, 1]
    ),
    fun_description_fr:
      'Le tout premier acide aminé isolé dans l’histoire (1806), cristallisé par Vauquelin et Robiquet à partir du jus d’asperge !',
    academic: {
      geometry: 'Carbone α chiral + amide –CONH₂',
      polarity: 'Très polaire',
      chemical_family: 'Acide α-aminé polaire',
      bonds_summary: '3 C–C, 2 C–N, 2 C=O, 1 C–OH',
      iupac_name: 'Acide (2S)-2,4-diamino-4-oxobutanoïque',
    },
    reward_na: 3,
    difficulty_tier: 3,
  },
  {
    slug: 'glutamine',
    name_fr: 'Glutamine',
    name_en: 'Glutamine',
    graph: skeletonWithH(
      ['N', 'C', 'O', 'C', 'C', 'C', 'N', 'C', 'O', 'O'],
      [[0, 1], [1, 2], [1, 3], [3, 4], [4, 5], [5, 6], [5, 7], [7, 8], [7, 9]],
      [2, 0, 0, 2, 2, 1, 2, 0, 0, 1]
    ),
    fun_description_fr:
      'L’acide aminé libre le plus abondant dans notre sang : c’est le transporteur sans danger de l’ammoniac entre les organes et le carburant des cellules immunitaires !',
    academic: {
      geometry: 'Carbone α chiral + chaîne –CH₂CH₂CONH₂',
      polarity: 'Très polaire',
      chemical_family: 'Acide α-aminé polaire',
      bonds_summary: '4 C–C, 2 C–N, 2 C=O, 1 C–OH',
      iupac_name: 'Acide (2S)-2,5-diamino-5-oxopentanoïque',
    },
    reward_na: 5,
    difficulty_tier: 4,
  },
  {
    slug: 'lysine',
    name_fr: 'Lysine',
    name_en: 'Lysine',
    graph: skeletonWithH(
      ['N', 'C', 'C', 'C', 'C', 'C', 'N', 'C', 'O', 'O'],
      [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [5, 7], [7, 8], [7, 9]],
      [2, 2, 2, 2, 2, 1, 2, 0, 0, 1]
    ),
    fun_description_fr:
      'Acide aminé essentiel basique au long bras terminé par –NH₂ : ses modifications sur les histones contrôlent l’expression de notre ADN (épigénétique) !',
    academic: {
      geometry: 'Carbone α chiral + chaîne butylamine',
      polarity: 'Très polaire (basique)',
      chemical_family: 'Acide α-aminé basique essentiel',
      bonds_summary: '5 C–C, 2 C–N, 1 C=O, 1 C–OH',
      iupac_name: 'Acide (2S)-2,6-diaminohexanoïque',
    },
    reward_na: 5,
    difficulty_tier: 4,
  },
  {
    slug: 'arginine',
    name_fr: 'Arginine',
    name_en: 'Arginine',
    graph: skeletonWithH(
      ['N', 'C', 'N', 'N', 'C', 'C', 'C', 'C', 'N', 'C', 'O', 'O'],
      [
        [0, 1], [1, 2], [1, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 8],
        [7, 9], [9, 10], [9, 11],
      ],
      [2, 0, 1, 1, 2, 2, 2, 1, 2, 0, 0, 1]
    ),
    fun_description_fr:
      'Dotée d’un groupe guanidinium ultra-basique, c’est la source biologique à partir de laquelle nos vaisseaux sanguins fabriquent le monoxyde d’azote NO !',
    academic: {
      geometry: 'Carbone α chiral + groupe guanidine plan',
      polarity: 'Très polaire (fortement basique)',
      chemical_family: 'Acide α-aminé basique',
      bonds_summary: '4 C–C, 5 C–N (guanidine + α-NH₂), 1 –COOH',
      iupac_name: 'Acide (2S)-2-amino-5-guanidinopentanoïque',
    },
    reward_na: 5,
    difficulty_tier: 4,
  },
  {
    slug: 'histidine',
    name_fr: 'Histidine',
    name_en: 'Histidine',
    graph: skeletonWithH(
      ['N', 'C', 'C', 'C', 'C', 'N', 'C', 'N', 'C', 'O', 'O'],
      [[0, 1], [1, 2], [1, 8], [2, 3], [3, 4], [3, 7], [4, 5], [5, 6], [6, 7], [8, 9], [8, 10]],
      [2, 1, 2, 0, 1, 1, 1, 0, 0, 0, 1]
    ),
    fun_description_fr:
      'Grâce au pKa proche de 7 de son anneau imidazole, elle capte et relâche les protons sur mesure dans nos enzymes et sert de précurseur à l’histamine !',
    academic: {
      geometry: 'Cycle imidazole plan + chaîne alanine chirale',
      polarity: 'Très polaire (amphotère)',
      chemical_family: 'Acide α-aminé essentiel basique',
      bonds_summary: 'Imidazole + –CH₂–CH(NH₂)–COOH',
      iupac_name: 'Acide (2S)-2-amino-3-(1H-imidazol-4-yl)propanoïque',
    },
    reward_na: 5,
    difficulty_tier: 4,
  },
  {
    slug: 'selenocysteine',
    name_fr: 'Sélénocystéine',
    name_en: 'Selenocysteine',
    graph: skeletonWithH(
      ['N', 'C', 'C', 'Se', 'C', 'O', 'O'],
      [[0, 1], [1, 2], [1, 4], [2, 3], [4, 5], [4, 6]],
      [2, 1, 2, 1, 0, 0, 1]
    ),
    fun_description_fr:
      'Le 21e acide aminé du code génétique ! Le soufre de la cystéine y est remplacé par du sélénium pour booster nos enzymes antioxydantes.',
    academic: {
      geometry: 'Carbone α chiral + groupe sélénol –CH₂SeH',
      polarity: 'Polaire',
      chemical_family: 'Acide α-aminé sélénié',
      bonds_summary: '2 C–C, 1 C–Se, 1 Se–H, 1 C–N, 1 –COOH',
      iupac_name: 'Acide (2R)-2-amino-3-sélanylpropanoïque',
    },
    reward_na: 5,
    difficulty_tier: 4,
  },
  {
    slug: 'carnitine',
    name_fr: 'Carnitine (L-Carnitine)',
    name_en: 'Carnitine',
    graph: skeletonWithH(
      ['C', 'N', 'C', 'C', 'C', 'C', 'O', 'C', 'C', 'O', 'O'],
      [[0, 1], [1, 2], [1, 3], [1, 4], [4, 5], [5, 6], [5, 7], [7, 8], [8, 9], [8, 10]],
      [3, 0, 3, 3, 2, 1, 1, 2, 0, 0, 0]
    ),
    fun_description_fr:
      'La navette moléculaire indispensable qui fait traverser la membrane des mitochondries aux acides gras pour les brûler en énergie !',
    academic: {
      geometry: 'Ammonium quaternaire tétraédrique + β-hydroxybutyrate',
      polarity: 'Très polaire (zwitterion)',
      chemical_family: 'Bétaïne / Cofacteur métabolique',
      bonds_summary: '3 C–C, 4 C–N, 1 C–OH, 1 carboxylate',
      iupac_name: '(3R)-3-Hydroxy-4-(triméthylazaniumyl)butanoate',
    },
    reward_na: 5,
    difficulty_tier: 4,
  },
  {
    slug: 'glutathione',
    name_fr: 'Glutathion (GSH)',
    name_en: 'Glutathione',
    graph: skeletonWithH(
      ['N', 'C', 'C', 'C', 'C', 'O', 'N', 'C', 'C', 'S', 'C', 'O', 'N', 'C', 'C', 'O', 'O', 'C', 'O', 'O'],
      [
        [0, 1], [1, 2], [1, 17], [2, 3], [3, 4], [4, 5], [4, 6], [6, 7],
        [7, 8], [7, 10], [8, 9], [10, 11], [10, 12], [12, 13], [13, 14], [14, 15],
        [14, 16], [17, 18], [17, 19],
      ],
      [2, 1, 2, 2, 0, 0, 1, 1, 2, 1, 0, 0, 1, 2, 0, 0, 1, 0, 0, 1]
    ),
    fun_description_fr:
      'Le garde du corps antioxydant numéro 1 de nos cellules : ce tripeptide (Glu–Cys–Gly) neutralise les radicaux libres et détoxifie le foie !',
    academic: {
      geometry: 'Tripeptide souple (liaison γ-peptidique) + thiol –SH',
      polarity: 'Très polaire',
      chemical_family: 'Tripeptide / Antioxydant',
      bonds_summary: '2 liaisons peptidiques, 2 –COOH, 1 –NH₂, 1 –SH',
      iupac_name: 'Acide (2S)-2-amino-5-[[(2R)-1-(carboxyméthylamino)-1-oxo-3-sulfanylpropan-2-yl]amino]-5-oxopentanoïque',
    },
    reward_na: 8,
    difficulty_tier: 5,
  },
  {
    slug: 'xylose',
    name_fr: 'Xylose (D-Xylopyranose)',
    name_en: 'Xylose',
    graph: skeletonWithH(
      ['O', 'C', 'C', 'O', 'C', 'O', 'C', 'O', 'C', 'O'],
      [[0, 1], [1, 2], [1, 8], [2, 3], [3, 4], [4, 5], [4, 6], [6, 7], [6, 8], [8, 9]],
      [1, 1, 2, 0, 1, 1, 1, 1, 1, 1]
    ),
    fun_description_fr:
      'Le « sucre de bois » (du grec « xylon ») abondant dans l’écorce de bouleau et la paille : son hydrogénation donne le xylitol !',
    academic: {
      geometry: 'Cycle pyranose à 6 chaînons en chaise',
      polarity: 'Très polaire',
      chemical_family: 'Aldopentose / Glucide',
      bonds_summary: 'Cycle 5 C + 1 O + 4 groupes –OH',
      iupac_name: 'D-Xylopyranose',
    },
    reward_na: 5,
    difficulty_tier: 4,
    auto_unlock_isomers: [
      {
        name_fr: 'Arabinose & Lyxose (épimères aldopentopyranoses)',
        type: 'stereoisomer',
        note_fr: 'Même graphe cyclique C₅H₁₀O₅ (diffèrent uniquement par l’orientation 3D des groupes –OH).',
      },
    ],
  },
  {
    slug: 'sucrose',
    name_fr: 'Saccharose (Sucre de table)',
    name_en: 'Sucrose',
    graph: skeletonWithH(
      ['O', 'C', 'C', 'O', 'C', 'O', 'C', 'C', 'O', 'O', 'C', 'C', 'O', 'C', 'O', 'C', 'O', 'C', 'O', 'C', 'O', 'C', 'O'],
      [
        [0, 1], [1, 2], [2, 3], [2, 21], [3, 4], [4, 5], [4, 17], [5, 6],
        [6, 7], [6, 9], [6, 15], [7, 8], [9, 10], [10, 11], [10, 13], [11, 12],
        [13, 14], [13, 15], [15, 16], [17, 18], [17, 19], [19, 20], [19, 21], [21, 22],
      ],
      [1, 2, 1, 0, 1, 0, 0, 2, 1, 0, 1, 2, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1]
    ),
    fun_description_fr:
      'Notre sucre de table extrait de la betterave et de la canne à sucre : un glucose (hexagone) marié à un fructose (pentagone) par un pont oxygène !',
    academic: {
      geometry: 'Disaccharide pyranose–furanose (liaison α-1,β-2)',
      polarity: 'Très polaire (très soluble)',
      chemical_family: 'Disaccharide / Glucide',
      bonds_summary: 'Cycle 6 + cycle 5 reliés par C–O–C + 8 –OH',
      iupac_name: 'β-D-Fructofuranosyl α-D-glucopyranoside',
    },
    reward_na: 8,
    difficulty_tier: 5,
  },
  {
    slug: 'lactose',
    name_fr: 'Lactose',
    name_en: 'Lactose',
    graph: skeletonWithH(
      ['O', 'C', 'C', 'O', 'C', 'O', 'C', 'C', 'O', 'C', 'O', 'C', 'O', 'O', 'C', 'C', 'O', 'C', 'O', 'C', 'O', 'C', 'O'],
      [
        [0, 1], [1, 2], [2, 3], [2, 21], [3, 4], [4, 5], [4, 17], [5, 6],
        [6, 7], [6, 14], [7, 8], [7, 9], [9, 10], [9, 11], [11, 12], [11, 13],
        [13, 14], [14, 15], [15, 16], [17, 18], [17, 19], [19, 20], [19, 21], [21, 22],
      ],
      [1, 2, 1, 0, 1, 0, 1, 1, 1, 1, 1, 1, 1, 0, 1, 2, 1, 1, 1, 1, 1, 1, 1]
    ),
    fun_description_fr:
      'Le sucre naturel du lait des mammifères (galactose + glucose en liaison 1→4) : il faut l’enzyme lactase pour le couper lors de la digestion !',
    academic: {
      geometry: 'Disaccharide de 2 pyranoses en liaison 1→4',
      polarity: 'Très polaire',
      chemical_family: 'Disaccharide / Glucide',
      bonds_summary: '2 cycles pyranose reliés en 1→4 + 8 –OH',
      iupac_name: 'β-D-Galactopyranosyl-(1→4)-D-glucopyranose',
    },
    reward_na: 8,
    difficulty_tier: 5,
    auto_unlock_isomers: [
      {
        name_fr: 'Maltose (sucre de malt)',
        type: 'stereoisomer',
        note_fr: 'Liaison α(1→4) entre deux glucoses : même graphe C₁₂H₂₂O₁₁, issu de la digestion de l’amidon.',
      },
      {
        name_fr: 'Cellobiose',
        type: 'stereoisomer',
        note_fr: 'Liaison β(1→4) entre deux glucoses : unité répétitive de la cellulose du bois.',
      },
    ],
  },
  {
    slug: 'trehalose',
    name_fr: 'Tréhalose',
    name_en: 'Trehalose',
    graph: skeletonWithH(
      ['O', 'C', 'C', 'O', 'C', 'O', 'C', 'O', 'C', 'C', 'O', 'C', 'O', 'C', 'O', 'C', 'O', 'C', 'O', 'C', 'O', 'C', 'O'],
      [
        [0, 1], [1, 2], [2, 3], [2, 21], [3, 4], [4, 5], [4, 17], [5, 6],
        [6, 7], [6, 15], [7, 8], [8, 9], [8, 11], [9, 10], [11, 12], [11, 13],
        [13, 14], [13, 15], [15, 16], [17, 18], [17, 19], [19, 20], [19, 21], [21, 22],
      ],
      [1, 2, 1, 0, 1, 0, 1, 0, 1, 2, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1]
    ),
    fun_description_fr:
      'Le secret d’invincibilité des tardigrades et des plantes de résurrection : ce double glucose symétrique (1↔1) vitrifie leurs cellules sans les détruire !',
    academic: {
      geometry: 'Disaccharide symétrique pyranose–pyranose (1↔1)',
      polarity: 'Très polaire',
      chemical_family: 'Disaccharide / Cryoprotecteur',
      bonds_summary: '2 cycles glucopyranose reliés en 1↔1 + 8 –OH',
      iupac_name: 'α-D-Glucopyranosyl α-D-glucopyranoside',
    },
    reward_na: 8,
    difficulty_tier: 5,
  },
  {
    slug: 'sorbitol',
    name_fr: 'Sorbitol (Glucitol)',
    name_en: 'Sorbitol',
    graph: skeletonWithH(
      ['O', 'C', 'C', 'O', 'C', 'O', 'C', 'O', 'C', 'O', 'C', 'O'],
      [
        [0, 1], [1, 2], [2, 3], [2, 4], [4, 5], [4, 6], [6, 7], [6, 8],
        [8, 9], [8, 10], [10, 11],
      ],
      [1, 2, 1, 1, 1, 1, 1, 1, 1, 1, 2, 1]
    ),
    fun_description_fr:
      'Un sucre-alcool présent dans les baies du sorbier et les pruneaux : il sucre les chewing-gums sans provoquer de caries et donne une sensation de fraîcheur !',
    academic: {
      geometry: 'Chaîne linéaire C6 portant 6 groupes –OH',
      polarity: 'Très polaire',
      chemical_family: 'Polyol / Édulcorant',
      bonds_summary: '5 C–C, 6 C–OH et 8 C–H',
      iupac_name: '(2S,3R,4R,5R)-Hexane-1,2,3,4,5,6-hexol',
      pharma_note: 'Laxatif osmotique et excipient édulcorant sans sucre.',
    },
    reward_na: 5,
    difficulty_tier: 4,
    auto_unlock_isomers: [
      {
        name_fr: 'Mannitol',
        type: 'stereoisomer',
        note_fr: 'Stéréoisomère C2 du sorbitol, utilisé à l’hôpital comme diurétique osmotique contre l’œdème cérébral.',
      },
    ],
  },
  {
    slug: 'xylitol',
    name_fr: 'Xylitol',
    name_en: 'Xylitol',
    graph: skeletonWithH(
      ['O', 'C', 'C', 'O', 'C', 'O', 'C', 'O', 'C', 'O'],
      [[0, 1], [1, 2], [2, 3], [2, 4], [4, 5], [4, 6], [6, 7], [6, 8], [8, 9]],
      [1, 2, 1, 1, 1, 1, 1, 1, 2, 1]
    ),
    fun_description_fr:
      'Sucre de bouleau au goût aussi sucré que le saccharose mais 40 % moins calorique : les bactéries des caries sont incapables de le métaboliser !',
    academic: {
      geometry: 'Chaîne linéaire C5 (méso) portant 5 –OH',
      polarity: 'Très polaire',
      chemical_family: 'Polyol / Édulcorant',
      bonds_summary: '4 C–C, 5 C–OH et 7 C–H',
      iupac_name: '(2R,3r,4S)-Pentane-1,2,3,4,5-pentol',
    },
    reward_na: 5,
    difficulty_tier: 4,
  },
  {
    slug: 'erythritol',
    name_fr: 'Érythritol',
    name_en: 'Erythritol',
    graph: skeletonWithH(
      ['O', 'C', 'C', 'O', 'C', 'O', 'C', 'O'],
      [[0, 1], [1, 2], [2, 3], [2, 4], [4, 5], [4, 6], [6, 7]],
      [1, 2, 1, 1, 1, 1, 2, 1]
    ),
    fun_description_fr:
      'Polyol à 4 carbones presque zéro calorie présent dans les melons et poires, à l’effet rafraîchissant marqué quand il fond sur la langue.',
    academic: {
      geometry: 'Chaîne C4 (forme méso) portant 4 –OH',
      polarity: 'Très polaire',
      chemical_family: 'Polyol / Édulcorant',
      bonds_summary: '3 C–C, 4 C–OH et 6 C–H',
      iupac_name: '(2R,3S)-Butane-1,2,3,4-tétrol',
    },
    reward_na: 3,
    difficulty_tier: 3,
  },
  {
    slug: 'inositol',
    name_fr: 'Inositol (myo-Inositol)',
    name_en: 'Inositol',
    graph: skeletonWithH(
      ['O', 'C', 'C', 'O', 'C', 'O', 'C', 'O', 'C', 'O', 'C', 'O'],
      [
        [0, 1], [1, 2], [1, 10], [2, 3], [2, 4], [4, 5], [4, 6], [6, 7],
        [6, 8], [8, 9], [8, 10], [10, 11],
      ],
      [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1]
    ),
    fun_description_fr:
      'Un cyclohexane hérissé de 6 groupes –OH : même formule C₆H₁₂O₆ que le glucose, mais c’est un messager intracellulaire clé (IP₃) !',
    academic: {
      geometry: 'Cycle cyclohexane chaise + 6 groupes –OH',
      polarity: 'Très polaire',
      chemical_family: 'Cyclitol / Messager cellulaire',
      bonds_summary: '6 C–C cycliques, 6 C–OH et 6 C–H',
      iupac_name: 'Cyclohexane-1,2,3,4,5,6-hexol',
    },
    reward_na: 5,
    difficulty_tier: 4,
  },
  {
    slug: 'glucosamine',
    name_fr: 'Glucosamine',
    name_en: 'Glucosamine',
    graph: skeletonWithH(
      ['N', 'C', 'C', 'O', 'O', 'C', 'C', 'O', 'C', 'O', 'C', 'O'],
      [
        [0, 1], [1, 2], [1, 10], [2, 3], [2, 4], [4, 5], [5, 6], [5, 8],
        [6, 7], [8, 9], [8, 10], [10, 11],
      ],
      [2, 1, 1, 1, 0, 1, 2, 1, 1, 1, 1, 1]
    ),
    fun_description_fr:
      'Un glucose où un groupe –OH a cédé sa place à une amine –NH₂ : la brique de base de notre cartilage articulaire et de la carapace des crustacés !',
    academic: {
      geometry: 'Cycle pyranose chaise + –NH₂ en C2',
      polarity: 'Très polaire',
      chemical_family: 'Aminosucre / Glucide',
      bonds_summary: 'Cycle pyranose + 1 –NH₂ + 4 –OH',
      iupac_name: '2-Amino-2-désoxy-D-glucopyranose',
      pharma_note: 'Constituant des protéoglycanes du cartilage articulaire.',
    },
    reward_na: 5,
    difficulty_tier: 4,
  },
  {
    slug: 'glucuronic-acid',
    name_fr: 'Acide glucuronique',
    name_en: 'Glucuronic acid',
    graph: skeletonWithH(
      ['O', 'C', 'O', 'C', 'O', 'C', 'O', 'C', 'O', 'C', 'O', 'C', 'O'],
      [
        [0, 1], [1, 2], [1, 3], [3, 4], [3, 11], [4, 5], [5, 6], [5, 7],
        [7, 8], [7, 9], [9, 10], [9, 11], [11, 12],
      ],
      [0, 0, 1, 1, 0, 1, 1, 1, 1, 1, 1, 1, 1]
    ),
    fun_description_fr:
      'L’étiquette de recyclage du foie : en greffant cet acide dérivé du glucose sur les médicaments ou toxines, l’organisme les rend solubles pour les éliminer !',
    academic: {
      geometry: 'Cycle pyranose chaise + fonction –COOH en C6',
      polarity: 'Très polaire (acide)',
      chemical_family: 'Acide uronique / Glucide',
      bonds_summary: 'Cycle pyranose + 4 –OH + 1 –COOH',
      iupac_name: 'Acide D-glucopyranuronique',
    },
    reward_na: 5,
    difficulty_tier: 4,
  },
  {
    slug: 'lauric-acid',
    name_fr: 'Acide laurique',
    name_en: 'Lauric acid',
    graph: skeletonWithH(
      ['C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'O', 'O'],
      [
        [0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 8],
        [8, 9], [9, 10], [10, 11], [11, 12], [11, 13],
      ],
      [3, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 0, 0, 1]
    ),
    fun_description_fr:
      'Constitue près de la moitié des lipides de l’huile de coco et de laurier : c’est l’acide gras chouchou des savonniers pour obtenir une mousse abondante !',
    academic: {
      geometry: 'Chaîne saturée C12 + carboxyle plan',
      polarity: 'Amphiphile',
      chemical_family: 'Acide gras saturé (C12:0)',
      bonds_summary: '11 C–C, 1 C=O, 1 C–OH et 23 C–H',
      iupac_name: 'Acide dodécanoïque',
    },
    reward_na: 5,
    difficulty_tier: 4,
  },
  {
    slug: 'myristic-acid',
    name_fr: 'Acide myristique',
    name_en: 'Myristic acid',
    graph: skeletonWithH(
      ['C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'O', 'O'],
      [
        [0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 8],
        [8, 9], [9, 10], [10, 11], [11, 12], [12, 13], [13, 14], [13, 15],
      ],
      [3, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 0, 0, 1]
    ),
    fun_description_fr:
      'Isolé pour la première fois dans le beurre de noix de muscade (« Myristica fragrans ») : nos cellules l’attachent aux protéines pour les ancrer aux membranes.',
    academic: {
      geometry: 'Chaîne saturée C14 + carboxyle plan',
      polarity: 'Amphiphile',
      chemical_family: 'Acide gras saturé (C14:0)',
      bonds_summary: '13 C–C, 1 C=O, 1 C–OH et 27 C–H',
      iupac_name: 'Acide tétradécanoïque',
    },
    reward_na: 5,
    difficulty_tier: 4,
  },
  {
    slug: 'palmitic-acid',
    name_fr: 'Acide palmitique',
    name_en: 'Palmitic acid',
    graph: skeletonWithH(
      ['C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'O', 'O'],
      [
        [0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 8],
        [8, 9], [9, 10], [10, 11], [11, 12], [12, 13], [13, 14], [14, 15], [15, 16],
        [15, 17],
      ],
      [3, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 0, 0, 1]
    ),
    fun_description_fr:
      'L’acide gras saturé le plus abondant du monde vivant (huile de palme, beurre, membranes humaines) — et le premier fabriqué par notre foie !',
    academic: {
      geometry: 'Chaîne saturée C16 + carboxyle plan',
      polarity: 'Amphiphile',
      chemical_family: 'Acide gras saturé (C16:0)',
      bonds_summary: '15 C–C, 1 C=O, 1 C–OH et 31 C–H',
      iupac_name: 'Acide hexadécanoïque',
    },
    reward_na: 5,
    difficulty_tier: 4,
  },
  {
    slug: 'stearic-acid',
    name_fr: 'Acide stéarique',
    name_en: 'Stearic acid',
    graph: skeletonWithH(
      ['C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'O', 'O'],
      [
        [0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 8],
        [8, 9], [9, 10], [10, 11], [11, 12], [12, 13], [13, 14], [14, 15], [15, 16],
        [16, 17], [17, 18], [17, 19],
      ],
      [3, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 0, 0, 1]
    ),
    fun_description_fr:
      'Sa chaîne droite de 18 carbones en fait un solide cireux (beurre de cacao, bougies à la stéarine) découvert par le chimiste français Michel-Eugène Chevreul !',
    academic: {
      geometry: 'Chaîne saturée C18 + carboxyle plan',
      polarity: 'Amphiphile',
      chemical_family: 'Acide gras saturé (C18:0)',
      bonds_summary: '17 C–C, 1 C=O, 1 C–OH et 35 C–H',
      iupac_name: 'Acide octadécanoïque',
    },
    reward_na: 5,
    difficulty_tier: 4,
  },
  {
    slug: 'oleic-acid',
    name_fr: 'Acide oléique (Oméga-9)',
    name_en: 'Oleic acid',
    graph: skeletonWithH(
      ['C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'O', 'O'],
      [
        [0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 8],
        [8, 9], [9, 10], [10, 11], [11, 12], [12, 13], [13, 14], [14, 15], [15, 16],
        [16, 17], [17, 18], [17, 19],
      ],
      [3, 2, 2, 2, 2, 2, 2, 2, 1, 1, 2, 2, 2, 2, 2, 2, 2, 0, 0, 1]
    ),
    fun_description_fr:
      'Le roi de l’huile d’olive (« oleum ») ! Sa double liaison cis crée un coude qui empêche les chaînes de s’empiler, gardant l’huile liquide à température ambiante.',
    academic: {
      geometry: 'Chaîne C18 coudée par 1 C=C cis en C9',
      polarity: 'Amphiphile',
      chemical_family: 'Acide gras mono-insaturé (ω-9)',
      bonds_summary: '1 C=C, 16 C–C, 1 C=O, 1 C–OH et 33 C–H',
      iupac_name: 'Acide (9Z)-octadéc-9-énoïque',
    },
    reward_na: 5,
    difficulty_tier: 4,
  },
  {
    slug: 'linoleic-acid',
    name_fr: 'Acide linoléique (Oméga-6)',
    name_en: 'Linoleic acid',
    graph: skeletonWithH(
      ['C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'O', 'O'],
      [
        [0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 8],
        [8, 9], [9, 10], [10, 11], [11, 12], [12, 13], [13, 14], [14, 15], [15, 16],
        [16, 17], [17, 18], [17, 19],
      ],
      [3, 2, 2, 2, 2, 1, 1, 2, 1, 1, 2, 2, 2, 2, 2, 2, 2, 0, 0, 1]
    ),
    fun_description_fr:
      'Acide gras essentiel oméga-6 abondant dans les huiles de tournesol et de noix : indispensable à l’étanchéité de notre peau !',
    academic: {
      geometry: 'Chaîne C18 à 2 coudes cis (C9, C12)',
      polarity: 'Amphiphile',
      chemical_family: 'Acide gras polyinsaturé (ω-6)',
      bonds_summary: '2 C=C, 15 C–C, 1 –COOH et 31 C–H',
      iupac_name: 'Acide (9Z,12Z)-octadéca-9,12-diénoïque',
    },
    reward_na: 5,
    difficulty_tier: 4,
  },
  {
    slug: 'alpha-linolenic-acid',
    name_fr: 'Acide α-linolénique (Oméga-3 / ALA)',
    name_en: 'Alpha-linolenic acid (ALA)',
    graph: skeletonWithH(
      ['C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'O', 'O'],
      [
        [0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 8],
        [8, 9], [9, 10], [10, 11], [11, 12], [12, 13], [13, 14], [14, 15], [15, 16],
        [16, 17], [17, 18], [17, 19],
      ],
      [3, 2, 1, 1, 2, 1, 1, 2, 1, 1, 2, 2, 2, 2, 2, 2, 2, 0, 0, 1]
    ),
    fun_description_fr:
      'Le chef de file végétal des oméga-3 (graines de lin, chia, colza, noix) que notre corps ne peut pas fabriquer et doit trouver dans l’assiette !',
    academic: {
      geometry: 'Chaîne C18 très recourbée (3 C=C cis)',
      polarity: 'Amphiphile',
      chemical_family: 'Acide gras polyinsaturé essentiel (ω-3)',
      bonds_summary: '3 C=C, 14 C–C, 1 –COOH et 29 C–H',
      iupac_name: 'Acide (9Z,12Z,15Z)-octadéca-9,12,15-triénoïque',
    },
    reward_na: 5,
    difficulty_tier: 4,
  },
  {
    slug: 'arachidonic-acid',
    name_fr: 'Acide arachidonique',
    name_en: 'Arachidonic acid',
    graph: skeletonWithH(
      ['C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'O', 'O'],
      [
        [0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 8],
        [8, 9], [9, 10], [10, 11], [11, 12], [12, 13], [13, 14], [14, 15], [15, 16],
        [16, 17], [17, 18], [18, 19], [19, 20], [19, 21],
      ],
      [3, 2, 2, 2, 2, 1, 1, 2, 1, 1, 2, 1, 1, 2, 1, 1, 2, 2, 2, 0, 0, 1]
    ),
    fun_description_fr:
      'Libéré par nos membranes lors d’une blessure, il est transformé par les enzymes COX en prostaglandines de la douleur — la voie exacte que bloquent l’aspirine et l’ibuprofène !',
    academic: {
      geometry: 'Chaîne C20 en épingle à cheveux (4 C=C cis)',
      polarity: 'Amphiphile',
      chemical_family: 'Acide gras polyinsaturé (ω-6)',
      bonds_summary: '4 C=C, 15 C–C, 1 –COOH et 31 C–H',
      iupac_name: 'Acide (5Z,8Z,11Z,14Z)-icosa-5,8,11,14-tétraénoïque',
    },
    reward_na: 8,
    difficulty_tier: 5,
  },
  {
    slug: 'epa',
    name_fr: 'Acide eicosapentaénoïque (EPA)',
    name_en: 'Eicosapentaenoic acid (EPA)',
    graph: skeletonWithH(
      ['C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'O', 'O'],
      [
        [0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 8],
        [8, 9], [9, 10], [10, 11], [11, 12], [12, 13], [13, 14], [14, 15], [15, 16],
        [16, 17], [17, 18], [18, 19], [19, 20], [19, 21],
      ],
      [3, 2, 1, 1, 2, 1, 1, 2, 1, 1, 2, 1, 1, 2, 1, 1, 2, 2, 2, 0, 0, 1]
    ),
    fun_description_fr:
      'Oméga-3 marin à 5 doubles liaisons synthétisé par les microalgues et réputé pour ses effets anti-inflammatoires et cardioprotecteurs.',
    academic: {
      geometry: 'Chaîne C20 fortement recourbée (5 C=C cis)',
      polarity: 'Amphiphile',
      chemical_family: 'Acide gras polyinsaturé (ω-3)',
      bonds_summary: '5 C=C, 14 C–C, 1 –COOH et 29 C–H',
      iupac_name: 'Acide (5Z,8Z,11Z,14Z,17Z)-icosa-5,8,11,14,17-pentaénoïque',
    },
    reward_na: 8,
    difficulty_tier: 5,
  },
  {
    slug: 'dha',
    name_fr: 'Acide docosahexaénoïque (DHA)',
    name_en: 'Docosahexaenoic acid (DHA)',
    graph: skeletonWithH(
      ['C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'O', 'O'],
      [
        [0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 8],
        [8, 9], [9, 10], [10, 11], [11, 12], [12, 13], [13, 14], [14, 15], [15, 16],
        [16, 17], [17, 18], [18, 19], [19, 20], [20, 21], [21, 22], [21, 23],
      ],
      [3, 2, 1, 1, 2, 1, 1, 2, 1, 1, 2, 1, 1, 2, 1, 1, 2, 1, 1, 2, 2, 0, 0, 1]
    ),
    fun_description_fr:
      'Un oméga-3 ultra-fluide à 6 doubles liaisons qui forme une grande partie des membranes de nos neurones et des photorécepteurs de notre rétine !',
    academic: {
      geometry: 'Chaîne C22 hélicoïdale souple (6 C=C cis)',
      polarity: 'Amphiphile',
      chemical_family: 'Acide gras polyinsaturé (ω-3)',
      bonds_summary: '6 C=C, 15 C–C, 1 –COOH et 31 C–H',
      iupac_name: 'Acide (4Z,7Z,10Z,13Z,16Z,19Z)-docosa-4,7,10,13,16,19-hexaénoïque',
    },
    reward_na: 8,
    difficulty_tier: 5,
  },
  {
    slug: 'cholesterol',
    name_fr: 'Cholestérol',
    name_en: 'Cholesterol',
    graph: skeletonWithH(
      ['C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'O', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C'],
      [
        [0, 1], [1, 2], [1, 3], [3, 4], [4, 5], [5, 6], [6, 7], [6, 8],
        [8, 9], [8, 26], [9, 10], [10, 11], [11, 12], [11, 26], [12, 13], [12, 23],
        [13, 14], [14, 15], [15, 16], [15, 21], [16, 17], [17, 18], [17, 19], [19, 20],
        [20, 21], [21, 22], [21, 23], [23, 24], [24, 25], [25, 26], [26, 27],
      ],
      [3, 1, 3, 2, 2, 2, 1, 3, 1, 2, 2, 1, 1, 2, 1, 0, 2, 1, 1, 2, 2, 0, 3, 1, 2, 2, 0, 3]
    ),
    fun_description_fr:
      'Souvent diabolisé, il est pourtant vital ! Ce stérol à 4 cycles rigidifie nos membranes cellulaires et sert de matière première à la vitamine D et à nos hormones stéroïdes.',
    academic: {
      geometry: 'Noyau stéroïde tétracyclique (6–6–6–5) + chaîne C8',
      polarity: 'Amphiphile (très lipophile)',
      chemical_family: 'Stérol / Lipide',
      bonds_summary: '4 cycles soudés + 1 C=C + 1 –OH + chaîne alkyle',
      iupac_name: 'Cholest-5-én-3β-ol',
    },
    reward_na: 8,
    difficulty_tier: 5,
  },
  {
    slug: 'ergosterol',
    name_fr: 'Ergostérol (Provitamine D₂)',
    name_en: 'Ergosterol',
    graph: skeletonWithH(
      ['C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'O', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C'],
      [
        [0, 1], [1, 2], [1, 3], [3, 4], [3, 5], [5, 6], [6, 7], [7, 8],
        [7, 9], [9, 10], [9, 27], [10, 11], [11, 12], [12, 13], [12, 27], [13, 14],
        [13, 24], [14, 15], [15, 16], [16, 17], [16, 22], [17, 18], [18, 19], [18, 20],
        [20, 21], [21, 22], [22, 23], [22, 24], [24, 25], [25, 26], [26, 27], [27, 28],
      ],
      [3, 1, 3, 1, 3, 1, 1, 1, 3, 1, 2, 2, 1, 0, 1, 1, 0, 2, 1, 1, 2, 2, 0, 3, 1, 2, 2, 0, 3]
    ),
    fun_description_fr:
      'L’équivalent du cholestérol chez les champignons et levures : sous les rayons UV, son cycle B s’ouvre pour fabriquer la vitamine D₂ !',
    academic: {
      geometry: 'Noyau stéroïde (diène conjugué en cycle B) + chaîne C9',
      polarity: 'Amphiphile (lipophile)',
      chemical_family: 'Stérol fongique / Provitamine D₂',
      bonds_summary: '4 cycles + 3 C=C + 1 –OH',
      iupac_name: 'Ergosta-5,7,22-trién-3β-ol',
    },
    reward_na: 8,
    difficulty_tier: 5,
  },
  {
    slug: 'cholic-acid',
    name_fr: 'Acide cholique',
    name_en: 'Cholic acid',
    graph: skeletonWithH(
      ['C', 'C', 'C', 'C', 'C', 'O', 'O', 'C', 'C', 'C', 'C', 'C', 'C', 'O', 'C', 'C', 'C', 'C', 'O', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'O', 'C', 'C'],
      [
        [0, 1], [1, 2], [1, 7], [2, 3], [3, 4], [4, 5], [4, 6], [7, 8],
        [7, 27], [8, 9], [9, 10], [10, 11], [10, 27], [11, 12], [11, 23], [12, 13],
        [12, 14], [14, 15], [15, 16], [15, 21], [16, 17], [17, 18], [17, 19], [19, 20],
        [20, 21], [21, 22], [21, 23], [23, 24], [24, 25], [25, 26], [25, 27], [27, 28],
      ],
      [3, 1, 2, 2, 0, 0, 1, 1, 2, 2, 1, 1, 1, 1, 2, 1, 2, 1, 1, 2, 2, 0, 3, 1, 2, 1, 1, 0, 3]
    ),
    fun_description_fr:
      'Un détergent naturel fabriqué par notre foie à partir du cholestérol : dans la bile, il émulsionne les graisses alimentaires pour permettre leur digestion !',
    academic: {
      geometry: 'Noyau stéroïde amphiphile (3 –OH sur une face) + –COOH',
      polarity: 'Fortement amphiphile',
      chemical_family: 'Acide biliaire / Stéroïde',
      bonds_summary: '4 cycles saturés + 3 –OH + chaîne –COOH',
      iupac_name: 'Acide 3α,7α,12α-trihydroxy-5β-cholan-24-oïque',
      pharma_note: 'Traitement de déficits rares de synthèse des acides biliaires.',
    },
    reward_na: 8,
    difficulty_tier: 5,
  },
  {
    slug: 'atp',
    name_fr: 'ATP (Adénosine triphosphate)',
    name_en: 'Adenosine triphosphate (ATP)',
    graph: skeletonWithH(
      ['N', 'C', 'N', 'C', 'N', 'C', 'C', 'N', 'C', 'N', 'C', 'O', 'C', 'C', 'O', 'P', 'O', 'O', 'O', 'P', 'O', 'O', 'O', 'P', 'O', 'O', 'O', 'C', 'O', 'C', 'O'],
      [
        [0, 1], [1, 2], [1, 6], [2, 3], [3, 4], [4, 5], [5, 6], [5, 9],
        [6, 7], [7, 8], [8, 9], [9, 10], [10, 11], [10, 29], [11, 12], [12, 13],
        [12, 27], [13, 14], [14, 15], [15, 16], [15, 17], [15, 18], [18, 19], [19, 20],
        [19, 21], [19, 22], [22, 23], [23, 24], [23, 25], [23, 26], [27, 28], [27, 29],
        [29, 30],
      ],
      [2, 0, 0, 1, 0, 0, 0, 0, 1, 0, 1, 0, 1, 2, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 1, 1, 1, 1, 1]
    ),
    fun_description_fr:
      'La batterie universelle de toute forme de vie sur Terre ! Chaque jour, notre corps recycle environ son propre poids en molécules d’ATP pour bouger et penser !',
    academic: {
      geometry: 'Adénine plane + ribose + chaîne triphosphate',
      polarity: 'Très polaire (hydrosoluble)',
      chemical_family: 'Nucléotide / Transporteur d’énergie',
      bonds_summary: 'Adénine + ribose + 3 groupes phosphate liés',
      iupac_name: '5’-Triphosphate d’adénosine',
      pharma_note: 'Anti-arythmique hospitalier d’urgence (Striadyne) dans certaines tachycardies.',
    },
    reward_na: 8,
    difficulty_tier: 5,
  },
  {
    slug: 'adp',
    name_fr: 'ADP (Adénosine diphosphate)',
    name_en: 'Adenosine diphosphate (ADP)',
    graph: skeletonWithH(
      ['N', 'C', 'N', 'C', 'N', 'C', 'C', 'N', 'C', 'N', 'C', 'O', 'C', 'C', 'O', 'P', 'O', 'O', 'O', 'P', 'O', 'O', 'O', 'C', 'O', 'C', 'O'],
      [
        [0, 1], [1, 2], [1, 6], [2, 3], [3, 4], [4, 5], [5, 6], [5, 9],
        [6, 7], [7, 8], [8, 9], [9, 10], [10, 11], [10, 25], [11, 12], [12, 13],
        [12, 23], [13, 14], [14, 15], [15, 16], [15, 17], [15, 18], [18, 19], [19, 20],
        [19, 21], [19, 22], [23, 24], [23, 25], [25, 26],
      ],
      [2, 0, 0, 1, 0, 0, 0, 0, 1, 0, 1, 0, 1, 2, 0, 0, 0, 1, 0, 0, 0, 1, 1, 1, 1, 1, 1]
    ),
    fun_description_fr:
      'La batterie à moitié déchargée obtenue quand l’ATP libère son phosphate terminal : nos mitochondries la rechargent sans relâche grâce à l’ATP synthase !',
    academic: {
      geometry: 'Adénine plane + ribose + chaîne diphosphate',
      polarity: 'Très polaire',
      chemical_family: 'Nucléotide énergétique',
      bonds_summary: 'Adénine + ribose + 2 groupes phosphate',
      iupac_name: '5’-Diphosphate d’adénosine',
    },
    reward_na: 8,
    difficulty_tier: 5,
  },
  {
    slug: 'amp',
    name_fr: 'AMP (Adénosine monophosphate)',
    name_en: 'Adenosine monophosphate (AMP)',
    graph: skeletonWithH(
      ['N', 'C', 'N', 'C', 'N', 'C', 'C', 'N', 'C', 'N', 'C', 'O', 'C', 'C', 'O', 'P', 'O', 'O', 'O', 'C', 'O', 'C', 'O'],
      [
        [0, 1], [1, 2], [1, 6], [2, 3], [3, 4], [4, 5], [5, 6], [5, 9],
        [6, 7], [7, 8], [8, 9], [9, 10], [10, 11], [10, 21], [11, 12], [12, 13],
        [12, 19], [13, 14], [14, 15], [15, 16], [15, 17], [15, 18], [19, 20], [19, 21],
        [21, 22],
      ],
      [2, 0, 0, 1, 0, 0, 0, 0, 1, 0, 1, 0, 1, 2, 0, 0, 0, 1, 1, 1, 1, 1, 1]
    ),
    fun_description_fr:
      'Un maillon élémentaire de l’ARN et la jauge énergétique de la cellule : quand son taux grimpe, l’enzyme AMPK sonne l’alerte énergétique !',
    academic: {
      geometry: 'Adénine plane + ribose + 1 phosphate',
      polarity: 'Très polaire',
      chemical_family: 'Nucléotide (ARN)',
      bonds_summary: 'Adénine + ribose + 1 groupe phosphate',
      iupac_name: '5’-Monophosphate d’adénosine',
    },
    reward_na: 8,
    difficulty_tier: 5,
  },
  {
    slug: 'nad-plus',
    name_fr: 'NAD⁺ (Nicotinamide adénine dinucléotide)',
    name_en: 'Nicotinamide adenine dinucleotide (NAD+)',
    formulaOverride: 'C21H27N7O14P2',
    graph: skeletonWithH(
      ['N', 'C', 'O', 'C', 'C', 'C', 'C', 'N', 'C', 'O', 'C', 'C', 'O', 'P', 'O', 'O', 'O', 'P', 'O', 'O', 'O', 'C', 'C', 'O', 'C', 'N', 'C', 'N', 'C', 'C', 'N', 'N', 'C', 'N', 'C', 'C', 'O', 'C', 'O', 'C', 'O', 'C', 'O', 'C'],
      [
        [0, 1], [1, 2], [1, 3], [3, 4], [3, 43], [4, 5], [5, 6], [6, 7],
        [7, 8], [7, 43], [8, 9], [8, 41], [9, 10], [10, 11], [10, 39], [11, 12],
        [12, 13], [13, 14], [13, 15], [13, 16], [16, 17], [17, 18], [17, 19], [17, 20],
        [20, 21], [21, 22], [22, 23], [22, 37], [23, 24], [24, 25], [24, 35], [25, 26],
        [25, 34], [26, 27], [27, 28], [28, 29], [28, 34], [29, 30], [29, 31], [31, 32],
        [32, 33], [33, 34], [35, 36], [35, 37], [37, 38], [39, 40], [39, 41], [41, 42],
      ],
      [2, 0, 0, 0, 1, 1, 1, 0, 1, 0, 1, 2, 0, 0, 0, 0, 0, 0, 0, 1, 0, 2, 1, 0, 1, 0, 1, 0, 0, 0, 2, 0, 1, 0, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1]
    ),
    fun_description_fr:
      'La navette à électrons star du métabolisme : elle récolte les électrons de nos aliments (glycolyse, cycle de Krebs) pour alimenter la production d’ATP !',
    academic: {
      geometry: 'Dinucléotide (nicotinamide + adénine + 2 riboses + pyrophosphate)',
      polarity: 'Très polaire (zwitterion)',
      chemical_family: 'Coenzyme d’oxydoréduction',
      bonds_summary: '2 nucléotides reliés par un pont diphosphate',
      iupac_name: 'Nicotinamide adénine dinucléotide',
    },
    reward_na: 8,
    difficulty_tier: 5,
  },
  {
    slug: 'coenzyme-q10',
    name_fr: 'Coenzyme Q₁₀ (Ubiquinone)',
    name_en: 'Coenzyme Q10 (Ubiquinone)',
    graph: skeletonWithH(
      ['C', 'O', 'C', 'C', 'O', 'C', 'C', 'O', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'O'],
      [
        [0, 1], [1, 2], [2, 3], [2, 61], [3, 4], [3, 6], [4, 5], [6, 7],
        [6, 8], [8, 9], [8, 59], [9, 10], [10, 11], [11, 12], [11, 13], [13, 14],
        [14, 15], [15, 16], [16, 17], [16, 18], [18, 19], [19, 20], [20, 21], [21, 22],
        [21, 23], [23, 24], [24, 25], [25, 26], [26, 27], [26, 28], [28, 29], [29, 30],
        [30, 31], [31, 32], [31, 33], [33, 34], [34, 35], [35, 36], [36, 37], [36, 38],
        [38, 39], [39, 40], [40, 41], [41, 42], [41, 43], [43, 44], [44, 45], [45, 46],
        [46, 47], [46, 48], [48, 49], [49, 50], [50, 51], [51, 52], [51, 53], [53, 54],
        [54, 55], [55, 56], [56, 57], [56, 58], [59, 60], [59, 61], [61, 62],
      ],
      [3, 0, 0, 0, 0, 3, 0, 0, 0, 2, 1, 0, 3, 2, 2, 1, 0, 3, 2, 2, 1, 0, 3, 2, 2, 1, 0, 3, 2, 2, 1, 0, 3, 2, 2, 1, 0, 3, 2, 2, 1, 0, 3, 2, 2, 1, 0, 3, 2, 2, 1, 0, 3, 2, 2, 1, 0, 3, 3, 0, 3, 0, 0]
    ),
    fun_description_fr:
      'Surnommée « ubiquinone » car elle est partout ! Sa gigantesque queue de 10 unités isoprène lui permet de surfer dans la membrane mitochondriale pour transporter les électrons.',
    academic: {
      geometry: 'Tête benzoquinone plane + queue polyisoprène C50',
      polarity: 'Très lipophile (membranaire)',
      chemical_family: 'Coenzyme / Quinone liposoluble',
      bonds_summary: 'Benzoquinone diméthoxylée + chaîne à 10 C=C',
      iupac_name: '2-[(2E,6E,10E,14E,18E,22E,26E,30E,34E)-3,7,11,15,19,23,27,31,35,39-Décaméthyltétraconta-2,6,10,14,18,22,26,30,34,38-décaényl]-5,6-diméthoxy-3-méthylcyclohexa-2,5-diène-1,4-dione',
    },
    reward_na: 8,
    difficulty_tier: 5,
  },
  {
    slug: 'retinol',
    name_fr: 'Vitamine A (Rétinol)',
    name_en: 'Vitamin A (Retinol)',
    graph: skeletonWithH(
      ['C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'O', 'C', 'C', 'C', 'C', 'C', 'C'],
      [
        [0, 1], [1, 2], [1, 20], [2, 3], [2, 15], [3, 4], [4, 5], [5, 6],
        [5, 7], [7, 8], [8, 9], [9, 10], [10, 11], [10, 12], [12, 13], [13, 14],
        [15, 16], [15, 17], [15, 18], [18, 19], [19, 20],
      ],
      [3, 0, 0, 1, 1, 0, 3, 1, 1, 1, 0, 3, 1, 2, 1, 0, 3, 3, 2, 2, 2]
    ),
    fun_description_fr:
      'Indispensable à la vision nocturne ! Sa forme aldéhyde (rétinal) change brutalement de géométrie dès qu’un seul photon frappe notre rétine !',
    academic: {
      geometry: 'Cycle β-ionone + chaîne polyène conjuguée + –OH',
      polarity: 'Lipophile (liposoluble)',
      chemical_family: 'Vitamine liposoluble / Diterpène',
      bonds_summary: '5 C=C conjuguées, 15 C–C et 1 –OH',
      iupac_name: '(2E,4E,6E,8E)-3,7-Diméthyl-9-(2,6,6-triméthylcyclohex-1-én-1-yl)nona-2,4,6,8-tétraén-1-ol',
      pharma_note: 'Vitamine essentielle pour la vision, la peau et l’immunité.',
    },
    reward_na: 8,
    difficulty_tier: 5,
  },

  // =========================================================================
  // LOT 4 — Vitamines, hormones, porphyrines, AINS, opioïdes, antibiotiques, antiviraux, psychotropes & statines (301–400)
  // =========================================================================
  {
    slug: 'thiamine',
    name_fr: 'Vitamine B₁ (Thiamine)',
    name_en: 'Vitamin B1 (Thiamine)',
    formulaOverride: 'C12H17N4OS+',
    charge: 1,
    graph: skeletonWithH(
      ['C', 'C', 'N', 'C', 'C', 'C', 'N', 'C', 'S', 'C', 'C', 'C', 'O', 'C', 'C', 'C', 'N', 'N'],
      [
        [0, 1], [1, 2], [1, 17], [2, 3], [3, 4], [4, 5], [4, 15], [5, 6],
        [6, 7], [6, 13], [7, 8], [8, 9], [9, 10], [9, 13], [10, 11], [11, 12],
        [13, 14], [15, 16], [15, 17],
      ],
      [3, 0, 0, 1, 0, 2, 0, 1, 0, 0, 2, 2, 1, 0, 3, 0, 2, 0]
    ),
    fun_description_fr:
      'La toute première vitamine isolée en 1912 ! Elle a permis d’éradiquer le béribéri et alimente le métabolisme du glucose dans nos neurones.',
    academic: {
      geometry: 'Pyrimidine plane reliée par –CH₂– à un thiazolium',
      polarity: 'Cation (+1), très hydrosoluble',
      chemical_family: 'Vitamine hydrosoluble (B₁)',
      bonds_summary: 'Cycle pyrimidine + cycle thiazolium + chaîne –CH₂CH₂OH',
      iupac_name: '3-[(4-Amino-2-méthylpyrimidin-5-yl)méthyl]-5-(2-hydroxyéthyl)-4-méthyl-1,3-thiazol-3-ium',
      pharma_note: 'Prévention et traitement des carences en B₁ (encéphalopathie de Gayet-Wernicke).',
    },
    reward_na: 8,
    difficulty_tier: 5,
  },
  {
    slug: 'riboflavin',
    name_fr: 'Vitamine B₂ (Riboflavine)',
    name_en: 'Vitamin B2 (Riboflavin)',
    graph: skeletonWithH(
      ['C', 'C', 'C', 'C', 'N', 'C', 'C', 'O', 'N', 'C', 'O', 'N', 'C', 'N', 'C', 'C', 'O', 'C', 'O', 'C', 'O', 'C', 'O', 'C', 'C', 'C', 'C'],
      [
        [0, 1], [1, 2], [1, 25], [2, 3], [3, 4], [3, 23], [4, 5], [5, 6],
        [5, 12], [6, 7], [6, 8], [8, 9], [9, 10], [9, 11], [11, 12], [12, 13],
        [13, 14], [13, 23], [14, 15], [15, 16], [15, 17], [17, 18], [17, 19], [19, 20],
        [19, 21], [21, 22], [23, 24], [24, 25], [25, 26],
      ],
      [3, 0, 1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 2, 1, 1, 1, 1, 1, 1, 2, 1, 0, 1, 0, 3]
    ),
    fun_description_fr:
      'Son noyau isoalloxazine fluoresce d’un jaune fluo spectaculaire sous UV : c’est le colorant E101 et le précurseur des coenzymes FAD et FMN !',
    academic: {
      geometry: 'Tricycle isoalloxazine plan + chaîne ribitol',
      polarity: 'Polaire (hydrosoluble)',
      chemical_family: 'Vitamine hydrosoluble (B₂)',
      bonds_summary: 'Système tricyclique azoté + 4 groupes –OH',
      iupac_name: '7,8-Diméthyl-10-[(2S,3S,4R)-2,3,4,5-tétrahydroxypentyl]benzo[g]ptéridine-2,4-dione',
      pharma_note: 'Cofacteur redox cellulaire (FAD/FMN) et supplément vitaminique.',
    },
    reward_na: 8,
    difficulty_tier: 5,
  },
  {
    slug: 'pantothenic-acid',
    name_fr: 'Vitamine B₅ (Acide pantothénique)',
    name_en: 'Vitamin B5 (Pantothenic acid)',
    graph: skeletonWithH(
      ['C', 'C', 'C', 'C', 'O', 'C', 'O', 'C', 'O', 'N', 'C', 'C', 'C', 'O', 'O'],
      [
        [0, 1], [1, 2], [1, 3], [1, 5], [3, 4], [5, 6], [5, 7], [7, 8],
        [7, 9], [9, 10], [10, 11], [11, 12], [12, 13], [12, 14],
      ],
      [3, 0, 3, 2, 1, 1, 1, 0, 0, 1, 2, 2, 0, 0, 1]
    ),
    fun_description_fr:
      'Son nom vient du grec « pantothen » (partout) car on la trouve dans presque tous les aliments : elle forme la charpente de la coenzyme A !',
    academic: {
      geometry: 'Chaîne linéaire amide (acide pantoïque + β-alanine)',
      polarity: 'Très polaire (hydrosoluble)',
      chemical_family: 'Vitamine hydrosoluble (B₅)',
      bonds_summary: '1 liaison amide, 2 –OH, 1 –COOH',
      iupac_name: 'Acide 3-[[(2R)-2,4-dihydroxy-3,3-diméthylbutanoyl]amino]propanoïque',
      pharma_note: 'Précurseur de la coenzyme A ; dérivé dexpanthénol cicatrisant cutané.',
    },
    reward_na: 5,
    difficulty_tier: 4,
  },
  {
    slug: 'pyridoxine',
    name_fr: 'Vitamine B₆ (Pyridoxine)',
    name_en: 'Vitamin B6 (Pyridoxine)',
    graph: skeletonWithH(
      ['C', 'C', 'N', 'C', 'C', 'C', 'O', 'C', 'C', 'O', 'C', 'O'],
      [
        [0, 1], [1, 2], [1, 10], [2, 3], [3, 4], [4, 5], [4, 7], [5, 6],
        [7, 8], [7, 10], [8, 9], [10, 11],
      ],
      [3, 0, 0, 1, 0, 2, 1, 0, 2, 1, 0, 1]
    ),
    fun_description_fr:
      'Un petit cycle pyridine multifonction indispensable à plus de 100 enzymes qui fabriquent nos acides aminés, l’hémoglobine et les neurotransmetteurs !',
    academic: {
      geometry: 'Cycle pyridine plan substitué',
      polarity: 'Très polaire (hydrosoluble)',
      chemical_family: 'Vitamine hydrosoluble (B₆)',
      bonds_summary: 'Pyridine + –OH phénolique + 2 –CH₂OH + –CH₃',
      iupac_name: '4,5-Bis(hydroxyméthyl)-2-méthylpyridin-3-ol',
      pharma_note: 'Traitement des carences en B₆ et prévention des neuropathies sous isoniazide.',
    },
    reward_na: 5,
    difficulty_tier: 4,
  },
  {
    slug: 'biotin',
    name_fr: 'Vitamine B₇ (Biotine / Vitamine H)',
    name_en: 'Vitamin B7 (Biotin)',
    graph: skeletonWithH(
      ['O', 'C', 'O', 'C', 'C', 'C', 'C', 'C', 'S', 'C', 'C', 'N', 'C', 'O', 'N', 'C'],
      [
        [0, 1], [1, 2], [1, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 8],
        [7, 15], [8, 9], [9, 10], [10, 11], [10, 15], [11, 12], [12, 13], [12, 14],
        [14, 15],
      ],
      [0, 0, 1, 2, 2, 2, 2, 1, 0, 2, 1, 1, 0, 0, 1, 1]
    ),
    fun_description_fr:
      'Ce cofacteur soufré transporte le CO₂ pour nos enzymes et se lie à l’avidine du blanc d’œuf avec l’une des affinités non-covalentes les plus fortes de la nature !',
    academic: {
      geometry: 'Double cycle bicyclique (urée + tétrahydrothiophène) + chaîne C5',
      polarity: 'Polaire (hydrosoluble)',
      chemical_family: 'Vitamine hydrosoluble (B₇ / B₈)',
      bonds_summary: 'Cycle imidazolidinone fusionné au cycle soufré + –(CH₂)₄COOH',
      iupac_name: 'Acide 5-[(3aS,4S,6aR)-2-oxo-1,3,3a,4,6,6a-hexahydrothiéno[3,4-d]imidazol-4-yl]pentanoïque',
      pharma_note: 'Cofacteur des carboxylases, utilisé contre les carences et l’alopécie.',
    },
    reward_na: 5,
    difficulty_tier: 4,
  },
  {
    slug: 'folic-acid',
    name_fr: 'Vitamine B₉ (Acide folique)',
    name_en: 'Vitamin B9 (Folic acid)',
    graph: skeletonWithH(
      ['N', 'C', 'N', 'C', 'N', 'C', 'C', 'C', 'N', 'C', 'C', 'C', 'C', 'C', 'O', 'N', 'C', 'C', 'C', 'C', 'O', 'O', 'C', 'O', 'O', 'C', 'C', 'N', 'C', 'C', 'O', 'N'],
      [
        [0, 1], [1, 2], [1, 31], [2, 3], [3, 4], [3, 28], [4, 5], [5, 6],
        [6, 7], [6, 27], [7, 8], [8, 9], [9, 10], [9, 26], [10, 11], [11, 12],
        [12, 13], [12, 25], [13, 14], [13, 15], [15, 16], [16, 17], [16, 22], [17, 18],
        [18, 19], [19, 20], [19, 21], [22, 23], [22, 24], [25, 26], [27, 28], [28, 29],
        [29, 30], [29, 31],
      ],
      [2, 0, 0, 0, 0, 1, 0, 2, 1, 0, 1, 1, 0, 0, 0, 1, 1, 2, 2, 0, 0, 1, 0, 0, 1, 1, 1, 0, 0, 0, 0, 1]
    ),
    fun_description_fr:
      'Isolée dans les feuilles d’épinards (« folium » en latin) : indispensable à la synthèse de l’ADN et prescrite en début de grossesse !',
    academic: {
      geometry: 'Ptéridine plane + PABA + acide glutamique',
      polarity: 'Très polaire (hydrosoluble)',
      chemical_family: 'Vitamine hydrosoluble (B₉)',
      bonds_summary: 'Hétérocycle ptéridine + cycle benzénique + 2 –COOH',
      iupac_name: 'Acide (2S)-2-[[4-[(2-amino-4-oxo-1H-ptéridin-6-yl)méthylamino]benzoyl]amino]pentanedioïque',
      pharma_note: 'Prévention des anomalies du tube neural et traitement des anémies mégaloblastiques.',
    },
    reward_na: 8,
    difficulty_tier: 5,
  },
  {
    slug: 'vitamin-b12',
    name_fr: 'Vitamine B₁₂ (Cyanocobalamine)',
    name_en: 'Vitamin B12 (Cyanocobalamin)',
    formulaOverride: 'C63H88CoN14O14P',
    graph: skeletonWithH(
      ['C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'N', 'C', 'N', 'C', 'O', 'C', 'C', 'O', 'C', 'O', 'P', 'O', 'O', 'O', 'C', 'C', 'C', 'N', 'C', 'O', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'N', 'O', 'C', 'N', 'C', 'C', 'C', 'C', 'N', 'C', 'C', 'C', 'N', 'C', 'C', 'C', 'C', 'N', 'C', 'C', 'C', 'C', 'C', 'C', 'N', 'O', 'C', 'C', 'C', 'C', 'N', 'O', 'C', 'C', 'C', 'C', 'N', 'O', 'C', 'C', 'C', 'C', 'N', 'O', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'N', 'O', 'C', 'O', 'Co', 'C', 'N'],
      [
        [0, 1], [1, 2], [1, 6], [2, 3], [3, 4], [3, 10], [4, 5], [4, 8],
        [5, 6], [6, 7], [8, 9], [8, 11], [9, 10], [10, 90], [11, 12], [11, 88],
        [12, 13], [13, 14], [13, 16], [14, 15], [16, 17], [16, 88], [17, 18], [18, 19],
        [18, 20], [18, 21], [21, 22], [22, 23], [22, 24], [24, 25], [25, 26], [26, 27],
        [26, 28], [28, 29], [29, 30], [30, 31], [30, 32], [30, 39], [32, 33], [32, 37],
        [33, 34], [34, 35], [34, 36], [37, 38], [37, 53], [38, 39], [38, 90], [39, 40],
        [40, 41], [40, 42], [42, 43], [42, 82], [43, 44], [44, 45], [44, 79], [45, 46],
        [46, 47], [46, 73], [47, 48], [48, 49], [48, 67], [49, 50], [49, 51], [51, 52],
        [51, 61], [52, 53], [53, 54], [53, 55], [55, 56], [55, 57], [55, 61], [57, 58],
        [58, 59], [58, 60], [61, 62], [62, 63], [63, 64], [64, 65], [64, 66], [67, 68],
        [67, 69], [67, 73], [69, 70], [70, 71], [70, 72], [73, 74], [74, 75], [75, 76],
        [76, 77], [76, 78], [79, 80], [79, 81], [79, 82], [82, 83], [83, 84], [84, 85],
        [85, 86], [85, 87], [88, 89], [90, 91], [91, 92],
      ],
      [3, 0, 1, 0, 0, 1, 0, 3, 0, 1, 0, 1, 0, 1, 2, 1, 1, 0, 0, 0, 0, 0, 1, 3, 2, 1, 0, 0, 2, 2, 0, 3, 1, 2, 0, 2, 0, 1, 0, 0, 0, 3, 0, 0, 0, 1, 0, 0, 0, 0, 3, 0, 0, 0, 3, 0, 3, 2, 0, 2, 0, 1, 2, 2, 0, 2, 0, 0, 3, 2, 0, 2, 0, 1, 2, 2, 0, 2, 0, 0, 3, 3, 1, 2, 2, 0, 2, 0, 1, 1, 0, 0, 0]
    ),
    fun_description_fr:
      'La vitamine la plus gigantesque et la plus complexe de la nature ! Son atome de cobalt central est essentiel au sang et à la gaine myéline de nos nerfs.',
    academic: {
      geometry: 'Macrocycle corrine + boucle nucléotidique + Co(III) central + CN',
      polarity: 'Très polaire (hydrosoluble)',
      chemical_family: 'Vitamine organométallique (B₁₂)',
      bonds_summary: 'Noyau corrine + diméthylbenzimidazole + ribose phosphate + Co–CN',
      iupac_name: 'Cyanocobalamine',
      pharma_note: 'Traitement des carences en B₁₂ et de l’anémie de Biermer.',
    },
    reward_na: 8,
    difficulty_tier: 5,
  },
  {
    slug: 'vitamin-d3',
    name_fr: 'Vitamine D₃ (Cholécalciférol)',
    name_en: 'Vitamin D3 (Cholecalciferol)',
    graph: skeletonWithH(
      ['C', 'C', 'C', 'C', 'C', 'O', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C'],
      [
        [0, 1], [1, 2], [1, 7], [2, 3], [3, 4], [4, 5], [4, 6], [6, 7],
        [7, 8], [8, 9], [9, 10], [10, 11], [10, 16], [11, 12], [12, 13], [13, 14],
        [14, 15], [14, 16], [14, 19], [16, 17], [17, 18], [18, 19], [19, 20], [20, 21],
        [20, 22], [22, 23], [23, 24], [24, 25], [25, 26], [25, 27],
      ],
      [2, 0, 2, 2, 1, 1, 2, 0, 1, 1, 0, 2, 2, 2, 0, 3, 1, 2, 2, 1, 1, 3, 2, 2, 2, 1, 3, 3]
    ),
    fun_description_fr:
      'La vitamine du soleil ! Les rayons UVB brisent un cycle d’un dérivé du cholestérol dans notre peau pour réguler le calcium de nos os.',
    academic: {
      geometry: 'Sécostéroïde (cycle B ouvert en triène conjugué)',
      polarity: 'Lipophile (liposoluble)',
      chemical_family: 'Vitamine liposoluble / Sécostéroïde',
      bonds_summary: '3 C=C conjuguées, 3 cycles + chaîne cholestane + –OH',
      iupac_name: '(3β,5Z,7E)-9,10-Sécocholesta-5,7,10(19)-trién-3-ol',
      pharma_note: 'Prévention du rachitisme et de l’ostéoporose (régulation phosphocalcique).',
    },
    reward_na: 8,
    difficulty_tier: 5,
  },
  {
    slug: 'alpha-tocopherol',
    name_fr: 'Vitamine E (Alpha-tocophérol)',
    name_en: 'Vitamin E (Alpha-tocopherol)',
    graph: skeletonWithH(
      ['C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'O', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'O'],
      [
        [0, 1], [1, 2], [1, 8], [2, 3], [2, 4], [4, 5], [4, 30], [5, 6],
        [5, 10], [6, 7], [6, 8], [8, 9], [10, 11], [11, 12], [12, 13], [12, 14],
        [12, 30], [14, 15], [15, 16], [16, 17], [17, 18], [17, 19], [19, 20], [20, 21],
        [21, 22], [22, 23], [22, 24], [24, 25], [25, 26], [26, 27], [27, 28], [27, 29],
      ],
      [3, 0, 0, 3, 0, 0, 0, 3, 0, 1, 2, 2, 0, 3, 2, 2, 2, 1, 3, 2, 2, 2, 1, 3, 2, 2, 2, 1, 3, 3, 0]
    ),
    fun_description_fr:
      'Le bouclier antioxydant liposoluble de nos membranes cellulaires : sa longue queue s’ancre dans les lipides tandis que sa tête phénol neutralise les radicaux !',
    academic: {
      geometry: 'Tête chromanol bicyclique + queue phytyle C16',
      polarity: 'Fortement lipophile',
      chemical_family: 'Vitamine liposoluble (E)',
      bonds_summary: 'Cycle benzopyrane phénolique + longue chaîne ramifiée',
      iupac_name: '(2R)-2,5,7,8-Tétraméthyl-2-[(4R,8R)-4,8,12-triméthyltridécyl]-3,4-dihydro-2H-chromén-6-ol',
      pharma_note: 'Antioxydant membranaire et supplément vitaminique (E307).',
    },
    reward_na: 8,
    difficulty_tier: 5,
  },
  {
    slug: 'phylloquinone',
    name_fr: 'Vitamine K₁ (Phylloquinone)',
    name_en: 'Vitamin K1 (Phylloquinone)',
    graph: skeletonWithH(
      ['C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'O', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'O'],
      [
        [0, 1], [1, 2], [1, 31], [2, 3], [2, 23], [3, 4], [4, 5], [5, 6],
        [5, 7], [7, 8], [8, 9], [9, 10], [10, 11], [10, 12], [12, 13], [13, 14],
        [14, 15], [15, 16], [15, 17], [17, 18], [18, 19], [19, 20], [20, 21], [20, 22],
        [23, 24], [23, 25], [25, 26], [25, 30], [26, 27], [27, 28], [28, 29], [29, 30],
        [30, 31], [31, 32],
      ],
      [3, 0, 0, 2, 1, 0, 3, 2, 2, 2, 1, 3, 2, 2, 2, 1, 3, 2, 2, 2, 1, 3, 3, 0, 0, 0, 1, 1, 1, 1, 0, 0, 0]
    ),
    fun_description_fr:
      'Son « K » vient de l’allemand « Koagulation » : présente dans les légumes verts, elle est indispensable à la coagulation sanguine et sert d’antidote aux AVK !',
    academic: {
      geometry: 'Tête naphtoquinone plane + longue chaîne phytyle',
      polarity: 'Fortement lipophile',
      chemical_family: 'Vitamine liposoluble (K₁)',
      bonds_summary: '1,4-Naphtoquinone méthylée + chaîne diterpénique C20',
      iupac_name: '2-Méthyl-3-[(2E,7R,11R)-3,7,11,15-tétraméthylhexadéc-2-én-1-yl]naphtalène-1,4-dione',
      pharma_note: 'Antihémorragique hospitalier et antidote des antivitamines K (warfarine).',
    },
    reward_na: 8,
    difficulty_tier: 5,
  },
  {
    slug: 'melatonin',
    name_fr: 'Mélatonine',
    name_en: 'Melatonin',
    graph: skeletonWithH(
      ['C', 'O', 'C', 'C', 'C', 'C', 'N', 'C', 'C', 'C', 'C', 'N', 'C', 'C', 'O', 'C', 'C'],
      [
        [0, 1], [1, 2], [2, 3], [2, 16], [3, 4], [4, 5], [5, 6], [5, 15],
        [6, 7], [7, 8], [8, 9], [8, 15], [9, 10], [10, 11], [11, 12], [12, 13],
        [12, 14], [15, 16],
      ],
      [3, 0, 0, 1, 1, 0, 1, 1, 0, 2, 2, 1, 0, 3, 0, 0, 1]
    ),
    fun_description_fr:
      'L’hormone de l’obscurité ! Sécrétée par la glande pinéale dès que la nuit tombe, elle synchronise notre horloge circadienne et prépare au sommeil.',
    academic: {
      geometry: 'Noyau indole méthoxylé + chaîne acétamide',
      polarity: 'Modérément polaire',
      chemical_family: 'Hormone / Indolamine',
      bonds_summary: 'Indole + –OCH₃ + –CH₂CH₂–NH–CO–CH₃',
      iupac_name: 'N-[2-(5-Méthoxy-1H-indol-3-yl)éthyl]acétamide',
      pharma_note: 'Régulateur des troubles du rythme veille-sommeil et du décalage horaire.',
    },
    reward_na: 5,
    difficulty_tier: 4,
  },
  {
    slug: 'testosterone',
    name_fr: 'Testostérone',
    name_en: 'Testosterone',
    graph: skeletonWithH(
      ['C', 'C', 'C', 'C', 'C', 'O', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'O'],
      [
        [0, 1], [1, 2], [1, 7], [1, 11], [2, 3], [3, 4], [4, 5], [4, 6],
        [6, 7], [7, 8], [8, 9], [9, 10], [10, 11], [10, 16], [11, 12], [12, 13],
        [13, 14], [14, 15], [14, 16], [14, 19], [16, 17], [17, 18], [18, 19], [19, 20],
      ],
      [3, 0, 2, 2, 0, 0, 1, 0, 2, 2, 1, 1, 2, 2, 0, 3, 1, 2, 2, 1, 1]
    ),
    fun_description_fr:
      'La principale hormone stéroïdienne androgène : un noyau à 4 cycles doté d’une cétone conjuguée en C3 et d’un alcool en C17.',
    academic: {
      geometry: 'Tétracyclique stéroïde rigide (6–6–6–5)',
      polarity: 'Lipophile',
      chemical_family: 'Hormone stéroïdienne (Androgène)',
      bonds_summary: '4 cycles soudés + 1 C=C + 1 C=O + 1 –OH',
      iupac_name: '17β-Hydroxyandrost-4-én-3-one',
      pharma_note: 'Traitement substitutif des hypogonadismes masculins.',
    },
    reward_na: 8,
    difficulty_tier: 5,
  },
  {
    slug: 'estradiol',
    name_fr: 'Œstradiol (17β-Œstradiol)',
    name_en: 'Estradiol',
    graph: skeletonWithH(
      ['C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'O', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'O'],
      [
        [0, 1], [1, 2], [1, 15], [1, 18], [2, 3], [3, 4], [4, 5], [4, 14],
        [5, 6], [5, 11], [6, 7], [7, 8], [8, 9], [8, 10], [10, 11], [11, 12],
        [12, 13], [13, 14], [14, 15], [15, 16], [16, 17], [17, 18], [18, 19],
      ],
      [3, 0, 2, 2, 1, 0, 1, 1, 0, 1, 1, 0, 2, 2, 1, 1, 2, 2, 1, 1]
    ),
    fun_description_fr:
      'L’hormone œstrogène majeure : fabriquée directement à partir de la testostérone par l’enzyme aromatase qui rend son premier cycle A aromatique !',
    academic: {
      geometry: 'Stéroïde à cycle A aromatique (phénol) + –OH en C17',
      polarity: 'Lipophile',
      chemical_family: 'Hormone stéroïdienne (Œstrogène)',
      bonds_summary: 'Cycle phénolique fusionné à 3 cycles + 2 –OH',
      iupac_name: 'Œstra-1,3,5(10)-triène-3,17β-diol',
      pharma_note: 'Hormonothérapie substitutive et contraception hormonale.',
    },
    reward_na: 8,
    difficulty_tier: 5,
  },
  {
    slug: 'progesterone',
    name_fr: 'Progestérone',
    name_en: 'Progesterone',
    graph: skeletonWithH(
      ['C', 'C', 'O', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'O', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C'],
      [
        [0, 1], [1, 2], [1, 3], [3, 4], [3, 21], [4, 5], [5, 6], [6, 7],
        [6, 21], [7, 8], [7, 18], [8, 9], [9, 10], [10, 11], [10, 16], [11, 12],
        [12, 13], [12, 14], [14, 15], [15, 16], [16, 17], [16, 18], [18, 19], [19, 20],
        [20, 21], [21, 22],
      ],
      [3, 0, 0, 1, 2, 2, 1, 1, 2, 2, 0, 1, 0, 0, 2, 2, 0, 3, 1, 2, 2, 0, 3]
    ),
    fun_description_fr:
      'L’hormone clé du cycle menstruel et du maintien de la grossesse — également précurseur biologique du cortisol et de l’aldostérone !',
    academic: {
      geometry: 'Noyau stéroïde prégnane à 2 fonctions cétone',
      polarity: 'Lipophile',
      chemical_family: 'Hormone stéroïdienne (Progestatif)',
      bonds_summary: '4 cycles soudés + 1 C=C + 2 C=O',
      iupac_name: 'Prégn-4-ène-3,20-dione',
      pharma_note: 'Soutien de la phase lutéale et traitements gynécologiques.',
    },
    reward_na: 8,
    difficulty_tier: 5,
  },
  {
    slug: 'cortisol',
    name_fr: 'Cortisol (Hydrocortisone)',
    name_en: 'Cortisol (Hydrocortisone)',
    graph: skeletonWithH(
      ['C', 'C', 'C', 'C', 'C', 'O', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'O', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'O', 'C', 'O', 'C', 'O'],
      [
        [0, 1], [1, 2], [1, 7], [1, 11], [2, 3], [3, 4], [4, 5], [4, 6],
        [6, 7], [7, 8], [8, 9], [9, 10], [10, 11], [10, 17], [11, 12], [12, 13],
        [12, 14], [14, 15], [15, 16], [15, 17], [15, 20], [17, 18], [18, 19], [19, 20],
        [20, 21], [20, 22], [22, 23], [22, 24], [24, 25],
      ],
      [3, 0, 2, 2, 0, 0, 1, 0, 2, 2, 1, 1, 1, 1, 2, 0, 3, 1, 2, 2, 0, 1, 0, 0, 2, 1]
    ),
    fun_description_fr:
      'L’hormone du réveil et du stress sécrétée par les glandes surrénales : en pharmacie, c’est l’hydrocortisone, anti-inflammatoire de référence !',
    academic: {
      geometry: 'Stéroïde prégnane + 3 –OH + 2 C=O',
      polarity: 'Modérément lipophile',
      chemical_family: 'Hormone glucocorticoïde / Corticoïde',
      bonds_summary: '4 cycles soudés + 1 C=C + 2 C=O + 3 –OH',
      iupac_name: '11β,17α,21-Trihydroxyprégn-4-ène-3,20-dione',
      pharma_note: 'Catalogue hospitalier : corticoïde substitutif et anti-inflammatoire (Hydrocortisone).',
    },
    reward_na: 8,
    difficulty_tier: 5,
  },
  {
    slug: 'aldosterone',
    name_fr: 'Aldostérone',
    name_en: 'Aldosterone',
    graph: skeletonWithH(
      ['O', 'C', 'C', 'C', 'C', 'O', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'O', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'O', 'C', 'O'],
      [
        [0, 1], [1, 2], [2, 3], [2, 18], [2, 21], [3, 4], [4, 5], [4, 6],
        [6, 7], [6, 16], [7, 8], [7, 18], [8, 9], [9, 10], [10, 11], [10, 16],
        [11, 12], [12, 13], [12, 14], [14, 15], [15, 16], [16, 17], [18, 19], [19, 20],
        [20, 21], [21, 22], [22, 23], [22, 24], [24, 25],
      ],
      [0, 1, 0, 2, 1, 1, 1, 1, 2, 2, 0, 1, 0, 0, 2, 2, 0, 3, 1, 2, 2, 1, 0, 0, 2, 1]
    ),
    fun_description_fr:
      'La chef d’orchestre de notre tension artérielle : son groupe aldéhyde unique en C18 ordonne aux reins de retenir le sodium et l’eau !',
    academic: {
      geometry: 'Stéroïde minéralocorticoïde portant un –CHO en C18',
      polarity: 'Modérément polaire',
      chemical_family: 'Hormone minéralocorticoïde',
      bonds_summary: '4 cycles + 1 C=C + 2 C=O + 1 –CHO + 2 –OH',
      iupac_name: '11β,21-Dihydroxy-3,20-dioxoprégn-4-én-18-al',
    },
    reward_na: 8,
    difficulty_tier: 5,
  },
  {
    slug: 'thyroxine',
    name_fr: 'Thyroxine (T₄ / Lévothyroxine)',
    name_en: 'Thyroxine (T4 / Levothyroxine)',
    graph: skeletonWithH(
      ['N', 'C', 'C', 'C', 'C', 'C', 'I', 'C', 'O', 'C', 'C', 'C', 'I', 'C', 'O', 'C', 'I', 'C', 'C', 'I', 'C', 'C', 'O', 'O'],
      [
        [0, 1], [1, 2], [1, 21], [2, 3], [3, 4], [3, 20], [4, 5], [5, 6],
        [5, 7], [7, 8], [7, 18], [8, 9], [9, 10], [9, 17], [10, 11], [11, 12],
        [11, 13], [13, 14], [13, 15], [15, 16], [15, 17], [18, 19], [18, 20], [21, 22],
        [21, 23],
      ],
      [2, 1, 2, 0, 1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1]
    ),
    fun_description_fr:
      'Quatre lourds atomes d’iode greffés sur deux noyaux phénoliques : l’hormone thyroïdienne qui règle le thermostat métabolique de chaque cellule !',
    academic: {
      geometry: 'Éther diphénylique tétraiodé + chaîne alanine',
      polarity: 'Amphiphile',
      chemical_family: 'Hormone thyroïdienne',
      bonds_summary: '2 benzènes pontés par –O– + 4 C–I + –OH + –CH₂CH(NH₂)COOH',
      iupac_name: 'Acide (2S)-2-amino-3-[4-(4-hydroxy-3,5-diiodophénoxy)-3,5-diiodophényl]propanoïque',
      pharma_note: 'Hormone de substitution thyroïdienne de référence (Lévothyroxine / Levothyrox).',
    },
    reward_na: 8,
    difficulty_tier: 5,
  },
  {
    slug: 'oxytocin',
    name_fr: 'Ocytocine',
    name_en: 'Oxytocin',
    graph: skeletonWithH(
      ['C', 'C', 'C', 'C', 'C', 'N', 'C', 'O', 'C', 'C', 'C', 'C', 'C', 'C', 'O', 'C', 'C', 'N', 'C', 'O', 'C', 'N', 'C', 'S', 'S', 'C', 'C', 'C', 'O', 'N', 'C', 'C', 'C', 'C', 'C', 'O', 'N', 'C', 'C', 'C', 'C', 'C', 'C', 'O', 'N', 'C', 'C', 'N', 'O', 'N', 'C', 'O', 'C', 'C', 'C', 'N', 'O', 'N', 'C', 'O', 'C', 'C', 'C', 'C', 'N', 'O', 'N', 'C', 'O'],
      [
        [0, 1], [1, 2], [2, 3], [2, 4], [4, 5], [4, 67], [5, 6], [6, 7],
        [6, 8], [8, 9], [8, 17], [9, 10], [10, 11], [10, 16], [11, 12], [12, 13],
        [13, 14], [13, 15], [15, 16], [17, 18], [18, 19], [18, 20], [20, 21], [20, 22],
        [22, 23], [23, 24], [24, 25], [25, 26], [26, 27], [26, 49], [27, 28], [27, 29],
        [29, 30], [29, 33], [30, 31], [31, 32], [32, 33], [33, 34], [34, 35], [34, 36],
        [36, 37], [37, 38], [37, 42], [38, 39], [39, 40], [39, 41], [42, 43], [42, 44],
        [44, 45], [45, 46], [46, 47], [46, 48], [49, 50], [50, 51], [50, 52], [52, 53],
        [52, 57], [53, 54], [54, 55], [54, 56], [57, 58], [58, 59], [58, 60], [60, 61],
        [60, 66], [61, 62], [62, 63], [63, 64], [63, 65], [66, 67], [67, 68],
      ],
      [3, 2, 1, 3, 1, 1, 0, 0, 1, 2, 0, 1, 1, 0, 1, 1, 1, 1, 0, 0, 1, 2, 2, 0, 0, 2, 1, 0, 0, 0, 2, 2, 2, 1, 0, 0, 1, 1, 2, 1, 3, 3, 0, 0, 1, 2, 0, 2, 0, 1, 0, 0, 1, 2, 0, 2, 0, 1, 0, 0, 1, 2, 2, 0, 2, 0, 1, 0, 0]
    ),
    fun_description_fr:
      'Célèbre hormone de l’attachement, de la confiance et de l’accouchement : un anneau cyclique de 9 acides aminés refermé par un pont disulfure S–S !',
    academic: {
      geometry: 'Nonapeptide cyclique (macrocycle à 20 atomes par pont S–S) + queue tripeptide',
      polarity: 'Très polaire',
      chemical_family: 'Hormone peptidique / Neuropeptide',
      bonds_summary: '9 acides aminés reliés par liaisons peptidiques + 1 pont S–S',
      iupac_name: 'Ocytocine (Cys¹–Cys⁶ cyclique)',
      pharma_note: 'Catalogue hospitalier : déclenchement du travail et prévention des hémorragies du post-partum.',
    },
    reward_na: 8,
    difficulty_tier: 5,
  },
  {
    slug: 'vasopressin',
    name_fr: 'Vasopressine (Hormone antidiurétique / ADH)',
    name_en: 'Vasopressin (ADH)',
    graph: skeletonWithH(
      ['N', 'C', 'N', 'N', 'C', 'C', 'C', 'C', 'N', 'C', 'O', 'C', 'C', 'C', 'C', 'N', 'C', 'O', 'C', 'C', 'S', 'S', 'C', 'C', 'N', 'C', 'O', 'N', 'C', 'C', 'C', 'C', 'C', 'C', 'O', 'C', 'C', 'C', 'O', 'N', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'O', 'N', 'C', 'C', 'C', 'C', 'N', 'O', 'C', 'O', 'N', 'C', 'C', 'C', 'N', 'O', 'C', 'O', 'N', 'C', 'O', 'N', 'C', 'C', 'N', 'O'],
      [
        [0, 1], [1, 2], [1, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 8],
        [7, 68], [8, 9], [9, 10], [9, 11], [11, 12], [11, 15], [12, 13], [13, 14],
        [14, 15], [15, 16], [16, 17], [16, 18], [18, 19], [18, 67], [19, 20], [20, 21],
        [21, 22], [22, 23], [23, 24], [23, 25], [25, 26], [25, 27], [27, 28], [28, 29],
        [28, 37], [29, 30], [30, 31], [30, 36], [31, 32], [32, 33], [33, 34], [33, 35],
        [35, 36], [37, 38], [37, 39], [39, 40], [40, 41], [40, 48], [41, 42], [42, 43],
        [42, 47], [43, 44], [44, 45], [45, 46], [46, 47], [48, 49], [48, 50], [50, 51],
        [51, 52], [51, 57], [52, 53], [53, 54], [54, 55], [54, 56], [57, 58], [57, 59],
        [59, 60], [60, 61], [60, 65], [61, 62], [62, 63], [62, 64], [65, 66], [65, 67],
        [68, 69], [68, 70], [70, 71], [71, 72], [72, 73], [72, 74],
      ],
      [2, 0, 1, 1, 2, 2, 2, 1, 1, 0, 0, 1, 2, 2, 2, 0, 0, 0, 1, 2, 0, 0, 2, 1, 2, 0, 0, 1, 1, 2, 0, 1, 1, 0, 1, 1, 1, 0, 0, 1, 1, 2, 0, 1, 1, 1, 1, 1, 0, 0, 1, 1, 2, 2, 0, 2, 0, 0, 0, 1, 1, 2, 0, 2, 0, 0, 0, 1, 0, 0, 1, 2, 0, 2, 0]
    ),
    fun_description_fr:
      'Cousine quasi jumelle de l’ocytocine (seulement 2 acides aminés différents sur 9 !) : elle commande aux reins d’économiser l’eau et contracte les vaisseaux.',
    academic: {
      geometry: 'Nonapeptide cyclique (pont disulfure S–S) + arginine basique',
      polarity: 'Très polaire',
      chemical_family: 'Hormone peptidique',
      bonds_summary: '9 acides aminés (Phe³, Arg⁸) + 1 pont disulfure S–S',
      iupac_name: 'Argipressine (8-L-Arginine-vasopressine)',
      pharma_note: 'Catalogue hospitalier : vasopresseur de réanimation et diabète insipide.',
    },
    reward_na: 8,
    difficulty_tier: 5,
  },
  {
    slug: 'chlorophyll-a',
    name_fr: 'Chlorophylle a',
    name_en: 'Chlorophyll a',
    formulaOverride: 'C55H72MgN4O5',
    graph: skeletonWithH(
      ['C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'N', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'N', 'C', 'C', 'C', 'C', 'C', 'C', 'O', 'O', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'N', 'N', 'C', 'C', 'O', 'O', 'C', 'C', 'O', 'C', 'C', 'C', 'C', 'C', 'Mg'],
      [
        [0, 1], [1, 2], [2, 3], [2, 49], [3, 4], [3, 5], [5, 6], [5, 50],
        [6, 7], [7, 8], [7, 62], [8, 9], [9, 10], [9, 59], [10, 11], [11, 12],
        [11, 16], [12, 13], [12, 14], [14, 15], [14, 57], [15, 16], [15, 17], [16, 64],
        [17, 18], [17, 52], [18, 19], [18, 51], [19, 20], [19, 45], [20, 21], [21, 22],
        [22, 23], [22, 24], [24, 25], [25, 26], [26, 27], [27, 28], [27, 29], [29, 30],
        [30, 31], [31, 32], [32, 33], [32, 34], [34, 35], [35, 36], [36, 37], [37, 38],
        [37, 39], [39, 40], [40, 41], [41, 42], [42, 43], [42, 44], [45, 46], [45, 47],
        [47, 48], [47, 51], [48, 49], [49, 50], [51, 64], [52, 53], [52, 57], [53, 54],
        [53, 55], [55, 56], [57, 58], [59, 60], [59, 62], [60, 61], [62, 63],
      ],
      [2, 1, 0, 0, 3, 0, 1, 0, 0, 0, 1, 0, 0, 3, 0, 0, 0, 0, 0, 1, 2, 2, 0, 0, 0, 2, 1, 0, 3, 2, 2, 2, 1, 3, 2, 2, 2, 1, 3, 2, 2, 2, 1, 3, 3, 1, 3, 0, 1, 0, 0, 0, 1, 0, 0, 0, 3, 0, 0, 0, 2, 3, 0, 3, 0]
    ),
    fun_description_fr:
      'Le capteur solaire vert de la planète ! Son anneau chlorine centré sur un atome de magnésium capture les photons rouges et bleus pour lancer la photosynthèse.',
    academic: {
      geometry: 'Macrocycle chlorine plan (Mg²⁺ central) + longue queue phytyle',
      polarity: 'Amphiphile (tête polaire, queue lipophile)',
      chemical_family: 'Pigment photosynthétique / Métalloporphyrinoïde',
      bonds_summary: 'Anneau chlorine (4 pyrroles + cycle E) + Mg + ester phytylique',
      iupac_name: 'Chlorophylle a',
    },
    reward_na: 8,
    difficulty_tier: 5,
  },
  {
    slug: 'heme-b',
    name_fr: 'Hème b',
    name_en: 'Heme b',
    formulaOverride: 'C34H32FeN4O4',
    graph: skeletonWithH(
      ['C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'N', 'C', 'C', 'C', 'N', 'C', 'C', 'C', 'N', 'C', 'C', 'C', 'N', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'O', 'O', 'C', 'C', 'C', 'C', 'O', 'O', 'C', 'C', 'Fe'],
      [
        [0, 1], [1, 2], [2, 3], [2, 19], [3, 4], [3, 5], [5, 6], [5, 20],
        [6, 7], [7, 8], [7, 40], [8, 9], [8, 42], [9, 10], [9, 34], [10, 11],
        [11, 12], [11, 28], [12, 13], [12, 42], [13, 14], [13, 26], [14, 15], [15, 16],
        [15, 23], [16, 17], [16, 42], [17, 18], [17, 21], [18, 19], [19, 20], [20, 42],
        [21, 22], [21, 23], [23, 24], [24, 25], [26, 27], [26, 28], [28, 29], [29, 30],
        [30, 31], [31, 32], [31, 33], [34, 35], [34, 40], [35, 36], [36, 37], [37, 38],
        [37, 39], [40, 41],
      ],
      [2, 1, 0, 0, 3, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 3, 0, 1, 2, 0, 3, 0, 2, 2, 0, 0, 1, 0, 2, 2, 0, 0, 1, 0, 3, 0]
    ),
    fun_description_fr:
      'Le joyau rouge rubis au cœur de l’hémoglobine : son atome de fer central agrippe réversiblement le dioxygène dans nos poumons pour le livrer aux muscles !',
    academic: {
      geometry: 'Macrocycle protoporphyrine IX plan centré sur Fe(II)',
      polarity: 'Amphiphile',
      chemical_family: 'Cofacteur porphyrique / Métalloporphyrine',
      bonds_summary: '4 pyrroles conjugués + 4 liaisons Fe–N + 2 vinyles + 2 –CH₂CH₂COOH',
      iupac_name: 'Protoporphyrine IX fer(II)',
    },
    reward_na: 8,
    difficulty_tier: 5,
  },
  {
    slug: 'ibuprofen',
    name_fr: 'Ibuprofène',
    name_en: 'Ibuprofen',
    graph: skeletonWithH(
      ['C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'O', 'O', 'C', 'C'],
      [
        [0, 1], [1, 2], [1, 3], [3, 4], [4, 5], [4, 14], [5, 6], [6, 7],
        [7, 8], [7, 13], [8, 9], [8, 10], [10, 11], [10, 12], [13, 14],
      ],
      [3, 1, 3, 2, 0, 1, 1, 0, 1, 3, 0, 0, 1, 1, 1]
    ),
    fun_description_fr:
      'L’un des anti-inflammatoires les plus vendus au monde, découvert dans les années 1960 par Stewart Adams pour soulager douleur, fièvre et inflammation !',
    academic: {
      geometry: 'Benzène para-substitué + isobutyle + acide propanoïque chiral',
      polarity: 'Modérément polaire',
      chemical_family: 'AINS (Acide propionique)',
      bonds_summary: 'Benzène + isobutyle + –CH(CH₃)COOH',
      iupac_name: 'Acide 2-[4-(2-méthylpropyl)phényl]propanoïque',
      pharma_note: 'Antalgique, antipyrétique et AINS inhibiteur COX-1/COX-2.',
    },
    reward_na: 5,
    difficulty_tier: 4,
    auto_unlock_isomers: [
      {
        name_fr: '(S)-(+)-Ibuprofène (Dexibuprofène) & (R)-(−)-Ibuprofène',
        type: 'stereoisomer',
        note_fr: 'Seul l’énantiomère (S) est actif ; l’organisme convertit partiellement le (R) en (S).',
      },
    ],
  },
  {
    slug: 'naproxen',
    name_fr: 'Naproxène',
    name_en: 'Naproxen',
    graph: skeletonWithH(
      ['C', 'O', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'O', 'O', 'C', 'C', 'C', 'C'],
      [
        [0, 1], [1, 2], [2, 3], [2, 16], [3, 4], [4, 5], [5, 6], [5, 15],
        [6, 7], [7, 8], [7, 13], [8, 9], [8, 10], [10, 11], [10, 12], [13, 14],
        [14, 15], [15, 16],
      ],
      [3, 0, 0, 1, 1, 0, 1, 0, 1, 3, 0, 0, 1, 1, 1, 0, 1]
    ),
    fun_description_fr:
      'Un cousin bicyclique de l’ibuprofène bâti sur un noyau naphtalène à longue durée d’action contre les douleurs articulaires et les migraines.',
    academic: {
      geometry: 'Naphtalène plan + –OCH₃ + –CH(CH₃)COOH',
      polarity: 'Modérément polaire',
      chemical_family: 'AINS (Acide propionique)',
      bonds_summary: 'Naphtalène + méthoxy + acide propanoïque',
      iupac_name: 'Acide (2S)-2-(6-méthoxynaphtalén-2-yl)propanoïque',
      pharma_note: 'Anti-inflammatoire non stéroïdien à demi-vie prolongée.',
    },
    reward_na: 5,
    difficulty_tier: 4,
  },
  {
    slug: 'diclofenac',
    name_fr: 'Diclofénac',
    name_en: 'Diclofenac',
    graph: skeletonWithH(
      ['O', 'C', 'O', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'N', 'C', 'C', 'Cl', 'C', 'C', 'C', 'C', 'Cl'],
      [
        [0, 1], [1, 2], [1, 3], [3, 4], [4, 5], [4, 9], [5, 6], [6, 7],
        [7, 8], [8, 9], [9, 10], [10, 11], [11, 12], [11, 17], [12, 13], [12, 14],
        [14, 15], [15, 16], [16, 17], [17, 18],
      ],
      [0, 0, 1, 2, 0, 1, 1, 1, 1, 0, 1, 0, 0, 0, 1, 1, 1, 0, 0]
    ),
    fun_description_fr:
      'Anti-inflammatoire puissant célèbre sous forme de gel topique (Voltarène) pour soulager entorses, tendinites et douleurs musculaires !',
    academic: {
      geometry: 'Diphénylamine vrillée + 2 Cl en ortho + –CH₂COOH',
      polarity: 'Modérément polaire',
      chemical_family: 'AINS (Acide phénylacétique)',
      bonds_summary: '2 cycles benzéniques reliés par –NH– + 2 C–Cl + –CH₂COOH',
      iupac_name: 'Acide 2-[2-(2,6-dichloroanilino)phényl]acétique',
      pharma_note: 'AINS puissant par voie orale, injectable ou gel topique.',
    },
    reward_na: 5,
    difficulty_tier: 4,
  },
  {
    slug: 'ketoprofen',
    name_fr: 'Kétoprofène',
    name_en: 'Ketoprofen',
    graph: skeletonWithH(
      ['C', 'C', 'C', 'O', 'O', 'C', 'C', 'C', 'C', 'C', 'C', 'O', 'C', 'C', 'C', 'C', 'C', 'C', 'C'],
      [
        [0, 1], [1, 2], [1, 5], [2, 3], [2, 4], [5, 6], [5, 18], [6, 7],
        [7, 8], [8, 9], [9, 10], [9, 18], [10, 11], [10, 12], [12, 13], [12, 17],
        [13, 14], [14, 15], [15, 16], [16, 17],
      ],
      [3, 1, 0, 0, 1, 0, 1, 1, 1, 0, 0, 0, 0, 1, 1, 1, 1, 1, 1]
    ),
    fun_description_fr:
      'Un noyau benzophénone greffé d’un acide propanoïque : efficace contre la douleur mais photosensibilisant au soleil (d’où la précaution avec les gels) !',
    academic: {
      geometry: 'Benzophénone vrillée + –CH(CH₃)COOH en méta',
      polarity: 'Modérément polaire',
      chemical_family: 'AINS (Acide propionique)',
      bonds_summary: '2 benzènes pontés par C=O + –CH(CH₃)COOH',
      iupac_name: 'Acide 2-(3-benzoylphényl)propanoïque',
      pharma_note: 'AINS antalgique (Profénid / Kétum) à risque de photosensibilisation cutanée.',
    },
    reward_na: 5,
    difficulty_tier: 4,
  },
  {
    slug: 'celecoxib',
    name_fr: 'Célécoxib',
    name_en: 'Celecoxib',
    graph: skeletonWithH(
      ['C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'F', 'F', 'F', 'N', 'N', 'C', 'C', 'C', 'C', 'S', 'N', 'O', 'O', 'C', 'C', 'C', 'C'],
      [
        [0, 1], [1, 2], [1, 25], [2, 3], [3, 4], [4, 5], [4, 24], [5, 6],
        [5, 13], [6, 7], [7, 8], [7, 12], [8, 9], [8, 10], [8, 11], [12, 13],
        [13, 14], [14, 15], [14, 23], [15, 16], [16, 17], [17, 18], [17, 22], [18, 19],
        [18, 20], [18, 21], [22, 23], [24, 25],
      ],
      [3, 0, 1, 1, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 0, 0, 2, 0, 0, 1, 1, 1, 1]
    ),
    fun_description_fr:
      'Un AINS de précision (coxib) conçu pour bloquer sélectivement l’enzyme COX-2 inflammatoire tout en épargnant la muqueuse de l’estomac !',
    academic: {
      geometry: 'Pyrazole central portant –CF₃, tolyle et sulfonamide',
      polarity: 'Modérément polaire',
      chemical_family: 'AINS sélectif COX-2 (Coxib)',
      bonds_summary: 'Cycle pyrazole + 2 benzènes + –CF₃ + –SO₂NH₂',
      iupac_name: '4-[5-(4-Méthylphényl)-3-(trifluorométhyl)pyrazol-1-yl]benzènesulfonamide',
      pharma_note: 'Anti-inflammatoire sélectif COX-2 dans l’arthrose et la polyarthrite.',
    },
    reward_na: 8,
    difficulty_tier: 5,
  },
  {
    slug: 'indomethacin',
    name_fr: 'Indométacine',
    name_en: 'Indomethacin',
    graph: skeletonWithH(
      ['C', 'O', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'O', 'O', 'C', 'C', 'N', 'C', 'O', 'C', 'C', 'C', 'C', 'Cl', 'C', 'C'],
      [
        [0, 1], [1, 2], [2, 3], [2, 7], [3, 4], [4, 5], [5, 6], [5, 15],
        [6, 7], [6, 8], [8, 9], [8, 13], [9, 10], [10, 11], [10, 12], [13, 14],
        [13, 15], [15, 16], [16, 17], [16, 18], [18, 19], [18, 24], [19, 20], [20, 21],
        [21, 22], [21, 23], [23, 24],
      ],
      [3, 0, 0, 1, 1, 0, 0, 1, 0, 2, 0, 0, 1, 0, 3, 0, 0, 0, 0, 1, 1, 0, 0, 1, 1]
    ),
    fun_description_fr:
      'Puissant anti-inflammatoire indolique utilisé contre les crises de goutte aiguës… et en néonatologie pour refermer le canal artériel des prématurés !',
    academic: {
      geometry: 'Indole méthoxylé + chlorobenzoyle + –CH₂COOH',
      polarity: 'Modérément polaire',
      chemical_family: 'AINS indolique',
      bonds_summary: 'Noyau indole + benzène chloré + amide + –COOH',
      iupac_name: 'Acide 2-[1-(4-chlorobenzoyl)-5-méthoxy-2-méthylindol-3-yl]acétique',
      pharma_note: 'AINS puissant (goutte, spondylarthrite, fermeture du canal artériel).',
    },
    reward_na: 8,
    difficulty_tier: 5,
  },
  {
    slug: 'morphine',
    name_fr: 'Morphine',
    name_en: 'Morphine',
    graph: skeletonWithH(
      ['C', 'N', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'O', 'C', 'O', 'C', 'C', 'O', 'C', 'C', 'C', 'C', 'C'],
      [
        [0, 1], [1, 2], [1, 19], [2, 3], [3, 4], [4, 5], [4, 13], [4, 18],
        [5, 6], [5, 11], [6, 7], [6, 20], [7, 8], [8, 9], [9, 10], [9, 11],
        [11, 12], [12, 13], [13, 14], [14, 15], [14, 16], [16, 17], [17, 18], [18, 19],
        [19, 20],
      ],
      [3, 0, 2, 2, 0, 0, 0, 1, 1, 0, 1, 0, 0, 1, 1, 1, 1, 1, 1, 1, 2]
    ),
    fun_description_fr:
      'Isolée du pavot somnifère en 1804 par Sertürner et baptisée d’après Morphée : l’étalon-or absolu des antalgiques contre les douleurs intenses !',
    academic: {
      geometry: 'Cage pentacyclique rigide en forme de « T »',
      polarity: 'Modérément polaire',
      chemical_family: 'Alcaloïde opiacé / Antalgique palier 3',
      bonds_summary: '5 cycles fusionnés (phénanthrène + éther + pipéridine) + 2 –OH',
      iupac_name: '(4R,4aR,7S,7aR,12bS)-3-Méthyl-2,3,4,4a,7,7a-hexahydro-1H-4,12-méthanobenzofuro[3,2-e]isoquinoléine-7,9-diol',
      pharma_note: 'Catalogue hospitalier : antalgique opioïde de référence (palier 3 OMS).',
    },
    reward_na: 8,
    difficulty_tier: 5,
  },
  {
    slug: 'codeine',
    name_fr: 'Codéine',
    name_en: 'Codeine',
    graph: skeletonWithH(
      ['C', 'O', 'C', 'C', 'C', 'C', 'C', 'C', 'O', 'C', 'C', 'O', 'C', 'C', 'C', 'C', 'C', 'N', 'C', 'C', 'C', 'C'],
      [
        [0, 1], [1, 2], [2, 3], [2, 7], [3, 4], [4, 5], [5, 6], [5, 16],
        [6, 7], [6, 21], [7, 8], [8, 9], [9, 10], [9, 21], [10, 11], [10, 12],
        [12, 13], [13, 14], [14, 15], [14, 21], [15, 16], [15, 17], [17, 18], [17, 19],
        [19, 20], [20, 21],
      ],
      [3, 0, 0, 1, 1, 0, 0, 0, 0, 1, 1, 1, 1, 1, 1, 1, 2, 0, 3, 2, 2, 0]
    ),
    fun_description_fr:
      'Il suffit de coiffer le phénol de la morphine d’un seul groupe méthyle pour obtenir la codéine : notre foie en reconvertit environ 10 % en morphine active !',
    academic: {
      geometry: 'Squelette morphine pentacyclique + –OCH₃ phénolique',
      polarity: 'Modérément polaire',
      chemical_family: 'Alcaloïde opiacé / Antalgique palier 2',
      bonds_summary: '5 cycles morphinane + –OCH₃ + –OH',
      iupac_name: '3-Méthylmorphine',
      pharma_note: 'Antalgique de palier 2 (souvent associé au paracétamol) et antitussif.',
    },
    reward_na: 8,
    difficulty_tier: 5,
  },
  {
    slug: 'tramadol',
    name_fr: 'Tramadol',
    name_en: 'Tramadol',
    graph: skeletonWithH(
      ['C', 'O', 'C', 'C', 'C', 'C', 'C', 'C', 'O', 'C', 'C', 'C', 'C', 'C', 'C', 'N', 'C', 'C', 'C'],
      [
        [0, 1], [1, 2], [2, 3], [2, 18], [3, 4], [4, 5], [5, 6], [6, 7],
        [6, 18], [7, 8], [7, 9], [7, 13], [9, 10], [10, 11], [11, 12], [12, 13],
        [13, 14], [14, 15], [15, 16], [15, 17],
      ],
      [3, 0, 0, 1, 1, 1, 0, 0, 1, 2, 2, 2, 2, 1, 2, 0, 3, 3, 1]
    ),
    fun_description_fr:
      'Un antalgique synthétique à double action : il stimule légèrement les récepteurs opioïdes tout en bloquant la recapture de la sérotonine et de la noradrénaline.',
    academic: {
      geometry: 'Cycle cyclohexane chaise + anisole + –OH + –CH₂N(CH₃)₂',
      polarity: 'Modérément polaire',
      chemical_family: 'Antalgique opioïde faible (palier 2)',
      bonds_summary: 'Anisole + cyclohexane + –OH + amine tertiaire',
      iupac_name: '2-[(Diméthylamino)méthyl]-1-(3-méthoxyphényl)cyclohexan-1-ol',
      pharma_note: 'Antalgique central de palier 2 très prescrit contre les douleurs modérées.',
    },
    reward_na: 5,
    difficulty_tier: 4,
  },
  {
    slug: 'fentanyl',
    name_fr: 'Fentanyl',
    name_en: 'Fentanyl',
    graph: skeletonWithH(
      ['C', 'C', 'C', 'O', 'N', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'N', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C'],
      [
        [0, 1], [1, 2], [2, 3], [2, 4], [4, 5], [4, 11], [5, 6], [5, 10],
        [6, 7], [7, 8], [8, 9], [9, 10], [11, 12], [11, 24], [12, 13], [13, 14],
        [14, 15], [14, 23], [15, 16], [16, 17], [17, 18], [17, 22], [18, 19], [19, 20],
        [20, 21], [21, 22], [23, 24],
      ],
      [3, 2, 0, 0, 0, 0, 1, 1, 1, 1, 1, 1, 2, 2, 0, 2, 2, 0, 1, 1, 1, 1, 1, 2, 2]
    ),
    fun_description_fr:
      'Synthétisé par Paul Janssen en 1960 : 50 à 100 fois plus puissant que la morphine, vital en anesthésie-réanimation mais redoutable hors cadre médical.',
    academic: {
      geometry: 'Pipéridine centrale + phénéthyle + N-phénylpropanamide',
      polarity: 'Lipophile',
      chemical_family: 'Opioïde de synthèse (Phénylpipéridine)',
      bonds_summary: 'Pipéridine + 2 cycles benzéniques + amide propionique',
      iupac_name: 'N-Phényl-N-[1-(2-phényléthyl)pipéridin-4-yl]propanamide',
      pharma_note: 'Catalogue hospitalier : anesthésie générale et douleurs cancéreuses sévères.',
    },
    reward_na: 8,
    difficulty_tier: 5,
  },
  {
    slug: 'oxycodone',
    name_fr: 'Oxycodone',
    name_en: 'Oxycodone',
    graph: skeletonWithH(
      ['C', 'O', 'C', 'C', 'C', 'C', 'C', 'C', 'O', 'C', 'C', 'O', 'C', 'C', 'C', 'O', 'C', 'C', 'N', 'C', 'C', 'C', 'C'],
      [
        [0, 1], [1, 2], [2, 3], [2, 7], [3, 4], [4, 5], [5, 6], [5, 17],
        [6, 7], [6, 22], [7, 8], [8, 9], [9, 10], [9, 22], [10, 11], [10, 12],
        [12, 13], [13, 14], [14, 15], [14, 16], [14, 22], [16, 17], [16, 18], [18, 19],
        [18, 20], [20, 21], [21, 22],
      ],
      [3, 0, 0, 1, 1, 0, 0, 0, 0, 1, 0, 0, 2, 2, 0, 1, 1, 2, 0, 3, 2, 2, 0]
    ),
    fun_description_fr:
      'Un opioïde semi-synthétique dérivé de la thébaïne du pavot, très efficace contre les douleurs sévères mais tristement célèbre pour son fort potentiel addictif.',
    academic: {
      geometry: 'Cage pentacyclique morphinane + cétone + 14-OH',
      polarity: 'Modérément polaire',
      chemical_family: 'Opioïde semi-synthétique (palier 3)',
      bonds_summary: '5 cycles morphinane + –OCH₃ + C=O + –OH',
      iupac_name: '4,5α-Époxy-14-hydroxy-3-méthoxy-17-méthylmorphinan-6-one',
      pharma_note: 'Antalgique opioïde fort de palier 3 (douleurs sévères).',
    },
    reward_na: 8,
    difficulty_tier: 5,
  },
  {
    slug: 'methadone',
    name_fr: 'Méthadone',
    name_en: 'Methadone',
    graph: skeletonWithH(
      ['C', 'C', 'C', 'O', 'C', 'C', 'C', 'C', 'N', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C'],
      [
        [0, 1], [1, 2], [2, 3], [2, 4], [4, 5], [4, 11], [4, 17], [5, 6],
        [6, 7], [6, 8], [8, 9], [8, 10], [11, 12], [11, 16], [12, 13], [13, 14],
        [14, 15], [15, 16], [17, 18], [17, 22], [18, 19], [19, 20], [20, 21], [21, 22],
      ],
      [3, 2, 0, 0, 0, 2, 1, 3, 0, 3, 3, 0, 1, 1, 1, 1, 1, 0, 1, 1, 1, 1, 1]
    ),
    fun_description_fr:
      'Malgré une structure ouverte très différente de la morphine, elle se replie en 3D pour épouser les mêmes récepteurs : traitement majeur de substitution aux opiacés !',
    academic: {
      geometry: 'Carbone quaternaire portant 2 phényles, propionyle et amine',
      polarity: 'Lipophile',
      chemical_family: 'Opioïde de synthèse',
      bonds_summary: '2 benzènes + cétone + amine tertiaire',
      iupac_name: '6-(Diméthylamino)-4,4-diphénylheptan-3-one',
      pharma_note: 'Traitement substitutif de la dépendance aux opiacés et antalgique spécialisé.',
    },
    reward_na: 8,
    difficulty_tier: 5,
  },
  {
    slug: 'buprenorphine',
    name_fr: 'Buprénorphine',
    name_en: 'Buprenorphine',
    graph: skeletonWithH(
      ['C', 'O', 'C', 'C', 'C', 'C', 'C', 'C', 'O', 'C', 'C', 'O', 'C', 'C', 'C', 'C', 'C', 'C', 'O', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'N', 'C', 'C', 'C', 'C', 'C', 'C', 'C'],
      [
        [0, 1], [1, 2], [2, 3], [2, 7], [3, 4], [4, 5], [5, 6], [5, 25],
        [6, 7], [6, 33], [7, 8], [8, 9], [9, 10], [9, 33], [10, 11], [10, 13],
        [10, 23], [11, 12], [13, 14], [14, 15], [15, 16], [15, 23], [15, 33], [16, 17],
        [16, 18], [16, 19], [19, 20], [19, 21], [19, 22], [23, 24], [24, 25], [24, 26],
        [26, 27], [26, 31], [27, 28], [28, 29], [28, 30], [29, 30], [31, 32], [32, 33],
      ],
      [3, 0, 0, 1, 1, 0, 0, 0, 0, 1, 0, 0, 3, 2, 2, 0, 0, 3, 1, 0, 3, 3, 3, 1, 1, 2, 0, 2, 1, 2, 2, 2, 2, 0]
    ),
    fun_description_fr:
      'Agoniste partiel ultra-affinitaire des récepteurs opioïdes avec un « effet plafond » sur la dépression respiratoire : pilier de la réduction des risques (Subutex).',
    academic: {
      geometry: 'Squelette orvinol hexacyclique + cyclopropylméthyle + tert-butyle',
      polarity: 'Lipophile',
      chemical_family: 'Opioïde semi-synthétique (Agoniste partiel)',
      bonds_summary: '6 cycles (dont pont éthéno + cyclopropyle) + 2 –OH + 2 –OCH₃',
      iupac_name: 'Buprénorphine',
      pharma_note: 'Traitement de substitution aux opiacés et antalgique de palier 3.',
    },
    reward_na: 8,
    difficulty_tier: 5,
  },
  {
    slug: 'naloxone',
    name_fr: 'Naloxone',
    name_en: 'Naloxone',
    graph: skeletonWithH(
      ['C', 'C', 'C', 'N', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'O', 'C', 'O', 'C', 'C', 'O', 'C', 'C', 'C', 'O', 'C', 'C'],
      [
        [0, 1], [1, 2], [2, 3], [3, 4], [3, 22], [4, 5], [5, 6], [6, 7],
        [6, 15], [6, 20], [7, 8], [7, 13], [8, 9], [8, 23], [9, 10], [10, 11],
        [11, 12], [11, 13], [13, 14], [14, 15], [15, 16], [16, 17], [16, 18], [18, 19],
        [19, 20], [20, 21], [20, 22], [22, 23],
      ],
      [2, 1, 2, 0, 2, 2, 0, 0, 0, 1, 1, 0, 1, 0, 0, 1, 0, 0, 2, 2, 0, 1, 1, 2]
    ),
    fun_description_fr:
      'L’antidote miracle des surdoses d’opioïdes ! En remplaçant le méthyle de l’azote par un groupe allyle, elle déloge morphine ou fentanyl des récepteurs en quelques secondes !',
    academic: {
      geometry: 'Cage pentacyclique morphinane + groupe N-allyle',
      polarity: 'Modérément polaire',
      chemical_family: 'Antagoniste opioïde (Antidote)',
      bonds_summary: '5 cycles morphinane + N–CH₂CH=CH₂ + 2 –OH + C=O',
      iupac_name: '17-Allyl-4,5α-époxy-3,14-dihydroxymorphinan-6-one',
      pharma_note: 'Catalogue hospitalier : antidote d’urgence des surdoses aux opioïdes (Narcan).',
    },
    reward_na: 8,
    difficulty_tier: 5,
  },
  {
    slug: 'penicillin-g',
    name_fr: 'Pénicilline G (Benzylpénicilline)',
    name_en: 'Penicillin G',
    graph: skeletonWithH(
      ['C', 'C', 'C', 'S', 'C', 'C', 'N', 'C', 'O', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'O', 'N', 'C', 'C', 'O', 'O'],
      [
        [0, 1], [1, 2], [1, 3], [1, 19], [3, 4], [4, 5], [4, 18], [5, 6],
        [5, 16], [6, 7], [7, 8], [7, 9], [9, 10], [10, 11], [10, 15], [11, 12],
        [12, 13], [13, 14], [14, 15], [16, 17], [16, 18], [18, 19], [19, 20], [20, 21],
        [20, 22],
      ],
      [3, 0, 3, 0, 1, 1, 1, 0, 0, 2, 0, 1, 1, 1, 1, 1, 0, 0, 0, 1, 0, 0, 1]
    ),
    fun_description_fr:
      'Découverte par hasard par Alexander Fleming en 1928 dans une boîte de Petri moisie : son carré β-lactame ultra-tendu fait éclater la paroi des bactéries !',
    academic: {
      geometry: 'Bicyclique β-lactame (4) + thiazolidine (5) en « livre ouvert »',
      polarity: 'Polaire',
      chemical_family: 'Antibiotique β-lactamine (Pénicilline)',
      bonds_summary: 'Cycle β-lactame à 4 + cycle soufré à 5 + amide benzylique + –COOH',
      iupac_name: 'Acide (2S,5R,6R)-3,3-diméthyl-7-oxo-6-[(2-phénylacétyl)amino]-4-thia-1-azabicyclo[3.2.0]heptane-2-carboxylique',
      pharma_note: 'Catalogue hospitalier : antibiotique injectable historique (syphilis, streptocoques).',
    },
    reward_na: 8,
    difficulty_tier: 5,
  },
  {
    slug: 'amoxicillin',
    name_fr: 'Amoxicilline',
    name_en: 'Amoxicillin',
    graph: skeletonWithH(
      ['C', 'C', 'C', 'S', 'C', 'C', 'N', 'C', 'O', 'C', 'N', 'C', 'C', 'C', 'C', 'O', 'C', 'C', 'C', 'O', 'N', 'C', 'C', 'O', 'O'],
      [
        [0, 1], [1, 2], [1, 3], [1, 21], [3, 4], [4, 5], [4, 20], [5, 6],
        [5, 18], [6, 7], [7, 8], [7, 9], [9, 10], [9, 11], [11, 12], [11, 17],
        [12, 13], [13, 14], [14, 15], [14, 16], [16, 17], [18, 19], [18, 20], [20, 21],
        [21, 22], [22, 23], [22, 24],
      ],
      [3, 0, 3, 0, 1, 1, 1, 0, 0, 1, 2, 0, 1, 1, 0, 1, 1, 1, 0, 0, 0, 1, 0, 0, 1]
    ),
    fun_description_fr:
      'L’antibiotique le plus prescrit en médecine de ville ! L’ajout d’une amine et d’un phénol sur la pénicilline la rend active par voie orale et à large spectre.',
    academic: {
      geometry: 'Noyau pénicilline (4+5) + chaîne p-hydroxyphénylglycine',
      polarity: 'Très polaire (zwitterion)',
      chemical_family: 'Antibiotique β-lactamine (Aminopénicilline)',
      bonds_summary: 'Cycle β-lactame + thiazolidine + phénol + –NH₂ + –COOH',
      iupac_name: 'Acide (2S,5R,6R)-6-[[(2R)-2-amino-2-(4-hydroxyphényl)acétyl]amino]-3,3-diméthyl-7-oxo-4-thia-1-azabicyclo[3.2.0]heptane-2-carboxylique',
      pharma_note: 'Catalogue hospitalier : antibiotique β-lactamine oral de première intention.',
    },
    reward_na: 8,
    difficulty_tier: 5,
  },
  {
    slug: 'ampicillin',
    name_fr: 'Ampicilline',
    name_en: 'Ampicillin',
    graph: skeletonWithH(
      ['C', 'C', 'C', 'S', 'C', 'C', 'N', 'C', 'O', 'C', 'N', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'O', 'N', 'C', 'C', 'O', 'O'],
      [
        [0, 1], [1, 2], [1, 3], [1, 20], [3, 4], [4, 5], [4, 19], [5, 6],
        [5, 17], [6, 7], [7, 8], [7, 9], [9, 10], [9, 11], [11, 12], [11, 16],
        [12, 13], [13, 14], [14, 15], [15, 16], [17, 18], [17, 19], [19, 20], [20, 21],
        [21, 22], [21, 23],
      ],
      [3, 0, 3, 0, 1, 1, 1, 0, 0, 1, 2, 0, 1, 1, 1, 1, 1, 0, 0, 0, 1, 0, 0, 1]
    ),
    fun_description_fr:
      'La grande sœur de l’amoxicilline (un seul groupe –OH en moins) : première pénicilline à spectre élargi capable de cibler aussi des bactéries Gram négatif !',
    academic: {
      geometry: 'Noyau pénicilline (4+5) + chaîne phénylglycine',
      polarity: 'Très polaire (zwitterion)',
      chemical_family: 'Antibiotique β-lactamine (Aminopénicilline)',
      bonds_summary: 'Cycle β-lactame + thiazolidine + benzène + –NH₂ + –COOH',
      iupac_name: 'Acide (2S,5R,6R)-6-[[(2R)-2-amino-2-phénylacétyl]amino]-3,3-diméthyl-7-oxo-4-thia-1-azabicyclo[3.2.0]heptane-2-carboxylique',
      pharma_note: 'Catalogue hospitalier : antibiotique β-lactamine à large spectre.',
    },
    reward_na: 8,
    difficulty_tier: 5,
  },
  {
    slug: 'clavulanic-acid',
    name_fr: 'Acide clavulanique',
    name_en: 'Clavulanic acid',
    graph: skeletonWithH(
      ['O', 'C', 'O', 'C', 'C', 'C', 'C', 'O', 'O', 'C', 'C', 'C', 'O', 'N'],
      [
        [0, 1], [1, 2], [1, 3], [3, 4], [3, 13], [4, 5], [4, 8], [5, 6],
        [6, 7], [8, 9], [9, 10], [9, 13], [10, 11], [11, 12], [11, 13],
      ],
      [0, 0, 1, 1, 0, 1, 2, 1, 0, 1, 2, 0, 0, 0]
    ),
    fun_description_fr:
      'Le garde du corps de l’amoxicilline (Augmentin) ! Ce « leurre suicide » s’accroche irréversiblement aux enzymes β-lactamases des bactéries résistantes.',
    academic: {
      geometry: 'Bicyclique β-lactame (4) + oxazolidine (5)',
      polarity: 'Très polaire',
      chemical_family: 'Inhibiteur de β-lactamases',
      bonds_summary: 'Cycle β-lactame + cycle oxygéné à 5 + –COOH + =CHCH₂OH',
      iupac_name: 'Acide (2R,3Z,5R)-3-(2-hydroxyéthylidène)-7-oxo-4-oxa-1-azabicyclo[3.2.0]heptane-2-carboxylique',
      pharma_note: 'Catalogue hospitalier : inhibiteur de β-lactamases associé à l’amoxicilline.',
    },
    reward_na: 5,
    difficulty_tier: 4,
  },
  {
    slug: 'cefalexin',
    name_fr: 'Céfalexine',
    name_en: 'Cefalexin',
    graph: skeletonWithH(
      ['C', 'C', 'C', 'C', 'O', 'O', 'N', 'C', 'O', 'C', 'N', 'C', 'O', 'C', 'N', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'S', 'C'],
      [
        [0, 1], [1, 2], [1, 23], [2, 3], [2, 6], [3, 4], [3, 5], [6, 7],
        [6, 21], [7, 8], [7, 9], [9, 10], [9, 21], [10, 11], [11, 12], [11, 13],
        [13, 14], [13, 15], [15, 16], [15, 20], [16, 17], [17, 18], [18, 19], [19, 20],
        [21, 22], [22, 23],
      ],
      [3, 0, 0, 0, 0, 1, 0, 0, 0, 1, 1, 0, 0, 1, 2, 0, 1, 1, 1, 1, 1, 1, 0, 2]
    ),
    fun_description_fr:
      'Céphalosporine orale de 1re génération : le cycle à 5 des pénicillines y est remplacé par un cycle à 6 plus résistant aux enzymes bactériennes !',
    academic: {
      geometry: 'Bicyclique β-lactame (4) + dihydrothiazine (6)',
      polarity: 'Très polaire',
      chemical_family: 'Antibiotique céphalosporine (1re gén.)',
      bonds_summary: 'Cycle β-lactame (4) + cycle soufré (6) + phénylglycine',
      iupac_name: 'Acide (6R,7R)-7-[[(2R)-2-amino-2-phénylacétyl]amino]-3-méthyl-8-oxo-5-thia-1-azabicyclo[4.2.0]oct-2-ène-2-carboxylique',
      pharma_note: 'Antibiotique oral contre infections cutanées, ORL et urinaires.',
    },
    reward_na: 8,
    difficulty_tier: 5,
  },
  {
    slug: 'ceftriaxone',
    name_fr: 'Ceftriaxone',
    name_en: 'Ceftriaxone',
    graph: skeletonWithH(
      ['C', 'O', 'N', 'C', 'C', 'O', 'N', 'C', 'C', 'O', 'N', 'C', 'C', 'O', 'O', 'C', 'C', 'S', 'C', 'N', 'C', 'O', 'C', 'O', 'N', 'N', 'C', 'C', 'S', 'C', 'C', 'C', 'S', 'C', 'N', 'N'],
      [
        [0, 1], [1, 2], [2, 3], [3, 4], [3, 30], [4, 5], [4, 6], [6, 7],
        [7, 8], [7, 29], [8, 9], [8, 10], [10, 11], [10, 29], [11, 12], [11, 15],
        [12, 13], [12, 14], [15, 16], [15, 27], [16, 17], [17, 18], [18, 19], [18, 25],
        [19, 20], [20, 21], [20, 22], [22, 23], [22, 24], [24, 25], [25, 26], [27, 28],
        [28, 29], [30, 31], [30, 35], [31, 32], [32, 33], [33, 34], [33, 35],
      ],
      [3, 0, 0, 0, 0, 0, 1, 1, 0, 0, 0, 0, 0, 0, 1, 0, 2, 0, 0, 0, 0, 0, 0, 0, 1, 0, 3, 2, 0, 1, 0, 1, 0, 0, 2, 0]
    ),
    fun_description_fr:
      'L’antibiotique hospitalier injectable star des méningites bactériennes et infections sévères (Rocéphine) : une seule injection par jour suffit !',
    academic: {
      geometry: 'Noyau céphème + aminothiazole + triazinedione',
      polarity: 'Très polaire',
      chemical_family: 'Antibiotique céphalosporine (3e gén.)',
      bonds_summary: 'Cycle β-lactame + dihydrothiazine + thiazole + triazine',
      iupac_name: 'Ceftriaxone',
      pharma_note: 'Catalogue hospitalier : céphalosporine de 3e génération injectable majeure.',
    },
    reward_na: 8,
    difficulty_tier: 5,
  },
  {
    slug: 'azithromycin',
    name_fr: 'Azithromycine',
    name_en: 'Azithromycin',
    graph: skeletonWithH(
      ['C', 'C', 'C', 'O', 'C', 'O', 'C', 'C', 'C', 'O', 'C', 'C', 'C', 'C', 'O', 'C', 'C', 'O', 'C', 'C', 'O', 'C', 'C', 'C', 'O', 'C', 'O', 'C', 'C', 'C', 'C', 'N', 'C', 'C', 'C', 'O', 'C', 'C', 'O', 'C', 'C', 'C', 'C', 'N', 'C', 'C', 'C', 'C', 'O', 'C', 'C', 'O'],
      [
        [0, 1], [1, 2], [2, 3], [2, 49], [3, 4], [4, 5], [4, 6], [6, 7],
        [6, 8], [8, 9], [8, 21], [9, 10], [10, 11], [10, 20], [11, 12], [12, 13],
        [12, 14], [12, 16], [14, 15], [16, 17], [16, 18], [18, 19], [18, 20], [21, 22],
        [21, 23], [23, 24], [23, 36], [24, 25], [25, 26], [25, 34], [26, 27], [27, 28],
        [27, 29], [29, 30], [30, 31], [30, 34], [31, 32], [31, 33], [34, 35], [36, 37],
        [36, 38], [36, 39], [39, 40], [40, 41], [40, 42], [42, 43], [43, 44], [43, 45],
        [45, 46], [45, 47], [47, 48], [47, 49], [49, 50], [49, 51],
      ],
      [3, 2, 1, 0, 0, 0, 1, 3, 1, 0, 1, 2, 0, 3, 0, 3, 1, 1, 1, 3, 0, 1, 3, 1, 0, 1, 0, 1, 3, 2, 1, 0, 3, 3, 1, 1, 0, 3, 1, 2, 1, 3, 2, 0, 3, 1, 3, 1, 1, 0, 3, 1]
    ),
    fun_description_fr:
      'Un seul atome d’azote inséré dans le grand anneau de l’érythromycine suffit à la rendre si stable dans nos tissus qu’un traitement dure seulement 3 jours !',
    academic: {
      geometry: 'Macrocycle azalide à 15 atomes + 2 sucres (cladinosyl, désosaminyl)',
      polarity: 'Amphiphile (basique)',
      chemical_family: 'Antibiotique macrolide (Azalide)',
      bonds_summary: 'Lactone à 15 chaînons azotée + 2 cycles pyranose',
      iupac_name: 'Azithromycine',
      pharma_note: 'Catalogue hospitalier : macrolide à très longue demi-vie tissulaire.',
    },
    reward_na: 8,
    difficulty_tier: 5,
  },
  {
    slug: 'erythromycin',
    name_fr: 'Érythromycine',
    name_en: 'Erythromycin',
    graph: skeletonWithH(
      ['C', 'C', 'C', 'O', 'C', 'O', 'C', 'C', 'C', 'O', 'C', 'C', 'C', 'C', 'O', 'C', 'C', 'O', 'C', 'C', 'O', 'C', 'C', 'C', 'O', 'C', 'O', 'C', 'C', 'C', 'C', 'N', 'C', 'C', 'C', 'O', 'C', 'C', 'O', 'C', 'C', 'C', 'C', 'O', 'C', 'C', 'C', 'O', 'C', 'C', 'O'],
      [
        [0, 1], [1, 2], [2, 3], [2, 48], [3, 4], [4, 5], [4, 6], [6, 7],
        [6, 8], [8, 9], [8, 21], [9, 10], [10, 11], [10, 20], [11, 12], [12, 13],
        [12, 14], [12, 16], [14, 15], [16, 17], [16, 18], [18, 19], [18, 20], [21, 22],
        [21, 23], [23, 24], [23, 36], [24, 25], [25, 26], [25, 34], [26, 27], [27, 28],
        [27, 29], [29, 30], [30, 31], [30, 34], [31, 32], [31, 33], [34, 35], [36, 37],
        [36, 38], [36, 39], [39, 40], [40, 41], [40, 42], [42, 43], [42, 44], [44, 45],
        [44, 46], [46, 47], [46, 48], [48, 49], [48, 50],
      ],
      [3, 2, 1, 0, 0, 0, 1, 3, 1, 0, 1, 2, 0, 3, 0, 3, 1, 1, 1, 3, 0, 1, 3, 1, 0, 1, 0, 1, 3, 2, 1, 0, 3, 3, 1, 1, 0, 3, 1, 2, 1, 3, 0, 0, 1, 3, 1, 1, 0, 3, 1]
    ),
    fun_description_fr:
      'Isolée d’une bactérie du sol des Philippines en 1952 : le tout premier antibiotique macrolide, alternative précieuse en cas d’allergie à la pénicilline !',
    academic: {
      geometry: 'Macrolactone à 14 chaînons + 2 sucres greffés',
      polarity: 'Modérément polaire',
      chemical_family: 'Antibiotique macrolide',
      bonds_summary: 'Anneau lactone à 14 atomes + 2 sucres + cétone',
      iupac_name: 'Érythromycine A',
      pharma_note: 'Catalogue hospitalier : macrolide inhibiteur de la synthèse protéique bactérienne.',
    },
    reward_na: 8,
    difficulty_tier: 5,
  },
  {
    slug: 'clarithromycin',
    name_fr: 'Clarithromycine',
    name_en: 'Clarithromycin',
    graph: skeletonWithH(
      ['C', 'C', 'C', 'O', 'C', 'O', 'C', 'C', 'C', 'O', 'C', 'C', 'C', 'C', 'O', 'C', 'C', 'O', 'C', 'C', 'O', 'C', 'C', 'C', 'O', 'C', 'O', 'C', 'C', 'C', 'C', 'N', 'C', 'C', 'C', 'O', 'C', 'C', 'O', 'C', 'C', 'C', 'C', 'C', 'O', 'C', 'C', 'C', 'O', 'C', 'C', 'O'],
      [
        [0, 1], [1, 2], [2, 3], [2, 49], [3, 4], [4, 5], [4, 6], [6, 7],
        [6, 8], [8, 9], [8, 21], [9, 10], [10, 11], [10, 20], [11, 12], [12, 13],
        [12, 14], [12, 16], [14, 15], [16, 17], [16, 18], [18, 19], [18, 20], [21, 22],
        [21, 23], [23, 24], [23, 36], [24, 25], [25, 26], [25, 34], [26, 27], [27, 28],
        [27, 29], [29, 30], [30, 31], [30, 34], [31, 32], [31, 33], [34, 35], [36, 37],
        [36, 38], [36, 40], [38, 39], [40, 41], [41, 42], [41, 43], [43, 44], [43, 45],
        [45, 46], [45, 47], [47, 48], [47, 49], [49, 50], [49, 51],
      ],
      [3, 2, 1, 0, 0, 0, 1, 3, 1, 0, 1, 2, 0, 3, 0, 3, 1, 1, 1, 3, 0, 1, 3, 1, 0, 1, 0, 1, 3, 2, 1, 0, 3, 3, 1, 1, 0, 3, 0, 3, 2, 1, 3, 0, 0, 1, 3, 1, 1, 0, 3, 1]
    ),
    fun_description_fr:
      'Un simple méthyle sur un –OH de l’érythromycine l’empêche de se détruire dans l’acide de l’estomac : redoutable contre Helicobacter pylori !',
    academic: {
      geometry: 'Macrolactone à 14 chaînons (6-O-méthyl) + 2 sucres',
      polarity: 'Modérément polaire',
      chemical_family: 'Antibiotique macrolide',
      bonds_summary: 'Anneau lactone à 14 atomes + 6-OCH₃ + 2 sucres',
      iupac_name: '6-O-Méthylérythromycine',
      pharma_note: 'Macrolide utilisé dans les infections respiratoires et l’éradication de H. pylori.',
    },
    reward_na: 8,
    difficulty_tier: 5,
  },
  {
    slug: 'tetracycline',
    name_fr: 'Tétracycline',
    name_en: 'Tetracycline',
    graph: skeletonWithH(
      ['C', 'N', 'C', 'C', 'C', 'O', 'C', 'C', 'N', 'O', 'C', 'O', 'C', 'O', 'C', 'O', 'C', 'C', 'O', 'C', 'C', 'O', 'C', 'C', 'C', 'C', 'C', 'C', 'O', 'C', 'C', 'C'],
      [
        [0, 1], [1, 2], [1, 3], [3, 4], [3, 31], [4, 5], [4, 6], [6, 7],
        [6, 10], [7, 8], [7, 9], [10, 11], [10, 12], [12, 13], [12, 14], [12, 31],
        [14, 15], [14, 16], [16, 17], [16, 29], [17, 18], [17, 19], [19, 20], [19, 25],
        [20, 21], [20, 22], [22, 23], [23, 24], [24, 25], [25, 26], [26, 27], [26, 28],
        [26, 29], [29, 30], [30, 31],
      ],
      [3, 0, 3, 1, 0, 0, 0, 0, 2, 0, 0, 1, 0, 1, 0, 0, 0, 0, 1, 0, 0, 1, 1, 1, 1, 0, 0, 3, 1, 1, 2, 1]
    ),
    fun_description_fr:
      'Quatre cycles à 6 carbones soudés en ligne (d’où son nom !) qui bloquent les ribosomes bactériens et chélatent si bien le calcium qu’elle colore les dents en formation !',
    academic: {
      geometry: 'Tétracyclique linéaire (4 cycles à 6) très oxygéné',
      polarity: 'Polaire (amphotère)',
      chemical_family: 'Antibiotique cycline',
      bonds_summary: '4 cycles fusionnés + 5 –OH + 2 C=O + –CONH₂ + –N(CH₃)₂',
      iupac_name: 'Tétracycline',
      pharma_note: 'Antibiotique à large spectre inhibiteur de la sous-unité ribosomale 30S.',
    },
    reward_na: 8,
    difficulty_tier: 5,
  },
  {
    slug: 'doxycycline',
    name_fr: 'Doxycycline',
    name_en: 'Doxycycline',
    graph: skeletonWithH(
      ['C', 'C', 'C', 'C', 'C', 'C', 'C', 'O', 'C', 'C', 'O', 'C', 'C', 'O', 'C', 'O', 'C', 'O', 'C', 'C', 'N', 'O', 'C', 'O', 'C', 'N', 'C', 'C', 'C', 'C', 'O', 'C'],
      [
        [0, 1], [1, 2], [1, 31], [2, 3], [2, 8], [3, 4], [4, 5], [5, 6],
        [6, 7], [6, 8], [8, 9], [9, 10], [9, 11], [11, 12], [11, 31], [12, 13],
        [12, 14], [14, 15], [14, 16], [14, 28], [16, 17], [16, 18], [18, 19], [18, 22],
        [19, 20], [19, 21], [22, 23], [22, 24], [24, 25], [24, 28], [25, 26], [25, 27],
        [28, 29], [29, 30], [29, 31],
      ],
      [3, 1, 0, 1, 1, 1, 0, 1, 0, 0, 0, 0, 0, 1, 0, 1, 0, 0, 0, 0, 2, 0, 0, 1, 1, 0, 3, 3, 1, 1, 1, 1]
    ),
    fun_description_fr:
      'Isomère de position de la tétracycline (un –OH déplacé du C6 vers le C5 !) : plus lipophile, elle traite la maladie de Lyme et prévient le paludisme !',
    academic: {
      geometry: 'Tétracyclique linéaire (5-OH, 6-désoxy)',
      polarity: 'Modérément polaire',
      chemical_family: 'Antibiotique cycline',
      bonds_summary: '4 cycles fusionnés + 5 –OH + 2 C=O + –CONH₂ + –N(CH₃)₂',
      iupac_name: '6-Désoxy-5-oxytétracycline',
      pharma_note: 'Catalogue hospitalier : cycline de référence (Lyme, acné, prophylaxie palustre).',
    },
    reward_na: 8,
    difficulty_tier: 5,
  },
  {
    slug: 'ciprofloxacin',
    name_fr: 'Ciprofloxacine',
    name_en: 'Ciprofloxacin',
    graph: skeletonWithH(
      ['O', 'C', 'O', 'C', 'C', 'N', 'C', 'C', 'C', 'C', 'C', 'C', 'N', 'C', 'C', 'N', 'C', 'C', 'C', 'F', 'C', 'C', 'C', 'O'],
      [
        [0, 1], [1, 2], [1, 3], [3, 4], [3, 22], [4, 5], [5, 6], [5, 9],
        [6, 7], [6, 8], [7, 8], [9, 10], [9, 21], [10, 11], [11, 12], [11, 18],
        [12, 13], [12, 17], [13, 14], [14, 15], [15, 16], [16, 17], [18, 19], [18, 20],
        [20, 21], [21, 22], [22, 23],
      ],
      [0, 0, 1, 0, 1, 0, 1, 2, 2, 0, 1, 0, 0, 2, 2, 1, 2, 2, 0, 0, 1, 0, 0, 0]
    ),
    fun_description_fr:
      'Fluoroquinolone vedette qui bloque l’ADN gyrase bactérienne : son atome de fluor et son petit triangle cyclopropyle multiplient son efficacité !',
    academic: {
      geometry: 'Quinolone bicyclique plane + pipérazine + cyclopropyle + F',
      polarity: 'Polaire (zwitterion)',
      chemical_family: 'Antibiotique fluoroquinolone',
      bonds_summary: 'Quinolone + pipérazine + cyclopropyle + C–F + –COOH',
      iupac_name: 'Acide 1-cyclopropyl-6-fluoro-4-oxo-7-(pipérazin-1-yl)quinoléine-3-carboxylique',
      pharma_note: 'Catalogue hospitalier : fluoroquinolone majeure (infections urinaires, digestives, charbon).',
    },
    reward_na: 8,
    difficulty_tier: 5,
  },
  {
    slug: 'levofloxacin',
    name_fr: 'Lévofloxacine',
    name_en: 'Levofloxacin',
    graph: skeletonWithH(
      ['C', 'C', 'C', 'O', 'C', 'C', 'N', 'C', 'C', 'N', 'C', 'C', 'C', 'C', 'F', 'C', 'C', 'C', 'O', 'C', 'C', 'O', 'O', 'C', 'N', 'C'],
      [
        [0, 1], [1, 2], [1, 24], [2, 3], [3, 4], [4, 5], [4, 25], [5, 6],
        [5, 13], [6, 7], [6, 12], [7, 8], [8, 9], [9, 10], [9, 11], [11, 12],
        [13, 14], [13, 15], [15, 16], [16, 17], [16, 25], [17, 18], [17, 19], [19, 20],
        [19, 23], [20, 21], [20, 22], [23, 24], [24, 25],
      ],
      [3, 1, 2, 0, 0, 0, 0, 2, 2, 0, 3, 2, 2, 0, 0, 1, 0, 0, 0, 0, 0, 0, 1, 1, 0, 0]
    ),
    fun_description_fr:
      'Fluoroquinolone tricyclique (« respiratoire ») correspondant à l’énantiomère actif de l’ofloxacine, redoutable contre les pneumonies bactériennes.',
    academic: {
      geometry: 'Système tricyclique benzoxazine-quinolone + N-méthylpipérazine',
      polarity: 'Polaire (zwitterion)',
      chemical_family: 'Antibiotique fluoroquinolone',
      bonds_summary: 'Tricycle fluoré + pipérazine méthylée + –COOH',
      iupac_name: 'Acide (3S)-9-fluoro-3-méthyl-10-(4-méthylpipérazin-1-yl)-7-oxo-2,3-dihydro-7H-[1,4]oxazino[2,3,4-ij]quinoléine-6-carboxylique',
      pharma_note: 'Catalogue hospitalier : fluoroquinolone anti-pneumococcique.',
    },
    reward_na: 8,
    difficulty_tier: 5,
  },
  {
    slug: 'vancomycin',
    name_fr: 'Vancomycine',
    name_en: 'Vancomycin',
    graph: skeletonWithH(
      ['C', 'N', 'C', 'C', 'C', 'C', 'C', 'C', 'O', 'N', 'C', 'C', 'O', 'N', 'C', 'C', 'C', 'N', 'O', 'C', 'O', 'N', 'C', 'C', 'O', 'N', 'C', 'C', 'O', 'N', 'C', 'C', 'O', 'N', 'C', 'C', 'O', 'O', 'C', 'C', 'C', 'O', 'C', 'C', 'O', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'O', 'C', 'O', 'C', 'C', 'C', 'C', 'C', 'Cl', 'C', 'O', 'C', 'C', 'C', 'C', 'C', 'C', 'O', 'C', 'O', 'C', 'C', 'O', 'C', 'O', 'C', 'O', 'C', 'O', 'C', 'C', 'C', 'C', 'N', 'C', 'O', 'C', 'C', 'O', 'O', 'C', 'C', 'C', 'C', 'C', 'C', 'Cl', 'C', 'O'],
      [
        [0, 1], [1, 2], [2, 3], [2, 7], [3, 4], [4, 5], [4, 6], [7, 8],
        [7, 9], [9, 10], [10, 11], [10, 99], [11, 12], [11, 13], [13, 14], [14, 15],
        [14, 19], [15, 16], [16, 17], [16, 18], [19, 20], [19, 21], [21, 22], [22, 23],
        [22, 65], [23, 24], [23, 25], [25, 26], [26, 27], [26, 48], [27, 28], [27, 29],
        [29, 30], [30, 31], [30, 53], [31, 32], [31, 33], [33, 34], [34, 35], [34, 38],
        [35, 36], [35, 37], [38, 39], [38, 45], [39, 40], [40, 41], [40, 42], [42, 43],
        [43, 44], [43, 45], [45, 46], [46, 47], [46, 51], [47, 48], [48, 49], [49, 50],
        [50, 51], [51, 52], [53, 54], [53, 55], [55, 56], [55, 61], [56, 57], [57, 58],
        [58, 59], [58, 62], [59, 60], [59, 61], [62, 63], [63, 64], [63, 68], [64, 65],
        [65, 66], [66, 67], [67, 68], [67, 91], [68, 69], [69, 70], [70, 71], [70, 79],
        [71, 72], [72, 73], [72, 75], [73, 74], [75, 76], [75, 77], [77, 78], [77, 79],
        [79, 80], [80, 81], [81, 82], [81, 90], [82, 83], [83, 84], [83, 85], [83, 86],
        [86, 87], [86, 88], [88, 89], [88, 90], [91, 92], [92, 93], [92, 97], [93, 94],
        [94, 95], [95, 96], [95, 99], [96, 97], [97, 98], [99, 100],
      ],
      [3, 1, 1, 2, 1, 3, 3, 0, 0, 1, 1, 0, 0, 1, 1, 2, 0, 2, 0, 0, 0, 1, 1, 0, 0, 1, 1, 0, 0, 1, 1, 0, 0, 1, 1, 0, 0, 1, 0, 1, 0, 1, 1, 0, 1, 0, 0, 1, 0, 1, 1, 0, 1, 1, 1, 0, 1, 1, 0, 0, 0, 1, 0, 0, 1, 0, 1, 0, 0, 0, 1, 0, 1, 2, 1, 1, 1, 1, 1, 1, 0, 1, 2, 0, 3, 2, 1, 1, 1, 3, 0, 0, 0, 1, 1, 0, 1, 0, 0, 1, 1]
    ),
    fun_description_fr:
      'Un colosse glycopeptidique en forme de poche rigide qui encapsule l’extrémité D-Ala–D-Ala des bactéries : l’arme de réserve contre le staphylocoque doré résistant (SARM) !',
    academic: {
      geometry: 'Heptapeptide tricyclique ponté par 2 éthers diaryliques + disaccharide',
      polarity: 'Très polaire',
      chemical_family: 'Antibiotique glycopeptide',
      bonds_summary: 'Squelette heptapeptidique chloré + vancosamine + glucose',
      iupac_name: 'Vancomycine',
      pharma_note: 'Catalogue hospitalier : antibiotique de réserve majeur contre les bactéries Gram+ résistantes.',
    },
    reward_na: 8,
    difficulty_tier: 5,
  },
  {
    slug: 'sulfamethoxazole',
    name_fr: 'Sulfaméthoxazole',
    name_en: 'Sulfamethoxazole',
    graph: skeletonWithH(
      ['C', 'C', 'C', 'C', 'N', 'S', 'O', 'O', 'C', 'C', 'C', 'C', 'N', 'C', 'C', 'N', 'O'],
      [
        [0, 1], [1, 2], [1, 16], [2, 3], [3, 4], [3, 15], [4, 5], [5, 6],
        [5, 7], [5, 8], [8, 9], [8, 14], [9, 10], [10, 11], [11, 12], [11, 13],
        [13, 14], [15, 16],
      ],
      [3, 0, 1, 0, 1, 0, 0, 0, 0, 1, 1, 0, 2, 1, 1, 0, 0]
    ),
    fun_description_fr:
      'Antibiotique sulfamide qui trompe les bactéries en imitant le PABA : associé au triméthoprime (Bactrim), il coupe leur fabrication d’acide folique !',
    academic: {
      geometry: 'Sulfonamide tétraédrique entre aniline et méthylisoxazole',
      polarity: 'Polaire',
      chemical_family: 'Antibiotique sulfamide',
      bonds_summary: 'Aniline + –SO₂NH– + méthylisoxazole',
      iupac_name: '4-Amino-N-(5-méthyl-1,2-oxazol-3-yl)benzènesulfonamide',
      pharma_note: 'Catalogue hospitalier : associé au triméthoprime (cotrimoxazole / Bactrim).',
    },
    reward_na: 5,
    difficulty_tier: 4,
  },
  {
    slug: 'trimethoprim',
    name_fr: 'Triméthoprime',
    name_en: 'Trimethoprim',
    graph: skeletonWithH(
      ['C', 'O', 'C', 'C', 'C', 'C', 'C', 'C', 'N', 'C', 'N', 'N', 'C', 'N', 'C', 'C', 'O', 'C', 'C', 'O', 'C'],
      [
        [0, 1], [1, 2], [2, 3], [2, 18], [3, 4], [4, 5], [4, 14], [5, 6],
        [6, 7], [6, 12], [7, 8], [8, 9], [9, 10], [9, 11], [11, 12], [12, 13],
        [14, 15], [15, 16], [15, 18], [16, 17], [18, 19], [19, 20],
      ],
      [3, 0, 0, 1, 0, 2, 0, 1, 0, 0, 2, 0, 0, 2, 1, 0, 0, 3, 0, 0, 3]
    ),
    fun_description_fr:
      'Le binôme synergique du sulfaméthoxazole : il verrouille la deuxième étape de la synthèse des folates bactériens (dihydrofolate réductase) !',
    academic: {
      geometry: 'Diaminopyrimidine + pont –CH₂– + triméthoxybenzène',
      polarity: 'Polaire',
      chemical_family: 'Antibiotique antifolique',
      bonds_summary: 'Pyrimidine diaminée + benzène triméthoxylé',
      iupac_name: '5-[(3,4,5-Triméthoxyphényl)méthyl]pyrimidine-2,4-diamine',
      pharma_note: 'Catalogue hospitalier : antibactérien urinaire et composant du cotrimoxazole.',
    },
    reward_na: 5,
    difficulty_tier: 4,
  },
  {
    slug: 'streptomycin',
    name_fr: 'Streptomycine',
    name_en: 'Streptomycin',
    graph: skeletonWithH(
      ['C', 'N', 'C', 'C', 'O', 'C', 'O', 'C', 'C', 'O', 'O', 'C', 'O', 'C', 'C', 'O', 'C', 'C', 'O', 'C', 'O', 'C', 'N', 'C', 'N', 'N', 'C', 'O', 'C', 'N', 'C', 'N', 'N', 'O', 'C', 'C', 'C', 'O', 'C', 'O'],
      [
        [0, 1], [1, 2], [2, 3], [2, 11], [3, 4], [3, 5], [5, 6], [5, 7],
        [7, 8], [7, 10], [8, 9], [10, 11], [11, 12], [12, 13], [13, 14], [13, 36],
        [14, 15], [14, 33], [15, 16], [16, 17], [16, 28], [17, 18], [17, 19], [19, 20],
        [19, 21], [21, 22], [21, 26], [22, 23], [23, 24], [23, 25], [26, 27], [26, 28],
        [28, 29], [29, 30], [30, 31], [30, 32], [33, 34], [34, 35], [34, 36], [36, 37],
        [36, 38], [38, 39],
      ],
      [3, 1, 1, 1, 1, 1, 1, 1, 2, 1, 0, 1, 0, 1, 1, 0, 1, 1, 1, 1, 1, 1, 1, 0, 1, 2, 1, 1, 1, 1, 0, 1, 2, 0, 1, 3, 0, 1, 1, 0]
    ),
    fun_description_fr:
      'Découverte en 1943 par Albert Schatz et Selman Waksman (Prix Nobel 1952) : le tout premier antibiotique efficace contre la tuberculose et la peste !',
    academic: {
      geometry: 'Trisaccharide aminé (streptidine + streptose + N-méthylglucosamine)',
      polarity: 'Très polaire (fortement basique)',
      chemical_family: 'Antibiotique aminoside',
      bonds_summary: 'Cyclitol diguanidiné + furanose aldéhydique + glucosamine',
      iupac_name: 'Streptomycine',
      pharma_note: 'Catalogue hospitalier : aminoside antituberculeux et anti-pesteux historique.',
    },
    reward_na: 8,
    difficulty_tier: 5,
  },
  {
    slug: 'gentamicin',
    name_fr: 'Gentamicine (C₁)',
    name_en: 'Gentamicin (C1)',
    graph: skeletonWithH(
      ['C', 'N', 'C', 'C', 'C', 'C', 'C', 'C', 'N', 'C', 'O', 'C', 'C', 'N', 'C', 'C', 'N', 'C', 'O', 'C', 'O', 'C', 'O', 'C', 'C', 'C', 'O', 'C', 'N', 'C', 'C', 'O', 'O'],
      [
        [0, 1], [1, 2], [2, 3], [2, 4], [4, 5], [4, 32], [5, 6], [6, 7],
        [7, 8], [7, 9], [9, 10], [9, 32], [10, 11], [11, 12], [11, 19], [12, 13],
        [12, 14], [14, 15], [15, 16], [15, 17], [17, 18], [17, 19], [19, 20], [20, 21],
        [21, 22], [21, 30], [22, 23], [23, 24], [24, 25], [24, 26], [24, 27], [27, 28],
        [27, 30], [28, 29], [30, 31],
      ],
      [3, 1, 1, 3, 1, 2, 2, 1, 2, 1, 0, 1, 1, 2, 2, 1, 2, 1, 1, 1, 0, 1, 0, 2, 0, 3, 1, 1, 1, 3, 1, 1, 0]
    ),
    fun_description_fr:
      'Aminoside bactéricide foudroyant utilisé aux urgences contre les septicémies graves : ses 5 amines chargées positivement s’arriment aux ribosomes bactériens !',
    academic: {
      geometry: 'Pseudo-trisaccharide à 3 cycles à 6 chaînons polyaminés',
      polarity: 'Très polaire (polybasique)',
      chemical_family: 'Antibiotique aminoside',
      bonds_summary: '2-Désoxystreptamine + garosamine + purpurosamine',
      iupac_name: 'Gentamicine C₁',
      pharma_note: 'Catalogue hospitalier : aminoside injectable majeur des infections graves.',
    },
    reward_na: 8,
    difficulty_tier: 5,
  },
  {
    slug: 'chloramphenicol',
    name_fr: 'Chloramphénicol',
    name_en: 'Chloramphenicol',
    graph: skeletonWithH(
      ['O', 'C', 'N', 'C', 'C', 'O', 'C', 'O', 'C', 'C', 'C', 'C', 'N', 'O', 'O', 'C', 'C', 'C', 'Cl', 'Cl'],
      [
        [0, 1], [1, 2], [1, 17], [2, 3], [3, 4], [3, 6], [4, 5], [6, 7],
        [6, 8], [8, 9], [8, 16], [9, 10], [10, 11], [11, 12], [11, 15], [12, 13],
        [12, 14], [15, 16], [17, 18], [17, 19],
      ],
      [0, 0, 1, 1, 2, 1, 1, 1, 0, 1, 1, 0, 0, 0, 0, 1, 1, 1, 0, 0]
    ),
    fun_description_fr:
      'Le premier antibiotique naturel à être fabriqué entièrement par synthèse chimique industrielle (1949) : reconnaissable à son groupe nitro et son dichloroacétamide !',
    academic: {
      geometry: 'Nitrobenzène plan + propanediol chiral + dichloroacétamide',
      polarity: 'Polaire',
      chemical_family: 'Antibiotique phénicolé',
      bonds_summary: 'Nitrobenzène + 2 –OH + amide + –CHCl₂',
      iupac_name: '2,2-Dichloro-N-[(1R,2R)-1,3-dihydroxy-1-(4-nitrophényl)propan-2-yl]acétamide',
      pharma_note: 'Antibiotique à large spectre réservé aux infections sévères (risque hématologique).',
    },
    reward_na: 5,
    difficulty_tier: 4,
  },
  {
    slug: 'rifampicin',
    name_fr: 'Rifampicine',
    name_en: 'Rifampicin',
    graph: skeletonWithH(
      ['C', 'O', 'C', 'C', 'C', 'O', 'C', 'C', 'O', 'C', 'C', 'C', 'C', 'O', 'C', 'C', 'O', 'C', 'C', 'C', 'N', 'N', 'C', 'C', 'N', 'C', 'C', 'C', 'C', 'O', 'C', 'C', 'C', 'O', 'N', 'C', 'O', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'O', 'C', 'C', 'C', 'O', 'C', 'C', 'C', 'O', 'C', 'C', 'O', 'C', 'C'],
      [
        [0, 1], [1, 2], [2, 3], [2, 57], [3, 4], [4, 5], [5, 6], [6, 7],
        [6, 8], [6, 32], [8, 9], [9, 10], [9, 31], [10, 11], [10, 12], [12, 13],
        [12, 14], [14, 15], [14, 30], [15, 16], [15, 17], [17, 18], [17, 34], [18, 19],
        [18, 28], [19, 20], [20, 21], [21, 22], [21, 27], [22, 23], [23, 24], [24, 25],
        [24, 26], [26, 27], [28, 29], [28, 30], [30, 31], [31, 32], [32, 33], [34, 35],
        [35, 36], [35, 37], [37, 38], [37, 39], [39, 40], [40, 41], [41, 42], [42, 43],
        [42, 44], [44, 45], [44, 46], [46, 47], [46, 48], [48, 49], [48, 50], [50, 51],
        [50, 52], [52, 53], [52, 57], [53, 54], [54, 55], [54, 56], [57, 58],
      ],
      [3, 0, 1, 1, 1, 0, 0, 3, 0, 0, 0, 3, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 2, 2, 0, 3, 2, 2, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 3, 1, 1, 1, 1, 3, 1, 1, 1, 3, 1, 1, 1, 3, 1, 0, 0, 3, 0, 1, 3]
    ),
    fun_description_fr:
      'Pilier rouge-orangé du traitement de la tuberculose (qui colore temporairement les larmes et l’urine en orange !) : elle bloque net l’ARN polymérase bactérienne.',
    academic: {
      geometry: 'Noyau naphtofurane ponté par une anse aliphatique (ansamycine) + pipérazine',
      polarity: 'Amphiphile',
      chemical_family: 'Antibiotique ansamycine (Antituberculeux)',
      bonds_summary: 'Système naphtoquinone + macrocycle anse + hydrazone pipérazinique',
      iupac_name: 'Rifampicine',
      pharma_note: 'Catalogue hospitalier : antituberculeux majeur de première ligne.',
    },
    reward_na: 8,
    difficulty_tier: 5,
  },
  {
    slug: 'aciclovir',
    name_fr: 'Aciclovir',
    name_en: 'Aciclovir',
    graph: skeletonWithH(
      ['N', 'C', 'N', 'C', 'C', 'N', 'C', 'N', 'C', 'O', 'C', 'C', 'O', 'C', 'O', 'N'],
      [
        [0, 1], [1, 2], [1, 15], [2, 3], [3, 4], [3, 7], [4, 5], [4, 13],
        [5, 6], [6, 7], [7, 8], [8, 9], [9, 10], [10, 11], [11, 12], [13, 14],
        [13, 15],
      ],
      [2, 0, 0, 0, 0, 0, 1, 0, 2, 0, 2, 2, 1, 0, 0, 1]
    ),
    fun_description_fr:
      'Chef-d’œuvre de Gertrude Elion (Prix Nobel 1988) : une guanine munie d’un demi-sucre ouvert qui trompe uniquement le virus de l’herpès et stoppe sa réplication !',
    academic: {
      geometry: 'Base guanine plane + chaîne ouverte –CH₂OCH₂CH₂OH',
      polarity: 'Très polaire',
      chemical_family: 'Antiviral (Analogue nucléosidique)',
      bonds_summary: 'Guanine + chaîne éther-alcool ouverte',
      iupac_name: '2-Amino-9-(2-hydroxyéthoxyméthyl)-1,9-dihydropurin-6-one',
      pharma_note: 'Catalogue hospitalier : antiviral de référence contre herpès et varicelle-zona.',
    },
    reward_na: 5,
    difficulty_tier: 4,
  },
  {
    slug: 'oseltamivir',
    name_fr: 'Oseltamivir (Tamiflu)',
    name_en: 'Oseltamivir',
    graph: skeletonWithH(
      ['C', 'C', 'C', 'C', 'C', 'O', 'C', 'C', 'C', 'C', 'O', 'O', 'C', 'C', 'C', 'C', 'N', 'C', 'N', 'C', 'C', 'O'],
      [
        [0, 1], [1, 2], [2, 3], [2, 5], [3, 4], [5, 6], [6, 7], [6, 17],
        [7, 8], [8, 9], [8, 14], [9, 10], [9, 11], [11, 12], [12, 13], [14, 15],
        [15, 16], [15, 17], [17, 18], [18, 19], [19, 20], [19, 21],
      ],
      [3, 2, 1, 2, 3, 0, 1, 1, 0, 0, 0, 0, 2, 3, 2, 1, 2, 1, 1, 0, 3, 0]
    ),
    fun_description_fr:
      'Conçu sur ordinateur pour imiter l’acide sialique : il verrouille la neuraminidase du virus de la grippe afin d’empêcher les nouveaux virus de quitter la cellule !',
    academic: {
      geometry: 'Cycle cyclohexène chiral + ester éthylique + acétamide + éther pentyle',
      polarity: 'Modérément polaire',
      chemical_family: 'Antiviral (Inhibiteur de neuraminidase)',
      bonds_summary: 'Cyclohexène + ester + amide + amine + éther',
      iupac_name: '(3R,4R,5S)-4-Acétamido-5-amino-3-(pentan-3-yloxy)cyclohex-1-ène-1-carboxylate d’éthyle',
      pharma_note: 'Antiviral utilisé dans la prévention et le traitement précoce de la grippe.',
    },
    reward_na: 8,
    difficulty_tier: 5,
  },
  {
    slug: 'zidovudine',
    name_fr: 'Zidovudine (AZT)',
    name_en: 'Zidovudine (AZT)',
    graph: skeletonWithH(
      ['C', 'C', 'C', 'N', 'C', 'C', 'C', 'N', 'N', 'N', 'C', 'C', 'O', 'O', 'C', 'O', 'N', 'C', 'O'],
      [
        [0, 1], [1, 2], [1, 17], [2, 3], [3, 4], [3, 14], [4, 5], [4, 13],
        [5, 6], [6, 7], [6, 10], [7, 8], [8, 9], [10, 11], [10, 13], [11, 12],
        [14, 15], [14, 16], [16, 17], [17, 18],
      ],
      [3, 0, 1, 0, 1, 2, 1, 0, 0, 0, 1, 2, 1, 0, 0, 0, 1, 0, 0]
    ),
    fun_description_fr:
      'Le premier antirétroviral approuvé contre le VIH (1987) : son groupe azoture –N₃ à la place du –OH 3’ coupe net la copie de l’ADN viral !',
    academic: {
      geometry: 'Thymine plane + désoxyribose portant un groupe azoture –N₃',
      polarity: 'Polaire',
      chemical_family: 'Antirétroviral (INTI)',
      bonds_summary: 'Thymine + cycle furanose + –N₃ + –CH₂OH',
      iupac_name: '1-[(2R,4S,5S)-4-Azido-5-(hydroxyméthyl)oxolan-2-yl]-5-méthylpyrimidine-2,4-dione',
      pharma_note: 'Catalogue hospitalier : premier inhibiteur nucléosidique de la transcriptase inverse (VIH).',
    },
    reward_na: 5,
    difficulty_tier: 4,
  },
  {
    slug: 'remdesivir',
    name_fr: 'Remdésivir',
    name_en: 'Remdesivir',
    graph: skeletonWithH(
      ['C', 'C', 'C', 'C', 'C', 'C', 'O', 'C', 'O', 'C', 'C', 'N', 'P', 'O', 'O', 'C', 'C', 'C', 'C', 'C', 'C', 'O', 'C', 'C', 'O', 'C', 'C', 'N', 'C', 'C', 'C', 'C', 'C', 'N', 'N', 'C', 'N', 'N', 'C', 'O', 'C', 'O'],
      [
        [0, 1], [1, 2], [2, 3], [2, 5], [3, 4], [5, 6], [6, 7], [7, 8],
        [7, 9], [9, 10], [9, 11], [11, 12], [12, 13], [12, 14], [12, 21], [14, 15],
        [15, 16], [15, 20], [16, 17], [17, 18], [18, 19], [19, 20], [21, 22], [22, 23],
        [23, 24], [23, 40], [24, 25], [25, 26], [25, 28], [25, 38], [26, 27], [28, 29],
        [28, 37], [29, 30], [30, 31], [31, 32], [31, 37], [32, 33], [32, 34], [34, 35],
        [35, 36], [36, 37], [38, 39], [38, 40], [40, 41],
      ],
      [3, 2, 1, 2, 3, 2, 0, 0, 0, 1, 3, 1, 0, 0, 0, 0, 1, 1, 1, 1, 1, 0, 2, 1, 0, 0, 0, 0, 0, 1, 1, 0, 0, 2, 0, 1, 0, 0, 1, 1, 1, 1]
    ),
    fun_description_fr:
      'Prodrogue phosphoramidate d’un analogue de l’adénosine doté d’un groupe cyano –CN qui fait dérailler l’ARN polymérase des virus Ebola et SARS-CoV-2 !',
    academic: {
      geometry: 'C-nucléoside cyané + masque phosphoramidate (phénol + ester d’alanine)',
      polarity: 'Modérément polaire',
      chemical_family: 'Antiviral (Prodrogue nucléotidique)',
      bonds_summary: 'Hétérocycle pyrrolotriazine + ribose cyané + phosphoramidate',
      iupac_name: 'Remdésivir',
      pharma_note: 'Catalogue hospitalier : antiviral injectable (COVID-19).',
    },
    reward_na: 8,
    difficulty_tier: 5,
  },
  {
    slug: 'fluconazole',
    name_fr: 'Fluconazole',
    name_en: 'Fluconazole',
    graph: skeletonWithH(
      ['O', 'C', 'C', 'N', 'C', 'N', 'C', 'N', 'C', 'N', 'C', 'N', 'C', 'N', 'C', 'C', 'C', 'C', 'F', 'C', 'C', 'F'],
      [
        [0, 1], [1, 2], [1, 8], [1, 14], [2, 3], [3, 4], [3, 7], [4, 5],
        [5, 6], [6, 7], [8, 9], [9, 10], [9, 13], [10, 11], [11, 12], [12, 13],
        [14, 15], [14, 20], [15, 16], [16, 17], [17, 18], [17, 19], [19, 20], [20, 21],
      ],
      [1, 0, 2, 0, 1, 0, 1, 0, 2, 0, 1, 0, 1, 0, 0, 1, 1, 0, 0, 1, 0, 0]
    ),
    fun_description_fr:
      'Deux cycles triazoles symétriques accrochés à un difluorobenzène : cet antifongique bloque la fabrication d’ergostérol des champignons et pénètre jusque dans le cerveau !',
    academic: {
      geometry: 'Carbone central –C(OH)– portant 2 triazoles et 1 difluorophényle',
      polarity: 'Polaire',
      chemical_family: 'Antifongique triazolé',
      bonds_summary: 'Benzène difluoré + 2 cycles 1,2,4-triazole + –OH',
      iupac_name: '2-(2,4-Difluorophényl)-1,3-bis(1H-1,2,4-triazol-1-yl)propan-2-ol',
      pharma_note: 'Catalogue hospitalier : antifongique systémique majeur (candidoses, cryptococcoses).',
    },
    reward_na: 8,
    difficulty_tier: 5,
  },
  {
    slug: 'amphotericin-b',
    name_fr: 'Amphotéricine B',
    name_en: 'Amphotericin B',
    graph: skeletonWithH(
      ['C', 'C', 'O', 'C', 'O', 'C', 'C', 'O', 'C', 'C', 'O', 'C', 'C', 'C', 'O', 'C', 'O', 'C', 'C', 'O', 'C', 'C', 'O', 'C', 'C', 'O', 'C', 'C', 'O', 'O', 'C', 'C', 'C', 'O', 'C', 'O', 'C', 'C', 'C', 'O', 'C', 'N', 'C', 'O', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'O', 'C', 'C', 'O'],
      [
        [0, 1], [1, 2], [1, 62], [2, 3], [3, 4], [3, 5], [5, 6], [6, 7],
        [6, 8], [8, 9], [9, 10], [9, 11], [11, 12], [12, 13], [13, 14], [13, 15],
        [15, 16], [15, 17], [17, 18], [18, 19], [18, 20], [20, 21], [21, 22], [21, 23],
        [21, 64], [23, 24], [24, 25], [24, 26], [26, 27], [26, 30], [27, 28], [27, 29],
        [30, 31], [30, 64], [31, 32], [32, 33], [32, 44], [33, 34], [34, 35], [34, 42],
        [35, 36], [36, 37], [36, 38], [38, 39], [38, 40], [40, 41], [40, 42], [42, 43],
        [44, 45], [45, 46], [46, 47], [47, 48], [48, 49], [49, 50], [50, 51], [51, 52],
        [52, 53], [53, 54], [54, 55], [55, 56], [56, 57], [57, 58], [58, 59], [58, 60],
        [60, 61], [60, 62], [62, 63],
      ],
      [3, 1, 0, 0, 0, 2, 1, 1, 2, 1, 1, 2, 2, 1, 1, 1, 1, 2, 1, 1, 2, 0, 1, 2, 1, 1, 1, 0, 0, 1, 1, 2, 1, 0, 1, 0, 1, 3, 1, 1, 1, 2, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 3, 1, 1, 1, 3, 0]
    ),
    fun_description_fr:
      'Une face hérissée de groupes –OH hydrophiles, l’autre tapissée de 7 doubles liaisons hydrophobes : plusieurs molécules s’assemblent en tonneau pour percer la membrane des champignons !',
    academic: {
      geometry: 'Macrolide polyène à 38 chaînons (heptaène + hémicétal) + mycosamine',
      polarity: 'Fortement amphiphile (amphotère)',
      chemical_family: 'Antifongique polyène',
      bonds_summary: '7 C=C conjuguées, lactone, hémicétal, 10 –OH, –COOH et sucre aminé',
      iupac_name: 'Amphotéricine B',
      pharma_note: 'Catalogue hospitalier : antifongique injectable de référence des mycoses invasives graves.',
    },
    reward_na: 8,
    difficulty_tier: 5,
  },
  {
    slug: 'chloroquine',
    name_fr: 'Chloroquine',
    name_en: 'Chloroquine',
    graph: skeletonWithH(
      ['C', 'C', 'N', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'N', 'C', 'C', 'C', 'N', 'C', 'C', 'C', 'Cl', 'C', 'C', 'C'],
      [
        [0, 1], [1, 2], [2, 3], [2, 5], [3, 4], [5, 6], [6, 7], [7, 8],
        [8, 9], [8, 10], [10, 11], [11, 12], [11, 21], [12, 13], [13, 14], [14, 15],
        [15, 16], [15, 21], [16, 17], [17, 18], [17, 19], [19, 20], [20, 21],
      ],
      [3, 2, 0, 2, 3, 2, 2, 2, 1, 3, 1, 0, 1, 1, 0, 0, 1, 0, 0, 1, 1, 0]
    ),
    fun_description_fr:
      'Synthétisée en 1934 comme successeur de la quinine : elle s’accumule dans la vacuole acide du parasite du paludisme et l’empêche de détoxifier l’hème !',
    academic: {
      geometry: '4-Aminoquinoléine chlorée + longue chaîne diamine',
      polarity: 'Modérément lipophile (dibasique)',
      chemical_family: 'Antipaludéen (Amino-4-quinoléine)',
      bonds_summary: 'Quinoléine chlorée + chaîne diéthylaminopentyle',
      iupac_name: 'N4-(7-Chloroquinoléin-4-yl)-N1,N1-diéthylpentane-1,4-diamine',
      pharma_note: 'Antipaludéen historique et immunomodulateur (lupus, polyarthrite).',
    },
    reward_na: 8,
    difficulty_tier: 5,
  },
  {
    slug: 'hydroxychloroquine',
    name_fr: 'Hydroxychloroquine',
    name_en: 'Hydroxychloroquine',
    graph: skeletonWithH(
      ['C', 'C', 'N', 'C', 'C', 'O', 'C', 'C', 'C', 'C', 'C', 'N', 'C', 'C', 'C', 'N', 'C', 'C', 'C', 'Cl', 'C', 'C', 'C'],
      [
        [0, 1], [1, 2], [2, 3], [2, 6], [3, 4], [4, 5], [6, 7], [7, 8],
        [8, 9], [9, 10], [9, 11], [11, 12], [12, 13], [12, 22], [13, 14], [14, 15],
        [15, 16], [16, 17], [16, 22], [17, 18], [18, 19], [18, 20], [20, 21], [21, 22],
      ],
      [3, 2, 0, 2, 2, 1, 2, 2, 2, 1, 3, 1, 0, 1, 1, 0, 0, 1, 0, 0, 1, 1, 0]
    ),
    fun_description_fr:
      'De la chloroquine munie d’un seul groupe alcool –OH en bout de chaîne, ce qui réduit sa toxicité et en fait un traitement de fond du lupus (Plaquenil) !',
    academic: {
      geometry: 'Quinoléine chlorée + chaîne diamine hydroxylée',
      polarity: 'Modérément polaire (dibasique)',
      chemical_family: 'Antipaludéen / Immunomodulateur',
      bonds_summary: 'Chloroquine + 1 groupe –OH terminal',
      iupac_name: '2-[4-[(7-Chloroquinoléin-4-yl)amino]pentyl(éthyl)amino]éthan-1-ol',
      pharma_note: 'Traitement de fond du lupus érythémateux et de la polyarthrite rhumatoïde.',
    },
    reward_na: 8,
    difficulty_tier: 5,
  },
  {
    slug: 'artemisinin',
    name_fr: 'Artémisinine',
    name_en: 'Artemisinin',
    graph: skeletonWithH(
      ['C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'O', 'O', 'C', 'O', 'C', 'C', 'C', 'C', 'C', 'C', 'O', 'O'],
      [
        [0, 1], [1, 2], [1, 16], [2, 3], [3, 4], [4, 5], [4, 17], [5, 6],
        [5, 7], [7, 8], [7, 9], [9, 10], [10, 11], [10, 17], [11, 12], [12, 13],
        [12, 14], [12, 19], [14, 15], [15, 16], [16, 17], [17, 18], [18, 19],
      ],
      [3, 1, 2, 2, 1, 1, 3, 0, 0, 0, 1, 0, 0, 3, 2, 2, 1, 0, 0, 0]
    ),
    fun_description_fr:
      'Redécouverte dans l’armoise annuelle par Tu Youyou (Prix Nobel de médecine 2015) : son rarissime pont endoperoxyde –O–O– explose au contact du fer du parasite du paludisme !',
    academic: {
      geometry: 'Cage tétracyclique sesquiterpénique + pont endoperoxyde O–O',
      polarity: 'Modérément lipophile',
      chemical_family: 'Antipaludéen (Lactone sesquiterpénique)',
      bonds_summary: '4 cycles fusionnés dont pont peroxyde O–O et lactone',
      iupac_name: 'Artémisinine',
      pharma_note: 'Base des combinaisons antipaludéennes (ACT) recommandées par l’OMS.',
    },
    reward_na: 8,
    difficulty_tier: 5,
  },
  {
    slug: 'quinine',
    name_fr: 'Quinine',
    name_en: 'Quinine',
    graph: skeletonWithH(
      ['C', 'C', 'C', 'C', 'N', 'C', 'C', 'C', 'C', 'C', 'C', 'O', 'C', 'C', 'C', 'N', 'C', 'C', 'C', 'C', 'O', 'C', 'C', 'C'],
      [
        [0, 1], [1, 2], [2, 3], [2, 7], [3, 4], [4, 5], [4, 9], [5, 6],
        [6, 7], [7, 8], [8, 9], [9, 10], [10, 11], [10, 12], [12, 13], [12, 23],
        [13, 14], [14, 15], [15, 16], [16, 17], [16, 23], [17, 18], [18, 19], [19, 20],
        [19, 22], [20, 21], [22, 23],
      ],
      [2, 1, 1, 2, 0, 2, 2, 1, 2, 1, 1, 1, 0, 1, 1, 0, 0, 1, 1, 0, 0, 3, 1, 0]
    ),
    fun_description_fr:
      'Extraite de l’écorce de quinquina péruvien : premier traitement efficace du paludisme, célèbre pour son amertume et sa fluorescence bleu électrique dans le tonic sous UV !',
    academic: {
      geometry: 'Quinoléine méthoxylée + pont –CH(OH)– + cage quinuclidine',
      polarity: 'Modérément polaire',
      chemical_family: 'Alcaloïde antipaludéen',
      bonds_summary: 'Quinoléine + cage bicyclique quinuclidine + –OH + vinyle',
      iupac_name: '(R)-[(2S,4S,5R)-5-Éthényl-1-azabicyclo[2.2.2]octan-2-yl]-(6-méthoxyquinoléin-4-yl)méthanol',
      pharma_note: 'Catalogue hospitalier : antipaludéen historique (accès graves à P. falciparum).',
    },
    reward_na: 8,
    difficulty_tier: 5,
  },
  {
    slug: 'ivermectin',
    name_fr: 'Ivermectine (B₁ₐ)',
    name_en: 'Ivermectin (B1a)',
    graph: skeletonWithH(
      ['C', 'C', 'C', 'C', 'C', 'O', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'O', 'C', 'C', 'C', 'O', 'C', 'C', 'O', 'C', 'C', 'C', 'O', 'C', 'C', 'O', 'C', 'C', 'O', 'C', 'C', 'O', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'O', 'C', 'C', 'O', 'C', 'C', 'C', 'C', 'C', 'O', 'O', 'C', 'O', 'O'],
      [
        [0, 1], [1, 2], [2, 3], [2, 4], [4, 5], [4, 9], [5, 6], [6, 7],
        [6, 11], [6, 61], [7, 8], [8, 9], [9, 10], [11, 12], [12, 13], [12, 58],
        [13, 14], [14, 15], [14, 61], [15, 16], [16, 17], [17, 18], [17, 19], [19, 20],
        [19, 41], [20, 21], [21, 22], [21, 40], [22, 23], [23, 24], [23, 26], [24, 25],
        [26, 27], [26, 38], [27, 28], [28, 29], [28, 37], [29, 30], [30, 31], [30, 33],
        [31, 32], [33, 34], [33, 35], [35, 36], [35, 37], [38, 39], [38, 40], [41, 42],
        [41, 43], [43, 44], [44, 45], [45, 46], [46, 47], [46, 59], [47, 48], [48, 49],
        [49, 50], [49, 59], [50, 51], [50, 52], [52, 53], [52, 54], [54, 55], [55, 56],
        [55, 59], [56, 57], [56, 58], [59, 60],
      ],
      [3, 2, 1, 3, 1, 0, 0, 2, 2, 1, 3, 2, 1, 2, 1, 2, 1, 0, 3, 1, 0, 1, 2, 1, 0, 3, 1, 0, 1, 2, 1, 0, 3, 1, 1, 1, 3, 0, 1, 3, 0, 1, 3, 1, 1, 1, 0, 2, 0, 1, 1, 1, 0, 3, 1, 1, 0, 0, 0, 0, 1, 0]
    ),
    fun_description_fr:
      'Découverte dans une bactérie d’un terrain de golf japonais (Prix Nobel de médecine 2015) : cette lactone macrocyclique a sauvé des millions de personnes de la cécité des rivières !',
    academic: {
      geometry: 'Macrolactone à 16 chaînons + spirocétal + benzofurane + disaccharide',
      polarity: 'Lipophile',
      chemical_family: 'Antiparasitaire (Avermectine)',
      bonds_summary: 'Spiro-bicyclette + macrocycle lactone + 2 oléandroses',
      iupac_name: '22,23-Dihydroavermectine B₁ₐ',
      pharma_note: 'Antiparasitaire essentiel OMS (onchocercose, gale, anguillulose).',
    },
    reward_na: 8,
    difficulty_tier: 5,
  },
  {
    slug: 'diazepam',
    name_fr: 'Diazépam (Valium)',
    name_en: 'Diazepam',
    graph: skeletonWithH(
      ['C', 'N', 'C', 'O', 'C', 'N', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'Cl', 'C', 'C', 'C'],
      [
        [0, 1], [1, 2], [1, 19], [2, 3], [2, 4], [4, 5], [5, 6], [6, 7],
        [6, 13], [7, 8], [7, 12], [8, 9], [9, 10], [10, 11], [11, 12], [13, 14],
        [13, 19], [14, 15], [15, 16], [15, 17], [17, 18], [18, 19],
      ],
      [3, 0, 0, 0, 2, 0, 0, 0, 1, 1, 1, 1, 1, 0, 1, 0, 0, 1, 1, 0]
    ),
    fun_description_fr:
      'La benzodiazépine la plus célèbre de l’histoire (1963) : elle amplifie l’action calmante du GABA dans le cerveau contre l’anxiété et les convulsions d’urgence.',
    academic: {
      geometry: 'Cycle diazépine à 7 chaînons fusionné à un chlorobenzène + phényle',
      polarity: 'Lipophile',
      chemical_family: 'Benzodiazépine (Anxiolytique / Anticonvulsivant)',
      bonds_summary: '2 benzènes + hétérocycle à 7 (2 N, C=O) + C–Cl',
      iupac_name: '7-Chloro-1-méthyl-5-phényl-3H-1,4-benzodiazépin-2-one',
      pharma_note: 'Catalogue hospitalier : anxiolytique, myorelaxant et anticonvulsivant d’urgence.',
    },
    reward_na: 8,
    difficulty_tier: 5,
  },
  {
    slug: 'alprazolam',
    name_fr: 'Alprazolam (Xanax)',
    name_en: 'Alprazolam',
    graph: skeletonWithH(
      ['C', 'C', 'N', 'N', 'C', 'N', 'C', 'C', 'C', 'C', 'Cl', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'N', 'C'],
      [
        [0, 1], [1, 2], [1, 5], [2, 3], [3, 4], [4, 5], [4, 21], [5, 6],
        [6, 7], [6, 12], [7, 8], [8, 9], [9, 10], [9, 11], [11, 12], [12, 13],
        [13, 14], [13, 20], [14, 15], [14, 19], [15, 16], [16, 17], [17, 18], [18, 19],
        [20, 21],
      ],
      [3, 0, 0, 0, 0, 0, 0, 1, 1, 0, 0, 1, 0, 0, 0, 1, 1, 1, 1, 1, 0, 2]
    ),
    fun_description_fr:
      'Une benzodiazépine coiffée d’un cycle triazole supplémentaire qui accélère son passage cérébral : anxiolytique à action rapide très prescrit.',
    academic: {
      geometry: 'Système tricyclique triazolobenzodiazépine + phényle',
      polarity: 'Lipophile',
      chemical_family: 'Triazolobenzodiazépine (Anxiolytique)',
      bonds_summary: 'Triazole + diazépine (7) + 2 benzènes + C–Cl',
      iupac_name: '8-Chloro-1-méthyl-6-phényl-4H-[1,2,4]triazolo[4,3-a][1,4]benzodiazépine',
      pharma_note: 'Anxiolytique de demi-vie intermédiaire (troubles anxieux et attaques de panique).',
    },
    reward_na: 8,
    difficulty_tier: 5,
  },
  {
    slug: 'lorazepam',
    name_fr: 'Lorazépam (Témesta)',
    name_en: 'Lorazepam',
    graph: skeletonWithH(
      ['O', 'C', 'N', 'C', 'C', 'C', 'C', 'Cl', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'Cl', 'N', 'C', 'O'],
      [
        [0, 1], [1, 2], [1, 19], [2, 3], [3, 4], [3, 9], [4, 5], [5, 6],
        [6, 7], [6, 8], [8, 9], [9, 10], [10, 11], [10, 18], [11, 12], [11, 16],
        [12, 13], [13, 14], [14, 15], [15, 16], [16, 17], [18, 19], [19, 20],
      ],
      [0, 0, 1, 0, 1, 1, 0, 0, 1, 0, 0, 0, 1, 1, 1, 1, 0, 0, 0, 1, 1]
    ),
    fun_description_fr:
      'Benzodiazépine hydroxylée et dichlorée conjuguée directement par le foie sans métabolites actifs prolongés : un classique de l’anxiolyse et de l’état de mal épileptique.',
    academic: {
      geometry: 'Benzodiazépine dichlorée + –OH en position 3',
      polarity: 'Modérément lipophile',
      chemical_family: 'Benzodiazépine (Anxiolytique)',
      bonds_summary: '2 benzènes chlorés + cycle diazépine + –OH + C=O',
      iupac_name: '7-Chloro-5-(2-chlorophényl)-3-hydroxy-1,3-dihydro-1,4-benzodiazépin-2-one',
      pharma_note: 'Catalogue hospitalier : anxiolytique et anticonvulsivant de référence.',
    },
    reward_na: 8,
    difficulty_tier: 5,
  },
  {
    slug: 'clonazepam',
    name_fr: 'Clonazépam (Rivotril)',
    name_en: 'Clonazepam',
    graph: skeletonWithH(
      ['O', 'C', 'C', 'N', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'Cl', 'C', 'C', 'C', 'N', 'O', 'O', 'C', 'C', 'C', 'N'],
      [
        [0, 1], [1, 2], [1, 21], [2, 3], [3, 4], [4, 5], [4, 12], [5, 6],
        [5, 10], [6, 7], [7, 8], [8, 9], [9, 10], [10, 11], [12, 13], [12, 20],
        [13, 14], [14, 15], [14, 18], [15, 16], [15, 17], [18, 19], [19, 20], [20, 21],
      ],
      [0, 0, 2, 0, 0, 0, 1, 1, 1, 1, 0, 0, 0, 1, 0, 0, 0, 0, 1, 1, 0, 1]
    ),
    fun_description_fr:
      'Une benzodiazépine portant un groupe nitro –NO₂ et un chlore : puissant anticonvulsivant utilisé contre certaines formes d’épilepsie.',
    academic: {
      geometry: 'Benzodiazépine + groupe –NO₂ + chlorophényle',
      polarity: 'Modérément lipophile',
      chemical_family: 'Benzodiazépine (Anticonvulsivant)',
      bonds_summary: '2 benzènes + diazépine + –NO₂ + C–Cl + C=O',
      iupac_name: '5-(2-Chlorophényl)-7-nitro-1,3-dihydro-1,4-benzodiazépin-2-one',
      pharma_note: 'Catalogue hospitalier : antiépileptique d’urgence et de fond.',
    },
    reward_na: 8,
    difficulty_tier: 5,
  },
  {
    slug: 'midazolam',
    name_fr: 'Midazolam (Hypnovel)',
    name_en: 'Midazolam',
    graph: skeletonWithH(
      ['C', 'C', 'N', 'C', 'C', 'N', 'C', 'C', 'C', 'C', 'Cl', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'F', 'N', 'C'],
      [
        [0, 1], [1, 2], [1, 5], [2, 3], [3, 4], [4, 5], [4, 22], [5, 6],
        [6, 7], [6, 12], [7, 8], [8, 9], [9, 10], [9, 11], [11, 12], [12, 13],
        [13, 14], [13, 21], [14, 15], [14, 19], [15, 16], [16, 17], [17, 18], [18, 19],
        [19, 20], [21, 22],
      ],
      [3, 0, 0, 1, 0, 0, 0, 1, 1, 0, 0, 1, 0, 0, 0, 1, 1, 1, 1, 0, 0, 0, 2]
    ),
    fun_description_fr:
      'Astuce chimique géniale : hydrosoluble en ampoule acide grâce à son cycle imidazole, elle se referme en molécule lipophile au pH du sang pour agir en 2 minutes !',
    academic: {
      geometry: 'Tricyclique imidazobenzodiazépine + fluorophényle',
      polarity: 'Lipophile à pH physiologique',
      chemical_family: 'Imidazobenzodiazépine (Sédatif)',
      bonds_summary: 'Imidazole + diazépine + 2 benzènes + C–Cl + C–F',
      iupac_name: '8-Chloro-6-(2-fluorophényl)-1-méthyl-4H-imidazo[1,5-a][1,4]benzodiazépine',
      pharma_note: 'Catalogue hospitalier : sédation rapide en anesthésie, réanimation et soins palliatifs.',
    },
    reward_na: 8,
    difficulty_tier: 5,
  },
  {
    slug: 'zolpidem',
    name_fr: 'Zolpidem (Stilnox)',
    name_en: 'Zolpidem',
    graph: skeletonWithH(
      ['C', 'C', 'C', 'C', 'C', 'C', 'N', 'C', 'C', 'C', 'C', 'C', 'C', 'N', 'C', 'C', 'C', 'O', 'N', 'C', 'C', 'C', 'C'],
      [
        [0, 1], [1, 2], [1, 22], [2, 3], [3, 4], [4, 5], [4, 21], [5, 6],
        [5, 14], [6, 7], [7, 8], [7, 13], [8, 9], [9, 10], [10, 11], [10, 12],
        [12, 13], [13, 14], [14, 15], [15, 16], [16, 17], [16, 18], [18, 19], [18, 20],
        [21, 22],
      ],
      [3, 0, 1, 1, 0, 0, 0, 0, 1, 1, 0, 3, 1, 0, 0, 2, 0, 0, 0, 3, 3, 1, 1]
    ),
    fun_description_fr:
      'Chimiquement distinct des benzodiazépines (imidazopyridine), il cible sélectivement la sous-unité α1 du récepteur GABA pour induire le sommeil rapidement.',
    academic: {
      geometry: 'Imidazopyridine plane + tolyle + diméthylacétamide',
      polarity: 'Modérément lipophile',
      chemical_family: 'Hypnotique apparenté (Imidazopyridine)',
      bonds_summary: 'Bicyclette imidazopyridine + benzène + amide tertiaire',
      iupac_name: 'N,N-Diméthyl-2-[6-méthyl-2-(4-méthylphényl)imidazo[1,2-a]pyridin-3-yl]acétamide',
      pharma_note: 'Hypnotique de courte durée contre l’insomnie occasionnelle.',
    },
    reward_na: 8,
    difficulty_tier: 5,
  },
  {
    slug: 'fluoxetine',
    name_fr: 'Fluoxétine (Prozac)',
    name_en: 'Fluoxetine',
    graph: skeletonWithH(
      ['C', 'N', 'C', 'C', 'C', 'O', 'C', 'C', 'C', 'C', 'C', 'F', 'F', 'F', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C'],
      [
        [0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [4, 16], [5, 6], [6, 7],
        [6, 15], [7, 8], [8, 9], [9, 10], [9, 14], [10, 11], [10, 12], [10, 13],
        [14, 15], [16, 17], [16, 21], [17, 18], [18, 19], [19, 20], [20, 21],
      ],
      [3, 1, 2, 2, 1, 0, 0, 1, 1, 0, 0, 0, 0, 0, 1, 1, 0, 1, 1, 1, 1, 1]
    ),
    fun_description_fr:
      'Le tout premier antidépresseur ISRS (1987) : en bloquant sélectivement la pompe de recapture de la sérotonine, elle a révolutionné la psychiatrie moderne.',
    academic: {
      geometry: 'Chaîne propylamine chirale + phényle + éther trifluorométhylphényle',
      polarity: 'Lipophile',
      chemical_family: 'Antidépresseur ISRS',
      bonds_summary: '2 benzènes + –CF₃ + éther + amine secondaire',
      iupac_name: 'N-Méthyl-3-phényl-3-[4-(trifluorométhyl)phénoxy]propan-1-amine',
      pharma_note: 'Antidépresseur inhibiteur sélectif de la recapture de la sérotonine (ISRS).',
    },
    reward_na: 8,
    difficulty_tier: 5,
  },
  {
    slug: 'sertraline',
    name_fr: 'Sertraline (Zoloft)',
    name_en: 'Sertraline',
    graph: skeletonWithH(
      ['C', 'N', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'Cl', 'C', 'Cl', 'C', 'C', 'C', 'C', 'C', 'C', 'C'],
      [
        [0, 1], [1, 2], [2, 3], [2, 19], [3, 4], [4, 5], [5, 6], [5, 14],
        [6, 7], [6, 13], [7, 8], [8, 9], [9, 10], [9, 11], [11, 12], [11, 13],
        [14, 15], [14, 19], [15, 16], [16, 17], [17, 18], [18, 19],
      ],
      [3, 1, 1, 2, 2, 1, 0, 1, 1, 0, 0, 0, 0, 1, 0, 1, 1, 1, 1, 0]
    ),
    fun_description_fr:
      'Un noyau tétraline doté d’un dichlorophényle et d’une méthylamine : l’un des antidépresseurs ISRS les plus prescrits au monde.',
    academic: {
      geometry: 'Tétraline chirale + 3,4-dichlorophényle + –NHCH₃',
      polarity: 'Lipophile',
      chemical_family: 'Antidépresseur ISRS',
      bonds_summary: 'Tétraline + benzène dichloré + amine secondaire',
      iupac_name: '(1S,4S)-4-(3,4-Dichlorophényl)-N-méthyl-1,2,3,4-tétrahydronaphtalén-1-amine',
      pharma_note: 'Antidépresseur ISRS (dépression, TOC, troubles anxieux).',
    },
    reward_na: 8,
    difficulty_tier: 5,
  },
  {
    slug: 'paroxetine',
    name_fr: 'Paroxétine (Deroxat)',
    name_en: 'Paroxetine',
    graph: skeletonWithH(
      ['F', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'N', 'C', 'C', 'C', 'O', 'C', 'C', 'C', 'C', 'C', 'C', 'O', 'C', 'O', 'C', 'C'],
      [
        [0, 1], [1, 2], [1, 23], [2, 3], [3, 4], [4, 5], [4, 22], [5, 6],
        [5, 10], [6, 7], [7, 8], [8, 9], [9, 10], [10, 11], [11, 12], [12, 13],
        [13, 14], [13, 18], [14, 15], [15, 16], [16, 17], [16, 21], [17, 18], [17, 19],
        [19, 20], [20, 21], [22, 23],
      ],
      [0, 0, 1, 1, 0, 1, 2, 2, 1, 2, 1, 2, 0, 0, 1, 1, 0, 0, 1, 0, 2, 0, 1, 1]
    ),
    fun_description_fr:
      'Antidépresseur ISRS très puissant combinant une pipéridine, un fluorobenzène et un cycle benzodioxole (le même motif aromatique que le sésame !).',
    academic: {
      geometry: 'Pipéridine chaise + fluorophényle + benzodioxole',
      polarity: 'Lipophile',
      chemical_family: 'Antidépresseur ISRS',
      bonds_summary: 'Pipéridine + benzène fluoré + benzodioxole + éther',
      iupac_name: '(3S,4R)-3-[(1,3-Benzodioxol-5-yloxy)méthyl]-4-(4-fluorophényl)pipéridine',
      pharma_note: 'Antidépresseur ISRS indiqué dans la dépression et les troubles anxieux.',
    },
    reward_na: 8,
    difficulty_tier: 5,
  },
  {
    slug: 'citalopram',
    name_fr: 'Citalopram (Seropram)',
    name_en: 'Citalopram',
    graph: skeletonWithH(
      ['C', 'N', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'F', 'C', 'C', 'O', 'C', 'C', 'C', 'C', 'C', 'N', 'C', 'C', 'C'],
      [
        [0, 1], [1, 2], [1, 3], [3, 4], [4, 5], [5, 6], [6, 7], [6, 14],
        [6, 23], [7, 8], [7, 13], [8, 9], [9, 10], [10, 11], [10, 12], [12, 13],
        [14, 15], [15, 16], [16, 17], [16, 23], [17, 18], [18, 19], [18, 21], [19, 20],
        [21, 22], [22, 23],
      ],
      [3, 0, 3, 2, 2, 2, 0, 0, 1, 1, 0, 0, 1, 1, 0, 2, 0, 1, 0, 0, 0, 1, 1, 0]
    ),
    fun_description_fr:
      'L’un des ISRS les plus sélectifs pour la sérotonine : seul son énantiomère (S), commercialisé sous le nom d’escitalopram, porte l’activité thérapeutique !',
    academic: {
      geometry: 'Phtalane cyané + fluorophényle + chaîne diméthylaminopropyle',
      polarity: 'Modérément lipophile',
      chemical_family: 'Antidépresseur ISRS',
      bonds_summary: 'Isobenzofurane + –C≡N + fluorophényle + amine tertiaire',
      iupac_name: '1-[3-(Diméthylamino)propyl]-1-(4-fluorophényl)-3H-2-benzofurane-5-carbonitrile',
      pharma_note: 'Antidépresseur ISRS (énantiomère S actif : escitalopram).',
    },
    reward_na: 8,
    difficulty_tier: 5,
    auto_unlock_isomers: [
      {
        name_fr: 'Escitalopram (énantiomère S)',
        type: 'stereoisomer',
        note_fr: 'Énantiomère (S) pur portant la quasi-totalité de l’inhibition de recapture de la sérotonine.',
      },
    ],
  },
  {
    slug: 'venlafaxine',
    name_fr: 'Venlafaxine (Effexor)',
    name_en: 'Venlafaxine',
    graph: skeletonWithH(
      ['C', 'O', 'C', 'C', 'C', 'C', 'C', 'C', 'N', 'C', 'C', 'C', 'O', 'C', 'C', 'C', 'C', 'C', 'C', 'C'],
      [
        [0, 1], [1, 2], [2, 3], [2, 19], [3, 4], [4, 5], [5, 6], [5, 18],
        [6, 7], [6, 11], [7, 8], [8, 9], [8, 10], [11, 12], [11, 13], [11, 17],
        [13, 14], [14, 15], [15, 16], [16, 17], [18, 19],
      ],
      [3, 0, 0, 1, 1, 0, 1, 2, 0, 3, 3, 0, 1, 2, 2, 2, 2, 2, 1, 1]
    ),
    fun_description_fr:
      'Premier antidépresseur à double cible (IRSNa) : il augmente à la fois la sérotonine et la noradrénaline dans les synapses cérébrales.',
    academic: {
      geometry: 'Anisole + cyclohexanol + diméthylaminoéthyle',
      polarity: 'Modérément lipophile',
      chemical_family: 'Antidépresseur IRSNa',
      bonds_summary: 'Anisole + cyclohexane + –OH + amine tertiaire',
      iupac_name: '1-[2-(Diméthylamino)-1-(4-méthoxyphényl)éthyl]cyclohexan-1-ol',
      pharma_note: 'Inhibiteur de la recapture de la sérotonine et de la noradrénaline.',
    },
    reward_na: 5,
    difficulty_tier: 4,
  },
  {
    slug: 'amitriptyline',
    name_fr: 'Amitriptyline (Laroxyl)',
    name_en: 'Amitriptyline',
    graph: skeletonWithH(
      ['C', 'N', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C'],
      [
        [0, 1], [1, 2], [1, 3], [3, 4], [4, 5], [5, 6], [6, 7], [6, 20],
        [7, 8], [7, 12], [8, 9], [9, 10], [10, 11], [11, 12], [12, 13], [13, 14],
        [14, 15], [15, 16], [15, 20], [16, 17], [17, 18], [18, 19], [19, 20],
      ],
      [3, 0, 3, 2, 2, 1, 0, 0, 1, 1, 1, 1, 0, 2, 2, 0, 1, 1, 1, 1, 0]
    ),
    fun_description_fr:
      'Grand classique des antidépresseurs tricycliques en forme de papillon : aujourd’hui aussi très précieux à faible dose contre les douleurs neuropathiques et migraines !',
    academic: {
      geometry: 'Tricycle dibenzocycloheptène en « ailes de papillon » + amine',
      polarity: 'Lipophile',
      chemical_family: 'Antidépresseur tricyclique (ATC)',
      bonds_summary: '2 benzènes reliés à un cycle à 7 + =CHCH₂CH₂N(CH₃)₂',
      iupac_name: '3-(5,6-Dihydrodibenzo[a,d][7]annulén-11-ylidène)-N,N-diméthylpropan-1-amine',
      pharma_note: 'Antidépresseur tricyclique et traitement de référence des douleurs neuropathiques.',
    },
    reward_na: 8,
    difficulty_tier: 5,
  },
  {
    slug: 'haloperidol',
    name_fr: 'Halopéridol (Haldol)',
    name_en: 'Haloperidol',
    graph: skeletonWithH(
      ['O', 'C', 'C', 'C', 'C', 'N', 'C', 'C', 'C', 'O', 'C', 'C', 'C', 'C', 'Cl', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'F', 'C', 'C'],
      [
        [0, 1], [1, 2], [1, 19], [2, 3], [3, 4], [4, 5], [5, 6], [5, 18],
        [6, 7], [7, 8], [8, 9], [8, 10], [8, 17], [10, 11], [10, 16], [11, 12],
        [12, 13], [13, 14], [13, 15], [15, 16], [17, 18], [19, 20], [19, 25], [20, 21],
        [21, 22], [22, 23], [22, 24], [24, 25],
      ],
      [0, 0, 2, 2, 2, 0, 2, 2, 0, 1, 0, 1, 1, 0, 0, 1, 1, 2, 2, 0, 1, 1, 0, 0, 1, 1]
    ),
    fun_description_fr:
      'Neuroleptique butyrophénone majeur découvert par Paul Janssen en 1958 : il bloque fortement les récepteurs dopaminergiques D2.',
    academic: {
      geometry: 'Pipéridinol chlorophénylé + chaîne butyrophénone fluorée',
      polarity: 'Lipophile',
      chemical_family: 'Antipsychotique typique (Butyrophénone)',
      bonds_summary: '2 benzènes halogénés (F, Cl) + pipéridine + C=O + –OH',
      iupac_name: '4-[4-(4-Chlorophényl)-4-hydroxypipéridin-1-yl]-1-(4-fluorophényl)butan-1-one',
      pharma_note: 'Catalogue hospitalier : antipsychotique classique et antiémétique.',
    },
    reward_na: 8,
    difficulty_tier: 5,
  },
  {
    slug: 'chlorpromazine',
    name_fr: 'Chlorpromazine (Largactil)',
    name_en: 'Chlorpromazine',
    graph: skeletonWithH(
      ['C', 'N', 'C', 'C', 'C', 'C', 'N', 'C', 'C', 'C', 'C', 'C', 'C', 'S', 'C', 'C', 'C', 'C', 'Cl', 'C', 'C'],
      [
        [0, 1], [1, 2], [1, 3], [3, 4], [4, 5], [5, 6], [6, 7], [6, 20],
        [7, 8], [7, 12], [8, 9], [9, 10], [10, 11], [11, 12], [12, 13], [13, 14],
        [14, 15], [14, 20], [15, 16], [16, 17], [17, 18], [17, 19], [19, 20],
      ],
      [3, 0, 3, 2, 2, 2, 0, 0, 1, 1, 1, 1, 0, 0, 0, 1, 1, 0, 0, 1, 0]
    ),
    fun_description_fr:
      'Synthétisée en France en 1950 : le tout premier antipsychotique de l’histoire, qui a ouvert l’ère de la psychopharmacologie moderne !',
    academic: {
      geometry: 'Tricycle phénothiazine plié + chlore + chaîne propylamine',
      polarity: 'Lipophile',
      chemical_family: 'Antipsychotique (Phénothiazine)',
      bonds_summary: '2 benzènes pontés par S et N + C–Cl + amine tertiaire',
      iupac_name: '3-(2-Chlorophénothiazin-10-yl)-N,N-diméthylpropan-1-amine',
      pharma_note: 'Catalogue hospitalier : premier neuroleptique historique (phénothiazine).',
    },
    reward_na: 8,
    difficulty_tier: 5,
  },
  {
    slug: 'olanzapine',
    name_fr: 'Olanzapine (Zyprexa)',
    name_en: 'Olanzapine',
    graph: skeletonWithH(
      ['C', 'C', 'C', 'C', 'C', 'S', 'N', 'C', 'C', 'C', 'C', 'C', 'C', 'N', 'C', 'N', 'C', 'C', 'N', 'C', 'C', 'C'],
      [
        [0, 1], [1, 2], [1, 5], [2, 3], [3, 4], [3, 14], [4, 5], [4, 6],
        [6, 7], [7, 8], [7, 12], [8, 9], [9, 10], [10, 11], [11, 12], [12, 13],
        [13, 14], [14, 15], [15, 16], [15, 21], [16, 17], [17, 18], [18, 19], [18, 20],
        [20, 21],
      ],
      [3, 0, 1, 0, 0, 0, 1, 0, 1, 1, 1, 1, 0, 0, 0, 0, 2, 2, 0, 3, 2, 2]
    ),
    fun_description_fr:
      'Antipsychotique atypique thiénobenzodiazépine agissant sur les récepteurs sérotoninergiques et dopaminergiques avec moins d’effets moteurs.',
    academic: {
      geometry: 'Tricycle thiophène–diazépine–benzène + N-méthylpipérazine',
      polarity: 'Lipophile',
      chemical_family: 'Antipsychotique atypique',
      bonds_summary: 'Thiophène + diazépine + benzène + pipérazine méthylée',
      iupac_name: '2-Méthyl-4-(4-méthylpipérazin-1-yl)-10H-thiéno[2,3-b][1,5]benzodiazépine',
      pharma_note: 'Antipsychotique de seconde génération (schizophrénie, trouble bipolaire).',
    },
    reward_na: 8,
    difficulty_tier: 5,
  },
  {
    slug: 'risperidone',
    name_fr: 'Rispéridone (Risperdal)',
    name_en: 'Risperidone',
    graph: skeletonWithH(
      ['C', 'C', 'N', 'C', 'N', 'C', 'O', 'C', 'C', 'C', 'N', 'C', 'C', 'C', 'C', 'N', 'O', 'C', 'C', 'C', 'F', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C'],
      [
        [0, 1], [1, 2], [1, 7], [2, 3], [3, 4], [3, 29], [4, 5], [4, 26],
        [5, 6], [5, 7], [7, 8], [8, 9], [9, 10], [10, 11], [10, 25], [11, 12],
        [12, 13], [13, 14], [13, 24], [14, 15], [14, 23], [15, 16], [16, 17], [17, 18],
        [17, 23], [18, 19], [19, 20], [19, 21], [21, 22], [22, 23], [24, 25], [26, 27],
        [27, 28], [28, 29],
      ],
      [3, 0, 0, 0, 0, 0, 0, 0, 2, 2, 0, 2, 2, 1, 0, 0, 0, 0, 1, 0, 0, 1, 1, 0, 2, 2, 2, 2, 2, 2]
    ),
    fun_description_fr:
      'Antipsychotique atypique de référence couplant un noyau benzisoxazole fluoré à une pipéridine et une pyridopyrimidine.',
    academic: {
      geometry: 'Benzisoxazole fluoré + pipéridine + bicyclette pyridopyrimidinone',
      polarity: 'Modérément lipophile',
      chemical_family: 'Antipsychotique atypique',
      bonds_summary: '5 cycles dont benzisoxazole fluoré + pipéridine + C=O',
      iupac_name: '3-[2-[4-(6-Fluoro-1,2-benzoxazol-3-yl)pipéridin-1-yl]éthyl]-2-méthyl-6,7,8,9-tétrahydropyrido[1,2-a]pyrimidin-4-one',
      pharma_note: 'Catalogue hospitalier : antipsychotique atypique de référence.',
    },
    reward_na: 8,
    difficulty_tier: 5,
  },
  {
    slug: 'clozapine',
    name_fr: 'Clozapine (Leponex)',
    name_en: 'Clozapine',
    graph: skeletonWithH(
      ['C', 'N', 'C', 'C', 'N', 'C', 'N', 'C', 'C', 'C', 'Cl', 'C', 'C', 'C', 'N', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C'],
      [
        [0, 1], [1, 2], [1, 22], [2, 3], [3, 4], [4, 5], [4, 21], [5, 6],
        [5, 20], [6, 7], [7, 8], [7, 13], [8, 9], [9, 10], [9, 11], [11, 12],
        [12, 13], [13, 14], [14, 15], [15, 16], [15, 20], [16, 17], [17, 18], [18, 19],
        [19, 20], [21, 22],
      ],
      [3, 0, 2, 2, 0, 0, 0, 0, 1, 0, 0, 1, 1, 0, 1, 0, 1, 1, 1, 1, 0, 2, 2]
    ),
    fun_description_fr:
      'Le prototype des antipsychotiques atypiques et le plus efficace dans les schizophrénies résistantes, sous surveillance stricte des globules blancs.',
    academic: {
      geometry: 'Tricycle dibenzodiazépine chloré + N-méthylpipérazine',
      polarity: 'Lipophile',
      chemical_family: 'Antipsychotique atypique (Dibenzodiazépine)',
      bonds_summary: '2 benzènes + diazépine (7) + pipérazine + C–Cl',
      iupac_name: '8-Chloro-11-(4-méthylpipérazin-1-yl)-5H-dibenzo[b,e][1,4]diazépine',
      pharma_note: 'Catalogue hospitalier : antipsychotique de référence des formes résistantes.',
    },
    reward_na: 8,
    difficulty_tier: 5,
  },
  {
    slug: 'phenobarbital',
    name_fr: 'Phénobarbital (Gardénal)',
    name_en: 'Phenobarbital',
    graph: skeletonWithH(
      ['C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'O', 'N', 'C', 'O', 'N', 'C', 'O'],
      [
        [0, 1], [1, 2], [2, 3], [2, 9], [2, 15], [3, 4], [3, 8], [4, 5],
        [5, 6], [6, 7], [7, 8], [9, 10], [9, 11], [11, 12], [12, 13], [12, 14],
        [14, 15], [15, 16],
      ],
      [3, 2, 0, 0, 1, 1, 1, 1, 1, 0, 0, 1, 0, 0, 1, 0, 0]
    ),
    fun_description_fr:
      'Synthétisé en 1911 : le plus ancien antiépileptique encore utilisé aujourd’hui dans le monde entier (liste des médicaments essentiels de l’OMS) !',
    academic: {
      geometry: 'Cycle pyrimidinetrione (barbiturique) + phényle + éthyle',
      polarity: 'Modérément polaire',
      chemical_family: 'Barbiturique (Antiépileptique)',
      bonds_summary: 'Cycle barbiturique (3 C=O, 2 NH) + benzène + éthyle',
      iupac_name: '5-Éthyl-5-phényl-1,3-diazinane-2,4,6-trione',
      pharma_note: 'Catalogue hospitalier : antiépileptique barbiturique historique.',
    },
    reward_na: 5,
    difficulty_tier: 4,
  },
  {
    slug: 'carbamazepine',
    name_fr: 'Carbamazépine (Tégrétol)',
    name_en: 'Carbamazepine',
    graph: skeletonWithH(
      ['N', 'C', 'O', 'N', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C'],
      [
        [0, 1], [1, 2], [1, 3], [3, 4], [3, 17], [4, 5], [4, 9], [5, 6],
        [6, 7], [7, 8], [8, 9], [9, 10], [10, 11], [11, 12], [12, 13], [12, 17],
        [13, 14], [14, 15], [15, 16], [16, 17],
      ],
      [2, 0, 0, 0, 0, 1, 1, 1, 1, 0, 1, 1, 0, 1, 1, 1, 1, 0]
    ),
    fun_description_fr:
      'Tricycle dibenzazépine coiffé d’une fonction urée qui stabilise les canaux sodiques des neurones : traitement phare de l’épilepsie et de la névralgie du trijumeau !',
    academic: {
      geometry: 'Tricycle dibenzazépine plié + groupe –CONH₂',
      polarity: 'Modérément lipophile',
      chemical_family: 'Antiépileptique / Thymorégulateur',
      bonds_summary: '2 benzènes fusionnés à une azépine (7) + –CONH₂',
      iupac_name: '5H-Dibenzo[b,f]azépine-5-carboxamide',
      pharma_note: 'Antiépileptique, régulateur de l’humeur et traitement de la névralgie faciale.',
    },
    reward_na: 5,
    difficulty_tier: 4,
  },
  {
    slug: 'valproic-acid',
    name_fr: 'Acide valproïque (Dépakine)',
    name_en: 'Valproic acid',
    graph: skeletonWithH(
      ['C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'O', 'O'],
      [[0, 1], [1, 2], [2, 3], [3, 4], [3, 7], [4, 5], [5, 6], [7, 8], [7, 9]],
      [3, 2, 2, 1, 2, 2, 3, 0, 0, 1]
    ),
    fun_description_fr:
      'Découvert par sérendipité à Grenoble en 1962 alors qu’il servait de simple solvant inerte pour tester d’autres molécules contre l’épilepsie !',
    academic: {
      geometry: 'Chaîne dipropylacétique symétrique ramifiée + –COOH',
      polarity: 'Amphiphile',
      chemical_family: 'Acide gras ramifié / Antiépileptique',
      bonds_summary: '7 C–C, 1 C=O, 1 C–OH et 15 C–H',
      iupac_name: 'Acide 2-propylpentanoïque',
      pharma_note: 'Catalogue hospitalier : antiépileptique majeur et thymorégulateur (contre-indiqué chez la femme enceinte).',
    },
    reward_na: 3,
    difficulty_tier: 3,
  },
  {
    slug: 'lamotrigine',
    name_fr: 'Lamotrigine (Lamictal)',
    name_en: 'Lamotrigine',
    graph: skeletonWithH(
      ['N', 'C', 'N', 'N', 'C', 'C', 'C', 'C', 'C', 'C', 'Cl', 'C', 'Cl', 'C', 'N', 'N'],
      [
        [0, 1], [1, 2], [1, 15], [2, 3], [3, 4], [4, 5], [4, 13], [5, 6],
        [5, 11], [6, 7], [7, 8], [8, 9], [9, 10], [9, 11], [11, 12], [13, 14],
        [13, 15],
      ],
      [2, 0, 0, 0, 0, 0, 1, 1, 1, 0, 0, 0, 0, 0, 2, 0]
    ),
    fun_description_fr:
      'Un petit cycle triazine diaminé couplé à un dichlorobenzène qui calme les décharges neuronales excessives dans l’épilepsie et le trouble bipolaire.',
    academic: {
      geometry: 'Cycle 1,2,4-triazine diaminé + 2,3-dichlorophényle',
      polarity: 'Polaire',
      chemical_family: 'Antiépileptique / Thymorégulateur',
      bonds_summary: 'Triazine (3 N) + 2 –NH₂ + benzène dichloré',
      iupac_name: '6-(2,3-Dichlorophényl)-1,2,4-triazine-3,5-diamine',
      pharma_note: 'Antiépileptique à large spectre et stabilisateur de l’humeur.',
    },
    reward_na: 5,
    difficulty_tier: 4,
  },
  {
    slug: 'gabapentin',
    name_fr: 'Gabapentine (Neurontin)',
    name_en: 'Gabapentin',
    graph: skeletonWithH(
      ['N', 'C', 'C', 'C', 'C', 'O', 'O', 'C', 'C', 'C', 'C', 'C'],
      [
        [0, 1], [1, 2], [2, 3], [2, 7], [2, 11], [3, 4], [4, 5], [4, 6],
        [7, 8], [8, 9], [9, 10], [10, 11],
      ],
      [2, 2, 0, 2, 0, 0, 1, 2, 2, 2, 2, 2]
    ),
    fun_description_fr:
      'Conçue à l’origine comme un GABA lipophile greffé sur un cyclohexane : contre toute attente, elle agit plutôt sur les canaux calciques contre les douleurs nerveuses !',
    academic: {
      geometry: 'Cycle cyclohexane chaise + –CH₂NH₂ + –CH₂COOH sur C1',
      polarity: 'Très polaire (zwitterion)',
      chemical_family: 'Gabapentinoïde (Antiépileptique / Antalgique)',
      bonds_summary: 'Cyclohexane + 3 C–C + –NH₂ + –COOH',
      iupac_name: 'Acide 2-[1-(aminométhyl)cyclohexyl]acétique',
      pharma_note: 'Traitement des douleurs neuropathiques et de certaines épilepsies.',
    },
    reward_na: 5,
    difficulty_tier: 4,
  },
  {
    slug: 'pregabalin',
    name_fr: 'Prégabaline (Lyrica)',
    name_en: 'Pregabalin',
    graph: skeletonWithH(
      ['C', 'C', 'C', 'C', 'C', 'C', 'N', 'C', 'C', 'O', 'O'],
      [[0, 1], [1, 2], [1, 3], [3, 4], [4, 5], [4, 7], [5, 6], [7, 8], [8, 9], [8, 10]],
      [3, 1, 3, 2, 1, 2, 2, 2, 0, 0, 1]
    ),
    fun_description_fr:
      'Version ouverte et ramifiée de la gabapentine (un acide γ-aminobutyrique doté d’un bras isobutyle) utilisée contre les douleurs neuropathiques et l’anxiété généralisée.',
    academic: {
      geometry: 'Chaîne GABA chirale + groupe isobutyle',
      polarity: 'Très polaire (zwitterion)',
      chemical_family: 'Gabapentinoïde',
      bonds_summary: '7 C–C, 1 C–N, 1 C=O et 1 C–OH',
      iupac_name: 'Acide (3S)-3-(aminométhyl)-5-méthylhexanoïque',
      pharma_note: 'Traitement des douleurs neuropathiques, de l’épilepsie et du TAG.',
    },
    reward_na: 3,
    difficulty_tier: 3,
  },
  {
    slug: 'levodopa',
    name_fr: 'Lévodopa (L-DOPA)',
    name_en: 'Levodopa (L-DOPA)',
    graph: skeletonWithH(
      ['N', 'C', 'C', 'C', 'C', 'C', 'C', 'O', 'C', 'O', 'C', 'C', 'O', 'O'],
      [
        [0, 1], [1, 2], [1, 11], [2, 3], [3, 4], [3, 10], [4, 5], [5, 6],
        [6, 7], [6, 8], [8, 9], [8, 10], [11, 12], [11, 13],
      ],
      [2, 1, 2, 0, 1, 1, 0, 1, 0, 1, 1, 0, 0, 1]
    ),
    fun_description_fr:
      'Cheval de Troie génial contre la maladie de Parkinson : la dopamine ne traverse pas la barrière du cerveau, mais la L-DOPA passe… puis se transforme en dopamine sur place !',
    academic: {
      geometry: 'Cycle catéchol plan + chaîne alanine chirale',
      polarity: 'Très polaire (zwitterion)',
      chemical_family: 'Acide aminé / Antiparkinsonien',
      bonds_summary: 'Catéchol (2 –OH ortho) + –CH₂CH(NH₂)COOH',
      iupac_name: 'Acide (2S)-2-amino-3-(3,4-dihydroxyphényl)propanoïque',
      pharma_note: 'Catalogue hospitalier : traitement de référence de la maladie de Parkinson.',
    },
    reward_na: 5,
    difficulty_tier: 4,
  },
  {
    slug: 'lidocaine',
    name_fr: 'Lidocaïne (Xylocaïne)',
    name_en: 'Lidocaine',
    graph: skeletonWithH(
      ['C', 'C', 'N', 'C', 'C', 'C', 'C', 'O', 'N', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C'],
      [
        [0, 1], [1, 2], [2, 3], [2, 5], [3, 4], [5, 6], [6, 7], [6, 8],
        [8, 9], [9, 10], [9, 15], [10, 11], [10, 12], [12, 13], [13, 14], [14, 15],
        [15, 16],
      ],
      [3, 2, 0, 2, 3, 2, 0, 0, 1, 0, 0, 3, 1, 1, 1, 0, 3]
    ),
    fun_description_fr:
      'L’anesthésique local roi des dentistes et des urgences : ses deux méthyles en ortho protègent sa liaison amide et assurent une action rapide et fiable !',
    academic: {
      geometry: 'Diméthylbenzène + amide + chaîne diéthylamine',
      polarity: 'Modérément lipophile',
      chemical_family: 'Anesthésique local (Amide) / Anti-arythmique',
      bonds_summary: 'Xylène + –NHCOCH₂– + amine tertiaire',
      iupac_name: '2-(Diéthylamino)-N-(2,6-diméthylphényl)acétamide',
      pharma_note: 'Catalogue hospitalier : anesthésique local et anti-arythmique ventriculaire.',
    },
    reward_na: 5,
    difficulty_tier: 4,
  },
  {
    slug: 'procaine',
    name_fr: 'Procaïne (Novocaïne)',
    name_en: 'Procaine',
    graph: skeletonWithH(
      ['C', 'C', 'N', 'C', 'C', 'C', 'C', 'O', 'C', 'O', 'C', 'C', 'C', 'C', 'N', 'C', 'C'],
      [
        [0, 1], [1, 2], [2, 3], [2, 5], [3, 4], [5, 6], [6, 7], [7, 8],
        [8, 9], [8, 10], [10, 11], [10, 16], [11, 12], [12, 13], [13, 14], [13, 15],
        [15, 16],
      ],
      [3, 2, 0, 2, 3, 2, 2, 0, 0, 0, 0, 1, 1, 0, 2, 1, 1]
    ),
    fun_description_fr:
      'Synthétisée en 1905 comme premier anesthésique local sûr pour remplacer la cocaïne en chirurgie et en dentisterie : un ester d’acide PABA et de diéthylaminoéthanol !',
    academic: {
      geometry: 'Aniline para-esterifiée + chaîne diéthylaminoéthyle',
      polarity: 'Modérément polaire',
      chemical_family: 'Anesthésique local (Amino-ester)',
      bonds_summary: 'Benzène + –NH₂ + ester + amine tertiaire',
      iupac_name: '4-Aminobenzoate de 2-(diéthylamino)éthyle',
      pharma_note: 'Anesthésique local historique (premier substitut non addictif de la cocaïne).',
    },
    reward_na: 5,
    difficulty_tier: 4,
  },
  {
    slug: 'propofol',
    name_fr: 'Propofol (Diprivan)',
    name_en: 'Propofol',
    graph: skeletonWithH(
      ['C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'O'],
      [
        [0, 1], [1, 2], [1, 3], [3, 4], [3, 11], [4, 5], [5, 6], [6, 7],
        [7, 8], [7, 11], [8, 9], [8, 10], [11, 12],
      ],
      [3, 1, 3, 0, 1, 1, 1, 0, 1, 3, 3, 0, 1]
    ),
    fun_description_fr:
      'Un phénol très lipophile flanqué de deux groupes isopropyle : administré en émulsion blanche laiteuse, il endort les patients en moins de 30 secondes au bloc opératoire !',
    academic: {
      geometry: 'Phénol encombré par 2 isopropyles en ortho',
      polarity: 'Fortement lipophile',
      chemical_family: 'Anesthésique général intraveineux',
      bonds_summary: 'Phénol + 2 groupes –CH(CH₃)₂ (2,6)',
      iupac_name: '2,6-Diisopropylphénol',
      pharma_note: 'Catalogue hospitalier : anesthésique général intraveineux de référence.',
    },
    reward_na: 5,
    difficulty_tier: 4,
  },
  {
    slug: 'ketamine',
    name_fr: 'Kétamine',
    name_en: 'Ketamine',
    graph: skeletonWithH(
      ['C', 'N', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'Cl', 'C', 'C', 'C', 'C', 'C', 'O'],
      [
        [0, 1], [1, 2], [2, 3], [2, 10], [2, 14], [3, 4], [3, 8], [4, 5],
        [5, 6], [6, 7], [7, 8], [8, 9], [10, 11], [11, 12], [12, 13], [13, 14],
        [14, 15],
      ],
      [3, 1, 0, 0, 1, 1, 1, 1, 0, 0, 2, 2, 2, 2, 0, 0]
    ),
    fun_description_fr:
      'Anesthésique dissociatif qui maintient la respiration spontanée (précieux en médecine d’urgence et sur le terrain), et aujourd’hui étudié contre les dépressions sévères !',
    academic: {
      geometry: 'Cyclohexanone + 2-chlorophényle + –NHCH₃ sur C2',
      polarity: 'Lipophile',
      chemical_family: 'Anesthésique dissociatif (Antagoniste NMDA)',
      bonds_summary: 'Cyclohexanone + benzène chloré + amine secondaire',
      iupac_name: '2-(2-Chlorophényl)-2-(méthylamino)cyclohexan-1-one',
      pharma_note: 'Catalogue hospitalier : anesthésique d’urgence, analgésique et antidépresseur d’action rapide.',
    },
    reward_na: 5,
    difficulty_tier: 4,
  },
  {
    slug: 'halothane',
    name_fr: 'Halothane',
    name_en: 'Halothane',
    graph: skeletonWithH(
      ['F', 'C', 'F', 'F', 'C', 'Cl', 'Br'],
      [[0, 1], [1, 2], [1, 3], [1, 4], [4, 5], [4, 6]],
      [0, 0, 0, 0, 1, 0, 0]
    ),
    fun_description_fr:
      'Un seul petit squelette à 2 carbones portant trois halogènes différents (F, Cl, Br) ! Premier anesthésique volatil halogéné ininflammable qui a remplacé l’éther en 1956.',
    academic: {
      geometry: 'Double tétraèdre chiral (CF₃–CHClBr)',
      polarity: 'Faiblement polaire',
      chemical_family: 'Anesthésique général volatil halogéné',
      bonds_summary: '1 C–C, 3 C–F, 1 C–Cl, 1 C–Br et 1 C–H',
      iupac_name: '2-Bromo-2-chloro-1,1,1-trifluoroéthane',
      pharma_note: 'Anesthésique général par inhalation historique (liste essentielle OMS).',
    },
    reward_na: 3,
    difficulty_tier: 3,
  },
  {
    slug: 'sevoflurane',
    name_fr: 'Sévoflurane',
    name_en: 'Sevoflurane',
    graph: skeletonWithH(
      ['F', 'C', 'O', 'C', 'C', 'F', 'F', 'F', 'C', 'F', 'F', 'F'],
      [
        [0, 1], [1, 2], [2, 3], [3, 4], [3, 8], [4, 5], [4, 6], [4, 7],
        [8, 9], [8, 10], [8, 11],
      ],
      [0, 2, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0]
    ),
    fun_description_fr:
      'Un éther blindé de 7 atomes de fluor à l’odeur douce et non irritante : c’est le gaz anesthésique favori des blocs opératoires, notamment en pédiatrie !',
    academic: {
      geometry: 'Éther coudé entre –CH₂F et –CH(CF₃)₂',
      polarity: 'Faiblement polaire',
      chemical_family: 'Anesthésique général volatil fluoré',
      bonds_summary: '2 C–O, 2 C–C, 7 C–F et 3 C–H',
      iupac_name: '1,1,1,3,3,3-Hexafluoro-2-(fluorométhoxy)propane',
      pharma_note: 'Catalogue hospitalier : anesthésique volatil halogéné moderne de référence.',
    },
    reward_na: 3,
    difficulty_tier: 3,
  },
  {
    slug: 'atorvastatin',
    name_fr: 'Atorvastatine (Tahor)',
    name_en: 'Atorvastatin',
    graph: skeletonWithH(
      ['C', 'C', 'C', 'C', 'C', 'C', 'O', 'N', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'F', 'C', 'C', 'N', 'C', 'C', 'C', 'O', 'C', 'C', 'O', 'C', 'C', 'O', 'O'],
      [
        [0, 1], [1, 2], [1, 3], [3, 4], [3, 29], [4, 5], [4, 14], [5, 6],
        [5, 7], [7, 8], [8, 9], [8, 13], [9, 10], [10, 11], [11, 12], [12, 13],
        [14, 15], [14, 21], [15, 16], [15, 20], [16, 17], [17, 18], [18, 19], [19, 20],
        [21, 22], [21, 29], [22, 23], [22, 28], [23, 24], [24, 25], [25, 26], [25, 27],
        [27, 28], [29, 30], [30, 31], [31, 32], [32, 33], [32, 34], [34, 35], [35, 36],
        [35, 37], [37, 38], [38, 39], [38, 40],
      ],
      [3, 1, 3, 0, 0, 0, 0, 1, 0, 1, 1, 1, 1, 1, 0, 0, 1, 1, 1, 1, 1, 0, 0, 1, 1, 0, 0, 1, 1, 0, 2, 2, 1, 1, 2, 1, 1, 2, 0, 0, 1]
    ),
    fun_description_fr:
      'L’un des médicaments les plus prescrits de toute l’histoire ! Sa chaîne dihydroxyacide imite l’intermédiaire HMG-CoA pour freiner la fabrication du cholestérol dans le foie.',
    academic: {
      geometry: 'Pyrrole pentasubstitué (2 phényles, fluorophényle, amide) + dihydroxyacide',
      polarity: 'Amphiphile',
      chemical_family: 'Hypolipémiant (Statine)',
      bonds_summary: 'Pyrrole + 3 benzènes (dont 1 fluoré) + amide + chaîne diol-acide',
      iupac_name: 'Acide (3R,5R)-7-[2-(4-fluorophényl)-3-phényl-4-(phénylcarbamoyl)-5-propan-2-ylpyrrol-1-yl]-3,5-dihydroxyheptanoïque',
      pharma_note: 'Inhibiteur de l’HMG-CoA réductase (prévention cardiovasculaire majeure).',
    },
    reward_na: 8,
    difficulty_tier: 5,
  },
  {
    slug: 'simvastatin',
    name_fr: 'Simvastatine (Zocor)',
    name_en: 'Simvastatin',
    graph: skeletonWithH(
      ['C', 'C', 'C', 'C', 'C', 'C', 'O', 'O', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'O', 'C', 'C', 'O', 'O', 'C'],
      [
        [0, 1], [1, 2], [2, 3], [2, 4], [2, 5], [5, 6], [5, 7], [7, 8],
        [8, 9], [8, 29], [9, 10], [10, 11], [10, 12], [12, 13], [13, 14], [13, 29],
        [14, 15], [15, 16], [16, 17], [16, 18], [18, 19], [18, 29], [19, 20], [20, 21],
        [21, 22], [21, 28], [22, 23], [23, 24], [23, 25], [25, 26], [26, 27], [26, 28],
      ],
      [3, 2, 0, 3, 3, 0, 0, 0, 1, 2, 1, 3, 1, 0, 1, 1, 1, 3, 1, 2, 2, 1, 2, 1, 1, 2, 0, 0, 0, 1]
    ),
    fun_description_fr:
      'Dérivée d’un champignon (Aspergillus terreus) : cette prodrogue lactone s’ouvre dans le foie pour bloquer la synthèse du cholestérol LDL.',
    academic: {
      geometry: 'Décaline insaturée + ester diméthylbutyrate + cycle lactone',
      polarity: 'Lipophile',
      chemical_family: 'Hypolipémiant (Statine)',
      bonds_summary: 'Bicyclette hexahydronaphtalène + ester + δ-lactone hydroxylée',
      iupac_name: 'Simvastatine',
      pharma_note: 'Statine majeure en prévention des maladies cardiovasculaires.',
    },
    reward_na: 8,
    difficulty_tier: 5,
  },
  {
    slug: 'rosuvastatin',
    name_fr: 'Rosuvastatine (Crestor)',
    name_en: 'Rosuvastatin',
    graph: skeletonWithH(
      ['C', 'C', 'C', 'C', 'N', 'C', 'N', 'C', 'S', 'C', 'O', 'O', 'N', 'C', 'C', 'C', 'C', 'C', 'F', 'C', 'C', 'C', 'C', 'C', 'C', 'O', 'C', 'C', 'O', 'C', 'C', 'O', 'O'],
      [
        [0, 1], [1, 2], [1, 3], [3, 4], [3, 21], [4, 5], [5, 6], [5, 12],
        [6, 7], [6, 8], [8, 9], [8, 10], [8, 11], [12, 13], [13, 14], [13, 21],
        [14, 15], [14, 20], [15, 16], [16, 17], [17, 18], [17, 19], [19, 20], [21, 22],
        [22, 23], [23, 24], [24, 25], [24, 26], [26, 27], [27, 28], [27, 29], [29, 30],
        [30, 31], [30, 32],
      ],
      [3, 1, 3, 0, 0, 0, 0, 3, 0, 3, 0, 0, 0, 0, 0, 1, 1, 0, 0, 1, 1, 0, 1, 1, 1, 1, 2, 1, 1, 2, 0, 0, 1]
    ),
    fun_description_fr:
      'Statine synthétique ultra-puissante : son groupe sulfonamide polaire la rend très sélective des cellules du foie !',
    academic: {
      geometry: 'Pyrimidine substituée (fluorophényle, sulfonamide, isopropyle) + dihydroxyacide',
      polarity: 'Modérément polaire',
      chemical_family: 'Hypolipémiant (Statine)',
      bonds_summary: 'Pyrimidine + fluorobenzène + sulfonamide + chaîne diol-acide',
      iupac_name: 'Acide (E,3R,5S)-7-[4-(4-fluorophényl)-2-[méthyl(méthylsulfonyl)amino]-6-propan-2-ylpyrimidin-5-yl]-3,5-dihydroxyhept-6-énoïque',
      pharma_note: 'Inhibiteur puissant de l’HMG-CoA réductase (hypercholestérolémies).',
    },
    reward_na: 8,
    difficulty_tier: 5,
  },
  {
    slug: 'omeprazole',
    name_fr: 'Oméprazole (Mopral)',
    name_en: 'Omeprazole',
    graph: skeletonWithH(
      ['C', 'O', 'C', 'C', 'C', 'C', 'N', 'C', 'S', 'O', 'C', 'C', 'N', 'C', 'C', 'C', 'C', 'O', 'C', 'C', 'C', 'N', 'C', 'C'],
      [
        [0, 1], [1, 2], [2, 3], [2, 23], [3, 4], [4, 5], [5, 6], [5, 22],
        [6, 7], [7, 8], [7, 21], [8, 9], [8, 10], [10, 11], [11, 12], [11, 19],
        [12, 13], [13, 14], [14, 15], [14, 16], [16, 17], [16, 19], [17, 18], [19, 20],
        [21, 22], [22, 23],
      ],
      [3, 0, 0, 1, 1, 0, 1, 0, 0, 0, 2, 0, 0, 1, 0, 3, 0, 0, 3, 0, 3, 0, 0, 1]
    ),
    fun_description_fr:
      'Le premier inhibiteur de la pompe à protons (IPP) : activé uniquement dans l’acidité extrême de l’estomac, il verrouille les pompes H⁺/K⁺ qui produisent l’acide gastrique !',
    academic: {
      geometry: 'Benzimidazole méthoxylé + pont sulfoxyde chiral –S(=O)CH₂– + pyridine',
      polarity: 'Modérément polaire',
      chemical_family: 'Inhibiteur de la pompe à protons (IPP)',
      bonds_summary: 'Benzimidazole + sulfoxyde S=O + pyridine substituée',
      iupac_name: '5-Méthoxy-2-[(4-méthoxy-3,5-diméthylpyridin-2-yl)méthylsulfinyl]-1H-benzimidazole',
      pharma_note: 'Catalogue hospitalier : traitement de référence des ulcères et du reflux gastro-œsophagien.',
    },
    reward_na: 8,
    difficulty_tier: 5,
    auto_unlock_isomers: [
      {
        name_fr: 'Ésoméprazole (Inexium, énantiomère S)',
        type: 'stereoisomer',
        note_fr: 'Énantiomère (S) pur sur l’atome de soufre chiral du sulfoxyde — même graphe exact C₁₇H₁₉N₃O₃S.',
      },
    ],
  },

  // =========================================================================
  // LOT 5 — Cardiovasculaire, corticoïdes, oncologie, immunosuppresseurs, alcaloïdes, toxines & polyphénols (401–500)
  // =========================================================================
  {
    slug: 'pantoprazole',
    name_fr: 'Pantoprazole (Inipomp)',
    name_en: 'Pantoprazole',
    graph: skeletonWithH(
      ['C', 'O', 'C', 'C', 'C', 'N', 'C', 'C', 'S', 'O', 'C', 'N', 'C', 'C', 'C', 'O', 'C', 'F', 'F', 'C', 'C', 'C', 'N', 'C', 'O', 'C'],
      [
        [0, 1], [1, 2], [2, 3], [2, 23], [3, 4], [4, 5], [5, 6], [6, 7],
        [6, 23], [7, 8], [8, 9], [8, 10], [10, 11], [10, 22], [11, 12], [12, 13],
        [12, 21], [13, 14], [14, 15], [14, 19], [15, 16], [16, 17], [16, 18], [19, 20],
        [20, 21], [21, 22], [23, 24], [24, 25],
      ],
      [3, 0, 0, 1, 1, 0, 0, 2, 0, 0, 0, 0, 0, 1, 0, 0, 1, 0, 0, 1, 1, 0, 1, 0, 0, 3]
    ),
    fun_description_fr:
      'Un cousin fluoré de l’oméprazole doté d’un groupe –OCHF₂ : cet inhibiteur de la pompe à protons a moins d’interactions médicamenteuses au niveau du foie.',
    academic: {
      geometry: 'Benzimidazole difluorométhoxylé + sulfoxyde chiral + diméthoxypyridine',
      polarity: 'Modérément polaire',
      chemical_family: 'Inhibiteur de la pompe à protons (IPP)',
      bonds_summary: 'Benzimidazole + –OCHF₂ + sulfoxyde S=O + pyridine',
      iupac_name: '6-(Difluorométhoxy)-2-[(3,4-diméthoxypyridin-2-yl)méthylsulfinyl]-1H-benzimidazole',
      pharma_note: 'Catalogue hospitalier : IPP oral et injectable (ulcères, RGO).',
    },
    reward_na: 8,
    difficulty_tier: 5,
  },
  {
    slug: 'ranitidine',
    name_fr: 'Ranitidine (Azantac)',
    name_en: 'Ranitidine',
    graph: skeletonWithH(
      ['C', 'N', 'C', 'C', 'N', 'O', 'O', 'N', 'C', 'C', 'S', 'C', 'C', 'C', 'C', 'C', 'C', 'N', 'C', 'C', 'O'],
      [
        [0, 1], [1, 2], [2, 3], [2, 7], [3, 4], [4, 5], [4, 6], [7, 8],
        [8, 9], [9, 10], [10, 11], [11, 12], [12, 13], [12, 20], [13, 14], [14, 15],
        [15, 16], [15, 20], [16, 17], [17, 18], [17, 19],
      ],
      [3, 1, 0, 1, 0, 0, 0, 1, 2, 2, 0, 2, 0, 1, 1, 0, 2, 0, 3, 3, 0]
    ),
    fun_description_fr:
      'Célèbre antihistaminique H2 qui a révolutionné le traitement des ulcères gastriques dans les années 1980 avant l’arrivée des IPP.',
    academic: {
      geometry: 'Cycle furanne + chaîne thioéther + nitro-énèdiamine plane',
      polarity: 'Polaire',
      chemical_family: 'Antihistaminique H₂ (Antiulcéreux)',
      bonds_summary: 'Furanne + thioéther + groupe –C(=CHNO₂)– + amines',
      iupac_name: 'N-[2-[[5-[(Diméthylamino)méthyl]furan-2-yl]méthylsulfanyl]éthyl]-N’-méthyl-2-nitroéthène-1,1-diamine',
      pharma_note: 'Anti-sécrétoire gastrique historique (antagoniste des récepteurs H₂).',
    },
    reward_na: 5,
    difficulty_tier: 4,
  },
  {
    slug: 'amlodipine',
    name_fr: 'Amlodipine (Amlor)',
    name_en: 'Amlodipine',
    graph: skeletonWithH(
      ['C', 'C', 'O', 'C', 'O', 'C', 'C', 'C', 'O', 'C', 'C', 'N', 'N', 'C', 'C', 'C', 'C', 'O', 'O', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'Cl'],
      [
        [0, 1], [1, 2], [2, 3], [3, 4], [3, 5], [5, 6], [5, 20], [6, 7],
        [6, 12], [7, 8], [8, 9], [9, 10], [10, 11], [12, 13], [13, 14], [13, 15],
        [15, 16], [15, 20], [16, 17], [16, 18], [18, 19], [20, 21], [21, 22], [21, 26],
        [22, 23], [23, 24], [24, 25], [25, 26], [26, 27],
      ],
      [3, 2, 0, 0, 0, 0, 0, 2, 0, 2, 2, 2, 1, 0, 3, 0, 0, 0, 0, 3, 1, 0, 1, 1, 1, 1, 0, 0]
    ),
    fun_description_fr:
      'Inhibiteur calcique dihydropyridine qui détend durablement la paroi des artères : une seule prise par jour suffit pour faire baisser la tension artérielle !',
    academic: {
      geometry: 'Dihydropyridine bateau + 2-chlorophényle + 2 esters + chaîne aminoéthoxy',
      polarity: 'Modérément polaire',
      chemical_family: 'Antihypertenseur (Inhibiteur calcique)',
      bonds_summary: '1,4-Dihydropyridine + chlorobenzène + 2 esters + –OCH₂CH₂NH₂',
      iupac_name: '2-[(2-Aminoéthoxy)méthyl]-4-(2-chlorophényl)-6-méthyl-1,4-dihydropyridine-3,5-dicarboxylate de 3-éthyle et de 5-méthyle',
      pharma_note: 'Antihypertenseur et anti-angoreux majeur (liste essentielle OMS).',
    },
    reward_na: 8,
    difficulty_tier: 5,
  },
  {
    slug: 'lisinopril',
    name_fr: 'Lisinopril (Zestril)',
    name_en: 'Lisinopril',
    graph: skeletonWithH(
      ['N', 'C', 'C', 'C', 'C', 'C', 'N', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'O', 'O', 'C', 'O', 'N', 'C', 'C', 'C', 'C', 'C', 'O', 'O'],
      [
        [0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [5, 19], [6, 7],
        [7, 8], [7, 16], [8, 9], [9, 10], [10, 11], [10, 15], [11, 12], [12, 13],
        [13, 14], [14, 15], [16, 17], [16, 18], [19, 20], [19, 21], [21, 22], [21, 25],
        [22, 23], [23, 24], [24, 25], [25, 26], [26, 27], [26, 28],
      ],
      [2, 2, 2, 2, 2, 1, 1, 1, 2, 2, 0, 1, 1, 1, 1, 1, 0, 0, 1, 0, 0, 0, 2, 2, 2, 1, 0, 0, 1]
    ),
    fun_description_fr:
      'Un antihypertenseur IEC inspiré du venin de la vipère brésilienne Bothrops jararaca ! Il associe une lysine et une proline pour bloquer l’enzyme de conversion.',
    academic: {
      geometry: 'Tripeptide mimétique (phénylbutyrate + lysine + proline)',
      polarity: 'Très polaire (zwitterion)',
      chemical_family: 'Antihypertenseur (IEC)',
      bonds_summary: 'Benzène + lysine + proline + 2 –COOH + amide',
      iupac_name: 'Acide (2S)-1-[(2S)-6-amino-2-[[(1S)-1-carboxy-3-phénylpropyl]amino]hexanoyl]pyrrolidine-2-carboxylique',
      pharma_note: 'Inhibiteur de l’enzyme de conversion (hypertension, insuffisance cardiaque).',
    },
    reward_na: 8,
    difficulty_tier: 5,
  },
  {
    slug: 'ramipril',
    name_fr: 'Ramipril (Triatec)',
    name_en: 'Ramipril',
    graph: skeletonWithH(
      ['C', 'C', 'O', 'C', 'O', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'N', 'C', 'C', 'C', 'O', 'N', 'C', 'C', 'O', 'O', 'C', 'C', 'C', 'C', 'C', 'C'],
      [
        [0, 1], [1, 2], [2, 3], [3, 4], [3, 5], [5, 6], [5, 14], [6, 7],
        [7, 8], [8, 9], [8, 13], [9, 10], [10, 11], [11, 12], [12, 13], [14, 15],
        [15, 16], [15, 17], [17, 18], [17, 19], [19, 20], [19, 29], [20, 21], [20, 24],
        [21, 22], [21, 23], [24, 25], [25, 26], [25, 29], [26, 27], [27, 28], [28, 29],
      ],
      [3, 2, 0, 0, 0, 1, 2, 2, 0, 1, 1, 1, 1, 1, 1, 1, 3, 0, 0, 0, 1, 0, 0, 1, 2, 1, 2, 2, 2, 1]
    ),
    fun_description_fr:
      'L’un des antihypertenseurs IEC les plus prescrits en Europe : son bicyclette azoté rigide épouse avec précision le site au zinc de l’enzyme de conversion.',
    academic: {
      geometry: 'Bicyclette octahydrocyclopenta[b]pyrrole + alanine + ester phényléthylique',
      polarity: 'Modérément polaire',
      chemical_family: 'Antihypertenseur (IEC)',
      bonds_summary: 'Bicyclette 5+5 azoté + benzène + ester + amide + –COOH',
      iupac_name: 'Ramipril',
      pharma_note: 'Catalogue hospitalier : IEC majeur (HTA, post-infarctus, insuffisance cardiaque).',
    },
    reward_na: 8,
    difficulty_tier: 5,
  },
  {
    slug: 'losartan',
    name_fr: 'Losartan (Cozaar)',
    name_en: 'Losartan',
    graph: skeletonWithH(
      ['C', 'C', 'C', 'C', 'C', 'N', 'C', 'Cl', 'C', 'C', 'O', 'N', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'N', 'N', 'N', 'N', 'C', 'C'],
      [
        [0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [4, 11], [5, 6], [6, 7],
        [6, 8], [8, 9], [8, 11], [9, 10], [11, 12], [12, 13], [13, 14], [13, 29],
        [14, 15], [15, 16], [16, 17], [16, 28], [17, 18], [17, 22], [18, 19], [19, 20],
        [20, 21], [21, 22], [22, 23], [23, 24], [23, 27], [24, 25], [25, 26], [26, 27],
        [28, 29],
      ],
      [3, 2, 2, 2, 0, 0, 0, 0, 0, 2, 1, 0, 2, 0, 1, 1, 0, 0, 1, 1, 1, 1, 0, 0, 0, 0, 1, 0, 1, 1]
    ),
    fun_description_fr:
      'Le tout premier « sartan » (antagoniste des récepteurs de l’angiotensine II) : son cycle tétrazole à 4 azotes imite un acide carboxylique tout en franchissant mieux les membranes !',
    academic: {
      geometry: 'Biphényle vrillé portant un tétrazole + imidazole chloré',
      polarity: 'Modérément polaire',
      chemical_family: 'Antihypertenseur (ARA II / Sartan)',
      bonds_summary: 'Biphényle + cycle tétrazole (4 N) + imidazole + C–Cl + –CH₂OH',
      iupac_name: '[2-Butyl-5-chloro-3-[[4-[2-(2H-tétrazol-5-yl)phényl]phényl]méthyl]imidazol-4-yl]méthanol',
      pharma_note: 'Antihypertenseur et néphroprotecteur (liste essentielle OMS).',
    },
    reward_na: 8,
    difficulty_tier: 5,
  },
  {
    slug: 'propranolol',
    name_fr: 'Propranolol (Avlocardyl)',
    name_en: 'Propranolol',
    graph: skeletonWithH(
      ['C', 'C', 'C', 'N', 'C', 'C', 'O', 'C', 'O', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C'],
      [
        [0, 1], [1, 2], [1, 3], [3, 4], [4, 5], [5, 6], [5, 7], [7, 8],
        [8, 9], [9, 10], [9, 18], [10, 11], [11, 12], [12, 13], [13, 14], [13, 18],
        [14, 15], [15, 16], [16, 17], [17, 18],
      ],
      [3, 1, 3, 1, 2, 1, 1, 2, 0, 0, 1, 1, 1, 0, 1, 1, 1, 1, 0]
    ),
    fun_description_fr:
      'Le tout premier bêtabloquant de l’histoire (Prix Nobel de médecine 1988 pour James Black) : il ralentit le cœur, prévient les migraines et calme le trac des musiciens !',
    academic: {
      geometry: 'Naphtalène plan + chaîne oxypropanolamine isopropylique',
      polarity: 'Modérément lipophile',
      chemical_family: 'Bêtabloquant non sélectif',
      bonds_summary: 'Naphtalène + –O–CH₂–CH(OH)–CH₂–NH–CH(CH₃)₂',
      iupac_name: '1-(Naphtalén-1-yloxy)-3-(propan-2-ylamino)propan-2-ol',
      pharma_note: 'Catalogue hospitalier : bêtabloquant de référence (HTA, migraines, tremblements, hémangiomes).',
    },
    reward_na: 5,
    difficulty_tier: 4,
  },
  {
    slug: 'atenolol',
    name_fr: 'Aténolol (Ténormine)',
    name_en: 'Atenolol',
    graph: skeletonWithH(
      ['C', 'C', 'C', 'N', 'C', 'C', 'O', 'C', 'O', 'C', 'C', 'C', 'C', 'C', 'C', 'N', 'O', 'C', 'C'],
      [
        [0, 1], [1, 2], [1, 3], [3, 4], [4, 5], [5, 6], [5, 7], [7, 8],
        [8, 9], [9, 10], [9, 18], [10, 11], [11, 12], [12, 13], [12, 17], [13, 14],
        [14, 15], [14, 16], [17, 18],
      ],
      [3, 1, 3, 1, 2, 1, 1, 2, 0, 0, 1, 1, 0, 2, 0, 2, 0, 1, 1]
    ),
    fun_description_fr:
      'Bêtabloquant cardiosélectif (β1) et hydrophile : contrairement au propranolol, il ne pénètre presque pas dans le cerveau, limitant les cauchemars et la fatigue !',
    academic: {
      geometry: 'Benzène para-substitué + acétamide + oxypropanolamine',
      polarity: 'Polaire (hydrophile)',
      chemical_family: 'Bêtabloquant cardiosélectif (β₁)',
      bonds_summary: 'Benzène + –CH₂CONH₂ + –OCH₂CH(OH)CH₂NH–iPr',
      iupac_name: '2-[4-[2-Hydroxy-3-(propan-2-ylamino)propoxy]phényl]acétamide',
      pharma_note: 'Bêtabloquant β₁-sélectif (hypertension, angor, troubles du rythme).',
    },
    reward_na: 5,
    difficulty_tier: 4,
  },
  {
    slug: 'metoprolol',
    name_fr: 'Métoprolol (Seloken)',
    name_en: 'Metoprolol',
    graph: skeletonWithH(
      ['C', 'O', 'C', 'C', 'C', 'C', 'C', 'C', 'O', 'C', 'C', 'O', 'C', 'N', 'C', 'C', 'C', 'C', 'C'],
      [
        [0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [4, 18], [5, 6], [6, 7],
        [7, 8], [7, 17], [8, 9], [9, 10], [10, 11], [10, 12], [12, 13], [13, 14],
        [14, 15], [14, 16], [17, 18],
      ],
      [3, 0, 2, 2, 0, 1, 1, 0, 0, 2, 1, 1, 2, 1, 1, 3, 3, 1, 1]
    ),
    fun_description_fr:
      'Bêtabloquant cardiosélectif doté d’une chaîne méthoxyéthyle en para, pilier du traitement après un infarctus du myocarde.',
    academic: {
      geometry: 'Benzène para-substitué + –CH₂CH₂OCH₃ + oxypropanolamine',
      polarity: 'Modérément lipophile',
      chemical_family: 'Bêtabloquant cardiosélectif (β₁)',
      bonds_summary: 'Benzène + éther méthoxyéthyle + chaîne propanolamine',
      iupac_name: '1-[4-(2-Méthoxyéthyl)phénoxy]-3-(propan-2-ylamino)propan-2-ol',
      pharma_note: 'Catalogue hospitalier : bêtabloquant β₁ de référence (insuffisance cardiaque, HTA).',
    },
    reward_na: 5,
    difficulty_tier: 4,
  },
  {
    slug: 'furosemide',
    name_fr: 'Furosémide (Lasilix)',
    name_en: 'Furosemide',
    graph: skeletonWithH(
      ['N', 'S', 'O', 'O', 'C', 'C', 'C', 'C', 'O', 'O', 'C', 'N', 'C', 'C', 'C', 'C', 'C', 'O', 'C', 'C', 'Cl'],
      [
        [0, 1], [1, 2], [1, 3], [1, 4], [4, 5], [4, 19], [5, 6], [6, 7],
        [6, 10], [7, 8], [7, 9], [10, 11], [10, 18], [11, 12], [12, 13], [13, 14],
        [13, 17], [14, 15], [15, 16], [16, 17], [18, 19], [19, 20],
      ],
      [2, 0, 0, 0, 0, 1, 0, 0, 0, 1, 0, 1, 2, 0, 1, 1, 1, 0, 1, 0, 0]
    ),
    fun_description_fr:
      'Le diurétique de l’anse le plus célèbre des hôpitaux : il bloque la réabsorption du sodium dans le rein pour évacuer rapidement les œdèmes pulmonaires !',
    academic: {
      geometry: 'Acide anthranilique chloré + sulfonamide + furfuryle',
      polarity: 'Très polaire',
      chemical_family: 'Diurétique de l’anse (Sulfamide)',
      bonds_summary: 'Benzène + –COOH + –SO₂NH₂ + C–Cl + furanne',
      iupac_name: 'Acide 4-chloro-2-(furan-2-ylméthylamino)-5-sulfamoylbenzoïque',
      pharma_note: 'Catalogue hospitalier : diurétique d’urgence majeur (insuffisance cardiaque, œdèmes).',
    },
    reward_na: 5,
    difficulty_tier: 4,
  },
  {
    slug: 'hydrochlorothiazide',
    name_fr: 'Hydrochlorothiazide (Esidrex)',
    name_en: 'Hydrochlorothiazide',
    graph: skeletonWithH(
      ['N', 'S', 'O', 'O', 'C', 'C', 'C', 'C', 'C', 'C', 'Cl', 'N', 'C', 'N', 'S', 'O', 'O'],
      [
        [0, 1], [1, 2], [1, 3], [1, 4], [4, 5], [4, 9], [5, 6], [6, 7],
        [6, 14], [7, 8], [7, 11], [8, 9], [9, 10], [11, 12], [12, 13], [13, 14],
        [14, 15], [14, 16],
      ],
      [2, 0, 0, 0, 0, 1, 0, 0, 1, 0, 0, 1, 2, 1, 0, 0, 0]
    ),
    fun_description_fr:
      'Une toute petite molécule bicyclique à deux atomes de soufre qui est depuis plus de 60 ans un pilier incontournable du traitement de l’hypertension !',
    academic: {
      geometry: 'Benzothiadiazine-dioxyde + sulfonamide + chlore',
      polarity: 'Très polaire',
      chemical_family: 'Diurétique thiazidique',
      bonds_summary: 'Benzène chloré fusionné à un cycle S(=O)₂–NH–CH₂–NH + –SO₂NH₂',
      iupac_name: '6-Chloro-1,1-dioxo-3,4-dihydro-2H-1,2,4-benzothiadiazine-7-sulfonamide',
      pharma_note: 'Antihypertenseur diurétique de première intention (liste essentielle OMS).',
    },
    reward_na: 5,
    difficulty_tier: 4,
  },
  {
    slug: 'warfarin',
    name_fr: 'Warfarine (Coumadine)',
    name_en: 'Warfarin',
    graph: skeletonWithH(
      ['C', 'C', 'O', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'O', 'C', 'C', 'C', 'C', 'C', 'C', 'O', 'C', 'O'],
      [
        [0, 1], [1, 2], [1, 3], [3, 4], [4, 5], [4, 11], [5, 6], [5, 10],
        [6, 7], [7, 8], [8, 9], [9, 10], [11, 12], [11, 21], [12, 13], [12, 14],
        [14, 15], [14, 19], [15, 16], [16, 17], [17, 18], [18, 19], [19, 20], [20, 21],
        [21, 22],
      ],
      [3, 0, 0, 2, 1, 0, 1, 1, 1, 1, 1, 0, 0, 1, 0, 1, 1, 1, 1, 0, 0, 0, 0]
    ),
    fun_description_fr:
      'Découverte en enquêtant sur du trèfle gâté qui faisait saigner le bétail : cet anticoagulant antivitamine K empêche la formation de caillots sanguins !',
    academic: {
      geometry: '4-Hydroxycoumarine plane + chaîne cétonique phénylée chirale',
      polarity: 'Modérément polaire',
      chemical_family: 'Anticoagulant oral (Antivitamine K)',
      bonds_summary: 'Coumarine + –OH + benzène + cétone',
      iupac_name: '4-Hydroxy-3-(3-oxo-1-phénylbutyl)chromén-2-one',
      pharma_note: 'Catalogue hospitalier : anticoagulant oral de référence (prévention des thromboses).',
    },
    reward_na: 8,
    difficulty_tier: 5,
  },
  {
    slug: 'clopidogrel',
    name_fr: 'Clopidogrel (Plavix)',
    name_en: 'Clopidogrel',
    graph: skeletonWithH(
      ['C', 'O', 'C', 'O', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'Cl', 'N', 'C', 'C', 'C', 'S', 'C', 'C', 'C', 'C'],
      [
        [0, 1], [1, 2], [2, 3], [2, 4], [4, 5], [4, 12], [5, 6], [5, 10],
        [6, 7], [7, 8], [8, 9], [9, 10], [10, 11], [12, 13], [12, 20], [13, 14],
        [14, 15], [15, 16], [15, 19], [16, 17], [17, 18], [18, 19], [19, 20],
      ],
      [3, 0, 0, 0, 1, 0, 1, 1, 1, 1, 0, 0, 0, 2, 2, 0, 0, 1, 1, 0, 2]
    ),
    fun_description_fr:
      'Prodrogue activée par le foie pour empêcher définitivement les plaquettes sanguines de s’agglutiner : essentiel après la pose d’un stent coronaire !',
    academic: {
      geometry: 'Tétrahydrothiénopyridine + 2-chlorophényle + ester méthylique',
      polarity: 'Lipophile',
      chemical_family: 'Antiagrégant plaquettaire (Thiénopyridine)',
      bonds_summary: 'Bicyclette thiophène–pipéridine + benzène chloré + –COOCH₃',
      iupac_name: '(2S)-2-(2-Chlorophényl)-2-(6,7-dihydro-4H-thiéno[3,2-c]pyridin-5-yl)acétate de méthyle',
      pharma_note: 'Catalogue hospitalier : antiagrégant plaquettaire majeur (inhibiteur P2Y12).',
    },
    reward_na: 8,
    difficulty_tier: 5,
  },
  {
    slug: 'sildenafil',
    name_fr: 'Sildénafil (Viagra)',
    name_en: 'Sildenafil',
    graph: skeletonWithH(
      ['C', 'C', 'C', 'C', 'N', 'N', 'C', 'C', 'C', 'O', 'N', 'C', 'C', 'C', 'C', 'S', 'O', 'O', 'N', 'C', 'C', 'N', 'C', 'C', 'C', 'C', 'C', 'C', 'O', 'C', 'C', 'N', 'C'],
      [
        [0, 1], [1, 2], [2, 3], [3, 4], [3, 32], [4, 5], [5, 6], [5, 7],
        [7, 8], [7, 32], [8, 9], [8, 10], [10, 11], [11, 12], [11, 31], [12, 13],
        [12, 27], [13, 14], [14, 15], [14, 25], [15, 16], [15, 17], [15, 18], [18, 19],
        [18, 24], [19, 20], [20, 21], [21, 22], [21, 23], [23, 24], [25, 26], [26, 27],
        [27, 28], [28, 29], [29, 30], [31, 32],
      ],
      [3, 2, 2, 0, 0, 0, 3, 0, 0, 0, 1, 0, 0, 1, 0, 0, 0, 0, 0, 2, 2, 0, 3, 2, 2, 1, 1, 0, 0, 2, 3, 0, 0]
    ),
    fun_description_fr:
      'Célèbre coup de chance pharmaceutique : conçu au départ contre l’angine de poitrine, cet inhibiteur de la PDE5 s’est révélé bien plus connu pour un autre effet vasculaire (et l’hypertension pulmonaire) !',
    academic: {
      geometry: 'Pyrazolopyrimidinone plane + benzène éthoxylé + sulfonamide pipérazinique',
      polarity: 'Modérément polaire',
      chemical_family: 'Inhibiteur de la PDE5 (Vasodilatateur)',
      bonds_summary: 'Bicyclette purine-like + benzène + –SO₂– + N-méthylpipérazine',
      iupac_name: '5-[2-Éthoxy-5-(4-méthylpipérazin-1-yl)sulfonylphényl]-1-méthyl-3-propyl-4H-pyrazolo[4,3-d]pyrimidin-7-one',
      pharma_note: 'Vasodilatateur (hypertension artérielle pulmonaire et dysfonction érectile).',
    },
    reward_na: 8,
    difficulty_tier: 5,
  },
  {
    slug: 'salbutamol',
    name_fr: 'Salbutamol (Ventoline)',
    name_en: 'Salbutamol (Albuterol)',
    graph: skeletonWithH(
      ['C', 'C', 'C', 'C', 'N', 'C', 'C', 'O', 'C', 'C', 'C', 'C', 'O', 'C', 'C', 'O', 'C'],
      [
        [0, 1], [1, 2], [1, 3], [1, 4], [4, 5], [5, 6], [6, 7], [6, 8],
        [8, 9], [8, 16], [9, 10], [10, 11], [11, 12], [11, 13], [13, 14], [13, 16],
        [14, 15],
      ],
      [3, 0, 3, 3, 1, 2, 1, 1, 0, 1, 1, 0, 1, 0, 2, 1, 1]
    ),
    fun_description_fr:
      'La molécule des inhalateurs bleus qui sauve les asthmatiques en quelques secondes ! En imitant l’adrénaline avec un gros tert-butyle, elle dilate sélectivement les bronches.',
    academic: {
      geometry: 'Benzène hydroxylé + –CH₂OH + chaîne –CH(OH)CH₂NH–tBu',
      polarity: 'Polaire',
      chemical_family: 'Bronchodilatateur (Agoniste β₂)',
      bonds_summary: 'Phénol + 2 alcools –OH + amine secondaire tert-butylée',
      iupac_name: '4-[2-(tert-Butylamino)-1-hydroxyéthyl]-2-(hydroxyméthyl)phénol',
      pharma_note: 'Catalogue hospitalier : bronchodilatateur d’urgence de référence dans l’asthme.',
    },
    reward_na: 5,
    difficulty_tier: 4,
  },
  {
    slug: 'loratadine',
    name_fr: 'Loratadine (Clarityne)',
    name_en: 'Loratadine',
    graph: skeletonWithH(
      ['C', 'C', 'O', 'C', 'O', 'N', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'Cl', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'N', 'C', 'C', 'C'],
      [
        [0, 1], [1, 2], [2, 3], [3, 4], [3, 5], [5, 6], [5, 26], [6, 7],
        [7, 8], [8, 9], [8, 25], [9, 10], [9, 24], [10, 11], [10, 16], [11, 12],
        [12, 13], [13, 14], [13, 15], [15, 16], [16, 17], [17, 18], [18, 19], [19, 20],
        [19, 24], [20, 21], [21, 22], [22, 23], [23, 24], [25, 26],
      ],
      [3, 2, 0, 0, 0, 0, 2, 2, 0, 0, 0, 1, 1, 0, 0, 1, 0, 2, 2, 0, 1, 1, 1, 0, 0, 2, 2]
    ),
    fun_description_fr:
      'Antihistaminique de 2e génération qui bloque les récepteurs H1 des allergies (rhume des foins, urticaire) sans franchir le cerveau — fini la somnolence !',
    academic: {
      geometry: 'Tricycle benzocycloheptapyridine plié + pipéridine carbamate',
      polarity: 'Lipophile',
      chemical_family: 'Antihistaminique H₁ (2e gén.)',
      bonds_summary: 'Benzène chloré + pyridine + cycle à 7 + pipéridine + carbamate',
      iupac_name: '4-(8-Chloro-5,6-dihydro-11H-benzo[5,6]cyclohepta[1,2-b]pyridin-11-ylidène)pipéridine-1-carboxylate d’éthyle',
      pharma_note: 'Antiallergique non sédatif de référence (rhinite allergique, urticaire).',
    },
    reward_na: 8,
    difficulty_tier: 5,
  },
  {
    slug: 'cetirizine',
    name_fr: 'Cétirizine (Zyrtec)',
    name_en: 'Cetirizine',
    graph: skeletonWithH(
      ['O', 'C', 'O', 'C', 'O', 'C', 'C', 'N', 'C', 'C', 'N', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'Cl', 'C', 'C', 'C', 'C'],
      [
        [0, 1], [1, 2], [1, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 8],
        [7, 26], [8, 9], [9, 10], [10, 11], [10, 25], [11, 12], [11, 18], [12, 13],
        [12, 17], [13, 14], [14, 15], [15, 16], [16, 17], [18, 19], [18, 24], [19, 20],
        [20, 21], [21, 22], [21, 23], [23, 24], [25, 26],
      ],
      [0, 0, 1, 2, 0, 2, 2, 0, 2, 2, 0, 1, 0, 1, 1, 1, 1, 1, 0, 1, 1, 0, 0, 1, 1, 2, 2]
    ),
    fun_description_fr:
      'L’antihistaminique anti-allergie le plus connu en France : sa fonction acide carboxylique la rend zwitterionique et l’empêche presque totalement d’endormir !',
    academic: {
      geometry: 'Pipérazine centrale + benzhydryle chloré + bras –CH₂CH₂OCH₂COOH',
      polarity: 'Polaire (zwitterion)',
      chemical_family: 'Antihistaminique H₁ (2e gén.)',
      bonds_summary: '2 benzènes (1 chloré) + pipérazine + éther + –COOH',
      iupac_name: 'Acide 2-[2-[4-[(4-chlorophényl)-phénylméthyl]pipérazin-1-yl]éthoxy]acétique',
      pharma_note: 'Antihistaminique H₁ peu sédatif (rhinite allergique, urticaire).',
    },
    reward_na: 8,
    difficulty_tier: 5,
  },
  {
    slug: 'diphenhydramine',
    name_fr: 'Diphénhydramine (Nautamine)',
    name_en: 'Diphenhydramine',
    graph: skeletonWithH(
      ['C', 'N', 'C', 'C', 'C', 'O', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C'],
      [
        [0, 1], [1, 2], [1, 3], [3, 4], [4, 5], [5, 6], [6, 7], [6, 13],
        [7, 8], [7, 12], [8, 9], [9, 10], [10, 11], [11, 12], [13, 14], [13, 18],
        [14, 15], [15, 16], [16, 17], [17, 18],
      ],
      [3, 0, 3, 2, 2, 0, 1, 0, 1, 1, 1, 1, 1, 0, 1, 1, 1, 1, 1]
    ),
    fun_description_fr:
      'L’un des tout premiers antihistaminiques (1946) : comme elle passe aisément dans le cerveau, on l’utilise aussi contre le mal des transports et les insomnies occasionnelles.',
    academic: {
      geometry: 'Carbone benzhydryle (2 phényles) + éther + diméthylaminoéthyle',
      polarity: 'Lipophile',
      chemical_family: 'Antihistaminique H₁ (1re gén.)',
      bonds_summary: '2 benzènes + éther –O– + amine tertiaire',
      iupac_name: '2-Benzhydryloxy-N,N-diméthyléthanamine',
      pharma_note: 'Antihistaminique sédatif (allergies, mal des transports, insomnie passagère).',
    },
    reward_na: 5,
    difficulty_tier: 4,
  },
  {
    slug: 'prednisone',
    name_fr: 'Prednisone (Cortancyl)',
    name_en: 'Prednisone',
    graph: skeletonWithH(
      ['C', 'C', 'C', 'C', 'C', 'O', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'O', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'O', 'C', 'O', 'C', 'O'],
      [
        [0, 1], [1, 2], [1, 7], [1, 11], [2, 3], [3, 4], [4, 5], [4, 6],
        [6, 7], [7, 8], [8, 9], [9, 10], [10, 11], [10, 17], [11, 12], [12, 13],
        [12, 14], [14, 15], [15, 16], [15, 17], [15, 20], [17, 18], [18, 19], [19, 20],
        [20, 21], [20, 22], [22, 23], [22, 24], [24, 25],
      ],
      [3, 0, 1, 1, 0, 0, 1, 0, 2, 2, 1, 1, 0, 0, 2, 0, 3, 1, 2, 2, 0, 1, 0, 0, 2, 1]
    ),
    fun_description_fr:
      'Une double liaison supplémentaire dans le cycle A du cortisol multiplie par quatre sa puissance anti-inflammatoire : le foie l’active ensuite en prednisolone !',
    academic: {
      geometry: 'Stéroïde tétracyclique (cycle A diénone plan) + 3 C=O + 2 –OH',
      polarity: 'Modérément polaire',
      chemical_family: 'Glucocorticoïde de synthèse (Prodrogue)',
      bonds_summary: '4 cycles stéroïdes + 2 C=C + 3 C=O + 2 –OH',
      iupac_name: '17α,21-Dihydroxyprégna-1,4-diène-3,11,20-trione',
      pharma_note: 'Catalogue hospitalier : corticoïde oral majeur (asthme, maladies inflammatoires).',
    },
    reward_na: 8,
    difficulty_tier: 5,
  },
  {
    slug: 'prednisolone',
    name_fr: 'Prednisolone (Solupred)',
    name_en: 'Prednisolone',
    graph: skeletonWithH(
      ['C', 'C', 'C', 'C', 'C', 'O', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'O', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'O', 'C', 'O', 'C', 'O'],
      [
        [0, 1], [1, 2], [1, 7], [1, 11], [2, 3], [3, 4], [4, 5], [4, 6],
        [6, 7], [7, 8], [8, 9], [9, 10], [10, 11], [10, 17], [11, 12], [12, 13],
        [12, 14], [14, 15], [15, 16], [15, 17], [15, 20], [17, 18], [18, 19], [19, 20],
        [20, 21], [20, 22], [22, 23], [22, 24], [24, 25],
      ],
      [3, 0, 1, 1, 0, 0, 1, 0, 2, 2, 1, 1, 1, 1, 2, 0, 3, 1, 2, 2, 0, 1, 0, 0, 2, 1]
    ),
    fun_description_fr:
      'La forme active directe de la prednisone (avec un –OH en C11 au lieu d’une cétone) : corticoïde phare des comprimés orodispersibles et collyres anti-inflammatoires.',
    academic: {
      geometry: 'Stéroïde diénone + 3 –OH + 2 C=O',
      polarity: 'Modérément polaire',
      chemical_family: 'Glucocorticoïde de synthèse',
      bonds_summary: '4 cycles stéroïdes + 2 C=C + 2 C=O + 3 –OH',
      iupac_name: '11β,17α,21-Trihydroxyprégna-1,4-diène-3,20-dione',
      pharma_note: 'Catalogue hospitalier : corticoïde anti-inflammatoire et immunosuppresseur majeur.',
    },
    reward_na: 8,
    difficulty_tier: 5,
  },
  {
    slug: 'dexamethasone',
    name_fr: 'Dexaméthasone',
    name_en: 'Dexamethasone',
    graph: skeletonWithH(
      ['C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'O', 'C', 'C', 'C', 'C', 'C', 'F', 'C', 'O', 'C', 'C', 'C', 'C', 'O', 'C', 'O', 'C', 'O'],
      [
        [0, 1], [1, 2], [1, 22], [2, 3], [3, 4], [3, 20], [4, 5], [4, 15],
        [5, 6], [6, 7], [7, 8], [7, 13], [8, 9], [9, 10], [9, 11], [11, 12],
        [12, 13], [13, 14], [13, 15], [15, 16], [15, 17], [17, 18], [17, 19], [19, 20],
        [20, 21], [20, 22], [22, 23], [22, 24], [24, 25], [24, 26], [26, 27],
      ],
      [3, 1, 2, 1, 1, 2, 2, 0, 1, 0, 0, 1, 1, 0, 3, 0, 0, 1, 1, 2, 0, 3, 0, 1, 0, 0, 2, 1]
    ),
    fun_description_fr:
      'Un seul atome de fluor en C9 et un méthyle en C16 en font un corticoïde 25 fois plus puissant que le cortisol ! Premier traitement ayant réduit la mortalité du COVID-19 sévère.',
    academic: {
      geometry: 'Stéroïde fluoré diénone + 3 –OH + 2 C=O',
      polarity: 'Modérément lipophile',
      chemical_family: 'Glucocorticoïde fluoré puissant',
      bonds_summary: '4 cycles stéroïdes + 1 C–F + 2 C=C + 2 C=O + 3 –OH',
      iupac_name: '9-Fluoro-11β,17,21-trihydroxy-16α-méthylprégna-1,4-diène-3,20-dione',
      pharma_note: 'Catalogue hospitalier : corticoïde majeur (œdème cérébral, choc, COVID-19 sévère).',
    },
    reward_na: 8,
    difficulty_tier: 5,
  },
  {
    slug: 'fluticasone',
    name_fr: 'Fluticasone',
    name_en: 'Fluticasone',
    graph: skeletonWithH(
      ['C', 'C', 'C', 'C', 'C', 'C', 'C', 'F', 'C', 'C', 'C', 'O', 'C', 'C', 'C', 'C', 'C', 'F', 'C', 'O', 'C', 'C', 'C', 'C', 'O', 'C', 'O', 'S', 'C', 'F'],
      [
        [0, 1], [1, 2], [1, 23], [2, 3], [3, 4], [3, 21], [4, 5], [4, 16],
        [5, 6], [6, 7], [6, 8], [8, 9], [8, 14], [9, 10], [10, 11], [10, 12],
        [12, 13], [13, 14], [14, 15], [14, 16], [16, 17], [16, 18], [18, 19], [18, 20],
        [20, 21], [21, 22], [21, 23], [23, 24], [23, 25], [25, 26], [25, 27], [27, 28],
        [28, 29],
      ],
      [3, 1, 2, 1, 1, 2, 1, 0, 0, 1, 0, 0, 1, 1, 0, 3, 0, 0, 1, 1, 2, 0, 3, 0, 1, 0, 0, 0, 2, 0]
    ),
    fun_description_fr:
      'Un corticoïde blindé de 3 atomes de fluor et d’un thioester conçu pour agir localement dans les bronches ou le nez (Flixotide) puis être aussitôt inactivé par le foie !',
    academic: {
      geometry: 'Stéroïde difluoré + carbothioate de fluorométhyle –C(=O)SCH₂F',
      polarity: 'Lipophile',
      chemical_family: 'Glucocorticoïde inhalé fluoré',
      bonds_summary: '4 cycles stéroïdes + 3 C–F + thioester S–C=O + 2 –OH',
      iupac_name: 'Fluticasone',
      pharma_note: 'Corticoïde inhalé et nasal de référence (asthme persistant, rhinite allergique).',
    },
    reward_na: 8,
    difficulty_tier: 5,
  },
  {
    slug: 'tamoxifen',
    name_fr: 'Tamoxifène',
    name_en: 'Tamoxifen',
    graph: skeletonWithH(
      ['C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'O', 'C', 'C', 'N', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C'],
      [
        [0, 1], [1, 2], [2, 3], [2, 22], [3, 4], [3, 10], [4, 5], [4, 9],
        [5, 6], [6, 7], [7, 8], [8, 9], [10, 11], [10, 21], [11, 12], [12, 13],
        [13, 14], [13, 20], [14, 15], [15, 16], [16, 17], [17, 18], [17, 19], [20, 21],
        [22, 23], [22, 27], [23, 24], [24, 25], [25, 26], [26, 27],
      ],
      [3, 2, 0, 0, 0, 1, 1, 1, 1, 1, 0, 1, 1, 0, 0, 2, 2, 0, 3, 3, 1, 1, 0, 1, 1, 1, 1, 1]
    ),
    fun_description_fr:
      'L’un des piliers historiques de l’hormonothérapie contre le cancer du sein hormono-dépendant : il occupe les récepteurs aux œstrogènes des cellules tumorales pour bloquer leur croissance.',
    academic: {
      geometry: 'Triphényléthylène en hélice + chaîne éther-amine basique',
      polarity: 'Lipophile',
      chemical_family: 'Antinéoplasique (SERM)',
      bonds_summary: '3 benzènes autour d’une C=C + éthyle + –OCH₂CH₂N(CH₃)₂',
      iupac_name: '2-[4-[(1Z)-1,2-Diphénylbut-1-ényl]phénoxy]-N,N-diméthyléthanamine',
      pharma_note: 'Catalogue hospitalier : modulateur sélectif des récepteurs aux œstrogènes (oncologie).',
    },
    reward_na: 8,
    difficulty_tier: 5,
  },
  {
    slug: 'paclitaxel',
    name_fr: 'Paclitaxel (Taxol)',
    name_en: 'Paclitaxel (Taxol)',
    graph: skeletonWithH(
      ['C', 'C', 'O', 'O', 'C', 'C', 'O', 'C', 'C', 'C', 'O', 'C', 'C', 'O', 'C', 'C', 'O', 'C', 'C', 'O', 'C', 'C', 'O', 'C', 'O', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'O', 'C', 'C', 'O', 'C', 'O', 'C', 'O', 'C', 'N', 'C', 'O', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C'],
      [
        [0, 1], [1, 2], [1, 3], [3, 4], [4, 5], [4, 58], [5, 6], [5, 7],
        [7, 8], [7, 9], [7, 20], [9, 10], [9, 11], [11, 12], [12, 13], [12, 15],
        [13, 14], [14, 15], [15, 16], [15, 20], [16, 17], [17, 18], [17, 19], [20, 21],
        [21, 22], [21, 31], [22, 23], [23, 24], [23, 25], [25, 26], [25, 30], [26, 27],
        [27, 28], [28, 29], [29, 30], [31, 32], [31, 33], [31, 59], [33, 34], [34, 35],
        [34, 56], [35, 36], [36, 37], [36, 38], [38, 39], [38, 40], [40, 41], [40, 50],
        [41, 42], [42, 43], [42, 44], [44, 45], [44, 49], [45, 46], [46, 47], [47, 48],
        [48, 49], [50, 51], [50, 55], [51, 52], [52, 53], [53, 54], [54, 55], [56, 57],
        [56, 58], [58, 59], [59, 60], [59, 61],
      ],
      [3, 0, 0, 0, 1, 0, 0, 0, 3, 1, 1, 2, 1, 0, 2, 0, 0, 0, 3, 0, 1, 1, 0, 0, 0, 0, 1, 1, 1, 1, 1, 0, 1, 2, 1, 0, 0, 0, 1, 1, 1, 1, 0, 0, 0, 1, 1, 1, 1, 1, 0, 1, 1, 1, 1, 1, 0, 3, 0, 0, 3, 3]
    ),
    fun_description_fr:
      'Isolé de l’écorce de l’if du Pacifique : ce diterpène en forme de coupe fige littéralement les microtubules des cellules cancéreuses pour les empêcher de se diviser !',
    academic: {
      geometry: 'Squelette taxane tricyclique (6–8–6) + cycle oxétane (4) + 3 benzènes',
      polarity: 'Lipophile',
      chemical_family: 'Antinéoplasique (Taxane)',
      bonds_summary: 'Taxane + oxétane + 4 esters + amide + 3 cycles benzéniques',
      iupac_name: 'Paclitaxel',
      pharma_note: 'Catalogue hospitalier : chimiothérapie majeure (cancers du sein, ovaire, poumon).',
    },
    reward_na: 8,
    difficulty_tier: 5,
  },
  {
    slug: 'doxorubicin',
    name_fr: 'Doxorubicine (Adriamycine)',
    name_en: 'Doxorubicin',
    graph: skeletonWithH(
      ['C', 'O', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'O', 'C', 'C', 'O', 'C', 'C', 'C', 'O', 'C', 'C', 'O', 'C', 'C', 'O', 'C', 'O', 'C', 'O', 'C', 'C', 'O', 'C', 'C', 'C', 'N', 'C', 'O', 'C', 'C', 'O'],
      [
        [0, 1], [1, 2], [2, 3], [2, 7], [3, 4], [4, 5], [5, 6], [6, 7],
        [6, 18], [7, 8], [8, 9], [8, 10], [10, 11], [10, 17], [11, 12], [11, 13],
        [13, 14], [13, 28], [14, 15], [14, 20], [15, 16], [15, 17], [17, 18], [18, 19],
        [20, 21], [21, 22], [21, 23], [21, 27], [23, 24], [23, 25], [25, 26], [27, 28],
        [28, 29], [29, 30], [30, 31], [30, 38], [31, 32], [32, 33], [32, 34], [34, 35],
        [34, 36], [36, 37], [36, 38],
      ],
      [3, 0, 0, 1, 1, 1, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 2, 0, 1, 0, 0, 2, 1, 2, 1, 0, 1, 2, 1, 2, 1, 1, 1, 3, 0]
    ),
    fun_description_fr:
      'Extraite d’une bactérie du sol près d’un château italien sur la mer Adriatique : son noyau anthracycline rouge rubis s’glisse entre les barreaux de l’ADN tumoral !',
    academic: {
      geometry: 'Tétracycle anthracycline plan rouge vif + sucre daunosamine',
      polarity: 'Amphiphile',
      chemical_family: 'Antinéoplasique (Anthracycline)',
      bonds_summary: '4 cycles fusionnés (quinone) + sucre aminé + 6 –OH',
      iupac_name: 'Doxorubicine',
      pharma_note: 'Catalogue hospitalier : chimiothérapie majeure à large spectre (surnommée « le diable rouge »).',
    },
    reward_na: 8,
    difficulty_tier: 5,
  },
  {
    slug: 'methotrexate',
    name_fr: 'Méthotrexate',
    name_en: 'Methotrexate',
    graph: skeletonWithH(
      ['C', 'N', 'C', 'C', 'C', 'N', 'C', 'N', 'C', 'N', 'N', 'C', 'N', 'C', 'N', 'C', 'C', 'C', 'C', 'C', 'O', 'N', 'C', 'C', 'C', 'C', 'O', 'O', 'C', 'O', 'O', 'C', 'C'],
      [
        [0, 1], [1, 2], [1, 15], [2, 3], [3, 4], [3, 14], [4, 5], [5, 6],
        [6, 7], [6, 13], [7, 8], [8, 9], [8, 10], [10, 11], [11, 12], [11, 13],
        [13, 14], [15, 16], [15, 32], [16, 17], [17, 18], [18, 19], [18, 31], [19, 20],
        [19, 21], [21, 22], [22, 23], [22, 28], [23, 24], [24, 25], [25, 26], [25, 27],
        [28, 29], [28, 30], [31, 32],
      ],
      [3, 0, 2, 0, 1, 0, 0, 0, 0, 2, 0, 0, 2, 0, 0, 0, 1, 1, 0, 0, 0, 1, 1, 2, 2, 0, 0, 1, 0, 0, 1, 1, 1]
    ),
    fun_description_fr:
      'Un sosie presque parfait de l’acide folique (vitamine B9) qui bloque la division cellulaire : utilisé à haute dose en oncologie et à petite dose contre la polyarthrite et le psoriasis !',
    academic: {
      geometry: 'Diaminoptéridine plane + N-méthyl-PABA + acide glutamique',
      polarity: 'Très polaire',
      chemical_family: 'Antimétabolite / Immunosuppresseur',
      bonds_summary: 'Ptéridine diaminée + benzène + amide + 2 –COOH',
      iupac_name: 'Acide (2S)-2-[[4-[(2,4-diaminoptéridin-6-yl)méthyl-méthylamino]benzoyl]amino]pentanedioïque',
      pharma_note: 'Catalogue hospitalier : chimiothérapie et traitement de fond de la polyarthrite rhumatoïde.',
    },
    reward_na: 8,
    difficulty_tier: 5,
  },
  {
    slug: 'cyclophosphamide',
    name_fr: 'Cyclophosphamide (Endoxan)',
    name_en: 'Cyclophosphamide',
    graph: skeletonWithH(
      ['O', 'P', 'N', 'C', 'C', 'Cl', 'C', 'C', 'Cl', 'N', 'C', 'C', 'C', 'O'],
      [
        [0, 1], [1, 2], [1, 9], [1, 13], [2, 3], [2, 6], [3, 4], [4, 5],
        [6, 7], [7, 8], [9, 10], [10, 11], [11, 12], [12, 13],
      ],
      [0, 0, 0, 2, 2, 0, 2, 2, 0, 1, 2, 2, 2, 0]
    ),
    fun_description_fr:
      'Dérivé des moutardes azotées rendu inoffensif tant qu’il n’est pas activé par le foie : ses deux bras –CH₂CH₂Cl créent des ponts entre les deux brins d’ADN des cellules tumorales.',
    academic: {
      geometry: 'Cycle oxazaphosphorinane à 6 + moutarde azotée –N(CH₂CH₂Cl)₂',
      polarity: 'Polaire',
      chemical_family: 'Antinéoplasique alkylant / Immunosuppresseur',
      bonds_summary: 'Cycle phosphoramide (P=O, O, N) + 2 chaînes –CH₂CH₂Cl',
      iupac_name: 'N,N-Bis(2-chloroéthyl)-2-oxo-1,3,2λ⁵-oxazaphosphinan-2-amine',
      pharma_note: 'Catalogue hospitalier : agent alkylant majeur en oncologie et maladies auto-immunes.',
    },
    reward_na: 5,
    difficulty_tier: 4,
  },
  {
    slug: 'imatinib',
    name_fr: 'Imatinib (Glivec)',
    name_en: 'Imatinib',
    graph: skeletonWithH(
      ['C', 'C', 'C', 'C', 'C', 'N', 'C', 'O', 'C', 'C', 'C', 'C', 'C', 'N', 'C', 'C', 'N', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'N', 'C', 'N', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'N', 'C', 'N'],
      [
        [0, 1], [1, 2], [1, 23], [2, 3], [3, 4], [4, 5], [4, 22], [5, 6],
        [6, 7], [6, 8], [8, 9], [8, 21], [9, 10], [10, 11], [11, 12], [11, 20],
        [12, 13], [13, 14], [13, 19], [14, 15], [15, 16], [16, 17], [16, 18], [18, 19],
        [20, 21], [22, 23], [23, 24], [24, 25], [25, 26], [25, 36], [26, 27], [27, 28],
        [28, 29], [29, 30], [29, 36], [30, 31], [30, 35], [31, 32], [32, 33], [33, 34],
        [34, 35],
      ],
      [3, 0, 1, 1, 0, 1, 0, 0, 0, 1, 1, 0, 2, 0, 2, 2, 0, 3, 2, 2, 1, 1, 1, 0, 1, 0, 0, 1, 1, 0, 0, 1, 1, 1, 0, 1, 0]
    ),
    fun_description_fr:
      'La révolution des thérapies ciblées (2001) ! Dessinée sur mesure pour boucher la poche ATP de l’enzyme anormale BCR-ABL, elle a transformé la leucémie myéloïde chronique.',
    academic: {
      geometry: 'Chaîne linéaire de 5 cycles (pyridine–pyrimidine–toluène–benzène–pipérazine)',
      polarity: 'Modérément polaire',
      chemical_family: 'Thérapie ciblée (Inhibiteur de tyrosine kinase)',
      bonds_summary: 'Pyridine + pyrimidine + 2 benzènes + pipérazine + amide',
      iupac_name: '4-[(4-Méthylpipérazin-1-yl)méthyl]-N-[4-méthyl-3-[(4-pyridin-3-ylpyrimidin-2-yl)amino]phényl]benzamide',
      pharma_note: 'Catalogue hospitalier : premier inhibiteur de tyrosine kinase (LMC, GIST).',
    },
    reward_na: 8,
    difficulty_tier: 5,
  },
  {
    slug: 'cyclosporine-a',
    name_fr: 'Ciclosporine A',
    name_en: 'Cyclosporine A',
    graph: skeletonWithH(
      ['C', 'C', 'C', 'C', 'C', 'C', 'C', 'O', 'C', 'C', 'O', 'N', 'C', 'C', 'C', 'C', 'O', 'N', 'C', 'C', 'C', 'O', 'N', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'O', 'N', 'C', 'C', 'C', 'C', 'C', 'O', 'N', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'O', 'N', 'C', 'C', 'C', 'O', 'N', 'C', 'C', 'C', 'O', 'N', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'O', 'N', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'O', 'N', 'C', 'C', 'C', 'C', 'C', 'C', 'O', 'N', 'C'],
      [
        [0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [4, 6], [6, 7], [6, 8],
        [8, 9], [8, 83], [9, 10], [9, 11], [11, 12], [12, 13], [12, 15], [13, 14],
        [15, 16], [15, 17], [17, 18], [17, 19], [19, 20], [20, 21], [20, 22], [22, 23],
        [22, 24], [24, 25], [24, 29], [25, 26], [26, 27], [26, 28], [29, 30], [29, 31],
        [31, 32], [32, 33], [32, 36], [33, 34], [33, 35], [36, 37], [36, 38], [38, 39],
        [38, 40], [40, 41], [40, 45], [41, 42], [42, 43], [42, 44], [45, 46], [45, 47],
        [47, 48], [48, 49], [48, 50], [50, 51], [50, 52], [52, 53], [53, 54], [53, 55],
        [55, 56], [55, 57], [57, 58], [57, 59], [59, 60], [59, 64], [60, 61], [61, 62],
        [61, 63], [64, 65], [64, 66], [66, 67], [66, 68], [68, 69], [68, 73], [69, 70],
        [70, 71], [70, 72], [73, 74], [73, 75], [75, 76], [75, 77], [77, 78], [77, 81],
        [78, 79], [78, 80], [81, 82], [81, 83], [83, 84],
      ],
      [3, 1, 1, 2, 1, 3, 1, 1, 1, 0, 0, 1, 1, 2, 3, 0, 0, 0, 3, 2, 0, 0, 0, 3, 1, 2, 1, 3, 3, 0, 0, 1, 1, 1, 3, 3, 0, 0, 0, 3, 1, 2, 1, 3, 3, 0, 0, 1, 1, 3, 0, 0, 1, 1, 3, 0, 0, 0, 3, 1, 2, 1, 3, 3, 0, 0, 0, 3, 1, 2, 1, 3, 3, 0, 0, 0, 3, 1, 1, 3, 3, 0, 0, 0, 3]
    ),
    fun_description_fr:
      'Découverte dans un champignon de terre de Norvège : cet immense anneau de 11 acides aminés a rendu possibles les greffes d’organes modernes en calmant les lymphocytes T !',
    academic: {
      geometry: 'Undécapeptide cyclique (macrocycle à 33 atomes, 7 azotes méthylés)',
      polarity: 'Lipophile (malgré sa taille peptidique)',
      chemical_family: 'Immunosuppresseur (Inhibiteur de calcineurine)',
      bonds_summary: '11 liaisons peptidiques cycliques + chaînes hydrophobes + 1 –OH',
      iupac_name: 'Ciclosporine A',
      pharma_note: 'Catalogue hospitalier : immunosuppresseur majeur en transplantation d’organes.',
    },
    reward_na: 8,
    difficulty_tier: 5,
  },
  {
    slug: 'tacrolimus',
    name_fr: 'Tacrolimus (FK-506 / Prograf)',
    name_en: 'Tacrolimus',
    graph: skeletonWithH(
      ['C', 'C', 'C', 'C', 'C', 'O', 'C', 'C', 'O', 'C', 'C', 'C', 'O', 'C', 'O', 'C', 'C', 'C', 'C', 'C', 'N', 'C', 'O', 'C', 'O', 'C', 'O', 'O', 'C', 'C', 'O', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'O', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'O', 'C', 'O', 'C', 'C'],
      [
        [0, 1], [1, 2], [2, 3], [3, 4], [3, 38], [4, 5], [4, 6], [6, 7],
        [7, 8], [7, 9], [9, 10], [9, 11], [11, 12], [11, 45], [12, 13], [13, 14],
        [13, 15], [15, 16], [15, 20], [16, 17], [17, 18], [18, 19], [19, 20], [20, 21],
        [21, 22], [21, 23], [23, 24], [23, 25], [25, 26], [25, 27], [25, 43], [27, 28],
        [28, 29], [28, 39], [29, 30], [29, 32], [30, 31], [32, 33], [33, 34], [33, 35],
        [35, 36], [36, 37], [36, 38], [39, 40], [39, 42], [40, 41], [42, 43], [43, 44],
        [45, 46], [45, 47], [47, 48], [48, 49], [48, 56], [49, 50], [50, 51], [51, 52],
        [51, 53], [53, 54], [53, 56], [54, 55],
      ],
      [2, 1, 2, 1, 0, 0, 2, 1, 1, 1, 3, 1, 0, 0, 0, 1, 2, 2, 2, 2, 0, 0, 0, 0, 0, 0, 1, 0, 1, 1, 0, 3, 2, 1, 3, 2, 0, 3, 1, 1, 0, 3, 2, 1, 3, 0, 3, 1, 1, 2, 2, 1, 1, 1, 0, 3, 2]
    ),
    fun_description_fr:
      'Isolé d’une bactérie du mont Tsukuba au Japon : cette macrolactone 100 fois plus puissante que la ciclosporine est aujourd’hui le pilier anti-rejet des greffes de rein et de foie !',
    academic: {
      geometry: 'Macrolactone à 23 chaînons + pipecolate + hémicétal + cyclohexanol',
      polarity: 'Lipophile',
      chemical_family: 'Immunosuppresseur (Macrolide / Inhibiteur de calcineurine)',
      bonds_summary: 'Macrolide + dicétone amide + cycle pipécolique + 3 –OCH₃ + 3 –OH',
      iupac_name: 'Tacrolimus',
      pharma_note: 'Catalogue hospitalier : immunosuppresseur majeur de transplantation et dermatite atopique.',
    },
    reward_na: 8,
    difficulty_tier: 5,
  },
  {
    slug: 'rapamycin',
    name_fr: 'Rapamycine (Sirolimus)',
    name_en: 'Rapamycin (Sirolimus)',
    graph: skeletonWithH(
      ['C', 'O', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'O', 'C', 'C', 'C', 'C', 'C', 'C', 'O', 'C', 'O', 'C', 'C', 'O', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'O', 'O', 'C', 'O', 'C', 'O', 'N', 'C', 'C', 'C', 'C', 'C', 'C', 'O', 'O', 'O', 'C', 'C', 'C', 'C', 'O'],
      [
        [0, 1], [1, 2], [2, 3], [2, 63], [3, 4], [4, 5], [4, 61], [5, 6],
        [6, 7], [6, 8], [8, 9], [8, 58], [9, 10], [10, 11], [10, 12], [12, 13],
        [12, 14], [14, 15], [15, 16], [15, 17], [17, 18], [17, 19], [19, 20], [19, 22],
        [20, 21], [22, 23], [22, 24], [24, 25], [24, 26], [26, 27], [27, 28], [27, 29],
        [29, 30], [30, 31], [31, 32], [32, 33], [33, 34], [34, 35], [34, 36], [36, 37],
        [36, 59], [37, 38], [38, 39], [38, 45], [39, 40], [40, 41], [41, 42], [41, 43],
        [43, 44], [43, 45], [43, 46], [46, 47], [46, 48], [48, 49], [48, 50], [50, 51],
        [50, 55], [51, 52], [52, 53], [53, 54], [54, 55], [55, 56], [56, 57], [56, 58],
        [59, 60], [61, 62], [62, 63], [63, 64],
      ],
      [3, 0, 1, 2, 1, 2, 1, 3, 1, 2, 0, 0, 1, 3, 1, 0, 3, 1, 1, 1, 0, 3, 0, 0, 1, 3, 2, 1, 3, 1, 1, 1, 1, 1, 0, 3, 1, 2, 1, 2, 2, 1, 3, 0, 1, 0, 0, 0, 0, 0, 0, 2, 2, 2, 2, 1, 0, 0, 0, 0, 3, 2, 2, 1, 1]
    ),
    fun_description_fr:
      'Trouvée dans un échantillon de sol de l’île de Pâques (« Rapa Nui ») ! Elle a donné son nom à la protéine mTOR, chef d’orchestre de la croissance cellulaire et du vieillissement.',
    academic: {
      geometry: 'Macrolactone à 31 chaînons (triène conjugué) + pipecolate + hémicétal',
      polarity: 'Lipophile',
      chemical_family: 'Immunosuppresseur (Inhibiteur mTOR)',
      bonds_summary: 'Grand macrocycle + 3 C=C conjuguées + 3 –OCH₃ + 3 –OH + 4 C=O',
      iupac_name: 'Sirolimus',
      pharma_note: 'Catalogue hospitalier : immunosuppresseur anti-rejet et revêtement de stents coronaires.',
    },
    reward_na: 8,
    difficulty_tier: 5,
  },
  {
    slug: 'thalidomide',
    name_fr: 'Thalidomide',
    name_en: 'Thalidomide',
    graph: skeletonWithH(
      ['O', 'C', 'C', 'C', 'C', 'N', 'C', 'O', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'O', 'C', 'O', 'N'],
      [
        [0, 1], [1, 2], [1, 18], [2, 3], [3, 4], [4, 5], [4, 16], [5, 6],
        [5, 14], [6, 7], [6, 8], [8, 9], [8, 13], [9, 10], [10, 11], [11, 12],
        [12, 13], [13, 14], [14, 15], [16, 17], [16, 18],
      ],
      [0, 0, 2, 2, 1, 0, 0, 0, 0, 1, 1, 1, 1, 0, 0, 0, 0, 0, 1]
    ),
    fun_description_fr:
      'Tristement célèbre drame des années 1950–60 (son énantiomère S tératogène se forme même in vivo !), elle a connu une renaissance strictement encadrée contre la lèpre et le myélome multiple.',
    academic: {
      geometry: 'Phtalimide plan relié à un cycle glutarimide chiral',
      polarity: 'Modérément polaire',
      chemical_family: 'Immunomodulateur (IMiD)',
      bonds_summary: 'Benzène + imide à 5 + imide à 6 (4 C=O)',
      iupac_name: '2-(2,6-Dioxopipéridin-3-yl)isoindole-1,3-dione',
      pharma_note: 'Catalogue hospitalier : onco-hématologie (myélome multiple) sous protocole strict.',
    },
    reward_na: 5,
    difficulty_tier: 4,
    auto_unlock_isomers: [
      {
        name_fr: '(R)-Thalidomide & (S)-Thalidomide',
        type: 'stereoisomer',
        note_fr: 'Racémisation rapide dans le sang rendant impossible la séparation sécurisée des deux énantiomères.',
      },
    ],
  },
  {
    slug: 'digoxin',
    name_fr: 'Digoxine',
    name_en: 'Digoxin',
    graph: skeletonWithH(
      ['C', 'C', 'O', 'C', 'O', 'C', 'C', 'O', 'C', 'C', 'O', 'C', 'C', 'O', 'C', 'C', 'O', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'O', 'C', 'C', 'C', 'C', 'C', 'C', 'O', 'O', 'C', 'C', 'C', 'C', 'O', 'C', 'O', 'C', 'C', 'O', 'C', 'C', 'C', 'C', 'O', 'C', 'O'],
      [
        [0, 1], [1, 2], [1, 53], [2, 3], [3, 4], [3, 50], [4, 5], [5, 6],
        [5, 48], [6, 7], [6, 8], [8, 9], [9, 10], [9, 47], [10, 11], [11, 12],
        [11, 45], [12, 13], [12, 14], [14, 15], [15, 16], [15, 44], [16, 17], [17, 18],
        [17, 43], [18, 19], [19, 20], [20, 21], [20, 22], [20, 26], [22, 23], [22, 43],
        [23, 24], [24, 25], [25, 26], [25, 41], [26, 27], [27, 28], [28, 29], [28, 30],
        [30, 31], [30, 32], [30, 41], [32, 33], [32, 39], [33, 34], [33, 38], [34, 35],
        [35, 36], [35, 37], [37, 38], [39, 40], [40, 41], [41, 42], [44, 45], [45, 46],
        [47, 48], [48, 49], [50, 51], [51, 52], [51, 53], [53, 54],
      ],
      [3, 1, 0, 1, 0, 1, 1, 1, 2, 1, 0, 1, 1, 1, 2, 1, 0, 1, 2, 2, 0, 3, 1, 2, 2, 1, 1, 2, 1, 1, 0, 3, 1, 0, 1, 0, 0, 0, 2, 2, 2, 0, 1, 2, 0, 1, 3, 0, 1, 3, 2, 1, 1, 1, 1]
    ),
    fun_description_fr:
      'Extraite des feuilles de la digitale laineuse : ce cardiotonique renforce la contraction du cœur tout en le ralentissant, mais sa marge thérapeutique est très étroite !',
    academic: {
      geometry: 'Stéroïde digoxigénine + lactone buténolide + chaîne de 3 sucres digitoxose',
      polarity: 'Amphiphile',
      chemical_family: 'Hétéroside cardiotonique (Digitalique)',
      bonds_summary: 'Noyau stéroïde + lactone à 5 + 3 cycles pyranose désoxygénés',
      iupac_name: 'Digoxine',
      pharma_note: 'Catalogue hospitalier : insuffisance cardiaque et fibrillation auriculaire.',
    },
    reward_na: 8,
    difficulty_tier: 5,
  },
  {
    slug: 'amiodarone',
    name_fr: 'Amiodarone (Cordarone)',
    name_en: 'Amiodarone',
    graph: skeletonWithH(
      ['C', 'C', 'C', 'C', 'C', 'O', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'O', 'C', 'C', 'C', 'I', 'C', 'O', 'C', 'C', 'N', 'C', 'C', 'C', 'C', 'C', 'I', 'C'],
      [
        [0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [4, 12], [5, 6], [6, 7],
        [6, 11], [7, 8], [8, 9], [9, 10], [10, 11], [11, 12], [12, 13], [13, 14],
        [13, 15], [15, 16], [15, 30], [16, 17], [17, 18], [17, 19], [19, 20], [19, 28],
        [20, 21], [21, 22], [22, 23], [23, 24], [23, 26], [24, 25], [26, 27], [28, 29],
        [28, 30],
      ],
      [3, 2, 2, 2, 0, 0, 0, 1, 1, 1, 1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 2, 2, 0, 2, 3, 2, 3, 0, 0, 1]
    ),
    fun_description_fr:
      'Contient près de 37 % d’iode en masse ! L’anti-arythmique le plus puissant en cardiologie pour remettre un cœur qui bat la chamade au rythme sinusal.',
    academic: {
      geometry: 'Benzofurane butylé + cétone + benzène diiodé + chaîne diéthylamine',
      polarity: 'Très lipophile',
      chemical_family: 'Anti-arythmique (Classe III)',
      bonds_summary: 'Benzofurane + benzène + 2 C–I + C=O + éther + amine tertiaire',
      iupac_name: '(2-Butyl-1-benzofuran-3-yl)-[4-[2-(diéthylamino)éthoxy]-3,5-diiodophényl]méthanone',
      pharma_note: 'Catalogue hospitalier : anti-arythmique majeur (troubles du rythme graves).',
    },
    reward_na: 8,
    difficulty_tier: 5,
  },
  {
    slug: 'nitroglycerin',
    name_fr: 'Nitroglycérine (Trinitrine)',
    name_en: 'Nitroglycerin',
    graph: skeletonWithH(
      ['O', 'N', 'O', 'O', 'C', 'C', 'C', 'O', 'N', 'O', 'O', 'O', 'N', 'O', 'O'],
      [
        [0, 1], [1, 2], [1, 3], [3, 4], [4, 5], [5, 6], [5, 11], [6, 7],
        [7, 8], [8, 9], [8, 10], [11, 12], [12, 13], [12, 14],
      ],
      [0, 0, 0, 0, 2, 1, 2, 0, 0, 0, 0, 0, 0, 0, 0]
    ),
    fun_description_fr:
      'Double vie incroyable : rendue manipulable par Alfred Nobel pour inventer la dynamite… et utilisée en spray sous la langue (Trinitrine) pour dilater les artères coronaires en libérant du NO !',
    academic: {
      geometry: 'Squelette glycérol portant 3 esters nitrate –ONO₂',
      polarity: 'Modérément polaire',
      chemical_family: 'Nitrate organique (Vasodilatateur / Explosif)',
      bonds_summary: '2 C–C, 3 C–O–N, 6 liaisons N–O',
      iupac_name: 'Trinitrate de propane-1,2,3-triyle',
      pharma_note: 'Catalogue hospitalier : vasodilatateur d’urgence (crise d’angor, œdème pulmonaire).',
    },
    reward_na: 3,
    difficulty_tier: 3,
  },
  {
    slug: 'atropine',
    name_fr: 'Atropine',
    name_en: 'Atropine',
    graph: skeletonWithH(
      ['C', 'N', 'C', 'C', 'C', 'C', 'C', 'C', 'O', 'C', 'O', 'C', 'C', 'O', 'C', 'C', 'C', 'C', 'C', 'C', 'C'],
      [
        [0, 1], [1, 2], [1, 5], [2, 3], [2, 20], [3, 4], [4, 5], [5, 6],
        [6, 7], [7, 8], [7, 20], [8, 9], [9, 10], [9, 11], [11, 12], [11, 14],
        [12, 13], [14, 15], [14, 19], [15, 16], [16, 17], [17, 18], [18, 19],
      ],
      [3, 0, 1, 2, 2, 1, 2, 1, 0, 0, 0, 1, 2, 1, 0, 1, 1, 1, 1, 1, 2]
    ),
    fun_description_fr:
      'Extraite de la belladone (« belle dame » en italien, car elle dilatait les pupilles !) : médicament vital des urgences pour réaccélérer un cœur trop lent et antidote des gaz neurotoxiques !',
    academic: {
      geometry: 'Cycle tropane bicyclique ponté + ester d’acide tropique',
      polarity: 'Modérément lipophile',
      chemical_family: 'Alcaloïde tropanique (Anticholinergique)',
      bonds_summary: 'Cage bicyclique azotée tropane + ester + benzène + –CH₂OH',
      iupac_name: '3-Hydroxy-2-phénylpropanoate de (8-méthyl-8-azabicyclo[3.2.1]octan-3-yle)',
      pharma_note: 'Catalogue hospitalier : bradycardie sévère, ophtalmologie et antidote organophosphorés.',
    },
    reward_na: 8,
    difficulty_tier: 5,
  },
  {
    slug: 'scopolamine',
    name_fr: 'Scopolamine (Hyoscine)',
    name_en: 'Scopolamine',
    graph: skeletonWithH(
      ['C', 'N', 'C', 'C', 'C', 'O', 'C', 'O', 'C', 'C', 'O', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'O', 'C'],
      [
        [0, 1], [1, 2], [1, 18], [2, 3], [2, 21], [3, 4], [4, 5], [4, 17],
        [5, 6], [6, 7], [6, 8], [8, 9], [8, 11], [9, 10], [11, 12], [11, 16],
        [12, 13], [13, 14], [14, 15], [15, 16], [17, 18], [18, 19], [19, 20], [19, 21],
        [20, 21],
      ],
      [3, 0, 1, 2, 1, 0, 0, 0, 1, 2, 1, 0, 1, 1, 1, 1, 1, 2, 1, 1, 0, 1]
    ),
    fun_description_fr:
      'De l’atropine munie d’un simple petit pont époxyde à 3 atomes sur le tropane : excellente en patch derrière l’oreille contre le mal de mer !',
    academic: {
      geometry: 'Tropane époxydé (tricyclique) + ester d’acide tropique',
      polarity: 'Modérément lipophile',
      chemical_family: 'Alcaloïde tropanique (Anticholinergique)',
      bonds_summary: 'Squelette atropine + cycle époxyde à 3 atomes',
      iupac_name: 'Scopolamine',
      pharma_note: 'Catalogue hospitalier : mal des transports, antispasmodique et soins palliatifs.',
    },
    reward_na: 8,
    difficulty_tier: 5,
  },
  {
    slug: 'pilocarpine',
    name_fr: 'Pilocarpine',
    name_en: 'Pilocarpine',
    graph: skeletonWithH(
      ['C', 'C', 'C', 'C', 'O', 'O', 'C', 'C', 'C', 'C', 'C', 'N', 'C', 'N', 'C'],
      [
        [0, 1], [1, 2], [2, 3], [2, 7], [3, 4], [3, 5], [5, 6], [6, 7],
        [7, 8], [8, 9], [9, 10], [9, 13], [10, 11], [11, 12], [12, 13], [13, 14],
      ],
      [3, 2, 1, 0, 0, 0, 2, 1, 2, 0, 1, 0, 1, 0, 3]
    ),
    fun_description_fr:
      'Alcaloïde extrait du jaborandi d’Amérique du Sud qui contracte la pupille (l’exact opposé de l’atropine !) et fait baisser la pression de l’œil dans le glaucome.',
    academic: {
      geometry: 'Cycle lactone à 5 + pont –CH₂– + méthylimidazole',
      polarity: 'Polaire',
      chemical_family: 'Alcaloïde imidazolique (Parasympathomimétique)',
      bonds_summary: 'Furanone éthylée + méthylimidazole',
      iupac_name: '(3S,4R)-3-Éthyl-4-[(3-méthylimidazol-4-yl)méthyl]oxolan-2-one',
      pharma_note: 'Catalogue hospitalier : traitement du glaucome aigu et de la sécheresse buccale.',
    },
    reward_na: 5,
    difficulty_tier: 4,
  },
  {
    slug: 'colchicine',
    name_fr: 'Colchicine',
    name_en: 'Colchicine',
    graph: skeletonWithH(
      ['C', 'O', 'C', 'C', 'C', 'C', 'C', 'O', 'C', 'C', 'O', 'C', 'C', 'C', 'C', 'C', 'O', 'C', 'C', 'O', 'C', 'C', 'C', 'N', 'C', 'C', 'O', 'C', 'C'],
      [
        [0, 1], [1, 2], [2, 3], [2, 9], [3, 4], [4, 5], [4, 28], [5, 6],
        [5, 12], [6, 7], [6, 9], [7, 8], [9, 10], [10, 11], [12, 13], [12, 21],
        [13, 14], [14, 15], [15, 16], [15, 18], [16, 17], [18, 19], [18, 20], [20, 21],
        [21, 22], [22, 23], [22, 27], [23, 24], [24, 25], [24, 26], [27, 28],
      ],
      [3, 0, 0, 1, 0, 0, 0, 0, 3, 0, 0, 3, 0, 1, 1, 0, 0, 3, 0, 0, 1, 0, 1, 1, 0, 3, 0, 2, 2]
    ),
    fun_description_fr:
      'Extraite du colchique d’automne et utilisée contre la goutte depuis l’Antiquité ! Elle se fixe sur la tubuline et stoppe la migration des cellules inflammatoires.',
    academic: {
      geometry: 'Tricycle 6–7–7 (benzène + cycloheptane + tropolone aromatique)',
      polarity: 'Modérément polaire',
      chemical_family: 'Alcaloïde (Antigoutteux / Antimitotique)',
      bonds_summary: 'Benzène triméthoxylé + 2 cycles à 7 + tropolone + acétamide',
      iupac_name: 'N-[(7S)-1,2,3,10-Tétraméthoxy-9-oxo-6,7-dihydro-5H-benzo[a]heptalén-7-yl]acétamide',
      pharma_note: 'Catalogue hospitalier : traitement de la crise de goutte et de la péricardite.',
    },
    reward_na: 8,
    difficulty_tier: 5,
  },
  {
    slug: 'loperamide',
    name_fr: 'Lopéramide (Imodium)',
    name_en: 'Loperamide',
    graph: skeletonWithH(
      ['C', 'N', 'C', 'C', 'O', 'C', 'C', 'C', 'N', 'C', 'C', 'C', 'O', 'C', 'C', 'C', 'C', 'Cl', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C'],
      [
        [0, 1], [1, 2], [1, 3], [3, 4], [3, 5], [5, 6], [5, 22], [5, 28],
        [6, 7], [7, 8], [8, 9], [8, 21], [9, 10], [10, 11], [11, 12], [11, 13],
        [11, 20], [13, 14], [13, 19], [14, 15], [15, 16], [16, 17], [16, 18], [18, 19],
        [20, 21], [22, 23], [22, 27], [23, 24], [24, 25], [25, 26], [26, 27], [28, 29],
        [28, 33], [29, 30], [30, 31], [31, 32], [32, 33],
      ],
      [3, 0, 3, 0, 0, 0, 2, 2, 0, 2, 2, 0, 1, 0, 1, 1, 0, 0, 1, 1, 2, 2, 0, 1, 1, 1, 1, 1, 0, 1, 1, 1, 1, 1]
    ),
    fun_description_fr:
      'Un opioïde astucieux qui ralentit uniquement le transit intestinal : dès qu’il tente d’entrer dans le cerveau, une pompe moléculaire (P-gp) le rejette aussitôt dehors !',
    academic: {
      geometry: 'Pipéridinol chlorophénylé + chaîne diphénylbutyramide',
      polarity: 'Lipophile',
      chemical_family: 'Antidiarrhéique (Opioïde périphérique)',
      bonds_summary: '3 benzènes (1 chloré) + pipéridine + –OH + amide tertiaire',
      iupac_name: '4-[4-(4-Chlorophényl)-4-hydroxypipéridin-1-yl]-N,N-diméthyl-2,2-diphénylbutanamide',
      pharma_note: 'Antidiarrhéique de référence sans effet central aux doses thérapeutiques.',
    },
    reward_na: 8,
    difficulty_tier: 5,
  },
  {
    slug: 'ondansetron',
    name_fr: 'Ondansétron (Zophren)',
    name_en: 'Ondansetron',
    graph: skeletonWithH(
      ['C', 'C', 'N', 'C', 'C', 'N', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'N', 'C', 'C', 'O'],
      [
        [0, 1], [1, 2], [1, 5], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7],
        [7, 8], [7, 20], [8, 9], [9, 10], [10, 11], [10, 18], [11, 12], [11, 20],
        [12, 13], [12, 17], [13, 14], [14, 15], [15, 16], [16, 17], [17, 18], [18, 19],
        [20, 21],
      ],
      [3, 0, 0, 1, 1, 0, 2, 1, 2, 2, 0, 0, 0, 1, 1, 1, 1, 0, 0, 3, 0, 0]
    ),
    fun_description_fr:
      'Antiémétique ultra-efficace qui bloque les récepteurs sérotoninergiques 5-HT₃ : un allié précieux contre les nausées de chimiothérapie et post-opératoires.',
    academic: {
      geometry: 'Carbazolone tricyclique méthylée + méthylimidazole',
      polarity: 'Modérément polaire',
      chemical_family: 'Antiémétique (Antagoniste 5-HT₃ / Sétron)',
      bonds_summary: 'Tricycle carbazolone + imidazole méthylé',
      iupac_name: '9-Méthyl-3-[(2-méthylimidazol-1-yl)méthyl]-2,3-dihydro-1H-carbazol-4-one',
      pharma_note: 'Catalogue hospitalier : antiémétique majeur (oncologie, anesthésie).',
    },
    reward_na: 8,
    difficulty_tier: 5,
  },
  {
    slug: 'cocaine',
    name_fr: 'Cocaïne',
    name_en: 'Cocaine',
    graph: skeletonWithH(
      ['C', 'O', 'C', 'O', 'C', 'C', 'O', 'C', 'O', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'N', 'C'],
      [
        [0, 1], [1, 2], [2, 3], [2, 4], [4, 5], [4, 19], [5, 6], [5, 15],
        [6, 7], [7, 8], [7, 9], [9, 10], [9, 14], [10, 11], [11, 12], [12, 13],
        [13, 14], [15, 16], [16, 17], [16, 20], [17, 18], [18, 19], [19, 20], [20, 21],
      ],
      [3, 0, 0, 0, 1, 1, 0, 0, 0, 0, 1, 1, 1, 1, 1, 2, 1, 2, 2, 1, 0, 3]
    ),
    fun_description_fr:
      'Alcaloïde tropanique des feuilles de coca : premier anesthésique local de l’histoire (1884) mais psychostimulant très addictif bloquant la recapture de la dopamine.',
    academic: {
      geometry: 'Cage tropane bicyclique + ester méthylique + benzoate',
      polarity: 'Lipophile',
      chemical_family: 'Alcaloïde tropanique (Psychostimulant)',
      bonds_summary: 'Tropane + 2 esters + benzène',
      iupac_name: '3-(Benzoyloxy)-8-méthyl-8-azabicyclo[3.2.1]octane-2-carboxylate de méthyle',
    },
    reward_na: 8,
    difficulty_tier: 5,
  },
  {
    slug: 'heroin',
    name_fr: 'Héroïne (Diacétylmorphine)',
    name_en: 'Heroin (Diacetylmorphine)',
    graph: skeletonWithH(
      ['C', 'C', 'O', 'O', 'C', 'C', 'C', 'C', 'C', 'C', 'O', 'C', 'C', 'O', 'C', 'C', 'O', 'C', 'C', 'C', 'C', 'C', 'N', 'C', 'C', 'C', 'C'],
      [
        [0, 1], [1, 2], [1, 3], [3, 4], [4, 5], [4, 9], [5, 6], [6, 7],
        [7, 8], [7, 21], [8, 9], [8, 26], [9, 10], [10, 11], [11, 12], [11, 26],
        [12, 13], [12, 17], [13, 14], [14, 15], [14, 16], [17, 18], [18, 19], [19, 20],
        [19, 26], [20, 21], [20, 22], [22, 23], [22, 24], [24, 25], [25, 26],
      ],
      [3, 0, 0, 0, 0, 1, 1, 0, 0, 0, 0, 1, 1, 0, 0, 3, 0, 1, 1, 1, 1, 2, 0, 3, 2, 2, 0]
    ),
    fun_description_fr:
      'Synthétisée en 1874 en greffant deux groupes acétyle sur la morphine : bien plus lipophile, elle franchit instantanément la barrière cérébrale où elle redevient morphine.',
    academic: {
      geometry: 'Squelette morphine pentacyclique + 2 groupes acétate –OCOCH₃',
      polarity: 'Lipophile',
      chemical_family: 'Opioïde semi-synthétique (Stupéfiant)',
      bonds_summary: '5 cycles morphinane + 2 esters acétate',
      iupac_name: 'Diacétate de (4R,4aR,7S,7aR,12bS)-3-méthyl-2,3,4,4a,7,7a-hexahydro-1H-4,12-méthanobenzofuro[3,2-e]isoquinoléine-7,9-diyle',
    },
    reward_na: 8,
    difficulty_tier: 5,
  },
  {
    slug: 'amphetamine',
    name_fr: 'Amphétamine',
    name_en: 'Amphetamine',
    graph: skeletonWithH(
      ['C', 'C', 'N', 'C', 'C', 'C', 'C', 'C', 'C', 'C'],
      [[0, 1], [1, 2], [1, 3], [3, 4], [4, 5], [4, 9], [5, 6], [6, 7], [7, 8], [8, 9]],
      [3, 1, 2, 2, 0, 1, 1, 1, 1, 1]
    ),
    fun_description_fr:
      'Une phénéthylamine munie d’un seul méthyle en α qui la protège des enzymes MAO : puissant stimulant du système nerveux central libérant dopamine et noradrénaline.',
    academic: {
      geometry: 'Benzène plan + chaîne propan-2-amine chirale',
      polarity: 'Modérément lipophile',
      chemical_family: 'Phénéthylamine (Psychostimulant)',
      bonds_summary: 'Benzène + –CH₂–CH(CH₃)–NH₂',
      iupac_name: '1-Phénylpropan-2-amine',
    },
    reward_na: 3,
    difficulty_tier: 3,
  },
  {
    slug: 'methamphetamine',
    name_fr: 'Méthamphétamine',
    name_en: 'Methamphetamine',
    graph: skeletonWithH(
      ['C', 'N', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C'],
      [
        [0, 1], [1, 2], [2, 3], [2, 4], [4, 5], [5, 6], [5, 10], [6, 7],
        [7, 8], [8, 9], [9, 10],
      ],
      [3, 1, 1, 3, 2, 0, 1, 1, 1, 1, 1]
    ),
    fun_description_fr:
      'De l’amphétamine dotée d’un méthyle supplémentaire sur l’azote : sa lipophilie accrue accélère son passage cérébral, rendant son potentiel neurotoxique et addictif redoutable.',
    academic: {
      geometry: 'Benzène plan + chaîne N-méthylpropan-2-amine',
      polarity: 'Lipophile',
      chemical_family: 'Phénéthylamine (Psychostimulant)',
      bonds_summary: 'Benzène + –CH₂–CH(CH₃)–NH–CH₃',
      iupac_name: 'N-Méthyl-1-phénylpropan-2-amine',
    },
    reward_na: 3,
    difficulty_tier: 3,
  },
  {
    slug: 'mdma',
    name_fr: 'MDMA (Ecstasy)',
    name_en: 'MDMA',
    graph: skeletonWithH(
      ['C', 'N', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'O', 'C', 'O'],
      [
        [0, 1], [1, 2], [2, 3], [2, 4], [4, 5], [5, 6], [5, 10], [6, 7],
        [7, 8], [8, 9], [8, 13], [9, 10], [9, 11], [11, 12], [12, 13],
      ],
      [3, 1, 1, 3, 2, 0, 1, 1, 0, 0, 1, 0, 2, 0]
    ),
    fun_description_fr:
      'Une méthamphétamine greffée d’un pont méthylènedioxy (comme le safrole) : elle provoque une libération massive de sérotonine et fait l’objet d’essais cliniques dans le stress post-traumatique.',
    academic: {
      geometry: 'Cycle benzodioxole plan + chaîne N-méthylisopropylamine',
      polarity: 'Modérément lipophile',
      chemical_family: 'Phénéthylamine / Entactogène',
      bonds_summary: 'Benzodioxole (6+5) + –CH₂CH(CH₃)NHCH₃',
      iupac_name: '1-(1,3-Benzodioxol-5-yl)-N-méthylpropan-2-amine',
    },
    reward_na: 5,
    difficulty_tier: 4,
  },
  {
    slug: 'methylphenidate',
    name_fr: 'Méthylphénidate (Ritaline)',
    name_en: 'Methylphenidate',
    graph: skeletonWithH(
      ['C', 'O', 'C', 'O', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'N'],
      [
        [0, 1], [1, 2], [2, 3], [2, 4], [4, 5], [4, 11], [5, 6], [5, 10],
        [6, 7], [7, 8], [8, 9], [9, 10], [11, 12], [11, 16], [12, 13], [13, 14],
        [14, 15], [15, 16],
      ],
      [3, 0, 0, 0, 1, 0, 1, 1, 1, 1, 1, 1, 2, 2, 2, 2, 1]
    ),
    fun_description_fr:
      'Inhibiteur de la recapture de la dopamine et de la noradrénaline combinant une pipéridine et un phénylacétate de méthyle : traitement de référence du TDAH et de la narcolepsie.',
    academic: {
      geometry: 'Pipéridine chaise + phényle + ester méthylique (2 centres chiraux)',
      polarity: 'Modérément lipophile',
      chemical_family: 'Psychostimulant (Phénéthylamine cyclisée)',
      bonds_summary: 'Pipéridine + benzène + –COOCH₃',
      iupac_name: '2-Phényl-2-(pipéridin-2-yl)acétate de méthyle',
      pharma_note: 'Traitement médicamenteux de référence du TDAH et de la narcolepsie.',
    },
    reward_na: 5,
    difficulty_tier: 4,
  },
  {
    slug: 'ephedrine',
    name_fr: 'Éphédrine',
    name_en: 'Ephedrine',
    graph: skeletonWithH(
      ['C', 'N', 'C', 'C', 'C', 'O', 'C', 'C', 'C', 'C', 'C', 'C'],
      [
        [0, 1], [1, 2], [2, 3], [2, 4], [4, 5], [4, 6], [6, 7], [6, 11],
        [7, 8], [8, 9], [9, 10], [10, 11],
      ],
      [3, 1, 1, 3, 1, 1, 0, 1, 1, 1, 1, 1]
    ),
    fun_description_fr:
      'Alcaloïde extrait de l’arbuste Ephedra utilisé depuis des millénaires : sympathomimétique hospitalier de choix pour remonter la tension lors d’une rachianesthésie !',
    academic: {
      geometry: 'Benzène plan + chaîne chirale –CH(OH)–CH(CH₃)–NHCH₃',
      polarity: 'Modérément polaire',
      chemical_family: 'Alcaloïde sympathomimétique',
      bonds_summary: 'Benzène + –OH + amine secondaire (2 carbones chiraux)',
      iupac_name: '(1R,2S)-2-(Méthylamino)-1-phénylpropan-1-ol',
      pharma_note: 'Catalogue hospitalier : vasopresseur en anesthésie (hypotension artérielle).',
    },
    reward_na: 5,
    difficulty_tier: 4,
    auto_unlock_isomers: [
      {
        name_fr: 'Pseudoéphédrine',
        type: 'stereoisomer',
        note_fr: 'Diastéréoisomère (1S,2S) de l’éphédrine partageant exactement le même graphe C₁₀H₁₅NO (décongestionnant nasal).',
      },
    ],
  },
  {
    slug: 'thc',
    name_fr: 'THC (Δ⁹-Tétrahydrocannabinol)',
    name_en: 'THC (Tetrahydrocannabinol)',
    graph: skeletonWithH(
      ['C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'O', 'C', 'C', 'C', 'O', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C'],
      [
        [0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [5, 11], [6, 7],
        [7, 8], [7, 9], [9, 10], [9, 22], [10, 11], [10, 12], [12, 13], [13, 14],
        [13, 15], [13, 16], [16, 17], [16, 22], [17, 18], [18, 19], [19, 20], [19, 21],
        [21, 22],
      ],
      [3, 2, 2, 2, 2, 0, 1, 0, 1, 0, 0, 1, 0, 0, 3, 3, 1, 2, 2, 0, 3, 1, 1]
    ),
    fun_description_fr:
      'Isolé en 1964 par Raphael Mechoulam : ce cannabinoïde tricyclique lipophile active les récepteurs cérébraux CB₁ du système endocannabinoïde.',
    academic: {
      geometry: 'Tricycle dibenzopyrane partiellement saturé + chaîne pentyle',
      polarity: 'Très lipophile',
      chemical_family: 'Phytocannabinoïde',
      bonds_summary: '3 cycles (benzène + pyrane + cyclohexène) + –OH + chaîne C5',
      iupac_name: '(6aR,10aR)-6,6,9-Triméthyl-3-pentyl-6a,7,8,10a-tétrahydro-6H-benzo[c]chromén-1-ol',
    },
    reward_na: 8,
    difficulty_tier: 5,
  },
  {
    slug: 'cbd',
    name_fr: 'CBD (Cannabidiol)',
    name_en: 'CBD (Cannabidiol)',
    graph: skeletonWithH(
      ['C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'O', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'O', 'C'],
      [
        [0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [5, 22], [6, 7],
        [7, 8], [7, 9], [9, 10], [9, 20], [10, 11], [10, 16], [11, 12], [12, 13],
        [12, 14], [14, 15], [15, 16], [16, 17], [17, 18], [17, 19], [20, 21], [20, 22],
      ],
      [3, 2, 2, 2, 2, 0, 1, 0, 1, 0, 1, 1, 0, 3, 2, 2, 1, 0, 2, 3, 0, 1, 1]
    ),
    fun_description_fr:
      'Isomère exact du THC avec le cycle central ouvert en phénol libre ! Non psychotrope, il est même approuvé comme médicament (Epidyolex) contre des épilepsies infantiles rares.',
    academic: {
      geometry: 'Résorcinol pentylé + cycle limonène vrillé',
      polarity: 'Lipophile',
      chemical_family: 'Phytocannabinoïde',
      bonds_summary: 'Diphénol (résorcinol) + cyclohexène + 2 C=C + chaîne C5',
      iupac_name: '2-[(1R,6R)-3-Méthyl-6-prop-1-én-2-ylcyclohex-2-én-1-yl]-5-pentylbenzène-1,3-diol',
      pharma_note: 'Antiépileptique approuvé (Epidyolex) dans les syndromes de Dravet et Lennox-Gastaut.',
    },
    reward_na: 8,
    difficulty_tier: 5,
  },
  {
    slug: 'lsd',
    name_fr: 'LSD (Diéthylamide de l’acide lysergique)',
    name_en: 'LSD',
    graph: skeletonWithH(
      ['C', 'C', 'N', 'C', 'C', 'C', 'O', 'C', 'C', 'N', 'C', 'C', 'C', 'C', 'C', 'N', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C'],
      [
        [0, 1], [1, 2], [2, 3], [2, 5], [3, 4], [5, 6], [5, 7], [7, 8],
        [7, 23], [8, 9], [9, 10], [9, 11], [11, 12], [11, 22], [12, 13], [13, 14],
        [13, 21], [14, 15], [15, 16], [16, 17], [16, 21], [17, 18], [18, 19], [19, 20],
        [20, 21], [20, 22], [22, 23],
      ],
      [3, 2, 0, 2, 3, 0, 0, 1, 2, 0, 3, 1, 2, 0, 1, 1, 0, 1, 1, 1, 0, 0, 0, 1]
    ),
    fun_description_fr:
      'Synthétisé en 1938 par Albert Hofmann à partir de l’ergot de seigle : l’un des composés psychoactifs les plus puissants connus, actif dès quelques dizaines de microgrammes !',
    academic: {
      geometry: 'Tétracycle ergoline rigide (indole + quinoléine) + diéthylamide',
      polarity: 'Modérément lipophile',
      chemical_family: 'Alcaloïde ergoline (Hallucinogène sérotoninergique)',
      bonds_summary: '4 cycles fusionnés (ergoline) + amide diéthylique',
      iupac_name: '(6aR,9R)-N,N-Diéthyl-7-méthyl-4,6,6a,7,8,9-hexahydroindolo[4,3-fg]quinoléine-9-carboxamide',
    },
    reward_na: 8,
    difficulty_tier: 5,
  },
  {
    slug: 'psilocybin',
    name_fr: 'Psilocybine',
    name_en: 'Psilocybin',
    graph: skeletonWithH(
      ['C', 'N', 'C', 'C', 'C', 'C', 'C', 'N', 'C', 'C', 'C', 'C', 'C', 'O', 'P', 'O', 'O', 'O', 'C'],
      [
        [0, 1], [1, 2], [1, 3], [3, 4], [4, 5], [5, 6], [5, 18], [6, 7],
        [7, 8], [8, 9], [8, 18], [9, 10], [10, 11], [11, 12], [12, 13], [12, 18],
        [13, 14], [14, 15], [14, 16], [14, 17],
      ],
      [3, 0, 3, 2, 2, 0, 1, 1, 0, 1, 1, 1, 0, 0, 0, 0, 1, 1, 0]
    ),
    fun_description_fr:
      'Prodrogue phosphorylée produite par les champignons Psilocybe : déphosphorylée en psilocine dans l’organisme, elle est aujourd’hui étudiée en essais cliniques contre la dépression résistante.',
    academic: {
      geometry: 'Indole + ester phosphate en C4 + chaîne diméthylaminoéthyle',
      polarity: 'Très polaire (zwitterion)',
      chemical_family: 'Tryptamine phosphorylée (Alcaloïde fongique)',
      bonds_summary: 'Indole + –OPO₃H₂ + –CH₂CH₂N(CH₃)₂',
      iupac_name: 'Phosphate de [3-[2-(diméthylamino)éthyl]-1H-indol-4-yle]',
    },
    reward_na: 5,
    difficulty_tier: 4,
  },
  {
    slug: 'psilocin',
    name_fr: 'Psilocine',
    name_en: 'Psilocin',
    graph: skeletonWithH(
      ['C', 'N', 'C', 'C', 'C', 'C', 'C', 'N', 'C', 'C', 'C', 'C', 'C', 'O', 'C'],
      [
        [0, 1], [1, 2], [1, 3], [3, 4], [4, 5], [5, 6], [5, 14], [6, 7],
        [7, 8], [8, 9], [8, 14], [9, 10], [10, 11], [11, 12], [12, 13], [12, 14],
      ],
      [3, 0, 3, 2, 2, 0, 1, 1, 0, 1, 1, 1, 0, 1, 0]
    ),
    fun_description_fr:
      'La forme active de la psilocybine : sa structure ressemble de très près à la sérotonine, simplement déplacée d’un –OH en position 4 et diméthylée sur l’azote !',
    academic: {
      geometry: 'Indole hydroxylé en C4 + chaîne diméthylaminoéthyle',
      polarity: 'Modérément polaire',
      chemical_family: 'Tryptamine / Alcaloïde fongique',
      bonds_summary: 'Indole + –OH + –CH₂CH₂N(CH₃)₂',
      iupac_name: '3-[2-(Diméthylamino)éthyl]-1H-indol-4-ol',
    },
    reward_na: 5,
    difficulty_tier: 4,
  },
  {
    slug: 'mescaline',
    name_fr: 'Mescaline',
    name_en: 'Mescaline',
    graph: skeletonWithH(
      ['C', 'O', 'C', 'C', 'C', 'C', 'C', 'N', 'C', 'C', 'O', 'C', 'C', 'O', 'C'],
      [
        [0, 1], [1, 2], [2, 3], [2, 12], [3, 4], [4, 5], [4, 8], [5, 6],
        [6, 7], [8, 9], [9, 10], [9, 12], [10, 11], [12, 13], [13, 14],
      ],
      [3, 0, 0, 1, 0, 2, 2, 2, 1, 0, 0, 3, 0, 0, 3]
    ),
    fun_description_fr:
      'Alcaloïde phénéthylamine produit par les cactus peyotl et San Pedro : sa structure simple de triméthoxyphénéthylamine a inspiré toute la chimie des phénéthylamines !',
    academic: {
      geometry: 'Benzène triméthoxylé (3,4,5) + chaîne éthylamine',
      polarity: 'Modérément polaire',
      chemical_family: 'Phénéthylamine (Alcaloïde végétal)',
      bonds_summary: 'Benzène + 3 –OCH₃ + –CH₂CH₂NH₂',
      iupac_name: '2-(3,4,5-Triméthoxyphényl)éthanamine',
    },
    reward_na: 5,
    difficulty_tier: 4,
  },
  {
    slug: 'dmt',
    name_fr: 'DMT (N,N-Diméthyltryptamine)',
    name_en: 'DMT (N,N-Dimethyltryptamine)',
    graph: skeletonWithH(
      ['C', 'N', 'C', 'C', 'C', 'C', 'C', 'N', 'C', 'C', 'C', 'C', 'C', 'C'],
      [
        [0, 1], [1, 2], [1, 3], [3, 4], [4, 5], [5, 6], [5, 13], [6, 7],
        [7, 8], [8, 9], [8, 13], [9, 10], [10, 11], [11, 12], [12, 13],
      ],
      [3, 0, 3, 2, 2, 0, 1, 1, 0, 1, 1, 1, 1, 0]
    ),
    fun_description_fr:
      'Tryptamine simple naturellement présente dans de nombreuses plantes (Mimosa, Psychotria) et même détectée à l’état de traces chez les mammifères.',
    academic: {
      geometry: 'Noyau indole plan + chaîne –CH₂CH₂N(CH₃)₂',
      polarity: 'Modérément lipophile',
      chemical_family: 'Tryptamine (Alcaloïde indolique)',
      bonds_summary: 'Indole + chaîne diméthylaminoéthyle',
      iupac_name: '2-(1H-Indol-3-yl)-N,N-diméthyléthanamine',
    },
    reward_na: 5,
    difficulty_tier: 4,
  },
  {
    slug: 'ghb',
    name_fr: 'GHB (Acide γ-hydroxybutyrique)',
    name_en: 'GHB (Gamma-hydroxybutyric acid)',
    graph: skeletonWithH(
      ['O', 'C', 'O', 'C', 'C', 'C', 'O'],
      [[0, 1], [1, 2], [1, 3], [3, 4], [4, 5], [5, 6]],
      [0, 0, 1, 2, 2, 2, 1]
    ),
    fun_description_fr:
      'Neuromodulateur naturel de notre cerveau cousin direct du GABA : utilisé en médecine contre la narcolepsie (oxybate de sodium), mais détourné illégalement comme sédatif.',
    academic: {
      geometry: 'Chaîne linéaire C4 entre –OH et –COOH',
      polarity: 'Très polaire',
      chemical_family: 'Hydroxyacide / Neuromodulateur',
      bonds_summary: '3 C–C, 1 C=O, 2 C–OH et 6 C–H',
      iupac_name: 'Acide 4-hydroxybutanoïque',
      pharma_note: 'Oxybate de sodium (Xyrem) : traitement spécialisé de la narcolepsie avec cataplexie.',
    },
    reward_na: 3,
    difficulty_tier: 3,
  },
  {
    slug: 'pcp',
    name_fr: 'PCP (Phencyclidine)',
    name_en: 'Phencyclidine (PCP)',
    graph: skeletonWithH(
      ['C', 'C', 'C', 'C', 'C', 'N', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C'],
      [
        [0, 1], [0, 17], [1, 2], [2, 3], [3, 4], [3, 16], [4, 5], [4, 11],
        [4, 15], [5, 6], [5, 10], [6, 7], [7, 8], [8, 9], [9, 10], [11, 12],
        [12, 13], [13, 14], [14, 15], [16, 17],
      ],
      [1, 1, 1, 0, 0, 0, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 1, 1]
    ),
    fun_description_fr:
      'Développée dans les années 1950 comme anesthésique chirurgical avant d’être abandonnée au profit de sa cousine bien plus sûre, la kétamine.',
    academic: {
      geometry: 'Cyclohexane central portant un phényle et une pipéridine sur C1',
      polarity: 'Lipophile',
      chemical_family: 'Arylcyclohexylamine (Antagoniste NMDA)',
      bonds_summary: 'Benzène + cyclohexane + pipéridine',
      iupac_name: '1-(1-Phénylcyclohexyl)pipéridine',
    },
    reward_na: 5,
    difficulty_tier: 4,
  },
  {
    slug: 'strychnine',
    name_fr: 'Strychnine',
    name_en: 'Strychnine',
    graph: skeletonWithH(
      ['O', 'C', 'C', 'C', 'O', 'C', 'C', 'C', 'C', 'N', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'N', 'C', 'C', 'C', 'C', 'C'],
      [
        [0, 1], [1, 2], [1, 19], [2, 3], [3, 4], [3, 21], [4, 5], [5, 6],
        [6, 7], [7, 8], [7, 22], [8, 9], [9, 10], [9, 24], [10, 11], [11, 12],
        [12, 13], [12, 20], [12, 24], [13, 14], [13, 18], [14, 15], [15, 16], [16, 17],
        [17, 18], [18, 19], [19, 20], [20, 21], [21, 22], [22, 23], [23, 24],
      ],
      [0, 0, 2, 1, 0, 2, 1, 0, 2, 0, 2, 2, 0, 0, 1, 1, 1, 1, 0, 0, 1, 1, 1, 2, 1]
    ),
    fun_description_fr:
      'Extraite de la noix vomique : cette cage heptacyclique ultra-rigide a longtemps été le sommet de l’Everest de la synthèse organique (réussie par R. B. Woodward en 1954, Prix Nobel) !',
    academic: {
      geometry: 'Cage heptacyclique rigide (7 cycles soudés)',
      polarity: 'Modérément lipophile',
      chemical_family: 'Alcaloïde indolique / Neurotoxine',
      bonds_summary: '7 cycles fusionnés + lactame + éther + amine tertiaire',
      iupac_name: 'Strychnidine-10-one',
    },
    reward_na: 8,
    difficulty_tier: 5,
  },
  {
    slug: 'brucine',
    name_fr: 'Brucine',
    name_en: 'Brucine',
    graph: skeletonWithH(
      ['C', 'O', 'C', 'C', 'C', 'C', 'C', 'C', 'O', 'C', 'C', 'C', 'C', 'N', 'C', 'C', 'C', 'C', 'O', 'C', 'C', 'C', 'O', 'N', 'C', 'C', 'C', 'C', 'C'],
      [
        [0, 1], [1, 2], [2, 3], [2, 7], [3, 4], [4, 5], [4, 23], [5, 6],
        [5, 10], [6, 7], [7, 8], [8, 9], [10, 11], [10, 24], [10, 28], [11, 12],
        [12, 13], [13, 14], [13, 28], [14, 15], [15, 16], [15, 26], [16, 17], [17, 18],
        [18, 19], [19, 20], [19, 25], [20, 21], [21, 22], [21, 23], [23, 24], [24, 25],
        [25, 26], [26, 27], [27, 28],
      ],
      [3, 0, 0, 1, 0, 0, 1, 0, 0, 3, 0, 2, 2, 0, 2, 0, 1, 2, 0, 1, 2, 0, 0, 0, 1, 1, 1, 2, 1]
    ),
    fun_description_fr:
      'Exactement de la strychnine ornée de deux groupes méthoxy –OCH₃ ! Moins toxique, cet alcaloïde ultra-amer sert de réactif chiral pour séparer les énantiomères au laboratoire.',
    academic: {
      geometry: 'Squelette strychnine heptacyclique + 2 –OCH₃ aromatiques',
      polarity: 'Modérément polaire',
      chemical_family: 'Alcaloïde indolique / Agent chiral',
      bonds_summary: '7 cycles (strychnine) + 2 groupes méthoxy',
      iupac_name: '2,3-Diméthoxystrychnidine-10-one',
    },
    reward_na: 8,
    difficulty_tier: 5,
  },
  {
    slug: 'coniine',
    name_fr: 'Coniine (Cicutine)',
    name_en: 'Coniine',
    graph: skeletonWithH(
      ['C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'N'],
      [[0, 1], [1, 2], [2, 3], [3, 4], [3, 8], [4, 5], [5, 6], [6, 7], [7, 8]],
      [3, 2, 2, 1, 2, 2, 2, 2, 1]
    ),
    fun_description_fr:
      'Le poison historique de la grande ciguë qui causa la mort de Socrate en −399 av. J.-C. ! Pourtant l’un des alcaloïdes les plus simples : une pipéridine avec un bras propyle.',
    academic: {
      geometry: 'Cycle pipéridine chaise chiral + chaîne propyle',
      polarity: 'Modérément lipophile',
      chemical_family: 'Alcaloïde pipéridinique / Neurotoxine',
      bonds_summary: 'Pipéridine + chaîne –CH₂CH₂CH₃',
      iupac_name: '(2S)-2-Propylpipéridine',
    },
    reward_na: 3,
    difficulty_tier: 3,
  },
  {
    slug: 'aconitine',
    name_fr: 'Aconitine',
    name_en: 'Aconitine',
    graph: skeletonWithH(
      ['C', 'C', 'N', 'C', 'C', 'C', 'O', 'C', 'C', 'C', 'O', 'C', 'O', 'C', 'C', 'C', 'C', 'O', 'C', 'C', 'C', 'C', 'O', 'C', 'C', 'O', 'C', 'C', 'C', 'O', 'C', 'C', 'O', 'C', 'C', 'O', 'C', 'O', 'C', 'O', 'C', 'C', 'C', 'C', 'C', 'C'],
      [
        [0, 1], [1, 2], [2, 3], [2, 20], [3, 4], [4, 5], [4, 8], [4, 15],
        [5, 6], [6, 7], [8, 9], [9, 10], [9, 11], [11, 12], [11, 14], [12, 13],
        [14, 15], [14, 20], [14, 30], [15, 16], [16, 17], [16, 19], [17, 18], [19, 20],
        [19, 21], [21, 22], [21, 23], [21, 31], [23, 24], [24, 25], [24, 27], [25, 26],
        [27, 28], [27, 36], [28, 29], [28, 30], [30, 31], [31, 32], [31, 36], [32, 33],
        [33, 34], [33, 35], [36, 37], [37, 38], [38, 39], [38, 40], [40, 41], [40, 45],
        [41, 42], [42, 43], [43, 44], [44, 45],
      ],
      [3, 2, 0, 2, 0, 2, 0, 3, 2, 1, 1, 1, 0, 3, 0, 1, 1, 0, 3, 1, 1, 0, 1, 2, 1, 0, 3, 1, 1, 1, 1, 0, 0, 0, 3, 0, 1, 0, 0, 0, 0, 1, 1, 1, 1, 1]
    ),
    fun_description_fr:
      'Surnommée la « reine des poisons » : extraite de l’aconit napel des montagnes, cette cage hexacyclique bloque ouverts les canaux sodiques du cœur et des nerfs !',
    academic: {
      geometry: 'Cage hexacyclique aconitane + benzoate + acétate + 4 –OCH₃ + 3 –OH',
      polarity: 'Modérément lipophile',
      chemical_family: 'Alcaloïde diterpénique / Cardiotoxine',
      bonds_summary: '6 cycles pontés + N-éthyle + 2 esters + 4 méthoxy + 3 –OH',
      iupac_name: 'Aconitine',
    },
    reward_na: 8,
    difficulty_tier: 5,
  },
  {
    slug: 'tetrodotoxin',
    name_fr: 'Tétrodotoxine (TTX)',
    name_en: 'Tetrodotoxin',
    graph: skeletonWithH(
      ['N', 'C', 'N', 'C', 'O', 'C', 'C', 'C', 'O', 'C', 'O', 'C', 'C', 'O', 'C', 'N', 'C', 'O', 'C', 'O', 'O', 'O'],
      [
        [0, 1], [1, 2], [1, 15], [2, 3], [3, 4], [3, 5], [5, 6], [5, 14],
        [6, 7], [6, 20], [7, 8], [7, 9], [7, 11], [9, 10], [11, 12], [11, 21],
        [12, 13], [12, 14], [14, 15], [14, 16], [16, 17], [16, 18], [18, 19], [18, 20],
        [18, 21],
      ],
      [1, 0, 1, 1, 1, 1, 1, 0, 1, 2, 1, 1, 1, 1, 0, 1, 1, 1, 0, 1, 0, 0]
    ),
    fun_description_fr:
      'Le venin foudroyant du poisson-globe fugu et de la pieuvre à anneaux bleus : cette cage compacte bourrée de –OH et d’une guanidine bouche parfaitement les canaux sodiques nerveux !',
    academic: {
      geometry: 'Cage tricyclique ortho-acide + anneau guanidine',
      polarity: 'Très polaire (hydrosoluble)',
      chemical_family: 'Neurotoxine marine (Bloqueur canaux Na⁺)',
      bonds_summary: 'Cage polyoxygénée (5 cycles) + guanidine + 6 –OH',
      iupac_name: 'Tétrodotoxine',
    },
    reward_na: 8,
    difficulty_tier: 5,
  },
  {
    slug: 'batrachotoxin',
    name_fr: 'Batrachotoxine',
    name_en: 'Batrachotoxin',
    graph: skeletonWithH(
      ['C', 'C', 'C', 'C', 'O', 'O', 'C', 'C', 'C', 'C', 'C', 'C', 'O', 'C', 'C', 'N', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'O', 'C', 'C', 'C', 'C', 'C', 'O', 'C', 'O', 'C', 'C', 'C', 'C', 'N', 'C'],
      [
        [0, 1], [1, 2], [1, 38], [2, 3], [2, 35], [3, 4], [3, 5], [5, 6],
        [6, 7], [6, 8], [8, 9], [8, 34], [9, 10], [10, 11], [11, 12], [11, 18],
        [11, 34], [12, 13], [13, 14], [14, 15], [15, 16], [15, 17], [17, 18], [18, 19],
        [18, 29], [19, 20], [20, 21], [21, 22], [21, 27], [22, 23], [23, 24], [23, 25],
        [23, 30], [25, 26], [26, 27], [27, 28], [27, 29], [29, 30], [29, 31], [31, 32],
        [31, 33], [33, 34], [35, 36], [35, 37], [37, 38],
      ],
      [3, 0, 0, 0, 0, 0, 1, 3, 0, 1, 2, 0, 0, 2, 2, 0, 3, 2, 0, 2, 2, 0, 1, 0, 1, 2, 2, 0, 3, 0, 0, 1, 1, 2, 1, 0, 3, 1, 1]
    ),
    fun_description_fr:
      'Sécrétée par la peau minuscule de la grenouille dorée Phyllobates terribilis de Colombie : l’une des toxines naturelles les plus létales au monde, 10 fois plus puissante que la TTX !',
    academic: {
      geometry: 'Stéroïde hémicétal + cycle homomorpholine (7) + ester diméthylpyrrole',
      polarity: 'Lipophile',
      chemical_family: 'Alcaloïde stéroïdien / Neurotoxine',
      bonds_summary: 'Stéroïde ponté (O + N) + ester de 2,4-diméthylpyrrole',
      iupac_name: 'Batrachotoxine',
    },
    reward_na: 8,
    difficulty_tier: 5,
  },
  {
    slug: 'saxitoxin',
    name_fr: 'Saxitoxine (STX)',
    name_en: 'Saxitoxin',
    graph: skeletonWithH(
      ['N', 'C', 'O', 'O', 'C', 'C', 'N', 'C', 'N', 'N', 'C', 'C', 'N', 'C', 'N', 'N', 'C', 'C', 'C', 'O', 'O'],
      [
        [0, 1], [1, 2], [1, 3], [3, 4], [4, 5], [5, 6], [5, 11], [6, 7],
        [7, 8], [7, 9], [9, 10], [10, 11], [10, 15], [10, 18], [11, 12], [12, 13],
        [13, 14], [13, 15], [15, 16], [16, 17], [17, 18], [18, 19], [18, 20],
      ],
      [2, 0, 0, 0, 2, 1, 1, 0, 1, 1, 0, 1, 1, 0, 1, 0, 2, 2, 0, 1, 1]
    ),
    fun_description_fr:
      'Produite par certaines microalgues lors des « marées rouges » et concentrée par les moules et huîtres : ses deux groupes guanidine paralysent les canaux sodiques.',
    academic: {
      geometry: 'Tricycle purine-like + 2 guanidines + cétone hydratée + carbamate',
      polarity: 'Très polaire (dication physiologique)',
      chemical_family: 'Phycotoxine marine (PSP)',
      bonds_summary: '3 cycles fusionnés + 7 azotes + –C(OH)₂– + carbamate',
      iupac_name: 'Saxitoxine',
    },
    reward_na: 8,
    difficulty_tier: 5,
  },
  {
    slug: 'alpha-amanitin',
    name_fr: 'Alpha-amanitine',
    name_en: 'Alpha-amanitin',
    graph: skeletonWithH(
      ['C', 'C', 'C', 'C', 'C', 'N', 'C', 'O', 'C', 'N', 'C', 'O', 'C', 'C', 'C', 'C', 'O', 'C', 'O', 'N', 'C', 'O', 'C', 'C', 'C', 'O', 'C', 'N', 'C', 'O', 'C', 'C', 'C', 'N', 'O', 'N', 'C', 'O', 'C', 'C', 'S', 'O', 'C', 'C', 'C', 'C', 'N', 'C', 'O', 'C', 'N', 'C', 'O', 'C', 'O', 'N', 'C', 'C', 'C', 'O', 'C', 'C', 'C', 'N'],
      [
        [0, 1], [1, 2], [2, 3], [2, 4], [4, 5], [4, 51], [5, 6], [6, 7],
        [6, 8], [8, 9], [9, 10], [10, 11], [10, 12], [12, 13], [12, 19], [13, 14],
        [13, 15], [15, 16], [15, 17], [17, 18], [19, 20], [20, 21], [20, 22], [22, 23],
        [22, 27], [23, 24], [24, 25], [24, 26], [26, 27], [27, 28], [28, 29], [28, 30],
        [30, 31], [30, 35], [31, 32], [32, 33], [32, 34], [35, 36], [36, 37], [36, 38],
        [38, 39], [38, 55], [39, 40], [40, 41], [40, 42], [42, 43], [42, 63], [43, 44],
        [43, 56], [44, 45], [45, 46], [45, 53], [46, 47], [47, 48], [47, 49], [49, 50],
        [50, 51], [51, 52], [53, 54], [53, 55], [56, 57], [56, 62], [57, 58], [58, 59],
        [58, 60], [60, 61], [61, 62], [62, 63],
      ],
      [3, 2, 1, 3, 1, 1, 0, 0, 2, 1, 0, 0, 1, 1, 3, 1, 1, 2, 1, 1, 0, 0, 1, 2, 1, 1, 2, 0, 0, 0, 1, 2, 0, 2, 0, 1, 0, 0, 1, 2, 0, 0, 0, 0, 2, 1, 1, 0, 0, 2, 1, 0, 0, 0, 0, 1, 0, 1, 0, 1, 1, 1, 0, 1]
    ),
    fun_description_fr:
      'La toxine redoutable de l’amanite phalloïde : cet octapeptide bicyclique ponté par un sulfoxyde résiste à la cuisson et verrouille l’ARN polymérase II du foie !',
    academic: {
      geometry: 'Octapeptide bicyclique ponté par une tryptathionine sulfoxyde',
      polarity: 'Très polaire',
      chemical_family: 'Amatoxine (Cyclopeptide fongique)',
      bonds_summary: '8 acides aminés cyclisés + pont indole–S(=O)–CH₂',
      iupac_name: 'Alpha-amanitine',
    },
    reward_na: 8,
    difficulty_tier: 5,
  },
  {
    slug: 'muscarine',
    name_fr: 'Ion muscarine',
    name_en: 'Muscarine',
    formulaOverride: 'C9H20NO2+',
    charge: 1,
    graph: skeletonWithH(
      ['C', 'C', 'O', 'C', 'C', 'N', 'C', 'C', 'C', 'C', 'C', 'O'],
      [
        [0, 1], [1, 2], [1, 10], [2, 3], [3, 4], [3, 9], [4, 5], [5, 6],
        [5, 7], [5, 8], [9, 10], [10, 11],
      ],
      [3, 1, 0, 1, 2, 0, 3, 3, 3, 2, 1, 1]
    ),
    fun_description_fr:
      'Isolée en 1869 dans l’amanite tue-mouches (Amanita muscaria) : elle mime si bien l’acétylcholine qu’elle a donné son nom aux récepteurs « muscariniques » !',
    academic: {
      geometry: 'Cycle tétrahydrofuranne substitué + ammonium quaternaire –N⁺(CH₃)₃',
      polarity: 'Cation (+1), très polaire',
      chemical_family: 'Alcaloïde fongique (Agoniste cholinergique)',
      bonds_summary: 'Tétrahydrofuranne + –OH + –CH₃ + –CH₂N⁺(CH₃)₃',
      iupac_name: '[(2S,4R,5S)-4-Hydroxy-5-méthyloxolan-2-yl]méthyl-triméthylazanium',
    },
    reward_na: 5,
    difficulty_tier: 4,
  },
  {
    slug: 'aflatoxin-b1',
    name_fr: 'Aflatoxine B₁',
    name_en: 'Aflatoxin B1',
    graph: skeletonWithH(
      ['C', 'O', 'C', 'C', 'C', 'C', 'C', 'O', 'C', 'O', 'C', 'C', 'C', 'C', 'C', 'C', 'O', 'C', 'C', 'C', 'O', 'C', 'O'],
      [
        [0, 1], [1, 2], [2, 3], [2, 12], [3, 4], [4, 5], [4, 22], [5, 6],
        [5, 17], [6, 7], [6, 12], [7, 8], [8, 9], [8, 10], [10, 11], [10, 15],
        [11, 12], [11, 13], [13, 14], [14, 15], [15, 16], [17, 18], [17, 21], [18, 19],
        [19, 20], [20, 21], [21, 22],
      ],
      [3, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 2, 2, 0, 0, 1, 1, 1, 0, 1, 0]
    ),
    fun_description_fr:
      'Mycotoxine fluorescente bleue (« B ») produite par les moisissures Aspergillus sur les arachides mal conservées : le cancérogène hépatique naturel le plus puissant connu.',
    academic: {
      geometry: 'Pentacycle difurocoumarine–cyclopenténone rigide',
      polarity: 'Modérément polaire',
      chemical_family: 'Mycotoxine (Furocoumarine)',
      bonds_summary: '5 cycles fusionnés (coumarine + 2 furannes + cyclopenténone) + –OCH₃',
      iupac_name: 'Aflatoxine B₁',
    },
    reward_na: 8,
    difficulty_tier: 5,
  },
  {
    slug: 'solanine',
    name_fr: 'Alpha-solanine',
    name_en: 'Alpha-solanine',
    graph: skeletonWithH(
      ['C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'O', 'C', 'O', 'C', 'C', 'O', 'C', 'O', 'C', 'O', 'C', 'O', 'C', 'C', 'O', 'C', 'O', 'C', 'O', 'C', 'O', 'C', 'O', 'C', 'O', 'C', 'C', 'C', 'O', 'C', 'O', 'C', 'O', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'N', 'C'],
      [
        [0, 1], [1, 2], [1, 60], [2, 3], [3, 4], [4, 5], [4, 59], [5, 6],
        [5, 7], [7, 8], [7, 57], [8, 9], [8, 59], [9, 10], [10, 11], [10, 57],
        [11, 12], [11, 54], [12, 13], [13, 14], [14, 15], [14, 52], [15, 16], [16, 17],
        [16, 50], [17, 18], [18, 19], [18, 38], [19, 20], [20, 21], [20, 23], [21, 22],
        [23, 24], [23, 25], [25, 26], [25, 38], [26, 27], [27, 28], [27, 36], [28, 29],
        [29, 30], [29, 32], [30, 31], [32, 33], [32, 34], [34, 35], [34, 36], [36, 37],
        [38, 39], [39, 40], [40, 41], [40, 48], [41, 42], [42, 43], [42, 44], [44, 45],
        [44, 46], [46, 47], [46, 48], [48, 49], [50, 51], [51, 52], [52, 53], [52, 54],
        [54, 55], [55, 56], [56, 57], [57, 58], [59, 60],
      ],
      [3, 1, 2, 2, 1, 1, 3, 1, 1, 2, 1, 1, 2, 1, 0, 2, 1, 0, 1, 0, 1, 2, 1, 1, 1, 1, 0, 1, 0, 1, 2, 1, 1, 1, 1, 1, 1, 1, 1, 0, 1, 0, 1, 3, 1, 1, 1, 1, 1, 1, 2, 2, 0, 3, 1, 2, 2, 0, 3, 0, 2]
    ),
    fun_description_fr:
      'L’arme défensive naturelle des pommes de terre qui verdissent à la lumière ! Ce glycoalcaloïde protège les plantes de la famille des Solanacées contre les insectes.',
    academic: {
      geometry: 'Stéroïde azoté hexacyclique (solanidine) + trisaccharide ramifié',
      polarity: 'Amphiphile',
      chemical_family: 'Glycoalcaloïde stéroïdien',
      bonds_summary: 'Noyau solanidine (6 cycles) + galactose + glucose + rhamnose',
      iupac_name: 'Alpha-solanine',
    },
    reward_na: 8,
    difficulty_tier: 5,
  },
  {
    slug: 'capsaicin',
    name_fr: 'Capsaïcine',
    name_en: 'Capsaicin',
    graph: skeletonWithH(
      ['C', 'O', 'C', 'C', 'C', 'C', 'N', 'C', 'O', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'O'],
      [
        [0, 1], [1, 2], [2, 3], [2, 20], [3, 4], [4, 5], [4, 18], [5, 6],
        [6, 7], [7, 8], [7, 9], [9, 10], [10, 11], [11, 12], [12, 13], [13, 14],
        [14, 15], [15, 16], [15, 17], [18, 19], [19, 20], [20, 21],
      ],
      [3, 0, 0, 1, 0, 2, 1, 0, 0, 2, 2, 2, 2, 1, 1, 1, 3, 3, 1, 1, 0, 1]
    ),
    fun_description_fr:
      'Le feu des piments mesuré sur l’échelle de Scoville ! Elle active les récepteurs de la brûlure TRPV1 — et explique pourquoi le lait gras calme mieux le piment que l’eau !',
    academic: {
      geometry: 'Tête vanillylamine polaire + longue queue lipophile insaturée',
      polarity: 'Amphiphile (lipophile)',
      chemical_family: 'Capsaïcinoïde / Alcaloïde',
      bonds_summary: 'Cycle vanilline + amide + chaîne C10 insaturée',
      iupac_name: '(E)-N-[(4-Hydroxy-3-méthoxyphényl)méthyl]-8-méthylnon-6-énamide',
      pharma_note: 'Patchs analgésiques (Qutenza) contre les douleurs neuropathiques périphériques.',
    },
    reward_na: 5,
    difficulty_tier: 4,
  },
  {
    slug: 'piperine',
    name_fr: 'Pipérine',
    name_en: 'Piperine',
    graph: skeletonWithH(
      ['O', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'O', 'C', 'O', 'N', 'C', 'C', 'C', 'C', 'C'],
      [
        [0, 1], [1, 2], [1, 15], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7],
        [6, 11], [7, 8], [8, 9], [9, 10], [9, 14], [10, 11], [10, 12], [12, 13],
        [13, 14], [15, 16], [15, 20], [16, 17], [17, 18], [18, 19], [19, 20],
      ],
      [0, 0, 1, 1, 1, 1, 0, 1, 1, 0, 0, 1, 0, 2, 0, 0, 2, 2, 2, 2, 2]
    ),
    fun_description_fr:
      'La molécule piquante des grains de poivre noir (Piper nigrum) ! Elle booste aussi la biodisponibilité de la curcumine en freinant son élimination intestinale.',
    academic: {
      geometry: 'Benzodioxole conjugué plan (diène + amide) + cycle pipéridine',
      polarity: 'Modérément lipophile',
      chemical_family: 'Alcaloïde pipéridinique / Épice',
      bonds_summary: 'Benzodioxole + –CH=CH–CH=CH–CO– + pipéridine',
      iupac_name: '(2E,4E)-5-(1,3-Benzodioxol-5-yl)-1-(pipéridin-1-yl)penta-2,4-dién-1-one',
    },
    reward_na: 5,
    difficulty_tier: 4,
  },
  {
    slug: 'curcumin',
    name_fr: 'Curcumine',
    name_en: 'Curcumin',
    graph: skeletonWithH(
      ['C', 'O', 'C', 'C', 'C', 'C', 'C', 'C', 'O', 'C', 'C', 'O', 'C', 'C', 'C', 'C', 'C', 'C', 'O', 'C', 'O', 'C', 'C', 'C', 'C', 'C', 'O'],
      [
        [0, 1], [1, 2], [2, 3], [2, 25], [3, 4], [4, 5], [4, 23], [5, 6],
        [6, 7], [7, 8], [7, 9], [9, 10], [10, 11], [10, 12], [12, 13], [13, 14],
        [14, 15], [14, 22], [15, 16], [16, 17], [17, 18], [17, 19], [19, 20], [19, 22],
        [20, 21], [23, 24], [24, 25], [25, 26],
      ],
      [3, 0, 0, 1, 0, 1, 1, 0, 0, 2, 0, 0, 1, 1, 0, 1, 1, 0, 1, 0, 0, 3, 1, 1, 1, 0, 1]
    ),
    fun_description_fr:
      'Le pigment jaune doré éclatant du curcuma et du curry (E100) : elle vire instantanément au rouge brique en milieu basique, servant d’indicateur de pH naturel !',
    academic: {
      geometry: 'Système conjugué symétrique (2 phénols méthoxylés + β-dicétone)',
      polarity: 'Modérément polaire',
      chemical_family: 'Polyphénol / Curcuminoïde',
      bonds_summary: '2 cycles gaïacol + 2 C=C + β-dicétone (équilibre céto-énolique)',
      iupac_name: '(1E,6E)-1,7-Bis(4-hydroxy-3-méthoxyphényl)hepta-1,6-diène-3,5-dione',
    },
    reward_na: 8,
    difficulty_tier: 5,
  },
  {
    slug: 'resveratrol',
    name_fr: 'Resvératrol',
    name_en: 'Resveratrol',
    graph: skeletonWithH(
      ['O', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'O', 'C', 'C', 'O', 'C', 'C', 'C'],
      [
        [0, 1], [1, 2], [1, 16], [2, 3], [3, 4], [4, 5], [4, 15], [5, 6],
        [6, 7], [7, 8], [7, 14], [8, 9], [9, 10], [9, 11], [11, 12], [12, 13],
        [12, 14], [15, 16],
      ],
      [1, 0, 1, 1, 0, 1, 1, 0, 1, 0, 1, 1, 0, 1, 1, 1, 1]
    ),
    fun_description_fr:
      'Polyphénol antioxydant produit par la peau des raisins noirs, les mûres et les cacahuètes pour se défendre contre les champignons — célèbre star du « French paradox » !',
    academic: {
      geometry: 'Stilbène trans plan portant 3 groupes phénol –OH',
      polarity: 'Polaire',
      chemical_family: 'Polyphénol (Stilbénoïde)',
      bonds_summary: '2 benzènes reliés par –CH=CH– + 3 groupes –OH',
      iupac_name: '5-[(E)-2-(4-Hydroxyphényl)éthényl]benzène-1,3-diol',
    },
    reward_na: 5,
    difficulty_tier: 4,
  },
  {
    slug: 'quercetin',
    name_fr: 'Quercétine',
    name_en: 'Quercetin',
    graph: skeletonWithH(
      ['O', 'C', 'C', 'O', 'C', 'C', 'C', 'C', 'C', 'O', 'C', 'O', 'C', 'O', 'C', 'C', 'C', 'O', 'C', 'C', 'O', 'C'],
      [
        [0, 1], [1, 2], [1, 21], [2, 3], [2, 4], [4, 5], [4, 13], [5, 6],
        [5, 12], [6, 7], [7, 8], [8, 9], [8, 10], [10, 11], [10, 12], [13, 14],
        [14, 15], [14, 21], [15, 16], [16, 17], [16, 18], [18, 19], [19, 20], [19, 21],
      ],
      [0, 0, 0, 1, 0, 0, 1, 1, 0, 1, 0, 1, 1, 0, 0, 1, 0, 1, 1, 0, 1, 0]
    ),
    fun_description_fr:
      'L’un des flavonoïdes antioxydants les plus répandus dans nos assiettes : elle colore les oignons rouges, les câpres, les pommes et le thé !',
    academic: {
      geometry: 'Squelette flavone plan (chroménone + catéchol) + 5 –OH',
      polarity: 'Polaire',
      chemical_family: 'Flavonoïde (Flavonol)',
      bonds_summary: 'Benzopyrone + catéchol + 5 groupes –OH',
      iupac_name: '2-(3,4-Dihydroxyphényl)-3,5,7-trihydroxychromén-4-one',
    },
    reward_na: 5,
    difficulty_tier: 4,
  },
  {
    slug: 'egcg',
    name_fr: 'Épigallocatéchine gallate (EGCG)',
    name_en: 'Epigallocatechin gallate (EGCG)',
    graph: skeletonWithH(
      ['O', 'C', 'O', 'C', 'C', 'C', 'C', 'O', 'C', 'C', 'O', 'C', 'C', 'O', 'C', 'C', 'C', 'C', 'O', 'C', 'O', 'C', 'O', 'C', 'C', 'C', 'C', 'O', 'C', 'O', 'C', 'O', 'C'],
      [
        [0, 1], [1, 2], [1, 24], [2, 3], [3, 4], [3, 14], [4, 5], [5, 6],
        [5, 12], [6, 7], [6, 8], [8, 9], [9, 10], [9, 11], [11, 12], [12, 13],
        [13, 14], [14, 15], [15, 16], [15, 23], [16, 17], [17, 18], [17, 19], [19, 20],
        [19, 21], [21, 22], [21, 23], [24, 25], [24, 32], [25, 26], [26, 27], [26, 28],
        [28, 29], [28, 30], [30, 31], [30, 32],
      ],
      [0, 0, 0, 1, 2, 0, 0, 1, 1, 0, 1, 1, 0, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 1, 0, 1, 0, 1, 0, 1, 0, 1, 1]
    ),
    fun_description_fr:
      'La catéchine antioxydante vedette du thé vert : ses 8 groupes phénol –OH lui confèrent son goût astringent et sa formidable capacité à piéger les radicaux libres !',
    academic: {
      geometry: 'Flavanol catéchine estérifié par l’acide gallique (8 –OH)',
      polarity: 'Très polaire',
      chemical_family: 'Polyphénol / Catéchine (Tanin)',
      bonds_summary: 'Chromane + 2 noyaux pyrogallol + ester gallique + 8 –OH',
      iupac_name: '3,4,5-Trihydroxybenzoate de [(2R,3R)-5,7-dihydroxy-2-(3,4,5-trihydroxyphényl)-3,4-dihydro-2H-chromén-3-yle]',
    },
    reward_na: 8,
    difficulty_tier: 5,
  },
  {
    slug: 'genistein',
    name_fr: 'Génistéine',
    name_en: 'Genistein',
    graph: skeletonWithH(
      ['O', 'C', 'C', 'C', 'C', 'C', 'C', 'O', 'C', 'C', 'C', 'O', 'C', 'C', 'C', 'O', 'C', 'C', 'O', 'C'],
      [
        [0, 1], [1, 2], [1, 19], [2, 3], [2, 10], [3, 4], [3, 9], [4, 5],
        [5, 6], [6, 7], [6, 8], [8, 9], [10, 11], [11, 12], [12, 13], [12, 19],
        [13, 14], [14, 15], [14, 16], [16, 17], [17, 18], [17, 19],
      ],
      [0, 0, 0, 0, 1, 1, 0, 1, 1, 1, 1, 0, 0, 1, 0, 1, 1, 0, 1, 0]
    ),
    fun_description_fr:
      'La principale isoflavone (phytoœstrogène) du soja et du genêt des teinturiers : sa distance entre ses deux –OH imite curieusement celle de l’œstradiol !',
    academic: {
      geometry: 'Isoflavone plane (phénol greffé en C3 de la chroménone)',
      polarity: 'Polaire',
      chemical_family: 'Isoflavone / Phytoœstrogène',
      bonds_summary: 'Benzopyrone + phénol en C3 + 3 groupes –OH',
      iupac_name: '5,7-Dihydroxy-3-(4-hydroxyphényl)chromén-4-one',
    },
    reward_na: 5,
    difficulty_tier: 4,
  },
  {
    slug: 'rutin',
    name_fr: 'Rutine (Rutoside)',
    name_en: 'Rutin',
    graph: skeletonWithH(
      ['C', 'C', 'O', 'C', 'O', 'C', 'C', 'O', 'C', 'O', 'C', 'C', 'C', 'C', 'C', 'C', 'O', 'C', 'O', 'C', 'O', 'C', 'C', 'C', 'O', 'C', 'C', 'O', 'C', 'C', 'O', 'C', 'O', 'C', 'O', 'C', 'O', 'C', 'O', 'C', 'O', 'C', 'O'],
      [
        [0, 1], [1, 2], [1, 41], [2, 3], [3, 4], [3, 37], [4, 5], [5, 6],
        [6, 7], [6, 35], [7, 8], [8, 9], [8, 31], [9, 10], [10, 11], [10, 29],
        [11, 12], [11, 20], [12, 13], [12, 19], [13, 14], [14, 15], [15, 16], [15, 17],
        [17, 18], [17, 19], [20, 21], [21, 22], [21, 28], [22, 23], [23, 24], [23, 25],
        [25, 26], [26, 27], [26, 28], [28, 29], [29, 30], [31, 32], [31, 33], [33, 34],
        [33, 35], [35, 36], [37, 38], [37, 39], [39, 40], [39, 41], [41, 42],
      ],
      [3, 1, 0, 1, 0, 2, 1, 0, 1, 0, 0, 0, 0, 1, 1, 0, 1, 0, 1, 1, 0, 0, 1, 0, 1, 1, 0, 1, 0, 0, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1]
    ),
    fun_description_fr:
      'C’est de la quercétine habillée d’un disaccharide (rutinose) : abondante dans le sarrasin et les agrumes, elle renforce la résistance des petits vaisseaux capillaires !',
    academic: {
      geometry: 'Quercétine plane + disaccharide glucose–rhamnose (10 –OH)',
      polarity: 'Très polaire',
      chemical_family: 'Flavonoïde hétéroside (Veinotonique)',
      bonds_summary: 'Quercétine + glucose + rhamnose (10 groupes –OH)',
      iupac_name: '2-(3,4-Dihydroxyphényl)-5,7-dihydroxy-3-[α-L-rhamnopyranosyl-(1→6)-β-D-glucopyranosyloxy]chromén-4-one',
      pharma_note: 'Vasculoprotecteur et veinotonique d’origine végétale.',
    },
    reward_na: 8,
    difficulty_tier: 5,
  },
  {
    slug: 'psoralen',
    name_fr: 'Psoralène',
    name_en: 'Psoralen',
    graph: skeletonWithH(
      ['O', 'C', 'C', 'C', 'C', 'C', 'C', 'O', 'C', 'C', 'C', 'C', 'C', 'O'],
      [
        [0, 1], [1, 2], [1, 13], [2, 3], [3, 4], [4, 5], [4, 12], [5, 6],
        [6, 7], [6, 10], [7, 8], [8, 9], [9, 10], [10, 11], [11, 12], [12, 13],
      ],
      [0, 0, 1, 1, 0, 1, 0, 0, 1, 1, 0, 1, 0, 0]
    ),
    fun_description_fr:
      'Furocoumarine présente dans la sève du figuier et de la berce géante : activée par les rayons UVA, elle se soude à l’ADN — cause de brûlures cutanées mais utilisée en PUVAthérapie contre le psoriasis !',
    academic: {
      geometry: 'Tricycle linéaire plan (furanne + benzène + pyrone)',
      polarity: 'Modérément polaire',
      chemical_family: 'Furocoumarine / Photosensibilisant',
      bonds_summary: 'Coumarine fusionnée à un furanne (11 C, 3 O)',
      iupac_name: '7H-Furo[3,2-g]chromén-7-one',
      pharma_note: 'Photosensibilisant médical utilisé en PUVAthérapie (psoriasis, vitiligo).',
    },
    reward_na: 5,
    difficulty_tier: 4,
  },
  {
    slug: 'berberine',
    name_fr: 'Ion berbérine',
    name_en: 'Berberine',
    formulaOverride: 'C20H18NO4+',
    charge: 1,
    graph: skeletonWithH(
      ['C', 'O', 'C', 'C', 'C', 'C', 'C', 'C', 'N', 'C', 'C', 'C', 'O', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'O', 'C', 'O'],
      [
        [0, 1], [1, 2], [2, 3], [2, 11], [3, 4], [4, 5], [5, 6], [5, 10],
        [6, 7], [7, 8], [7, 21], [8, 9], [8, 14], [9, 10], [10, 11], [11, 12],
        [12, 13], [14, 15], [15, 16], [16, 17], [16, 21], [17, 18], [18, 19], [18, 24],
        [19, 20], [19, 22], [20, 21], [22, 23], [23, 24],
      ],
      [3, 0, 0, 1, 1, 0, 1, 0, 0, 1, 0, 0, 0, 3, 2, 2, 0, 1, 0, 0, 1, 0, 0, 2, 0]
    ),
    fun_description_fr:
      'Alcaloïde jaune fluo brillant extrait de l’épine-vinette : utilisé depuis des millénaires comme teinture dorée et étudié aujourd’hui pour son action métabolique proche de la metformine !',
    academic: {
      geometry: 'Pentacycle protoberbérine quasi plan + ammonium quaternaire aromatique',
      polarity: 'Cation (+1), amphiphile',
      chemical_family: 'Alcaloïde isoquinoléique / Colorant',
      bonds_summary: '5 cycles fusionnés (dont benzodioxole + isoquinoléinium) + 2 –OCH₃',
      iupac_name: '9,10-Diméthoxy-5,6-dihydro[1,3]dioxolo[4,5-g]isoquinoléino[3,2-a]isoquinoléin-7-ium',
    },
    reward_na: 8,
    difficulty_tier: 5,
  },
  {
    slug: 'reserpine',
    name_fr: 'Réserpine',
    name_en: 'Reserpine',
    graph: skeletonWithH(
      ['C', 'O', 'C', 'C', 'C', 'C', 'C', 'C', 'N', 'C', 'C', 'C', 'C', 'N', 'C', 'C', 'C', 'C', 'O', 'C', 'O', 'C', 'C', 'C', 'O', 'C', 'C', 'O', 'C', 'C', 'O', 'C', 'C', 'C', 'O', 'C', 'C', 'C', 'O', 'O', 'C', 'C', 'C', 'C'],
      [
        [0, 1], [1, 2], [2, 3], [2, 7], [3, 4], [4, 5], [5, 6], [5, 10],
        [6, 7], [6, 8], [8, 9], [9, 10], [9, 43], [10, 11], [11, 12], [12, 13],
        [13, 14], [13, 43], [14, 15], [15, 16], [15, 41], [16, 17], [17, 18], [17, 33],
        [18, 19], [19, 20], [19, 21], [21, 22], [21, 32], [22, 23], [23, 24], [23, 26],
        [24, 25], [26, 27], [26, 29], [27, 28], [29, 30], [29, 32], [30, 31], [33, 34],
        [33, 36], [34, 35], [36, 37], [36, 41], [37, 38], [37, 39], [39, 40], [41, 42],
        [42, 43],
      ],
      [3, 0, 0, 1, 1, 0, 0, 1, 1, 0, 0, 2, 2, 0, 2, 1, 2, 1, 0, 0, 0, 0, 1, 0, 0, 3, 0, 0, 3, 0, 0, 3, 1, 1, 0, 3, 1, 0, 0, 0, 3, 1, 2, 1]
    ),
    fun_description_fr:
      'Isolée de la racine indienne Rauwolfia serpentina : premier médicament efficace contre l’hypertension sévère et les psychoses dans les années 1950 (synthèse mythique de Woodward en 1956) !',
    academic: {
      geometry: 'Pentacycle yohimbane indolique + ester triméthoxybenzoate',
      polarity: 'Lipophile',
      chemical_family: 'Alcaloïde indolique (Antihypertenseur historique)',
      bonds_summary: '5 cycles yohimbane + benzène triméthoxylé + 2 esters',
      iupac_name: 'Réserpine',
      pharma_note: 'Antihypertenseur historique dépléteur de monoamines vésiculaires.',
    },
    reward_na: 8,
    difficulty_tier: 5,
  },
  {
    slug: 'vincristine',
    name_fr: 'Vincristine (Oncovin)',
    name_en: 'Vincristine',
    graph: skeletonWithH(
      ['C', 'C', 'C', 'O', 'C', 'C', 'C', 'N', 'C', 'C', 'C', 'C', 'N', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'O', 'O', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'O', 'C', 'N', 'C', 'O', 'C', 'C', 'O', 'C', 'O', 'O', 'C', 'C', 'O', 'C', 'C', 'O', 'C', 'C', 'C', 'C', 'C', 'C', 'N', 'C', 'C', 'C', 'C', 'C', 'C'],
      [
        [0, 1], [1, 2], [2, 3], [2, 4], [2, 59], [4, 5], [5, 6], [5, 58],
        [6, 7], [7, 8], [7, 59], [8, 9], [9, 10], [10, 11], [10, 18], [11, 12],
        [11, 19], [12, 13], [13, 14], [13, 18], [14, 15], [15, 16], [16, 17], [17, 18],
        [19, 20], [19, 24], [19, 58], [20, 21], [20, 22], [22, 23], [24, 25], [24, 29],
        [25, 26], [26, 27], [26, 56], [27, 28], [27, 32], [28, 29], [29, 30], [30, 31],
        [32, 33], [32, 35], [33, 34], [35, 36], [35, 56], [36, 37], [36, 38], [36, 42],
        [38, 39], [38, 40], [40, 41], [42, 43], [42, 47], [43, 44], [44, 45], [44, 46],
        [47, 48], [47, 50], [47, 57], [48, 49], [50, 51], [51, 52], [52, 53], [53, 54],
        [53, 57], [54, 55], [55, 56], [56, 57],
      ],
      [3, 2, 0, 1, 2, 1, 2, 0, 2, 2, 0, 0, 1, 0, 1, 1, 1, 1, 0, 0, 0, 0, 0, 3, 0, 1, 0, 0, 1, 0, 0, 3, 0, 1, 0, 1, 0, 1, 0, 0, 0, 3, 1, 0, 0, 3, 0, 0, 2, 3, 1, 1, 2, 0, 2, 2, 0, 1, 2, 2]
    ),
    fun_description_fr:
      'Extraite de la pervenche de Madagascar (il faut une tonne de feuilles pour quelques grammes !) : un alcaloïde dimérique qui a fait bondir la guérison des leucémies infantiles !',
    academic: {
      geometry: 'Dimère d’alcaloïdes indoliques (catharanthine + vindoline N-formylée)',
      polarity: 'Modérément lipophile',
      chemical_family: 'Antinéoplasique (Vinca-alcaloïde)',
      bonds_summary: '9 cycles fusionnés + N–CHO + 3 esters + 2 –OH',
      iupac_name: 'Vincristine',
      pharma_note: 'Catalogue hospitalier : chimiothérapie majeure (leucémies aiguës, lymphomes).',
    },
    reward_na: 8,
    difficulty_tier: 5,
  },
  {
    slug: 'vinblastine',
    name_fr: 'Vinblastine (Velbe)',
    name_en: 'Vinblastine',
    graph: skeletonWithH(
      ['C', 'C', 'C', 'O', 'C', 'C', 'C', 'N', 'C', 'C', 'C', 'C', 'N', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'O', 'O', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'O', 'C', 'N', 'C', 'C', 'C', 'O', 'C', 'O', 'O', 'C', 'C', 'O', 'C', 'C', 'O', 'C', 'C', 'C', 'C', 'C', 'C', 'N', 'C', 'C', 'C', 'C', 'C', 'C'],
      [
        [0, 1], [1, 2], [2, 3], [2, 4], [2, 58], [4, 5], [5, 6], [5, 57],
        [6, 7], [7, 8], [7, 58], [8, 9], [9, 10], [10, 11], [10, 18], [11, 12],
        [11, 19], [12, 13], [13, 14], [13, 18], [14, 15], [15, 16], [16, 17], [17, 18],
        [19, 20], [19, 24], [19, 57], [20, 21], [20, 22], [22, 23], [24, 25], [24, 29],
        [25, 26], [26, 27], [26, 55], [27, 28], [27, 32], [28, 29], [29, 30], [30, 31],
        [32, 33], [32, 34], [34, 35], [34, 55], [35, 36], [35, 37], [35, 41], [37, 38],
        [37, 39], [39, 40], [41, 42], [41, 46], [42, 43], [43, 44], [43, 45], [46, 47],
        [46, 49], [46, 56], [47, 48], [49, 50], [50, 51], [51, 52], [52, 53], [52, 56],
        [53, 54], [54, 55], [55, 56],
      ],
      [3, 2, 0, 1, 2, 1, 2, 0, 2, 2, 0, 0, 1, 0, 1, 1, 1, 1, 0, 0, 0, 0, 0, 3, 0, 1, 0, 0, 1, 0, 0, 3, 0, 3, 1, 0, 1, 0, 0, 0, 3, 1, 0, 0, 3, 0, 0, 2, 3, 1, 1, 2, 0, 2, 2, 0, 1, 2, 2]
    ),
    fun_description_fr:
      'Jumelle de la vincristine (un méthyle N–CH₃ à la place d’un formyle N–CHO) : elle empêche l’assemblage des microtubules et guérit la majorité des lymphomes de Hodgkin !',
    academic: {
      geometry: 'Dimère d’alcaloïdes indoliques (catharanthine + vindoline N-méthylée)',
      polarity: 'Modérément lipophile',
      chemical_family: 'Antinéoplasique (Vinca-alcaloïde)',
      bonds_summary: '9 cycles fusionnés + N–CH₃ + 3 esters + 2 –OH',
      iupac_name: 'Vinblastine',
      pharma_note: 'Catalogue hospitalier : chimiothérapie majeure (lymphome de Hodgkin, cancer du testicule).',
    },
    reward_na: 8,
    difficulty_tier: 5,
  },
  {
    slug: 'ergotamine',
    name_fr: 'Ergotamine',
    name_en: 'Ergotamine',
    graph: skeletonWithH(
      ['C', 'N', 'C', 'C', 'C', 'O', 'N', 'C', 'C', 'O', 'C', 'O', 'C', 'C', 'C', 'C', 'N', 'C', 'O', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'N', 'C', 'O', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'N', 'C', 'C', 'C', 'C', 'C'],
      [
        [0, 1], [1, 2], [1, 42], [2, 3], [3, 4], [3, 30], [4, 5], [4, 6],
        [6, 7], [7, 8], [7, 9], [7, 28], [9, 10], [10, 11], [10, 12], [10, 27],
        [12, 13], [12, 16], [13, 14], [14, 15], [15, 16], [16, 17], [17, 18], [17, 19],
        [19, 20], [19, 27], [20, 21], [21, 22], [21, 26], [22, 23], [23, 24], [24, 25],
        [25, 26], [27, 28], [28, 29], [30, 31], [31, 32], [31, 42], [32, 33], [32, 40],
        [33, 34], [34, 35], [35, 36], [36, 37], [36, 40], [37, 38], [38, 39], [39, 40],
        [39, 41], [41, 42],
      ],
      [3, 0, 2, 1, 0, 0, 1, 0, 3, 0, 0, 1, 1, 2, 2, 2, 0, 0, 0, 1, 2, 0, 1, 1, 1, 1, 1, 0, 0, 0, 1, 0, 0, 1, 1, 1, 0, 1, 1, 0, 0, 2, 1]
    ),
    fun_description_fr:
      'Alcaloïde produit par l’ergot de seigle (à l’origine du « mal des ardents » au Moyen Âge) : puissant vasoconstricteur utilisé en médecine contre les crises de migraine sévères.',
    academic: {
      geometry: 'Noyau ergoline tétracyclique + cyclol tripeptidique (Phe–Pro–Ala)',
      polarity: 'Modérément lipophile',
      chemical_family: 'Alcaloïde de l’ergot (Antimigraineux)',
      bonds_summary: 'Ergoline (4 cycles) + tricycle cyclol + benzène + 3 amides',
      iupac_name: 'Ergotamine',
      pharma_note: 'Vasoconstricteur historique des crises de migraine rebelles.',
    },
    reward_na: 8,
    difficulty_tier: 5,
  },
  {
    slug: 'harmine',
    name_fr: 'Harmine',
    name_en: 'Harmine',
    graph: skeletonWithH(
      ['C', 'O', 'C', 'C', 'C', 'C', 'C', 'C', 'N', 'C', 'C', 'C', 'N', 'C', 'C', 'C'],
      [
        [0, 1], [1, 2], [2, 3], [2, 7], [3, 4], [4, 5], [5, 6], [5, 15],
        [6, 7], [6, 8], [8, 9], [9, 10], [9, 15], [10, 11], [10, 12], [12, 13],
        [13, 14], [14, 15],
      ],
      [3, 0, 0, 1, 1, 0, 0, 1, 1, 0, 0, 3, 0, 1, 1, 0]
    ),
    fun_description_fr:
      'Alcaloïde β-carboline fluorescent bleu extrait des graines de rue de Syrie et de la liane Banisteriopsis : inhibiteur naturel réversible de l’enzyme MAO-A.',
    academic: {
      geometry: 'Tricycle β-carboline aromatique parfaitement plan',
      polarity: 'Modérément polaire',
      chemical_family: 'Alcaloïde β-carboline (IMAO naturel)',
      bonds_summary: 'Indole fusionné à une pyridine + –OCH₃ + –CH₃',
      iupac_name: '7-Méthoxy-1-méthyl-9H-pyrido[3,4-b]indole',
    },
    reward_na: 5,
    difficulty_tier: 4,
  },
  {
    slug: 'ibogaine',
    name_fr: 'Ibogaïne',
    name_en: 'Ibogaine',
    graph: skeletonWithH(
      ['C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'N', 'C', 'C', 'C', 'C', 'N', 'C', 'C', 'C', 'C', 'O', 'C', 'C', 'C', 'C'],
      [
        [0, 1], [1, 2], [2, 3], [2, 7], [3, 4], [4, 5], [4, 22], [5, 6],
        [6, 7], [6, 12], [7, 8], [8, 9], [8, 22], [9, 10], [10, 11], [11, 12],
        [11, 21], [12, 13], [13, 14], [14, 15], [14, 21], [15, 16], [16, 17], [17, 18],
        [17, 20], [18, 19], [20, 21],
      ],
      [3, 2, 1, 2, 1, 2, 1, 1, 0, 2, 2, 0, 0, 1, 0, 1, 1, 0, 0, 3, 1, 0, 2]
    ),
    fun_description_fr:
      'Extraite des racines de l’arbuste africain Tabernanthe iboga : cet alcaloïde indolique à cage isoquinuclidine est étudié en recherche pour ses propriétés anti-addictives atypiques.',
    academic: {
      geometry: 'Indole méthoxylé + cycle à 7 + cage isoquinuclidine éthylée',
      polarity: 'Lipophile',
      chemical_family: 'Alcaloïde indolique',
      bonds_summary: '5 cycles (indole + azépine + cage bicyclique) + –OCH₃ + éthyle',
      iupac_name: '12-Méthoxyibogamine',
    },
    reward_na: 8,
    difficulty_tier: 5,
  },
  {
    slug: 'mitragynine',
    name_fr: 'Mitragynine',
    name_en: 'Mitragynine',
    graph: skeletonWithH(
      ['C', 'C', 'C', 'C', 'N', 'C', 'C', 'C', 'C', 'N', 'C', 'C', 'C', 'C', 'C', 'O', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'O', 'C', 'C', 'O', 'O', 'C'],
      [
        [0, 1], [1, 2], [2, 3], [2, 20], [3, 4], [4, 5], [4, 18], [5, 6],
        [6, 7], [7, 8], [7, 17], [8, 9], [8, 18], [9, 10], [10, 11], [10, 17],
        [11, 12], [12, 13], [13, 14], [14, 15], [14, 17], [15, 16], [18, 19], [19, 20],
        [20, 21], [21, 22], [21, 25], [22, 23], [23, 24], [25, 26], [25, 27], [27, 28],
      ],
      [3, 2, 1, 2, 0, 2, 2, 0, 0, 1, 0, 1, 1, 1, 0, 0, 3, 0, 1, 2, 1, 0, 1, 0, 3, 0, 0, 0, 3]
    ),
    fun_description_fr:
      'Principal alcaloïde indolique des feuilles de kratom d’Asie du Sud-Est, agissant comme agoniste partiel atypique des récepteurs opioïdes.',
    academic: {
      geometry: 'Tétracycle corynanthéine méthoxylé + acrylate méthoxylé',
      polarity: 'Lipophile',
      chemical_family: 'Alcaloïde indolique',
      bonds_summary: '4 cycles (indole + quinolizidine) + 2 –OCH₃ + ester',
      iupac_name: 'Mitragynine',
    },
    reward_na: 8,
    difficulty_tier: 5,
  },
  {
    slug: 'salvinorin-a',
    name_fr: 'Salvinorine A',
    name_en: 'Salvinorin A',
    graph: skeletonWithH(
      ['C', 'O', 'C', 'O', 'C', 'C', 'C', 'O', 'C', 'C', 'O', 'C', 'O', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'O', 'O', 'C', 'C', 'C', 'C', 'O', 'C', 'C'],
      [
        [0, 1], [1, 2], [2, 3], [2, 4], [4, 5], [4, 15], [5, 6], [6, 7],
        [6, 11], [7, 8], [8, 9], [8, 10], [11, 12], [11, 13], [13, 14], [13, 15],
        [13, 20], [15, 16], [16, 17], [17, 18], [18, 19], [18, 20], [18, 30], [20, 21],
        [21, 22], [21, 23], [23, 24], [24, 25], [24, 30], [25, 26], [25, 29], [26, 27],
        [27, 28], [28, 29],
      ],
      [3, 0, 0, 0, 1, 2, 1, 0, 0, 3, 0, 0, 0, 0, 3, 1, 2, 2, 0, 3, 1, 0, 0, 0, 1, 0, 1, 1, 0, 1, 2]
    ),
    fun_description_fr:
      'Curiosité pharmacologique unique issue de Salvia divinorum : cet hallucinogène dissociatif agit sur les récepteurs opioïdes kappa alors qu’il ne contient AUCUN atome d’azote !',
    academic: {
      geometry: 'Diterpène tricyclique clérodane (lactone + cétone) + cycle furanne',
      polarity: 'Modérément lipophile',
      chemical_family: 'Diterpène (Agoniste opioïde κ non azoté)',
      bonds_summary: '3 cycles + furanne + lactone + 2 esters + cétone (0 azote !)',
      iupac_name: 'Salvinorine A',
    },
    reward_na: 8,
    difficulty_tier: 5,
  },
  {
    slug: 'amygdalin',
    name_fr: 'Amygdaline',
    name_en: 'Amygdalin',
    graph: skeletonWithH(
      ['N', 'C', 'C', 'O', 'C', 'O', 'C', 'C', 'O', 'C', 'O', 'C', 'C', 'O', 'C', 'O', 'C', 'O', 'C', 'O', 'C', 'O', 'C', 'O', 'C', 'O', 'C', 'C', 'C', 'C', 'C', 'C'],
      [
        [0, 1], [1, 2], [2, 3], [2, 26], [3, 4], [4, 5], [4, 24], [5, 6],
        [6, 7], [6, 20], [7, 8], [8, 9], [9, 10], [9, 18], [10, 11], [11, 12],
        [11, 14], [12, 13], [14, 15], [14, 16], [16, 17], [16, 18], [18, 19], [20, 21],
        [20, 22], [22, 23], [22, 24], [24, 25], [26, 27], [26, 31], [27, 28], [28, 29],
        [29, 30], [30, 31],
      ],
      [0, 0, 1, 0, 1, 0, 1, 2, 0, 1, 0, 1, 2, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0, 1, 1, 1, 1, 1]
    ),
    fun_description_fr:
      'Présente dans les amandes amères et les noyaux d’abricot ou de cerise : broyée, des enzymes la coupent en libérant du benzaldéhyde (odeur d’amande) et de l’acide cyanhydrique toxique !',
    academic: {
      geometry: 'Disaccharide gentiobiose (2 glucoses) + mandélonitrile cyané',
      polarity: 'Très polaire',
      chemical_family: 'Hétéroside cyanogène',
      bonds_summary: '2 glucoses + benzène + groupe –C≡N + 7 –OH',
      iupac_name: '[(6-O-β-D-Glucopyranosyl-β-D-glucopyranosyl)oxy](phényl)acétonitrile',
    },
    reward_na: 8,
    difficulty_tier: 5,
  },
  {
    slug: 'glycyrrhizin',
    name_fr: 'Glycyrrhizine (Acide glycyrrhizique)',
    name_en: 'Glycyrrhizin',
    graph: skeletonWithH(
      ['C', 'C', 'C', 'C', 'O', 'C', 'O', 'C', 'C', 'O', 'O', 'C', 'O', 'C', 'O', 'C', 'O', 'C', 'O', 'C', 'C', 'O', 'O', 'C', 'O', 'C', 'O', 'C', 'O', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'O', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'O', 'O', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C'],
      [
        [0, 1], [1, 2], [1, 3], [1, 33], [3, 4], [3, 29], [4, 5], [5, 6],
        [5, 15], [6, 7], [7, 8], [7, 11], [8, 9], [8, 10], [11, 12], [11, 13],
        [13, 14], [13, 15], [15, 16], [16, 17], [17, 18], [17, 27], [18, 19], [19, 20],
        [19, 23], [20, 21], [20, 22], [23, 24], [23, 25], [25, 26], [25, 27], [27, 28],
        [29, 30], [30, 31], [31, 32], [31, 33], [31, 38], [33, 34], [34, 35], [35, 36],
        [36, 37], [36, 38], [36, 56], [38, 39], [39, 40], [39, 41], [41, 42], [42, 43],
        [42, 56], [43, 44], [43, 52], [44, 45], [45, 46], [45, 47], [45, 50], [47, 48],
        [47, 49], [50, 51], [51, 52], [52, 53], [52, 54], [54, 55], [55, 56], [56, 57],
      ],
      [3, 0, 3, 1, 0, 1, 0, 1, 0, 0, 1, 1, 1, 1, 1, 1, 0, 1, 0, 1, 0, 0, 1, 1, 1, 1, 1, 1, 1, 2, 2, 0, 3, 1, 2, 2, 0, 3, 1, 0, 0, 1, 0, 1, 2, 0, 3, 0, 0, 1, 2, 2, 0, 3, 2, 2, 0, 3]
    ),
    fun_description_fr:
      'Le goût sucré intense de la racine de réglisse (50 fois plus sucré que le sucre !) : attention en excès, elle mime l’aldostérone et fait monter la tension artérielle !',
    academic: {
      geometry: 'Triterpène pentacyclique + 2 acides glucuroniques liés',
      polarity: 'Fortement amphiphile (saponoside)',
      chemical_family: 'Saponoside triterpénique / Édulcorant naturel',
      bonds_summary: '5 cycles triterpène + 2 cycles glucuronique + 3 –COOH + 6 –OH',
      iupac_name: 'Acide glycyrrhizique',
    },
    reward_na: 8,
    difficulty_tier: 5,
  },
  {
    slug: 'stevioside',
    name_fr: 'Stévioside',
    name_en: 'Stevioside',
    graph: skeletonWithH(
      ['C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'O', 'O', 'C', 'O', 'C', 'C', 'O', 'C', 'O', 'C', 'O', 'C', 'O', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'O', 'C', 'O', 'C', 'C', 'O', 'C', 'O', 'C', 'O', 'C', 'O', 'C', 'O', 'C', 'C', 'O', 'C', 'O', 'C', 'O', 'C', 'O', 'C'],
      [
        [0, 1], [1, 2], [1, 31], [2, 3], [3, 4], [3, 28], [3, 55], [4, 5],
        [5, 6], [6, 7], [6, 26], [7, 8], [7, 9], [7, 23], [9, 10], [9, 11],
        [11, 12], [12, 13], [12, 21], [13, 14], [14, 15], [14, 17], [15, 16], [17, 18],
        [17, 19], [19, 20], [19, 21], [21, 22], [23, 24], [24, 25], [25, 26], [26, 27],
        [26, 28], [28, 29], [29, 30], [30, 31], [31, 32], [31, 55], [32, 33], [33, 34],
        [33, 42], [34, 35], [35, 36], [35, 38], [36, 37], [38, 39], [38, 40], [40, 41],
        [40, 42], [42, 43], [43, 44], [44, 45], [44, 53], [45, 46], [46, 47], [46, 49],
        [47, 48], [49, 50], [49, 51], [51, 52], [51, 53], [53, 54],
      ],
      [2, 0, 2, 0, 2, 2, 1, 0, 3, 0, 0, 0, 1, 0, 1, 2, 1, 1, 1, 1, 1, 1, 1, 2, 2, 2, 0, 3, 1, 2, 2, 0, 0, 1, 0, 1, 2, 1, 1, 1, 1, 1, 1, 0, 1, 0, 1, 2, 1, 1, 1, 1, 1, 1, 1, 2]
    ),
    fun_description_fr:
      'Extrait des feuilles sud-américaines de Stevia rebaudiana : environ 250 fois plus sucré que le saccharose sans apporter de calories ni faire grimper la glycémie !',
    academic: {
      geometry: 'Diterpène tétracyclique stéviol + 3 molécules de glucose',
      polarity: 'Très polaire',
      chemical_family: 'Hétéroside diterpénique / Édulcorant naturel',
      bonds_summary: '4 cycles (stéviol) + 3 cycles glucose (11 groupes –OH)',
      iupac_name: 'Stévioside',
    },
    reward_na: 8,
    difficulty_tier: 5,
  },
  {
    slug: 'geosmin',
    name_fr: 'Géosmine',
    name_en: 'Geosmin',
    graph: skeletonWithH(
      ['C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'O'],
      [
        [0, 1], [1, 2], [1, 11], [2, 3], [3, 4], [4, 5], [5, 6], [5, 7],
        [5, 11], [7, 8], [8, 9], [9, 10], [10, 11], [11, 12],
      ],
      [3, 1, 2, 2, 2, 0, 3, 2, 2, 2, 2, 0, 1]
    ),
    fun_description_fr:
      'La délicieuse odeur de la terre après la pluie d’orage (pétrichor) ! Notre nez détecte cette molécule produite par les bactéries du sol à seulement 5 parties par trillion !',
    academic: {
      geometry: 'Décaline trans diméthylée portant un –OH en jonction',
      polarity: 'Modérément lipophile',
      chemical_family: 'Alcool sesquiterpénique (Nor-terpène)',
      bonds_summary: '2 cycles à 6 soudés + 2 méthyles + 1 –OH',
      iupac_name: '(4S,4aS,8aR)-4,8a-Diméthyloctahydronaphtalén-4a(2H)-ol',
    },
    reward_na: 5,
    difficulty_tier: 4,
  },
  {
    slug: 'skatole',
    name_fr: 'Scatole (3-Méthylindole)',
    name_en: 'Skatole',
    graph: skeletonWithH(
      ['C', 'C', 'C', 'N', 'C', 'C', 'C', 'C', 'C', 'C'],
      [[0, 1], [1, 2], [1, 9], [2, 3], [3, 4], [4, 5], [4, 9], [5, 6], [6, 7], [7, 8], [8, 9]],
      [3, 0, 1, 1, 0, 1, 1, 1, 1, 0]
    ),
    fun_description_fr:
      'Paradoxe olfactif fascinant : responsable de l’odeur fécale à forte concentration, mais délicieusement floral (fleur d’oranger, jasmin) une fois ultra-dilué en haute parfumerie !',
    academic: {
      geometry: 'Indole aromatique plan + méthyle en position 3',
      polarity: 'Faiblement polaire',
      chemical_family: 'Hétérocycle indolique',
      bonds_summary: 'Noyau indole + 1 groupe –CH₃',
      iupac_name: '3-Méthyl-1H-indole',
    },
    reward_na: 3,
    difficulty_tier: 3,
  },
  {
    slug: 'auxin',
    name_fr: 'Acide indole-3-acétique (Auxine / AIA)',
    name_en: 'Indole-3-acetic acid (Auxin)',
    graph: skeletonWithH(
      ['O', 'C', 'O', 'C', 'C', 'C', 'N', 'C', 'C', 'C', 'C', 'C', 'C'],
      [
        [0, 1], [1, 2], [1, 3], [3, 4], [4, 5], [4, 12], [5, 6], [6, 7],
        [7, 8], [7, 12], [8, 9], [9, 10], [10, 11], [11, 12],
      ],
      [0, 0, 1, 2, 0, 1, 1, 0, 1, 1, 1, 1, 0]
    ),
    fun_description_fr:
      'L’hormone végétale qui fait se tourner les tiges vers la lumière du soleil (phototropisme) et déclenche la pousse des racines lors du bouturage !',
    academic: {
      geometry: 'Noyau indole plan + bras acétique –CH₂COOH',
      polarity: 'Polaire',
      chemical_family: 'Phytohormone (Auxine)',
      bonds_summary: 'Indole + –CH₂–COOH',
      iupac_name: 'Acide 2-(1H-indol-3-yl)acétique',
    },
    reward_na: 5,
    difficulty_tier: 4,
  },
  {
    slug: 'abscisic-acid',
    name_fr: 'Acide abscissique (ABA)',
    name_en: 'Abscisic acid',
    graph: skeletonWithH(
      ['C', 'C', 'C', 'C', 'O', 'C', 'C', 'C', 'C', 'C', 'O', 'C', 'C', 'C', 'C', 'C', 'C', 'O', 'O'],
      [
        [0, 1], [1, 2], [1, 9], [2, 3], [3, 4], [3, 5], [5, 6], [6, 7],
        [6, 8], [6, 9], [9, 10], [9, 11], [11, 12], [12, 13], [13, 14], [13, 15],
        [15, 16], [16, 17], [16, 18],
      ],
      [3, 0, 1, 0, 0, 2, 0, 3, 3, 0, 1, 1, 1, 0, 3, 1, 0, 0, 1]
    ),
    fun_description_fr:
      'L’hormone anti-sécheresse des plantes : dès que l’eau manque, elle ordonne aux stomates des feuilles de se fermer et met les graines en dormance pour passer l’hiver !',
    academic: {
      geometry: 'Cycle cyclohexénone hydroxylé + chaîne diénoïque conjuguée',
      polarity: 'Polaire',
      chemical_family: 'Phytohormone (Sesquiterpénoïde)',
      bonds_summary: 'Cycle à 6 + 3 C=C + C=O + –OH + –COOH',
      iupac_name: 'Acide (2Z,4E)-5-[(1S)-1-hydroxy-2,6,6-triméthyl-4-oxocyclohex-2-én-1-yl]-3-méthylpenta-2,4-diénoïque',
    },
    reward_na: 5,
    difficulty_tier: 4,
  },
  {
    slug: 'gibberellic-acid',
    name_fr: 'Acide gibbérellique (GA₃)',
    name_en: 'Gibberellic acid (GA3)',
    graph: skeletonWithH(
      ['C', 'C', 'C', 'C', 'C', 'C', 'C', 'O', 'C', 'C', 'C', 'O', 'C', 'O', 'C', 'C', 'C', 'O', 'C', 'C', 'C', 'C', 'C', 'O', 'O'],
      [
        [0, 1], [1, 2], [1, 6], [2, 3], [3, 4], [3, 9], [3, 21], [4, 5],
        [5, 6], [5, 7], [5, 8], [8, 9], [9, 10], [10, 11], [10, 19], [10, 20],
        [11, 12], [12, 13], [12, 14], [14, 15], [14, 16], [14, 20], [16, 17], [16, 18],
        [18, 19], [20, 21], [21, 22], [22, 23], [22, 24],
      ],
      [2, 0, 2, 0, 2, 0, 2, 1, 2, 1, 0, 0, 0, 0, 0, 3, 1, 1, 1, 1, 1, 1, 0, 0, 1]
    ),
    fun_description_fr:
      'Découverte grâce à un champignon qui faisait pousser le riz de façon géante : cette hormone végétale fait germer les graines et produit les raisins de table sans pépins !',
    academic: {
      geometry: 'Tétracycle gibbérellane + lactone pontée + –COOH + 2 –OH',
      polarity: 'Polaire',
      chemical_family: 'Phytohormone (Gibbérelline / Diterpène)',
      bonds_summary: '5 cycles (dont γ-lactone) + 2 C=C + –COOH + 2 –OH',
      iupac_name: 'Acide gibbérellique (GA₃)',
    },
    reward_na: 8,
    difficulty_tier: 5,
  },
  {
    slug: 'firefly-luciferin',
    name_fr: 'Luciférine de luciole',
    name_en: 'Firefly luciferin',
    graph: skeletonWithH(
      ['O', 'C', 'O', 'C', 'C', 'S', 'C', 'N', 'C', 'N', 'C', 'C', 'C', 'C', 'O', 'C', 'C', 'S'],
      [
        [0, 1], [1, 2], [1, 3], [3, 4], [3, 7], [4, 5], [5, 6], [6, 7],
        [6, 8], [8, 9], [8, 17], [9, 10], [10, 11], [10, 16], [11, 12], [12, 13],
        [13, 14], [13, 15], [15, 16], [16, 17],
      ],
      [0, 0, 1, 1, 2, 0, 0, 0, 0, 0, 0, 1, 1, 0, 1, 1, 0, 0]
    ),
    fun_description_fr:
      'La magie de la bioluminescence froide ! Oxydée par l’enzyme luciférase grâce à l’ATP, elle convertit près de 90 % de l’énergie chimique en lumière jaune-vert sans chauffer !',
    academic: {
      geometry: 'Benzothiazole phénolique relié à un cycle thiazoline carboxylique',
      polarity: 'Polaire',
      chemical_family: 'Substrat bioluminescent (Hétérocycle soufré)',
      bonds_summary: 'Benzothiazole + thiazoline + –OH + –COOH',
      iupac_name: 'Acide (4S)-2-(6-hydroxy-1,3-benzothiazol-2-yl)-4,5-dihydro-1,3-thiazole-4-carboxylique',
    },
    reward_na: 5,
    difficulty_tier: 4,
  },
  {
    slug: 'sarin',
    name_fr: 'Sarin (GB)',
    name_en: 'Sarin',
    graph: skeletonWithH(
      ['C', 'C', 'C', 'O', 'P', 'C', 'O', 'F'],
      [[0, 1], [1, 2], [1, 3], [3, 4], [4, 5], [4, 6], [4, 7]],
      [3, 1, 3, 0, 0, 3, 0, 0]
    ),
    fun_description_fr:
      'Organophosphoré fluoré interdit par la Convention sur les armes chimiques (1993) : il bloque irréversiblement l’acétylcholinestérase, empêchant les nerfs de se relâcher.',
    academic: {
      geometry: 'Phosphore tétraédrique chiral (P=O, P–F, P–CH₃, P–OiPr)',
      polarity: 'Modérément polaire',
      chemical_family: 'Organophosphoré (Agent neurotoxique)',
      bonds_summary: '1 P=O, 1 P–F, 1 P–C, 1 P–O–C et groupe isopropyle',
      iupac_name: 'Méthylphosphonofluoridate de propan-2-yle',
    },
    reward_na: 3,
    difficulty_tier: 3,
  },
  {
    slug: 'soman',
    name_fr: 'Soman (GD)',
    name_en: 'Soman',
    graph: skeletonWithH(
      ['C', 'C', 'O', 'P', 'C', 'O', 'F', 'C', 'C', 'C', 'C'],
      [[0, 1], [1, 2], [1, 7], [2, 3], [3, 4], [3, 5], [3, 6], [7, 8], [7, 9], [7, 10]],
      [3, 1, 0, 0, 3, 0, 0, 0, 3, 3, 3]
    ),
    fun_description_fr:
      'Cousin pinacolylique du sarin (interdit par la CIAC) : son encombrement provoque un « vieillissement » ultra-rapide de l’enzyme bloquée, rendant les antidotes oximes vite inefficaces.',
    academic: {
      geometry: 'Phosphore tétraédrique + groupe pinacolyle encombré',
      polarity: 'Modérément lipophile',
      chemical_family: 'Organophosphoré (Agent neurotoxique)',
      bonds_summary: '1 P=O, 1 P–F, 1 P–C, 1 P–O–CH(CH₃)tBu',
      iupac_name: 'Méthylphosphonofluoridate de 3,3-diméthylbutan-2-yle',
    },
    reward_na: 5,
    difficulty_tier: 4,
  },
  {
    slug: 'tabun',
    name_fr: 'Tabun (GA)',
    name_en: 'Tabun',
    graph: skeletonWithH(
      ['C', 'C', 'O', 'P', 'O', 'C', 'N', 'N', 'C', 'C'],
      [[0, 1], [1, 2], [2, 3], [3, 4], [3, 5], [3, 7], [5, 6], [7, 8], [7, 9]],
      [3, 2, 0, 0, 0, 0, 0, 0, 3, 3]
    ),
    fun_description_fr:
      'Découvert accidentellement en 1936 lors de recherches sur les insecticides : le tout premier agent neurotoxique organophosphoré (aujourd’hui banni internationalement).',
    academic: {
      geometry: 'Phosphore tétraédrique (P=O, –CN, –OEt, –NMe₂)',
      polarity: 'Polaire',
      chemical_family: 'Organophosphoré (Agent neurotoxique)',
      bonds_summary: '1 P=O, 1 P–C≡N, 1 P–N, 1 P–O–C₂H₅',
      iupac_name: 'Diméthylphosphoramidocyanidate d’éthyle',
    },
    reward_na: 3,
    difficulty_tier: 3,
  },
  {
    slug: 'vx-agent',
    name_fr: 'Agent VX',
    name_en: 'VX nerve agent',
    graph: skeletonWithH(
      ['C', 'C', 'O', 'P', 'C', 'O', 'S', 'C', 'C', 'N', 'C', 'C', 'C', 'C', 'C', 'C'],
      [
        [0, 1], [1, 2], [2, 3], [3, 4], [3, 5], [3, 6], [6, 7], [7, 8],
        [8, 9], [9, 10], [9, 13], [10, 11], [10, 12], [13, 14], [13, 15],
      ],
      [3, 2, 0, 0, 3, 0, 0, 2, 2, 0, 1, 3, 3, 1, 3, 3]
    ),
    fun_description_fr:
      'Organophosphoré soufré persistant classé arme de destruction massive interdite : sa chaîne aminothioester imite de très près la géométrie de l’acétylcholine.',
    academic: {
      geometry: 'Phosphore tétraédrique + chaîne –SCH₂CH₂N(iPr)₂',
      polarity: 'Lipophile',
      chemical_family: 'Organophosphoré soufré (Agent neurotoxique)',
      bonds_summary: '1 P=O, 1 P–S, 1 P–OEt, 1 P–CH₃ + amine diisopropylique',
      iupac_name: 'S-[2-(Diisopropylamino)éthyl] méthylphosphonothioate d’O-éthyle',
    },
    reward_na: 5,
    difficulty_tier: 4,
  },
  {
    slug: 'mustard-gas',
    name_fr: 'Ypérite (Gaz moutarde)',
    name_en: 'Mustard gas',
    graph: skeletonWithH(
      ['Cl', 'C', 'C', 'S', 'C', 'C', 'Cl'],
      [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6]],
      [0, 2, 2, 0, 2, 2, 0]
    ),
    fun_description_fr:
      'Agent vésicant interdit (nommé d’après Ypres en 1917) : l’observation de son effet sur les globules blancs a paradoxalement conduit à inventer les premières chimiothérapies anticancéreuses !',
    academic: {
      geometry: 'Thioéther coudé symétrique entre deux bras –CH₂CH₂Cl',
      polarity: 'Faiblement polaire',
      chemical_family: 'Thioéther chloré (Agent vésicant)',
      bonds_summary: '2 C–S, 2 C–C, 2 C–Cl et 8 C–H',
      iupac_name: '1-Chloro-2-[(2-chloroéthyl)sulfanyl]éthane',
    },
    reward_na: 3,
    difficulty_tier: 3,
  },

  // =========================================================================
  // LOT 6 — Explosifs, monomères de polymères, colorants, édulcorants, arômes, pesticides, PFAS & réactifs (501–588)
  // =========================================================================
  {
    slug: 'lewisite',
    name_fr: 'Lewisite',
    name_en: 'Lewisite',
    graph: skeletonWithH(
      ['Cl', 'C', 'C', 'As', 'Cl', 'Cl'],
      [[0, 1], [1, 2], [2, 3], [3, 4], [3, 5]],
      [0, 1, 1, 0, 0, 0]
    ),
    fun_description_fr:
      'Composé organoarsénié vésicant interdit : la recherche d’un antidote pendant la Seconde Guerre mondiale a donné naissance au dimercaprol (BAL), toujours utilisé contre l’intoxication aux métaux lourds !',
    academic: {
      geometry: 'Double liaison C=C plane + arsenic pyramidal –AsCl₂',
      polarity: 'Polaire',
      chemical_family: 'Organoarsénié (Agent vésicant)',
      bonds_summary: '1 C=C, 1 C–As, 1 C–Cl, 2 As–Cl et 2 C–H',
      iupac_name: 'Dichloro[(E)-2-chloroéthényl]arsane',
    },
    reward_na: 3,
    difficulty_tier: 3,
  },
  {
    slug: 'cs-gas',
    name_fr: 'Gaz CS (2-Chlorobenzylidènemalononitrile)',
    name_en: 'CS gas',
    graph: skeletonWithH(
      ['N', 'C', 'C', 'C', 'N', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'Cl'],
      [
        [0, 1], [1, 2], [2, 3], [2, 5], [3, 4], [5, 6], [6, 7], [6, 11],
        [7, 8], [8, 9], [9, 10], [10, 11], [11, 12],
      ],
      [0, 0, 0, 0, 0, 1, 0, 1, 1, 1, 1, 0, 0]
    ),
    fun_description_fr:
      'Malgré son nom de « gaz », c’est une poudre cristalline blanche dispersée en aérosol : le principal agent lacrymogène utilisé pour le maintien de l’ordre.',
    academic: {
      geometry: 'Benzène chloré conjugué plan + 2 groupes –C≡N',
      polarity: 'Polaire',
      chemical_family: 'Dinitrile aromatique (Lacrymogène)',
      bonds_summary: 'Benzène chloré + =CH–C(CN)₂',
      iupac_name: '2-[(2-Chlorophényl)méthylidène]propanedinitrile',
    },
    reward_na: 5,
    difficulty_tier: 4,
  },
  {
    slug: 'tcdd',
    name_fr: 'Dioxine de Seveso (TCDD)',
    name_en: '2,3,7,8-TCDD (Dioxin)',
    graph: skeletonWithH(
      ['Cl', 'C', 'C', 'C', 'C', 'C', 'C', 'Cl', 'O', 'C', 'C', 'C', 'Cl', 'C', 'Cl', 'C', 'C', 'O'],
      [
        [0, 1], [1, 2], [1, 6], [2, 3], [3, 4], [3, 17], [4, 5], [4, 8],
        [5, 6], [6, 7], [8, 9], [9, 10], [9, 16], [10, 11], [11, 12], [11, 13],
        [13, 14], [13, 15], [15, 16], [16, 17],
      ],
      [0, 0, 1, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0]
    ),
    fun_description_fr:
      'Sous-produit industriel involontaire rendu célèbre par l’accident de Seveso en 1976 : cette molécule parfaitement plane et ultra-stable est l’un des polluants organiques persistants les plus toxiques.',
    academic: {
      geometry: 'Tricycle dibenzodioxine parfaitement plan (D2h)',
      polarity: 'Apolaire (très lipophile)',
      chemical_family: 'Polychlorodibenzodioxine (POP)',
      bonds_summary: '2 benzènes dichlorés pontés par 2 oxygènes',
      iupac_name: '2,3,7,8-Tétrachlorodibenzo[b,e][1,4]dioxine',
    },
    reward_na: 5,
    difficulty_tier: 4,
  },
  {
    slug: 'dimethylmercury',
    name_fr: 'Diméthylmercure',
    name_en: 'Dimethylmercury',
    graph: skeletonWithH(['C', 'Hg', 'C'], [[0, 1], [1, 2]], [3, 0, 3]),
    fun_description_fr:
      'Liquide incolore et volatil tristement célèbre pour sa toxicité foudroyante : deux gouttes traversent les gants en latex ordinaires et s’accumulent dans le cerveau.',
    academic: {
      geometry: 'Linéaire C–Hg–C (180°)',
      polarity: 'Apolaire (lipophile)',
      chemical_family: 'Organomercuriel',
      bonds_summary: '2 liaisons covalentes Hg–C et 6 C–H',
      iupac_name: 'Diméthylmercure',
    },
    reward_na: 3,
    difficulty_tier: 3,
  },
  {
    slug: 'tetraethyllead',
    name_fr: 'Tétraéthylplomb (TEL)',
    name_en: 'Tetraethyllead',
    graph: skeletonWithH(
      ['C', 'C', 'Pb', 'C', 'C', 'C', 'C', 'C', 'C'],
      [[0, 1], [1, 2], [2, 3], [2, 5], [2, 7], [3, 4], [5, 6], [7, 8]],
      [3, 2, 0, 2, 3, 2, 3, 2, 3]
    ),
    fun_description_fr:
      'Ancien additif antidétonant ajouté à l’essence « super plombée » au XXe siècle, progressivement banni dans le monde entier (jusqu’en 2021) pour protéger la santé publique !',
    academic: {
      geometry: 'Tétraédrique autour du Plomb (109,5°)',
      polarity: 'Apolaire',
      chemical_family: 'Organoplombique',
      bonds_summary: '4 liaisons Pb–C, 4 C–C et 20 C–H',
      iupac_name: 'Tétraéthylplombane',
    },
    reward_na: 3,
    difficulty_tier: 3,
  },
  {
    slug: 'tnt',
    name_fr: 'TNT (Trinitrotoluène)',
    name_en: 'TNT (Trinitrotoluene)',
    graph: skeletonWithH(
      ['C', 'C', 'C', 'N', 'O', 'O', 'C', 'C', 'N', 'O', 'O', 'C', 'C', 'N', 'O', 'O'],
      [
        [0, 1], [1, 2], [1, 12], [2, 3], [2, 6], [3, 4], [3, 5], [6, 7],
        [7, 8], [7, 11], [8, 9], [8, 10], [11, 12], [12, 13], [13, 14], [13, 15],
      ],
      [3, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0]
    ),
    fun_description_fr:
      'Synthétisé en 1863 comme colorant jaune avant qu’on découvre son pouvoir détonant : si stable qu’il fond à 80 °C sans exploser, il sert d’unité mondiale d’énergie (kilotonne de TNT) !',
    academic: {
      geometry: 'Toluène plan flanqué de 3 groupes nitro (2,4,6)',
      polarity: 'Modérément polaire',
      chemical_family: 'Nitroaromatique / Explosif',
      bonds_summary: 'Toluène + 3 groupes –NO₂ symétriques',
      iupac_name: '2-Méthyl-1,3,5-trinitrobenzène',
    },
    reward_na: 5,
    difficulty_tier: 4,
  },
  {
    slug: 'rdx',
    name_fr: 'RDX (Hexogène / Cyclonite)',
    name_en: 'RDX',
    graph: skeletonWithH(
      ['O', 'N', 'O', 'N', 'C', 'N', 'N', 'O', 'O', 'C', 'N', 'N', 'O', 'O', 'C'],
      [
        [0, 1], [1, 2], [1, 3], [3, 4], [3, 14], [4, 5], [5, 6], [5, 9],
        [6, 7], [6, 8], [9, 10], [10, 11], [10, 14], [11, 12], [11, 13],
      ],
      [0, 0, 0, 0, 2, 0, 0, 0, 0, 2, 0, 0, 0, 0, 2]
    ),
    fun_description_fr:
      'Un cycle triazine saturé où chaque azote porte un groupe nitro : c’est le principe actif explosif du C-4, dont le nom RDX vient de « Research Department Explosive ».',
    academic: {
      geometry: 'Cycle à 6 en chaise + 3 groupes nitramine –N–NO₂',
      polarity: 'Polaire',
      chemical_family: 'Nitramine cyclique / Explosif',
      bonds_summary: 'Cycle C₃N₃ saturé + 3 liaisons N–NO₂',
      iupac_name: '1,3,5-Trinitro-1,3,5-triazinane',
    },
    reward_na: 5,
    difficulty_tier: 4,
  },
  {
    slug: 'hmx',
    name_fr: 'HMX (Octogène)',
    name_en: 'HMX',
    graph: skeletonWithH(
      ['O', 'N', 'O', 'N', 'C', 'N', 'N', 'O', 'O', 'C', 'N', 'N', 'O', 'O', 'C', 'N', 'N', 'O', 'O', 'C'],
      [
        [0, 1], [1, 2], [1, 3], [3, 4], [3, 19], [4, 5], [5, 6], [5, 9],
        [6, 7], [6, 8], [9, 10], [10, 11], [10, 14], [11, 12], [11, 13], [14, 15],
        [15, 16], [15, 19], [16, 17], [16, 18],
      ],
      [0, 0, 0, 0, 2, 0, 0, 0, 0, 2, 0, 0, 0, 0, 2, 0, 0, 0, 0, 2]
    ),
    fun_description_fr:
      'Le grand frère à 8 chaînons du RDX (4 carbones et 4 azotes alternés) : l’un des explosifs conventionnels les plus denses et énergétiques utilisés dans l’aérospatiale et l’industrie minière.',
    academic: {
      geometry: 'Cycle à 8 en couronne + 4 groupes nitramine –N–NO₂',
      polarity: 'Polaire',
      chemical_family: 'Nitramine cyclique / Explosif',
      bonds_summary: 'Cycle C₄N₄ saturé + 4 liaisons N–NO₂',
      iupac_name: '1,3,5,7-Tétranitro-1,3,5,7-tétrazocane',
    },
    reward_na: 5,
    difficulty_tier: 4,
  },
  {
    slug: 'petn',
    name_fr: 'PETN (Penthrite)',
    name_en: 'PETN',
    graph: skeletonWithH(
      ['O', 'N', 'O', 'O', 'C', 'C', 'C', 'O', 'N', 'O', 'O', 'C', 'O', 'N', 'O', 'O', 'C', 'O', 'N', 'O', 'O'],
      [
        [0, 1], [1, 2], [1, 3], [3, 4], [4, 5], [5, 6], [5, 11], [5, 16],
        [6, 7], [7, 8], [8, 9], [8, 10], [11, 12], [12, 13], [13, 14], [13, 15],
        [16, 17], [17, 18], [18, 19], [18, 20],
      ],
      [0, 0, 0, 0, 2, 0, 2, 0, 0, 0, 0, 2, 0, 0, 0, 0, 2, 0, 0, 0, 0]
    ),
    fun_description_fr:
      'Du pentaérythritol dont les 4 bras alcool ont été transformés en esters nitrate : utilisé dans les cordeaux détonants et, comme la nitroglycérine, étudié jadis comme vasodilatateur cardiaque !',
    academic: {
      geometry: 'Croix tétraédrique symétrique à 4 bras –CH₂ONO₂',
      polarity: 'Polaire',
      chemical_family: 'Nitrate organique / Explosif',
      bonds_summary: 'Carbone central + 4 bras –CH₂–O–NO₂',
      iupac_name: 'Tétranitrate de [3-nitrooxy-2,2-bis(nitrooxyméthyl)propyle]',
    },
    reward_na: 5,
    difficulty_tier: 4,
  },
  {
    slug: 'picric-acid',
    name_fr: 'Acide picrique (2,4,6-Trinitrophénol)',
    name_en: 'Picric acid',
    graph: skeletonWithH(
      ['O', 'N', 'O', 'C', 'C', 'C', 'N', 'O', 'O', 'C', 'O', 'C', 'N', 'O', 'O', 'C'],
      [
        [0, 1], [1, 2], [1, 3], [3, 4], [3, 15], [4, 5], [5, 6], [5, 9],
        [6, 7], [6, 8], [9, 10], [9, 11], [11, 12], [11, 15], [12, 13], [12, 14],
      ],
      [0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]
    ),
    fun_description_fr:
      'Son nom vient du grec « pikros » (amer) : ses trois groupes nitro rendent ce phénol presque aussi acide qu’un acide minéral fort ! Utilisé en teinture jaune (soie) et en histologie (liquide de Bouin).',
    academic: {
      geometry: 'Phénol plan + 3 groupes –NO₂ (2,4,6)',
      polarity: 'Très polaire (acide fort organique)',
      chemical_family: 'Nitrophénol / Colorant histologique',
      bonds_summary: 'Phénol + 3 groupes –NO₂ symétriques',
      iupac_name: '2,4,6-Trinitrophénol',
    },
    reward_na: 5,
    difficulty_tier: 4,
  },
  {
    slug: 'tatp',
    name_fr: 'TATP (Triperoxyde de triacétone)',
    name_en: 'TATP (Acetone peroxide)',
    graph: skeletonWithH(
      ['C', 'C', 'C', 'O', 'O', 'C', 'C', 'C', 'O', 'O', 'C', 'C', 'C', 'O', 'O'],
      [
        [0, 1], [1, 2], [1, 3], [1, 14], [3, 4], [4, 5], [5, 6], [5, 7],
        [5, 8], [8, 9], [9, 10], [10, 11], [10, 12], [10, 13], [13, 14],
      ],
      [3, 0, 3, 0, 0, 0, 3, 3, 0, 0, 0, 3, 3, 0, 0]
    ),
    fun_description_fr:
      'Un anneau à 9 atomes contenant trois ponts peroxydes –O–O– ultra-instables : cet explosif cristallin blanc détone par décomposition entropique brutale en gaz sans même libérer beaucoup de chaleur !',
    academic: {
      geometry: 'Cycle à 9 en couronne (3 ponts O–O et 3 –C(CH₃)₂–)',
      polarity: 'Apolaire',
      chemical_family: 'Peroxyde organique cyclique',
      bonds_summary: '3 ponts peroxydes O–O, 6 C–O et 6 méthyles',
      iupac_name: '3,3,6,6,9,9-Hexaméthyl-1,2,4,5,7,8-hexaoxonane',
    },
    reward_na: 5,
    difficulty_tier: 4,
  },
  {
    slug: 'mercury-fulminate',
    name_fr: 'Fulminate de mercure',
    name_en: 'Mercury(II) fulminate',
    formulaOverride: 'Hg(CNO)2',
    graph: skeletonWithH(['O', 'N', 'C', 'Hg', 'C', 'N', 'O'], [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6]]),
    fun_description_fr:
      'L’explosif primaire historique des amorces à percussion au XIXe siècle (inventé en 1800) : il est si sensible au choc qu’il a donné naissance au verbe « fulminer » !',
    academic: {
      geometry: 'Linéaire O–N≡C–Hg–C≡N–O (180°)',
      polarity: 'Apolaire (symétrique)',
      chemical_family: 'Fulminate métallique',
      bonds_summary: '2 liaisons Hg–C, 2 triples liaisons C≡N, 2 N–O',
      iupac_name: 'Difulminate de mercure(II)',
    },
    reward_na: 3,
    difficulty_tier: 3,
  },
  {
    slug: 'p-phenylenediamine',
    name_fr: 'Para-phénylènediamine (PPD)',
    name_en: 'p-Phenylenediamine',
    graph: skeletonWithH(
      ['N', 'C', 'C', 'C', 'C', 'N', 'C', 'C'],
      [[0, 1], [1, 2], [1, 7], [2, 3], [3, 4], [4, 5], [4, 6], [6, 7]],
      [2, 0, 1, 1, 0, 2, 1, 1]
    ),
    fun_description_fr:
      'L’une des deux briques élémentaires qui s’assemblent pour tisser le Kevlar des gilets pare-balles — aussi utilisée dans les teintures capillaires foncées !',
    academic: {
      geometry: 'Benzène para-diaminé plan (D2h)',
      polarity: 'Polaire',
      chemical_family: 'Diamine aromatique / Monomère (Kevlar)',
      bonds_summary: 'Cycle benzénique + 2 groupes –NH₂ en para (1,4)',
      iupac_name: 'Benzène-1,4-diamine',
    },
    reward_na: 3,
    difficulty_tier: 3,
  },
  {
    slug: 'terephthaloyl-chloride',
    name_fr: 'Chlorure de téréphtaloyle',
    name_en: 'Terephthaloyl chloride',
    graph: skeletonWithH(
      ['O', 'C', 'Cl', 'C', 'C', 'C', 'C', 'C', 'O', 'Cl', 'C', 'C'],
      [
        [0, 1], [1, 2], [1, 3], [3, 4], [3, 11], [4, 5], [5, 6], [6, 7],
        [6, 10], [7, 8], [7, 9], [10, 11],
      ],
      [0, 0, 0, 0, 1, 1, 0, 0, 0, 0, 1, 1]
    ),
    fun_description_fr:
      'Le binôme inséparable de la para-phénylènediamine pour polymériser les chaînes ultra-rigides d’aramide du Kevlar, cinq fois plus résistant que l’acier à poids égal !',
    academic: {
      geometry: 'Benzène symétrique + 2 groupes –COCl en para (1,4)',
      polarity: 'Modérément polaire',
      chemical_family: 'Dichlorure d’acyle aromatique / Monomère (Kevlar)',
      bonds_summary: 'Benzène + 2 groupes –C(=O)Cl en para',
      iupac_name: 'Dichlorure de benzène-1,4-dicarbonyle',
    },
    reward_na: 3,
    difficulty_tier: 3,
  },
  {
    slug: 'toluene-2-4-diisocyanate',
    name_fr: 'Toluène-2,4-diisocyanate (TDI)',
    name_en: 'Toluene 2,4-diisocyanate (TDI)',
    graph: skeletonWithH(
      ['C', 'C', 'C', 'C', 'C', 'N', 'C', 'O', 'C', 'C', 'N', 'C', 'O'],
      [
        [0, 1], [1, 2], [1, 9], [2, 3], [3, 4], [4, 5], [4, 8], [5, 6],
        [6, 7], [8, 9], [9, 10], [10, 11], [11, 12],
      ],
      [3, 0, 1, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0]
    ),
    fun_description_fr:
      'Réagit avec les polyols pour faire gonfler en quelques secondes les mousses souples de polyuréthane de nos matelas, sièges auto et panneaux isolants !',
    academic: {
      geometry: 'Toluène plan + 2 groupes isocyanates linéaires –N=C=O',
      polarity: 'Polaire',
      chemical_family: 'Diisocyanate aromatique / Monomère (Polyuréthane)',
      bonds_summary: 'Toluène + 2 groupes –N=C=O (2,4)',
      iupac_name: '2,4-Diisocyanato-1-méthylbenzène',
    },
    reward_na: 5,
    difficulty_tier: 4,
  },
  {
    slug: 'chloroprene',
    name_fr: 'Chloroprène',
    name_en: 'Chloroprene',
    graph: skeletonWithH(['C', 'C', 'C', 'Cl', 'C'], [[0, 1], [1, 2], [2, 3], [2, 4]], [2, 1, 0, 0, 2]),
    fun_description_fr:
      'Un simple atome de chlore à la place du méthyle de l’isoprène : sa polymérisation donne le néoprène, caoutchouc synthétique souple et isolant des combinaisons de plongée !',
    academic: {
      geometry: 'Diène conjugué plan substitué par un chlore',
      polarity: 'Faiblement polaire',
      chemical_family: 'Diène chloré / Monomère (Néoprène)',
      bonds_summary: '2 C=C, 1 C–C, 1 C–Cl et 5 C–H',
      iupac_name: '2-Chlorobuta-1,3-diène',
    },
    reward_na: 3,
    difficulty_tier: 3,
  },
  {
    slug: 'dimethylsilanediol',
    name_fr: 'Diméthylsilanediol',
    name_en: 'Dimethylsilanediol',
    graph: skeletonWithH(['C', 'Si', 'C', 'O', 'O'], [[0, 1], [1, 2], [1, 3], [1, 4]], [3, 0, 3, 1, 1]),
    fun_description_fr:
      'La brique moléculaire qui se condense en longues chaînes –Si–O–Si– pour créer les huiles, joints étanches et moules souples en silicone (PDMS) !',
    academic: {
      geometry: 'Silicium tétraédrique portant 2 méthyles et 2 –OH',
      polarity: 'Polaire',
      chemical_family: 'Silanol / Monomère (Silicone)',
      bonds_summary: '2 Si–C, 2 Si–OH et 6 C–H',
      iupac_name: 'Diméthylsilanediol',
    },
    reward_na: 3,
    difficulty_tier: 3,
  },
  {
    slug: 'vinyl-alcohol',
    name_fr: 'Alcool vinylique (Éthénol)',
    name_en: 'Vinyl alcohol',
    graph: skeletonWithH(['C', 'C', 'O'], [[0, 1], [1, 2]], [2, 1, 1]),
    fun_description_fr:
      'Un énol fugace isomère de l’acétaldéhyde, détecté dans les nuages interstellaires ! Sa répétition en polymère forme l’alcool polyvinylique (PVA) hydrosoluble des capsules de lessive.',
    academic: {
      geometry: 'Planaire autour de C=C–OH',
      polarity: 'Polaire',
      chemical_family: 'Énol / Monomère formel (PVA)',
      bonds_summary: '1 C=C, 1 C–O, 1 O–H et 3 C–H',
      iupac_name: 'Éthénol',
    },
    reward_na: 2,
    difficulty_tier: 2,
  },
  {
    slug: 'n-acetylglucosamine',
    name_fr: 'N-Acétylglucosamine (GlcNAc)',
    name_en: 'N-Acetylglucosamine',
    graph: skeletonWithH(
      ['C', 'C', 'O', 'N', 'C', 'C', 'O', 'O', 'C', 'C', 'O', 'C', 'O', 'C', 'O'],
      [
        [0, 1], [1, 2], [1, 3], [3, 4], [4, 5], [4, 13], [5, 6], [5, 7],
        [7, 8], [8, 9], [8, 11], [9, 10], [11, 12], [11, 13], [13, 14],
      ],
      [3, 0, 0, 1, 1, 1, 1, 0, 1, 2, 1, 1, 1, 1, 1]
    ),
    fun_description_fr:
      'La brique de construction géante du monde vivant : enchaînée, elle forme la chitine des carapaces d’insectes, la paroi des champignons et, avec l’acide glucuronique, notre acide hyaluronique !',
    academic: {
      geometry: 'Cycle glucopyranose chaise + groupe acétamide –NHCOCH₃ en C2',
      polarity: 'Très polaire',
      chemical_family: 'Aminosucre acétylé / Monomère (Chitine)',
      bonds_summary: 'Cycle pyranose + 4 –OH + fonction acétamide',
      iupac_name: 'N-[(2R,3R,4R,5S,6R)-2,4,5-Trihydroxy-6-(hydroxyméthyl)oxan-3-yl]acétamide',
    },
    reward_na: 5,
    difficulty_tier: 4,
  },
  {
    slug: 'indigo',
    name_fr: 'Indigo (Indigotine)',
    name_en: 'Indigo',
    graph: skeletonWithH(
      ['O', 'C', 'N', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'O', 'N', 'C', 'C', 'C', 'C', 'C', 'C'],
      [
        [0, 1], [1, 2], [1, 9], [2, 3], [3, 4], [3, 8], [4, 5], [5, 6],
        [6, 7], [7, 8], [8, 9], [9, 10], [10, 11], [10, 19], [11, 12], [11, 13],
        [13, 14], [14, 15], [14, 19], [15, 16], [16, 17], [17, 18], [18, 19],
      ],
      [0, 0, 1, 0, 1, 1, 1, 1, 0, 0, 0, 0, 0, 1, 0, 1, 1, 1, 1, 0]
    ),
    fun_description_fr:
      'Le pigment bleu roi millénaire des plantes indigotiers qui teinte encore aujourd’hui nos jeans en denim : insoluble dans l’eau, il est réduit en « leuco-indigo » jaune puis réoxydé à l’air !',
    academic: {
      geometry: 'Dimère indole-one parfaitement plan symétrique (C2h)',
      polarity: 'Modérément polaire',
      chemical_family: 'Colorant indigoïde',
      bonds_summary: '2 cycles indolinone conjugués par C=C centrale',
      iupac_name: '2-(3-Oxo-1H-indol-2-ylidène)-1H-indol-3-one',
    },
    reward_na: 5,
    difficulty_tier: 4,
  },
  {
    slug: 'tyrian-purple',
    name_fr: 'Pourpre de Tyr (6,6’-Dibromoindigo)',
    name_en: 'Tyrian purple',
    graph: skeletonWithH(
      ['O', 'C', 'N', 'C', 'C', 'C', 'Br', 'C', 'C', 'C', 'C', 'C', 'C', 'O', 'N', 'C', 'C', 'C', 'Br', 'C', 'C', 'C'],
      [
        [0, 1], [1, 2], [1, 10], [2, 3], [3, 4], [3, 9], [4, 5], [5, 6],
        [5, 7], [7, 8], [8, 9], [9, 10], [10, 11], [11, 12], [11, 21], [12, 13],
        [12, 14], [14, 15], [15, 16], [15, 21], [16, 17], [17, 18], [17, 19], [19, 20],
        [20, 21],
      ],
      [0, 0, 1, 0, 1, 0, 0, 1, 1, 0, 0, 0, 0, 0, 1, 0, 1, 0, 0, 1, 1, 0]
    ),
    fun_description_fr:
      'La teinture impériale de l’Antiquité valant plus que son poids en or (il fallait 10 000 coquillages murex pour 1 gramme !) : chimiquement, c’est simplement de l’indigo avec 2 atomes de brome !',
    academic: {
      geometry: 'Squelette indigo plan + 2 atomes de brome symétriques',
      polarity: 'Modérément polaire',
      chemical_family: 'Colorant indigoïde bromé',
      bonds_summary: 'Indigo + 2 liaisons C–Br (6,6’)',
      iupac_name: '6-Bromo-2-(6-bromo-3-oxo-1H-indol-2-ylidène)-1H-indol-3-one',
    },
    reward_na: 8,
    difficulty_tier: 5,
  },
  {
    slug: 'alizarin',
    name_fr: 'Alizarine (Rouge garance)',
    name_en: 'Alizarin',
    graph: skeletonWithH(
      ['O', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'O', 'C', 'C', 'O', 'C', 'O', 'C', 'C', 'C'],
      [
        [0, 1], [1, 2], [1, 17], [2, 3], [2, 7], [3, 4], [4, 5], [5, 6],
        [6, 7], [7, 8], [8, 9], [8, 10], [10, 11], [10, 17], [11, 12], [11, 13],
        [13, 14], [13, 15], [15, 16], [16, 17],
      ],
      [0, 0, 0, 1, 1, 1, 1, 0, 0, 0, 0, 0, 1, 0, 1, 1, 1, 0]
    ),
    fun_description_fr:
      'Le rouge garance éclatant des anciens pantalons militaires français : en 1869, ce fut le tout premier colorant naturel produit industriellement par synthèse chimique !',
    academic: {
      geometry: 'Tricycle anthraquinone parfaitement plan + 2 –OH adjacents',
      polarity: 'Polaire',
      chemical_family: 'Colorant anthraquinonique',
      bonds_summary: 'Anthraquinone (2 C=O) + 2 groupes –OH en 1,2',
      iupac_name: '1,2-Dihydroxyanthracène-9,10-dione',
    },
    reward_na: 5,
    difficulty_tier: 4,
  },
  {
    slug: 'methylene-blue',
    name_fr: 'Bleu de méthylène',
    name_en: 'Methylene blue',
    formulaOverride: 'C16H18ClN3S',
    is_solution: true,
    graph: skeletonWithH(
      ['C', 'N', 'C', 'C', 'C', 'C', 'C', 'N', 'C', 'C', 'C', 'C', 'N', 'C', 'C', 'C', 'C', 'S', 'C', 'C', 'Cl'],
      [
        [0, 1], [1, 2], [1, 3], [3, 4], [3, 19], [4, 5], [5, 6], [6, 7],
        [6, 18], [7, 8], [8, 9], [8, 16], [9, 10], [10, 11], [11, 12], [11, 15],
        [12, 13], [12, 14], [15, 16], [16, 17], [17, 18], [18, 19],
      ],
      [3, 0, 3, 0, 1, 1, 0, 0, 0, 1, 1, 0, 0, 3, 3, 1, 0, 0, 0, 1, 0]
    ),
    fun_description_fr:
      'Star de l’expérience magique de la « bouteille bleue » (incolore au repos, bleu foncé dès qu’on l’agite avec l’oxygène !) et antidote hospitalier de la méthémoglobinémie !',
    academic: {
      geometry: 'Cation phénothiazinium plan conjugué + contre-ion Cl⁻',
      polarity: 'Ionique (sel organique hydrosoluble)',
      chemical_family: 'Colorant thiazine / Antidote',
      bonds_summary: 'Tricycle phénothiazine + 2 –N(CH₃)₂ + ion chlorure Cl⁻',
      iupac_name: 'Chlorure de 3,7-bis(diméthylamino)phénothiazin-5-ium',
      pharma_note: 'Catalogue hospitalier : antidote de la méthémoglobinémie et colorant chirurgical.',
    },
    reward_na: 8,
    difficulty_tier: 5,
  },
  {
    slug: 'phenolphthalein',
    name_fr: 'Phénolphtaléine',
    name_en: 'Phenolphthalein',
    graph: skeletonWithH(
      ['O', 'C', 'O', 'C', 'C', 'C', 'C', 'C', 'O', 'C', 'C', 'C', 'C', 'C', 'C', 'O', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C'],
      [
        [0, 1], [1, 2], [1, 23], [2, 3], [3, 4], [3, 11], [3, 18], [4, 5],
        [4, 10], [5, 6], [6, 7], [7, 8], [7, 9], [9, 10], [11, 12], [11, 17],
        [12, 13], [13, 14], [14, 15], [14, 16], [16, 17], [18, 19], [18, 23], [19, 20],
        [20, 21], [21, 22], [22, 23],
      ],
      [0, 0, 0, 0, 0, 1, 1, 0, 1, 1, 1, 0, 1, 1, 0, 1, 1, 1, 0, 1, 1, 1, 1, 0]
    ),
    fun_description_fr:
      'L’indicateur coloré acide-base le plus mythique des TP de chimie : limpide et incolore en milieu acide, elle vire instantanément au rose fuchsia éclatant au-dessus de pH 8,2 !',
    academic: {
      geometry: 'Spirolactone phtalide portant 2 cycles phénol',
      polarity: 'Modérément polaire',
      chemical_family: 'Indicateur coloré pH (Phtaléine)',
      bonds_summary: 'Phtalide (benzène + lactone) + 2 phénols',
      iupac_name: '3,3-Bis(4-hydroxyphényl)-2-benzofuran-1(3H)-one',
    },
    reward_na: 8,
    difficulty_tier: 5,
  },
  {
    slug: 'bromothymol-blue',
    name_fr: 'Bleu de bromothymol (BBT)',
    name_en: 'Bromothymol blue',
    graph: skeletonWithH(
      ['C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'O', 'C', 'Br', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'O', 'C', 'Br', 'C', 'C', 'O', 'S', 'O', 'O', 'C', 'C', 'C', 'C', 'C', 'C'],
      [
        [0, 1], [1, 2], [1, 11], [2, 3], [3, 4], [3, 7], [4, 5], [4, 6],
        [7, 8], [7, 9], [9, 10], [9, 11], [11, 12], [12, 13], [12, 25], [12, 34],
        [13, 14], [13, 23], [14, 15], [15, 16], [15, 19], [16, 17], [16, 18], [19, 20],
        [19, 21], [21, 22], [21, 23], [23, 24], [25, 26], [26, 27], [26, 28], [26, 29],
        [29, 30], [29, 34], [30, 31], [31, 32], [32, 33], [33, 34],
      ],
      [3, 0, 1, 0, 1, 3, 3, 0, 1, 0, 0, 0, 0, 0, 1, 0, 1, 3, 3, 0, 1, 0, 0, 0, 3, 0, 0, 0, 0, 0, 1, 1, 1, 1, 0]
    ),
    fun_description_fr:
      'Le caméléon du pH neutre : jaune en milieu acide, vert bouteille à pH 7 et bleu profond en milieu basique — idéal pour visualiser la dissolution du CO₂ expiré dans l’eau !',
    academic: {
      geometry: 'Sultone cyclique portant 2 cycles bromothymol',
      polarity: 'Modérément polaire',
      chemical_family: 'Indicateur coloré pH (Sulfonephtaléine)',
      bonds_summary: 'Cycle sultone (SO₂–O) + 3 benzènes + 2 C–Br + 2 –OH',
      iupac_name: '3’,3’’-Dibromothymolsulfonephtaléine',
    },
    reward_na: 8,
    difficulty_tier: 5,
  },
  {
    slug: 'methyl-orange',
    name_fr: 'Hélianthine (Orange de méthyle)',
    name_en: 'Methyl orange',
    formulaOverride: 'C14H14N3NaO3S',
    graph: skeletonWithH(
      ['C', 'N', 'C', 'C', 'C', 'C', 'C', 'N', 'N', 'C', 'C', 'C', 'C', 'S', 'O', 'O', 'O', 'Na', 'C', 'C', 'C', 'C'],
      [
        [0, 1], [1, 2], [1, 3], [3, 4], [3, 21], [4, 5], [5, 6], [6, 7],
        [6, 20], [7, 8], [8, 9], [9, 10], [9, 19], [10, 11], [11, 12], [12, 13],
        [12, 18], [13, 14], [13, 15], [13, 16], [16, 17], [18, 19], [20, 21],
      ],
      [3, 0, 3, 0, 1, 1, 0, 0, 0, 0, 1, 1, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1]
    ),
    fun_description_fr:
      'Indicateur coloré azoïque incontournable des titrages d’acides forts : rouge framboise en dessous de pH 3,1, jaune soleil au-dessus de pH 4,4 !',
    academic: {
      geometry: 'Système azobenzène conjugué plan + –N(CH₃)₂ + sulfonate de sodium',
      polarity: 'Ionique / Polaire',
      chemical_family: 'Colorant azoïque / Indicateur pH',
      bonds_summary: '2 benzènes reliés par –N=N– + –N(CH₃)₂ + –SO₃Na',
      iupac_name: '4-[[4-(Diméthylamino)phényl]diazenyl]benzènesulfonate de sodium',
    },
    reward_na: 5,
    difficulty_tier: 4,
  },
  {
    slug: 'fluorescein',
    name_fr: 'Fluorescéine',
    name_en: 'Fluorescein',
    graph: skeletonWithH(
      ['O', 'C', 'O', 'C', 'C', 'C', 'C', 'C', 'O', 'C', 'C', 'O', 'C', 'C', 'C', 'O', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C'],
      [
        [0, 1], [1, 2], [1, 24], [2, 3], [3, 4], [3, 18], [3, 19], [4, 5],
        [4, 10], [5, 6], [6, 7], [7, 8], [7, 9], [9, 10], [10, 11], [11, 12],
        [12, 13], [12, 18], [13, 14], [14, 15], [14, 16], [16, 17], [17, 18], [19, 20],
        [19, 24], [20, 21], [21, 22], [22, 23], [23, 24],
      ],
      [0, 0, 0, 0, 0, 1, 1, 0, 1, 1, 0, 0, 0, 1, 0, 1, 1, 1, 0, 0, 1, 1, 1, 1, 0]
    ),
    fun_description_fr:
      'Une pincée suffit à colorer toute une rivière souterraine en vert fluo radioactif pour tracer les courants ! Aussi utilisée en gouttes ophtalmologiques pour détecter les lésions de la cornée.',
    academic: {
      geometry: 'Tricycle xanthène plan perpendiculaire à une spirolactone phtalide',
      polarity: 'Polaire',
      chemical_family: 'Fluorophore / Colorant xanthène',
      bonds_summary: 'Xanthène dihydroxylé + spirolactone benzoïque',
      iupac_name: '3’,6’-Dihydroxyspiro[2-benzofurane-3,9’-xanthène]-1-one',
      pharma_note: 'Catalogue hospitalier : collyre diagnostique et angiographie rétinienne.',
    },
    reward_na: 8,
    difficulty_tier: 5,
  },
  {
    slug: 'rhodamine-b',
    name_fr: 'Rhodamine B',
    name_en: 'Rhodamine B',
    formulaOverride: 'C28H31ClN2O3',
    is_solution: true,
    graph: skeletonWithH(
      ['C', 'C', 'N', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'O', 'C', 'C', 'C', 'N', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'O', 'O', 'Cl'],
      [
        [0, 1], [1, 2], [2, 3], [2, 5], [3, 4], [5, 6], [5, 10], [6, 7],
        [7, 8], [8, 9], [8, 23], [9, 10], [9, 11], [11, 12], [12, 13], [12, 22],
        [13, 14], [14, 15], [14, 20], [15, 16], [15, 18], [16, 17], [18, 19], [20, 21],
        [21, 22], [22, 23], [23, 24], [24, 25], [24, 29], [25, 26], [26, 27], [27, 28],
        [28, 29], [29, 30], [30, 31], [30, 32],
      ],
      [3, 2, 0, 2, 3, 0, 1, 1, 0, 0, 1, 0, 0, 1, 0, 0, 2, 3, 2, 3, 1, 1, 0, 0, 0, 1, 1, 1, 1, 0, 0, 0, 1, 0]
    ),
    fun_description_fr:
      'Colorant fluorescent rose-magenta surpuissant utilisé dans les lasers à colorant accordables, la microscopie de fluorescence et le traçage hydrologique !',
    academic: {
      geometry: 'Cation xanthylium diéthylaminé + acide benzoïque perpendiculaire + Cl⁻',
      polarity: 'Ionique / Amphiphile',
      chemical_family: 'Fluorophore (Rhodamine)',
      bonds_summary: 'Xanthylium + 2 –N(C₂H₅)₂ + benzène–COOH + Cl⁻',
      iupac_name: 'Chlorure de [9-(2-carboxyphényl)-6-(diéthylamino)xanthén-3-ylidène]-diéthylazanium',
    },
    reward_na: 8,
    difficulty_tier: 5,
  },
  {
    slug: 'eosin-y',
    name_fr: 'Éosine Y (Éosine aqueuse)',
    name_en: 'Eosin Y',
    formulaOverride: 'C20H6Br4Na2O5',
    graph: skeletonWithH(
      ['O', 'C', 'O', 'Na', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'Br', 'C', 'O', 'C', 'Br', 'C', 'O', 'C', 'C', 'Br', 'C', 'O', 'Na', 'C', 'Br', 'C', 'C'],
      [
        [0, 1], [1, 2], [1, 4], [2, 3], [4, 5], [4, 9], [5, 6], [6, 7],
        [7, 8], [8, 9], [9, 10], [10, 11], [10, 30], [11, 12], [11, 19], [12, 13],
        [13, 14], [13, 15], [15, 16], [15, 17], [17, 18], [17, 19], [19, 20], [20, 21],
        [21, 22], [21, 30], [22, 23], [22, 24], [24, 25], [24, 27], [25, 26], [27, 28],
        [27, 29], [29, 30],
      ],
      [0, 0, 0, 0, 0, 1, 1, 1, 1, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0]
    ),
    fun_description_fr:
      'La célèbre solution rouge-orangée des trousses à pharmacie pour assécher la peau (et le colorant rose qui teinte le cytoplasme des cellules en biologie H&E) : c’est une fluorescéine tétrabromée !',
    academic: {
      geometry: 'Xanthénone tétrabromée plane + benzoate disodique perpendiculaire',
      polarity: 'Ionique (sel disodique hydrosoluble)',
      chemical_family: 'Colorant xanthène bromé / Antiseptique',
      bonds_summary: 'Squelette fluorescéine + 4 C–Br + 2 Na',
      iupac_name: 'Sel disodique de 2’,4’,5’,7’-tétrabromofluorescéine',
      pharma_note: 'Colorant asséchant cutané (érythème fessier) et histologie médicale.',
    },
    reward_na: 8,
    difficulty_tier: 5,
  },
  {
    slug: 'crystal-violet',
    name_fr: 'Violet de gentiane (Cristal violet)',
    name_en: 'Crystal violet',
    formulaOverride: 'C25H30ClN3',
    is_solution: true,
    graph: skeletonWithH(
      ['C', 'N', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'N', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'N', 'C', 'C', 'C', 'C', 'C', 'C', 'Cl'],
      [
        [0, 1], [1, 2], [1, 3], [3, 4], [3, 27], [4, 5], [5, 6], [6, 7],
        [6, 26], [7, 8], [7, 17], [8, 9], [8, 16], [9, 10], [10, 11], [11, 12],
        [11, 15], [12, 13], [12, 14], [15, 16], [17, 18], [17, 25], [18, 19], [19, 20],
        [20, 21], [20, 24], [21, 22], [21, 23], [24, 25], [26, 27],
      ],
      [3, 0, 3, 0, 1, 1, 0, 0, 0, 1, 1, 0, 0, 3, 3, 1, 1, 0, 1, 1, 0, 0, 3, 3, 1, 1, 1, 1, 0]
    ),
    fun_description_fr:
      'Le colorant violet intense qui distingue les bactéries Gram+ des Gram− lors de la coloration de Gram en microbiologie !',
    academic: {
      geometry: 'Hélice symétrique à 3 noyaux diméthylaniline sur un C central + Cl⁻',
      polarity: 'Ionique (sel hydrosoluble)',
      chemical_family: 'Colorant triarylméthane',
      bonds_summary: '3 cycles benzéniques + 3 –N(CH₃)₂ conjugués + Cl⁻',
      iupac_name: 'Chlorure de tris[4-(diméthylamino)phényl]méthylium',
    },
    reward_na: 8,
    difficulty_tier: 5,
  },
  {
    slug: 'malachite-green',
    name_fr: 'Vert de malachite',
    name_en: 'Malachite green',
    formulaOverride: 'C23H25ClN2',
    is_solution: true,
    graph: skeletonWithH(
      ['C', 'N', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'N', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'Cl'],
      [
        [0, 1], [1, 2], [1, 3], [3, 4], [3, 24], [4, 5], [5, 6], [6, 7],
        [6, 23], [7, 8], [7, 17], [8, 9], [8, 16], [9, 10], [10, 11], [11, 12],
        [11, 15], [12, 13], [12, 14], [15, 16], [17, 18], [17, 22], [18, 19], [19, 20],
        [20, 21], [21, 22], [23, 24],
      ],
      [3, 0, 3, 0, 1, 1, 0, 0, 0, 1, 1, 0, 0, 3, 3, 1, 1, 0, 1, 1, 1, 1, 1, 1, 1, 0]
    ),
    fun_description_fr:
      'Aucun lien chimique avec le minéral de cuivre ! Ce colorant organique vert émeraude (un cristal violet avec un groupe –NMe₂ en moins) teint la soie et traite les aquariums.',
    academic: {
      geometry: 'Hélice triarylméthane (2 diméthylanilines + 1 phényle) + Cl⁻',
      polarity: 'Ionique (sel hydrosoluble)',
      chemical_family: 'Colorant triarylméthane',
      bonds_summary: '3 benzènes conjugués + 2 –N(CH₃)₂ + Cl⁻',
      iupac_name: 'Chlorure de [4-[[4-(diméthylamino)phényl]-phénylméthylidène]cyclohexa-2,5-dién-1-ylidène]-diméthylazanium',
    },
    reward_na: 8,
    difficulty_tier: 5,
  },
  {
    slug: 'congo-red',
    name_fr: 'Rouge Congo',
    name_en: 'Congo red',
    formulaOverride: 'C32H22N6Na2O6S2',
    graph: skeletonWithH(
      ['N', 'C', 'C', 'N', 'N', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'N', 'N', 'C', 'C', 'N', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'S', 'O', 'O', 'O', 'Na', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'S', 'O', 'O', 'O', 'Na', 'C', 'C', 'C', 'C', 'C', 'C'],
      [
        [0, 1], [1, 2], [1, 47], [2, 3], [2, 35], [3, 4], [4, 5], [5, 6],
        [5, 34], [6, 7], [7, 8], [8, 9], [8, 33], [9, 10], [9, 32], [10, 11],
        [11, 12], [12, 13], [12, 31], [13, 14], [14, 15], [15, 16], [15, 30], [16, 17],
        [16, 18], [18, 19], [18, 23], [19, 20], [20, 21], [21, 22], [22, 23], [23, 24],
        [24, 25], [24, 30], [25, 26], [25, 27], [25, 28], [28, 29], [31, 32], [33, 34],
        [35, 36], [36, 37], [36, 42], [37, 38], [37, 39], [37, 40], [40, 41], [42, 43],
        [42, 47], [43, 44], [44, 45], [45, 46], [46, 47],
      ],
      [2, 0, 0, 0, 0, 0, 1, 1, 0, 0, 1, 1, 0, 0, 0, 0, 0, 2, 0, 1, 1, 1, 1, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 1, 1, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 0]
    ),
    fun_description_fr:
      'Un long colorant diazoïque symétrique qui vire du rouge au bleu-violet en milieu acide et s’aligne sur les fibrilles amyloïdes pour diagnostiquer l’amylose au microscope !',
    academic: {
      geometry: 'Biphényle central prolongé symétriquement par 2 naphtylamines azoïques',
      polarity: 'Ionique (sel disodique)',
      chemical_family: 'Colorant diazoïque / Indicateur pH',
      bonds_summary: 'Biphényle + 2 ponts –N=N– + 2 naphtalènes aminosulfonés + 2 Na',
      iupac_name: '3,3’-(Biphényl-4,4’-diyldidiazenediyl)bis(4-aminonaphtalène-1-sulfonate) de disodium',
    },
    reward_na: 8,
    difficulty_tier: 5,
  },
  {
    slug: 'tartrazine',
    name_fr: 'Tartrazine (E102)',
    name_en: 'Tartrazine',
    formulaOverride: 'C16H9N4Na3O9S2',
    graph: skeletonWithH(
      ['O', 'C', 'O', 'Na', 'C', 'N', 'N', 'C', 'C', 'C', 'C', 'S', 'O', 'O', 'O', 'Na', 'C', 'C', 'C', 'O', 'C', 'N', 'N', 'C', 'C', 'C', 'C', 'S', 'O', 'O', 'O', 'Na', 'C', 'C'],
      [
        [0, 1], [1, 2], [1, 4], [2, 3], [4, 5], [4, 20], [5, 6], [6, 7],
        [6, 18], [7, 8], [7, 17], [8, 9], [9, 10], [10, 11], [10, 16], [11, 12],
        [11, 13], [11, 14], [14, 15], [16, 17], [18, 19], [18, 20], [20, 21], [21, 22],
        [22, 23], [23, 24], [23, 33], [24, 25], [25, 26], [26, 27], [26, 32], [27, 28],
        [27, 29], [27, 30], [30, 31], [32, 33],
      ],
      [0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 0, 0, 0, 0, 0, 0, 1, 1, 0, 1, 0, 0, 0, 0, 1, 1, 0, 0, 0, 0, 0, 0, 1, 1]
    ),
    fun_description_fr:
      'Le colorant alimentaire jaune citron vif E102 des bonbons, sirops et sodas : une pyrazolone azoïque rendue ultra-soluble par trois fonctions sels de sodium.',
    academic: {
      geometry: 'Pyrazolone + 2 benzènes sulfonés reliés par –N=N– + 3 Na',
      polarity: 'Ionique (sel trisodique hydrosoluble)',
      chemical_family: 'Colorant azoïque alimentaire (E102)',
      bonds_summary: 'Pyrazole + 2 benzènes + –N=N– + 2 –SO₃Na + –COONa',
      iupac_name: '5-Hydroxy-1-(4-sulfonatophényl)-4-[(4-sulfonatophényl)diazenyl]pyrazole-3-carboxylate de trisodium',
    },
    reward_na: 8,
    difficulty_tier: 5,
  },
  {
    slug: 'carminic-acid',
    name_fr: 'Acide carminique (Carmin / E120)',
    name_en: 'Carminic acid',
    graph: skeletonWithH(
      ['C', 'C', 'C', 'C', 'O', 'O', 'C', 'O', 'C', 'C', 'C', 'O', 'C', 'O', 'C', 'C', 'O', 'C', 'C', 'O', 'C', 'C', 'O', 'C', 'O', 'C', 'O', 'C', 'O', 'C', 'O', 'C', 'C', 'C', 'O'],
      [
        [0, 1], [1, 2], [1, 10], [2, 3], [2, 6], [3, 4], [3, 5], [6, 7],
        [6, 8], [8, 9], [8, 33], [9, 10], [9, 12], [10, 11], [12, 13], [12, 14],
        [14, 15], [14, 32], [15, 16], [15, 17], [17, 18], [17, 29], [18, 19], [18, 27],
        [19, 20], [20, 21], [20, 23], [21, 22], [23, 24], [23, 25], [25, 26], [25, 27],
        [27, 28], [29, 30], [29, 31], [31, 32], [32, 33], [33, 34],
      ],
      [3, 0, 0, 0, 0, 1, 0, 1, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 1, 0, 1, 2, 1, 1, 1, 1, 1, 1, 1, 0, 1, 1, 0, 0, 0]
    ),
    fun_description_fr:
      'Le célèbre colorant rouge cramoisi E120 produit par la cochenille des cactus d’Amérique centrale pour repousser les fourmis — utilisé en confiserie, cosmétiques et peinture !',
    academic: {
      geometry: 'Anthraquinone plane tétrahydroxylée + C-glucoside latéral + –COOH',
      polarity: 'Très polaire',
      chemical_family: 'Colorant anthraquinonique naturel (E120)',
      bonds_summary: 'Anthraquinone + cycle glucose lié C–C + –COOH + 8 –OH',
      iupac_name: 'Acide 7-α-D-glucopyranosyl-9,10-dihydro-3,5,6,8-tétrahydroxy-1-méthyl-9,10-dioxoanthracène-2-carboxylique',
    },
    reward_na: 8,
    difficulty_tier: 5,
  },
  {
    slug: 'copper-phthalocyanine',
    name_fr: 'Phtalocyanine de cuivre (Bleu phtalo)',
    name_en: 'Copper phthalocyanine',
    formulaOverride: 'C32H16CuN8',
    graph: skeletonWithH(
      ['C', 'C', 'C', 'C', 'C', 'C', 'C', 'N', 'C', 'N', 'C', 'N', 'C', 'N', 'C', 'N', 'C', 'N', 'C', 'N', 'C', 'N', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'Cu'],
      [
        [0, 1], [0, 5], [1, 2], [2, 3], [3, 4], [3, 20], [4, 5], [4, 6],
        [6, 7], [6, 21], [7, 8], [8, 9], [8, 39], [9, 10], [9, 40], [10, 11],
        [10, 34], [11, 12], [12, 13], [12, 33], [13, 14], [14, 15], [14, 28], [15, 16],
        [16, 17], [16, 27], [17, 18], [17, 40], [18, 19], [18, 22], [19, 20], [20, 21],
        [22, 23], [22, 27], [23, 24], [24, 25], [25, 26], [26, 27], [28, 29], [28, 33],
        [29, 30], [30, 31], [31, 32], [32, 33], [34, 35], [34, 39], [35, 36], [36, 37],
        [37, 38], [38, 39],
      ],
      [1, 1, 1, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 0, 0, 1, 1, 1, 1, 0, 0, 1, 1, 1, 1, 0, 0]
    ),
    fun_description_fr:
      'Le « bleu phtalo » synthétique ultra-stable et lumineux de presque toutes les encres d’imprimante cyan, peintures automobiles et billets de banque : un macrocycle cousin de la chlorophylle !',
    academic: {
      geometry: 'Macrocycle tétraazaporphyrine parfaitement plan centré sur Cu(II)',
      polarity: 'Apolaire (pigment insoluble)',
      chemical_family: 'Pigment organométallique (Phtalocyanine)',
      bonds_summary: '4 isoindoles pontés par 4 azotes autour d’un centre Cu',
      iupac_name: 'Phtalocyanine de cuivre(II)',
    },
    reward_na: 8,
    difficulty_tier: 5,
  },
  {
    slug: 'luminol',
    name_fr: 'Luminol',
    name_en: 'Luminol',
    graph: skeletonWithH(
      ['N', 'C', 'C', 'C', 'C', 'C', 'C', 'O', 'N', 'N', 'C', 'O', 'C'],
      [
        [0, 1], [1, 2], [1, 12], [2, 3], [3, 4], [4, 5], [5, 6], [5, 12],
        [6, 7], [6, 8], [8, 9], [9, 10], [10, 11], [10, 12],
      ],
      [2, 0, 1, 1, 1, 0, 0, 0, 1, 1, 0, 0, 0]
    ),
    fun_description_fr:
      'La star de la police scientifique ! Au contact du fer contenu dans une trace invisible de sang et d’eau oxygénée, il émet une spectaculaire lueur bleu électrique (chimiluminescence) !',
    academic: {
      geometry: 'Bicyclique phtalhydrazide aromatique plan + –NH₂',
      polarity: 'Polaire',
      chemical_family: 'Hydrazide cyclique / Chimiluminescent',
      bonds_summary: 'Benzène fusionné à un cycle –CO–NH–NH–CO– + –NH₂',
      iupac_name: '5-Amino-2,3-dihydrophtalazine-1,4-dione',
    },
    reward_na: 5,
    difficulty_tier: 4,
  },
  {
    slug: 'aspartame',
    name_fr: 'Aspartame (E951)',
    name_en: 'Aspartame',
    graph: skeletonWithH(
      ['C', 'O', 'C', 'O', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'N', 'C', 'O', 'C', 'N', 'C', 'C', 'O', 'O'],
      [
        [0, 1], [1, 2], [2, 3], [2, 4], [4, 5], [4, 12], [5, 6], [6, 7],
        [6, 11], [7, 8], [8, 9], [9, 10], [10, 11], [12, 13], [13, 14], [13, 15],
        [15, 16], [15, 17], [17, 18], [18, 19], [18, 20],
      ],
      [3, 0, 0, 0, 1, 2, 0, 1, 1, 1, 1, 1, 1, 0, 0, 1, 2, 2, 0, 0, 1]
    ),
    fun_description_fr:
      'Découvert par hasard en 1965 quand un chimiste s’est léché le doigt au labo ! Un simple dipeptide (acide aspartique + phénylalanine méthylée) 200 fois plus sucré que le sucre.',
    academic: {
      geometry: 'Dipeptide chiral (Asp–Phe–OMe) + cycle benzénique',
      polarity: 'Très polaire (zwitterion)',
      chemical_family: 'Dipeptide / Édulcorant intense (E951)',
      bonds_summary: 'Benzène + liaison peptidique + –NH₂ + –COOH + –COOCH₃',
      iupac_name: '(3S)-3-Amino-4-[[(2S)-1-méthoxy-1-oxo-3-phénylpropan-2-yl]amino]-4-oxobutanoate',
    },
    reward_na: 5,
    difficulty_tier: 4,
  },
  {
    slug: 'saccharin',
    name_fr: 'Saccharine (E954)',
    name_en: 'Saccharin',
    graph: skeletonWithH(
      ['O', 'C', 'N', 'S', 'O', 'O', 'C', 'C', 'C', 'C', 'C', 'C'],
      [
        [0, 1], [1, 2], [1, 11], [2, 3], [3, 4], [3, 5], [3, 6], [6, 7],
        [6, 11], [7, 8], [8, 9], [9, 10], [10, 11],
      ],
      [0, 0, 1, 0, 0, 0, 0, 1, 1, 1, 1, 0]
    ),
    fun_description_fr:
      'Le tout premier édulcorant artificiel de l’histoire (découvert accidentellement en 1879 en oubliant de se laver les mains avant le dîner !) : 300 à 400 fois plus sucré que le sucre.',
    academic: {
      geometry: 'Bicyclique benzisothiazolone-dioxyde quasi plan',
      polarity: 'Polaire (acide faible)',
      chemical_family: 'Sulfimide cyclique / Édulcorant (E954)',
      bonds_summary: 'Benzène fusionné à un cycle –CO–NH–SO₂–',
      iupac_name: '1,1-Dioxo-1,2-benzothiazol-3-one',
    },
    reward_na: 5,
    difficulty_tier: 4,
  },
  {
    slug: 'sucralose',
    name_fr: 'Sucralose (E955)',
    name_en: 'Sucralose',
    graph: skeletonWithH(
      ['O', 'C', 'C', 'O', 'C', 'O', 'C', 'C', 'Cl', 'O', 'C', 'C', 'Cl', 'C', 'O', 'C', 'O', 'C', 'O', 'C', 'O', 'C', 'Cl'],
      [
        [0, 1], [1, 2], [2, 3], [2, 21], [3, 4], [4, 5], [4, 17], [5, 6],
        [6, 7], [6, 9], [6, 15], [7, 8], [9, 10], [10, 11], [10, 13], [11, 12],
        [13, 14], [13, 15], [15, 16], [17, 18], [17, 19], [19, 20], [19, 21], [21, 22],
      ],
      [1, 2, 1, 0, 1, 0, 0, 2, 0, 0, 1, 2, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0]
    ),
    fun_description_fr:
      'Prenez du saccharose ordinaire et remplacez trois groupes –OH par trois atomes de chlore : il devient 600 fois plus sucré, résiste à la cuisson et traverse le corps sans être digéré !',
    academic: {
      geometry: 'Disaccharide pyranose–furanose trichloré',
      polarity: 'Très polaire',
      chemical_family: 'Disaccharide chloré / Édulcorant (E955)',
      bonds_summary: 'Squelette saccharose + 3 C–Cl + 5 –OH',
      iupac_name: '1,6-Dichloro-1,6-didésoxy-β-D-fructofuranosyl 4-chloro-4-désoxy-α-D-galactopyranoside',
    },
    reward_na: 8,
    difficulty_tier: 5,
  },
  {
    slug: 'acesulfame-k',
    name_fr: 'Acésulfame K (E950)',
    name_en: 'Acesulfame potassium',
    formulaOverride: 'C4H4KNO4S',
    graph: skeletonWithH(
      ['C', 'C', 'C', 'C', 'O', 'N', 'K', 'S', 'O', 'O', 'O'],
      [
        [0, 1], [1, 2], [1, 10], [2, 3], [3, 4], [3, 5], [5, 6], [5, 7],
        [7, 8], [7, 9], [7, 10],
      ],
      [3, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0]
    ),
    fun_description_fr:
      'Un petit hétérocycle soufré-azoté 200 fois plus sucré que le sucre, souvent marié à l’aspartame dans les sodas « zéro » car leurs arrière-goûts se masquent mutuellement !',
    academic: {
      geometry: 'Cycle oxathiazinone-dioxyde à 6 chaînons + cation K⁺',
      polarity: 'Ionique (très soluble)',
      chemical_family: 'Sel organique / Édulcorant (E950)',
      bonds_summary: 'Cycle 6 (C, O, S=O, N–K, C=O) + méthyle',
      iupac_name: '6-Méthyl-2,2,4-trioxooxathiazin-3-ide de potassium',
    },
    reward_na: 5,
    difficulty_tier: 4,
  },
  {
    slug: 'sodium-cyclamate',
    name_fr: 'Cyclamate de sodium (E952)',
    name_en: 'Sodium cyclamate',
    formulaOverride: 'C6H12NNaO3S',
    graph: skeletonWithH(
      ['O', 'S', 'O', 'O', 'Na', 'N', 'C', 'C', 'C', 'C', 'C', 'C'],
      [
        [0, 1], [1, 2], [1, 3], [1, 5], [3, 4], [5, 6], [6, 7], [6, 11],
        [7, 8], [8, 9], [9, 10], [10, 11],
      ],
      [0, 0, 0, 0, 0, 1, 1, 2, 2, 2, 2, 2]
    ),
    fun_description_fr:
      'Découvert en 1937 par un doctorant ayant posé sa cigarette sur la paillasse ! Ce dérivé de cyclohexane sulfamidé est 30 à 50 fois plus sucré que le saccharose.',
    academic: {
      geometry: 'Cycle cyclohexane chaise + groupe sulfamate de sodium –NHSO₃Na',
      polarity: 'Ionique / Polaire',
      chemical_family: 'Sulfamate / Édulcorant (E952)',
      bonds_summary: 'Cyclohexane + –NH–SO₂–ONa',
      iupac_name: 'N-Cyclohexylsulfamate de sodium',
    },
    reward_na: 5,
    difficulty_tier: 4,
  },
  {
    slug: 'msg',
    name_fr: 'Glutamate monosodique (MSG / E621)',
    name_en: 'Monosodium glutamate (MSG)',
    formulaOverride: 'C5H8NNaO4',
    graph: skeletonWithH(
      ['N', 'C', 'C', 'C', 'C', 'O', 'O', 'C', 'O', 'O', 'Na'],
      [[0, 1], [1, 2], [1, 7], [2, 3], [3, 4], [4, 5], [4, 6], [7, 8], [7, 9], [9, 10]],
      [2, 1, 2, 2, 0, 0, 1, 0, 0, 0, 0]
    ),
    fun_description_fr:
      'Isolé du bouillon d’algue kombu en 1908 par Kikunae Ikeda : le sel sodique de l’acide glutamique qui a révélé la 5e saveur fondamentale, l’umami (« délicieux » en japonais) !',
    academic: {
      geometry: 'Acide glutamique chiral + sel de sodium',
      polarity: 'Ionique (très hydrosoluble)',
      chemical_family: 'Sel d’acide aminé / Exhausteur de goût (E621)',
      bonds_summary: '4 C–C, 1 –NH₂, 1 –COOH, 1 –COONa',
      iupac_name: '(2S)-2-Amino-5-hydroxy-5-oxopentanoate de sodium',
    },
    reward_na: 5,
    difficulty_tier: 4,
  },
  {
    slug: 'sodium-benzoate',
    name_fr: 'Benzoate de sodium (E211)',
    name_en: 'Sodium benzoate',
    formulaOverride: 'C7H5NaO2',
    graph: skeletonWithH(
      ['O', 'C', 'O', 'Na', 'C', 'C', 'C', 'C', 'C', 'C'],
      [[0, 1], [1, 2], [1, 4], [2, 3], [4, 5], [4, 9], [5, 6], [6, 7], [7, 8], [8, 9]],
      [0, 0, 0, 0, 0, 1, 1, 1, 1, 1]
    ),
    fun_description_fr:
      'Conservateur antimicrobien E211 omniprésent dans les boissons acides et sauces ; aussi utilisé à l’hôpital contre certaines maladies métaboliques pour piéger l’excès d’ammoniac !',
    academic: {
      geometry: 'Cycle benzénique plan + carboxylate de sodium',
      polarity: 'Ionique (hydrosoluble)',
      chemical_family: 'Sel d’acide aromatique / Conservateur (E211)',
      bonds_summary: 'Benzène + –C(=O)O–Na',
      iupac_name: 'Benzoate de sodium',
      pharma_note: 'Catalogue hospitalier : traitement d’urgence des hyperammoniémies.',
    },
    reward_na: 3,
    difficulty_tier: 3,
  },
  {
    slug: 'potassium-sorbate',
    name_fr: 'Sorbate de potassium (E202)',
    name_en: 'Potassium sorbate',
    formulaOverride: 'C6H7KO2',
    graph: skeletonWithH(
      ['C', 'C', 'C', 'C', 'C', 'C', 'O', 'O', 'K'],
      [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [5, 7], [7, 8]],
      [3, 1, 1, 1, 1, 0, 0, 0, 0]
    ),
    fun_description_fr:
      'Inspiré des baies du sorbier des oiseleurs, ce sel à deux doubles liaisons conjuguées empêche levures et moisissures de proliférer dans les fromages, vins et pâtisseries !',
    academic: {
      geometry: 'Chaîne diénoïque trans–trans plane + K⁺',
      polarity: 'Ionique (hydrosoluble)',
      chemical_family: 'Sel d’acide gras insaturé / Conservateur (E202)',
      bonds_summary: '2 C=C conjuguées, 3 C–C, 1 –COOK',
      iupac_name: '(2E,4E)-Hexa-2,4-diénoate de potassium',
    },
    reward_na: 3,
    difficulty_tier: 3,
  },
  {
    slug: 'maltol',
    name_fr: 'Maltol (E636)',
    name_en: 'Maltol',
    graph: skeletonWithH(
      ['C', 'C', 'O', 'C', 'C', 'C', 'O', 'C', 'O'],
      [[0, 1], [1, 2], [1, 7], [2, 3], [3, 4], [4, 5], [5, 6], [5, 7], [7, 8]],
      [3, 0, 0, 1, 1, 0, 0, 0, 1]
    ),
    fun_description_fr:
      'Le délicieux parfum de pain chaud, de malt torréfié et de barbe à papa qui se forme lors de la cuisson des sucres !',
    academic: {
      geometry: 'Cycle 4-pyrone aromatique plan + –OH + –CH₃',
      polarity: 'Polaire',
      chemical_family: 'Pyrone / Arôme (E636)',
      bonds_summary: 'Cycle pyrone (5 C + 1 O) + C=O + –OH + –CH₃',
      iupac_name: '3-Hydroxy-2-méthyl-4H-pyran-4-one',
    },
    reward_na: 3,
    difficulty_tier: 3,
  },
  {
    slug: 'ethyl-maltol',
    name_fr: 'Éthylmaltol (E637)',
    name_en: 'Ethyl maltol',
    graph: skeletonWithH(
      ['C', 'C', 'C', 'O', 'C', 'C', 'C', 'O', 'C', 'O'],
      [[0, 1], [1, 2], [2, 3], [2, 8], [3, 4], [4, 5], [5, 6], [6, 7], [6, 8], [8, 9]],
      [3, 2, 0, 0, 1, 1, 0, 0, 0, 1]
    ),
    fun_description_fr:
      'Remplacez le méthyle du maltol par un éthyle et son odeur sucrée de caramel et de barbe à papa devient 4 à 6 fois plus puissante ! Star des parfums gourmands.',
    academic: {
      geometry: 'Cycle 4-pyrone plan + –OH + chaîne éthyle',
      polarity: 'Polaire',
      chemical_family: 'Pyrone / Arôme (E637)',
      bonds_summary: 'Cycle pyrone + C=O + –OH + –CH₂CH₃',
      iupac_name: '2-Éthyl-3-hydroxy-4H-pyran-4-one',
    },
    reward_na: 3,
    difficulty_tier: 3,
  },
  {
    slug: 'muscone',
    name_fr: 'Muscone',
    name_en: 'Muscone',
    graph: skeletonWithH(
      ['C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'O', 'C'],
      [
        [0, 1], [1, 2], [1, 16], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7],
        [7, 8], [8, 9], [9, 10], [10, 11], [11, 12], [12, 13], [13, 14], [14, 15],
        [14, 16],
      ],
      [3, 1, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 0, 0, 2]
    ),
    fun_description_fr:
      'L’âme olfactive du musc naturel : un grand anneau macrocyclique à 15 carbones dont la découverte par Léopold Ruzicka (Prix Nobel 1939) a prouvé que les grands cycles sont stables !',
    academic: {
      geometry: 'Macrocycle cétone à 15 carbones + méthyle chiral en C3',
      polarity: 'Lipophile',
      chemical_family: 'Cétone macrocyclique / Parfum',
      bonds_summary: '15 C–C cycliques + 1 –CH₃ + 1 C=O',
      iupac_name: '(3R)-3-Méthylcyclopentadécan-1-one',
    },
    reward_na: 8,
    difficulty_tier: 5,
  },
  {
    slug: 'beta-ionone',
    name_fr: 'Bêta-ionone',
    name_en: 'Beta-ionone',
    graph: skeletonWithH(
      ['C', 'C', 'O', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C'],
      [
        [0, 1], [1, 2], [1, 3], [3, 4], [4, 5], [5, 6], [5, 11], [6, 7],
        [6, 8], [8, 9], [9, 10], [10, 11], [11, 12], [11, 13],
      ],
      [3, 0, 0, 1, 1, 0, 0, 3, 2, 2, 2, 0, 3, 3]
    ),
    fun_description_fr:
      'Issue de la coupure du bêta-carotène : c’est le parfum poudré de la violette et de la framboise, qui a la particularité d’endormir temporairement nos récepteurs olfactifs après quelques secondes !',
    academic: {
      geometry: 'Cycle triméthylcyclohexène + chaîne buténone conjuguée',
      polarity: 'Lipophile',
      chemical_family: 'Cétone nor-isoprénoïde / Parfum',
      bonds_summary: 'Cycle 6 C + 2 C=C conjuguées + C=O + 3 méthyles',
      iupac_name: '(3E)-4-(2,6,6-Triméthylcyclohex-1-én-1-yl)but-3-én-2-one',
    },
    reward_na: 5,
    difficulty_tier: 4,
  },
  {
    slug: 'jasmone',
    name_fr: 'Jasmone (cis-Jasmone)',
    name_en: 'Jasmone',
    graph: skeletonWithH(
      ['C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'O'],
      [
        [0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [5, 10], [6, 7],
        [6, 8], [8, 9], [9, 10], [10, 11],
      ],
      [3, 2, 1, 1, 2, 0, 0, 3, 2, 2, 0, 0]
    ),
    fun_description_fr:
      'Extrait de la fleur de jasmin et utilisé par les plantes comme signal aérien d’alerte lorsqu’elles sont attaquées par des chenilles !',
    academic: {
      geometry: 'Cycle cyclopenténone plan + chaîne pentényle',
      polarity: 'Modérément lipophile',
      chemical_family: 'Cétone cyclique / Parfum & Signal végétal',
      bonds_summary: 'Cyclopenténone + méthyle + chaîne C5 insaturée',
      iupac_name: '3-Méthyl-2-[(2Z)-pent-2-ényl]cyclopent-2-én-1-one',
    },
    reward_na: 5,
    difficulty_tier: 4,
  },
  {
    slug: 'ambroxide',
    name_fr: 'Ambroxide (Ambroxan)',
    name_en: 'Ambroxide',
    graph: skeletonWithH(
      ['C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'O', 'C', 'C', 'C'],
      [
        [0, 1], [1, 2], [1, 3], [1, 8], [3, 4], [4, 5], [5, 6], [6, 7],
        [6, 8], [6, 16], [8, 9], [9, 10], [10, 11], [11, 12], [11, 13], [11, 16],
        [13, 14], [14, 15], [15, 16],
      ],
      [3, 0, 3, 2, 2, 2, 0, 3, 1, 2, 2, 0, 3, 0, 2, 2, 1]
    ),
    fun_description_fr:
      'La note ambrée boisée moderne de la haute parfumerie : synthétisée à partir de la sauge sclarée, elle remplace avantageusement le rarissime ambre gris des cachalots !',
    academic: {
      geometry: 'Tricycle naphtofurane saturé rigide (6–6–5) + 4 méthyles',
      polarity: 'Lipophile',
      chemical_family: 'Éther terpénoïde tricyclique / Parfum',
      bonds_summary: '3 cycles fusionnés (décaline + tétrahydrofuranne) + 4 –CH₃',
      iupac_name: '3a,6,6,9a-Tétraméthyldodécahydronaphto[2,1-b]furane',
    },
    reward_na: 5,
    difficulty_tier: 4,
  },
  {
    slug: 'ddt',
    name_fr: 'DDT (Dichlorodiphényltrichloroéthane)',
    name_en: 'DDT',
    graph: skeletonWithH(
      ['Cl', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'Cl', 'C', 'C', 'C', 'Cl', 'Cl', 'Cl', 'C', 'C'],
      [
        [0, 1], [1, 2], [1, 18], [2, 3], [3, 4], [4, 5], [4, 17], [5, 6],
        [5, 13], [6, 7], [6, 12], [7, 8], [8, 9], [9, 10], [9, 11], [11, 12],
        [13, 14], [13, 15], [13, 16], [17, 18],
      ],
      [0, 0, 1, 1, 0, 1, 0, 1, 1, 0, 0, 1, 1, 0, 0, 0, 0, 1, 1]
    ),
    fun_description_fr:
      'A valu le prix Nobel de médecine 1948 à Paul Müller pour avoir combattu le typhus et le paludisme, avant d’être banni mondialement après « Printemps silencieux » (1962) à cause de sa bioaccumulation !',
    academic: {
      geometry: 'Carbone central portant 2 chlorophényles et un groupe –CCl₃',
      polarity: 'Très lipophile (persistant)',
      chemical_family: 'Insecticide organochloré (POP)',
      bonds_summary: '2 benzènes chlorés + –CH–CCl₃ (5 C–Cl)',
      iupac_name: '1-Chloro-4-[2,2,2-trichloro-1-(4-chlorophényl)éthyl]benzène',
    },
    reward_na: 5,
    difficulty_tier: 4,
  },
  {
    slug: 'glyphosate',
    name_fr: 'Glyphosate',
    name_en: 'Glyphosate',
    graph: skeletonWithH(
      ['O', 'C', 'O', 'C', 'N', 'C', 'P', 'O', 'O', 'O'],
      [[0, 1], [1, 2], [1, 3], [3, 4], [4, 5], [5, 6], [6, 7], [6, 8], [6, 9]],
      [0, 0, 1, 2, 1, 2, 0, 0, 1, 1]
    ),
    fun_description_fr:
      'Simple dérivé phosphonométhylé de l’acide aminé glycine : l’herbicide total le plus utilisé au monde, bloquant la voie du shikimate propre aux plantes et bactéries.',
    academic: {
      geometry: 'Glycine prolongée d’un groupe phosphonométhyle –CH₂PO₃H₂',
      polarity: 'Très polaire (zwitterion)',
      chemical_family: 'Herbicide phosphonate',
      bonds_summary: '1 –COOH, 1 –NH–, 1 –CH₂–P(=O)(OH)₂',
      iupac_name: 'Acide 2-(phosphonométhylamino)acétique',
    },
    reward_na: 3,
    difficulty_tier: 3,
  },
  {
    slug: 'atrazine',
    name_fr: 'Atrazine',
    name_en: 'Atrazine',
    graph: skeletonWithH(
      ['C', 'C', 'N', 'C', 'N', 'C', 'Cl', 'N', 'C', 'N', 'C', 'C', 'C', 'N'],
      [
        [0, 1], [1, 2], [2, 3], [3, 4], [3, 13], [4, 5], [5, 6], [5, 7],
        [7, 8], [8, 9], [8, 13], [9, 10], [10, 11], [10, 12],
      ],
      [3, 2, 1, 0, 0, 0, 0, 0, 0, 1, 1, 3, 3, 0]
    ),
    fun_description_fr:
      'Un anneau triazine (cousin de la mélamine) portant un chlore, un éthyle et un isopropyle : ancien herbicide star du maïs interdit dans l’Union européenne depuis 2003 pour préserver les nappes phréatiques.',
    academic: {
      geometry: 'Cycle 1,3,5-triazine plan + Cl + –NHEt + –NHiPr',
      polarity: 'Modérément polaire',
      chemical_family: 'Herbicide triazine',
      bonds_summary: 'Triazine (3 N) + C–Cl + 2 amines secondaires',
      iupac_name: '6-Chloro-N²-éthyl-N⁴-(propan-2-yl)-1,3,5-triazine-2,4-diamine',
    },
    reward_na: 5,
    difficulty_tier: 4,
  },
  {
    slug: 'paraquat',
    name_fr: 'Paraquat (Dichlorure de paraquat)',
    name_en: 'Paraquat',
    formulaOverride: 'C12H14Cl2N2',
    is_solution: true,
    graph: skeletonWithH(
      ['C', 'N', 'C', 'C', 'C', 'C', 'C', 'C', 'N', 'C', 'C', 'C', 'C', 'C', 'Cl', 'Cl'],
      [
        [0, 1], [1, 2], [1, 13], [2, 3], [3, 4], [4, 5], [4, 12], [5, 6],
        [5, 11], [6, 7], [7, 8], [8, 9], [8, 10], [10, 11], [12, 13],
      ],
      [3, 0, 1, 1, 0, 0, 1, 1, 0, 3, 1, 1, 1, 1, 0, 0]
    ),
    fun_description_fr:
      'Deux cycles pyridinium méthylés reliés en 4,4’ (viologène) : herbicide de contact extrêmement toxique qui génère des radicaux superoxydes dans les chloroplastes — et dans les poumons humains.',
    academic: {
      geometry: 'Dication 4,4’-bipyridinium symétrique + 2 contre-ions Cl⁻',
      polarity: 'Ionique (très hydrosoluble)',
      chemical_family: 'Herbicide bipyridylium',
      bonds_summary: '2 cycles pyridinium méthylés + 2 ions Cl⁻',
      iupac_name: 'Dichlorure de 1,1’-diméthyl-4,4’-bipyridine-1,1’-diium',
    },
    reward_na: 5,
    difficulty_tier: 4,
  },
  {
    slug: '2-4-d',
    name_fr: '2,4-D (Acide 2,4-dichlorophénoxyacétique)',
    name_en: '2,4-D',
    graph: skeletonWithH(
      ['O', 'C', 'O', 'C', 'O', 'C', 'C', 'C', 'C', 'Cl', 'C', 'C', 'Cl'],
      [
        [0, 1], [1, 2], [1, 3], [3, 4], [4, 5], [5, 6], [5, 11], [6, 7],
        [7, 8], [8, 9], [8, 10], [10, 11], [11, 12],
      ],
      [0, 0, 1, 2, 0, 0, 1, 1, 0, 0, 1, 0, 0]
    ),
    fun_description_fr:
      'L’un des tout premiers herbicides sélectifs (1945) : il imite l’hormone végétale auxine et fait pousser les mauvaises herbes à feuilles larges de façon incontrôlée jusqu’à épuisement !',
    academic: {
      geometry: 'Dichlorophénol plan + chaîne –OCH₂COOH',
      polarity: 'Polaire',
      chemical_family: 'Herbicide auxinique chloré',
      bonds_summary: 'Benzène dichloré + éther + acide acétique',
      iupac_name: 'Acide 2-(2,4-dichlorophénoxy)acétique',
    },
    reward_na: 3,
    difficulty_tier: 3,
  },
  {
    slug: 'malathion',
    name_fr: 'Malathion',
    name_en: 'Malathion',
    graph: skeletonWithH(
      ['C', 'C', 'O', 'C', 'O', 'C', 'C', 'S', 'P', 'S', 'O', 'C', 'O', 'C', 'C', 'O', 'O', 'C', 'C'],
      [
        [0, 1], [1, 2], [2, 3], [3, 4], [3, 5], [5, 6], [6, 7], [6, 14],
        [7, 8], [8, 9], [8, 10], [8, 12], [10, 11], [12, 13], [14, 15], [14, 16],
        [16, 17], [17, 18],
      ],
      [3, 2, 0, 0, 0, 2, 1, 0, 0, 0, 0, 3, 0, 3, 0, 0, 0, 2, 3]
    ),
    fun_description_fr:
      'Insecticide organophosphoré largement utilisé contre les moustiques vecteurs et autrefois en lotion anti-poux, car nos enzymes le dégradent beaucoup plus vite que celles des insectes.',
    academic: {
      geometry: 'Phosphore tétraédrique (P=S, P–S, 2 –OCH₃) + succinate de diéthyle',
      polarity: 'Modérément lipophile',
      chemical_family: 'Insecticide organophosphoré',
      bonds_summary: '1 P=S, 1 P–S, 2 P–OCH₃ + 2 esters éthyliques',
      iupac_name: '2-Diméthoxyphosphinothioylsulfanylbutanedioate de diéthyle',
    },
    reward_na: 5,
    difficulty_tier: 4,
  },
  {
    slug: 'parathion',
    name_fr: 'Parathion',
    name_en: 'Parathion',
    graph: skeletonWithH(
      ['C', 'C', 'O', 'P', 'S', 'O', 'C', 'C', 'O', 'C', 'C', 'C', 'C', 'N', 'O', 'O', 'C', 'C'],
      [
        [0, 1], [1, 2], [2, 3], [3, 4], [3, 5], [3, 8], [5, 6], [6, 7],
        [8, 9], [9, 10], [9, 17], [10, 11], [11, 12], [12, 13], [12, 16], [13, 14],
        [13, 15], [16, 17],
      ],
      [3, 2, 0, 0, 0, 0, 2, 3, 0, 0, 1, 1, 0, 0, 0, 0, 1, 1]
    ),
    fun_description_fr:
      'Ancien insecticide organophosphoré très toxique (désormais banni dans la plupart des pays) : activé dans l’organisme en paraoxon qui bloque l’acétylcholinestérase.',
    academic: {
      geometry: 'Phosphore tétraédrique P=S + 2 éthoxy + nitrophénoxy',
      polarity: 'Lipophile',
      chemical_family: 'Insecticide organophosphoré',
      bonds_summary: 'Nitrobenzène + –O–P(=S)(OC₂H₅)₂',
      iupac_name: 'O,O-Diéthyl O-(4-nitrophényl) phosphorothioate',
    },
    reward_na: 5,
    difficulty_tier: 4,
  },
  {
    slug: 'chlorpyrifos',
    name_fr: 'Chlorpyrifos',
    name_en: 'Chlorpyrifos',
    graph: skeletonWithH(
      ['C', 'C', 'O', 'P', 'S', 'O', 'C', 'C', 'O', 'C', 'N', 'C', 'Cl', 'C', 'Cl', 'C', 'C', 'Cl'],
      [
        [0, 1], [1, 2], [2, 3], [3, 4], [3, 5], [3, 8], [5, 6], [6, 7],
        [8, 9], [9, 10], [9, 16], [10, 11], [11, 12], [11, 13], [13, 14], [13, 15],
        [15, 16], [16, 17],
      ],
      [3, 2, 0, 0, 0, 0, 2, 3, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0]
    ),
    fun_description_fr:
      'Insecticide organophosphoré à cycle pyridine trichloré, interdit dans l’Union européenne depuis 2020 en raison de ses effets neurodéveloppementaux.',
    academic: {
      geometry: 'Phosphore tétraédrique P=S + trichloropyridine',
      polarity: 'Lipophile',
      chemical_family: 'Insecticide organophosphoré',
      bonds_summary: 'Pyridine trichlorée + –O–P(=S)(OC₂H₅)₂',
      iupac_name: 'O,O-Diéthyl O-(3,5,6-trichloropyridin-2-yl) phosphorothioate',
    },
    reward_na: 5,
    difficulty_tier: 4,
  },
  {
    slug: 'imidacloprid',
    name_fr: 'Imidaclopride',
    name_en: 'Imidacloprid',
    graph: skeletonWithH(
      ['O', 'N', 'O', 'N', 'C', 'N', 'C', 'C', 'N', 'C', 'C', 'C', 'C', 'C', 'Cl', 'N', 'C'],
      [
        [0, 1], [1, 2], [1, 3], [3, 4], [4, 5], [4, 8], [5, 6], [6, 7],
        [7, 8], [8, 9], [9, 10], [10, 11], [10, 16], [11, 12], [12, 13], [13, 14],
        [13, 15], [15, 16],
      ],
      [0, 0, 0, 1, 0, 0, 2, 2, 0, 2, 0, 1, 1, 0, 0, 0, 1]
    ),
    fun_description_fr:
      'Chef de file des néonicotinoïdes inspirés de la nicotine : redoutablement efficace sur les pucerons mais interdit en plein champ en Europe pour protéger les abeilles !',
    academic: {
      geometry: 'Chloropyridine + pont –CH₂– + imidazolidine nitro-iminée',
      polarity: 'Polaire',
      chemical_family: 'Insecticide néonicotinoïde',
      bonds_summary: 'Pyridine chlorée + cycle à 5 diazoté + groupe =N–NO₂',
      iupac_name: 'N-[1-[(6-Chloropyridin-3-yl)méthyl]-4,5-dihydroimidazol-2-yl]nitramide',
    },
    reward_na: 5,
    difficulty_tier: 4,
  },
  {
    slug: 'fipronil',
    name_fr: 'Fipronil',
    name_en: 'Fipronil',
    graph: skeletonWithH(
      ['N', 'C', 'C', 'N', 'N', 'C', 'C', 'Cl', 'C', 'C', 'C', 'F', 'F', 'F', 'C', 'C', 'Cl', 'C', 'N', 'C', 'S', 'O', 'C', 'F', 'F', 'F'],
      [
        [0, 1], [1, 2], [2, 3], [2, 19], [3, 4], [4, 5], [4, 17], [5, 6],
        [5, 15], [6, 7], [6, 8], [8, 9], [9, 10], [9, 14], [10, 11], [10, 12],
        [10, 13], [14, 15], [15, 16], [17, 18], [17, 19], [19, 20], [20, 21], [20, 22],
        [22, 23], [22, 24], [22, 25],
      ],
      [0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 2, 0, 0, 0, 0, 0, 0, 0]
    ),
    fun_description_fr:
      'Insecticide phénylpyrazole portant 6 atomes de fluor et 2 chlores (bien connu dans les pipettes anti-puces Frontline pour chats et chiens) : il bloque les récepteurs GABA des insectes.',
    academic: {
      geometry: 'Pyrazole cyané + benzène dichloré-CF₃ + sulfoxyde –S(=O)CF₃',
      polarity: 'Lipophile',
      chemical_family: 'Insecticide phénylpyrazole',
      bonds_summary: 'Pyrazole + benzène + 2 –CF₃ + 2 C–Cl + –C≡N + S=O',
      iupac_name: '5-Amino-1-[2,6-dichloro-4-(trifluorométhyl)phényl]-4-(trifluorométhylsulfinyl)pyrazole-3-carbonitrile',
    },
    reward_na: 8,
    difficulty_tier: 5,
  },
  {
    slug: 'permethrin',
    name_fr: 'Perméthrine',
    name_en: 'Permethrin',
    graph: skeletonWithH(
      ['C', 'C', 'C', 'C', 'C', 'C', 'Cl', 'Cl', 'C', 'C', 'O', 'O', 'C', 'C', 'C', 'C', 'C', 'C', 'O', 'C', 'C', 'C', 'C', 'C', 'C', 'C'],
      [
        [0, 1], [1, 2], [1, 3], [1, 8], [3, 4], [3, 8], [4, 5], [5, 6],
        [5, 7], [8, 9], [9, 10], [9, 11], [11, 12], [12, 13], [13, 14], [13, 25],
        [14, 15], [15, 16], [16, 17], [17, 18], [17, 25], [18, 19], [19, 20], [19, 24],
        [20, 21], [21, 22], [22, 23], [23, 24],
      ],
      [3, 0, 3, 1, 1, 0, 0, 0, 1, 0, 0, 0, 2, 0, 1, 1, 1, 0, 0, 0, 1, 1, 1, 1, 1, 1]
    ),
    fun_description_fr:
      'Pyréthrinoïde de synthèse inspiré des fleurs de chrysanthème : utilisé en pharmacie comme traitement de référence en crème contre la gale et les poux, mais très toxique pour les chats !',
    academic: {
      geometry: 'Triangle cyclopropane dichlorovinylé + ester + éther diphénylique',
      polarity: 'Très lipophile',
      chemical_family: 'Insecticide / Antiparasitaire (Pyréthrinoïde)',
      bonds_summary: 'Cyclopropane + =CCl₂ + ester + 2 benzènes pontés par –O–',
      iupac_name: '3-(2,2-Dichloroéthényl)-2,2-diméthylcyclopropane-1-carboxylate de (3-phénoxyphényl)méthyle',
      pharma_note: 'Antiparasitaire topique de référence contre la gale et la pédiculose.',
    },
    reward_na: 8,
    difficulty_tier: 5,
  },
  {
    slug: 'deltamethrin',
    name_fr: 'Deltaméthrine',
    name_en: 'Deltamethrin',
    graph: skeletonWithH(
      ['C', 'C', 'C', 'C', 'C', 'C', 'Br', 'Br', 'C', 'C', 'O', 'O', 'C', 'C', 'N', 'C', 'C', 'C', 'C', 'C', 'O', 'C', 'C', 'C', 'C', 'C', 'C', 'C'],
      [
        [0, 1], [1, 2], [1, 3], [1, 8], [3, 4], [3, 8], [4, 5], [5, 6],
        [5, 7], [8, 9], [9, 10], [9, 11], [11, 12], [12, 13], [12, 15], [13, 14],
        [15, 16], [15, 27], [16, 17], [17, 18], [18, 19], [19, 20], [19, 27], [20, 21],
        [21, 22], [21, 26], [22, 23], [23, 24], [24, 25], [25, 26],
      ],
      [3, 0, 3, 1, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 1, 1, 0, 0, 0, 1, 1, 1, 1, 1, 1]
    ),
    fun_description_fr:
      'Pyréthrinoïde bromé et cyané encore plus puissant que la perméthrine : imprègne les moustiquaires de longue durée qui protègent des millions de personnes contre le paludisme !',
    academic: {
      geometry: 'Cyclopropane dibromovinylé + ester α-cyané + phénoxybenzène',
      polarity: 'Très lipophile',
      chemical_family: 'Insecticide (Pyréthrinoïde)',
      bonds_summary: 'Cyclopropane + =CBr₂ + ester + –C≡N + 2 benzènes',
      iupac_name: '(1R,3R)-3-(2,2-Dibromoéthényl)-2,2-diméthylcyclopropane-1-carboxylate de [(S)-cyano-(3-phénoxyphényl)méthyle]',
    },
    reward_na: 8,
    difficulty_tier: 5,
  },
  {
    slug: 'deet',
    name_fr: 'DEET (N,N-Diéthyl-m-toluamide)',
    name_en: 'DEET',
    graph: skeletonWithH(
      ['C', 'C', 'N', 'C', 'C', 'C', 'O', 'C', 'C', 'C', 'C', 'C', 'C', 'C'],
      [
        [0, 1], [1, 2], [2, 3], [2, 5], [3, 4], [5, 6], [5, 7], [7, 8],
        [7, 13], [8, 9], [9, 10], [10, 11], [11, 12], [11, 13],
      ],
      [3, 2, 0, 2, 3, 0, 0, 0, 1, 1, 1, 0, 3, 1]
    ),
    fun_description_fr:
      'L’étalon-or mondial des répulsifs anti-moustiques depuis 1946 : il brouille les antennes des moustiques femelles et les empêche de détecter notre CO₂ et notre odeur cutanée !',
    academic: {
      geometry: 'Toluène méta-substitué + diéthylamide plan',
      polarity: 'Modérément lipophile',
      chemical_family: 'Amide aromatique / Répulsif insectes',
      bonds_summary: 'Toluène + –C(=O)N(C₂H₅)₂',
      iupac_name: 'N,N-Diéthyl-3-méthylbenzamide',
    },
    reward_na: 5,
    difficulty_tier: 4,
  },
  {
    slug: 'lindane',
    name_fr: 'Lindane (γ-Hexachlorocyclohexane)',
    name_en: 'Lindane',
    graph: skeletonWithH(
      ['Cl', 'C', 'C', 'Cl', 'C', 'Cl', 'C', 'Cl', 'C', 'Cl', 'C', 'Cl'],
      [
        [0, 1], [1, 2], [1, 10], [2, 3], [2, 4], [4, 5], [4, 6], [6, 7],
        [6, 8], [8, 9], [8, 10], [10, 11],
      ],
      [0, 1, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0]
    ),
    fun_description_fr:
      'Un cyclohexane portant un atome de chlore sur chacun de ses 6 carbones ! Ancien insecticide agricole et anti-poux désormais interdit mondialement par la Convention de Stockholm.',
    academic: {
      geometry: 'Cycle cyclohexane chaise + 6 C–Cl (isomère γ : aaaeee)',
      polarity: 'Lipophile (persistant)',
      chemical_family: 'Organochloré (POP)',
      bonds_summary: '6 C–C cycliques, 6 C–Cl et 6 C–H',
      iupac_name: '(1r,2R,3S,4r,5R,6S)-1,2,3,4,5,6-Hexachlorocyclohexane',
    },
    reward_na: 5,
    difficulty_tier: 4,
  },
  {
    slug: 'chlordecone',
    name_fr: 'Chlordécone (Képone)',
    name_en: 'Chlordecone',
    graph: skeletonWithH(
      ['O', 'C', 'C', 'Cl', 'C', 'Cl', 'C', 'Cl', 'C', 'Cl', 'Cl', 'C', 'Cl', 'C', 'Cl', 'C', 'Cl', 'C', 'Cl', 'C', 'Cl'],
      [
        [0, 1], [1, 2], [1, 15], [2, 3], [2, 4], [2, 19], [4, 5], [4, 6],
        [4, 13], [6, 7], [6, 8], [6, 19], [8, 9], [8, 10], [8, 11], [11, 12],
        [11, 13], [11, 17], [13, 14], [13, 15], [15, 16], [15, 17], [17, 18], [17, 19],
        [19, 20],
      ]
    ),
    fun_description_fr:
      'Une cage bishomocubane entièrement blindée de 10 chlores sans un seul hydrogène ! Cette stabilité extrême explique la pollution persistante des sols des Antilles où elle fut épandue dans les bananeraies.',
    academic: {
      geometry: 'Cage polycyclique bishomocubanone perchlorée',
      polarity: 'Très lipophile (ultra-persistant)',
      chemical_family: 'Organochloré en cage (POP)',
      bonds_summary: 'Cage C₁₀ (6 cycles soudés) + 10 C–Cl + 1 C=O',
      iupac_name: 'Décachloropentacyclo[5.3.0.0²,⁶.0³,⁹.0⁴,⁸]décan-5-one',
    },
    reward_na: 8,
    difficulty_tier: 5,
  },
  {
    slug: 'sds',
    name_fr: 'Laurylsulfate de sodium (SDS / SLS)',
    name_en: 'Sodium dodecyl sulfate (SDS)',
    formulaOverride: 'C12H25NaO4S',
    graph: skeletonWithH(
      ['C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'O', 'S', 'O', 'O', 'O', 'Na'],
      [
        [0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 8],
        [8, 9], [9, 10], [10, 11], [11, 12], [12, 13], [13, 14], [13, 15], [13, 16],
        [16, 17],
      ],
      [3, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 0, 0, 0, 0, 0, 0]
    ),
    fun_description_fr:
      'Le tensioactif moussant roi des dentifrices, shampoings et gels douche — et la molécule qui déplie et charge négativement les protéines dans les gels SDS-PAGE de biologie !',
    academic: {
      geometry: 'Queue hydrophobe C12 + tête sulfate de sodium tétraédrique',
      polarity: 'Fortement amphiphile (anionique)',
      chemical_family: 'Tensioactif anionique (Alkylsulfate)',
      bonds_summary: 'Chaîne C12 + –O–SO₂–ONa',
      iupac_name: 'Sulfate de dodécyle et de sodium',
    },
    reward_na: 5,
    difficulty_tier: 4,
  },
  {
    slug: 'sodium-stearate',
    name_fr: 'Stéarate de sodium (Savon)',
    name_en: 'Sodium stearate',
    formulaOverride: 'C18H35NaO2',
    graph: skeletonWithH(
      ['C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'O', 'O', 'Na'],
      [
        [0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 8],
        [8, 9], [9, 10], [10, 11], [11, 12], [12, 13], [13, 14], [14, 15], [15, 16],
        [16, 17], [17, 18], [17, 19], [19, 20],
      ],
      [3, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 0, 0, 0, 0]
    ),
    fun_description_fr:
      'La molécule emblématique du savon dur ! Sa longue queue grasse C18 piège les huiles au cœur de micelles sphériques tandis que sa tête carboxylate les entraîne dans l’eau de rinçage.',
    academic: {
      geometry: 'Queue hydrophobe C18 + tête carboxylate de sodium',
      polarity: 'Fortement amphiphile (savon)',
      chemical_family: 'Carboxylate gras / Tensioactif',
      bonds_summary: 'Chaîne C18 saturée + –C(=O)O–Na',
      iupac_name: 'Octadécanoate de sodium',
    },
    reward_na: 5,
    difficulty_tier: 4,
  },
  {
    slug: 'benzalkonium-chloride',
    name_fr: 'Chlorure de benzalkonium (C₁₂)',
    name_en: 'Benzalkonium chloride',
    formulaOverride: 'C21H38ClN',
    is_solution: true,
    graph: skeletonWithH(
      ['C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'N', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'Cl'],
      [
        [0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 8],
        [8, 9], [9, 10], [10, 11], [11, 12], [12, 13], [12, 14], [12, 15], [15, 16],
        [16, 17], [16, 21], [17, 18], [18, 19], [19, 20], [20, 21],
      ],
      [3, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 0, 3, 3, 2, 0, 1, 1, 1, 1, 1, 0]
    ),
    fun_description_fr:
      'Tensioactif cationique antiseptique (Biseptine, lingettes désinfectantes, collyres) : sa charge positive déchire la membrane négative des bactéries et virus enveloppés !',
    academic: {
      geometry: 'Ammonium quaternaire (benzyle + 2 méthyles + queue C12) + Cl⁻',
      polarity: 'Fortement amphiphile (cationique)',
      chemical_family: 'Ammonium quaternaire / Antiseptique',
      bonds_summary: 'Benzène + N⁺(CH₃)₂ + chaîne dodécyle + Cl⁻',
      iupac_name: 'Chlorure de benzyl-dodécyl-diméthylazanium',
      pharma_note: 'Antiseptique cutané et conservateur de solutions ophtalmiques.',
    },
    reward_na: 8,
    difficulty_tier: 5,
  },
  {
    slug: 'triclosan',
    name_fr: 'Triclosan',
    name_en: 'Triclosan',
    graph: skeletonWithH(
      ['O', 'C', 'C', 'C', 'Cl', 'C', 'C', 'C', 'O', 'C', 'C', 'C', 'C', 'Cl', 'C', 'C', 'Cl'],
      [
        [0, 1], [1, 2], [1, 7], [2, 3], [3, 4], [3, 5], [5, 6], [6, 7],
        [7, 8], [8, 9], [9, 10], [9, 15], [10, 11], [11, 12], [12, 13], [12, 14],
        [14, 15], [15, 16],
      ],
      [1, 0, 1, 0, 0, 1, 1, 0, 0, 0, 1, 1, 0, 0, 1, 0, 0]
    ),
    fun_description_fr:
      'Un éther diphénylique trichloré longtemps ajouté aux savons antibactériens et dentifrices, aujourd’hui restreint car il favorise les résistances bactériennes et persiste dans les eaux.',
    academic: {
      geometry: '2 benzènes chlorés pontés par un oxygène coudé + –OH',
      polarity: 'Lipophile',
      chemical_family: 'Éther diphénylique chloré / Biocide',
      bonds_summary: '2 benzènes + pont –O– + 3 C–Cl + –OH',
      iupac_name: '5-Chloro-2-(2,4-dichlorophénoxy)phénol',
    },
    reward_na: 5,
    difficulty_tier: 4,
  },
  {
    slug: 'methylparaben',
    name_fr: 'Méthylparabène (E218)',
    name_en: 'Methylparaben',
    graph: skeletonWithH(
      ['C', 'O', 'C', 'O', 'C', 'C', 'C', 'C', 'O', 'C', 'C'],
      [
        [0, 1], [1, 2], [2, 3], [2, 4], [4, 5], [4, 10], [5, 6], [6, 7],
        [7, 8], [7, 9], [9, 10],
      ],
      [3, 0, 0, 0, 0, 1, 1, 0, 1, 1, 1]
    ),
    fun_description_fr:
      'Ester méthylique de l’acide parahydroxybenzoïque : conservateur antifongique très efficace présent naturellement dans les myrtilles et historiquement utilisé dans crèmes et cosmétiques.',
    academic: {
      geometry: 'Phénol para-estérifié plan',
      polarity: 'Modérément polaire',
      chemical_family: 'Ester phénolique (Parabène)',
      bonds_summary: 'Benzène + –OH + –COOCH₃ (1,4)',
      iupac_name: '4-Hydroxybenzoate de méthyle',
    },
    reward_na: 3,
    difficulty_tier: 3,
  },
  {
    slug: 'oxybenzone',
    name_fr: 'Oxybenzone (Benzophénone-3)',
    name_en: 'Oxybenzone',
    graph: skeletonWithH(
      ['C', 'O', 'C', 'C', 'C', 'C', 'C', 'O', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'O', 'C'],
      [
        [0, 1], [1, 2], [2, 3], [2, 16], [3, 4], [4, 5], [5, 6], [5, 14],
        [6, 7], [6, 8], [8, 9], [8, 13], [9, 10], [10, 11], [11, 12], [12, 13],
        [14, 15], [14, 16],
      ],
      [3, 0, 0, 1, 1, 0, 0, 0, 0, 1, 1, 1, 1, 1, 0, 1, 1]
    ),
    fun_description_fr:
      'Filtre solaire chimique absorbant UVB et UVA courts, désormais interdit sur les plages d’Hawaï et des Palaos pour protéger les récifs coralliens du blanchissement !',
    academic: {
      geometry: 'Benzophénone substituée (–OH en ortho + –OCH₃ en para)',
      polarity: 'Lipophile',
      chemical_family: 'Cétone aromatique / Filtre UV',
      bonds_summary: '2 benzènes pontés par C=O + –OH + –OCH₃',
      iupac_name: '(2-Hydroxy-4-méthoxyphényl)-phénylméthanone',
    },
    reward_na: 5,
    difficulty_tier: 4,
  },
  {
    slug: 'avobenzone',
    name_fr: 'Avobenzone',
    name_en: 'Avobenzone',
    graph: skeletonWithH(
      ['C', 'O', 'C', 'C', 'C', 'C', 'C', 'O', 'C', 'C', 'O', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C'],
      [
        [0, 1], [1, 2], [2, 3], [2, 22], [3, 4], [4, 5], [5, 6], [5, 21],
        [6, 7], [6, 8], [8, 9], [9, 10], [9, 11], [11, 12], [11, 20], [12, 13],
        [13, 14], [14, 15], [14, 19], [15, 16], [15, 17], [15, 18], [19, 20], [21, 22],
      ],
      [3, 0, 0, 1, 1, 0, 0, 0, 2, 0, 0, 0, 1, 1, 0, 0, 3, 3, 3, 1, 1, 1, 1]
    ),
    fun_description_fr:
      'Le filtre solaire anti-UVA longs le plus répandu au monde : cette β-dicétone absorbe les rayons UVA responsables du vieillissement cutané et les dissipe en chaleur inoffensive !',
    academic: {
      geometry: '2 benzènes (méthoxy et tert-butyle) reliés par une β-dicétone',
      polarity: 'Lipophile',
      chemical_family: 'β-Dicétone aromatique / Filtre UVA',
      bonds_summary: '2 benzènes + 2 C=O + –OCH₃ + tert-butyle',
      iupac_name: '1-(4-tert-Butylphényl)-3-(4-méthoxyphényl)propane-1,3-dione',
    },
    reward_na: 8,
    difficulty_tier: 5,
  },
  {
    slug: 'dbp',
    name_fr: 'Phtalate de dibutyle (DBP)',
    name_en: 'Dibutyl phthalate (DBP)',
    graph: skeletonWithH(
      ['C', 'C', 'C', 'C', 'O', 'C', 'O', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'O', 'O', 'C', 'C', 'C', 'C'],
      [
        [0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [5, 7], [7, 8],
        [7, 12], [8, 9], [9, 10], [10, 11], [11, 12], [12, 13], [13, 14], [13, 15],
        [15, 16], [16, 17], [17, 18], [18, 19],
      ],
      [3, 2, 2, 2, 0, 0, 0, 0, 1, 1, 1, 1, 0, 0, 0, 0, 2, 2, 2, 3]
    ),
    fun_description_fr:
      'Diester de l’acide phtalique longtemps utilisé comme plastifiant pour assouplir le PVC et les vernis à ongles, aujourd’hui strictement réglementé comme perturbateur endocrinien.',
    academic: {
      geometry: 'Benzène ortho-disubstitué + 2 esters butyliques',
      polarity: 'Lipophile',
      chemical_family: 'Phtalate / Plastifiant',
      bonds_summary: 'Benzène + 2 groupes –COOC₄H₉ (ortho)',
      iupac_name: 'Benzène-1,2-dicarboxylate de dibutyle',
    },
    reward_na: 5,
    difficulty_tier: 4,
  },
  {
    slug: 'dehp',
    name_fr: 'Phtalate de bis(2-éthylhexyle) (DEHP)',
    name_en: 'Bis(2-ethylhexyl) phthalate (DEHP)',
    graph: skeletonWithH(
      ['C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'O', 'C', 'O', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'O', 'O', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C'],
      [
        [0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [4, 7], [5, 6], [7, 8],
        [8, 9], [9, 10], [9, 11], [11, 12], [11, 16], [12, 13], [13, 14], [14, 15],
        [15, 16], [16, 17], [17, 18], [17, 19], [19, 20], [20, 21], [21, 22], [21, 24],
        [22, 23], [24, 25], [25, 26], [26, 27],
      ],
      [3, 2, 2, 2, 1, 2, 3, 2, 0, 0, 0, 0, 1, 1, 1, 1, 0, 0, 0, 0, 2, 1, 2, 3, 2, 2, 2, 3]
    ),
    fun_description_fr:
      'Le plastifiant le plus produit de l’histoire pour rendre le PVC souple (tubulures médicales, câbles, revêtements), désormais progressivement remplacé par des alternatives plus sûres.',
    academic: {
      geometry: 'Benzène ortho-disubstitué + 2 longues chaînes ramifiées C8',
      polarity: 'Très lipophile',
      chemical_family: 'Phtalate / Plastifiant',
      bonds_summary: 'Benzène + 2 esters 2-éthylhexyliques (ortho)',
      iupac_name: 'Benzène-1,2-dicarboxylate de bis(2-éthylhexyle)',
    },
    reward_na: 8,
    difficulty_tier: 5,
  },
  {
    slug: 'pfoa',
    name_fr: 'PFOA (Acide perfluorooctanoïque)',
    name_en: 'Perfluorooctanoic acid (PFOA)',
    graph: skeletonWithH(
      ['O', 'C', 'O', 'C', 'F', 'F', 'C', 'F', 'F', 'C', 'F', 'F', 'C', 'F', 'F', 'C', 'F', 'F', 'C', 'F', 'F', 'C', 'F', 'F', 'F'],
      [
        [0, 1], [1, 2], [1, 3], [3, 4], [3, 5], [3, 6], [6, 7], [6, 8],
        [6, 9], [9, 10], [9, 11], [9, 12], [12, 13], [12, 14], [12, 15], [15, 16],
        [15, 17], [15, 18], [18, 19], [18, 20], [18, 21], [21, 22], [21, 23], [21, 24],
      ],
      [0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]
    ),
    fun_description_fr:
      'Le plus tristement célèbre des « polluants éternels » (PFAS) ! Ses 15 liaisons C–F quasi indestructibles en faisaient un auxiliaire de fabrication du Téflon, aujourd’hui banni mondialement.',
    academic: {
      geometry: 'Chaîne C8 hélicoïdale blindée de 15 fluors + tête –COOH',
      polarity: 'Fortement amphiphile (fluorosurfactant)',
      chemical_family: 'PFAS / Acide perfluorocarboxylique',
      bonds_summary: '7 C–C, 15 C–F, 1 C=O et 1 C–OH',
      iupac_name: 'Acide pentadécafluorooctanoïque',
    },
    reward_na: 5,
    difficulty_tier: 4,
  },
  {
    slug: 'pfos',
    name_fr: 'PFOS (Acide perfluorooctanesulfonique)',
    name_en: 'Perfluorooctanesulfonic acid (PFOS)',
    graph: skeletonWithH(
      ['O', 'S', 'O', 'O', 'C', 'F', 'F', 'C', 'F', 'F', 'C', 'F', 'F', 'C', 'F', 'F', 'C', 'F', 'F', 'C', 'F', 'F', 'C', 'F', 'F', 'C', 'F', 'F', 'F'],
      [
        [0, 1], [1, 2], [1, 3], [1, 4], [4, 5], [4, 6], [4, 7], [7, 8],
        [7, 9], [7, 10], [10, 11], [10, 12], [10, 13], [13, 14], [13, 15], [13, 16],
        [16, 17], [16, 18], [16, 19], [19, 20], [19, 21], [19, 22], [22, 23], [22, 24],
        [22, 25], [25, 26], [25, 27], [25, 28],
      ],
      [0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]
    ),
    fun_description_fr:
      'L’autre polluant éternel emblématique des PFAS : sa queue à 17 atomes de fluor repousse à la fois l’eau et l’huile (anciens imperméabilisants Scotchgard et mousses anti-incendie).',
    academic: {
      geometry: 'Chaîne C8 perfluorée rigide + tête acide sulfonique –SO₃H',
      polarity: 'Fortement amphiphile (acide fort)',
      chemical_family: 'PFAS / Acide perfluorosulfonique',
      bonds_summary: '7 C–C, 17 C–F, 1 C–S, 2 S=O et 1 S–OH',
      iupac_name: 'Acide heptadécafluorooctane-1-sulfonique',
    },
    reward_na: 5,
    difficulty_tier: 4,
  },
  {
    slug: 'calcium-cyanamide',
    name_fr: 'Cyanamide calcique',
    name_en: 'Calcium cyanamide',
    formulaOverride: 'CaCN2',
    is_solution: true,
    graph: skeletonWithH(['Ca', 'N', 'C', 'N'], [[1, 2], [2, 3]]),
    fun_description_fr:
      'Premier engrais azoté synthétique de l’histoire industrielle (procédé Frank-Caro, 1898), fabriqué en fixant le diazote de l’air sur du carbure de calcium chauffé à 1 000 °C !',
    academic: {
      geometry: 'Cation Ca²⁺ + anion cyanamide linéaire [N=C=N]²⁻ (180°)',
      polarity: 'Ionique',
      chemical_family: 'Sel azoté / Engrais industriel',
      bonds_summary: '2 liaisons doubles C=N dans CN₂²⁻ + contre-ion Ca²⁺',
      iupac_name: 'Cyanamide de calcium',
    },
    reward_na: 2,
    difficulty_tier: 2,
  },
  {
    slug: 'mmh',
    name_fr: 'Monométhylhydrazine (MMH)',
    name_en: 'Monomethylhydrazine (MMH)',
    graph: skeletonWithH(['C', 'N', 'N'], [[0, 1], [1, 2]], [3, 1, 2]),
    fun_description_fr:
      'Ergol spatial hypergolique qui s’enflamme instantanément au contact du N₂O₄ sans aucune bougie d’allumage : il alimentait les moteurs orbitaux de la navette spatiale et d’Ariane 5 !',
    academic: {
      geometry: 'Liaison N–N + méthyle tétraédrique (2 N pyramidaux)',
      polarity: 'Polaire',
      chemical_family: 'Hydrazine substituée / Ergol spatial',
      bonds_summary: '1 N–N, 1 C–N, 3 N–H et 3 C–H',
      iupac_name: 'Méthylhydrazine',
    },
    reward_na: 2,
    difficulty_tier: 2,
  },
  {
    slug: 'udmh',
    name_fr: 'Diméthylhydrazine asymétrique (UDMH)',
    name_en: 'Unsymmetrical dimethylhydrazine (UDMH)',
    graph: skeletonWithH(['C', 'N', 'C', 'N'], [[0, 1], [1, 2], [1, 3]], [3, 0, 3, 2]),
    fun_description_fr:
      'L’autre grand carburant hypergolique de l’astronautique (fusées Proton, Longue Marche et premiers étages Ariane 1 à 4) : deux méthyles greffés sur le même azote de l’hydrazine !',
    academic: {
      geometry: '2 N pyramidaux + 2 méthyles sur un même azote',
      polarity: 'Polaire',
      chemical_family: 'Hydrazine substituée / Ergol spatial',
      bonds_summary: '1 N–N, 2 C–N, 2 N–H et 6 C–H',
      iupac_name: '1,1-Diméthylhydrazine',
    },
    reward_na: 2,
    difficulty_tier: 2,
  },
  {
    slug: 'trichlorosilane',
    name_fr: 'Trichlorosilane',
    name_en: 'Trichlorosilane',
    formulaOverride: 'HSiCl3',
    graph: skeletonWithH(['Cl', 'Si', 'Cl', 'Cl'], [[0, 1], [1, 2], [1, 3]], [0, 1, 0, 0]),
    fun_description_fr:
      'La molécule star du procédé Siemens : sa décomposition à haute température purifie le silicium à 99,9999999 % (9 neuf !) pour graver nos microprocesseurs et panneaux solaires !',
    academic: {
      geometry: 'Tétraédrique autour de Si (C3v)',
      polarity: 'Polaire',
      chemical_family: 'Halogénosilane',
      bonds_summary: '3 liaisons Si–Cl et 1 liaison Si–H',
      iupac_name: 'Trichlorosilane',
    },
    reward_na: 2,
    difficulty_tier: 2,
  },
  {
    slug: 'trimethylaluminium',
    name_fr: 'Triméthylaluminium (TMA)',
    name_en: 'Trimethylaluminium',
    graph: skeletonWithH(['C', 'Al', 'C', 'C'], [[0, 1], [1, 2], [1, 3]], [3, 0, 3, 3]),
    fun_description_fr:
      'Liquide pyrophorique qui explose en flamme vive dès qu’il touche l’air ou l’eau : précieux pour déposer couche par couche des films d’alumine nanométriques (ALD) dans les puces !',
    academic: {
      geometry: 'Trigonale plane (monomère) / Dimère ponté en liquide',
      polarity: 'Apolaire',
      chemical_family: 'Organoaluminique / Acide de Lewis',
      bonds_summary: '3 liaisons Al–C et 9 C–H',
      iupac_name: 'Triméthylalumane',
    },
    reward_na: 3,
    difficulty_tier: 3,
  },
  {
    slug: 'n-butyllithium',
    name_fr: 'n-Butyllithium (n-BuLi)',
    name_en: 'n-Butyllithium',
    graph: skeletonWithH(['C', 'C', 'C', 'C', 'Li'], [[0, 1], [1, 2], [2, 3], [3, 4]], [3, 2, 2, 2, 0]),
    fun_description_fr:
      'L’une des superbases les plus redoutables de la chimie organique : son carbone lié au lithium est si basique qu’il arrache un proton à presque n’importe quel hydrocarbure acide !',
    academic: {
      geometry: 'Chaîne butyle liée au lithium (agrégats hexamères en solution)',
      polarity: 'Fortement polarisée (carbanionique)',
      chemical_family: 'Organolithien / Superbase',
      bonds_summary: '1 liaison C–Li, 3 C–C et 9 C–H',
      iupac_name: 'Butyllithium',
    },
    reward_na: 3,
    difficulty_tier: 3,
  },
  {
    slug: 'phenylmagnesium-bromide',
    name_fr: 'Bromure de phénylmagnésium',
    name_en: 'Phenylmagnesium bromide',
    formulaOverride: 'C6H5MgBr',
    graph: skeletonWithH(
      ['Br', 'Mg', 'C', 'C', 'C', 'C', 'C', 'C'],
      [[0, 1], [1, 2], [2, 3], [2, 7], [3, 4], [4, 5], [5, 6], [6, 7]],
      [0, 0, 0, 1, 1, 1, 1, 1]
    ),
    fun_description_fr:
      'L’archétype des réactifs de Grignard (Prix Nobel de chimie 1912 pour le Français Victor Grignard) : permet de forger de nouvelles liaisons carbone–carbone sur mesure !',
    academic: {
      geometry: 'Cycle benzénique plan + liaison polarisée C–Mg–Br',
      polarity: 'Fortement polarisée',
      chemical_family: 'Organomagnésien (Réactif de Grignard)',
      bonds_summary: 'Benzène + 1 liaison C–Mg + 1 liaison Mg–Br',
      iupac_name: 'Bromo(phényl)magnésium',
    },
    reward_na: 3,
    difficulty_tier: 3,
  },
  {
    slug: 'triphenylphosphine',
    name_fr: 'Triphénylphosphine (PPh₃)',
    name_en: 'Triphenylphosphine',
    graph: skeletonWithH(
      ['C', 'C', 'C', 'C', 'P', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C'],
      [
        [0, 1], [0, 18], [1, 2], [2, 3], [3, 4], [3, 17], [4, 5], [4, 11],
        [5, 6], [5, 10], [6, 7], [7, 8], [8, 9], [9, 10], [11, 12], [11, 16],
        [12, 13], [13, 14], [14, 15], [15, 16], [17, 18],
      ],
      [1, 1, 1, 0, 0, 0, 1, 1, 1, 1, 1, 0, 1, 1, 1, 1, 1, 1, 1]
    ),
    fun_description_fr:
      'Le ligand star de la catalyse homogène (catalyseur de Wilkinson) et l’acteur central de la célèbre réaction de Wittig (Prix Nobel 1979) pour créer des alcènes sur mesure !',
    academic: {
      geometry: 'Pyramide trigonale autour de P + 3 cycles phényles en hélice',
      polarity: 'Faiblement polaire',
      chemical_family: 'Phosphine aromatique / Ligand',
      bonds_summary: '3 liaisons P–C reliant 3 cycles benzéniques',
      iupac_name: 'Triphénylphosphane',
    },
    reward_na: 5,
    difficulty_tier: 4,
  },
  {
    slug: 'aibn',
    name_fr: 'AIBN (Azobisisobutyronitrile)',
    name_en: 'AIBN',
    graph: skeletonWithH(
      ['C', 'C', 'C', 'C', 'N', 'N', 'N', 'C', 'C', 'C', 'C', 'N'],
      [
        [0, 1], [1, 2], [1, 3], [1, 5], [3, 4], [5, 6], [6, 7], [7, 8],
        [7, 9], [7, 10], [10, 11],
      ],
      [3, 0, 3, 0, 0, 0, 0, 0, 3, 3, 0, 0]
    ),
    fun_description_fr:
      'Chauffez doucement cette poudre blanche à 70 °C : sa liaison centrale libère une bulle de diazote N₂ et deux radicaux prêts à lancer la polymérisation du polystyrène ou du Plexiglas !',
    academic: {
      geometry: 'Liaison azo –N=N– trans reliant 2 groupes isobutyronitrile',
      polarity: 'Faiblement polaire',
      chemical_family: 'Composé azoïque / Initiateur radicalaire',
      bonds_summary: '1 N=N, 2 C–N, 2 C≡N et 4 méthyles',
      iupac_name: '2,2’-Diazenediylbis(2-méthylpropanenitrile)',
    },
    reward_na: 3,
    difficulty_tier: 3,
  },
  {
    slug: 'benzoyl-peroxide',
    name_fr: 'Peroxyde de benzoyle',
    name_en: 'Benzoyl peroxide',
    graph: skeletonWithH(
      ['O', 'C', 'O', 'O', 'C', 'O', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C'],
      [
        [0, 1], [1, 2], [1, 12], [2, 3], [3, 4], [4, 5], [4, 6], [6, 7],
        [6, 11], [7, 8], [8, 9], [9, 10], [10, 11], [12, 13], [12, 17], [13, 14],
        [14, 15], [15, 16], [16, 17],
      ],
      [0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 1, 0, 1, 1, 1, 1, 1]
    ),
    fun_description_fr:
      'Sa liaison fragile O–O se coupe facilement en radicaux : utilisé à la fois comme initiateur de polymérisation des résines et en crème dermatologique star contre l’acné !',
    academic: {
      geometry: 'Pont peroxyde non plan (angle dièdre ~91°) entre 2 benzoyles',
      polarity: 'Modérément polaire',
      chemical_family: 'Peroxyde organique / Antiacnéique',
      bonds_summary: '2 benzènes + 2 C=O + pont –O–O–',
      iupac_name: 'Peroxyde de dibenzoyle',
      pharma_note: 'Traitement topique de première intention contre l’acné (antibactérien oxydant).',
    },
    reward_na: 5,
    difficulty_tier: 4,
  },
  {
    slug: 'dcc',
    name_fr: 'Dicyclohexylcarbodiimide (DCC)',
    name_en: 'Dicyclohexylcarbodiimide (DCC)',
    graph: skeletonWithH(
      ['C', 'C', 'C', 'C', 'N', 'C', 'N', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C'],
      [
        [0, 1], [0, 14], [1, 2], [2, 3], [3, 4], [3, 13], [4, 5], [5, 6],
        [6, 7], [7, 8], [7, 12], [8, 9], [9, 10], [10, 11], [11, 12], [13, 14],
      ],
      [2, 2, 2, 1, 0, 0, 0, 1, 2, 2, 2, 2, 2, 2, 2]
    ),
    fun_description_fr:
      'La « super-colle » des chimistes peptidiques : elle soude les acides aminés entre eux pour fabriquer des protéines de synthèse en transformant l’eau éliminée en dicyclohexylurée insoluble !',
    academic: {
      geometry: 'Axe carbodiimide –N=C=N– linéaire entre 2 cyclohexanes chaise',
      polarity: 'Faiblement polaire',
      chemical_family: 'Carbodiimide / Agent de couplage',
      bonds_summary: '2 cyclohexanes reliés par –N=C=N–',
      iupac_name: 'N,N’-Dicyclohexylméthanediimine',
    },
    reward_na: 5,
    difficulty_tier: 4,
  },
  {
    slug: 'tms',
    name_fr: 'Tétraméthylsilane (TMS)',
    name_en: 'Tetramethylsilane (TMS)',
    graph: skeletonWithH(['C', 'Si', 'C', 'C', 'C'], [[0, 1], [1, 2], [1, 3], [1, 4]], [3, 0, 3, 3, 3]),
    fun_description_fr:
      'Le zéro absolu (0,00 ppm) de la spectroscopie RMN du proton et du carbone ! Ses 12 hydrogènes strictement équivalents et blindés donnent un seul pic fin qui étalonne tous les spectres du monde.',
    academic: {
      geometry: 'Tétraédrique parfaite (Td, 109,5°)',
      polarity: 'Apolaire',
      chemical_family: 'Organosilane / Étalon RMN',
      bonds_summary: '4 liaisons Si–C et 12 C–H équivalents',
      iupac_name: 'Tétraméthylsilane',
    },
    reward_na: 2,
    difficulty_tier: 2,
  },
];
