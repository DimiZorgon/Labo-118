---
title: "Labo 118 · Alchimie Périodique 3D"
date: 2026-11-27
description: "Jeu éducatif de découverte chimique en 3D dans le navigateur — assemblage libre d'atomes avec solveur VSEPR temps réel, 550 molécules (ions, cycles, isomères) et 118 éléments du tableau périodique à débloquer hors-ligne."
stack:
  - React
  - TypeScript
  - Three.js
  - Tailwind CSS
  - Zustand
  - Vite
category: Développement Web
featured: true
github: 'https://github.com/DimiZorgon/Labo-118'
images:
  - '/images/projets/labo-118/labo-3d.png'
  - '/images/projets/labo-118/tableau-periodique.png'
  - '/images/projets/labo-118/codex-molecules.png'
  - '/images/projets/labo-118/missions-badges.png'
---

## Contexte

Conception d'un jeu web ludique et pédagogique inspiré de *Little Alchemy*, transposé à la chimie moléculaire en 3D temps réel. Destiné aux étudiants (sciences, ingénierie, biologie) comme au grand public, **Labo 118** propose une direction artistique claire néo-brutaliste / cahier de sciences et fonctionne **100 % localement dans le navigateur** sans backend ni compte requis.

Le joueur débute avec l'**Hydrogène (H)** uniquement et assemble librement des molécules en 3D pour remplir les **118 éléments du tableau périodique**, en franchissant les 7 paliers des **gaz nobles** (He, Ne, Ar, Kr, Xe, Rn, Og).

## Fonctionnalités Clés

- **Laboratoire 3D interactif** : Placement libre d'atomes avec aimantation (*snapping*), création de cycles, outil gomme, historique d'annulation (`Ctrl+Z`), complétion intelligente des hydrogènes (`+H`) et caméra orbitale 360° à rendu *cel-shaded* léger.
- **Chimie automatique & géométrie VSEPR** : Déduction automatique des liaisons simples, doubles et triples selon les valences, relaxation géométrique 3D temps réel (linéaire, coudée, trigonale, tétraédrique, cycles) et contrôle ergonomique des électrons (`−e⁻` / `Neutre` / `+e⁻`) pour former cations et anions dès la Période 3.
- **Base de 550 molécules & isomères** : Corps simples, oxydes, halogénures, métaux, ions, cycles aromatiques/hétérocycles, molécules pharmaceutiques et familles d'isomères de constitution regroupés en accordéons dans le Codex (avec aperçu 3D et fiche détaillé).
- **Progression anti-softlock (118 éléments)** : 117 missions de déblocage vérifiées mathématiquement, 15 succès, système d'indices concrets à 3 niveaux (atome de départ, formule, squelette), défi *Molécule du jour*, *Quel est son nom ?* et 2 modes de difficulté (*Découverte* simplifié ou *Chimiste* strict).
- **Bilingue FR / EN & sauvegarde portable** : Traduction complète sans rechargement, bruitages synthétisés hors-ligne (Web Audio API), persistance `localStorage` résiliente et export/import JSON de la progression.

## Défis Techniques & Architecture

- **Reconnaissance par isomorphisme de graphe** : Identification exacte des molécules par empreinte canonique de graphe + charge globale, permettant de distinguer les isomères de constitution (ex. éthanol vs éther diméthylique) tout en débloquant ensemble les stéréoisomères.
- **Solveur 3D léger & réactif** : Combinaison de règles VSEPR simplifiées et d'une relaxation force-directed 3D avec interpolation douce (*lerp*), sans moteur physique lourd ni post-processing coûteux.
- **Complétion `+H` guidée par le catalogue** : Algorithme déterministe saturant les valences libres en privilégiant les molécules réelles atteignables du catalogue plutôt qu'une simple saturation naïve.
- **Vérification & robustesse** : 46 tests automatisés (Vitest) validant l'unicité des empreintes canoniques, la déduction d'ordre de liaison et la garantie mathématique d'atteignabilité des 118 éléments ; durcissement CSP, `WebGLErrorBoundary` et stockage sécurisé.
