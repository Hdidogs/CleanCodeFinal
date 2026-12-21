import { type FormEvent, useState } from "react";
import { errorMessage } from "../api/client";
import { evaluateMeasure, reviewCard } from "../api/reviewApi";
import type { Card, Evaluation, Metric, ReviewOutcome } from "../api/types";
import { LevelBadge } from "../components/LevelBadge";
import { MetricDisplay } from "../components/MetricDisplay";
import { TagList } from "../components/TagList";
import { useToast } from "../notifications/ToastProvider";
import { EvaluationResult } from "./EvaluationResult";
import { ReviewSummary } from "./ReviewSummary";

interface ReviewCardFlowProps {
  card: Card;
  metric: Metric;
  position: number;
  total: number;
  onReviewed: (outcome: ReviewOutcome) => void;
  onNext: () => void;
}

export function ReviewCardFlow({
  card,
  metric,
  position,
  total,
  onReviewed,
  onNext,
}: ReviewCardFlowProps) {
  const { notifyError } = useToast();
  const [measure, setMeasure] = useState("");
  const [evaluation, setEvaluation] = useState<Evaluation | null>(null);
  const [forceConformity, setForceConformity] = useState(false);
  const [outcome, setOutcome] = useState<ReviewOutcome | null>(null);
  const [pending, setPending] = useState(false);

  async function run(action: () => Promise<void>) {
    setPending(true);
    try {
      await action();
    } catch (error) {
      notifyError(errorMessage(error));
    } finally {
      setPending(false);
    }
  }

  function changeMeasure(value: string) {
    setMeasure(value);
    setEvaluation(null);
    setForceConformity(false);
  }

  function verify(event: FormEvent) {
    event.preventDefault();
    void run(async () => {
      setEvaluation(await evaluateMeasure(card.id, Number(measure)));
    });
  }

  function validate() {
    void run(async () => {
      const result = await reviewCard(card.id, {
        measuredValue: Number(measure),
        forceConformity,
      });
      setOutcome(result);
      onReviewed(result);
    });
  }

  return (
    <article className="review-card">
      <p className="review-card__position">
        Fiche {position} / {total}
      </p>
      <h2>{card.module}</h2>
      <MetricDisplay metric={metric} threshold={card.threshold} />
      <TagList tags={card.tags} />
      <LevelBadge level={card.level} />

      <form className="review-card__measure" onSubmit={verify}>
        <label>
          Mesure relevée
          <input
            type="number"
            min="0"
            step="any"
            required
            value={measure}
            disabled={outcome !== null}
            onChange={(event) => changeMeasure(event.target.value)}
          />
        </label>
        <button
          type="submit"
          disabled={pending || measure === "" || outcome !== null}
        >
          Vérifier la mesure
        </button>
      </form>

      {evaluation && outcome === null && (
        <>
          <EvaluationResult evaluation={evaluation} metric={metric} />
          {evaluation.conformity !== "CONFORM" && (
            <label className="review-card__waiver">
              <input
                type="checkbox"
                checked={forceConformity}
                onChange={(event) => setForceConformity(event.target.checked)}
              />
              Forcer la conformité (dérogation)
            </label>
          )}
          <button type="button" disabled={pending} onClick={validate}>
            Valider la revue
          </button>
        </>
      )}

      {outcome && (
        <>
          <ReviewSummary outcome={outcome} />
          <button type="button" onClick={onNext}>
            {position === total ? "Terminer la session" : "Fiche suivante"}
          </button>
        </>
      )}
    </article>
  );
}
