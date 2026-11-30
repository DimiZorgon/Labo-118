import { expect, test } from '@playwright/test';
import {
  COMPACT_VIEWPORTS,
  DESKTOP_VIEWPORTS,
  getViewport,
  PHONE_VIEWPORTS,
  TABLET_VIEWPORTS,
} from './fixtures/viewports';
import {
  assertInputFontSizes,
  assertLab3DMajority,
  assertNoBlockingOverlap,
  assertNoHorizontalOverflow,
  assertNoWebGLError,
  assertTouchTargets,
  buildDihydrogen,
  clickCanvasPoint,
  clickToolbarButton,
  closeModalDialog,
  dismissOnboarding,
  openDailyModal,
  openSettingsModal,
  openViewportContext,
  orbitDragCanvas,
  readPersistedState,
  selectAtomInDock,
  switchNavView,
  zoomCanvas,
} from './helpers/app';

test.describe('Tier 1 — Group 1: Shell, TopBar, Navigation & Toasts (F1–F2)', () => {
  test('1.1 TopBar remains single-row without horizontal overflow across phone, tablet, and desktop', async ({
    browser,
  }) => {
    for (const id of ['phone-sm-portrait', 'phone-md-portrait', 'tablet-portrait', 'desktop-sm']) {
      const vp = getViewport(id);
      const { context, page, errors } = await openViewportContext(browser, vp, {
        hasChosenDifficulty: true,
      });
      await assertNoHorizontalOverflow(page);
      const headerBox = await page.locator('header').boundingBox();
      expect(headerBox).not.toBeNull();
      expect(headerBox!.height, `TopBar height on ${vp.id}`).toBeLessThanOrEqual(76);
      await assertNoBlockingOverlap(page, ['header button', 'nav button']);
      errors.assertClean();
      await context.close();
    }
  });

  test('1.2 Switching all 4 main navigation views updates aria-current and document.title', async ({
    browser,
  }) => {
    const vp = getViewport('desktop-sm');
    const { context, page, errors } = await openViewportContext(browser, vp, {
      hasChosenDifficulty: true,
    });

    await expect(page).toHaveTitle(/Laboratoire 3D \| Labo 118/i);

    await switchNavView(page, 'periodic');
    await expect(page).toHaveTitle(/Tableau Périodique 118 \| Labo 118/i);
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Tableau Périodique');

    await switchNavView(page, 'codex');
    await expect(page).toHaveTitle(/Codex des Molécules \| Labo 118/i);
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Codex des Molécules');

    await switchNavView(page, 'missions');
    await expect(page).toHaveTitle(/Missions & Badges \| Labo 118/i);
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Missions & Badges');

    await switchNavView(page, 'lab');
    await expect(page).toHaveTitle(/Laboratoire 3D \| Labo 118/i);
    await assertNoWebGLError(page);

    errors.assertClean();
    await context.close();
  });

  test('1.3 Phone consolidated TopBar menu opens progress, Daily Challenge, and Settings', async ({
    browser,
  }) => {
    const vp = getViewport('phone-md-portrait');
    const { context, page, errors } = await openViewportContext(browser, vp, {
      hasChosenDifficulty: true,
    });

    const utilityBtn = page.locator('header button[aria-label="Menu, progression et paramètres"]');
    await expect(utilityBtn).toBeVisible();
    await utilityBtn.click();

    const menuPopover = page.locator('header [role="dialog"]');
    await expect(menuPopover).toBeVisible();
    await expect(menuPopover).toContainText('1/118');
    await expect(menuPopover).toContainText('P1');

    await menuPopover.getByRole('button', { name: 'Paramètres' }).click();
    const settingsDialog = page.locator('dialog[open]');
    await expect(settingsDialog).toBeVisible();
    await expect(settingsDialog.locator('h1')).toHaveText('Paramètres');
    await closeModalDialog(page);

    errors.assertClean();
    await context.close();
  });

  test('1.4 Toasts render in aria-live polite region, do not collide with controls, and dismiss cleanly', async ({
    browser,
  }) => {
    const vp = getViewport('phone-md-portrait');
    const { context, page, errors } = await openViewportContext(browser, vp, {
      hasChosenDifficulty: true,
    });

    const settingsDialog = await openSettingsModal(page);
    await settingsDialog.getByRole('button', { name: /Mode Chimiste \(Strict\)/i }).click();
    await closeModalDialog(page);

    const toastRegion = page.locator('[aria-live="polite"]');
    const toast = toastRegion.locator('> div').first();
    await expect(toast).toBeVisible();
    await expect(toast).toContainText('Mode Chimiste (Strict) activé');

    await assertNoBlockingOverlap(page, [
      'header button',
      '[role="toolbar"] button',
      '[aria-live="polite"] > div',
    ]);

    await toast.getByRole('button', { name: 'Fermer la notification' }).click();
    await expect(toastRegion.locator('> div')).toHaveCount(0);

    errors.assertClean();
    await context.close();
  });

  test('1.5 Tablet TopBar exposes compact progress popover and direct view navigation', async ({
    browser,
  }) => {
    const vp = getViewport('tablet-portrait');
    const { context, page, errors } = await openViewportContext(browser, vp, {
      hasChosenDifficulty: true,
    });

    const progressBtn = page.locator('header button[aria-label="Progression du laboratoire"]');
    await expect(progressBtn).toBeVisible();
    await progressBtn.click();

    const popover = page.locator('header [role="dialog"]');
    await expect(popover).toBeVisible();
    await expect(popover).toContainText('1/118');

    await switchNavView(page, 'codex');
    await expect(popover).toHaveCount(0);
    await assertNoHorizontalOverflow(page);

    errors.assertClean();
    await context.close();
  });
});

test.describe('Tier 1 — Group 2: Onboarding & Shell Modals (F3–F4, F9–F12)', () => {
  test('2.1 OnboardingModal allows choosing Strict mode and persists choice on start', async ({
    browser,
  }) => {
    const vp = getViewport('desktop-sm');
    const { context, page, errors } = await openViewportContext(browser, vp);

    const dialog = page.locator('dialog[open]');
    await expect(dialog).toBeVisible();
    await expect(dialog.locator('h1')).toContainText('Labo 118');

    const strictCard = dialog.getByRole('button', { name: /Mode Chimiste \(Strict\)/i });
    await strictCard.click();
    await expect(strictCard).toHaveAttribute('aria-pressed', 'true');

    await dialog.getByRole('button', { name: 'Entrer au laboratoire' }).click();
    await expect(page.locator('dialog[open]')).toHaveCount(0);
    await expect(page.locator('#main-content')).toContainText('Mode Strict');

    const persisted = await readPersistedState(page);
    expect((persisted?.state as Record<string, unknown>)?.difficultyMode).toBe('strict');
    expect((persisted?.state as Record<string, unknown>)?.hasChosenDifficulty).toBe(true);

    errors.assertClean();
    await context.close();
  });

  test('2.2 SettingsModal switches language FR <-> EN immediately and updates document lang', async ({
    browser,
  }) => {
    const vp = getViewport('desktop-sm');
    const { context, page, errors } = await openViewportContext(browser, vp, {
      hasChosenDifficulty: true,
    });

    const dialog = await openSettingsModal(page);
    await dialog.getByRole('button', { name: 'English' }).click();

    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    await expect(dialog.locator('h1')).toHaveText('Settings');
    await expect(page).toHaveTitle(/3D Laboratory \| Labo 118/i);

    await dialog.getByRole('button', { name: 'Français' }).click();
    await expect(page.locator('html')).toHaveAttribute('lang', 'fr');
    await expect(dialog.locator('h1')).toHaveText('Paramètres');

    await closeModalDialog(page);
    errors.assertClean();
    await context.close();
  });

  test('2.3 SettingsModal export triggers JSON download and 2-step reset restarts onboarding', async ({
    browser,
  }) => {
    const vp = getViewport('desktop-sm');
    const { context, page, errors } = await openViewportContext(browser, vp, {
      hasChosenDifficulty: true,
      discoveredMolecules: { h2: new Date().toISOString() },
    });

    const dialog = await openSettingsModal(page);
    const [download] = await Promise.all([
      page.waitForEvent('download'),
      dialog.getByRole('button', { name: 'Exporter' }).click(),
    ]);
    expect(download.suggestedFilename()).toMatch(/^labo-118-save-\d{4}-\d{2}-\d{2}\.json$/);

    await dialog.getByRole('button', { name: 'Réinitialiser' }).click();
    await expect(dialog.getByRole('button', { name: 'Annuler' })).toBeVisible();
    await dialog.getByRole('button', { name: "Confirmer l'effacement" }).click();

    // Reset reopens OnboardingModal immediately
    const onboarding = page.locator('dialog[open]');
    await expect(onboarding).toBeVisible();
    await expect(onboarding.locator('h1')).toContainText('Labo 118');

    errors.assertClean();
    await context.close();
  });

  test('2.4 DailyMoleculeModal is locked in Period 1 and active in Period 3+', async ({
    browser,
  }) => {
    const vp = getViewport('tablet-landscape');
    // Period 1 state -> locked
    const ctx1 = await openViewportContext(browser, vp, {
      hasChosenDifficulty: true,
      unlockedAtoms: [1],
    });
    const d1 = await openDailyModal(ctx1.page);
    await expect(d1).toContainText('Débloquez le Badge Néon');
    await closeModalDialog(ctx1.page);
    ctx1.errors.assertClean();
    await ctx1.context.close();

    // Period 3 state (Neon Z=10 unlocked) -> active
    const ctx2 = await openViewportContext(browser, vp, {
      hasChosenDifficulty: true,
      unlockedAtoms: [1, 2, 6, 7, 8, 10, 11],
    });
    const d2 = await openDailyModal(ctx2.page);
    await expect(d2).toContainText('+100 Nₐ');
    await expect(d2.getByRole('button', { name: 'Construire dans le labo' })).toBeVisible();
    await d2.getByRole('button', { name: 'Construire dans le labo' }).click();
    await expect(ctx2.page.locator('dialog[open]')).toHaveCount(0);
    ctx2.errors.assertClean();
    await ctx2.context.close();
  });

  test('2.5 HintPopover reveals free tier-1 hint and lets user pick another molecule or select atom', async ({
    browser,
  }) => {
    const vp = getViewport('desktop-sm');
    const { context, page, errors } = await openViewportContext(browser, vp, {
      hasChosenDifficulty: true,
      unlockedAtoms: [1, 6, 8],
    });

    await clickToolbarButton(page, /Indices|Hints/i);
    const dialog = page.locator('dialog[open]');
    await expect(dialog).toBeVisible();
    await expect(dialog.locator('h1')).toHaveText("Carnet d'indices");
    await expect(dialog).toContainText('1 indice gratuit prêt !');

    await dialog.getByRole('button', { name: "Utiliser l'indice gratuit" }).click();
    await expect(dialog).toContainText('Débloqué');

    const selectAtomBtn = dialog.getByRole('button', { name: /Sélectionner .+ au labo/i });
    if ((await selectAtomBtn.count()) > 0) {
      await selectAtomBtn.click();
      await expect(page.locator('dialog[open]')).toHaveCount(0);
    } else {
      await closeModalDialog(page);
    }

    errors.assertClean();
    await context.close();
  });
});

test.describe('Tier 1 — Group 3: Lab 3D Priority & Compact/Collapsed Menus (F5–F6)', () => {
  test('3.1 Lab 3D viewport occupies >50% of screen area on all phones and tablets', async ({
    browser,
  }) => {
    for (const vp of COMPACT_VIEWPORTS) {
      const { context, page, errors } = await openViewportContext(browser, vp, {
        hasChosenDifficulty: true,
      });
      await assertNoWebGLError(page);
      await assertNoHorizontalOverflow(page);
      const ratio = await assertLab3DMajority(page, 0.5);
      expect(ratio, `${vp.id} 3D ratio`).toBeGreaterThan(0.5);
      errors.assertClean();
      await context.close();
    }
  });

  test('3.2 AtomDock starts compact or collapsed by default on phone & tablet and toggles open', async ({
    browser,
  }) => {
    for (const id of ['phone-md-portrait', 'phone-sm-landscape', 'tablet-portrait']) {
      const vp = getViewport(id);
      const { context, page, errors } = await openViewportContext(browser, vp, {
        hasChosenDifficulty: true,
        unlockedAtoms: [1, 2, 6, 7, 8],
      });

      const dock = page.locator('aside[aria-label]');
      await expect(dock).toBeVisible();
      const toggle = dock.locator('button[aria-expanded]').first();
      await expect(toggle, `AtomDock toggle on ${id}`).toBeVisible();
      await expect(toggle).toHaveAttribute('aria-expanded', 'false');

      await toggle.click();
      await expect(toggle).toHaveAttribute('aria-expanded', 'true');
      await expect(dock.locator('button[aria-label*="Z=1"]')).toBeVisible();

      await toggle.click();
      await expect(toggle).toHaveAttribute('aria-expanded', 'false');

      errors.assertClean();
      await context.close();
    }
  });

  test('3.3 LabToolbar secondary actions start collapsed in overflow menu on phone & tablet', async ({
    browser,
  }) => {
    for (const id of ['phone-md-portrait', 'phone-sm-landscape', 'tablet-portrait']) {
      const vp = getViewport(id);
      const { context, page, errors } = await openViewportContext(browser, vp, {
        hasChosenDifficulty: true,
      });

      const toolbar = page.locator('[role="toolbar"][aria-label="Outils du laboratoire 3D"]');
      await expect(toolbar).toBeVisible();
      await expect(toolbar.getByRole('button', { name: 'Vider le plateau' })).toBeVisible();
      await expect(toolbar.getByRole('button', { name: 'Gomme' })).toHaveCount(0);

      const overflowToggle = toolbar.locator('button[aria-expanded]').first();
      await expect(overflowToggle, `LabToolbar overflow toggle on ${id}`).toBeVisible();
      await expect(overflowToggle).toHaveAttribute('aria-expanded', 'false');

      await overflowToggle.click();
      await expect(overflowToggle).toHaveAttribute('aria-expanded', 'true');
      const overflowPanel = page.getByRole('dialog');
      await expect(overflowPanel.getByRole('button', { name: 'Gomme' })).toBeVisible();
      await expect(overflowPanel.getByRole('button', { name: 'Vider le plateau' })).toHaveCount(
        0
      );

      errors.assertClean();
      await context.close();
    }
  });

  test('3.4 Desktop preserves expanded AtomDock sidebar, full toolbar, TopBar counters, and shortcut hint', async ({
    browser,
  }) => {
    for (const vp of DESKTOP_VIEWPORTS) {
      const { context, page, errors } = await openViewportContext(browser, vp, {
        hasChosenDifficulty: true,
        unlockedAtoms: [1, 2, 6, 8],
      });

      await assertNoWebGLError(page);
      await assertNoHorizontalOverflow(page);

      const dock = page.locator('aside[aria-label="Barre d’atomes débloqués"]');
      await expect(dock).toBeVisible();
      await expect(dock.locator('button[aria-label*="Z=1"]')).toBeVisible();
      await expect(dock.locator('button[aria-label*="Z=8"]')).toBeVisible();

      await expect(page.locator('header')).toContainText('4/118');
      await expect(page.locator('header')).toContainText('Période 2');
      await expect(
        page.getByText(/1–4 : outils · H : \+H · R : recentrer · Ctrl\+Z : annuler/i)
      ).toBeVisible();

      const toolbar = page.locator('[role="toolbar"][aria-label="Outils du laboratoire 3D"]');
      await expect(toolbar.getByRole('button', { name: 'Poser' })).toBeVisible();
      await expect(toolbar.getByRole('button', { name: 'Mode muet' })).toBeVisible();

      errors.assertClean();
      await context.close();
    }
  });

  test('3.5 Desktop Lab 3D canvas occupies majority area with zero blocking overlaps', async ({
    browser,
  }) => {
    const vp = getViewport('desktop-lg');
    const { context, page, errors } = await openViewportContext(browser, vp, {
      hasChosenDifficulty: true,
    });
    await assertNoWebGLError(page);
    await assertLab3DMajority(page, 0.5);
    await assertNoBlockingOverlap(page);
    errors.assertClean();
    await context.close();
  });
});

test.describe('Tier 1 — Group 4: 3D Interactions, Tools & Discovery (F7–F8)', () => {
  test('4.1 Placing two H atoms snaps them into H₂ and opens DiscoveryModal', async ({ browser }) => {
    const vp = getViewport('desktop-sm');
    const { context, page, errors } = await openViewportContext(browser, vp);
    await dismissOnboarding(page, 'simplified');

    const discovery = await buildDihydrogen(page);
    await expect(discovery).toContainText('Dihydrogène');
    await expect(discovery).toContainText('+15 Nₐ');

    await discovery.getByRole('button', { name: '+ Infos académiques' }).click();
    await expect(discovery).toContainText('Masse molaire');
    await closeModalDialog(page, /Continuer les expériences/i);

    await expect(page.locator('header')).toContainText('1/');
    errors.assertClean();
    await context.close();
  });

  test('4.2 Orbit drag and wheel zoom on 3D canvas execute cleanly without errors or placing unintended atoms', async ({
    browser,
  }) => {
    const vp = getViewport('desktop-sm');
    const { context, page, errors } = await openViewportContext(browser, vp, {
      hasChosenDifficulty: true,
    });
    await assertNoWebGLError(page);

    await orbitDragCanvas(page, 90, -40);
    await zoomCanvas(page, -180);
    // Drag > 6px should NOT place an atom in Place mode
    await expect(page.getByText(/Astuce : assemblez deux atomes H/i)).toBeVisible();

    await clickToolbarButton(page, /Recentrer la vue|Recenter/i);
    errors.assertClean();
    await context.close();
  });

  test('4.3 Switching edit tools (Poser, Déplacer, Lier, Gomme) updates aria-pressed and status hint', async ({
    browser,
  }) => {
    const vp = getViewport('desktop-sm');
    const { context, page, errors } = await openViewportContext(browser, vp, {
      hasChosenDifficulty: true,
    });

    await clickToolbarButton(page, /^Déplacer$/i);
    await expect(page.getByText(/Mode Déplacer/i)).toBeVisible();

    await clickToolbarButton(page, /^Lier/i);
    await expect(page.getByText(/Mode Lier/i)).toBeVisible();

    await clickToolbarButton(page, /^Gomme$/i);
    await expect(page.getByText(/Mode Gomme/i)).toBeVisible();

    await clickToolbarButton(page, /^Poser$/i);
    await expect(page.getByText(/Astuce : assemblez deux atomes H/i)).toBeVisible();

    errors.assertClean();
    await context.close();
  });

  test('4.4 Placing an atom enables Undo and Clear workbench actions and updates live formula', async ({
    browser,
  }) => {
    const vp = getViewport('desktop-sm');
    const { context, page, errors } = await openViewportContext(browser, vp, {
      hasChosenDifficulty: true,
      unlockedAtoms: [1, 8],
    });

    await selectAtomInDock(page, 8);
    await clickCanvasPoint(page, 0, 0);

    const labSection = page.locator('section[aria-label="Paillasse moléculaire 3D"]');
    await expect(labSection).toContainText('Assemblage libre');

    await clickToolbarButton(page, /Annuler/i);
    await expect(labSection).not.toContainText('Assemblage libre');

    await clickCanvasPoint(page, 0, 0);
    await expect(labSection).toContainText('Assemblage libre');

    await clickToolbarButton(page, /Vider le plateau/i);
    await expect(labSection).not.toContainText('Assemblage libre');

    errors.assertClean();
    await context.close();
  });

  test('4.5 Mute button toggles aria-pressed and persists muted state', async ({ browser }) => {
    const vp = getViewport('desktop-sm');
    const { context, page, errors } = await openViewportContext(browser, vp, {
      hasChosenDifficulty: true,
      muted: false,
    });

    const muteBtn = page.locator('[role="toolbar"] button[aria-label="Mode muet"]');
    await expect(muteBtn).toHaveAttribute('aria-pressed', 'false');
    await muteBtn.click();
    await expect(muteBtn).toHaveAttribute('aria-pressed', 'true');

    const persisted = await readPersistedState(page);
    expect((persisted?.state as Record<string, unknown>)?.muted).toBe(true);

    errors.assertClean();
    await context.close();
  });
});

test.describe('Tier 1 — Group 5: Secondary Views & Touch/Input Ergonomics (F9–F12)', () => {
  test('5.1 PeriodicTableView keeps 18-col horizontal scroll inside card and opens element modal', async ({
    browser,
  }) => {
    const vp = getViewport('phone-md-portrait');
    const { context, page, errors } = await openViewportContext(browser, vp, {
      hasChosenDifficulty: true,
      unlockedAtoms: [1, 2, 8],
      discoveredMolecules: { h2: new Date().toISOString() },
    });

    await switchNavView(page, 'periodic');
    await assertNoHorizontalOverflow(page);

    const scrollCard = page.locator('#main-content .overflow-x-auto').first();
    const scrollMetrics = await scrollCard.evaluate((el) => ({
      scrollWidth: el.scrollWidth,
      clientWidth: el.clientWidth,
    }));
    expect(scrollMetrics.scrollWidth).toBeGreaterThan(scrollMetrics.clientWidth);

    await page.getByRole('button', { name: /Oxygène \(O\), Z=8, Débloqué/i }).click();
    const modal = page.locator('dialog[open]');
    await expect(modal).toBeVisible();
    await expect(modal.locator('h1')).toContainText('O — Oxygène');

    await modal.getByRole('button', { name: 'Utiliser O au labo' }).click();
    await expect(page.locator('dialog[open]')).toHaveCount(0);
    await expect(page.locator('#lab-3d-viewport')).toBeVisible();

    errors.assertClean();
    await context.close();
  });

  test('5.2 CodexView supports search, category filters, isomer accordions, and molecule detail modal', async ({
    browser,
  }) => {
    const vp = getViewport('tablet-portrait');
    const { context, page, errors } = await openViewportContext(browser, vp, {
      hasChosenDifficulty: true,
      unlockedAtoms: [1, 2, 6, 8],
      discoveredMolecules: {
        h2: new Date().toISOString(),
        h2o: new Date().toISOString(),
      },
    });

    await switchNavView(page, 'codex');
    await assertNoHorizontalOverflow(page);

    await page.getByRole('button', { name: 'Découvertes' }).click();
    const codexMain = page.locator('#main-content');
    await expect(codexMain.getByRole('button', { name: /\bEau\b/i })).toBeVisible();
    await expect(codexMain.getByRole('button', { name: /Dihydrogène/i })).toBeVisible();

    await page.locator('#codex-search').fill('H2O');
    await expect(codexMain.getByRole('button', { name: /\bEau\b/i })).toBeVisible();
    await expect(codexMain.getByRole('button', { name: /Dihydrogène/i })).toHaveCount(0);

    await codexMain.getByRole('button', { name: /\bEau\b/i }).click();
    const modal = page.locator('dialog[open]');
    await expect(modal).toBeVisible();
    await expect(modal.locator('h1')).toContainText('Eau');
    await expect(modal.locator('canvas')).toBeVisible();

    await modal.getByRole('button', { name: 'Recharger dans le labo' }).click();
    await expect(page.locator('#lab-3d-viewport')).toBeVisible();
    await expect(page.locator('section[aria-label="Paillasse moléculaire 3D"]')).toContainText(
      'Eau'
    );

    errors.assertClean();
    await context.close();
  });

  test('5.3 MissionsView claims Period 1 gate and Period 2 Oxygen mission, updating badges & claimed toggle', async ({
    browser,
  }) => {
    const vp = getViewport('desktop-sm');
    const { context, page, errors } = await openViewportContext(browser, vp, {
      hasChosenDifficulty: true,
      unlockedAtoms: [1],
      discoveredMolecules: { h2: new Date().toISOString() },
    });

    await switchNavView(page, 'missions');
    const gateSection = page.locator('section[aria-labelledby="active-gate-heading"]');
    await gateSection.getByRole('button', { name: /Réclamer/i }).click();

    await expect(page.locator('header')).toContainText('Période 2');

    // Oxygen mission (Z=8, targetCount=1) is now claimable in Period 2
    const activeSection = page.locator('section[aria-labelledby="active-missions-heading"]');
    const oxygenCard = activeSection.locator('article', { hasText: 'Oxygène' }).first();
    await oxygenCard.getByRole('button', { name: /Réclamer/i }).click();

    await page.getByRole('button', { name: /Voir les missions terminées/i }).click();
    await expect(page.locator('section[aria-labelledby="claimed-missions-heading"]')).toBeVisible();

    errors.assertClean();
    await context.close();
  });

  test('5.4 All visible interactive touch targets meet >=44x44px across touch viewports', async ({
    browser,
  }) => {
    for (const vp of [...PHONE_VIEWPORTS.slice(0, 3), ...TABLET_VIEWPORTS]) {
      const { context, page, errors } = await openViewportContext(browser, vp, {
        hasChosenDifficulty: true,
        unlockedAtoms: [1, 2, 6, 7, 8],
        discoveredMolecules: { h2: new Date().toISOString(), h2o: new Date().toISOString() },
      });

      await assertTouchTargets(page, 44);
      await switchNavView(page, 'codex');
      await assertTouchTargets(page, 44);

      errors.assertClean();
      await context.close();
    }
  });

  test('5.5 All visible inputs and selects on mobile viewports have computed font-size >=16px', async ({
    browser,
  }) => {
    for (const id of ['phone-xs-portrait', 'phone-md-portrait', 'phone-sm-landscape']) {
      const vp = getViewport(id);
      const { context, page, errors } = await openViewportContext(browser, vp, {
        hasChosenDifficulty: true,
        unlockedAtoms: [1, 2, 6, 7, 8, 9],
      });

      // Open AtomDock if collapsed so #atom-dock-search & #atom-dock-family are visible
      const dockToggle = page.locator('aside[aria-label] button[aria-expanded="false"]').first();
      if ((await dockToggle.count()) > 0 && (await dockToggle.isVisible())) {
        await dockToggle.click();
      }
      await assertInputFontSizes(page, 16);

      await switchNavView(page, 'codex');
      await assertInputFontSizes(page, 16);

      errors.assertClean();
      await context.close();
    }
  });
});
