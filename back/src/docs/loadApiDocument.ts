import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { parse } from "yaml";

export const DEFAULT_API_DOCUMENT_PATH = fileURLToPath(
  new URL("../../../Swagger.yaml", import.meta.url),
);

export async function loadApiDocument(
  path: string,
): Promise<object | undefined> {
  try {
    return parse(await readFile(path, "utf8")) as object;
  } catch {
    return undefined;
  }
}
