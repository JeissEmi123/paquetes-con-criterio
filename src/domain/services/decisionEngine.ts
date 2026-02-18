import type { Decision } from "../entities/decision.js";
import type { ValidationResult } from "./validator.js";

export function decide(v: ValidationResult): Decision {
  if (v.fatals.length > 0) {
    return { status: "rejected", reasons: unique(v.fatals), context: v.context };
  }
  if (v.warnings.length > 0) {
    return { status: "accepted_with_warnings", reasons: unique(v.warnings), context: v.context };
  }
  return { status: "accepted", reasons: [], context: v.context };
}

function unique<T>(arr: T[]): T[] {
  return Array.from(new Set(arr));
}
