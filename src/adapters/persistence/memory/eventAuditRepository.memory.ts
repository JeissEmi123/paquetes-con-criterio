import type { EventAuditRepositoryPort } from "../../../ports/eventAuditRepository.port.js";
import type { PackageScanEvent, NormalizedPackageScanEvent } from "../../../domain/entities/packageScanEvent.js";
import type { Decision } from "../../../domain/entities/decision.js";

export class EventAuditRepositoryMemory implements EventAuditRepositoryPort {
  private readonly items: Array<{
    event: PackageScanEvent;
    normalized: NormalizedPackageScanEvent | null;
    decision: Decision;
    savedAt: string;
  }> = [];

  async save(event: PackageScanEvent, normalized: NormalizedPackageScanEvent | null, decision: Decision): Promise<void> {
    this.items.push({ event, normalized, decision, savedAt: new Date().toISOString() });
  }

  getAll() {
    return [...this.items];
  }
}
