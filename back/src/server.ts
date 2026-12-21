import { createApp } from "./app.js";
import { createPool } from "./database/pool.js";
import { PostgresCardRepository } from "./repositories/PostgresCardRepository.js";

const PORT = 8080;

const pool = createPool();

createApp({ cardRepository: new PostgresCardRepository(pool) }).listen(
  PORT,
  (error) => {
    if (error) {
      throw error;
    }
    console.log(`API disponible sur http://localhost:${PORT}`);
  },
);
