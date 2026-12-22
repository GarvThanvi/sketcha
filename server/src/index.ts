import express from "express";
import cors from "cors";
import "dotenv/config";
import boardRouter from "./modules/board.route";
import { createServer } from "node:http";
import { Server } from "socket.io";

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

  socket.on("disconnection", () => {
    console.log(`Client disconnected ${socket.id}`);
  });
});

httpServer.listen(PORT, () => {
  console.log(`Server is listening on port ${PORT}`);
});
