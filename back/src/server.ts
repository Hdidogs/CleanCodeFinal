import { createApp } from "./app.js";
import { InMemoryCardRepository } from "./repositories/InMemoryCardRepository.js";

const PORT = 8080;

createApp({ cardRepository: new InMemoryCardRepository() }).listen(
  PORT,
  (error) => {
    if (error) {
      throw error;
    }
    console.log(`API disponible sur http://localhost:${PORT}`);
  },
);
