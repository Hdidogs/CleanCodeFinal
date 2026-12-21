import { afterEach, describe, expect, it, vi } from "vitest";
import {
  API_BASE_URL,
  ApiError,
  apiClient,
  errorMessage,
} from "../../src/api/client";

function mockFetch(status: number, body?: unknown) {
  const fetchMock = vi.fn(
    async (_url: string, _init: RequestInit) =>
      new Response(body === undefined ? null : JSON.stringify(body), {
        status,
      }),
  );
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
}

describe("apiClient", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("targets http://localhost:8080", () => {
    expect(API_BASE_URL).toBe("http://localhost:8080");
  });

  it("GETs and parses JSON", async () => {
    const fetchMock = mockFetch(200, [{ code: "TEST_COVERAGE" }]);

    const metrics = await apiClient.get("/metrics");

    expect(metrics).toEqual([{ code: "TEST_COVERAGE" }]);
    expect(fetchMock).toHaveBeenCalledWith("http://localhost:8080/metrics", {
      method: "GET",
      headers: undefined,
      body: undefined,
    });
  });

  it("sends JSON bodies on POST and PATCH", async () => {
    const fetchMock = mockFetch(201, { id: "1" });

    await apiClient.post("/cards", { module: "src/a.ts" });
    await apiClient.patch("/cards/1/review", { measuredValue: 3 });

    expect(fetchMock).toHaveBeenNthCalledWith(
      1,
      "http://localhost:8080/cards",
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ module: "src/a.ts" }),
      },
    );
    expect(fetchMock.mock.calls[1]?.[1]).toMatchObject({ method: "PATCH" });
  });

  it("returns undefined on empty responses", async () => {
    mockFetch(201);

    expect(await apiClient.post("/review-sessions")).toBeUndefined();
  });

  it.each([400, 404, 409])(
    "throws ApiError carrying the server message on %i",
    async (status) => {
      mockFetch(status, { message: "Message serveur" });

      await expect(apiClient.get("/cards")).rejects.toEqual(
        new ApiError(status, "Message serveur"),
      );
    },
  );

  it("falls back to a generic message when the body has none", async () => {
    mockFetch(404);

    const error = await apiClient.get("/x").catch((caught: unknown) => caught);

    expect(error).toBeInstanceOf(ApiError);
    expect(error).toMatchObject({ status: 404, message: "Erreur HTTP 404" });
  });

  it("throws ApiError with status 0 when the server is unreachable", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new TypeError("failed")));

    await expect(apiClient.get("/cards")).rejects.toMatchObject({
      status: 0,
      message: "Impossible de joindre le serveur.",
    });
  });
});

describe("errorMessage", () => {
  it("returns the message of errors and stringifies anything else", () => {
    expect(errorMessage(new ApiError(400, "Mesure invalide."))).toBe(
      "Mesure invalide.",
    );
    expect(errorMessage("boom")).toBe("boom");
  });
});
