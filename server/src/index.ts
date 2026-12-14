import express from "express";
import cors from "cors";
import "dotenv/config";

const app = express();
const PORT = process.env.PORT;

app.use(cors({ origin: "http://localhost:3000" }));
app.use(express.json());

app.post("/api/boards", async (req, res) => {});

app.listen(PORT, () => {
  console.log(`Server is listening on port ${PORT}`);
});
