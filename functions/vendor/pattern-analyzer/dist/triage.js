"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.evaluateStage1Recency = evaluateStage1Recency;
exports.evaluateStage2Utility = evaluateStage2Utility;
const types_1 = require("./types");
/**
 * Stage 1: Activity & Recency Gate (Binary).
 * Checks whether the pattern has verified user interactions within the active window.
 */
function evaluateStage1Recency(pattern, windowDays = 14, now = new Date()) {
    const lastActiveDate = new Date(pattern.lastExecutedAt || pattern.lastObservedAt);
    const diffMs = Math.max(0, now.getTime() - lastActiveDate.getTime());
    const daysSinceLastActivity = diffMs / (1000 * 60 * 60 * 24);
    return {
        passes: daysSinceLastActivity <= windowDays,
        daysSinceLastActivity,
    };
}
/**
 * Stage 2: Utility & Adoption Ratio.
 * Evaluates whether an automation produces net value or prompt friction.
 */
function evaluateStage2Utility(pattern, promptThreshold = 5) {
    const prompted = pattern.timesPrompted;
    const accepted = pattern.timesAccepted;
    const dismissed = pattern.timesDismissed;
    const estimatedSeconds = pattern.suggestedAction?.estimatedSecondsSaved || 30;
    if (prompted === 0) {
        return {
            passes: true,
            adoptionRate: 1.0,
            utilityScore: estimatedSeconds,
            flag: 'neutral',
            recommendation: 'retain',
        };
    }
    const adoptionRate = accepted / prompted;
    const dismissalRate = dismissed / prompted;
    // Utility Score: positive time saved weighted by acceptance, penalized by dismissals
    const utilityScore = (adoptionRate * estimatedSeconds) - (dismissalRate * 15);
    // High friction check: prompted frequently but rarely accepted
    if (prompted >= promptThreshold && adoptionRate < types_1.CONSTANTS.STAGE2_FRICTION_THRESHOLD) {
        return {
            passes: false,
            adoptionRate,
            utilityScore,
            flag: 'high_friction',
            recommendation: 'demote_to_review',
        };
    }
    // High utility check
    if (adoptionRate >= types_1.CONSTANTS.STAGE2_ADOPTION_THRESHOLD) {
        return {
            passes: true,
            adoptionRate,
            utilityScore,
            flag: 'high_utility',
            recommendation: 'promote_to_keep',
        };
    }
    return {
        passes: true,
        adoptionRate,
        utilityScore,
        flag: 'neutral',
        recommendation: 'retain',
    };
}
