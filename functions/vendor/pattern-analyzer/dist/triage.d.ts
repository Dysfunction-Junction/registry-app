import { WorkflowPattern } from './types';
export interface Stage1Result {
    passes: boolean;
    daysSinceLastActivity: number;
}
export interface Stage2Result {
    passes: boolean;
    adoptionRate: number;
    utilityScore: number;
    flag: 'high_utility' | 'high_friction' | 'neutral';
    recommendation: 'retain' | 'demote_to_review' | 'promote_to_keep';
}
/**
 * Stage 1: Activity & Recency Gate (Binary).
 * Checks whether the pattern has verified user interactions within the active window.
 */
export declare function evaluateStage1Recency(pattern: WorkflowPattern, windowDays?: number, now?: Date): Stage1Result;
/**
 * Stage 2: Utility & Adoption Ratio.
 * Evaluates whether an automation produces net value or prompt friction.
 */
export declare function evaluateStage2Utility(pattern: WorkflowPattern, promptThreshold?: number): Stage2Result;
