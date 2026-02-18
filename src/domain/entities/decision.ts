import type { ReasonCode } from "../valueObjects/reasons.js";

export type DecisionStatus = "accepted" | "accepted_with_warnings" | "rejected";

export type Decision = {
  status: DecisionStatus;
  reasons: ReasonCode[];
  context?: Record<string, unknown>;
};
