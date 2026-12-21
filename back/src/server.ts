import { createApp } from "./app.js";
import { InMemoryCardRepository } from "./infrastructure/persistence/InMemoryCardRepository.js";

const PORT = 8080;

createApp(new InMemoryCardRepository()).listen(PORT, (error) => {
  if (error) {
    throw error;
  }
  console.log(`API disponible sur http://localhost:${PORT}`);
});
