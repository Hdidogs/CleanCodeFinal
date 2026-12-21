import type { ReviewOutcome } from "../api/types";
import { LevelBadge } from "../components/LevelBadge";

export function ReviewSummary({ outcome }: { outcome: ReviewOutcome }) {
  const stabilized = outcome.card.level === "STABILIZED";
  return (
    <div
      className={
        stabilized
          ? "review-summary review-summary--stabilized"
          : "review-summary"
      }
      aria-label="Récapitulatif"
    >
      <LevelBadge level={outcome.previousLevel} />
      <span aria-hidden="true">→</span>
      <LevelBadge level={outcome.card.level} />
      {outcome.waived && (
        <span className="waiver-badge">Dérogation appliquée</span>
      )}
    </div>
  );
}
