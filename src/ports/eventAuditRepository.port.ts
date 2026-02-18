import type { NormalizedPackageScanEvent, PackageScanEvent } from "../domain/entities/packageScanEvent.js";
import type { Decision } from "../domain/entities/decision.js";

export interface EventAuditRepositoryPort {
  save(event: PackageScanEvent, normalized: NormalizedPackageScanEvent | null, decision: Decision): Promise<void>;
}
