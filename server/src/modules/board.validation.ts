import { z } from "zod";

const idSchema = z.string().min(1, "Shape ID is required");

const coordinateSchema = z.number().finite();

const dimensionSchema = z
  .number()
  .finite()
  .positive("Dimension must be greater than zero");

const rectangleSchema = z.object({
  id: idSchema,
  type: z.literal("rectangle"),
  x: coordinateSchema,
  y: coordinateSchema,
  width: dimensionSchema,
  height: dimensionSchema,
});

const squareSchema = z.object({
  id: idSchema,
  type: z.literal("square"),
  x: coordinateSchema,
  y: coordinateSchema,
  width: dimensionSchema,
  height: dimensionSchema,
});

const circleSchema = z.object({
  id: idSchema,
  type: z.literal("circle"),
  x: coordinateSchema,
  y: coordinateSchema,
  radius: dimensionSchema,
});

const lineSchema = z.object({
  id: idSchema,
  type: z.literal("line"),
  x1: coordinateSchema,
  y1: coordinateSchema,
  x2: coordinateSchema,
  y2: coordinateSchema,
});

const textSchema = z.object({
  id: idSchema,
  type: z.literal("text"),
  x: coordinateSchema,
  y: coordinateSchema,
  text: z.string().max(5000),
  width: dimensionSchema,
  height: dimensionSchema,
  fontSize: z.number().finite().positive().max(200).optional(),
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
