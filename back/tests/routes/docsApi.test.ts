import request from "supertest";
import { describe, expect, it } from "vitest";
import { createApp } from "../../src/app.js";
import { InMemoryCardRepository } from "../../src/repositories/InMemoryCardRepository.js";
import { InMemoryReviewSessionRepository } from "../../src/repositories/InMemoryReviewSessionRepository.js";

const dependencies = () => ({
  cardRepository: new InMemoryCardRepository(),
  reviewSessionRepository: new InMemoryReviewSessionRepository(),
});

const apiDocument = {
  openapi: "3.0.3",
  info: { title: "Revue de code espacée", version: "1.0.0" },
  paths: {},
};

describe("GET /docs", () => {
  it("serves the Swagger UI page", async () => {
    const response = await request(createApp(dependencies(), apiDocument)).get(
      "/docs/",
    );

    expect(response.status).toBe(200);
    expect(response.headers["content-type"]).toContain("text/html");
    expect(response.text).toContain("swagger-ui");
  });

  it("embeds the API document", async () => {
    const response = await request(createApp(dependencies(), apiDocument)).get(
      "/docs/swagger-ui-init.js",
    );

    expect(response.status).toBe(200);
    expect(response.text).toContain("Revue de code espacée");
  });

  it("is not mounted without API document", async () => {
    const response = await request(createApp(dependencies())).get("/docs/");

    expect(response.status).toBe(404);
  });
});
