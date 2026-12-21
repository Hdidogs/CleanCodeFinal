import type { Express } from "express";
import request from "supertest";
import { afterAll, beforeEach, describe, expect, it } from "vitest";
import { createContractApp } from "./contractApp.js";
import { createTestPool, resetDatabase } from "./testDatabase.js";

const pool = createTestPool();
const CARD_KEYS = [
  "id",
  "lastReviewDate",
  "level",
  "metric",
  "module",
  "tags",
  "threshold",
].sort();
const METRIC_KEYS = ["code", "comparison", "label", "unit"].sort();

function createCard(app: Express, body: object) {
  return request(app).post("/cards").send(body);
}

describe("OpenAPI contract — health, metrics and cards", () => {
  let app: Express;

  beforeEach(async () => {
    await resetDatabase(pool);
    app = createContractApp(pool);
  });

  afterAll(async () => {
    await pool.end();
  });

  it("GET /health answers 200", async () => {
    const response = await request(app).get("/health");

    expect(response.status).toBe(200);
  });

  it("GET /metrics answers 200 with contract-compliant metrics", async () => {
    const response = await request(app).get("/metrics");

    expect(response.status).toBe(200);
    expect(response.body).toHaveLength(5);
    for (const metric of response.body) {
      expect(Object.keys(metric).sort()).toEqual(METRIC_KEYS);
    }
  });

  it("POST /cards answers 201 with a LEVEL_1 card", async () => {
    const response = await createCard(app, {
      module: "src/order/OrderService.ts",
      metric: "CYCLOMATIC_COMPLEXITY",
      threshold: 10,
      tags: ["back", "domain"],
    });

    expect(response.status).toBe(201);
    expect(Object.keys(response.body).sort()).toEqual(CARD_KEYS);
    expect(response.body).toMatchObject({
      level: "LEVEL_1",
      lastReviewDate: null,
    });
  });

  it.each([
    { module: "", metric: "TEST_COVERAGE", threshold: 80 },
    { module: "src/a.ts", metric: "UNKNOWN", threshold: 80 },
    { module: "src/a.ts", metric: "TEST_COVERAGE", threshold: 0 },
    { module: "src/a.ts", metric: "TEST_COVERAGE" },
  ])("POST /cards answers 400 with { message } for %o", async (body) => {
    const response = await createCard(app, body);

    expect(response.status).toBe(400);
    expect(Object.keys(response.body)).toEqual(["message"]);
  });

  it("POST /cards answers 400 with { message } on malformed JSON", async () => {
    const response = await request(app)
      .post("/cards")
      .set("Content-Type", "application/json")
      .send("{ invalide");

    expect(response.status).toBe(400);
    expect(Object.keys(response.body)).toEqual(["message"]);
  });

  it("GET /cards returns persisted cards", async () => {
    await createCard(app, {
      module: "src/a.ts",
      metric: "TEST_COVERAGE",
      threshold: 80,
    });

    const response = await request(app).get("/cards");

    expect(response.status).toBe(200);
    expect(response.body).toHaveLength(1);
    expect(Object.keys(response.body[0]).sort()).toEqual(CARD_KEYS);
  });

  it("GET /cards?tags=... returns cards having at least one tag", async () => {
    await createCard(app, {
      module: "src/a.ts",
      metric: "TEST_COVERAGE",
      threshold: 80,
      tags: ["back"],
    });
    await createCard(app, {
      module: "src/b.ts",
      metric: "FUNCTION_LENGTH",
      threshold: 20,
      tags: ["front"],
    });
    await createCard(app, {
      module: "src/c.ts",
      metric: "PARAMETER_COUNT",
      threshold: 3,
      tags: ["infra"],
    });

    const response = await request(app).get("/cards?tags=back&tags=front");

    expect(response.status).toBe(200);
    expect(
      response.body.map((card: { module: string }) => card.module).sort(),
    ).toEqual(["src/a.ts", "src/b.ts"]);
  });
});
