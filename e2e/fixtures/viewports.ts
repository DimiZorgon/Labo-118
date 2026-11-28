export type ViewportCategory =
  | 'small-phone-portrait'
  | 'medium-phone-portrait'
  | 'large-phone-portrait'
  | 'phone-landscape'
  | 'tablet-portrait'
  | 'tablet-landscape'
  | 'desktop';

export interface ViewportProfile {
  id: string;
  label: string;
  category: ViewportCategory;
  width: number;
  height: number;
  hasTouch: boolean;
  isMobile: boolean;
  deviceScaleFactor: number;
}

export const VIEWPORT_MATRIX: readonly ViewportProfile[] = [
  {
    id: 'phone-xs-portrait',
    label: 'Small phone portrait (320x568)',
    category: 'small-phone-portrait',
    width: 320,
    height: 568,
    hasTouch: true,
    isMobile: true,
    deviceScaleFactor: 2,
  },
  {
    id: 'phone-sm-portrait',
    label: 'Small phone portrait (360x640)',
    category: 'small-phone-portrait',
    width: 360,
    height: 640,
    hasTouch: true,
    isMobile: true,
    deviceScaleFactor: 2,
  },
  {
    id: 'phone-md-portrait',
    label: 'Medium phone portrait (390x844)',
    category: 'medium-phone-portrait',
    width: 390,
    height: 844,
    hasTouch: true,
    isMobile: true,
    deviceScaleFactor: 3,
  },
  {
    id: 'phone-lg-portrait',
    label: 'Large phone portrait (430x932)',
    category: 'large-phone-portrait',
    width: 430,
    height: 932,
    hasTouch: true,
    isMobile: true,
    deviceScaleFactor: 3,
  },
  {
    id: 'phone-sm-landscape',
    label: 'Phone landscape (667x375)',
    category: 'phone-landscape',
    width: 667,
    height: 375,
    hasTouch: true,
    isMobile: true,
    deviceScaleFactor: 2,
  },
  {
    id: 'phone-md-landscape',
    label: 'Phone landscape (844x390)',
    category: 'phone-landscape',
    width: 844,
    height: 390,
    hasTouch: true,
    isMobile: true,
    deviceScaleFactor: 3,
  },
  {
    id: 'tablet-portrait',
    label: 'Tablet portrait (768x1024)',
    category: 'tablet-portrait',
    width: 768,
    height: 1024,
    hasTouch: true,
    isMobile: true,
    deviceScaleFactor: 2,
  },
  {
    id: 'tablet-landscape',
    label: 'Tablet landscape (1024x768)',
    category: 'tablet-landscape',
    width: 1024,
    height: 768,
    hasTouch: true,
    isMobile: true,
    deviceScaleFactor: 2,
  },
  {
    id: 'desktop-sm',
    label: 'Desktop (1280x800)',
    category: 'desktop',
    width: 1280,
    height: 800,
    hasTouch: false,
    isMobile: false,
    deviceScaleFactor: 1,
  },
  {
    id: 'desktop-lg',
    label: 'Desktop (1440x900)',
    category: 'desktop',
    width: 1440,
    height: 900,
    hasTouch: false,
    isMobile: false,
    deviceScaleFactor: 1,
  },
] as const;

export const VIEWPORT_BY_ID: Readonly<Record<string, ViewportProfile>> = Object.fromEntries(
  VIEWPORT_MATRIX.map((v) => [v.id, v])
);

export const TOUCH_VIEWPORTS = VIEWPORT_MATRIX.filter((v) => v.hasTouch);
export const MOBILE_VIEWPORTS = VIEWPORT_MATRIX.filter((v) => v.isMobile);
export const PHONE_VIEWPORTS = VIEWPORT_MATRIX.filter(
  (v) =>
    v.category === 'small-phone-portrait' ||
    v.category === 'medium-phone-portrait' ||
    v.category === 'large-phone-portrait' ||
    v.category === 'phone-landscape'
);
export const TABLET_VIEWPORTS = VIEWPORT_MATRIX.filter(
  (v) => v.category === 'tablet-portrait' || v.category === 'tablet-landscape'
);
export const COMPACT_VIEWPORTS = [...PHONE_VIEWPORTS, ...TABLET_VIEWPORTS];
export const DESKTOP_VIEWPORTS = VIEWPORT_MATRIX.filter((v) => v.category === 'desktop');

export function getViewport(id: string): ViewportProfile {
  const vp = VIEWPORT_BY_ID[id];
  if (!vp) {
    throw new Error(`Unknown viewport profile: ${id}`);
  }
  return vp;
}

export function contextOptionsFor(vp: ViewportProfile) {
  return {
    viewport: { width: vp.width, height: vp.height },
    hasTouch: vp.hasTouch,
    isMobile: vp.isMobile,
    deviceScaleFactor: vp.deviceScaleFactor,
  };
}
