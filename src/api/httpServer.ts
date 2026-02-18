import express from "express";
import { buildRoutes } from "./routes.js";
import type { ProcessPackageScanUseCase } from "../application/usecases/processPackageScan.usecase.js";

export function createHttpServer(useCase: ProcessPackageScanUseCase) {
  const app = express();
  app.use(express.json({ limit: "1mb" }));

  app.get("/health", (_req, res) => res.json({ ok: true }));
  app.use(buildRoutes(useCase));

  return app;
}
