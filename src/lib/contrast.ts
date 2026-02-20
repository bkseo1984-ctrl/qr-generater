/**
 * Tech Spec: fg/bg 대비가 낮을 경우 경고 표시(스캔 품질 위험).
 * WCAG 대비비 계산: (L1 + 0.05) / (L2 + 0.05), L1 >= L2.
 */

function hexToRgb(hex: string): [number, number, number] {
  const m = hex.replace(/^#/, "").match(/^([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i);
  if (!m) return [0, 0, 0];
  return [parseInt(m[1], 16), parseInt(m[2], 16), parseInt(m[3], 16)];
}

function relativeLuminance(r: number, g: number, b: number): number {
  const [rs, gs, bs] = [r, g, b].map((c) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * rs + 0.7152 * gs + 0.0722 * bs;
}

/**
 * 대비비 반환. 1 ~ 21. 3 미만이면 스캔 품질 위험으로 경고 권장.
 */
export function getContrastRatio(hex1: string, hex2: string): number {
  const [r1, g1, b1] = hexToRgb(hex1);
  const [r2, g2, b2] = hexToRgb(hex2);
  const L1 = relativeLuminance(r1, g1, b1);
  const L2 = relativeLuminance(r2, g2, b2);
  const light = Math.max(L1, L2);
  const dark = Math.min(L1, L2);
  return (light + 0.05) / (dark + 0.05);
}

export const CONTRAST_WARNING_THRESHOLD = 3;

export function isLowContrast(bgHex: string, fgHex: string): boolean {
  return getContrastRatio(bgHex, fgHex) < CONTRAST_WARNING_THRESHOLD;
}
