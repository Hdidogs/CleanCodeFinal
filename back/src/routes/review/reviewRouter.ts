import { Router } from "express";
import { validateCardId } from "../../middlewares/cardId.js";
import type { EvaluateMeasure } from "../../services/review/EvaluateMeasure.js";
import type { RecordReview } from "../../services/review/RecordReview.js";
import type { StartReviewSession } from "../../services/review/StartReviewSession.js";
import { ANONYMOUS_OWNER_ID } from "../currentOwner.js";
import {
  parseMeasuredValue,
  parseReviewRequest,
  parseSessionDate,
} from "./reviewRequest.js";
import {
  toEvaluationResponse,
  toReviewOutcomeResponse,
  toReviewSessionResponse,
} from "./reviewResponse.js";

export interface ReviewServices {
  readonly startReviewSession: StartReviewSession;
  readonly evaluateMeasure: EvaluateMeasure;
  readonly recordReview: RecordReview;
}

export function createReviewRouter(
  services: ReviewServices,
  today: () => string,
): Router {
  const router = Router();
  router.param("cardId", validateCardId);

  router.post("/review-sessions", async (request, response) => {
    const session = await services.startReviewSession.execute({
      ownerId: ANONYMOUS_OWNER_ID,
      date: parseSessionDate(request.body, today()),
    });
    response.status(201).json(toReviewSessionResponse(session));
  });

  router.post("/cards/:cardId/evaluation", async (request, response) => {
    const evaluation = await services.evaluateMeasure.execute({
      ownerId: ANONYMOUS_OWNER_ID,
      cardId: request.params.cardId,
      measuredValue: parseMeasuredValue(request.body),
    });
    response.json(toEvaluationResponse(evaluation));
  });

  router.patch("/cards/:cardId/review", async (request, response) => {
    const outcome = await services.recordReview.execute({
      ownerId: ANONYMOUS_OWNER_ID,
      cardId: request.params.cardId,
      ...parseReviewRequest(request.body),
    });
    response.json(toReviewOutcomeResponse(outcome));
  });

  return router;
}
