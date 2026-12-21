import { createApp } from "./app.js";
import { createPool } from "./database/pool.js";
import {
  DEFAULT_API_DOCUMENT_PATH,
  loadApiDocument,
} from "./docs/loadApiDocument.js";
import { PostgresCardRepository } from "./repositories/PostgresCardRepository.js";
import { PostgresReviewSessionRepository } from "./repositories/PostgresReviewSessionRepository.js";

const PORT = 8080;

const pool = createPool();
const apiDocumentPath =
  process.env.API_DOCUMENT_PATH ?? DEFAULT_API_DOCUMENT_PATH;
const apiDocument = await loadApiDocument(apiDocumentPath);

if (apiDocument === undefined) {
  console.warn(`Documentation indisponible : ${apiDocumentPath} introuvable.`);
}

createApp(
  {
    cardRepository: new PostgresCardRepository(pool),
    reviewSessionRepository: new PostgresReviewSessionRepository(pool),
  },
  apiDocument,
).listen(PORT, (error) => {
  if (error) {
    throw error;
  }
  console.log(`API disponible sur http://localhost:${PORT}`);
  if (apiDocument !== undefined) {
    console.log(`Documentation disponible sur http://localhost:${PORT}/docs`);
  }
});
