import { Router, type Request, type Response } from "express";
import { randomUUID } from "node:crypto";
import { prisma } from "../config/database";
import { createBoardSchema, updateBoardSchema } from "./board.validation";
import { parse } from "node:path";
import { Prisma } from "../generated/prisma/client";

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

    return res.status(200).json({ success: true, board: newBoard });
  } catch (error) {
    console.error("Server error while creating a new board ", error);
    return res
      .status(500)
      .json({ success: false, message: "Internal Server Error" });
  }
});

router.get("/:token", async (req: Request, res: Response) => {
  try {
    const shareToken = req.params.token as string;

    const board = await prisma.board.findUnique({
      where: { shareToken },
    });

    if (!board) {
      return res
        .status(404)
        .json({ success: false, message: "No such board exists" });
    }

    return res.status(200).json({ success: true, board });
  } catch (error) {
    console.error("Server error while getting a board ", error);
    return res
      .status(500)
      .json({ success: false, message: "Internal Server Error" });
  }
});

router.put("/:token", async (req: Request, res: Response) => {
  try {
    const shareToken = req.params.token as string;
    const parsedBody = updateBoardSchema.safeParse(req.body);

    if (!parsedBody.success) {
      return res
        .status(400)
        .json({ success: false, error: parsedBody.error.issues[0]?.message });
    }

    const boardData = parsedBody.data.data;

    const updatedBoard = await prisma.board.update({
      where: { shareToken },
      data: {
        data: boardData,
      },
    });

    return res.status(200).json({ success: true, board: updatedBoard });
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2025"
    ) {
      return res
        .status(404)
        .json({ success: false, message: "Board not found" });
    }

    console.error("Server error while updating a board ", error);
    return res
      .status(500)
      .json({ success: false, message: "Internal Server Error" });
  }
});

export default router;
