"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.calculateKeepExpiry = calculateKeepExpiry;
exports.isClockExpired = isClockExpired;
exports.daysUntilExpiry = daysUntilExpiry;
exports.evaluateClockTransitions = evaluateClockTransitions;
const types_1 = require("./types");
/**
 * Returns a new expiration timestamp for an active Keep automation (now + 14 days).
 */
function calculateKeepExpiry(from = new Date()) {
    return new Date(from.getTime() + types_1.CONSTANTS.KEEP_DECAY_CLOCK_MS);
}
/**
 * Checks whether a given expiration timestamp is in the past.
 */
function isClockExpired(expiryTimestamp, now = new Date()) {
    if (!expiryTimestamp)
        return true;
    const expiry = typeof expiryTimestamp === 'string' ? new Date(expiryTimestamp) : expiryTimestamp;
    return now.getTime() >= expiry.getTime();
}
/**
 * Calculates remaining days on a clock (fractional). Returns 0 if expired.
 */
function daysUntilExpiry(expiryTimestamp, now = new Date()) {
    if (!expiryTimestamp)
        return 0;
    const expiry = typeof expiryTimestamp === 'string' ? new Date(expiryTimestamp) : expiryTimestamp;
    const diffMs = expiry.getTime() - now.getTime();
    return Math.max(0, diffMs / (1000 * 60 * 60 * 24));
}
/**
 * Evaluates decay clocks for an item in Keep or Review.
 * - Keep -> Review: 14 days without execution (clock expired).
 * - Review -> Archive: 14 additional days in Review without execution.
 */
function evaluateClockTransitions(pattern, now = new Date()) {
    // Keep tier evaluation
    if (pattern.tier === types_1.LifecycleTier.Keep) {
        if (isClockExpired(pattern.keepClockExpiresAt, now)) {
            return {
                nextTier: types_1.LifecycleTier.Review,
                reviewReason: 'dormant',
                changed: true,
            };
        }
        return { nextTier: types_1.LifecycleTier.Keep, changed: false };
    }
    // Review tier evaluation (14 days in review -> Archive)
    if (pattern.tier === types_1.LifecycleTier.Review) {
        const reviewEnteredAt = new Date(pattern.tierEnteredAt);
        const msInReview = now.getTime() - reviewEnteredAt.getTime();
        if (msInReview >= types_1.CONSTANTS.REVIEW_TO_ARCHIVE_MS) {
            return {
                nextTier: types_1.LifecycleTier.Archive,
                reviewReason: 'dormant',
                changed: true,
            };
        }
        return { nextTier: types_1.LifecycleTier.Review, changed: false };
    }
    return { nextTier: pattern.tier, changed: false };
}
