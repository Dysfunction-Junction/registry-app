import { LifecycleTier, WorkflowPattern } from './types';
/**
 * Returns a new expiration timestamp for an active Keep automation (now + 14 days).
 */
export declare function calculateKeepExpiry(from?: Date): Date;
/**
 * Checks whether a given expiration timestamp is in the past.
 */
export declare function isClockExpired(expiryTimestamp: string | Date | null, now?: Date): boolean;
/**
 * Calculates remaining days on a clock (fractional). Returns 0 if expired.
 */
export declare function daysUntilExpiry(expiryTimestamp: string | Date | null, now?: Date): number;
export interface ClockTransitionResult {
    nextTier: LifecycleTier;
    reviewReason?: 'dormant' | null;
    changed: boolean;
}
/**
 * Evaluates decay clocks for an item in Keep or Review.
 * - Keep -> Review: 14 days without execution (clock expired).
 * - Review -> Archive: 14 additional days in Review without execution.
 */
export declare function evaluateClockTransitions(pattern: WorkflowPattern, now?: Date): ClockTransitionResult;
