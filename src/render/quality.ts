// Scalable graphics settings. 'auto' picks a tier from device hints and then adapts to
// measured frame rate (see Renderer.adaptQuality).
export type QualityTier = 'low' | 'medium' | 'high';

export interface QualityProfile {
  tier: QualityTier;
  pixelRatio: number;
  antialias: boolean;
  rain: number;
  embers: number;
  buildings: number;
  props: number;
  outlines: boolean;
}

export const PROFILES: Record<QualityTier, QualityProfile> = {
  low: { tier: 'low', pixelRatio: 1, antialias: false, rain: 250, embers: 120, buildings: 12, props: 8, outlines: true },
  medium: { tier: 'medium', pixelRatio: 1.5, antialias: false, rain: 600, embers: 300, buildings: 18, props: 14, outlines: true },
  high: { tier: 'high', pixelRatio: 2, antialias: true, rain: 1200, embers: 650, buildings: 24, props: 22, outlines: true },
};

export function detectTier(): QualityTier {
  const nav = navigator as Navigator & { deviceMemory?: number };
  const cores = nav.hardwareConcurrency ?? 4;
  const mem = nav.deviceMemory ?? 4;
  const small = Math.min(screen.width, screen.height) < 500;
  if (cores <= 4 || mem <= 3) return 'low';
  if (small || cores <= 6 || mem <= 4) return 'medium';
  return 'high';
}
