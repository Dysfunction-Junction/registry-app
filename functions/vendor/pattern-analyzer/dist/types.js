"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CONSTANTS = exports.TaskCategory = exports.PatternKind = exports.LifecycleTier = void 0;
var LifecycleTier;
(function (LifecycleTier) {
    LifecycleTier["Observed"] = "observed";
    LifecycleTier["Candidate"] = "candidate";
    LifecycleTier["Keep"] = "keep";
    LifecycleTier["Review"] = "review";
    LifecycleTier["Archive"] = "archive";
    LifecycleTier["Cut"] = "cut";
})(LifecycleTier || (exports.LifecycleTier = LifecycleTier = {}));
var PatternKind;
(function (PatternKind) {
    PatternKind["Sequence"] = "sequence";
    PatternKind["DwellGap"] = "dwell_gap";
    PatternKind["ShortcutCandidate"] = "shortcut_candidate";
    PatternKind["AppAlternative"] = "app_alternative";
})(PatternKind || (exports.PatternKind = PatternKind = {}));
var TaskCategory;
(function (TaskCategory) {
    TaskCategory["Writing"] = "writing";
    TaskCategory["Coding"] = "coding";
    TaskCategory["Communication"] = "communication";
    TaskCategory["Design"] = "design";
    TaskCategory["Productivity"] = "productivity";
    TaskCategory["Media"] = "media";
    TaskCategory["Finance"] = "finance";
    TaskCategory["Utilities"] = "utilities";
    TaskCategory["Other"] = "other";
})(TaskCategory || (exports.TaskCategory = TaskCategory = {}));
exports.CONSTANTS = {
    KEEP_DECAY_CLOCK_MS: 14 * 24 * 60 * 60 * 1000, // 14 days in ms
    REVIEW_TO_ARCHIVE_MS: 14 * 24 * 60 * 60 * 1000, // 14 days in ms
    CANDIDATE_POOL_CAPACITY: 50,
    SCORE_DECAY_HALF_LIFE_DAYS: 30,
    TIER0_RING_BUFFER_SIZE: 16,
    STAGE2_ADOPTION_THRESHOLD: 0.60, // 60% accepted
    STAGE2_FRICTION_THRESHOLD: 0.20, // <20% accepted
};
