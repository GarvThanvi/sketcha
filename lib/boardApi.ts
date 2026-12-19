import { Shape } from "@/types/canvas";

export interface Board {
  id: string;
  data: Shape[];
  shareToken: string;
  createdAt: string;
  updatedAt: string;
}

const API_URL = process.env.NEXT_PUBLIC_API_URL;
if (!API_URL) throw new Error("NEXT_PUBLIC_API_URL is not configured");

export const createBoard = async (): Promise<Board> => {
  const response = await fetch(`${API_URL}/api/board`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      data: [],
    }),
  });

  if (!response.ok) {
    throw new Error("Failed to create a board");
  }

  const result = await response.json();

  return result.board;
};

export const getBoard = async (token: string): Promise<Board> => {
  const response = await fetch(
    `${API_URL}/api/board/${encodeURIComponent(token)}`,
  );

  if (!response.ok) {
    throw new Error("Failed to fetch board");
  }

  const result = await response.json();

  return result.board;
};

export const updateBoard = async (token: string, data: Shape[]) => {
  const response = await fetch(
    `${API_URL}/api/board/${encodeURIComponent(token)}`,
    {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ data }),
    },
  );

  if (!response.ok) {
    throw new Error("Failed to update board");
  }

  const result = await response.json();

  return result.board;
};
