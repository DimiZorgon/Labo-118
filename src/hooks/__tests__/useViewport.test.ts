import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  computeViewportState,
  readWindowViewport,
  useViewport,
  type ViewportState,
} from '../useViewport';

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('computeViewportState', () => {
  it('classifies portrait phones (320px to 430px) accurately', () => {
    for (const [width, height] of [
      [320, 568],
      [375, 667],
      [390, 844],
      [430, 932],
    ]) {
      const state = computeViewportState(width, height, true);
      expect(state).toEqual<ViewportState>({
        width,
        height,
        isPhone: true,
        isTablet: false,
        isDesktop: false,
        isLandscape: false,
        isShortLandscape: false,
        isCompactLab: true,
        isCoarsePointer: true,
      });
    }
  });

  it('classifies landscape phones with short height (<= 540px) as phone + shortLandscape + compactLab', () => {
    for (const [width, height] of [
      [667, 375],
      [844, 390],
      [932, 430],
    ]) {
      const state = computeViewportState(width, height, true);
      expect(state).toEqual<ViewportState>({
        width,
        height,
        isPhone: true,
        isTablet: false,
        isDesktop: false,
        isLandscape: true,
        isShortLandscape: true,
        isCompactLab: true,
        isCoarsePointer: true,
      });
    }
  });

  it('classifies tablet portrait (768px to 1023px, height > 540px) accurately', () => {
    for (const [width, height] of [
      [768, 1024],
      [820, 1180],
      [1023, 768],
    ]) {
      const state = computeViewportState(width, height, true);
      expect(state.isPhone).toBe(false);
      expect(state.isTablet).toBe(true);
      expect(state.isDesktop).toBe(false);
      expect(state.isShortLandscape).toBe(false);
      expect(state.isCompactLab).toBe(true);
    }
  });

  it('handles height boundary 540 vs 541 on tablet-width and desktop-width viewports', () => {
    const tabletWidthShort = computeViewportState(900, 540, true);
    expect(tabletWidthShort.isLandscape).toBe(true);
    expect(tabletWidthShort.isShortLandscape).toBe(true);
    expect(tabletWidthShort.isPhone).toBe(true);
    expect(tabletWidthShort.isTablet).toBe(false);
    expect(tabletWidthShort.isCompactLab).toBe(true);

    const tabletWidthTall = computeViewportState(900, 541, true);
    expect(tabletWidthTall.isLandscape).toBe(true);
    expect(tabletWidthTall.isShortLandscape).toBe(false);
    expect(tabletWidthTall.isPhone).toBe(false);
    expect(tabletWidthTall.isTablet).toBe(true);
    expect(tabletWidthTall.isCompactLab).toBe(true);

    const desktopWidthShort = computeViewportState(1024, 540, false);
    expect(desktopWidthShort.isLandscape).toBe(true);
    expect(desktopWidthShort.isShortLandscape).toBe(true);
    expect(desktopWidthShort.isPhone).toBe(true);
    expect(desktopWidthShort.isTablet).toBe(false);
    expect(desktopWidthShort.isDesktop).toBe(false);
    expect(desktopWidthShort.isCompactLab).toBe(true);

    const wideShortLandscape = computeViewportState(1280, 540, false);
    expect(wideShortLandscape.isLandscape).toBe(true);
    expect(wideShortLandscape.isShortLandscape).toBe(true);
    expect(wideShortLandscape.isPhone).toBe(true);
    expect(wideShortLandscape.isTablet).toBe(false);
    expect(wideShortLandscape.isDesktop).toBe(false);
    expect(wideShortLandscape.isCompactLab).toBe(true);

    const desktopWidthTall = computeViewportState(1024, 541, false);
    expect(desktopWidthTall.isLandscape).toBe(true);
    expect(desktopWidthTall.isShortLandscape).toBe(false);
    expect(desktopWidthTall.isPhone).toBe(false);
    expect(desktopWidthTall.isTablet).toBe(false);
    expect(desktopWidthTall.isDesktop).toBe(true);
    expect(desktopWidthTall.isCompactLab).toBe(false);
  });

  it('partitions every viewport size into exactly one device class (phone, tablet, or desktop)', () => {
    for (const [width, height] of [
      [0, 0],
      [320, 568],
      [390, 844],
      [667, 375],
      [768, 540],
      [768, 1024],
      [820, 1180],
      [900, 540],
      [900, 541],
      [900, 1180],
      [1023, 768],
      [1024, 540],
      [1024, 541],
      [1024, 768],
      [1280, 540],
      [1280, 800],
      [1440, 900],
    ]) {
      const state = computeViewportState(width, height, width < 1024);
      const classSum = Number(state.isPhone) + Number(state.isTablet) + Number(state.isDesktop);
      expect(classSum).toBe(1);
    }
  });

  it('classifies desktop (>= 1024px and height > 540px) with non-compact lab', () => {
    const state = computeViewportState(1440, 900, false);
    expect(state).toEqual<ViewportState>({
      width: 1440,
      height: 900,
      isPhone: false,
      isTablet: false,
      isDesktop: true,
      isLandscape: true,
      isShortLandscape: false,
      isCompactLab: false,
      isCoarsePointer: false,
    });
  });

  it('sanitizes invalid dimensions without producing NaN', () => {
    const state = computeViewportState(Number.NaN, -10, false);
    expect(state.width).toBe(0);
    expect(state.height).toBe(0);
    expect(state.isPhone).toBe(true);
    expect(state.isCompactLab).toBe(true);
  });
});

describe('readWindowViewport', () => {
  it('returns safe SSR defaults when window is undefined', () => {
    expect(typeof window).toBe('undefined');
    expect(readWindowViewport()).toEqual<ViewportState>({
      width: 1280,
      height: 800,
      isPhone: false,
      isTablet: false,
      isDesktop: true,
      isLandscape: true,
      isShortLandscape: false,
      isCompactLab: false,
      isCoarsePointer: false,
    });
  });

  it('reads window dimensions and coarse pointer matchMedia when available', () => {
    vi.stubGlobal('window', {
      innerWidth: 390,
      innerHeight: 844,
      matchMedia: vi.fn((query: string) => ({
        matches: query === '(pointer: coarse)',
      })),
    });

    expect(readWindowViewport()).toEqual<ViewportState>({
      width: 390,
      height: 844,
      isPhone: true,
      isTablet: false,
      isDesktop: false,
      isLandscape: false,
      isShortLandscape: false,
      isCompactLab: true,
      isCoarsePointer: true,
    });
  });

  it('falls back to isCoarsePointer=false when window.matchMedia is missing', () => {
    vi.stubGlobal('window', {
      innerWidth: 768,
      innerHeight: 1024,
    });

    const state = readWindowViewport();
    expect(state.isTablet).toBe(true);
    expect(state.isCoarsePointer).toBe(false);
  });
});

describe('useViewport SSR smoke test', () => {
  it('renders cleanly in React SSR without DOM globals', () => {
    function Probe() {
      const vp = useViewport();
      return createElement('span', null, `${vp.width}x${vp.height}:${vp.isDesktop}`);
    }

    const html = renderToStaticMarkup(createElement(Probe));
    expect(html).toBe('<span>1280x800:true</span>');
  });
});
