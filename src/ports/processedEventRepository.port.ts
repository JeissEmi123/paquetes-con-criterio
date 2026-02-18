export interface ProcessedEventRepositoryPort {
  exists(eventId: string): Promise<boolean>;
  markProcessed(eventId: string): Promise<void>;
}
