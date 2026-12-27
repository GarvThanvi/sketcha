import { socket } from "./socket";

interface JoinBoardResponse {
  success: boolean;
  boardId?: string;
  data?: unknown;
  message?: string;
}

export interface createBoardFailureResponse {
  success: boolean;
  error: string;
}

export const joinBoard = (token: string): Promise<JoinBoardResponse> => {
  return new Promise((resolve, reject) => {
    if (!socket.connected) {
      socket.connect();
    }

    socket.emit("board:join", token, (response: JoinBoardResponse) => {
      if (!response.success) {
        reject(new Error(response.message));
        return;
      }

      resolve(response);
    });

    socket.once("connect_error", reject);
  });
};
