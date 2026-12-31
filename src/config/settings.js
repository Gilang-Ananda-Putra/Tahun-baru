export const PALETTE = Object.freeze({
  midnight: '#090B16',
  deepPurple: '#24183F',
  champagneGold: '#D9AD62',
  electricCyan: '#68C9E8',
  warmWhite: '#F4F1EB',
  mutedSilver: '#777B91',
});

export const QUALITY_PROFILES = Object.freeze({
  HIGH: Object.freeze({
    name: 'HIGH',
    maxDpr: 2,
    particleCount: 1500,
    bloom: Object.freeze({ strength: 0.72, radius: 0.58, threshold: 0.14 }),
    ringSegments: 144,
  }),
  BALANCED: Object.freeze({
    name: 'BALANCED',
    maxDpr: 1.5,
    particleCount: 600,
    bloom: Object.freeze({ strength: 0.34, radius: 0.42, threshold: 0.2 }),
    ringSegments: 96,
  }),
  PERFORMANCE: Object.freeze({
    name: 'PERFORMANCE',
    maxDpr: 1,
    particleCount: 200,
    bloom: null,
    ringSegments: 48,
  }),
});

export const QUALITY_ORDER = ['PERFORMANCE', 'BALANCED', 'HIGH'];

export function getInitialQuality() {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const compactViewport = window.matchMedia('(max-width: 760px)').matches;
  const saveData = navigator.connection?.saveData === true;
  const lowMemory = Number.isFinite(navigator.deviceMemory) && navigator.deviceMemory <= 4;

  if (saveData || prefersReducedMotion || compactViewport || lowMemory) {
    return QUALITY_PROFILES.BALANCED;
  }

  return QUALITY_PROFILES.HIGH;
}
