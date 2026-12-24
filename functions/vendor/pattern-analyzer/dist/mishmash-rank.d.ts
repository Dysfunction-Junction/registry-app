export interface RankedCandidate {
    id: string;
    promotionScore: number;
}
export interface RankResult {
    totalCandidates: number;
    returned: number;
    order: RankedCandidate[];
}
/**
 * Rank caller-supplied rows with the same decay and capacity rules the
 * Registry candidate export uses. Rows are treated as candidates; this does
 * not read Firestore or execute anything in the payload.
 */
export declare function rankSuppliedCandidates(payload: unknown, now?: Date): RankResult | {
    error: string;
};
export declare function isRankError(value: RankResult | {
    error: string;
}): value is {
    error: string;
};
export interface SurprisalFeedbackResult {
    feedbackId: string;
    candidateId: string;
    outcome: string;
    actionType: string;
    surprisalScore: number;
    surprisal: number;
    weightMultiplier: number;
    multiplier: number;
    demoteRecommended: boolean;
    timestamp: string;
}
export declare function computeSurprisalFeedback(payload: unknown): SurprisalFeedbackResult | {
    error: string;
};
