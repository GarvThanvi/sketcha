import express from "express";
import cors from "cors";
import "dotenv/config";
import boardRouter from "./modules/board.route";
import { createServer } from "node:http";
import { Server } from "socket.io";
import { prisma } from "./config/database";
import {
  shapeCreateSchema,
  shapeDeleteSchema,
  shapeMoveSchema,
  shapeSelectSchema,
} from "./modules/board.validation";

const app = express();
const PORT = process.env.PORT;

const httpServer = createServer(app);

const io = new Server(httpServer, {
  cors: {
    origin: "http://localhost:3000",
    methods: ["GET", "POST"],
  },
});

app.use(cors({ origin: "http://localhost:3000" }));
app.use(express.json());

app.use("/api/board", boardRouter);

io.on("connection", (socket) => {
  console.log(`Client connected ${socket.id}`);

  socket.on("board:join", async (token, callback) => {
    try {
      if (typeof token !== "string" || token.length < 32) {
        return callback({
          success: false,
          message: "Invalid board token",
        });
      }

      const board = await prisma.board.findUnique({
        where: {
          shareToken: token,
        },
        select: {
          id: true,
          data: true,
        },
      });

      if (!board) {
        return callback({
          success: false,
          message: "Board not found",
        });
      }

      await socket.join(`board:${board.id}`);

      callback({
        success: true,
        boardId: board.id,
        data: board.data,
      });
    } catch (error) {
      console.error("Error joining board:", error);

      return callback({
        success: false,
        message: "Unable to join board",
      });
    }
  });

  socket.on("shape:create", async ({ shapes, token }, callback) => {
    const parsedBody = shapeCreateSchema.safeParse({
      shapes,
      token,
    });

    if (!parsedBody.success) {
      return callback({
        success: false,
        error: parsedBody.error.issues[0]?.message,
      });
    }

    const updatedBoard = await prisma.board.update({
      where: { shareToken: token },
      data: { data: shapes },
    });

    socket
      .to(`board:${updatedBoard.id}`)
      .emit("shape:created", { updatedShapes: updatedBoard.data });
  });

  socket.on("shape:delete", async ({ shapes, token }, callback) => {
    const parsedBody = shapeDeleteSchema.safeParse({
      shapes,
      token,
    });

    if (!parsedBody.success) {
      return callback({
        success: false,
        error: parsedBody.error.issues[0]?.message,
      });
    }

    const updatedBoard = await prisma.board.update({
      where: { shareToken: token },
      data: { data: shapes },
    });

    socket
      .to(`board:${updatedBoard.id}`)
      .emit("shape:deleted", { updatedShapes: updatedBoard.data });
  });

  socket.on("shape:select", async ({ selectedShapeId, token }, callback) => {
    const parsedBody = shapeSelectSchema.safeParse({
      selectedShapeId,
      token,
    });

    if (!parsedBody.success) {
      return callback({
        success: false,
        error: parsedBody.error.issues[0]?.message,
      });
    }

    const board = await prisma.board.findUnique({
      where: { shareToken: token },
      select: { id: true },
    });

    if (!board) {
      return callback({
        success: false,
        error: "Board not found",
      });
    }

    socket.to(`board:${board.id}`).emit("shape:selected", { selectedShapeId });
  });

  socket.on("shape:move", async ({ token, movedShape }, callback) => {
    const parsedBody = shapeMoveSchema.safeParse({
      movedShape,
      token,
    });

    if (!parsedBody.success) {
      return callback({
        success: false,
        error: parsedBody.error.issues[0]?.message,
      });
    }

    const board = await prisma.board.findUnique({
      where: { shareToken: token },
      select: { id: true },
    });

    if (!board) {
      return callback({
        success: false,
        error: "Board not found",
      });
    }
    socket
      .to(`board:${board.id}`)
      .emit("shape:moved", { movedShape: parsedBody.data.movedShape });
  });

  socket.on(
    "shape:deselect",
    async ({ token }: { token: string }, callback) => {
      if (!token) return;
      const board = await prisma.board.findUnique({
        where: { shareToken: token },
        select: { id: true },
      });

      if (!board) {
        return callback({
          success: false,
          error: "Board not found",
        });
      }
      socket.to(`board:${board.id}`).emit("shape:deselected");
    },
  );

  socket.on("disconnection", () => {
    console.log(`Client disconnected ${socket.id}`);
  });
});

httpServer.listen(PORT, () => {
  console.log(`Server is listening on port ${PORT}`);
});
