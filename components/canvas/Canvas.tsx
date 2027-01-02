"use client";

import { useEffect, useRef, useState } from "react";
import { createBoard, getBoard, updateBoard } from "@/lib/boardApi";
import type { Board } from "@/lib/boardApi";
import type { Shape, TextShape, Tool, Bounds } from "../../types/canvas";
import Toolbar from "./Toolbar";
import ShareButton from "./ShareButton";
import { create } from "domain";
import ShareModal from "./ShareModal";
import {
  createBoardFailureResponse,
  joinBoard,
  shapeCreate,
  shapeDelete,
  shapeDeSelect,
  shapeMove,
  shapeSelect,
} from "@/lib/boardSocket";
import { socket } from "@/lib/socket";

interface CanvasProps {
  boardToken?: string;
}

const HANDLE_SIZE = 8;

let pendingDefaultBoardCreation: Promise<Board> | null = null;

const createDefaultBoard = () => {
  if (!pendingDefaultBoardCreation) {
    pendingDefaultBoardCreation = createBoard().finally(() => {
      pendingDefaultBoardCreation = null;
    });
  }

  return pendingDefaultBoardCreation;
};

export default function Canvas({ boardToken }: CanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const [tool, setTool] = useState<Tool>("selection");

  const [shapes, setShapes] = useState<Shape[]>([]);
  const [isLoaded, setIsLoaded] = useState<boolean>(false);

  const [activeBoardToken, setActiveBoardToken] = useState<string | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const skipNextSaveRef = useRef(false);

  const [isDrawing, setIsDrawing] = useState(false);

  const [startPoint, setStartPoint] = useState({ x: 0, y: 0 });

  const [currentShape, setCurrentShape] = useState<Shape | null>(null);

  const [dimensions, setDimensions] = useState({ width: 0, height: 0 });

  const [isTyping, setIsTyping] = useState(false);

  const [textPosition, setTextPosition] = useState({ x: 0, y: 0 });

  const [textValue, setTextValue] = useState("");

  const textAreaRef = useRef<HTMLTextAreaElement>(null);

  const [selectedShapeId, setSelectedShapeId] = useState<string | null>(null);

  const [remoteSelectedShapeId, setRemoteSelectedShapeId] = useState<
    string | null
  >(null);

  const [tempTextShape, setTempTextShape] = useState<TextShape | null>(null);

  const [action, setAction] = useState<"moving" | "resizing" | null>(null);

  const [activeHandle, setActiveHandle] = useState<string | null>(null);

  const [isShareOpen, setIsShareOpen] = useState<boolean>(false);

  const dragRef = useRef<{
    startX: number;
    startY: number;
    originalShape: Shape;
  } | null>(null);

  const resizeRef = useRef<{
    startX: number;
    startY: number;
    originalShape: Shape;
    handle: string;
  } | null>(null);

  useEffect(() => {
    let cancelled = false;

    const initializeBoard = async () => {
      setIsLoaded(false);
      setLoadError(null);

      try {
        let board: Board | null = null;
        let token: string;

        if (boardToken) {
          token = boardToken;
          board = await getBoard(token);
        } else {
          const savedToken = localStorage.getItem("default_board_token");

          if (savedToken) {
            try {
              token = savedToken;
              board = await getBoard(token);
            } catch (error) {
              console.warn("Previous board could not be loaded:", error);
              localStorage.removeItem("default_board_token");
            }
          }

          if (!board) {
            board = await createDefaultBoard();
            token = board.shareToken;
            localStorage.setItem("default_board_token", token);
          }
        }

        if (cancelled) return;

        skipNextSaveRef.current = true;
        setShapes(board.data ?? []);
        setActiveBoardToken(token!);
        setIsLoaded(true);
      } catch (error) {
        console.error("Board initialization failed:", error);

        if (!cancelled) {
          setLoadError("Unable to load your board. Please try again.");
        }
      }
    };

    initializeBoard();

    return () => {
      cancelled = true;
    };
  }, [boardToken]);

  useEffect(() => {
    if (!isLoaded || !activeBoardToken) return;

    if (skipNextSaveRef.current) {
      skipNextSaveRef.current = false;
      return;
    }

    const timeout = setTimeout(async () => {
      try {
        await updateBoard(activeBoardToken, shapes);
      } catch (error) {
        console.error("Failed to save board:", error);
      }
    }, 800);

    return () => clearTimeout(timeout);
  }, [shapes, isLoaded, activeBoardToken]);

  useEffect(() => {
    if (!isLoaded || !activeBoardToken) return;

    let cancelled = false;

    const connectToBoard = async () => {
      try {
        const response = await joinBoard(activeBoardToken);
        if (cancelled) return;
        console.log("Successfully joined board: ", response.boardId);
      } catch (error) {
        console.error("Socket connection failed:", error);
      }
    };

    connectToBoard();

    return () => {
      cancelled = true;
    };
  }, [isLoaded, activeBoardToken]);

  useEffect(() => {
    const handleShapeUpdate = ({
      updatedShapes,
    }: {
      updatedShapes: Shape[];
    }) => {
      setShapes(updatedShapes);
    };

    const handleShapeSelected = ({
      selectedShapeId,
    }: {
      selectedShapeId: string;
    }) => {
      setRemoteSelectedShapeId(selectedShapeId);
    };

    const handleShapeMove = ({ movedShape }: { movedShape: Shape }) => {
      setShapes((prev) =>
        prev.map((shape) => (shape.id === movedShape.id ? movedShape : shape)),
      );
    };

    const handleShapeDeSelect = () => {
      setRemoteSelectedShapeId(null);
    };

    socket.on("shape:created", handleShapeUpdate);
    socket.on("shape:deleted", handleShapeUpdate);
    socket.on("shape:selected", handleShapeSelected);
    socket.on("shape:moved", handleShapeMove);
    socket.on("shape:deselected", handleShapeDeSelect);

    return () => {
      socket.off("shape:created", handleShapeUpdate);
      socket.off("shape:deleted", handleShapeUpdate);
      socket.off("shape:selected", handleShapeSelected);
      socket.off("shape:moved", handleShapeMove);
      socket.off("shape:deselected", handleShapeDeSelect);
    };
  }, []);

  useEffect(() => {
    if (isTyping) {
      textAreaRef.current?.focus();
    }
  }, [isTyping]);

  useEffect(() => {
    const updateDimensions = () => {
      setDimensions({ width: window.innerWidth, height: window.innerHeight });
    };
    updateDimensions();
    window.addEventListener("resize", updateDimensions);

    return () => {
      window.removeEventListener("resize", updateDimensions);
    };
  }, []);

  const getMousePosition = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    return { x: e.clientX - rect.left, y: e.clientY - rect.top };
  };

  //starts drawing
  const handleMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const { x, y } = getMousePosition(e);
    if (isTyping) {
      commitText();
      return;
    }
    if (tool === "selection") {
      if (selectedShapeId) {
        const selectedShape = shapes.find(
          (shape) => shape.id === selectedShapeId,
        );

        if (selectedShape) {
          const handle = getHandleAtPosition(x, y, selectedShape);

          if (handle) {
            resizeRef.current = {
              startX: x,
              startY: y,
              originalShape: selectedShape,
              handle,
            };

            setAction("resizing");
            setActiveHandle(handle);
            return;
          }
        }
      }

      const selected = getShapeAtPosition(x, y);

      if (!selected) {
        setSelectedShapeId(null);
        dragRef.current = null;
        shapeDeSelect(activeBoardToken);
        return;
      }

      setSelectedShapeId(selected.id);

      dragRef.current = {
        startX: x,
        startY: y,
        originalShape: selected,
      };
      shapeSelect(activeBoardToken, selected.id);
      setAction("moving");
      return;
    }

    if (tool == "Text") {
      setTextPosition({ x, y });
      setTextValue("");
      setIsTyping(true);
      return;
    }

    setStartPoint({ x, y });
    setIsDrawing(true);
  };

  const handleDoubleClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (tool !== "selection" || isTyping) return;
    const { x, y } = getMousePosition(e);
    const target = getShapeAtPosition(x, y);
    if (!target || target.type !== "Text") return;
    setTempTextShape(target);
    dragRef.current = null;
    setAction(null);
    setShapes((prev) => prev.filter((shape) => shape.id !== target.id));
    setSelectedShapeId(null);
    setTextPosition({ x: target.x, y: target.y });
    setTextValue(target.text);
    setIsTyping(true);
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const { x, y } = getMousePosition(e);

    if (resizeRef.current) {
      const { startX, startY, originalShape, handle } = resizeRef.current;

      const dx = x - startX;
      const dy = y - startY;

      const resizedShape = resizeShape(originalShape, handle, dx, dy);

      setShapes((prev) =>
        prev.map((shape) =>
          shape.id === originalShape.id ? resizedShape : shape,
        ),
      );
      shapeMove(activeBoardToken, resizedShape);
      e.currentTarget.style.cursor = getResizeCursor(handle);
      return;
    }

    if (tool === "selection" && dragRef.current) {
      const { startX, startY, originalShape } = dragRef.current;

      const dx = x - startX;
      const dy = y - startY;

      const movedShape: Shape = moveShape(originalShape, dx, dy);

      setShapes((prev) =>
        prev.map((shape) =>
          shape.id === originalShape.id ? movedShape : shape,
        ),
      );
      shapeMove(activeBoardToken, movedShape);
      e.currentTarget.style.cursor = "move";
      return;
    }

    if (tool === "selection") {
      if (selectedShapeId) {
        const selectedShape = shapes.find(
          (shape) => shape.id === selectedShapeId,
        );

        if (selectedShape) {
          const handle = getHandleAtPosition(x, y, selectedShape);

          if (handle) {
            e.currentTarget.style.cursor = getResizeCursor(handle);
            return;
          }
        }
      }

      const hoveredShape = getShapeAtPosition(x, y);

      e.currentTarget.style.cursor = hoveredShape ? "move" : "default";
      return;
    }

    e.currentTarget.style.cursor = "crosshair";

    if (!isDrawing) return;

    const width = Math.abs(x - startPoint.x);
    const height = Math.abs(y - startPoint.y);
    const left = Math.min(startPoint.x, x);
    const top = Math.min(startPoint.y, y);
    const id = crypto.randomUUID();

    if (tool === "Rectangle") {
      setCurrentShape({
        type: "Rectangle",
        id,
        x: left,
        y: top,
        width,
        height,
      });
    } else if (tool === "Square") {
      const side = Math.max(width, height);
      setCurrentShape({
        type: "Square",
        id,
        x: x < startPoint.x ? startPoint.x - side : startPoint.x,
        y: y < startPoint.y ? startPoint.y - side : startPoint.y,
        side,
      });
    } else if (tool === "Circle") {
      // Circle fits inside the drag box: center it, and use the smaller dimension.
      const radius = Math.min(width, height) / 2;
      setCurrentShape({
        type: "Circle",
        id,
        x: left + width / 2,
        y: top + height / 2,
        radius,
      });
    } else if (tool === "Line") {
      setCurrentShape({
        type: "Line",
        id,
        x1: startPoint.x,
        y1: startPoint.y,
        x2: x,
        y2: y,
      });
    }
  };

  const commitText = async () => {
    const text = textValue.trim();

    if (text) {
      const canvas = canvasRef.current;
      const ctx = canvas?.getContext("2d");
      if (!ctx) return;
      const fontSize = tempTextShape ? tempTextShape?.fontSize : 20;
      const fontFamily = tempTextShape ? tempTextShape?.fontFamily : "Arial";

      ctx.font = `${fontSize}px ${fontFamily}`;

      const lines = text.split("\n");
      const width = Math.max(
        ...lines.map((line) => ctx?.measureText(line).width!),
      );
      const height = lines.length * fontSize * 2;

      const newShape: Shape = {
        id: crypto.randomUUID(),
        x: textPosition.x,
        y: textPosition.y,
        text,
        type: "Text",
        fontSize,
        fontFamily,
        color: "#1e293b",
        width,
        height,
      };

      setShapes((prev) => [...prev, newShape]);
      await shapeCreate(activeBoardToken, [...shapes, newShape]);
    }
    setTempTextShape(null);
    setIsTyping(false);
    setTextValue("");
    setTool("selection");
  };

  const cancelText = () => {
    if (textValue) {
      commitText();
    }
    setIsTyping(false);
    setTextValue("");
  };

  const handleSelectTool = (nextTool: Tool) => {
    if (isTyping) commitText();
    setTool(nextTool);
    // Abandon any in-progress gesture so it cannot finish as a different shape.
    setIsDrawing(false);
    setIsTyping(false);
    setCurrentShape(null);
    dragRef.current = null;
    resizeRef.current = null;
    setAction(null);
    setActiveHandle(null);
  };

  const handleMouseUp = async () => {
    if (tool === "selection") {
      dragRef.current = null;
      resizeRef.current = null;
      setActiveHandle(null);
      setAction(null);
      return;
    }

    if (!isDrawing) return;

    const hasArea =
      currentShape !== null &&
      (currentShape.type === "Line"
        ? currentShape.x1 !== currentShape.x2 ||
          currentShape.y1 !== currentShape.y2
        : currentShape.type === "Circle"
          ? currentShape.radius > 0
          : currentShape.type === "Square"
            ? currentShape.side > 0
            : currentShape.type === "Rectangle"
              ? currentShape.width > 0 && currentShape.height > 0
              : false);

    if (currentShape && hasArea) {
      setShapes((prev) => [...prev, currentShape]);
      await shapeCreate(activeBoardToken, [...shapes, currentShape]);
    }
    setIsDrawing(false);
    setTool("selection");
    setCurrentShape(null);
  };

  const getShapeAtPosition = (x: number, y: number): Shape | null => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");

    for (let i = shapes.length - 1; i >= 0; i--) {
      const shape = shapes[i];

      if (shape.type === "Rectangle") {
        if (
          x >= shape.x &&
          x <= shape.x + shape.width &&
          y >= shape.y &&
          y <= shape.y + shape.height
        ) {
          return shape;
        }
      }

      if (shape.type === "Square") {
        if (
          x >= shape.x &&
          x <= shape.x + shape.side &&
          y >= shape.y &&
          y <= shape.y + shape.side
        ) {
          return shape;
        }
      }

      if (shape.type === "Circle") {
        const distance = Math.hypot(x - shape.x, y - shape.y);

        if (distance <= shape.radius) {
          return shape;
        }
      }

      if (shape.type === "Line") {
        const { x1, y1, x2, y2 } = shape;

        const dx = x2 - x1;
        const dy = y2 - y1;

        const lengthSquared = dx * dx + dy * dy;

        const t =
          lengthSquared === 0
            ? 0
            : Math.max(
                0,
                Math.min(1, ((x - x1) * dx + (y - y1) * dy) / lengthSquared),
              );

        const closestX = x1 + t * dx;
        const closestY = y1 + t * dy;

        const distance = Math.hypot(x - closestX, y - closestY);

        if (distance <= 6) return shape;
      }

      if (shape.type === "Text" && ctx) {
        ctx.font = `${shape.fontSize}px ${shape.fontFamily}`;

        const lines = shape.text.split("\n");
        const width = Math.max(
          ...lines.map((line) => ctx.measureText(line).width),
        );

        const height = lines.length * shape.fontSize * 2;

        if (
          x >= shape.x &&
          x <= shape.x + width &&
          y >= shape.y &&
          y <= shape.y + height
        ) {
          return shape;
        }
      }
    }
    return null;
  };

  const moveShape = (shape: Shape, dx: number, dy: number): Shape => {
    if (shape.type === "Line") {
      return {
        ...shape,
        x1: shape.x1 + dx,
        y1: shape.y1 + dy,
        x2: shape.x2 + dx,
        y2: shape.y2 + dy,
      };
    }

    return {
      ...shape,
      x: shape.x + dx,
      y: shape.y + dy,
    };
  };

  const drawTextSelection = (
    ctx: CanvasRenderingContext2D,
    shape: TextShape,
    color: string,
  ) => {
    ctx.font = `${shape.fontSize}px ${shape.fontFamily}`;
    ctx.strokeStyle = color;
    ctx.lineWidth = 1;
    ctx.strokeRect(shape.x - 4, shape.y - 4, shape.width + 8, shape.height + 8);
  };

  const drawShape = (
    ctx: CanvasRenderingContext2D,
    shape: Shape,
    color: string,
  ) => {
    ctx.strokeStyle = color;
    ctx.lineWidth = 2;

    if (shape.type === "Rectangle") {
      ctx.strokeRect(shape.x, shape.y, shape.width, shape.height);
    } else if (shape.type === "Square") {
      ctx.strokeRect(shape.x, shape.y, shape.side, shape.side);
    } else if (shape.type === "Circle") {
      ctx.beginPath();
      ctx.arc(shape.x, shape.y, shape.radius, 0, Math.PI * 2);
      ctx.stroke();
    } else if (shape.type === "Text") {
      ctx.fillStyle = shape.color;
      ctx.font = `${shape.fontSize}px ${shape.fontFamily}`;
      ctx.textBaseline = "top";

      const lines = shape.text.split("\n");
      lines.forEach((line, index) => {
        ctx.fillText(line, shape.x, shape.y + index * shape.fontSize * 2);
      });
    } else if (shape.type === "Line") {
      ctx.beginPath();
      ctx.moveTo(shape.x1, shape.y1);
      ctx.lineTo(shape.x2, shape.y2);
      ctx.stroke();
    }
  };

  const draw = (ctx: CanvasRenderingContext2D) => {
    ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);

    shapes.forEach((shape) => {
      const isSelected = shape.id === selectedShapeId;
      const isRemoteSelected = shape.id === remoteSelectedShapeId;
      drawShape(
        ctx,
        shape,
        isSelected ? "#3b82f6" : isRemoteSelected ? "#f97316" : "#1e293b",
      );

      if (isSelected) {
        drawResizeHandles(ctx, shape);
        if (shape.type === "Text") {
          drawTextSelection(ctx, shape, "#3b82f6");
        }
      } else if (isRemoteSelected && shape.type === "Text") {
        drawTextSelection(ctx, shape, "#f97316");
      }
    });

    if (currentShape) {
      drawShape(ctx, currentShape, "#3b82f6");
    }
  };

  //resize logic
  const getShapeBounds = (shape: Shape): Bounds => {
    if (shape.type === "Rectangle") {
      return {
        x: shape.x,
        y: shape.y,
        width: shape.width,
        height: shape.height,
      };
    }

    if (shape.type === "Square") {
      return {
        x: shape.x,
        y: shape.y,
        width: shape.side,
        height: shape.side,
      };
    }

    if (shape.type === "Circle") {
      return {
        x: shape.x - shape.radius,
        y: shape.y - shape.radius,
        width: shape.radius * 2,
        height: shape.radius * 2,
      };
    }

    if (shape.type === "Line") {
      return {
        x: Math.min(shape.x1, shape.x2),
        y: Math.min(shape.y1, shape.y2),
        width: Math.abs(shape.x2 - shape.x1),
        height: Math.abs(shape.y2 - shape.y1),
      };
    }

    //shape.type === Text
    return {
      x: shape.x - 4,
      y: shape.y - 4,
      width: shape.width + 8,
      height: shape.height + 8,
    };
  };

  const getHandles = (bounds: Bounds) => {
    const { x, y, width, height } = bounds;

    return {
      nw: { x, y },
      n: { x: x + width / 2, y },
      ne: { x: x + width, y },
      e: { x: x + width, y: y + height / 2 },
      se: { x: x + width, y: y + height },
      s: { x: x + width / 2, y: y + height },
      sw: { x, y: y + height },
      w: { x, y: y + height / 2 },
    };
  };

  const getHandleAtPosition = (
    x: number,
    y: number,
    shape: Shape,
  ): string | null => {
    if (shape.type === "Line") {
      const startDist = Math.hypot(x - shape.x1, y - shape.y1);
      const endDist = Math.hypot(x - shape.x2, y - shape.y2);

      if (startDist <= HANDLE_SIZE) return "start";
      if (endDist <= HANDLE_SIZE) return "end";
      return null;
    }

    const bounds = getShapeBounds(shape);
    const handles = getHandles(bounds);

    for (const [name, position] of Object.entries(handles)) {
      if (
        Math.abs(x - position.x) <= HANDLE_SIZE &&
        Math.abs(y - position.y) <= HANDLE_SIZE
      ) {
        return name;
      }
    }
    return null;
  };

  const resizeShape = (
    shape: Shape,
    handle: string,
    dx: number,
    dy: number,
  ): Shape => {
    const bounds = getShapeBounds(shape);

    let { x, y, width, height } = bounds;

    // let originalHeight: number = height;
    let originalWidth: number = width;

    if (handle.includes("w")) {
      width -= dx;
      x += dx;
    }

    if (handle.includes("e")) {
      width += dx;
    }

    if (handle.includes("n")) {
      y += dy;
      height -= dy;
    }

    if (handle.includes("s")) {
      height += dy;
    }

    width = Math.max(10, width);
    height = Math.max(10, height);

    if (shape.type === "Line") {
      if (handle === "start") {
        return { ...shape, x1: shape.x1 + dx, y1: shape.y1 + dy };
      }
      if (handle === "end") {
        return { ...shape, x2: shape.x2 + dx, y2: shape.y2 + dy };
      }
    }

    if (shape.type === "Rectangle") {
      return { ...shape, x, y, width, height };
    }

    if (shape.type === "Text") {
      const canvas = canvasRef?.current;
      const ctx = canvas?.getContext("2d");
      if (!ctx) return { ...shape, x, y, width, height };
      let fontSize = shape.fontSize * (width / originalWidth);
      fontSize = Math.max(fontSize, 20);

      const lines = shape.text.split("\n");
      const currentFontWidth = Math.max(
        ...lines.map((line) => ctx?.measureText(line).width!),
      );
      const currentFontHeight = lines.length * fontSize * 2;

      if (currentFontHeight > height) {
        height = currentFontHeight;
      }
      if (currentFontWidth > width) {
        width = currentFontWidth;
      }

      const fontFamily = "Arial";

      ctx.font = `${fontSize}px ${fontFamily}`;
      return { ...shape, x, y, width, height, fontSize };
    }

    if (shape.type === "Square" || shape.type === "Circle") {
      const horizontal = handle.includes("e") || handle.includes("w");
      const vertical = handle.includes("n") || handle.includes("s");

      // Side length follows the axis being dragged; corners use the larger one.
      const side =
        horizontal && vertical
          ? Math.max(width, height)
          : horizontal
            ? width
            : height;

      // Keep the opposite edge fixed; on an edge handle, keep the other axis centered.
      const left = handle.includes("w")
        ? bounds.x + bounds.width - side
        : handle.includes("e")
          ? bounds.x
          : bounds.x + (bounds.width - side) / 2;

      const top = handle.includes("n")
        ? bounds.y + bounds.height - side
        : handle.includes("s")
          ? bounds.y
          : bounds.y + (bounds.height - side) / 2;

      if (shape.type === "Square") {
        return { ...shape, x: left, y: top, side };
      }

      return {
        ...shape,
        x: left + side / 2,
        y: top + side / 2,
        radius: side / 2,
      };
    }

    return shape;
  };

  const drawResizeHandles = (ctx: CanvasRenderingContext2D, shape: Shape) => {
    let handles: { x: number; y: number }[];

    ctx.fillStyle = "#ffffff";
    ctx.strokeStyle = "#3b82f6";
    ctx.lineWidth = 1.5;

    if (shape.type === "Line") {
      handles = [
        { x: shape.x1, y: shape.y1 },
        { x: shape.x2, y: shape.y2 },
      ];
    } else {
      const bounds = getShapeBounds(shape);
      handles = Object.values(getHandles(bounds));
    }

    handles.forEach(({ x, y }) => {
      ctx.beginPath();
      ctx.rect(
        x - HANDLE_SIZE / 2,
        y - HANDLE_SIZE / 2,
        HANDLE_SIZE,
        HANDLE_SIZE,
      );
      ctx.fill();
      ctx.stroke();
    });
  };

  const getResizeCursor = (handle: string): string => {
    switch (handle) {
      case "nw":
      case "se":
        return "nwse-resize";

      case "ne":
      case "sw":
        return "nesw-resize";

      case "n":
      case "s":
        return "ns-resize";

      case "e":
      case "w":
        return "ew-resize";

      case "start":
      case "end":
        return "crosshair";

      default:
        return "crosshair";
    }
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    draw(ctx);
  }, [
    shapes,
    currentShape,
    dimensions,
    selectedShapeId,
    remoteSelectedShapeId,
  ]);

  useEffect(() => {
    const handleKeyDown = async (e: KeyboardEvent) => {
      // Keys typed into the text box or share modal, or used with Ctrl/Cmd/Alt, are not canvas shortcuts.
      if (isTyping || isShareOpen || e.ctrlKey || e.metaKey || e.altKey) return;

      switch (e.key) {
        case "r":
        case "R":
          setTool("Rectangle");
          break;

        case "t":
        case "T":
          setTool("Text");
          break;

        case "l":
        case "L":
          setTool("Line");
          break;

        case "c":
        case "C":
          setTool("Circle");
          break;

        case "s":
        case "S":
          setTool("Square");
          break;
      }

      if (!selectedShapeId) return;

      if (e.key === "Delete" || e.key === "Backspace") {
        setShapes((prev) =>
          prev.filter((shape) => shape.id !== selectedShapeId),
        );
        await shapeDelete(
          activeBoardToken,
          shapes.filter((shape) => shape.id !== selectedShapeId),
        );
        setSelectedShapeId(null);
        dragRef.current = null;
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [selectedShapeId, isTyping, isShareOpen]);

  const handleShareClick = () => {
    setIsShareOpen(true);
  };

  if (loadError) {
    return (
      <div className="flex h-screen items-center justify-center">
        {loadError}
      </div>
    );
  }

  if (!isLoaded) {
    return (
      <div className="flex h-screen items-center justify-center">
        Loading canvas...
      </div>
    );
  }

  return (
    <>
      <div className="relative h-screen w-screen overflow-hidden">
        <Toolbar tool={tool} onSelectTool={handleSelectTool} />
        <ShareButton handleShareClick={handleShareClick} />
        {isShareOpen && activeBoardToken && (
          <ShareModal
            boardToken={activeBoardToken}
            onClose={() => setIsShareOpen(false)}
          />
        )}
        <canvas
          ref={canvasRef}
          width={dimensions.width}
          height={dimensions.height}
          onMouseDown={handleMouseDown}
          onDoubleClick={handleDoubleClick}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseUp}
          className="block bg-white cursor-crosshair"
          style={{ cursor: "crosshair" }}
        ></canvas>

        {isTyping && (
          <textarea
            ref={textAreaRef}
            autoFocus
            value={textValue}
            onChange={(e) => setTextValue(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                commitText();
              }

              if (e.key === "Escape") {
                cancelText();
              }
            }}
            style={{
              position: "absolute",
              left: textPosition.x,
              top: textPosition.y,
              zIndex: 20,
              fontSize: tempTextShape?.fontSize || 20,
              fontFamily: tempTextShape?.fontFamily || "Arial",
              color: "#1e293b",
              background: "transparent",
              minWidth: "100vw",
              minHeight: "100vh",
              padding: 0,
              margin: 0,
              border: "none",
              outline: "none",
              resize: "none",
            }}
            rows={1}
            placeholder="Type something..."
          />
        )}
      </div>
    </>
  );
}
