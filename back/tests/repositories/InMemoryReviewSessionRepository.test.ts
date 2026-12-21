import { InMemoryReviewSessionRepository } from "../../src/repositories/InMemoryReviewSessionRepository.js";
import { reviewSessionRepositoryContract } from "./reviewSessionRepositoryContract.js";

reviewSessionRepositoryContract(
  "InMemoryReviewSessionRepository",
  async () => new InMemoryReviewSessionRepository(),
);
