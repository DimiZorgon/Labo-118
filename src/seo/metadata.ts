import type { ActiveView } from '../types/chemistry';

export type SeoLocale = 'fr' | 'en';

export const SITE_URL = 'https://labo-118.noullez.com';
export const SITE_NAME = 'Labo 118';
export const MOLECULE_COUNT = 1158;
export const ELEMENT_COUNT = 118;

export interface RouteSeoConfig {
  id: string;
  view: ActiveView;
  locale: SeoLocale;
  path: string;
  title: string;
  description: string;
  keywords: string;
  ogImage: string;
  ogImageAlt: string;
  breadcrumbName: string;
  h1: string;
  noscriptSummary: string;
  noscriptHighlights: string[];
}

export const ROUTE_CONFIGS: RouteSeoConfig[] = [
  {
    id: 'fr-lab',
    view: 'lab',
    locale: 'fr',
    path: '/',
    title: 'Labo 118 — Alchimie Périodique | Laboratoire 3D de Chimie & 118 Éléments',
    description:
      'Assemblez des atomes en 3D, synthétisez 1158 molécules, ions et isomères et débloquez les 118 éléments du tableau périodique dans un jeu éducatif gratuit hors-ligne.',
    keywords:
      'chimie 3D, tableau périodique interactif, jeu éducatif chimie, molécules 3D, VSEPR, isomères, ions, oxydo-réduction, Labo 118, alchimie périodique',
    ogImage: '/og-image-fr.png',
    ogImageAlt: 'Labo 118 — Alchimie Périodique : laboratoire 3D interactif de chimie avec 1158 molécules et 118 éléments',
    breadcrumbName: 'Laboratoire 3D',
    h1: 'Labo 118 — Laboratoire 3D de Chimie & Alchimie Périodique',
    noscriptSummary:
      'Jeu éducatif et simulateur moléculaire 3D dans le navigateur : commencez avec l’Hydrogène (H), assemblez vos atomes selon la géométrie VSEPR, découvrez 1158 molécules (ions, cycles, isomères de constitution, espèces redox) et complétez les 118 éléments du tableau périodique.',
    noscriptHighlights: [
      'Paillasse 3D temps réel (Three.js) avec aimantation des liaisons simples, doubles et triples',
      '1158 molécules, 57 ions, 116 composés cycliques et 29 familles d’isomères de constitution',
      'Mode Découverte (simplifié) et Mode Chimiste Strict (règle de l’octet et valences)',
      '100 % local dans le navigateur : aucune inscription requise, sauvegarde automatique',
    ],
  },
  {
    id: 'fr-periodic',
    view: 'periodic',
    locale: 'fr',
    path: '/tableau-118/',
    title: 'Tableau Périodique des 118 Éléments | Labo 118',
    description:
      'Explorez les 118 éléments de Mendeleïev : masse atomique, configuration électronique, électronégativité, valences et fiches interactives sur Labo 118.',
    keywords:
      'tableau périodique, 118 éléments, Mendeleïev, configuration électronique, valences, gaz nobles, lanthanides, actinides, Labo 118',
    ogImage: '/og-image-fr.png',
    ogImageAlt: 'Tableau périodique interactif des 118 éléments dans Labo 118',
    breadcrumbName: 'Tableau 118',
    h1: 'Tableau Périodique Interactif des 118 Éléments',
    noscriptSummary:
      'Consultez la fiche scientifique complète des 118 éléments chimiques (de Z=1 Hydrogène à Z=118 Oganesson) : bloc s/p/d/f, masse atomique, première énergie d’ionisation, électronégativité de Pauling et valences usuelles.',
    noscriptHighlights: [
      '7 périodes complètes incluant lanthanides (57–71) et actinides (89–103)',
      '7 paliers Gaz Nobles (He, Ne, Ar, Kr, Xe, Rn, Og) déverrouillant la progression sans blocage',
      '111 éléments réactifs reliés directement aux molécules synthétisables en 3D',
    ],
  },
  {
    id: 'fr-codex',
    view: 'codex',
    locale: 'fr',
    path: '/codex/',
    title: 'Codex des 1158 Molécules, Ions & Isomères 3D | Labo 118',
    description:
      'Parcourez le Codex de 1158 molécules réelles en 3D : chimie organique, biomolécules, médicaments, ions polyatomiques, sels redox et isomères de constitution.',
    keywords:
      'codex molécules, chimie organique, isomères de constitution, ions polyatomiques, oxydo-réduction, paracétamol, caféine, ADN, Labo 118',
    ogImage: '/og-image-fr.png',
    ogImageAlt: 'Codex de 1158 molécules et isomères en 3D dans Labo 118',
    breadcrumbName: 'Codex',
    h1: 'Codex des 1158 Molécules, Ions & Isomères',
    noscriptSummary:
      'Encyclopédie moléculaire interactive classée par filtres (Ions, Cycles, Isomères, Atome contenu) avec prévisualisation 3D, nom IUPAC, géométrie VSEPR, masse molaire et fiches académiques.',
    noscriptHighlights: [
      'Biomolécules & pharmacopée : bases ADN/ARN, glucose, acides aminés, aspirine, caféine, cisplatine',
      'Chimie minérale et oxydo-réduction : sulfates métalliques (Fe₂(SO₄)₃), permanganates, dichromates',
      'Regroupement automatique des 29 familles d’isomères de constitution',
    ],
  },
  {
    id: 'fr-missions',
    view: 'missions',
    locale: 'fr',
    path: '/missions/',
    title: 'Missions, Badges Gaz Nobles & 29 Succès | Labo 118',
    description:
      'Relevez 117 missions de progression garantie sans blocage, gagnez les 7 badges des gaz nobles et débloquez les 29 succès de chimie dans Labo 118.',
    keywords:
      'missions chimie, badges gaz nobles, succès laboratoire, défi du jour molécule, progression Mendeleïev, Labo 118',
    ogImage: '/og-image-fr.png',
    ogImageAlt: 'Missions de déblocage et badges Gaz Nobles dans Labo 118',
    breadcrumbName: 'Missions & Badges',
    h1: 'Missions, Badges des Gaz Nobles & Succès',
    noscriptSummary:
      'Arbre complet de 117 missions permettant de débloquer les éléments Z=2 à Z=118 en partant uniquement de l’Hydrogène, accompagné de 7 badges Gaz Nobles et 29 succès thématiques.',
    noscriptHighlights: [
      'Progression 100 % garantie sans softlock de Z=1 jusqu’à Z=118',
      'Système d’ions (+/−) et Molécule du jour débloqués dès la Période 3',
      'Succès spécialisés : Code génétique, Neurochimiste, Maître de l’oxydo-réduction, Encyclopédie vivante',
    ],
  },
  {
    id: 'en-lab',
    view: 'lab',
    locale: 'en',
    path: '/en/',
    title: 'Labo 118 — Periodic Alchemy | Interactive 3D Chemistry & Molecule Lab',
    description:
      `Build atoms in 3D, craft ${MOLECULE_COUNT} real molecules, ions, and isomers, and unlock all ${ELEMENT_COUNT} elements of the periodic table in a free browser-based chemistry game.`,
    keywords:
      '3D chemistry game, interactive periodic table, molecule builder 3D, VSEPR geometry, constitutional isomers, redox chemistry, Labo 118',
    ogImage: '/og-image-en.png',
    ogImageAlt: `Labo 118 — Periodic Alchemy: interactive 3D chemistry workbench with ${MOLECULE_COUNT} molecules and ${ELEMENT_COUNT} elements`,
    breadcrumbName: '3D Lab',
    h1: 'Labo 118 — Interactive 3D Chemistry & Molecule Workbench',
    noscriptSummary:
      `Real-time 3D educational chemistry sandbox in your browser: start from Hydrogen (H), snap-bond atoms with live VSEPR geometry, discover ${MOLECULE_COUNT} molecules, and complete all ${ELEMENT_COUNT} elements of the periodic table.`,
    noscriptHighlights: [
      'Interactive 3D Three.js workbench with automatic single/double/triple bond deduction',
      `${MOLECULE_COUNT} molecules, 57 ions, 116 cyclic rings, and 29 constitutional isomer families`,
      'Discovery Mode (relaxed) and Strict Chemist Mode (octet rule & exact valences)',
      '100% client-side offline save: zero account needed',
    ],
  },
  {
    id: 'en-periodic',
    view: 'periodic',
    locale: 'en',
    path: '/en/periodic-table/',
    title: 'Periodic Table of the 118 Elements | Labo 118',
    description:
      'Explore all 118 elements of the periodic table: atomic mass, electron configuration, electronegativity, valences, and unlock progress in Labo 118.',
    keywords:
      'periodic table 118 elements, electron configuration, Pauling electronegativity, noble gases, lanthanides, actinides, Labo 118',
    ogImage: '/og-image-en.png',
    ogImageAlt: 'Interactive 118-element periodic table in Labo 118',
    breadcrumbName: 'Table 118',
    h1: 'Interactive Periodic Table of the 118 Elements',
    noscriptSummary:
      'Browse scientific profiles for all 118 elements from Hydrogen (Z=1) to Oganesson (Z=118), including blocks, atomic masses, ionization energy, electronegativity, and standard valences.',
    noscriptHighlights: [
      'Full 7-period grid with Lanthanides (57–71) and Actinides (89–103)',
      '7 Noble Gas period gates (He, Ne, Ar, Kr, Xe, Rn, Og) with guaranteed progression',
      'All 111 reactive elements linked to craftable 3D molecules',
    ],
  },
  {
    id: 'en-codex',
    view: 'codex',
    locale: 'en',
    path: '/en/codex/',
    title: `Molecule Codex: ${MOLECULE_COUNT} Molecules, Ions & Isomers in 3D | Labo 118`,
    description:
      `Browse the ${MOLECULE_COUNT}-molecule 3D Codex: organic compounds, biomolecules, pharmaceuticals, polyatomic ions, redox salts, and constitutional isomer families.`,
    keywords:
      'molecule codex, 3D molecules, constitutional isomers, polyatomic ions, redox salts, biochemistry, pharmaceuticals, Labo 118',
    ogImage: '/og-image-en.png',
    ogImageAlt: `${MOLECULE_COUNT}-molecule 3D Codex in Labo 118`,
    breadcrumbName: 'Codex',
    h1: `Codex of ${MOLECULE_COUNT} Molecules, Ions & Constitutional Isomers`,
    noscriptSummary:
      'Searchable 3D molecular encyclopedia with filters for ions, rings, isomers, and element composition, plus IUPAC names, VSEPR shapes, and molar mass.',
    noscriptHighlights: [
      'Biomolecules & pharma: DNA/RNA bases, glucose, amino acids, aspirin, caffeine, cisplatin',
      'Inorganic & redox species: transition sulfates like Fe₂(SO₄)₃, permanganates, dichromates',
      '29 grouped constitutional isomer families',
    ],
  },
  {
    id: 'en-missions',
    view: 'missions',
    locale: 'en',
    path: '/en/missions/',
    title: 'Missions, Noble Gas Badges & 29 Achievements | Labo 118',
    description:
      'Complete 117 softlock-free element unlock missions, earn all 7 Noble Gas badges, and unlock 29 chemistry achievements in Labo 118.',
    keywords:
      'chemistry missions, noble gas badges, lab achievements, daily molecule challenge, periodic progression, Labo 118',
    ogImage: '/og-image-en.png',
    ogImageAlt: 'Element unlock missions and Noble Gas badges in Labo 118',
    breadcrumbName: 'Missions & Badges',
    h1: 'Missions, Noble Gas Badges & Lab Achievements',
    noscriptSummary:
      'Complete 117-mission progression tree unlocking Z=2 through Z=118 starting solely from Hydrogen, alongside 7 Noble Gas period badges and 29 specialized achievements.',
    noscriptHighlights: [
      'Proven anti-softlock progression from Z=1 to Z=118',
      'Ionic charge (+/−) and Daily Molecule unlocked at Period 3',
      '29 achievements including Genetic Code, Neurochemist, Redox Master, Living Encyclopedia',
    ],
  },
];

const ROUTE_BY_VIEW_LOCALE = new Map<string, RouteSeoConfig>(
  ROUTE_CONFIGS.map((r) => [`${r.locale}:${r.view}`, r])
);

const PATH_LOOKUP = new Map<string, RouteSeoConfig>();
for (const cfg of ROUTE_CONFIGS) {
  const normalized = normalizePathname(cfg.path);
  PATH_LOOKUP.set(normalized, cfg);
}
// Common aliases in case users visit legacy/alt paths
PATH_LOOKUP.set('/en/lab', ROUTE_BY_VIEW_LOCALE.get('en:lab')!);
PATH_LOOKUP.set('/tableau', ROUTE_BY_VIEW_LOCALE.get('fr:periodic')!);
PATH_LOOKUP.set('/periodic-table', ROUTE_BY_VIEW_LOCALE.get('en:periodic')!);

export function normalizePathname(pathname: string): string {
  const clean = pathname.split('?')[0].split('#')[0].replace(/\/index\.html$/i, '') || '/';
  if (clean.length > 1 && clean.endsWith('/')) {
    return clean.slice(0, -1);
  }
  return clean;
}

export function getRouteSeoConfig(view: ActiveView, locale: SeoLocale): RouteSeoConfig {
  return ROUTE_BY_VIEW_LOCALE.get(`${locale}:${view}`) ?? ROUTE_CONFIGS[0];
}

export function resolveRouteFromPathname(pathname: string): RouteSeoConfig | null {
  return PATH_LOOKUP.get(normalizePathname(pathname)) ?? null;
}

export function getAbsoluteUrl(path: string): string {
  return `${SITE_URL}${path.startsWith('/') ? path : `/${path}`}`;
}

export function buildStructuredDataJsonLd(route: RouteSeoConfig): Record<string, unknown> {
  const isEn = route.locale === 'en';
  const homeRoute = getRouteSeoConfig('lab', route.locale);
  const pageUrl = getAbsoluteUrl(route.path);
  const homeUrl = getAbsoluteUrl(homeRoute.path);
  const imageUrl = getAbsoluteUrl(route.ogImage);

  const webSite = {
    '@type': 'WebSite',
    '@id': `${SITE_URL}/#website`,
    url: `${SITE_URL}/`,
    name: SITE_NAME,
    alternateName: isEn ? 'Labo 118 — Periodic Alchemy' : 'Labo 118 — Alchimie Périodique',
    inLanguage: ['fr-FR', 'en-US'],
  };

  const webApp = {
    '@type': ['WebApplication', 'LearningResource'],
    '@id': `${SITE_URL}/#app`,
    name: isEn ? 'Labo 118 — Periodic Alchemy' : 'Labo 118 — Alchimie Périodique',
    url: homeUrl,
    applicationCategory: 'EducationalApplication',
    applicationSubCategory: 'Chemistry Simulation',
    operatingSystem: 'Any',
    browserRequirements: 'Requires JavaScript and WebGL',
    isAccessibleForFree: true,
    inLanguage: isEn ? 'en' : 'fr',
    image: imageUrl,
    screenshot: imageUrl,
    description: route.description,
    educationalUse: isEn ? ['interactive simulation', 'self-study'] : ['simulation interactive', 'auto-apprentissage'],
    learningResourceType: isEn ? 'Interactive 3D simulation' : 'Simulation 3D interactive',
    about: [
      { '@type': 'Thing', name: isEn ? 'Chemistry' : 'Chimie' },
      { '@type': 'Thing', name: isEn ? 'Periodic table' : 'Tableau périodique des éléments' },
      { '@type': 'Thing', name: isEn ? 'Molecular geometry' : 'Géométrie moléculaire VSEPR' },
      { '@type': 'Thing', name: isEn ? 'Redox chemistry' : 'Oxydo-réduction' },
    ],
    offers: {
      '@type': 'Offer',
      price: '0',
      priceCurrency: 'EUR',
    },
    featureList: isEn
      ? [
          'Real-time 3D VSEPR molecule builder',
          `${MOLECULE_COUNT} craftable molecules, ions, rings, and isomers`,
          `Complete ${ELEMENT_COUNT}-element periodic table`,
          '117 anti-softlock progression missions',
          'Bilingual French / English interface',
        ]
      : [
          'Laboratoire 3D VSEPR temps réel',
          `${MOLECULE_COUNT} molécules, ions, cycles et isomères à découvrir`,
          `Tableau périodique complet des ${ELEMENT_COUNT} éléments`,
          '117 missions de progression garantie sans blocage',
          'Interface bilingue Français / Anglais',
        ],
  };

  const breadcrumbItems =
    route.view === 'lab'
      ? [
          {
            '@type': 'ListItem',
            position: 1,
            name: route.breadcrumbName,
            item: homeUrl,
          },
        ]
      : [
          {
            '@type': 'ListItem',
            position: 1,
            name: homeRoute.breadcrumbName,
            item: homeUrl,
          },
          {
            '@type': 'ListItem',
            position: 2,
            name: route.breadcrumbName,
            item: pageUrl,
          },
        ];

  const webPage = {
    '@type': 'WebPage',
    '@id': `${pageUrl}#webpage`,
    url: pageUrl,
    name: route.title,
    description: route.description,
    inLanguage: isEn ? 'en' : 'fr',
    isPartOf: { '@id': `${SITE_URL}/#website` },
    mainEntity: { '@id': `${SITE_URL}/#app` },
    breadcrumb: {
      '@type': 'BreadcrumbList',
      itemListElement: breadcrumbItems,
    },
  };

  const graph: Record<string, unknown>[] = [webSite, webApp, webPage];

  if (route.view === 'lab') {
    graph.push({
      '@type': 'FAQPage',
      mainEntity: isEn
        ? [
            {
              '@type': 'Question',
              name: 'What is Labo 118 — Periodic Alchemy?',
              acceptedAnswer: {
                '@type': 'Answer',
                text: `Labo 118 is a free interactive 3D chemistry game where you assemble atoms, discover ${MOLECULE_COUNT} real molecules, ions, and isomers, and unlock all ${ELEMENT_COUNT} elements starting only from Hydrogen (H).`,
              },
            },
            {
              '@type': 'Question',
              name: 'Do I need an account or server connection to play?',
              acceptedAnswer: {
                '@type': 'Answer',
                text: 'No. Labo 118 runs 100% locally in your browser with automatic localStorage saves and JSON import/export.',
              },
            },
            {
              '@type': 'Question',
              name: 'What chemistry concepts can you explore in Labo 118?',
              acceptedAnswer: {
                '@type': 'Answer',
                text: 'You can build single, double, and triple covalent bonds, cyclic rings, polyatomic ions, constitutional isomers, biomolecules, pharmaceuticals, and redox species like Fe2(SO4)3 or KMnO4 with live 3D VSEPR geometry.',
              },
            },
          ]
        : [
            {
              '@type': 'Question',
              name: 'Qu’est-ce que Labo 118 — Alchimie Périodique ?',
              acceptedAnswer: {
                '@type': 'Answer',
                text: `Labo 118 est un jeu éducatif gratuit de chimie en 3D où vous assemblez des atomes pour découvrir ${MOLECULE_COUNT} molécules réelles, ions et isomères et débloquer les ${ELEMENT_COUNT} éléments en partant de l’Hydrogène (H).`,
              },
            },
            {
              '@type': 'Question',
              name: 'Faut-il créer un compte pour jouer ?',
              acceptedAnswer: {
                '@type': 'Answer',
                text: 'Non. Tout fonctionne 100 % localement dans le navigateur avec sauvegarde automatique et import/export JSON.',
              },
            },
            {
              '@type': 'Question',
              name: 'Quelles notions de chimie sont abordées ?',
              acceptedAnswer: {
                '@type': 'Answer',
                text: 'Liaisons simples, doubles et triples, cycles aromatiques, ions polyatomiques, isomères de constitution, géométrie VSEPR 3D, biomolécules et couples d’oxydo-réduction (Fe₂(SO₄)₃, KMnO₄, K₂Cr₂O₇).',
              },
            },
          ],
    });
  }

  return {
    '@context': 'https://schema.org',
    '@graph': graph,
  };
}

function escapeHtmlAttr(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

export function buildSeoHeadBlock(route: RouteSeoConfig, gscToken?: string): string {
  const frAlt = getRouteSeoConfig(route.view, 'fr');
  const enAlt = getRouteSeoConfig(route.view, 'en');
  const canonicalUrl = getAbsoluteUrl(route.path);
  const ogImageUrl = getAbsoluteUrl(route.ogImage);
  const ogLocale = route.locale === 'en' ? 'en_US' : 'fr_FR';
  const ogAlternate = route.locale === 'en' ? 'fr_FR' : 'en_US';
  const jsonLd = JSON.stringify(buildStructuredDataJsonLd(route)).replace(/<\/script>/gi, '<\\/script>');

  const lines = [
    `<title>${escapeHtmlAttr(route.title)}</title>`,
    `<meta name="description" content="${escapeHtmlAttr(route.description)}" />`,
    `<meta name="keywords" content="${escapeHtmlAttr(route.keywords)}" />`,
    `<meta name="author" content="${SITE_NAME}" />`,
    `<meta name="application-name" content="${SITE_NAME}" />`,
    `<meta name="theme-color" content="#fcd34d" />`,
    `<meta name="color-scheme" content="light" />`,
    `<meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1" />`,
    `<meta name="googlebot" content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1" />`,
  ];

  if (gscToken && gscToken.trim().length > 0) {
    lines.push(`<meta name="google-site-verification" content="${escapeHtmlAttr(gscToken.trim())}" />`);
  }

  lines.push(
    `<link rel="canonical" href="${escapeHtmlAttr(canonicalUrl)}" />`,
    `<link rel="alternate" hreflang="fr" href="${escapeHtmlAttr(getAbsoluteUrl(frAlt.path))}" />`,
    `<link rel="alternate" hreflang="en" href="${escapeHtmlAttr(getAbsoluteUrl(enAlt.path))}" />`,
    `<link rel="alternate" hreflang="x-default" href="${escapeHtmlAttr(getAbsoluteUrl(frAlt.path))}" />`,
    `<link rel="icon" type="image/svg+xml" href="/favicon.svg" />`,
    `<link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png" />`,
    `<link rel="icon" type="image/png" sizes="192x192" href="/icon-192.png" />`,
    `<link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png" />`,
    `<link rel="manifest" href="/site.webmanifest" />`,
    `<meta property="og:type" content="website" />`,
    `<meta property="og:site_name" content="${SITE_NAME}" />`,
    `<meta property="og:title" content="${escapeHtmlAttr(route.title)}" />`,
    `<meta property="og:description" content="${escapeHtmlAttr(route.description)}" />`,
    `<meta property="og:url" content="${escapeHtmlAttr(canonicalUrl)}" />`,
    `<meta property="og:locale" content="${ogLocale}" />`,
    `<meta property="og:locale:alternate" content="${ogAlternate}" />`,
    `<meta property="og:image" content="${escapeHtmlAttr(ogImageUrl)}" />`,
    `<meta property="og:image:type" content="image/png" />`,
    `<meta property="og:image:width" content="1200" />`,
    `<meta property="og:image:height" content="630" />`,
    `<meta property="og:image:alt" content="${escapeHtmlAttr(route.ogImageAlt)}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${escapeHtmlAttr(route.title)}" />`,
    `<meta name="twitter:description" content="${escapeHtmlAttr(route.description)}" />`,
    `<meta name="twitter:image" content="${escapeHtmlAttr(ogImageUrl)}" />`,
    `<meta name="twitter:image:alt" content="${escapeHtmlAttr(route.ogImageAlt)}" />`,
    `<script type="application/ld+json">${jsonLd}</script>`
  );

  return lines.map((l) => `    ${l}`).join('\n');
}

export function buildNoscriptFallbackHtml(route: RouteSeoConfig): string {
  const isEn = route.locale === 'en';
  const navRoutes = ROUTE_CONFIGS.filter((r) => r.locale === route.locale);
  const altLocaleRoute = getRouteSeoConfig(route.view, isEn ? 'fr' : 'en');
  const navLinks = navRoutes
    .map((r) => `<a href="${escapeHtmlAttr(r.path)}">${escapeHtmlAttr(r.breadcrumbName)}</a>`)
    .join(' · ');
  const listItems = route.noscriptHighlights
    .map((item) => `<li>${escapeHtmlAttr(item)}</li>`)
    .join('');

  return `<noscript>
      <main style="font-family:system-ui,-apple-system,sans-serif;max-width:860px;margin:2rem auto;padding:1.5rem;line-height:1.6;color:#18181b;background:#fffdf7;border:2px solid #18181b;border-radius:16px">
        <header>
          <p><strong>${SITE_NAME}</strong> — ${isEn ? 'Interactive 3D Chemistry' : 'Chimie 3D Interactive'}</p>
          <nav aria-label="${isEn ? 'Primary navigation' : 'Navigation principale'}">${navLinks} · <a href="${escapeHtmlAttr(altLocaleRoute.path)}">${isEn ? 'Version française' : 'English version'}</a></nav>
        </header>
        <h1>${escapeHtmlAttr(route.h1)}</h1>
        <p>${escapeHtmlAttr(route.noscriptSummary)}</p>
        <ul>${listItems}</ul>
        <p>${isEn ? 'Enable JavaScript and WebGL to launch the interactive 3D molecular workbench.' : 'Activez JavaScript et WebGL pour lancer la paillasse moléculaire 3D interactive.'}</p>
      </main>
    </noscript>`;
}

export function buildSitemapXml(lastmodIso: string): string {
  const views: ActiveView[] = ['lab', 'periodic', 'codex', 'missions'];
  const urlEntries: string[] = [];

  for (const view of views) {
    const fr = getRouteSeoConfig(view, 'fr');
    const en = getRouteSeoConfig(view, 'en');
    const priority = view === 'lab' ? '1.0' : '0.85';
    const changefreq = view === 'codex' ? 'weekly' : 'monthly';

    for (const current of [fr, en]) {
      const currentPriority = current.id === 'fr-lab' ? '1.0' : current.id === 'en-lab' ? '0.95' : priority;
      urlEntries.push(`  <url>
    <loc>${getAbsoluteUrl(current.path)}</loc>
    <lastmod>${lastmodIso}</lastmod>
    <changefreq>${changefreq}</changefreq>
    <priority>${currentPriority}</priority>
    <xhtml:link rel="alternate" hreflang="fr" href="${getAbsoluteUrl(fr.path)}" />
    <xhtml:link rel="alternate" hreflang="en" href="${getAbsoluteUrl(en.path)}" />
    <xhtml:link rel="alternate" hreflang="x-default" href="${getAbsoluteUrl(fr.path)}" />
  </url>`);
    }
  }

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:xhtml="http://www.w3.org/1999/xhtml">
${urlEntries.join('\n')}
</urlset>
`;
}

function upsertMetaTag(attrName: 'name' | 'property', attrValue: string, content: string): void {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attrName}="${attrValue}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attrName, attrValue);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function upsertLinkTag(rel: string, attrs: Record<string, string>, selectorSuffix = ''): void {
  const selector = `link[rel="${rel}"]${selectorSuffix}`;
  let el = document.head.querySelector<HTMLLinkElement>(selector);
  if (!el) {
    el = document.createElement('link');
    el.setAttribute('rel', rel);
    document.head.appendChild(el);
  }
  for (const [k, v] of Object.entries(attrs)) {
    el.setAttribute(k, v);
  }
}

export function syncDocumentSeo(view: ActiveView, locale: SeoLocale): void {
  if (typeof document === 'undefined') return;
  const route = getRouteSeoConfig(view, locale);
  const frAlt = getRouteSeoConfig(view, 'fr');
  const enAlt = getRouteSeoConfig(view, 'en');
  const canonicalUrl = getAbsoluteUrl(route.path);
  const ogImageUrl = getAbsoluteUrl(route.ogImage);

  document.documentElement.lang = locale;
  document.title = route.title;

  upsertMetaTag('name', 'description', route.description);
  upsertMetaTag('name', 'keywords', route.keywords);
  upsertMetaTag('property', 'og:title', route.title);
  upsertMetaTag('property', 'og:description', route.description);
  upsertMetaTag('property', 'og:url', canonicalUrl);
  upsertMetaTag('property', 'og:locale', locale === 'en' ? 'en_US' : 'fr_FR');
  upsertMetaTag('property', 'og:locale:alternate', locale === 'en' ? 'fr_FR' : 'en_US');
  upsertMetaTag('property', 'og:image', ogImageUrl);
  upsertMetaTag('property', 'og:image:alt', route.ogImageAlt);
  upsertMetaTag('name', 'twitter:title', route.title);
  upsertMetaTag('name', 'twitter:description', route.description);
  upsertMetaTag('name', 'twitter:image', ogImageUrl);
  upsertMetaTag('name', 'twitter:image:alt', route.ogImageAlt);

  upsertLinkTag('canonical', { href: canonicalUrl });
  upsertLinkTag('alternate', { hreflang: 'fr', href: getAbsoluteUrl(frAlt.path) }, '[hreflang="fr"]');
  upsertLinkTag('alternate', { hreflang: 'en', href: getAbsoluteUrl(enAlt.path) }, '[hreflang="en"]');
  upsertLinkTag(
    'alternate',
    { hreflang: 'x-default', href: getAbsoluteUrl(frAlt.path) },
    '[hreflang="x-default"]'
  );

  let jsonLdEl = document.head.querySelector<HTMLScriptElement>('script[type="application/ld+json"]');
  if (!jsonLdEl) {
    jsonLdEl = document.createElement('script');
    jsonLdEl.type = 'application/ld+json';
    document.head.appendChild(jsonLdEl);
  }
  jsonLdEl.textContent = JSON.stringify(buildStructuredDataJsonLd(route));
}
