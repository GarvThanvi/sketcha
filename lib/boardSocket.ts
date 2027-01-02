import { Shape } from "@/types/canvas";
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

export interface deleteBoardFailureResponse {
  success: boolean;
  error: string;
}

export interface selectShapeFailureResponse {
  success: boolean;
  error: string;
}

export interface shapeMoveFailureResponse {
  success: boolean;
  error: string;
}

export interface deSelectShapeFailureResponse {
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

export const shapeCreate = (
  token: string | null,
  shapes: Shape[],
): Promise<void> => {
  return new Promise((resolve, reject) => {
    if (!socket.connected) {
      socket.connect();
    }
    if (!token) return;

    socket.emit(
      "shape:create",
      { token, shapes },
      (response: createBoardFailureResponse) => {
        if (!response.success) {
          reject();
          console.log("No realtime updates for this one ", response);
          return;
        }
      },
    );

    resolve();
  });
};

export const shapeDelete = (
  token: string | null,
  shapes: Shape[],
): Promise<void> => {
  return new Promise((resolve, reject) => {
    if (!socket.connected) {
      socket.connect();
    }
    if (!token) return;

    socket.emit(
      "shape:delete",
      { token, shapes },
      (response: deleteBoardFailureResponse) => {
        if (!response.success) {
          reject();
          console.log("No realtime updates for this one ", response);
          return;
        }
      },
    );

    resolve();
  });
};

export const shapeSelect = (
  token: string | null,
  selectedShapeId: string,
): Promise<void> => {
  return new Promise((resolve, reject) => {
    if (!socket.connected) {
      socket.connect();
    }
    if (!token) return;

    socket.emit(
      "shape:select",
      { token, selectedShapeId },
      (response: selectShapeFailureResponse) => {
        if (!response.success) {
          reject();
          console.log("No realtime updates for this one ", response);
          return;
        }
      },
    );

    resolve();
  });
};

export const shapeMove = (
  token: string | null,
  movedShape: Shape,
): Promise<void> => {
  return new Promise((resolve, reject) => {
    if (!socket.connected) {
      socket.connect();
    }
    if (!token) return;

    socket.emit(
      "shape:move",
      { token, movedShape },
      (response: shapeMoveFailureResponse) => {
        if (!response.success) {
          reject();
          console.log("No realtime updates for this shape move ", response);
          return;
        }
      },
    );

    resolve();
  });
};

export const shapeDeSelect = (token: string | null): Promise<void> => {
  return new Promise((resolve, reject) => {
    if (!socket.connected) {
      socket.connect();
    }
    if (!token) return;

    socket.emit(
      "shape:deselect",
      { token },
      (response: deSelectShapeFailureResponse) => {
        if (!response.success) {
          reject();
          console.log("No realtime updates for deselect ", response);
          return;
        }
      },
    );

    resolve();
  });
};
