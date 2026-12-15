import { z } from "zod";

const idSchema = z.string().min(1, "Shape ID is required");

const coordinateSchema = z.number().finite();

const dimensionSchema = z
  .number()
  .finite()
  .positive("Dimension must be greater than zero");

export const createBoardSchema = z.object({
  data: z.array(z.unknown()).default([]),
});
