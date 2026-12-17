import express from "express";
import cors from "cors";
import "dotenv/config";
import boardRouter from "./modules/board.route";

const app = express();
const PORT = process.env.PORT;

app.use(cors({ origin: "http://localhost:3000" }));
app.use(express.json());

app.use("/api/board", boardRouter);

app.listen(PORT, () => {
  console.log(`Server is listening on port ${PORT}`);
});
