import { afterEach, describe, expect, it, vi } from "vitest";
import {
  evaluateMeasure,
  getMetrics,
  reviewCard,
  startReviewSession,
} from "../../src/api/reviewApi";

function mockFetch(body: unknown) {
  const fetchMock = vi.fn(
    async (_url: string, _init: RequestInit) =>
      new Response(JSON.stringify(body), { status: 200 }),
  );
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
}

describe("reviewApi", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("gets metrics", async () => {
    const fetchMock = mockFetch([]);

    expect(await getMetrics()).toEqual([]);
    expect(fetchMock.mock.calls[0]?.[0]).toBe("http://localhost:8080/metrics");
  });

  it("starts a review session without body", async () => {
    const fetchMock = mockFetch({ date: "2026-12-22", cards: [] });

    expect(await startReviewSession()).toEqual({
      date: "2026-12-22",
      cards: [],
    });
    expect(fetchMock).toHaveBeenCalledWith(
      "http://localhost:8080/review-sessions",
      {
        method: "POST",
        headers: undefined,
        body: undefined,
      },
    );
  });

  it("evaluates a measure", async () => {
    const fetchMock = mockFetch({ conformity: "CONFORM" });

    await evaluateMeasure("card-1", 12);

    expect(fetchMock.mock.calls[0]?.[0]).toBe(
      "http://localhost:8080/cards/card-1/evaluation",
    );
    expect(fetchMock.mock.calls[0]?.[1]).toMatchObject({
      method: "POST",
      body: JSON.stringify({ measuredValue: 12 }),
    });
  });

  it("records a review", async () => {
    const fetchMock = mockFetch({ waived: true });

    await reviewCard("card-1", { measuredValue: 30, forceConformity: true });

    expect(fetchMock.mock.calls[0]?.[0]).toBe(
      "http://localhost:8080/cards/card-1/review",
    );
    expect(fetchMock.mock.calls[0]?.[1]).toMatchObject({
      method: "PATCH",
      body: JSON.stringify({ measuredValue: 30, forceConformity: true }),
    });
  });
});
