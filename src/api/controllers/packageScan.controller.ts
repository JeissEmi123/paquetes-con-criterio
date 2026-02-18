import { z } from "zod";
import type { Request, Response } from "express";
import type { ProcessPackageScanUseCase } from "../../application/usecases/processPackageScan.usecase.js";

const DimensionsSchema = z
  .object({
    length: z.number(),
    width: z.number(),
    height: z.number(),
    unit: z.enum(["cm", "mm", "m"])
  })
  .passthrough();

const WeightSchema = z
  .object({
    value: z.number(),
    unit: z.enum(["kg", "g"])
  })
  .passthrough();

const PackageSchema = z
  .object({
    trackingId: z.string(),
    dimensions: DimensionsSchema,
    weight: WeightSchema
  })
  .passthrough();

export const PackageScanSchema = z
  .object({
    eventId: z.string(),
    source: z.string(),
    timestamp: z.string(),
    package: PackageSchema
  })
  .passthrough();

export function createPackageScanController(useCase: ProcessPackageScanUseCase) {
  return async (req: Request, res: Response) => {
    const parsed = PackageScanSchema.safeParse(req.body);

    if (!parsed.success) {
      return res.status(400).json({
        status: "rejected",
        reasons: ["invalid_dimensions"],
        normalizedEvent: null
      });
    }

    const result = await useCase.handle(parsed.data);
    const httpStatus = result.status === "rejected" ? 409 : 200;
    return res.status(httpStatus).json(result);
  };
}
