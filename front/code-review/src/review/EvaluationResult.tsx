import type { Evaluation, Metric } from "../api/types";
import { formatThreshold } from "../components/MetricDisplay";

const LEVEL_IMPACT = {
  MINOR_DEVIATION: "-1 niveau",
  MAJOR_DEVIATION: "retour niveau 1",
} as const;

const COMPARISON_SYMBOLS = { AT_LEAST: "≥", AT_MOST: "≤" } as const;

export function formatDeviation(deviationRate: number): string {
  return `${(deviationRate * 100).toLocaleString("fr-FR", { maximumFractionDigits: 1 })} %`;
}

interface EvaluationResultProps {
  evaluation: Evaluation;
  metric: Metric;
}

export function EvaluationResult({
  evaluation,
  metric,
}: EvaluationResultProps) {
  if (evaluation.conformity === "CONFORM") {
    return <p className="evaluation evaluation--conform">Conforme</p>;
  }
  return (
    <dl
      className={`evaluation evaluation--${evaluation.conformity === "MINOR_DEVIATION" ? "minor" : "major"}`}
    >
      <dt>Mesure</dt>
      <dd>{formatThreshold(metric, evaluation.measuredValue)}</dd>
      <dt>Seuil attendu</dt>
      <dd>
        {COMPARISON_SYMBOLS[evaluation.comparison]}{" "}
        {formatThreshold(metric, evaluation.threshold)}
      </dd>
      <dt>Écart</dt>
      <dd>{formatDeviation(evaluation.deviationRate)}</dd>
      <dt>Impact</dt>
      <dd>{LEVEL_IMPACT[evaluation.conformity]}</dd>
    </dl>
  );
}
