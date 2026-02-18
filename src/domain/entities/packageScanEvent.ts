import type { DimensionUnit, WeightUnit } from "../valueObjects/units.js";

export type PackageScanEvent = {
  eventId: string;
  source: string;
  timestamp: string;

  package: {
    trackingId: string;
    dimensions: {
      length: number;
      width: number;
      height: number;
      unit: DimensionUnit;
    };
    weight: {
      value: number;
      unit: WeightUnit;
    };
  };

  extras?: Record<string, unknown>;
};

export type NormalizedPackageScanEvent = {
  eventId: string;
  source: string;
  timestamp: string;

  package: {
    trackingId: string;
    dimensions: {
      lengthCm: number;
      widthCm: number;
      heightCm: number;
    };
    weight: {
      kg: number;
    };
  };
};
