import { Router } from "express";
import { createPackageScanController } from "./controllers/packageScan.controller.js";
import type { ProcessPackageScanUseCase } from "../application/usecases/processPackageScan.usecase.js";

export function buildRoutes(useCase: ProcessPackageScanUseCase) {
  const router = Router();
  router.post("/events/package-scan", createPackageScanController(useCase));
  return router;
}
