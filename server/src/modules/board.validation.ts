import { z } from "zod";

export const createBoardSchema = z.object({
  data: z.array(z.unknown()).default([]),
});
