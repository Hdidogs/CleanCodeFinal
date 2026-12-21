import { useState } from "react";
import { ApiError, errorMessage } from "../api/client";
import { getMetrics } from "../api/metricApi";
import { startReviewSession } from "../api/reviewApi";
import type { Card, Metric } from "../api/types";
import { useToast } from "../notifications/ToastProvider";
import { ReviewCardFlow } from "../review/ReviewCardFlow";

type Phase =
  "idle" | "starting" | "conflict" | "empty" | "reviewing" | "finished";

export function ReviewSessionPage() {
  const { notifyError } = useToast();
  const [phase, setPhase] = useState<Phase>("idle");
  const [cards, setCards] = useState<Card[]>([]);
  const [metrics, setMetrics] = useState<Metric[]>([]);
  const [index, setIndex] = useState(0);
  const [reviewedCount, setReviewedCount] = useState(0);

  async function start() {
    setPhase("starting");
    try {
      const catalog = await getMetrics();
      const session = await startReviewSession();
      setMetrics(catalog);
      setCards(session.cards);
      setPhase(session.cards.length === 0 ? "empty" : "reviewing");
    } catch (error) {
      if (error instanceof ApiError && error.status === 409) {
        setPhase("conflict");
        return;
      }
      notifyError(errorMessage(error));
      setPhase("idle");
    }
  }

  function next() {
    if (index + 1 >= cards.length) {
      setPhase("finished");
      return;
    }
    setIndex(index + 1);
  }

  const card = cards[index];
  const metric = metrics.find((candidate) => candidate.code === card?.metric);

  return (
    <section className="review-session">
      <h1>Session de revue</h1>

      {(phase === "idle" || phase === "starting") && (
        <button
          type="button"
          disabled={phase === "starting"}
          onClick={() => void start()}
        >
          Lancer la session
        </button>
      )}

      {phase === "conflict" && (
        <p className="banner">Une session a déjà été réalisée aujourd'hui</p>
      )}

      {phase === "empty" && (
        <p className="banner">Aucune fiche à revoir aujourd'hui</p>
      )}

      {phase === "reviewing" && card && metric && (
        <>
          <button
            type="button"
            className="review-session__exit"
            onClick={() => setPhase("finished")}
          >
            Quitter la session
          </button>
          <ReviewCardFlow
            key={card.id}
            card={card}
            metric={metric}
            position={index + 1}
            total={cards.length}
            onReviewed={() => setReviewedCount((count) => count + 1)}
            onNext={next}
          />
        </>
      )}

      {phase === "finished" && (
        <p className="banner">
          Session terminée : {reviewedCount} fiche(s) revue(s) sur{" "}
          {cards.length}
        </p>
      )}
    </section>
  );
}
