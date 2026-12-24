export declare enum LifecycleTier {
    Observed = "observed",// Tier 0: Raw telemetry counter, no formal status
    Candidate = "candidate",// In the bounded promotion pool competing for promotion
    Keep = "keep",// Graduated: Active automation with reusability meter & 14-day clock
    Review = "review",// Demoted: 14 days without execution or high prompt friction
    Archive = "archive",// Collapsed: 28 days without execution
    Cut = "cut"
}
export declare enum PatternKind {
    Sequence = "sequence",// Frequent multi-app sequence
    DwellGap = "dwell_gap",// High dwell / manual churn gap
    ShortcutCandidate = "shortcut_candidate",// Concrete synthesized automation
    AppAlternative = "app_alternative"
}
export declare enum TaskCategory {
    Writing = "writing",
    Coding = "coding",
    Communication = "communication",
    Design = "design",
    Productivity = "productivity",
    Media = "media",
    Finance = "finance",
    Utilities = "utilities",
    Other = "other"
}
export interface TriggerSignature {
    sourceApps: string[];
    sequenceLength?: number;
    timeContext?: string;
    windowTitlePatterns?: string[];
}
export interface SuggestedAction {
    type: 'script' | 'intent' | 'shortcut' | 'tool_swap';
    payload: string;
    estimatedSecondsSaved: number;
}
export interface WorkflowPattern {
    id: string;
    name: string;
    description: string;
    kind: PatternKind;
    taskCategory: TaskCategory;
    tier: LifecycleTier;
    tierEnteredAt: string;
    keepClockExpiresAt: string | null;
    reusabilityCount: number;
    promotionScore: number;
    lastObservedAt: string;
    lastExecutedAt: string | null;
    reviewReason?: 'dormant' | 'high_friction' | 'gap_detected' | null;
    timesPrompted: number;
    timesAccepted: number;
    timesDismissed: number;
    triggerSignature: TriggerSignature;
    suggestedAction?: SuggestedAction;
    createdBy: string;
    createdAt: string;
    updatedAt: string;
}
export interface PatternObservation {
    id: string;
    patternId?: string | null;
    source: 'phone_usage' | 'accessibility_dwell' | 'gemini_nano_gap' | 'desktop_heartbeat' | 'manual';
    actionType: 'launch' | 'dwell' | 'shortcut_executed' | 'prompt_displayed' | 'prompt_accepted' | 'prompt_dismissed';
    durationMs: number;
    observedAt: string;
    metadata?: Record<string, unknown>;
    createdBy: string;
}
export declare const CONSTANTS: {
    readonly KEEP_DECAY_CLOCK_MS: number;
    readonly REVIEW_TO_ARCHIVE_MS: number;
    readonly CANDIDATE_POOL_CAPACITY: 50;
    readonly SCORE_DECAY_HALF_LIFE_DAYS: 30;
    readonly TIER0_RING_BUFFER_SIZE: 16;
    readonly STAGE2_ADOPTION_THRESHOLD: 0.6;
    readonly STAGE2_FRICTION_THRESHOLD: 0.2;
};
