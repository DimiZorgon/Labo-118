# Labo 118 — Alchimie Périodique

Application web éducative et ludique d’assemblage moléculaire en **3D temps réel** inspirée de *Little Alchemy*, conçue pour découvrir des molécules réelles, explorer les isomères et ions, et compléter les **118 éléments du tableau périodique**.

Fonctionnement **100 % local dans le navigateur** (sauvegarde automatique dans `localStorage`, sans compte ni serveur requis).

## Fonctionnalités principales

- **Laboratoire 3D interactif (Three.js / React Three Fiber)** :
  - Billes CPK stylisées néo-rétro / manga avec symbole chimique toujours lisible face caméra.
  - Placement par clic ou glisser-déposer depuis la barre d’atomes avec **aimantation** et **liaison fantôme en pointillés**.
  - Outil **Déplacer** (ou `Shift+glisser`) pour repositionner un atome ou aimanter deux fragments, outil **Lier (cycles)** pour fermer facilement les cycles aromatiques/aliphatiques, outil **Gomme** (ou clic droit), bouton **Compléter les H**, **Annuler (`Ctrl+Z`)**, **Poubelle**, **Recentrer la vue**.
  - **Déduction automatique de l’ordre des liaisons** (simples, doubles, triples, cycles aromatiques, ions polyatomiques).
  - **Solveur géométrique 3D VSEPR + force-directed** avec interpolation douce (linéaire 180°, coudée 104.5°, trigonale plane 120°, pyramidale 107°, tétraédrique 109.5°, plan carré).
- **Deux modes de difficulté (modifiables à tout moment dans les Paramètres)** :
  - **Mode Découverte (Simplifié)** : tolérance sur les valences intermédiaires et aide visuelle sur les ports libres.
  - **Mode Chimiste (Strict)** : respect rigoureux de la valence maximale / règle de l’octet.
- **Reconnaissance topologique & gestion des isomères** :
  - Empreinte canonique `(formule_brute, topologie_canonique)` distinguant chaque **isomère de constitution** (ex. Éthanol vs Éther diméthylique, Hydroquinone vs Résorcinol, Acide acétique vs Formiate de méthyle).
  - Déblocage groupé automatique des **stéréoisomères / conformères / formes résonantes**.
- **Progression anti-softlock garantie 118/118** :
  - Départ avec **Hydrogène (H)** uniquement.
  - **7 Badges des Gaz Nobles** ($\text{He}, \text{Ne}, \text{Ar}, \text{Kr}, \text{Xe}, \text{Rn}, \text{Og}$) déverrouillant les périodes 1 à 7.
  - **Système d’Ions (`+`/`−`)** et **Molécule du jour** débloqués après la Période 2 (Badge Néon).
  - Mode quotidien **« Quel est son nom ? » (Quiz 3D)** : identifiez une molécule par son nom ou sa formule pour gagner 5 Nₐ.
  - Monnaie **$N_A$** calibrée (1 Nₐ par atome, missions de 1/3/5/10 Nₐ, 20 Nₐ par palier), recharge passive anti-blocage et **carnet d’indices graduels à l’ampoule**.
- **Catalogue enrichi de molécules et 118 éléments** :
  - Chimie générale et organique, familles d’isomères, ions polyatomiques et solutions aqueuses multi-composants, avec des molécules pharmaceutiques emblématiques (*Paracétamol, Aspirine, Caféine, Cisplatine, Acide ascorbique, Dopamine, Histamine, Nicotinamide, 5-Fluorouracile, Phloroglucinol, Hydroquinone, Résorcinol, Hydroxyurée*).
- **Audio synthétisé (Web Audio API)** : zéro dépendance externe, bouton Muet accessible en permanence.
- **Architecture i18n** : textes centralisés dans `src/i18n/fr.json` et `src/i18n/en.json`.

---

## Démarrage rapide

```bash
npm install
npm run dev
```

Sur Windows PowerShell si `npm.ps1` est bloqué par la politique d’exécution : utilisez `npm.cmd` et `npx.cmd`.

### Commandes disponibles

| Commande | Action |
| --- | --- |
| `npm run dev` | Lance le serveur de développement Vite |
| `npm run build` | Vérification TypeScript (`tsc -b`) + build production |
| `npm test` | Exécute la suite Vitest (chimie, isomères, VSEPR, preuve anti-softlock 118/118, importeur) |
| `npm run import:molecules -- <fichier.json\|.csv>` | Valide et transforme localement un catalogue JSON ou CSV de molécules |

---

## Valider et préparer un catalogue JSON / CSV de molécules

Le script CLI [`scripts/import-molecules.ts`](scripts/import-molecules.ts) permet de valider et nettoyer en local un grand jeu de molécules (jusqu’à 1 000+ entrées) en filtrant automatiquement :
- les biomolécules géantes / anticorps monoclonaux (`-mab`, `-cept`, `Insulin`, `Heparin`, `Albumin`, `Vancomycin`…),
- les formulations salines redondantes (`hydrochloride`, `maleate`, `tartrate`, `sodium salt`… sauf `is_inorganic_salt: true`),
- les molécules dépassant la taille maximale (`--max-atoms=35` par défaut),
- les graphes non connexes, valences aberrantes et doublons topologiques.

Il calcule automatiquement `canonical_graph_hash`, la formule brute, `atom_count`, `has_ring`, la masse molaire et regroupe automatiquement les **isomères de constitution** (`isomer_group_key`).

### 1. Simulation à sec (Dry-run) sur l’échantillon fourni

```bash
npm run import:molecules -- scripts/sample-import-pharma.json
```

### 2. Exporter un catalogue JSON validé et normalisé

```bash
npm run import:molecules -- mon-catalogue-1000.json --max-atoms=35 --out-json=catalogue-valide.json
```
