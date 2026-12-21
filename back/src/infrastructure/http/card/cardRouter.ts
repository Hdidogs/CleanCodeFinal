import { Router } from "express";
import type { CreateCard } from "../../../application/card/CreateCard.js";
import type { ListCards } from "../../../application/card/ListCards.js";
import { ANONYMOUS_OWNER_ID } from "../currentOwner.js";
import { parseCardUserData, parseSearchedTags } from "./cardRequest.js";
import { toCardResponse } from "./cardResponse.js";

export function createCardRouter(
  createCard: CreateCard,
  listCards: ListCards,
): Router {
  const router = Router();

  router.get("/cards", async (request, response) => {
    const cards = await listCards.execute({
      ownerId: ANONYMOUS_OWNER_ID,
      tags: parseSearchedTags(request.query.tags),
    });
    response.json(cards.map(toCardResponse));
  });

  router.post("/cards", async (request, response) => {
    const card = await createCard.execute({
      ...parseCardUserData(request.body),
      ownerId: ANONYMOUS_OWNER_ID,
    });
    response.status(201).json(toCardResponse(card));
  });

  return router;
}
