import { expect, test } from '@playwright/test';
import { getViewport } from './fixtures/viewports';
import {
  assertLab3DMajority,
  assertNoBlockingOverlap,
  assertNoHorizontalOverflow,
  assertNoWebGLError,
  clickCanvasPoint,
  clickToolbarButton,
  closeModalDialog,
  ensureAtomDockOpen,
  openSettingsModal,
  openViewportContext,
  selectAtomInDock,
  switchNavView,
} from './helpers/app';

test.describe('Tier 2 — Group 1: Shell & Viewport Boundaries (F1–F2)', () => {
  test('B1.1 Ultra-narrow 320x568 stays overflow-free with visible controls across all 4 views', async ({
    browser,
  }) => {
    const vp = getViewport('phone-xs-portrait');
    const { context, page, errors } = await openViewportContext(browser, vp, {
      hasChosenDifficulty: true,
    });

    for (const view of ['lab', 'periodic', 'codex', 'missions'] as const) {
      await switchNavView(page, view);
      await assertNoHorizontalOverflow(page);
      await assertNoBlockingOverlap(page, ['header button', 'nav button']);
    }

    errors.assertClean();
    await context.close();
  });

  test('B1.2 Short landscape 667x375 and 844x390 stay overflow-free across all 4 views', async ({
    browser,
  }) => {
    for (const id of ['phone-sm-landscape', 'phone-md-landscape']) {
      const vp = getViewport(id);
      const { context, page, errors } = await openViewportContext(browser, vp, {
        hasChosenDifficulty: true,
      });

      for (const view of ['lab', 'periodic', 'codex', 'missions'] as const) {
        await switchNavView(page, view);
        await assertNoHorizontalOverflow(page);
      }

      errors.assertClean();
      await context.close();
    }
  });

  test('B1.3 Rapid view switching preserves WebGL canvas and causes zero runtime errors', async ({
    browser,
  }) => {
    const vp = getViewport('phone-md-portrait');
    const { context, page, errors } = await openViewportContext(browser, vp, {
      hasChosenDifficulty: true,
    });

    for (let round = 0; round < 3; round++) {
      await switchNavView(page, 'periodic');
      await switchNavView(page, 'codex');
      await switchNavView(page, 'missions');
      await switchNavView(page, 'lab');
    }

    await assertNoWebGLError(page);
    errors.assertClean();
    await context.close();
  });

  test('B1.4 Consolidated TopBar utility menu closes via Escape and outside pointer tap on 320x568', async ({
    browser,
  }) => {
    const vp = getViewport('phone-xs-portrait');
    const { context, page, errors } = await openViewportContext(browser, vp, {
      hasChosenDifficulty: true,
    });

    const menuBtn = page.locator('header button[aria-label="Menu, progression et paramètres"]');
    await menuBtn.click();
    const popover = page.locator('header [role="dialog"]');
    await expect(popover).toBeVisible();

    await page.keyboard.press('Escape');
    await expect(popover).toHaveCount(0);

    await menuBtn.click();
    await expect(popover).toBeVisible();
    await page.mouse.click(160, 480);
    await expect(popover).toHaveCount(0);

    errors.assertClean();
    await context.close();
  });

  test('B1.5 Stacked toasts on 390x844 do not overflow horizontally or overlap TopBar', async ({
    browser,
  }) => {
    const vp = getViewport('phone-md-portrait');
    const { context, page, errors } = await openViewportContext(browser, vp, {
      hasChosenDifficulty: true,
    });

    const settings = await openSettingsModal(page);
    await settings.getByRole('button', { name: /Mode Chimiste \(Strict\)/i }).click();
    await settings.getByRole('button', { name: /Mode Découverte \(Simplifié\)/i }).click();
    await closeModalDialog(page);

    const toasts = page.locator('[aria-live="polite"] > div');
    await expect(toasts).toHaveCount(2);
    await assertNoHorizontalOverflow(page);
    await assertNoBlockingOverlap(page, ['header', '[aria-live="polite"] > div']);

    errors.assertClean();
    await context.close();
  });
});

test.describe('Tier 2 — Group 2: Modal & Input Validation Boundaries (F3–F4, F9–F12)', () => {
  test('B2.1 OnboardingModal cannot be dismissed via Escape key', async ({ browser }) => {
    const vp = getViewport('desktop-sm');
    const { context, page, errors } = await openViewportContext(browser, vp);

    const dialog = page.locator('dialog[open]');
    await expect(dialog).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(dialog).toBeVisible();

    errors.assertClean();
    await context.close();
  });

  test('B2.2 Modals on ultra-narrow 320x568 fit within viewport width with reachable action buttons', async ({
    browser,
  }) => {
    const vp = getViewport('phone-xs-portrait');
    const { context, page, errors } = await openViewportContext(browser, vp);

    const onboarding = page.locator('dialog[open]');
    await expect(onboarding).toBeVisible();
    const onboardingBox = await onboarding.boundingBox();
    expect(onboardingBox).not.toBeNull();
    expect(onboardingBox!.width).toBeLessThanOrEqual(320);

    const startBtn = onboarding.getByRole('button', { name: 'Entrer au laboratoire' });
    await startBtn.scrollIntoViewIfNeeded();
    await startBtn.click();
    await expect(page.locator('dialog[open]')).toHaveCount(0);

    const settings = await openSettingsModal(page);
    const settingsBox = await settings.boundingBox();
    expect(settingsBox).not.toBeNull();
    expect(settingsBox!.width).toBeLessThanOrEqual(320);
    await closeModalDialog(page);

    errors.assertClean();
    await context.close();
  });

  test('B2.3 Modals on short landscape 667x375 stay within 90dvh and scroll cleanly', async ({
    browser,
  }) => {
    const vp = getViewport('phone-sm-landscape');
    const { context, page, errors } = await openViewportContext(browser, vp, {
      hasChosenDifficulty: true,
    });

    const settings = await openSettingsModal(page);
    const box = await settings.boundingBox();
    expect(box).not.toBeNull();
    expect(box!.height).toBeLessThanOrEqual(Math.ceil(375 * 0.92));

    const closeBtn = settings.getByRole('button', { name: 'Fermer la fenêtre' });
    await expect(closeBtn).toBeVisible();
    const resetBtn = settings.getByRole('button', { name: 'Réinitialiser' });
    await resetBtn.scrollIntoViewIfNeeded();
    await expect(resetBtn).toBeVisible();

    await closeModalDialog(page);
    errors.assertClean();
    await context.close();
  });

  test('B2.4 Importing invalid JSON in SettingsModal shows accessible role=alert without crashing', async ({
    browser,
  }) => {
    const vp = getViewport('desktop-sm');
    const { context, page, errors } = await openViewportContext(browser, vp, {
      hasChosenDifficulty: true,
    });

    const settings = await openSettingsModal(page);
    const fileInput = settings.locator('input[type="file"]');
    await fileInput.setInputFiles({
      name: 'corrupted.json',
      mimeType: 'application/json',
      buffer: Buffer.from('{ invalid json !!!', 'utf-8'),
    });

    const alert = settings.locator('[role="alert"]');
    await expect(alert).toBeVisible();
    await expect(alert).toContainText(/invalide|corrompu|Invalid/i);

    await closeModalDialog(page);
    errors.assertClean();
    await context.close();
  });

  test('B2.5 Importing malformed save object shows alert, and Reset -> Cancel preserves progress', async ({
    browser,
  }) => {
    const vp = getViewport('desktop-sm');
    const { context, page, errors } = await openViewportContext(browser, vp, {
      hasChosenDifficulty: true,
      discoveredMolecules: { h2: new Date().toISOString() },
    });

    const settings = await openSettingsModal(page);
    await settings.locator('input[type="file"]').setInputFiles({
      name: 'wrong-schema.json',
      mimeType: 'application/json',
      buffer: Buffer.from(JSON.stringify({ unlockedAtoms: 'not-an-array' }), 'utf-8'),
    });

    await expect(settings.locator('[role="alert"]')).toBeVisible();

    await settings.getByRole('button', { name: 'Réinitialiser' }).click();
    await settings.getByRole('button', { name: 'Annuler' }).click();
    await expect(settings.getByRole('button', { name: 'Réinitialiser' })).toBeVisible();

    await closeModalDialog(page);
    await expect(page.locator('header')).toContainText('1/');
    errors.assertClean();
    await context.close();
  });
});

test.describe('Tier 2 — Group 3: Lab 3D & Menu Boundaries (F5–F6)', () => {
  test('B3.1 AtomDock hides search when <=5 atoms and shows search + family select when >5 atoms', async ({
    browser,
  }) => {
    const vp = getViewport('desktop-sm');

    const ctx5 = await openViewportContext(browser, vp, {
      hasChosenDifficulty: true,
      unlockedAtoms: [1, 2, 6, 7, 8],
    });
    await expect(ctx5.page.locator('#atom-dock-search')).toHaveCount(0);
    ctx5.errors.assertClean();
    await ctx5.context.close();

    const ctx6 = await openViewportContext(browser, vp, {
      hasChosenDifficulty: true,
      unlockedAtoms: [1, 2, 6, 7, 8, 9],
    });
    await expect(ctx6.page.locator('#atom-dock-search')).toBeVisible();
    await expect(ctx6.page.locator('#atom-dock-family')).toBeVisible();
    ctx6.errors.assertClean();
    await ctx6.context.close();
  });

  test('B3.2 AtomDock non-matching search shows empty filter message without error', async ({
    browser,
  }) => {
    const vp = getViewport('desktop-sm');
    const { context, page, errors } = await openViewportContext(browser, vp, {
      hasChosenDifficulty: true,
      unlockedAtoms: [1, 2, 6, 7, 8, 9],
    });

    await ensureAtomDockOpen(page);
    await page.locator('#atom-dock-search').fill('UnobtainiumXYZ');
    await expect(page.locator('aside[aria-label]')).toContainText(
      'Aucun atome ne correspond au filtre.'
    );

    errors.assertClean();
    await context.close();
  });

  test('B3.3 Phone landscape 667x375 and 844x390 keep Lab 3D area >50%', async ({ browser }) => {
    for (const id of ['phone-sm-landscape', 'phone-md-landscape']) {
      const vp = getViewport(id);
      const { context, page, errors } = await openViewportContext(browser, vp, {
        hasChosenDifficulty: true,
      });
      await assertNoWebGLError(page);
      await assertNoHorizontalOverflow(page);
      await assertLab3DMajority(page, 0.5);
      errors.assertClean();
      await context.close();
    }
  });

  test('B3.4 Small phones 320x568 and 360x640 keep Lab 3D area >50% with zero overflow', async ({
    browser,
  }) => {
    for (const id of ['phone-xs-portrait', 'phone-sm-portrait']) {
      const vp = getViewport(id);
      const { context, page, errors } = await openViewportContext(browser, vp, {
        hasChosenDifficulty: true,
      });
      await assertNoWebGLError(page);
      await assertNoHorizontalOverflow(page);
      await assertLab3DMajority(page, 0.5);
      errors.assertClean();
      await context.close();
    }
  });

  test('B3.5 Shortcut hint is hidden at 1024x768 tablet landscape and visible at 1280x800 desktop', async ({
    browser,
  }) => {
    const tablet = await openViewportContext(browser, getViewport('tablet-landscape'), {
      hasChosenDifficulty: true,
    });
    await expect(
      tablet.page.getByText(/1–4 : outils · H : \+H · R : recentrer/i)
    ).toBeHidden();
    tablet.errors.assertClean();
    await tablet.context.close();

    const desktop = await openViewportContext(browser, getViewport('desktop-sm'), {
      hasChosenDifficulty: true,
    });
    await expect(
      desktop.page.getByText(/1–4 : outils · H : \+H · R : recentrer/i)
    ).toBeVisible();
    desktop.errors.assertClean();
    await desktop.context.close();
  });
});

test.describe('Tier 2 — Group 4: 3D Tool & Chemical Boundaries (F7–F8)', () => {
  test('B4.1 Empty workbench keeps Fill H, Undo, and Clear aria-disabled="true" and safe on click', async ({
    browser,
  }) => {
    const vp = getViewport('desktop-sm');
    const { context, page, errors } = await openViewportContext(browser, vp, {
      hasChosenDifficulty: true,
    });

    const toolbar = page.locator('[role="toolbar"][aria-label="Outils du laboratoire 3D"]');
    const fillH = toolbar.getByRole('button', { name: /Compléter les H/i });
    const undo = toolbar.getByRole('button', { name: 'Annuler (Ctrl+Z)' });
    const clear = toolbar.getByRole('button', { name: 'Vider le plateau' });

    await expect(fillH).toHaveAttribute('aria-disabled', 'true');
    await expect(undo).toHaveAttribute('aria-disabled', 'true');
    await expect(clear).toHaveAttribute('aria-disabled', 'true');

    await fillH.click({ force: true });
    await undo.click({ force: true });
    await clear.click({ force: true });

    await expect(page.getByText(/Astuce : assemblez deux atomes H/i)).toBeVisible();
    errors.assertClean();
    await context.close();
  });

  test('B4.2 Noble gas atom (He) displays inert status warning and does not bond', async ({
    browser,
  }) => {
    const vp = getViewport('desktop-sm');
    const { context, page, errors } = await openViewportContext(browser, vp, {
      hasChosenDifficulty: true,
      unlockedAtoms: [1, 2],
    });

    const heBtn = page.locator('aside[aria-label] button[aria-label*="Z=2"]');
    await expect(heBtn).toHaveAttribute('draggable', 'false');
    // Place H first (solveMoleculeGeometry3D centers a single node at [0,0,0] -> canvas center),
    // then select inert He and click directly onto the centered H sphere to trigger noble-gas snap rejection.
    await selectAtomInDock(page, 1);
    await clickCanvasPoint(page, 0, 0);
    await selectAtomInDock(page, 2);
    const canvas = page.locator('#lab-3d-viewport canvas').first();
    const box = await canvas.boundingBox();
    expect(box).not.toBeNull();
    await page.mouse.click(box!.x + box!.width / 2, box!.y + box!.height / 2);

    const status = page.locator(
      'section[aria-label="Paillasse moléculaire 3D"] div[role="status"]'
    );
    await expect(status).toContainText(/gaz noble inerte/i);

    errors.assertClean();
    await context.close();
  });

  test('B4.3 HintPopover shows insufficient Na and cooldown when balance=0 and free hint on cooldown', async ({
    browser,
  }) => {
    const vp = getViewport('desktop-sm');
    const { context, page, errors } = await openViewportContext(browser, vp, {
      hasChosenDifficulty: true,
      unlockedAtoms: [1, 6, 8],
      naBalance: 0,
      lastFreeHintAt: new Date().toISOString(),
    });

    await clickToolbarButton(page, /Indices|Hints/i);
    const dialog = page.locator('dialog[open]');
    await expect(dialog).toBeVisible();
    await expect(dialog).toContainText('Solde : 0 Nₐ');
    await expect(dialog).toContainText('Recharge gratuite dans');
    const insufficientBtn = dialog.getByRole('button', { name: 'Solde Nₐ insuffisant' });
    await expect(insufficientBtn).toBeDisabled();

    await closeModalDialog(page);
    errors.assertClean();
    await context.close();
  });

  test('B4.4 HintPopover displays noneAvailable when all craftable molecules are already discovered', async ({
    browser,
  }) => {
    const vp = getViewport('desktop-sm');
    const { context, page, errors } = await openViewportContext(browser, vp, {
      hasChosenDifficulty: true,
      unlockedAtoms: [1],
      discoveredMolecules: { h2: new Date().toISOString() },
    });

    await clickToolbarButton(page, /Indices|Hints/i);
    const dialog = page.locator('dialog[open]');
    await expect(dialog).toContainText('déjà découvert toutes les molécules faisables');
    await closeModalDialog(page);

    errors.assertClean();
    await context.close();
  });

  test('B4.5 Charge controls are locked before Period 3 and clamped within [-4, +4] at Period 3+', async ({
    browser,
  }) => {
    const vp = getViewport('desktop-sm');
    const p1 = await openViewportContext(browser, vp, {
      hasChosenDifficulty: true,
      unlockedAtoms: [1, 2],
    });
    await expect(
      p1.page.locator('[role="toolbar"] button[aria-label="Débloqué en Période 3"]')
    ).toHaveAttribute('aria-disabled', 'true');
    p1.errors.assertClean();
    await p1.context.close();

    const p3 = await openViewportContext(browser, vp, {
      hasChosenDifficulty: true,
      unlockedAtoms: [1, 2, 6, 7, 8, 10, 11],
    });
    const removeE = p3.page.locator(
      '[role="toolbar"] button[aria-label="Retirer un électron (charge +1, cation)"]'
    );
    const resetCharge = p3.page.locator(
      '[role="toolbar"] button[aria-label="Réinitialiser la charge à neutre (0)"]'
    );
    for (let i = 0; i < 4; i++) {
      await removeE.click();
    }
    await expect(removeE).toHaveAttribute('aria-disabled', 'true');
    await expect(resetCharge).toContainText('+4');
    await resetCharge.click();
    await expect(resetCharge).toContainText('Neutre');

    p3.errors.assertClean();
    await p3.context.close();
  });
});

test.describe('Tier 2 — Group 5: Secondary View Boundaries (F9–F12)', () => {
  test('B5.1 CodexView zero-discovery state keeps cards disabled and Discovered filter empty', async ({
    browser,
  }) => {
    const vp = getViewport('desktop-sm');
    const { context, page, errors } = await openViewportContext(browser, vp, {
      hasChosenDifficulty: true,
      discoveredMolecules: {},
    });

    await switchNavView(page, 'codex');
    await expect(page.locator('#main-content')).toContainText('0 /');

    await page.getByRole('button', { name: 'Découvertes' }).click();
    await expect(page.locator('#main-content')).toContainText(
      'Aucune molécule ne correspond à vos filtres actuels.'
    );

    errors.assertClean();
    await context.close();
  });

  test('B5.2 CodexView non-matching search query renders empty filter message', async ({
    browser,
  }) => {
    const vp = getViewport('phone-md-portrait');
    const { context, page, errors } = await openViewportContext(browser, vp, {
      hasChosenDifficulty: true,
      discoveredMolecules: { h2: new Date().toISOString() },
    });

    await switchNavView(page, 'codex');
    await page.locator('#codex-search').fill('zzznonexistentmolecule999');
    await expect(page.locator('#main-content')).toContainText(
      'Aucune molécule ne correspond à vos filtres actuels.'
    );

    errors.assertClean();
    await context.close();
  });

  test('B5.3 CodexView isomer accordion toggles and atom filter select filters molecules', async ({
    browser,
  }) => {
    const vp = getViewport('desktop-sm');
    const { context, page, errors } = await openViewportContext(browser, vp, {
      hasChosenDifficulty: true,
      unlockedAtoms: [1, 2, 6, 8],
      discoveredMolecules: { h2: new Date().toISOString(), h2o: new Date().toISOString() },
    });

    await switchNavView(page, 'codex');
    const firstAccordion = page.locator('details.neo-accordion').first();
    await expect(firstAccordion).toBeVisible();
    await firstAccordion.locator('summary').click();
    await expect(firstAccordion).toHaveAttribute('open', '');

    await page.locator('#codex-atom-filter').selectOption('8');
    const codexMain = page.locator('#main-content');
    await expect(codexMain.getByRole('button', { name: /\bEau\b/i })).toBeVisible();
    await expect(codexMain.getByRole('button', { name: /Dihydrogène/i })).toHaveCount(0);

    errors.assertClean();
    await context.close();
  });

  test('B5.4 PeriodicTableView locked Period 4 element shows lock status and requirement without useInLab', async ({
    browser,
  }) => {
    const vp = getViewport('tablet-portrait');
    const { context, page, errors } = await openViewportContext(browser, vp, {
      hasChosenDifficulty: true,
      unlockedAtoms: [1],
    });

    await switchNavView(page, 'periodic');
    await page.getByRole('button', { name: /Fer \(Fe\), Z=26, Verrouillé/i }).click();
    const modal = page.locator('dialog[open]');
    await expect(modal).toBeVisible();
    await expect(modal).toContainText('Verrouillé');
    await expect(modal).toContainText("Requiert d'abord l'accès à la Période 4.");
    await expect(modal.getByRole('button', { name: /Utiliser Fe au labo/i })).toHaveCount(0);

    await closeModalDialog(page);
    errors.assertClean();
    await context.close();
  });

  test('B5.5 MissionsView renders cleanly on 320x568 and 667x375 with 0 claimed missions', async ({
    browser,
  }) => {
    for (const id of ['phone-xs-portrait', 'phone-sm-landscape']) {
      const vp = getViewport(id);
      const { context, page, errors } = await openViewportContext(browser, vp, {
        hasChosenDifficulty: true,
        unlockedAtoms: [1],
        claimedMissions: [],
      });

      await switchNavView(page, 'missions');
      await assertNoHorizontalOverflow(page);
      await expect(
        page.getByRole('button', { name: 'Voir les missions terminées (0)' })
      ).toBeVisible();
      await expect(page.locator('section[aria-labelledby="noble-badges-heading"]')).toBeVisible();

      errors.assertClean();
      await context.close();
    }
  });
});
