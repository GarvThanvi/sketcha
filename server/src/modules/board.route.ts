import { Router, type Request, type Response } from "express";
import { randomUUID } from "node:crypto";
import { prisma } from "../config/database";
import { createBoardSchema } from "./board.validation";
import { parse } from "node:path";

const router = Router();

router.post("/", async (req: Request, res: Response) => {
  try {
    const parsedBody = createBoardSchema.safeParse(req.body);

    if (!parsedBody.success) {
      return res
        .status(400)
        .json({ success: false, error: parsedBody.error.issues[0]?.message });
    }

    const shareToken = randomUUID();

    const newBoard = await prisma.board.create({
      data: {
        shareToken,
        data: parsedBody.data.data,
      },
    });

    return res.status(200).json({ success: true, newBoard });
  } catch (error) {
    console.error("Server error while creating a new board ", error);
    return res
      .status(500)
      .json({ success: false, message: "Internal Server Error" });
  }
});

export default router;
