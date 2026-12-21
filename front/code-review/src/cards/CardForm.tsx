import { type FormEvent, useState } from "react";
import { createCard } from "../api/cardApi";
import { errorMessage } from "../api/client";
import type { Card, Metric, MetricCode } from "../api/types";
import { COMPARISON_SYMBOLS } from "../components/MetricDisplay";
import { useToast } from "../notifications/ToastProvider";
import { TagInput } from "./TagInput";

interface CardFormProps {
  metrics: readonly Metric[];
  onCreated: (card: Card) => void;
}

export function validateCard(module: string, threshold: string): string[] {
  const errors: string[] = [];
  if (module.trim() === "") {
    errors.push("Le module ne doit pas être vide.");
  }
  const value = Number(threshold);
  if (threshold.trim() === "" || !Number.isFinite(value) || value <= 0) {
    errors.push("Le seuil doit être un nombre strictement positif.");
  }
  return errors;
}

export function CardForm({ metrics, onCreated }: CardFormProps) {
  const { notifyError, notifySuccess } = useToast();
  const [module, setModule] = useState("");
  const [metricCode, setMetricCode] = useState<MetricCode | "">("");
  const [threshold, setThreshold] = useState("");
  const [tags, setTags] = useState<string[]>([]);
  const [errors, setErrors] = useState<string[]>([]);
  const [pending, setPending] = useState(false);

  const metric =
    metrics.find((candidate) => candidate.code === metricCode) ?? metrics[0];

  async function submit(event: FormEvent) {
    event.preventDefault();
    const validationErrors = validateCard(module, threshold);
    setErrors(validationErrors);
    if (validationErrors.length > 0 || metric === undefined) {
      return;
    }
    setPending(true);
    try {
      const card = await createCard({
        module: module.trim(),
        metric: metric.code,
        threshold: Number(threshold),
        tags,
      });
      setModule("");
      setThreshold("");
      setTags([]);
      notifySuccess("Fiche créée.");
      onCreated(card);
    } catch (error) {
      notifyError(errorMessage(error));
    } finally {
      setPending(false);
    }
  }

  return (
    <form
      className="card-form"
      aria-label="Nouvelle fiche"
      noValidate
      onSubmit={(event) => void submit(event)}
    >
      <h2>Nouvelle fiche</h2>
      <label>
        Module
        <input
          value={module}
          placeholder="src/order/OrderService.ts"
          onChange={(event) => setModule(event.target.value)}
        />
      </label>
      <label>
        Métrique
        <select
          value={metric?.code ?? ""}
          onChange={(event) => setMetricCode(event.target.value as MetricCode)}
        >
          {metrics.map((candidate) => (
            <option key={candidate.code} value={candidate.code}>
              {candidate.label}
            </option>
          ))}
        </select>
      </label>
      <label>
        Seuil
        <span className="card-form__threshold">
          {metric && (
            <span aria-label="Règle">
              mesure {COMPARISON_SYMBOLS[metric.comparison]} seuil
            </span>
          )}
          <input
            type="number"
            min="0"
            step="any"
            value={threshold}
            onChange={(event) => setThreshold(event.target.value)}
          />
          {metric && metric.unit !== "" && (
            <span aria-label="Unité">{metric.unit}</span>
          )}
        </span>
      </label>
      <div className="card-form__tags">
        Tags
        <TagInput tags={tags} onChange={setTags} />
      </div>
      {errors.length > 0 && (
        <ul className="form-errors">
          {errors.map((error) => (
            <li key={error}>{error}</li>
          ))}
        </ul>
      )}
      <button type="submit" disabled={pending || metric === undefined}>
        Créer la fiche
      </button>
    </form>
  );
}
