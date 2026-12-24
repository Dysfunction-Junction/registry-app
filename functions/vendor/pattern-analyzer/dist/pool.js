"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CandidatePool = void 0;
exports.exportCandidatePool = exportCandidatePool;
const decay_1 = require("./decay");
const types_1 = require("./types");
/**
 * Manages the bounded Candidate Promotion Pool using LFU-with-decay.
 */
class CandidatePool {
    capacity;
    constructor(capacity = types_1.CONSTANTS.CANDIDATE_POOL_CAPACITY) {
        this.capacity = capacity;
    }
    /**
     * Updates existing candidate or inserts a new one if score beats the weakest occupant.
     */
    addOrUpdate(currentPool, candidate, weight = 1.0, now = new Date()) {
        // 1. Decay all existing candidates up to current time
        const updatedPool = currentPool.map((item) => {
            const decayed = (0, decay_1.applyDecay)(item.promotionScore, item.lastObservedAt, now);
            return {
                ...item,
                promotionScore: decayed,
            };
        });
        const existingIndex = updatedPool.findIndex((item) => item.id === candidate.id);
        // Case A: Existing candidate in pool -> boost score
        if (existingIndex >= 0) {
            const existing = updatedPool[existingIndex];
            const newScore = (0, decay_1.boostScoreOnObservation)(existing.promotionScore, weight);
            updatedPool[existingIndex] = {
                ...existing,
                promotionScore: newScore,
                lastObservedAt: now.toISOString(),
                updatedAt: now.toISOString(),
            };
            return { pool: updatedPool, insertedOrUpdated: true };
        }
        // Prepare new candidate with initial score
        const newCandidateScore = (0, decay_1.boostScoreOnObservation)(candidate.promotionScore || 0, weight);
        const preparedCandidate = {
            ...candidate,
            tier: types_1.LifecycleTier.Candidate,
            tierEnteredAt: candidate.tier === types_1.LifecycleTier.Candidate ? candidate.tierEnteredAt : now.toISOString(),
            promotionScore: newCandidateScore,
            lastObservedAt: now.toISOString(),
            updatedAt: now.toISOString(),
        };
        // Case B: Pool has available capacity
        if (updatedPool.length < this.capacity) {
            return {
                pool: [...updatedPool, preparedCandidate],
                insertedOrUpdated: true,
            };
        }
        // Case C: Pool is full -> find weakest occupant
        let minIndex = 0;
        let minScore = updatedPool[0].promotionScore;
        for (let i = 1; i < updatedPool.length; i++) {
            if (updatedPool[i].promotionScore < minScore) {
                minScore = updatedPool[i].promotionScore;
                minIndex = i;
            }
        }
        // Only evict if the new candidate beats the weakest occupant
        if (newCandidateScore > minScore) {
            const evicted = updatedPool[minIndex];
            const newPool = [...updatedPool];
            newPool[minIndex] = preparedCandidate;
            return {
                pool: newPool,
                insertedOrUpdated: true,
                evicted,
            };
        }
        // Rejected: candidate score did not beat minimum
        return {
            pool: updatedPool,
            insertedOrUpdated: false,
        };
    }
    /**
     * Sorts candidates by decayed score descending.
     */
    rankCandidates(pool, now = new Date()) {
        const currentIso = (now instanceof Date ? now : new Date()).toISOString();
        return [...pool]
            .map((item) => ({
            ...item,
            promotionScore: (0, decay_1.applyDecay)(item.promotionScore, item.lastObservedAt, now),
            lastObservedAt: currentIso,
        }))
            .sort((a, b) => b.promotionScore - a.promotionScore);
    }
    /**
     * Exports the bounded candidate pool, applying recency decay, sorting descending,
     * and slicing strictly to the pool capacity.
     */
    exportPool(pool, now = new Date()) {
        const validCapacity = Number.isFinite(this.capacity) ? Math.max(0, this.capacity) : types_1.CONSTANTS.CANDIDATE_POOL_CAPACITY;
        const candidateOnly = pool.filter((p) => p && p.tier === types_1.LifecycleTier.Candidate);
        // Deduplicate by pattern ID, keeping the instance with highest current decayed score
        const deduplicatedMap = new Map();
        for (const item of candidateOnly) {
            if (!item.id)
                continue;
            const existing = deduplicatedMap.get(item.id);
            if (!existing) {
                deduplicatedMap.set(item.id, item);
            }
            else {
                const existingScore = (0, decay_1.applyDecay)(existing.promotionScore, existing.lastObservedAt, now);
                const currentScore = (0, decay_1.applyDecay)(item.promotionScore, item.lastObservedAt, now);
                if (currentScore > existingScore) {
                    deduplicatedMap.set(item.id, item);
                }
            }
        }
        const uniqueCandidates = Array.from(deduplicatedMap.values());
        const ranked = this.rankCandidates(uniqueCandidates, now);
        const totalCandidates = ranked.length;
        const candidates = ranked.slice(0, validCapacity);
        return {
            capacity: validCapacity,
            totalCandidates,
            returned: candidates.length,
            exportedAt: (now instanceof Date && !isNaN(now.getTime()) ? now : new Date()).toISOString(),
            candidates,
        };
    }
}
exports.CandidatePool = CandidatePool;
/**
 * Convenience helper to export and rank a bounded candidate pool up to capacity.
 */
function exportCandidatePool(pool, capacity = types_1.CONSTANTS.CANDIDATE_POOL_CAPACITY, now = new Date()) {
    const candidatePool = new CandidatePool(capacity);
    return candidatePool.exportPool(pool, now);
}
