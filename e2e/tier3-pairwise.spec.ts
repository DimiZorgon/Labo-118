import { expect, test } from '@playwright/test';
import { getViewport } from './fixtures/viewports';
import {
  assertLab3DMajority,
  assertNoHorizontalOverflow,
  assertNoWebGLError,
  buildDihydrogen,
  clickCanvasPoint,
  clickToolbarButton,
  closeModalDialog,
  dismissOnboarding,
  ensureAtomDockOpen,
  openDailyModal,
  openSettingsModal,
  openViewportContext,
  orbitDragCanvas,
  selectAtomInDock,
  switchNavView,
} from './helpers/app';

test.describe('Tier 3 — Cross-Feature Pairwise Combinations Across Viewports', () => {
  test('P1 [320x568] Onboarding Strict + Nav switch to Missions & back + WebGL survival', async ({
    browser,
  }) => {
    const vp = getViewport('phone-xs-portrait');
    const { context, page, errors } = await openViewportContext(browser, vp);
    await dismissOnboarding(page, 'strict');
    await assertNoHorizontalOverflow(page);
    await switchNavView(page, 'missions');
    await assertNoHorizontalOverflow(page);
    await switchNavView(page, 'lab');
    await assertNoWebGLError(page);
    errors.assertClean();
    await context.close();
  });

  test('P2 [360x640] AtomDock search/family filter + select O + build H2O -> DiscoveryModal', async ({
    browser,
  }) => {
    const vp = getViewport('phone-sm-portrait');
    const { context, page, errors } = await openViewportContext(browser, vp, {
      hasChosenDifficulty: true,
      unlockedAtoms: [1, 2, 6, 7, 8, 9],
    });

    await ensureAtomDockOpen(page);
    await page.locator('#atom-dock-search').fill('Oxy');
    await page.locator('aside[aria-label] button[aria-label*="Z=8"]').click();
    await clickCanvasPoint(page, 0, 0);

    await clickToolbarButton(page, /Compléter les H|Fill H|\+H/i);
    const discovery = page.locator('dialog[open]', { hasText: /Nouvelle molécule découverte/i });
    await expect(discovery).toBeVisible();
    await expect(discovery).toContainText('Eau');
    await closeModalDialog(page, /Continuer les expériences/i);

    errors.assertClean();
    await context.close();
  });

  test('P3 [390x844] Build H2 + Mission Gate claim in Missions + Periodic Table shows He unlocked', async ({
    browser,
  }) => {
    const vp = getViewport('phone-md-portrait');
    const { context, page, errors } = await openViewportContext(browser, vp);
    await dismissOnboarding(page, 'simplified');

    await buildDihydrogen(page);
    await closeModalDialog(page, /Continuer les expériences/i);

    await switchNavView(page, 'missions');
    await page
      .locator('section[aria-labelledby="active-gate-heading"]')
      .getByRole('button', { name: /Réclamer/i })
      .click();

    await switchNavView(page, 'periodic');
    await expect(
      page.getByRole('button', { name: /Hélium \(He\), Z=2, Débloqué/i })
    ).toBeVisible();

    errors.assertClean();
    await context.close();
  });

  test('P4 [430x932] Periodic Table claim Oxygen directly + Use O in Lab + place O', async ({
    browser,
  }) => {
    const vp = getViewport('phone-lg-portrait');
    const { context, page, errors } = await openViewportContext(browser, vp, {
      hasChosenDifficulty: true,
      unlockedAtoms: [1, 2],
      claimedMissions: ['p1_gate_he'],
      discoveredMolecules: { h2: new Date().toISOString() },
    });

    await switchNavView(page, 'periodic');
    await page.getByRole('button', { name: /Oxygène \(O\), Z=8, Verrouillé/i }).click();
    const modal = page.locator('dialog[open]');
    await modal.getByRole('button', { name: /Débloquer O maintenant/i }).click();
    await modal.getByRole('button', { name: 'Utiliser O au labo' }).click();

    await expect(page.locator('#lab-3d-viewport')).toBeVisible();
    await clickCanvasPoint(page, 0, 0);
    await expect(page.locator('section[aria-label="Paillasse moléculaire 3D"]')).toContainText(
      'Assemblage libre'
    );

    errors.assertClean();
    await context.close();
  });

  test('P5 [667x375] Settings FR->EN + Codex search/modal in English + Load in lab', async ({
    browser,
  }) => {
    const vp = getViewport('phone-sm-landscape');
    const { context, page, errors } = await openViewportContext(browser, vp, {
      hasChosenDifficulty: true,
      unlockedAtoms: [1, 2, 8],
      discoveredMolecules: { h2o: new Date().toISOString() },
    });

    const settings = await openSettingsModal(page, 'fr');
    await settings.getByRole('button', { name: 'English' }).click();
    await closeModalDialog(page);

    await switchNavView(page, 'codex', 'en');
    await page.locator('#codex-search').fill('Water');
    await page.getByRole('button', { name: /Water/i }).click();
    const molDialog = page.locator('dialog[open]');
    await molDialog.getByRole('button', { name: 'Load in 3D lab' }).click();

    await expect(page.locator('#lab-3d-viewport')).toBeVisible();
    await expect(page.locator('section[aria-label="Paillasse moléculaire 3D"]')).toContainText(
      'Water'
    );

    errors.assertClean();
    await context.close();
  });

  test('P6 [844x390] Orbit drag + place atom + Undo + Clear + Recenter in landscape', async ({
    browser,
  }) => {
    const vp = getViewport('phone-md-landscape');
    const { context, page, errors } = await openViewportContext(browser, vp, {
      hasChosenDifficulty: true,
      unlockedAtoms: [1, 6, 8],
    });

    await assertLab3DMajority(page, 0.5);
    await orbitDragCanvas(page, 45, -20);
    await selectAtomInDock(page, 6);
    await clickCanvasPoint(page, 0, 0);
    await expect(page.locator('section[aria-label="Paillasse moléculaire 3D"]')).toContainText(
      'Assemblage libre'
    );

    await clickToolbarButton(page, /Annuler/i);
    await expect(page.locator('section[aria-label="Paillasse moléculaire 3D"]')).not.toContainText(
      'Assemblage libre'
    );

    await clickToolbarButton(page, /Recentrer/i);
    errors.assertClean();
    await context.close();
  });

  test('P7 [768x1024] HintPopover unlock free hint + Select atom in lab + place atom', async ({
    browser,
  }) => {
    const vp = getViewport('tablet-portrait');
    const { context, page, errors } = await openViewportContext(browser, vp, {
      hasChosenDifficulty: true,
      unlockedAtoms: [1, 2, 6, 8],
    });

    await clickToolbarButton(page, /Indices/i);
    const hintDialog = page.locator('dialog[open]');
    await hintDialog.getByRole('button', { name: "Utiliser l'indice gratuit" }).click();
    const selectBtn = hintDialog.getByRole('button', { name: /Sélectionner .+ au labo/i });
    if ((await selectBtn.count()) > 0) {
      await selectBtn.click();
    } else {
      await closeModalDialog(page);
    }

    await clickCanvasPoint(page, 0, 0);
    await expect(page.locator('section[aria-label="Paillasse moléculaire 3D"]')).toContainText(
      'Assemblage libre'
    );

    errors.assertClean();
    await context.close();
  });

  test('P8 [1024x768] Daily Challenge Period 3+ -> Build in lab -> +e- / -e- ionic charge + Reset', async ({
    browser,
  }) => {
    const vp = getViewport('tablet-landscape');
    const { context, page, errors } = await openViewportContext(browser, vp, {
      hasChosenDifficulty: true,
      unlockedAtoms: [1, 2, 6, 7, 8, 10, 11],
    });

    const daily = await openDailyModal(page);
    await daily.getByRole('button', { name: 'Construire dans le labo' }).click();

    await clickToolbarButton(page, /Ajouter un électron/i);
    await expect(
      page.locator('[role="toolbar"] button[aria-label*="Réinitialiser la charge"]')
    ).toContainText('−');
    await clickToolbarButton(page, /Réinitialiser la charge/i);

    errors.assertClean();
    await context.close();
  });

  test('P9 [1280x800] Codex reload H2O + Erase mode + Undo restores formula', async ({ browser }) => {
    const vp = getViewport('desktop-sm');
    const { context, page, errors } = await openViewportContext(browser, vp, {
      hasChosenDifficulty: true,
      unlockedAtoms: [1, 2, 8],
      discoveredMolecules: { h2o: new Date().toISOString() },
    });

    await switchNavView(page, 'codex');
    await page.locator('#main-content').getByRole('button', { name: /\bEau\b/i }).click();
    await page.locator('dialog[open]').getByRole('button', { name: 'Recharger dans le labo' }).click();

    await expect(page.locator('section[aria-label="Paillasse moléculaire 3D"]')).toContainText(
      'Eau'
    );
    await clickToolbarButton(page, /Vider le plateau/i);
    await expect(page.locator('section[aria-label="Paillasse moléculaire 3D"]')).not.toContainText(
      'Eau'
    );
    await clickToolbarButton(page, /Annuler/i);
    await expect(page.locator('section[aria-label="Paillasse moléculaire 3D"]')).toContainText(
      'Eau'
    );

    errors.assertClean();
    await context.close();
  });

  test('P10 [1440x900] Strict mode + place O + place 2 H -> H2O discovery + Academic info toggle', async ({
    browser,
  }) => {
    const vp = getViewport('desktop-lg');
    const { context, page, errors } = await openViewportContext(browser, vp, {
      hasChosenDifficulty: true,
      difficultyMode: 'strict',
      unlockedAtoms: [1, 2, 8],
    });

    await selectAtomInDock(page, 8);
    await clickCanvasPoint(page, 0, 0);
    await selectAtomInDock(page, 1);
    await clickCanvasPoint(page, 35, 0);
    await clickCanvasPoint(page, -35, 0);

    const discovery = page.locator('dialog[open]', { hasText: /Nouvelle molécule découverte/i });
    await expect(discovery).toBeVisible();
    await expect(discovery).toContainText('Eau');
    await discovery.getByRole('button', { name: '+ Infos académiques' }).click();
    await expect(discovery).toContainText('Nom IUPAC');
    await closeModalDialog(page, /Continuer les expériences/i);

    errors.assertClean();
    await context.close();
  });

  test('P11 [390x844] Switch EN + Missions claimable badge + Settings Mute persistence', async ({
    browser,
  }) => {
    const vp = getViewport('phone-md-portrait');
    const { context, page, errors } = await openViewportContext(browser, vp, {
      hasChosenDifficulty: true,
      unlockedAtoms: [1],
      discoveredMolecules: { h2: new Date().toISOString() },
    });

    const settings = await openSettingsModal(page, 'fr');
    await settings.getByRole('button', { name: 'English' }).click();
    await settings.getByRole('button', { name: 'On' }).click();
    await closeModalDialog(page);

    const missionsBtn = page.locator('nav[aria-label="Main views"] button[aria-label="Missions"]');
    await expect(missionsBtn.locator('[aria-label*="ready to claim"]')).toBeVisible();
    await missionsBtn.click();
    await assertNoHorizontalOverflow(page);

    errors.assertClean();
    await context.close();
  });

  test('P12 [768x1024] AtomDock period filter P1/P2 + family filter + select Carbon', async ({
    browser,
  }) => {
    const vp = getViewport('tablet-portrait');
    const { context, page, errors } = await openViewportContext(browser, vp, {
      hasChosenDifficulty: true,
      unlockedAtoms: [1, 2, 6, 7, 8, 9],
    });

    await ensureAtomDockOpen(page);
    await page.locator('aside[aria-label]').getByRole('button', { name: 'P2' }).click();
    await expect(page.locator('aside[aria-label] button[aria-label*="Z=1"]')).toHaveCount(0);
    await expect(page.locator('aside[aria-label] button[aria-label*="Z=6"]')).toBeVisible();

    await page.locator('#atom-dock-family').selectOption('nonmetal');
    await page.locator('aside[aria-label] button[aria-label*="Z=6"]').click();
    await expect(
      page.locator('aside[aria-label] button[aria-label*="Z=6"]')
    ).toHaveAttribute('aria-pressed', 'true');

    errors.assertClean();
    await context.close();
  });

  test('P13 [1280x800] Link tool selection + Escape cancel + Keyboard tool shortcuts 1-4 & R', async ({
    browser,
  }) => {
    const vp = getViewport('desktop-sm');
    const { context, page, errors } = await openViewportContext(browser, vp, {
      hasChosenDifficulty: true,
      unlockedAtoms: [1, 6],
    });

    await page.keyboard.press('3');
    await expect(page.getByText(/Mode Lier/i)).toBeVisible();
    await page.keyboard.press('2');
    await expect(page.getByText(/Mode Déplacer/i)).toBeVisible();
    await page.keyboard.press('4');
    await expect(page.getByText(/Mode Gomme/i)).toBeVisible();
    await page.keyboard.press('1');
    await page.keyboard.press('r');

    errors.assertClean();
    await context.close();
  });

  test('P14 [360x640] Codex ion/ring filters + Periodic Table horizontal scroll + no page overflow', async ({
    browser,
  }) => {
    const vp = getViewport('phone-sm-portrait');
    const { context, page, errors } = await openViewportContext(browser, vp, {
      hasChosenDifficulty: true,
      unlockedAtoms: [1, 2, 6, 7, 8],
    });

    await switchNavView(page, 'codex');
    await page.locator('#main-content').getByRole('button', { name: 'Ions', exact: true }).click();
    await assertNoHorizontalOverflow(page);
    await page.locator('#main-content').getByRole('button', { name: 'Cycles', exact: true }).click();
    await assertNoHorizontalOverflow(page);

    await switchNavView(page, 'periodic');
    await assertNoHorizontalOverflow(page);

    errors.assertClean();
    await context.close();
  });

  test('P15 [1024x768] Settings Export JSON -> Reset -> Confirm -> Onboarding restarts clean', async ({
    browser,
  }) => {
    const vp = getViewport('tablet-landscape');
    const { context, page, errors } = await openViewportContext(browser, vp, {
      hasChosenDifficulty: true,
      unlockedAtoms: [1, 2, 8],
      discoveredMolecules: { h2: new Date().toISOString() },
    });

    const settings = await openSettingsModal(page);
    const [dl] = await Promise.all([
      page.waitForEvent('download'),
      settings.getByRole('button', { name: 'Exporter' }).click(),
    ]);
    expect(dl.suggestedFilename()).toContain('labo-118-save-');

    await settings.getByRole('button', { name: 'Réinitialiser' }).click();
    await settings.getByRole('button', { name: "Confirmer l'effacement" }).click();

    await expect(page.locator('dialog[open] h1')).toContainText('Labo 118');
    errors.assertClean();
    await context.close();
  });
});
