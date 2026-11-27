import { expect, test } from '@playwright/test';
import { getViewport } from './fixtures/viewports';
import {
  assertLab3DMajority,
  assertNoBlockingOverlap,
  assertNoHorizontalOverflow,
  assertNoWebGLError,
  buildDihydrogen,
  clickCanvasPoint,
  clickToolbarButton,
  closeModalDialog,
  dismissOnboarding,
  openDailyModal,
  openSettingsModal,
  openViewportContext,
  orbitDragCanvas,
  selectAtomInDock,
  switchNavView,
  zoomCanvas,
} from './helpers/app';

test.describe('Tier 4 — Real-World Application Scenarios (End-to-End Journeys)', () => {
  test('S1 Phone portrait (390x844): First-time player onboarding -> H2 -> unlock He & O -> craft H2O', async ({
    browser,
  }, testInfo) => {
    const vp = getViewport('phone-md-portrait');
    const { context, page, errors } = await openViewportContext(browser, vp);

    await dismissOnboarding(page, 'simplified');
    await assertNoWebGLError(page);
    await assertNoHorizontalOverflow(page);
    await assertLab3DMajority(page, 0.5);
    await assertNoBlockingOverlap(page);

    await testInfo.attach('s1-phone-portrait-lab.png', {
      body: await page.screenshot(),
      contentType: 'image/png',
    });

    // Craft H2
    const h2Dialog = await buildDihydrogen(page);
    await expect(h2Dialog).toContainText('Dihydrogène');
    await closeModalDialog(page, /Continuer les expériences/i);

    // Claim Period 1 Gate (He) then Period 2 Oxygen (O) mission
    await switchNavView(page, 'missions');
    await assertNoHorizontalOverflow(page);
    await page
      .locator('section[aria-labelledby="active-gate-heading"]')
      .getByRole('button', { name: /Réclamer/i })
      .click();

    const oCard = page
      .locator('section[aria-labelledby="active-missions-heading"] article', {
        hasText: 'Oxygène',
      })
      .first();
    await oCard.getByRole('button', { name: /Réclamer/i }).click();

    // Return to Lab, clear workbench, craft H2O
    await switchNavView(page, 'lab');
    await clickToolbarButton(page, /Vider le plateau/i);
    await selectAtomInDock(page, 8);
    await clickCanvasPoint(page, 0, 0);
    await clickToolbarButton(page, /Compléter les H|Fill H|\+H/i);

    const h2oDialog = page.locator('dialog[open]', { hasText: /Nouvelle molécule découverte/i });
    await expect(h2oDialog).toBeVisible();
    await expect(h2oDialog).toContainText('Eau');
    await closeModalDialog(page, /Continuer les expériences/i);

    await testInfo.attach('s1-phone-portrait-after-h2o.png', {
      body: await page.screenshot(),
      contentType: 'image/png',
    });

    errors.assertClean();
    await context.close();
  });

  test('S2 Phone landscape (667x375): Compact lab priority, orbit/zoom, place & link, undo, clear', async ({
    browser,
  }, testInfo) => {
    const vp = getViewport('phone-sm-landscape');
    const { context, page, errors } = await openViewportContext(browser, vp, {
      hasChosenDifficulty: true,
      unlockedAtoms: [1, 2, 6, 8],
    });

    await assertNoWebGLError(page);
    await assertNoHorizontalOverflow(page);
    await assertLab3DMajority(page, 0.5);
    await assertNoBlockingOverlap(page);

    await testInfo.attach('s2-phone-landscape-lab.png', {
      body: await page.screenshot(),
      contentType: 'image/png',
    });

    await orbitDragCanvas(page, 55, -25);
    await zoomCanvas(page, -140);
    await selectAtomInDock(page, 6);
    await clickCanvasPoint(page, -20, 0);
    await clickCanvasPoint(page, 20, 0);

    await clickToolbarButton(page, /^Lier/i);
    await clickToolbarButton(page, /Annuler/i);
    await clickToolbarButton(page, /Vider le plateau/i);
    await clickToolbarButton(page, /Recentrer/i);

    errors.assertClean();
    await context.close();
  });

  test('S3 Tablet portrait (768x1024): Periodic Table -> Element detail -> Codex search/isomer -> Settings FR/EN', async ({
    browser,
  }, testInfo) => {
    const vp = getViewport('tablet-portrait');
    const { context, page, errors } = await openViewportContext(browser, vp, {
      hasChosenDifficulty: true,
      unlockedAtoms: [1, 2, 6, 7, 8],
      discoveredMolecules: {
        h2: new Date().toISOString(),
        h2o: new Date().toISOString(),
        ch4: new Date().toISOString(),
      },
    });

    await assertNoWebGLError(page);
    await assertLab3DMajority(page, 0.5);

    await switchNavView(page, 'periodic');
    await assertNoHorizontalOverflow(page);
    await page.getByRole('button', { name: /Carbone \(C\), Z=6, Débloqué/i }).click();
    await expect(page.locator('dialog[open] h1')).toContainText('C — Carbone');
    await closeModalDialog(page);

    await switchNavView(page, 'codex');
    await assertNoHorizontalOverflow(page);
    await testInfo.attach('s3-tablet-portrait-codex.png', {
      body: await page.screenshot(),
      contentType: 'image/png',
    });

    await page.locator('#codex-search').fill('Eau');
    await page.locator('#main-content').getByRole('button', { name: /\bEau\b/i }).click();
    await expect(page.locator('dialog[open] canvas')).toBeVisible();
    await closeModalDialog(page);

    const settings = await openSettingsModal(page);
    await settings.getByRole('button', { name: 'English' }).click();
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    await closeModalDialog(page, /Close dialog/i);

    errors.assertClean();
    await context.close();
  });

  test('S4 Tablet landscape (1024x768): Multi-view workflow with HintPopover, Daily Challenge & Missions', async ({
    browser,
  }, testInfo) => {
    const vp = getViewport('tablet-landscape');
    const { context, page, errors } = await openViewportContext(browser, vp, {
      hasChosenDifficulty: true,
      unlockedAtoms: [1, 2, 6, 7, 8, 10, 11],
      discoveredMolecules: { h2: new Date().toISOString() },
    });

    await assertNoWebGLError(page);
    await assertNoHorizontalOverflow(page);
    await assertLab3DMajority(page, 0.5);
    await assertNoBlockingOverlap(page);

    await testInfo.attach('s4-tablet-landscape-lab.png', {
      body: await page.screenshot(),
      contentType: 'image/png',
    });

    await clickToolbarButton(page, /Indices/i);
    const hintDialog = page.locator('dialog[open]');
    await hintDialog.getByRole('button', { name: "Utiliser l'indice gratuit" }).click();
    await closeModalDialog(page);

    const daily = await openDailyModal(page);
    await expect(daily).toContainText('+100 Nₐ');
    await daily.getByRole('button', { name: 'Construire dans le labo' }).click();

    await switchNavView(page, 'missions');
    await assertNoHorizontalOverflow(page);

    errors.assertClean();
    await context.close();
  });

  test('S5 Desktop (1280x800): Full workbench regression check, expanded AtomDock, shortcuts, build & Codex reload', async ({
    browser,
  }, testInfo) => {
    const vp = getViewport('desktop-sm');
    const { context, page, errors } = await openViewportContext(browser, vp, {
      hasChosenDifficulty: true,
      unlockedAtoms: [1, 2, 6, 7, 8],
    });

    await assertNoWebGLError(page);
    await assertNoHorizontalOverflow(page);
    await assertLab3DMajority(page, 0.5);
    await assertNoBlockingOverlap(page);

    // Desktop expanded sidebar & shortcut hint preserved
    await expect(page.locator('aside[aria-label="Barre d’atomes débloqués"] button[aria-label*="Z=6"]')).toBeVisible();
    await expect(page.getByText(/1–4 : outils · H : \+H · R : recentrer/i)).toBeVisible();

    await testInfo.attach('s5-desktop-lab.png', {
      body: await page.screenshot(),
      contentType: 'image/png',
    });

    // Craft Methane (CH4) using Carbon + Fill H
    await selectAtomInDock(page, 6);
    await clickCanvasPoint(page, 0, 0);
    await page.keyboard.press('h');

    const discovery = page.locator('dialog[open]', { hasText: /Nouvelle molécule découverte/i });
    await expect(discovery).toBeVisible();
    await expect(discovery).toContainText('Méthane');
    await closeModalDialog(page, /Continuer les expériences/i);

    await switchNavView(page, 'codex');
    await page.getByRole('button', { name: /Méthane/i }).click();
    await page.locator('dialog[open]').getByRole('button', { name: 'Recharger dans le labo' }).click();
    await expect(page.locator('section[aria-label="Paillasse moléculaire 3D"]')).toContainText(
      'Méthane'
    );

    errors.assertClean();
    await context.close();
  });
});
