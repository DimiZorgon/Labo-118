import { expect, type Browser, type BrowserContext, type Locator, type Page } from '@playwright/test';
import { contextOptionsFor, type ViewportProfile } from '../fixtures/viewports';

export const SAVE_STORAGE_KEY = 'labo-118-save-v1';

export type NavView = 'lab' | 'periodic' | 'codex' | 'missions';
export type AppLocale = 'fr' | 'en';
export type DifficultyMode = 'simplified' | 'strict';

export interface SeededSaveState {
  hasChosenDifficulty?: boolean;
  difficultyMode?: DifficultyMode;
  locale?: AppLocale;
  muted?: boolean;
  unlockedAtoms?: number[];
  discoveredMolecules?: Record<string, string>;
  claimedMissions?: string[];
  unlockedAchievements?: string[];
  naBalance?: number;
  lastPassiveClaimAt?: string;
  lastFreeHintAt?: string | null;
  dailyStreak?: number;
  completedDailyDates?: string[];
}

export interface RuntimeErrorTracker {
  pageErrors: string[];
  consoleErrors: string[];
  assertClean: () => void;
}

const FONT_ERROR_PATTERN = /fonts\.googleapis\.com|fonts\.gstatic\.com/i;

export function attachRuntimeErrorListeners(page: Page): RuntimeErrorTracker {
  const pageErrors: string[] = [];
  const consoleErrors: string[] = [];

  page.on('pageerror', (err) => {
    pageErrors.push(err.stack ?? err.message);
  });

  page.on('console', (msg) => {
    if (msg.type() !== 'error') return;
    const text = msg.text();
    const loc = msg.location()?.url ?? '';
    // Allow external Google Fonts failures only if environment blocks external font requests.
    if (
      (FONT_ERROR_PATTERN.test(text) || FONT_ERROR_PATTERN.test(loc)) &&
      /ERR_NAME_NOT_RESOLVED|ERR_INTERNET_DISCONNECTED|ERR_CONNECTION|Failed to load resource/i.test(
        text
      )
    ) {
      return;
    }
    consoleErrors.push(loc ? `${text} (${loc})` : text);
  });

  return {
    pageErrors,
    consoleErrors,
    assertClean: () => {
      expect(pageErrors, `Unexpected uncaught page errors: ${pageErrors.join(' | ')}`).toEqual([]);
      expect(
        consoleErrors,
        `Unexpected console.error messages: ${consoleErrors.join(' | ')}`
      ).toEqual([]);
    },
  };
}

export async function openViewportContext(
  browser: Browser,
  vp: ViewportProfile,
  seed?: SeededSaveState
): Promise<{ context: BrowserContext; page: Page; errors: RuntimeErrorTracker }> {
  const context = await browser.newContext(contextOptionsFor(vp));
  await context.addInitScript(() => {
    const win = window as unknown as { __laboWebGLContextLostCount?: number };
    win.__laboWebGLContextLostCount = 0;
    window.addEventListener(
      'webglcontextlost',
      () => {
        win.__laboWebGLContextLostCount = (win.__laboWebGLContextLostCount ?? 0) + 1;
      },
      true
    );
  });
  if (seed) {
    await seedSaveState(context, seed);
  }
  const page = await context.newPage();
  const errors = attachRuntimeErrorListeners(page);
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await page.locator('#main-content').waitFor({ state: 'visible' });
  return { context, page, errors };
}

export async function seedSaveState(
  target: BrowserContext | Page,
  overrides: SeededSaveState
): Promise<void> {
  const fullState = {
    hasChosenDifficulty: true,
    difficultyMode: 'simplified',
    locale: 'fr',
    muted: false,
    unlockedAtoms: [1],
    discoveredMolecules: {},
    claimedMissions: [],
    unlockedAchievements: [],
    naBalance: 30,
    lastPassiveClaimAt: new Date().toISOString(),
    lastFreeHintAt: null,
    dailyStreak: 0,
    completedDailyDates: [],
    ...overrides,
  };

  await target.addInitScript(
    ({ key, payload }) => {
      window.localStorage.setItem(key, JSON.stringify({ state: payload, version: 0 }));
    },
    { key: SAVE_STORAGE_KEY, payload: fullState }
  );
}

export async function dismissOnboarding(
  page: Page,
  mode?: DifficultyMode,
  locale: AppLocale = 'fr'
): Promise<void> {
  const dialog = page.locator('dialog[open]');
  await expect(dialog).toBeVisible();

  if (mode === 'strict') {
    const strictLabel = locale === 'en' ? 'Chemist Mode (Strict)' : 'Mode Chimiste (Strict)';
    await dialog.getByRole('button', { name: strictLabel }).click();
  } else if (mode === 'simplified') {
    const simpLabel =
      locale === 'en' ? 'Discovery Mode (Simplified)' : 'Mode Découverte (Simplifié)';
    await dialog.getByRole('button', { name: simpLabel }).click();
  }

  const startLabel = locale === 'en' ? 'Enter the lab' : 'Entrer au laboratoire';
  await dialog.getByRole('button', { name: startLabel }).click();
  await expect(dialog).toHaveCount(0);
}

export async function assertNoWebGLError(page: Page): Promise<void> {
  const webglAlert = page.locator('[role="alert"]', {
    hasText: /Affichage 3D indisponible|3D view unavailable/i,
  });
  await expect(webglAlert).toHaveCount(0);
  const canvas = page.locator('#lab-3d-viewport canvas').first();
  await expect(canvas).toBeVisible();
  const box = await canvas.boundingBox();
  expect(box, '3D canvas should have a non-zero bounding box').not.toBeNull();
  expect(box!.width).toBeGreaterThan(50);
  expect(box!.height).toBeGreaterThan(50);
}

export async function assertNoHorizontalOverflow(page: Page): Promise<void> {
  const metrics = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    clientWidth: document.documentElement.clientWidth,
    innerWidth: window.innerWidth,
  }));
  expect(
    metrics.scrollWidth,
    `Horizontal overflow detected: scrollWidth=${metrics.scrollWidth}, innerWidth=${metrics.innerWidth}`
  ).toBeLessThanOrEqual(metrics.innerWidth);
  expect(metrics.scrollWidth).toBeLessThanOrEqual(metrics.clientWidth);
}

export interface ElementBoxInfo {
  label: string;
  left: number;
  top: number;
  right: number;
  bottom: number;
  width: number;
  height: number;
}

export async function assertNoBlockingOverlap(
  page: Page,
  selectors: string[] = [
    'header button',
    'header [role="dialog"] button',
    '[role="toolbar"] button',
    '[aria-live="polite"] > div',
  ]
): Promise<void> {
  const boxes = await page.evaluate((sels) => {
    const collected: ElementBoxInfo[] = [];
    const seen = new Set<Element>();
    for (const sel of sels) {
      for (const el of document.querySelectorAll(sel)) {
        if (seen.has(el)) continue;
        seen.add(el);
        const style = window.getComputedStyle(el);
        if (style.display === 'none' || style.visibility === 'hidden' || style.opacity === '0') {
          continue;
        }
        const rect = el.getBoundingClientRect();
        if (rect.width <= 0 || rect.height <= 0) continue;
        // Skip visually-hidden skip links / sr-only nodes
        if (rect.width <= 2 && rect.height <= 2) continue;
        const label =
          el.getAttribute('aria-label') ||
          el.getAttribute('title') ||
          el.textContent?.trim().slice(0, 40) ||
          sel;
        collected.push({
          label,
          left: rect.left,
          top: rect.top,
          right: rect.right,
          bottom: rect.bottom,
          width: rect.width,
          height: rect.height,
        });
      }
    }
    return collected;
  }, selectors);

  for (let i = 0; i < boxes.length; i++) {
    for (let j = i + 1; j < boxes.length; j++) {
      const a = boxes[i];
      const b = boxes[j];
      const overlapX = Math.max(0, Math.min(a.right, b.right) - Math.max(a.left, b.left));
      const overlapY = Math.max(0, Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top));
      const area = overlapX * overlapY;
      // Allow 2px border/shadow grazing tolerance; fail on real blocking overlap.
      expect(
        area,
        `Blocking overlap (${area.toFixed(1)}px²) between "${a.label}" and "${b.label}"`
      ).toBeLessThanOrEqual(8);
    }
  }
}

export async function assertLab3DMajority(page: Page, minRatio = 0.5): Promise<number> {
  const stats = await page.evaluate(() => {
    const viewportEl = document.getElementById('lab-3d-viewport');
    if (!viewportEl) return null;
    const rect = viewportEl.getBoundingClientRect();
    const totalViewportArea = window.innerWidth * window.innerHeight;
    if (rect.width <= 0 || rect.height <= 0 || totalViewportArea <= 0) return null;

    // Clip to visible viewport
    const vLeft = Math.max(0, rect.left);
    const vTop = Math.max(0, rect.top);
    const vRight = Math.min(window.innerWidth, rect.right);
    const vBottom = Math.min(window.innerHeight, rect.bottom);
    const rawArea = Math.max(0, vRight - vLeft) * Math.max(0, vBottom - vTop);

    // Subtract any overlapping top-level panels (header, AtomDock aside, LabToolbar)
    let occluded = 0;
    const occluders = [
      document.querySelector('header'),
      document.querySelector('aside[aria-label]'),
      document.querySelector('[role="toolbar"]'),
    ];
    for (const occ of occluders) {
      if (!occ) continue;
      // Only count occluders outside #lab-3d-viewport's own HUD overlay if they sit on top of it
      const r = occ.getBoundingClientRect();
      if (r.width <= 0 || r.height <= 0) continue;
      const ix = Math.max(0, Math.min(vRight, r.right) - Math.max(vLeft, r.left));
      const iy = Math.max(0, Math.min(vBottom, r.bottom) - Math.max(vTop, r.top));
      occluded += ix * iy;
    }

    const effectiveArea = Math.max(0, rawArea - occluded);
    return {
      rawRatio: rawArea / totalViewportArea,
      effectiveRatio: effectiveArea / totalViewportArea,
      width: rect.width,
      height: rect.height,
    };
  });

  expect(stats, '#lab-3d-viewport must exist and be visible').not.toBeNull();
  expect(
    stats!.effectiveRatio,
    `3D viewport effective area ratio ${(stats!.effectiveRatio * 100).toFixed(1)}% (raw ${(stats!.rawRatio * 100).toFixed(1)}%) must be > ${(minRatio * 100).toFixed(0)}%`
  ).toBeGreaterThan(minRatio);
  return stats!.effectiveRatio;
}

export async function assertTouchTargets(
  page: Page,
  minPx = 44,
  scopeSelector = 'header, main, dialog[open]'
): Promise<void> {
  const violations = await page.evaluate(
    ({ minSize, scope }) => {
      const bad: { label: string; width: number; height: number }[] = [];
      const roots = Array.from(document.querySelectorAll(scope));
      const seen = new Set<Element>();

      for (const root of roots) {
        for (const btn of root.querySelectorAll('button, a[href], summary')) {
          if (seen.has(btn)) continue;
          seen.add(btn);
          const style = window.getComputedStyle(btn);
          if (style.display === 'none' || style.visibility === 'hidden') continue;
          if (btn.classList.contains('visually-hidden')) continue;
          const rect = btn.getBoundingClientRect();
          if (rect.width <= 0 || rect.height <= 0) continue;
          // Ignore elements scrolled off-screen inside overflow containers if not in active viewport
          if (rect.right < 0 || rect.left > window.innerWidth) continue;
          if (rect.width + 0.5 < minSize || rect.height + 0.5 < minSize) {
            bad.push({
              label:
                btn.getAttribute('aria-label') ||
                btn.getAttribute('title') ||
                btn.textContent?.trim().slice(0, 40) ||
                btn.tagName,
              width: Math.round(rect.width * 10) / 10,
              height: Math.round(rect.height * 10) / 10,
            });
          }
        }
      }
      return bad;
    },
    { minSize: minPx, scope: scopeSelector }
  );

  expect(
    violations,
    `Touch target(s) below ${minPx}x${minPx}px: ${JSON.stringify(violations)}`
  ).toEqual([]);
}

export async function assertInputFontSizes(page: Page, minPx = 16): Promise<void> {
  const smallInputs = await page.evaluate((minSize) => {
    const bad: { id: string; tag: string; fontSize: number }[] = [];
    const fields = document.querySelectorAll(
      'input:not([type="checkbox"]):not([type="radio"]):not([type="range"]):not([type="file"]), select, textarea'
    );
    for (const el of fields) {
      const style = window.getComputedStyle(el);
      if (style.display === 'none' || style.visibility === 'hidden') continue;
      const rect = el.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) continue;
      const fontSize = parseFloat(style.fontSize);
      if (fontSize + 0.1 < minSize) {
        bad.push({
          id: el.id || el.getAttribute('aria-label') || el.tagName,
          tag: el.tagName,
          fontSize,
        });
      }
    }
    return bad;
  }, minPx);

  expect(
    smallInputs,
    `Mobile inputs/selects with font-size < ${minPx}px (causes iOS zoom): ${JSON.stringify(smallInputs)}`
  ).toEqual([]);
}

export async function switchNavView(
  page: Page,
  view: NavView,
  locale: AppLocale = 'fr'
): Promise<void> {
  const navNames: Record<AppLocale, Record<NavView, string>> = {
    fr: {
      lab: 'Laboratoire',
      periodic: 'Tableau 118',
      codex: 'Codex',
      missions: 'Missions',
    },
    en: {
      lab: 'Lab',
      periodic: 'Table 118',
      codex: 'Codex',
      missions: 'Missions',
    },
  };
  const navLabel = locale === 'en' ? 'Main views' : 'Vues principales';
  const nav = page.locator(`nav[aria-label="${navLabel}"]`);
  const btn = nav.getByRole('button', { name: navNames[locale][view] });
  await btn.click();
  await expect(btn).toHaveAttribute('aria-current', 'page');
}

export async function openSettingsModal(page: Page, locale: AppLocale = 'fr'): Promise<Locator> {
  const directLabel = locale === 'en' ? 'Settings' : 'Paramètres';
  const directBtn = page.locator(`header button[aria-label="${directLabel}"]`);
  if ((await directBtn.count()) > 0 && (await directBtn.first().isVisible())) {
    await directBtn.first().click();
  } else {
    const menuLabel =
      locale === 'en' ? 'Menu, progress and settings' : 'Menu, progression et paramètres';
    const menuBtn = page.locator(`header button[aria-label="${menuLabel}"]`);
    await menuBtn.click();
    const popover = page.locator(`header [role="dialog"]`);
    await expect(popover).toBeVisible();
    await popover.getByRole('button', { name: directLabel }).click();
  }
  const dialog = page.locator('dialog[open]');
  await expect(dialog).toBeVisible();
  return dialog;
}

export async function openDailyModal(page: Page, locale: AppLocale = 'fr'): Promise<Locator> {
  const directLabel = locale === 'en' ? 'Daily Challenge' : 'Défi du jour';
  const directBtn = page.locator(`header button[aria-label="${directLabel}"]`);
  if ((await directBtn.count()) > 0 && (await directBtn.first().isVisible())) {
    await directBtn.first().click();
  } else {
    const menuLabel =
      locale === 'en' ? 'Menu, progress and settings' : 'Menu, progression et paramètres';
    const menuBtn = page.locator(`header button[aria-label="${menuLabel}"]`);
    await menuBtn.click();
    const popover = page.locator(`header [role="dialog"]`);
    await expect(popover).toBeVisible();
    await popover.getByRole('button', { name: directLabel }).click();
  }
  const dialog = page.locator('dialog[open]');
  await expect(dialog).toBeVisible();
  return dialog;
}

export async function ensureAtomDockOpen(page: Page): Promise<void> {
  const collapsedTrigger = page
    .locator('aside[aria-label] button[aria-expanded="false"], button[aria-expanded="false"]')
    .filter({ hasText: /Atomes|Atoms|Éléments|Elements/i })
    .first();
  if ((await collapsedTrigger.count()) > 0 && (await collapsedTrigger.isVisible())) {
    await collapsedTrigger.click();
  }
  // Ensure at least one atom button in the dock is visible
  const atomButtons = page.locator('aside[aria-label] button[aria-label*="Z="]');
  await expect(atomButtons.first()).toBeVisible();
}

export async function selectAtomInDock(page: Page, atomicNumber: number): Promise<void> {
  await ensureAtomDockOpen(page);
  const btn = page.locator(`aside[aria-label] button[aria-label*="Z=${atomicNumber}"]`).first();
  await expect(btn).toBeVisible();
  await btn.click();
  await expect(btn).toHaveAttribute('aria-pressed', 'true');
}

export async function openToolbarOverflowIfPresent(page: Page): Promise<void> {
  const toolbar = page.locator('[role="toolbar"]').first();
  const toggle = toolbar.locator('button[aria-expanded="false"]').first();
  if ((await toggle.count()) > 0 && (await toggle.isVisible())) {
    await toggle.click();
  }
}

export async function clickToolbarButton(page: Page, ariaOrTitlePattern: RegExp): Promise<void> {
  const toolbar = page.locator('[role="toolbar"]').first();
  const candidates = toolbar.locator('button');
  const findVisible = async (): Promise<Locator | null> => {
    const count = await candidates.count();
    for (let i = 0; i < count; i++) {
      const btn = candidates.nth(i);
      if (!(await btn.isVisible())) continue;
      const aria = (await btn.getAttribute('aria-label')) ?? '';
      const title = (await btn.getAttribute('title')) ?? '';
      const text = (await btn.innerText().catch(() => '')) ?? '';
      if (
        ariaOrTitlePattern.test(aria) ||
        ariaOrTitlePattern.test(title) ||
        ariaOrTitlePattern.test(text)
      ) {
        return btn;
      }
    }
    return null;
  };

  let match = await findVisible();
  if (!match) {
    await openToolbarOverflowIfPresent(page);
    // Also check any floating popover opened by the toolbar
    const popoverBtns = page.locator('[role="toolbar"] button, [data-toolbar-overflow] button');
    const total = await popoverBtns.count();
    for (let i = 0; i < total; i++) {
      const btn = popoverBtns.nth(i);
      if (!(await btn.isVisible())) continue;
      const aria = (await btn.getAttribute('aria-label')) ?? '';
      const title = (await btn.getAttribute('title')) ?? '';
      const text = (await btn.innerText().catch(() => '')) ?? '';
      if (
        ariaOrTitlePattern.test(aria) ||
        ariaOrTitlePattern.test(title) ||
        ariaOrTitlePattern.test(text)
      ) {
        match = btn;
        break;
      }
    }
  }

  expect(match, `Toolbar button matching ${ariaOrTitlePattern} not found`).not.toBeNull();
  await match!.click();
}

export async function clickCanvasPoint(
  page: Page,
  offsetX = 0,
  offsetY = 0
): Promise<void> {
  const canvas = page.locator('#lab-3d-viewport canvas').first();
  await expect(canvas).toBeVisible();
  // Ensure R3F's useFrame has aligned the invisible camera-facing raycast plane
  await page.evaluate(
    () => new Promise<void>((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve())))
  );

  const target = await page.evaluate(
    ({ dx, dy }) => {
      const el = document.querySelector('#lab-3d-viewport canvas');
      if (!el) return null;
      const box = el.getBoundingClientRect();
      if (box.width <= 0 || box.height <= 0) return null;

      // Scan vertical strips along the horizontal center to find the largest unobstructed band
      // (avoids clicking overlapping Top HUD or bottom LabToolbar on compact viewports)
      const cx = box.left + box.width / 2;
      const freeYs: number[] = [];
      for (let y = box.top + 8; y < box.bottom - 8; y += 8) {
        const hit = document.elementFromPoint(cx, y);
        if (hit === el || el.contains(hit)) {
          freeYs.push(y);
        }
      }
      if (freeYs.length === 0) {
        return { occluded: true, x: cx + dx, y: box.top + box.height / 2 + dy };
      }

      // Find midpoint of contiguous freeYs band
      const midY = freeYs[Math.floor(freeYs.length / 2)];
      const x = Math.min(box.right - 4, Math.max(box.left + 4, cx + dx));
      const y = Math.min(box.bottom - 4, Math.max(box.top + 4, midY + dy));
      const hitAtTarget = document.elementFromPoint(x, y);
      return {
        occluded: !(hitAtTarget === el || el.contains(hitAtTarget)),
        x,
        y,
      };
    },
    { dx: offsetX, dy: offsetY }
  );

  expect(target, '3D canvas bounding box must be non-null').not.toBeNull();
  expect(target!.occluded, `Canvas click target (${target!.x}, ${target!.y}) is occluded by HUD/toolbar`).toBe(
    false
  );
  await page.mouse.click(target!.x, target!.y);
}

export async function orbitDragCanvas(
  page: Page,
  dx = 60,
  dy = -30
): Promise<void> {
  const canvas = page.locator('#lab-3d-viewport canvas').first();
  const box = await canvas.boundingBox();
  expect(box).not.toBeNull();
  const startX = box!.x + box!.width * 0.35;
  const startY = box!.y + box!.height * 0.45;
  await page.mouse.move(startX, startY);
  await page.mouse.down();
  await page.mouse.move(startX + dx, startY + dy, { steps: 6 });
  await page.mouse.up();
}

export async function zoomCanvas(page: Page, deltaY = -120): Promise<void> {
  const canvas = page.locator('#lab-3d-viewport canvas').first();
  const box = await canvas.boundingBox();
  expect(box).not.toBeNull();
  await page.mouse.move(box!.x + box!.width / 2, box!.y + box!.height / 2);
  await page.mouse.wheel(0, deltaY);
}

export async function buildDihydrogen(page: Page): Promise<Locator> {
  await selectAtomInDock(page, 1);
  await clickCanvasPoint(page, -18, 0);
  // Second click within SNAP_RADIUS (2.6 world units) automatically snaps & bonds H-H
  await clickCanvasPoint(page, 18, 0);
  const discoveryDialog = page.locator('dialog[open]', {
    hasText: /Nouvelle molécule découverte|New molecule discovered/i,
  });
  await expect(discoveryDialog).toBeVisible();
  return discoveryDialog;
}

export async function closeModalDialog(page: Page, buttonName?: RegExp): Promise<void> {
  const dialog = page.locator('dialog[open]').first();
  await expect(dialog).toBeVisible();
  if (buttonName) {
    await dialog.getByRole('button', { name: buttonName }).click();
  } else {
    await dialog
      .getByRole('button', { name: /Fermer la fenêtre|Close dialog/i })
      .click();
  }
  await expect(page.locator('dialog[open]')).toHaveCount(0);
}

export async function readPersistedState(page: Page): Promise<Record<string, unknown> | null> {
  return page.evaluate((key) => {
    const raw = window.localStorage.getItem(key);
    if (!raw) return null;
    return JSON.parse(raw) as Record<string, unknown>;
  }, SAVE_STORAGE_KEY);
}
