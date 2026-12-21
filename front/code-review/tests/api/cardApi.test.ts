import { afterEach, describe, expect, it, vi } from "vitest";
import { createCard, listCards } from "../../src/api/cardApi";

function mockFetch(body: unknown) {
  const fetchMock = vi.fn(
    async (_url: string, _init: RequestInit) =>
      new Response(JSON.stringify(body), { status: 200 }),
  );
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
}

describe("cardApi", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("lists every card without tags", async () => {
    const fetchMock = mockFetch([]);

    await listCards();

    expect(fetchMock.mock.calls[0]?.[0]).toBe("http://localhost:8080/cards");
  });

  it("repeats the tags query parameter and encodes values", async () => {
    const fetchMock = mockFetch([]);

    await listCards(["back", "clean code"]);

    expect(fetchMock.mock.calls[0]?.[0]).toBe(
      "http://localhost:8080/cards?tags=back&tags=clean+code",
    );
  });

  it("creates a card", async () => {
    const fetchMock = mockFetch({ id: "1" });
    const card = {
      module: "src/a.ts",
      metric: "TEST_COVERAGE" as const,
      threshold: 80,
      tags: ["back"],
    };

    expect(await createCard(card)).toEqual({ id: "1" });
    expect(fetchMock.mock.calls[0]?.[1]).toMatchObject({
      method: "POST",
      body: JSON.stringify(card),
    });
  });
});
