import type { PackageScanEvent } from "../../domain/entities/packageScanEvent.js";
import type { EventAuditRepositoryPort } from "../../ports/eventAuditRepository.port.js";
import type { ProcessedEventRepositoryPort } from "../../ports/processedEventRepository.port.js";
import { normalize } from "../../domain/services/normalizer.js";
import { validateNormalized } from "../../domain/services/validator.js";
import { decide } from "../../domain/services/decisionEngine.js";

export class ProcessPackageScanUseCase {
  constructor(
    private readonly processedRepo: ProcessedEventRepositoryPort,
    private readonly auditRepo: EventAuditRepositoryPort
  ) {}

  async handle(input: PackageScanEvent) {
    const isDuplicate = await this.processedRepo.exists(input.eventId);
    if (isDuplicate) {
      const decision = { status: "rejected" as const, reasons: ["duplicate_event" as const] };
      await this.auditRepo.save(input, null, decision);
      return { status: decision.status, reasons: decision.reasons, normalizedEvent: null };
    }

    const normalized = normalize(input);
    const validation = validateNormalized(normalized);
    const decision = decide(validation);

    await this.auditRepo.save(input, normalized, decision);

    if (decision.status !== "rejected") {
      await this.processedRepo.markProcessed(input.eventId);
    }

    return {
      status: decision.status,
      reasons: decision.reasons,
      normalizedEvent: decision.status === "rejected" ? null : normalized
    };
  }
}
