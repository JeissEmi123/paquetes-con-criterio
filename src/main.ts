import { createHttpServer } from "./api/httpServer.js";
import { ProcessPackageScanUseCase } from "./application/usecases/processPackageScan.usecase.js";
import { ProcessedEventRepositoryMemory } from "./adapters/persistence/memory/processedEventRepository.memory.js";
import { EventAuditRepositoryMemory } from "./adapters/persistence/memory/eventAuditRepository.memory.js";

const port = Number(process.env.PORT ?? 3000);

const processedRepo = new ProcessedEventRepositoryMemory();
const auditRepo = new EventAuditRepositoryMemory();
const useCase = new ProcessPackageScanUseCase(processedRepo, auditRepo);

const app = createHttpServer(useCase);

app.listen(port, () => {
  console.log(`HTTP escuchando en http://localhost:${port}`);
});
