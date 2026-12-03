export const MAX_ROUND_SCORE = 5000;

/** Guesses within this many meters get full marks. */
export const PERFECT_RADIUS_M = 10;

/**
 * Points fall off exponentially with distance. Tuned for a ~3 km campus:
 * 50 m ≈ 4,400, 100 m ≈ 3,700, 300 m ≈ 1,900, 600 m ≈ 700, 1 km ≈ 180.
 */
export const FALLOFF_M = 330;

export function scoreForDistance(meters: number): number {
  if (!Number.isFinite(meters) || meters < 0) return 0;
  if (meters <= PERFECT_RADIUS_M) return MAX_ROUND_SCORE;
  return Math.round(MAX_ROUND_SCORE * Math.exp(-(meters - PERFECT_RADIUS_M) / FALLOFF_M));
}
