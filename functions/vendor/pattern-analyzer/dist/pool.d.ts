import { WorkflowPattern } from './types';
export interface PoolUpdateResult {
    pool: WorkflowPattern[];
    insertedOrUpdated: boolean;
    evicted?: WorkflowPattern;
}
/**
 * Manages the bounded Candidate Promotion Pool using LFU-with-decay.
 */
export declare class CandidatePool {
    private capacity;
    constructor(capacity?: number);
    /**
     * Updates existing candidate or inserts a new one if score beats the weakest occupant.
     */
    addOrUpdate(currentPool: WorkflowPattern[], candidate: WorkflowPattern, weight?: number, now?: Date): PoolUpdateResult;
    /**
     * Sorts candidates by decayed score descending.
     */
    rankCandidates(pool: WorkflowPattern[], now?: Date): WorkflowPattern[];
    /**
     * Exports the bounded candidate pool, applying recency decay, sorting descending,
     * and slicing strictly to the pool capacity.
     */
    exportPool(pool: WorkflowPattern[], now?: Date): CandidatePoolExport;
}
export interface CandidatePoolExport {
    capacity: number;
    totalCandidates: number;
    returned: number;
    exportedAt: string;
    candidates: WorkflowPattern[];
}
/**
 * Convenience helper to export and rank a bounded candidate pool up to capacity.
 */
export declare function exportCandidatePool(pool: WorkflowPattern[], capacity?: number, now?: Date): CandidatePoolExport;
