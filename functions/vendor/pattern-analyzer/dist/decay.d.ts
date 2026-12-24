/**
 * Calculates exponential decay on a score using the half-life formula:
 * S(t) = S_0 * 2^(-elapsedDays / halfLifeDays)
 */
export declare function calculateDecayedScore(initialScore: number, elapsedDays: number, halfLifeDays?: number): number;
/**
 * Computes elapsed days between two dates and applies exponential decay.
 */
export declare function applyDecay(currentScore: number, lastObservedAt: string | Date, now?: Date, halfLifeDays?: number): number;
/**
 * Increments an entity's promotion score upon observing a new event,
 * with logarithmic dampening for rapid successive hits.
 * Marginal boost diminishes logarithmically as the score increases:
 * Delta S = weight / (1 + ln(1 + safeScore))
 */
export declare function boostScoreOnObservation(currentDecayedScore: number, weight?: number): number;
