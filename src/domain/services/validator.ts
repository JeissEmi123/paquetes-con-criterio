import type { NormalizedPackageScanEvent } from "../entities/packageScanEvent.js";
import type { ReasonCode } from "../valueObjects/reasons.js";

export type ValidationResult = {
  fatals: ReasonCode[];
  warnings: ReasonCode[];
  context?: Record<string, unknown>;
};

export function validateNormalized(e: NormalizedPackageScanEvent): ValidationResult {
  const { lengthCm, widthCm, heightCm } = e.package.dimensions;

  const fatals: ReasonCode[] = [];
  const warnings: ReasonCode[] = [];
  const context: Record<string, unknown> = {};

  if (!isFinitePositive(lengthCm) || !isFinitePositive(widthCm) || !isFinitePositive(heightCm)) {
    fatals.push("invalid_dimensions");
    return { fatals, warnings, context };
  }

  const maxCm = 500;
  const over = lengthCm > maxCm || widthCm > maxCm || heightCm > maxCm;

  if (over) {
    warnings.push("out_of_expected_range");
    context.maxExpectedCm = maxCm;
    context.observed = { lengthCm, widthCm, heightCm };
  }

  return { fatals, warnings, context };
}

function isFinitePositive(n: number) {
  return Number.isFinite(n) && n > 0;
}
