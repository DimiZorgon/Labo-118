import { useEffect, useState } from 'react';

export interface ViewportState {
  width: number;
  height: number;
  isPhone: boolean;
  isTablet: boolean;
  isDesktop: boolean;
  isLandscape: boolean;
  isShortLandscape: boolean;
  isCompactLab: boolean;
  isCoarsePointer: boolean;
}

const DEFAULT_WIDTH = 1280;
const DEFAULT_HEIGHT = 800;

export function computeViewportState(
  width: number,
  height: number,
  isCoarsePointer: boolean
): ViewportState {
  const safeWidth = Number.isFinite(width) && width > 0 ? width : 0;
  const safeHeight = Number.isFinite(height) && height > 0 ? height : 0;

  const isLandscape = safeWidth > safeHeight;
  const isShortLandscape = isLandscape && safeHeight <= 540;
  const isCompactLab = safeWidth < 1024 || isShortLandscape;
  const isDesktop = safeWidth >= 1024 && safeHeight > 540;
  const isPhone = safeWidth < 768 || safeHeight <= 540;
  const isTablet = safeWidth >= 768 && safeWidth < 1024 && safeHeight > 540;

  return {
    width: safeWidth,
    height: safeHeight,
    isPhone,
    isTablet,
    isDesktop,
    isLandscape,
    isShortLandscape,
    isCompactLab,
    isCoarsePointer,
  };
}

export function readWindowViewport(): ViewportState {
  if (typeof window === 'undefined') {
    return computeViewportState(DEFAULT_WIDTH, DEFAULT_HEIGHT, false);
  }

  const width =
    typeof window.innerWidth === 'number' && Number.isFinite(window.innerWidth)
      ? window.innerWidth
      : DEFAULT_WIDTH;
  const height =
    typeof window.innerHeight === 'number' && Number.isFinite(window.innerHeight)
      ? window.innerHeight
      : DEFAULT_HEIGHT;

  const isCoarsePointer =
    typeof window.matchMedia === 'function'
      ? window.matchMedia('(pointer: coarse)').matches
      : false;

  return computeViewportState(width, height, isCoarsePointer);
}

function isSameViewport(a: ViewportState, b: ViewportState): boolean {
  return (
    a.width === b.width &&
    a.height === b.height &&
    a.isPhone === b.isPhone &&
    a.isTablet === b.isTablet &&
    a.isDesktop === b.isDesktop &&
    a.isLandscape === b.isLandscape &&
    a.isShortLandscape === b.isShortLandscape &&
    a.isCompactLab === b.isCompactLab &&
    a.isCoarsePointer === b.isCoarsePointer
  );
}

export function useViewport(): ViewportState {
  const [viewport, setViewport] = useState<ViewportState>(() => readWindowViewport());

  useEffect(() => {
    if (typeof window === 'undefined') return undefined;

    const sync = () => {
      const next = readWindowViewport();
      setViewport((prev) => (isSameViewport(prev, next) ? prev : next));
    };

    sync();

    window.addEventListener('resize', sync);
    window.addEventListener('orientationchange', sync);

    const visualViewport = window.visualViewport;
    visualViewport?.addEventListener('resize', sync);

    const mediaQuery =
      typeof window.matchMedia === 'function'
        ? window.matchMedia('(pointer: coarse)')
        : null;

    if (mediaQuery) {
      if (typeof mediaQuery.addEventListener === 'function') {
        mediaQuery.addEventListener('change', sync);
      } else if (typeof mediaQuery.addListener === 'function') {
        mediaQuery.addListener(sync);
      }
    }

    return () => {
      window.removeEventListener('resize', sync);
      window.removeEventListener('orientationchange', sync);
      visualViewport?.removeEventListener('resize', sync);
      if (mediaQuery) {
        if (typeof mediaQuery.removeEventListener === 'function') {
          mediaQuery.removeEventListener('change', sync);
        } else if (typeof mediaQuery.removeListener === 'function') {
          mediaQuery.removeListener(sync);
        }
      }
    };
  }, []);

  return viewport;
}
