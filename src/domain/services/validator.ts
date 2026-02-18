import type { NormalizedPackageScanEvent } from "../entities/packageScanEvent.js";
import type { ReasonCode } from "../valueObjects/reasons.js";

export type ValidationResult = {
  fatals: ReasonCode[];
  warnings: ReasonCode[];
  context?: Record<string, unknown>;
};

export function validateNormalized(e: NormalizedPackageScanEvent): ValidationResult {
  const fatals: ReasonCode[] = [];
  const warnings: ReasonCode[] = [];
  const context: Record<string, unknown> = {};

  for (const rule of rules) {
    const result = rule(e);
    if (result.context) Object.assign(context, result.context);
    if (result.warnings?.length) warnings.push(...result.warnings);
    if (result.fatals?.length) {
      fatals.push(...result.fatals);
      return { fatals, warnings, context };
    }
  }

  return { fatals, warnings, context };
}

function isFinitePositive(n: number) {
  return Number.isFinite(n) && n > 0;
}

type RuleResult = {
  fatals?: ReasonCode[];
  warnings?: ReasonCode[];
  context?: Record<string, unknown>;
};

type ValidationRule = (e: NormalizedPackageScanEvent) => RuleResult;

const rules: ValidationRule[] = [requireValidDimensions, warnIfOutOfExpectedRange];

function requireValidDimensions(e: NormalizedPackageScanEvent): RuleResult {
  const { lengthCm, widthCm, heightCm } = e.package.dimensions;

  if (!isFinitePositive(lengthCm) || !isFinitePositive(widthCm) || !isFinitePositive(heightCm)) {
    return { fatals: ["invalid_dimensions"] };
  }

  return {};
}

function warnIfOutOfExpectedRange(e: NormalizedPackageScanEvent): RuleResult {
  const { lengthCm, widthCm, heightCm } = e.package.dimensions;
  const maxCm = 500;
  const over = lengthCm > maxCm || widthCm > maxCm || heightCm > maxCm;

  if (!over) return {};

  return {
    warnings: ["out_of_expected_range"],
    context: { maxExpectedCm: maxCm, observed: { lengthCm, widthCm, heightCm } }
  };
}
