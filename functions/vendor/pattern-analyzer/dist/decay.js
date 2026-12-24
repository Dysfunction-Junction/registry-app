"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.calculateDecayedScore = calculateDecayedScore;
exports.applyDecay = applyDecay;
exports.boostScoreOnObservation = boostScoreOnObservation;
const types_1 = require("./types");
/**
 * Calculates exponential decay on a score using the half-life formula:
 * S(t) = S_0 * 2^(-elapsedDays / halfLifeDays)
 */
function calculateDecayedScore(initialScore, elapsedDays, halfLifeDays = types_1.CONSTANTS.SCORE_DECAY_HALF_LIFE_DAYS) {
    if (!Number.isFinite(initialScore) || initialScore <= 0 || !Number.isFinite(elapsedDays) || elapsedDays <= 0) {
        return Number.isFinite(initialScore) ? Math.max(0, initialScore) : 0;
    }
    if (!Number.isFinite(halfLifeDays) || halfLifeDays <= 0) {
        return 0;
    }
    const factor = Math.pow(2, -elapsedDays / halfLifeDays);
    return initialScore * factor;
}
/**
 * Computes elapsed days between two dates and applies exponential decay.
 */
function applyDecay(currentScore, lastObservedAt, now = new Date(), halfLifeDays = types_1.CONSTANTS.SCORE_DECAY_HALF_LIFE_DAYS) {
    const lastDate = typeof lastObservedAt === 'string' ? new Date(lastObservedAt) : lastObservedAt;
    if (!lastDate || isNaN(lastDate.getTime()) || (now && isNaN(now.getTime()))) {
        return Number.isFinite(currentScore) ? Math.max(0, currentScore) : 0;
    }
    const elapsedMs = Math.max(0, now.getTime() - lastDate.getTime());
    const elapsedDays = elapsedMs / (1000 * 60 * 60 * 24);
    return calculateDecayedScore(currentScore, elapsedDays, halfLifeDays);
}
/**
 * Increments an entity's promotion score upon observing a new event,
 * with logarithmic dampening for rapid successive hits.
 * Marginal boost diminishes logarithmically as the score increases:
 * Delta S = weight / (1 + ln(1 + safeScore))
 */
function boostScoreOnObservation(currentDecayedScore, weight = 1.0) {
    const safeScore = Number.isFinite(currentDecayedScore) ? Math.max(0, currentDecayedScore) : 0;
    const safeWeight = Number.isFinite(weight) ? Math.max(0, weight) : 0;
    const dampenedBoost = safeWeight / (1 + Math.log1p(safeScore));
    return safeScore + dampenedBoost;
}
