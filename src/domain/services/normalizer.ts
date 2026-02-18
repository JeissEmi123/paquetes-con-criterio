import type { PackageScanEvent, NormalizedPackageScanEvent } from "../entities/packageScanEvent.js";

function toCm(value: number, unit: "cm" | "mm" | "m"): number {
  if (unit === "cm") return value;
  if (unit === "mm") return value / 10;
  return value * 100;
}

function toKg(value: number, unit: "kg" | "g"): number {
  return unit === "kg" ? value : value / 1000;
}

function round(n: number, decimals: number): number {
  const p = 10 ** decimals;
  return Math.round(n * p) / p;
}

export function normalize(event: PackageScanEvent): NormalizedPackageScanEvent {
  const d = event.package.dimensions;
  const w = event.package.weight;

  return {
    eventId: event.eventId,
    source: event.source,
    timestamp: event.timestamp,
    package: {
      trackingId: event.package.trackingId,
      dimensions: {
        lengthCm: round(toCm(d.length, d.unit), 2),
        widthCm: round(toCm(d.width, d.unit), 2),
        heightCm: round(toCm(d.height, d.unit), 2)
      },
      weight: {
        kg: round(toKg(w.value, w.unit), 3)
      }
    }
  };
}
