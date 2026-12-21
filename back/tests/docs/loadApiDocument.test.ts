import { mkdtemp, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { loadApiDocument } from "../../src/docs/loadApiDocument.js";

describe("loadApiDocument", () => {
  it("parses a YAML document", async () => {
    const path = join(await mkdtemp(join(tmpdir(), "api-doc-")), "api.yaml");
    await writeFile(path, "openapi: 3.0.3\ninfo:\n  title: Test\n");

    expect(await loadApiDocument(path)).toEqual({
      openapi: "3.0.3",
      info: { title: "Test" },
    });
  });

  it("returns undefined when the file is missing", async () => {
    expect(
      await loadApiDocument(join(tmpdir(), "missing-api.yaml")),
    ).toBeUndefined();
  });
});
