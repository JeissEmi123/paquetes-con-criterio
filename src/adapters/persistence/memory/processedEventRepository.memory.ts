import type { ProcessedEventRepositoryPort } from "../../../ports/processedEventRepository.port.js";

export class ProcessedEventRepositoryMemory implements ProcessedEventRepositoryPort {
  private readonly processed = new Set<string>();

  async exists(eventId: string): Promise<boolean> {
    return this.processed.has(eventId);
  }

  async markProcessed(eventId: string): Promise<void> {
    this.processed.add(eventId);
  }
}
