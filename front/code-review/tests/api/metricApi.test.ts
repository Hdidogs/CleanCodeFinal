import { afterEach, describe, expect, it, vi } from "vitest";
import { getMetrics } from "../../src/api/metricApi";

describe("metricApi", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("gets metrics", async () => {
    const fetchMock = vi.fn(
      async (_url: string, _init: RequestInit) =>
        new Response("[]", { status: 200 }),
    );
    vi.stubGlobal("fetch", fetchMock);

    expect(await getMetrics()).toEqual([]);
    expect(fetchMock.mock.calls[0]?.[0]).toBe("http://localhost:8080/metrics");
  });
});
