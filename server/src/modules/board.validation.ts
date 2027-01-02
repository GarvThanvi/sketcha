import { z } from "zod";

const idSchema = z.string().min(1, "Shape ID is required");

const coordinateSchema = z.number().finite();

const dimensionSchema = z
  .number()
  .finite()
  .positive("Dimension must be greater than zero");

const rectangleSchema = z.object({
  id: idSchema,
  type: z.literal("Rectangle"),
  x: coordinateSchema,
  y: coordinateSchema,
  width: dimensionSchema,
  height: dimensionSchema,
});

const squareSchema = z.object({
  id: idSchema,
  type: z.literal("Square"),
  x: coordinateSchema,
  y: coordinateSchema,
  side: dimensionSchema,
});

const circleSchema = z.object({
  id: idSchema,
  type: z.literal("Circle"),
  x: coordinateSchema,
  y: coordinateSchema,
  radius: dimensionSchema,
});

const lineSchema = z.object({
  id: idSchema,
  type: z.literal("Line"),
  x1: coordinateSchema,
  y1: coordinateSchema,
  x2: coordinateSchema,
  y2: coordinateSchema,
});

const textSchema = z.object({
  id: idSchema,
  type: z.literal("Text"),
  x: coordinateSchema,
  y: coordinateSchema,
  text: z.string().max(5000),
  width: dimensionSchema,
  height: dimensionSchema,
  fontFamily: z.string().max(100).optional(),
  fontSize: z.number().finite().positive().optional(),
  color: z.string().max(50).optional(),
});

export const shapeSchema = z.discriminatedUnion("type", [
  rectangleSchema,
  squareSchema,
  circleSchema,
  lineSchema,
  textSchema,
]);

export const createBoardSchema = z.object({
  data: z.array(shapeSchema).max(10000).default([]),
});

export const updateBoardSchema = z.object({
  data: z.array(shapeSchema).max(10000).default([]),
});

export const shapeCreateSchema = z.object({
  data: z.array(shapeSchema).max(10000).default([]),
  token: z.string().min(1, "Share Token is required"),
});

export const shapeDeleteSchema = z.object({
  data: z.array(shapeSchema).max(10000).default([]),
  token: z.string().min(1, "Share Token is required"),
});

export const shapeSelectSchema = z.object({
  selectedShapeId: z.string().min(1, "SelectedShapeId is required"),
  token: z.string().min(1, "Share Token is required"),
});

export const shapeMoveSchema = z.object({
  movedShape: shapeSchema,
  token: z.string().min(1, "Share Token is required"),
});