import { describe, it, expect } from "vitest";
import { ProcessPackageScanUseCase } from "../src/application/usecases/processPackageScan.usecase.js";
import { ProcessedEventRepositoryMemory } from "../src/adapters/persistence/memory/processedEventRepository.memory.js";
import { EventAuditRepositoryMemory } from "../src/adapters/persistence/memory/eventAuditRepository.memory.js";
import { PackageScanSchema } from "../src/api/controllers/packageScan.controller.js";

describe("ProcessPackageScanUseCase", () => {
  const crearCasoUso = () =>
    new ProcessPackageScanUseCase(
      new ProcessedEventRepositoryMemory(),
      new EventAuditRepositoryMemory()
    );

  it("acepta un evento válido", async () => {
    const useCase = crearCasoUso();

    const res = await useCase.handle({
      eventId: "evt_1",
      source: "scanner_01",
      timestamp: "2026-02-18T10:15:30Z",
      package: {
        trackingId: "TRK123",
        dimensions: { length: 30, width: 20, height: 10, unit: "cm" },
        weight: { value: 2.5, unit: "kg" },
        campoExtra: "no rompe"
      }
    });

    expect(res.status).toBe("accepted");
    expect(res.reasons).toEqual([]);
    expect(res.normalizedEvent?.package.dimensions.lengthCm).toBe(30);
  });

  it("rechaza duplicado por eventId", async () => {
    const useCase = crearCasoUso();

    const payload = {
      eventId: "evt_dup",
      source: "scanner_01",
      timestamp: "2026-02-18T10:15:30Z",
      package: {
        trackingId: "TRK123",
        dimensions: { length: 30, width: 20, height: 10, unit: "cm" },
        weight: { value: 2.5, unit: "kg" }
      }
    };

    await useCase.handle(payload);
    const res2 = await useCase.handle(payload);

    expect(res2.status).toBe("rejected");
    expect(res2.reasons).toContain("duplicate_event");
  });

  it("rechaza dimensiones inválidas", async () => {
    const useCase = crearCasoUso();

    const res = await useCase.handle({
      eventId: "evt_bad_dims",
      source: "scanner_01",
      timestamp: "2026-02-18T10:15:30Z",
      package: {
        trackingId: "TRK123",
        dimensions: { length: 0, width: 20, height: 10, unit: "cm" },
        weight: { value: 2.5, unit: "kg" }
      }
    });

    expect(res.status).toBe("rejected");
    expect(res.reasons).toContain("invalid_dimensions");
    expect(res.normalizedEvent).toBeNull();
  });

  it("acepta con advertencias si supera el rango esperado", async () => {
    const useCase = crearCasoUso();

    const res = await useCase.handle({
      eventId: "evt_warn_dims",
      source: "scanner_01",
      timestamp: "2026-02-18T10:15:30Z",
      package: {
        trackingId: "TRK123",
        dimensions: { length: 600, width: 20, height: 10, unit: "cm" },
        weight: { value: 2.5, unit: "kg" }
      }
    });

    expect(res.status).toBe("accepted_with_warnings");
    expect(res.reasons).toContain("out_of_expected_range");
    expect(res.normalizedEvent).not.toBeNull();
  });

  it("tolera campos extra sin fallar el parseo", () => {
    const parsed = PackageScanSchema.safeParse({
      eventId: "evt_extra",
      source: "scanner_01",
      timestamp: "2026-02-18T10:15:30Z",
      extraRoot: "no rompe",
      package: {
        trackingId: "TRK123",
        extraPackage: { any: "value" },
        dimensions: { length: 30, width: 20, height: 10, unit: "cm", extraDims: true },
        weight: { value: 2.5, unit: "kg", extraWeight: 123 }
      }
    });

    expect(parsed.success).toBe(true);
  });

  it("rechaza payload inválido con invalid_payload", () => {
    const parsed = PackageScanSchema.safeParse({
      eventId: "evt_bad_payload",
      source: "edge-camera",
      timestamp: "2026-01-20T10:15:00Z",
      package: {
        trackingId: "PKG-001",
        // dimensions faltantes
        weight: { value: 25, unit: "kg" }
      }
    });

    expect(parsed.success).toBe(false);
  });
});
