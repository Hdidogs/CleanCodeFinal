import request from "supertest";
import { describe, expect, it } from "vitest";
import { createApp } from "../../src/app.js";
import { InMemoryCardRepository } from "../../src/repositories/InMemoryCardRepository.js";
import { InMemoryReviewSessionRepository } from "../../src/repositories/InMemoryReviewSessionRepository.js";

describe("GET /health", () => {
  const app = createApp({
    cardRepository: new InMemoryCardRepository(),
    reviewSessionRepository: new InMemoryReviewSessionRepository(),
  });

  it("answers 200 with status ok", async () => {
    const response = await request(app).get("/health");

    expect(response.status).toBe(200);
    expect(response.body).toEqual({ status: "ok" });
  });

  it("allows cross-origin calls", async () => {
    const response = await request(app)
      .get("/health")
      .set("Origin", "http://localhost:5173");

    expect(response.headers["access-control-allow-origin"]).toBe("*");
  });
});
