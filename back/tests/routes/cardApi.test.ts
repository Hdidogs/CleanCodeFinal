import type { Express } from "express";
import request from "supertest";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createApp } from "../../src/app.js";
import { InMemoryCardRepository } from "../../src/repositories/InMemoryCardRepository.js";
import { InMemoryReviewSessionRepository } from "../../src/repositories/InMemoryReviewSessionRepository.js";

const UUID_V4 =
  /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;

const validBody = {
  module: "src/order/OrderService.ts",
  metric: "CYCLOMATIC_COMPLEXITY",
  threshold: 10,
  tags: ["back", "domain"],
};

const errorBody = { message: expect.stringMatching(/.+/) };

let app: Express;

beforeEach(() => {
  app = createApp({
    cardRepository: new InMemoryCardRepository(),
    reviewSessionRepository: new InMemoryReviewSessionRepository(),
  });
});

describe("POST /cards", () => {
  it("returns the created card with only the fields of the contract", async () => {
    const response = await request(app).post("/cards").send(validBody);

    expect(response.status).toBe(201);
    expect(response.body).toEqual({
      ...validBody,
      id: expect.stringMatching(UUID_V4),
      level: "LEVEL_1",
      lastReviewDate: null,
    });
  });

  it("accepts a card without tags", async () => {
    const { tags, ...bodyWithoutTags } = validBody;

    const response = await request(app).post("/cards").send(bodyWithoutTags);

    expect(response.status).toBe(201);
    expect(response.body.tags).toEqual([]);
  });

  it.each([
    { reason: "a blank module", invalidField: { module: " " } },
    { reason: "a missing module", invalidField: { module: undefined } },
    { reason: "an unknown metric", invalidField: { metric: "UNKNOWN" } },
    { reason: "a missing metric", invalidField: { metric: undefined } },
    { reason: "a threshold of zero", invalidField: { threshold: 0 } },
    { reason: "a negative threshold", invalidField: { threshold: -5 } },
    { reason: "a textual threshold", invalidField: { threshold: "10" } },
    { reason: "tags that are not a list", invalidField: { tags: "back" } },
    { reason: "a tag that is not a text", invalidField: { tags: [1] } },
  ])("rejects $reason", async ({ invalidField }) => {
    const response = await request(app)
      .post("/cards")
      .send({ ...validBody, ...invalidField });

    expect(response.status).toBe(400);
    expect(response.body).toEqual(errorBody);
  });

  it("rejects a missing body", async () => {
    const response = await request(app).post("/cards");

    expect(response.status).toBe(400);
    expect(response.body).toEqual(errorBody);
  });

  it("rejects malformed JSON", async () => {
    const response = await request(app)
      .post("/cards")
      .type("json")
      .send('{"module":');

    expect(response.status).toBe(400);
    expect(response.body).toEqual(errorBody);
  });
});

describe("GET /cards", () => {
  async function createCardTagged(...tags: string[]): Promise<string> {
    const response = await request(app)
      .post("/cards")
      .send({ ...validBody, tags });
    return response.body.id;
  }

  async function listedIds(url: string): Promise<string[]> {
    const response = await request(app).get(url).expect(200);
    return response.body.map((card: { id: string }) => card.id);
  }

  it("returns an empty list when there is no card", async () => {
    expect(await listedIds("/cards")).toEqual([]);
  });

  it("returns the cards as they were created", async () => {
    const creation = await request(app).post("/cards").send(validBody);

    const response = await request(app).get("/cards");

    expect(response.body).toEqual([creation.body]);
  });

  it("filters the cards by a single tag", async () => {
    const backId = await createCardTagged("back");
    await createCardTagged("front");

    expect(await listedIds("/cards?tags=back")).toEqual([backId]);
  });

  it("returns the cards having at least one of the tags", async () => {
    const backId = await createCardTagged("back");
    const frontId = await createCardTagged("front");
    await createCardTagged("infra");

    expect(await listedIds("/cards?tags=back&tags=front")).toEqual([
      backId,
      frontId,
    ]);
  });

  it("returns every card when the tag is empty", async () => {
    const backId = await createCardTagged("back");

    expect(await listedIds("/cards?tags=")).toEqual([backId]);
  });
});

describe("API access", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("is allowed from another origin", async () => {
    const response = await request(app)
      .get("/cards")
      .set("Origin", "http://localhost:3000");

    expect(response.headers["access-control-allow-origin"]).toBe("*");
  });

  it("hides the details of an unexpected failure", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    const failingRepository = new InMemoryCardRepository();
    vi.spyOn(failingRepository, "findByOwner").mockRejectedValue(
      new Error("secret detail"),
    );

    const response = await request(
      createApp({
        cardRepository: failingRepository,
        reviewSessionRepository: new InMemoryReviewSessionRepository(),
      }),
    ).get("/cards");

    expect(response.status).toBe(500);
    expect(response.body).toEqual({
      message: "Une erreur interne est survenue.",
    });
  });
});
