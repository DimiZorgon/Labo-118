function srgbChannelToLinear(c8: number): number {
  const s = c8 / 255;
  return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
}

const DARK_INK_LUMINANCE = 0.00856; // #18181b

/**
 * Picks #18181b or #ffffff for maximum WCAG 2.1 contrast ratio against any hex color.
 */
export function getContrastTextColor(hexColor: string): '#18181b' | '#ffffff' {
  const clean = hexColor.replace('#', '').trim();
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean;
  const rRaw = parseInt(full.slice(0, 2), 16);
  const gRaw = parseInt(full.slice(2, 4), 16);
  const bRaw = parseInt(full.slice(4, 6), 16);
  const r = Number.isNaN(rRaw) ? 200 : rRaw;
  const g = Number.isNaN(gRaw) ? 200 : gRaw;
  const b = Number.isNaN(bRaw) ? 200 : bRaw;

  const lum =
    0.2126 * srgbChannelToLinear(r) +
    0.7152 * srgbChannelToLinear(g) +
    0.0722 * srgbChannelToLinear(b);

  const contrastDark = (lum + 0.05) / (DARK_INK_LUMINANCE + 0.05);
  const contrastLight = 1.05 / (lum + 0.05);
  return contrastDark >= contrastLight ? '#18181b' : '#ffffff';
}
