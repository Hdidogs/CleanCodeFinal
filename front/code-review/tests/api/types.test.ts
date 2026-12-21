import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { parse } from "yaml";
import {
  COMPARISONS,
  CONFORMITIES,
  LEVELS,
  METRIC_CODES,
  type Card,
  type CardUserData,
  type Error,
  type Evaluation,
  type MeasureRequest,
  type Metric,
  type ReviewOutcome,
  type ReviewRequest,
  type ReviewSession,
  type ReviewSessionRequest,
} from "../../src/api/types";

interface Schema {
  enum?: string[];
  required?: string[];
  properties?: Record<string, unknown>;
  allOf?: Schema[];
  $ref?: string;
}

const swagger = parse(
  readFileSync(resolve(process.cwd(), "../../Swagger.yaml"), "utf8"),
) as { components: { schemas: Record<string, Schema> } };

const schemas = swagger.components.schemas;

function flatten(schema: Schema): { properties: string[]; required: string[] } {
  const parts = (schema.allOf ?? [schema]).map(resolveRef);
  return {
    properties: parts
      .flatMap((part) => Object.keys(part.properties ?? {}))
      .sort(),
    required: parts.flatMap((part) => part.required ?? []).sort(),
  };
}

function resolveRef(schema: Schema): Schema {
  return schema.$ref
    ? (schemas[schema.$ref.split("/").pop() ?? ""] ?? {})
    : schema;
}

type Shape<T> = {
  [K in keyof T]-?: undefined extends T[K] ? "optional" : "required";
};

function shapeOf<T>(shape: Shape<T>) {
  const entries = Object.entries(shape);
  return {
    properties: entries.map(([key]) => key).sort(),
    required: entries
      .filter(([, presence]) => presence === "required")
      .map(([key]) => key)
      .sort(),
  };
}

describe("API types mirror Swagger.yaml", () => {
  it.each([
    ["MetricCode", METRIC_CODES],
    ["Comparison", COMPARISONS],
    ["Level", LEVELS],
    ["Conformity", CONFORMITIES],
  ])("%s enum matches", (name, values) => {
    expect([...values]).toEqual(schemas[name]?.enum);
  });

  it.each([
    [
      "Metric",
      shapeOf<Metric>({
        code: "required",
        label: "required",
        unit: "required",
        comparison: "required",
      }),
    ],
    [
      "CardUserData",
      shapeOf<CardUserData>({
        module: "required",
        metric: "required",
        threshold: "required",
        tags: "optional",
      }),
    ],
    [
      "Card",
      shapeOf<Card>({
        module: "required",
        metric: "required",
        threshold: "required",
        tags: "optional",
        id: "required",
        level: "required",
        lastReviewDate: "optional",
      }),
    ],
    [
      "ReviewSessionRequest",
      shapeOf<ReviewSessionRequest>({ date: "optional" }),
    ],
    [
      "ReviewSession",
      shapeOf<ReviewSession>({ date: "required", cards: "required" }),
    ],
    ["MeasureRequest", shapeOf<MeasureRequest>({ measuredValue: "required" })],
    [
      "Evaluation",
      shapeOf<Evaluation>({
        measuredValue: "required",
        threshold: "required",
        comparison: "required",
        deviationRate: "required",
        conformity: "required",
      }),
    ],
    [
      "ReviewRequest",
      shapeOf<ReviewRequest>({
        measuredValue: "required",
        forceConformity: "optional",
      }),
    ],
    [
      "ReviewOutcome",
      shapeOf<ReviewOutcome>({
        card: "required",
        evaluation: "required",
        previousLevel: "required",
        waived: "required",
      }),
    ],
    ["Error", shapeOf<Error>({ message: "required" })],
  ])("%s properties and required fields match", (name, shape) => {
    expect(shape).toEqual(flatten(schemas[name] as Schema));
  });
});
