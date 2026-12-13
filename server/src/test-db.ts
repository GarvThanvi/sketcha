import { prisma } from "./config/database";

async function main() {
  try {
    await prisma.$connect();

    console.log("Connected to Neon!");

    const result = await prisma.board.findMany();

    console.log("Boards:", result);
  } catch (error) {
    console.error("Database connection failed:", error);
  } finally {
    await prisma.$disconnect();
  }
}

main();
