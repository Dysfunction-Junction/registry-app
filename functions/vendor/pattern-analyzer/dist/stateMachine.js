"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.handleObservation = handleObservation;
exports.handleNightlySweep = handleNightlySweep;
exports.handleHumanReview = handleHumanReview;
const clocks_1 = require("./clocks");
const triage_1 = require("./triage");
const types_1 = require("./types");
/**
 * Handles incoming interaction events and updates pattern state and clocks accordingly.
 */
function handleObservation(pattern, obs, now = new Date()) {
    const nowIso = now.toISOString();
    const updated = {
        ...pattern,
        lastObservedAt: nowIso,
        updatedAt: nowIso,
    };
    switch (obs.actionType) {
        case 'shortcut_executed': {
            updated.reusabilityCount = (pattern.reusabilityCount || 0) + 1;
            updated.lastExecutedAt = nowIso;
            // Restores demoted items and resets the 14-day clock in full
            if (pattern.tier === types_1.LifecycleTier.Keep || pattern.tier === types_1.LifecycleTier.Review || pattern.tier === types_1.LifecycleTier.Archive) {
                updated.tier = types_1.LifecycleTier.Keep;
                updated.tierEnteredAt = pattern.tier === types_1.LifecycleTier.Keep ? pattern.tierEnteredAt : nowIso;
                updated.keepClockExpiresAt = (0, clocks_1.calculateKeepExpiry)(now).toISOString();
                updated.reviewReason = null;
            }
            break;
        }
        case 'prompt_accepted': {
            updated.timesAccepted = (pattern.timesAccepted || 0) + 1;
            break;
        }
        case 'prompt_dismissed': {
            updated.timesDismissed = (pattern.timesDismissed || 0) + 1;
            break;
        }
        case 'prompt_displayed': {
            updated.timesPrompted = (pattern.timesPrompted || 0) + 1;
            break;
        }
        default:
            break;
    }
    return updated;
}
/**
 * Executes the scheduled nightly sweep:
 * 1. Checks decay clocks on Keep and Review items.
 * 2. Runs Stage 2 Utility & Adoption ratio checks.
 * 3. Collects items in Review or Archive for monthly review checkpointing.
 */
function handleNightlySweep(patterns, now = new Date()) {
    const updatedPatterns = [];
    const monthlyReviewItems = [];
    for (const pattern of patterns) {
        let current = { ...pattern };
        const nowIso = now.toISOString();
        // 1. Evaluate decay clocks
        const clockResult = (0, clocks_1.evaluateClockTransitions)(current, now);
        if (clockResult.changed) {
            current.tier = clockResult.nextTier;
            current.tierEnteredAt = nowIso;
            current.reviewReason = clockResult.reviewReason || current.reviewReason;
            current.updatedAt = nowIso;
        }
        // 2. Stage 2 Utility check for Keep items
        if (current.tier === types_1.LifecycleTier.Keep) {
            const stage2 = (0, triage_1.evaluateStage2Utility)(current);
            if (stage2.flag === 'high_friction' && stage2.recommendation === 'demote_to_review') {
                current.tier = types_1.LifecycleTier.Review;
                current.tierEnteredAt = nowIso;
                current.reviewReason = 'high_friction';
                current.updatedAt = nowIso;
            }
        }
        // 3. Collect items awaiting the monthly human checkpoint
        if (current.tier === types_1.LifecycleTier.Review || current.tier === types_1.LifecycleTier.Archive) {
            monthlyReviewItems.push(current);
        }
        updatedPatterns.push(current);
    }
    return {
        updatedPatterns,
        monthlyReviewItems,
    };
}
/**
 * Handles the decisive human checkpoint action from Second Guess.
 */
function handleHumanReview(pattern, decision, now = new Date()) {
    const nowIso = now.toISOString();
    if (decision === 'keep') {
        return {
            ...pattern,
            tier: types_1.LifecycleTier.Keep,
            tierEnteredAt: nowIso,
            keepClockExpiresAt: (0, clocks_1.calculateKeepExpiry)(now).toISOString(),
            reviewReason: null,
            updatedAt: nowIso,
        };
    }
    return {
        ...pattern,
        tier: types_1.LifecycleTier.Cut,
        tierEnteredAt: nowIso,
        keepClockExpiresAt: null,
        updatedAt: nowIso,
    };
}
