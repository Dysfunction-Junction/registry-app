import { PatternObservation, WorkflowPattern } from './types';
export interface SweepResult {
    updatedPatterns: WorkflowPattern[];
    monthlyReviewItems: WorkflowPattern[];
}
/**
 * Handles incoming interaction events and updates pattern state and clocks accordingly.
 */
export declare function handleObservation(pattern: WorkflowPattern, obs: PatternObservation, now?: Date): WorkflowPattern;
/**
 * Executes the scheduled nightly sweep:
 * 1. Checks decay clocks on Keep and Review items.
 * 2. Runs Stage 2 Utility & Adoption ratio checks.
 * 3. Collects items in Review or Archive for monthly review checkpointing.
 */
export declare function handleNightlySweep(patterns: WorkflowPattern[], now?: Date): SweepResult;
/**
 * Handles the decisive human checkpoint action from Second Guess.
 */
export declare function handleHumanReview(pattern: WorkflowPattern, decision: 'keep' | 'cut', now?: Date): WorkflowPattern;
