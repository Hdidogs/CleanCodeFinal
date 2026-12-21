import type { Metric } from "../metric/Metric.js";
import { findMetricByCode } from "../metric/metricCatalog.js";
import { InvalidCardError } from "./InvalidCardError.js";
import type { Level } from "./Level.js";
import { ModulePath } from "./ModulePath.js";
import { Tags } from "./Tags.js";
import { Threshold } from "./Threshold.js";

export interface NewCard {
  readonly id: string;
  readonly ownerId: string;
  readonly module: string;
  readonly metricCode: string;
  readonly threshold: number;
  readonly tags: readonly string[];
}

export interface StoredCard extends NewCard {
  readonly level: Level;
  readonly lastReviewDate: string | null;
}

export class Card {
  private constructor(
    readonly id: string,
    readonly ownerId: string,
    readonly module: ModulePath,
    readonly metric: Metric,
    readonly threshold: Threshold,
    readonly tags: Tags,
    readonly level: Level,
    readonly lastReviewDate: string | null,
  ) {}

  static create(newCard: NewCard): Card {
    return new Card(
      newCard.id,
      newCard.ownerId,
      ModulePath.from(newCard.module),
      requireMetric(newCard.metricCode),
      Threshold.from(newCard.threshold),
      Tags.from(newCard.tags),
      "LEVEL_1",
      null,
    );
  }

  static restore(storedCard: StoredCard): Card {
    return new Card(
      storedCard.id,
      storedCard.ownerId,
      ModulePath.from(storedCard.module),
      requireMetric(storedCard.metricCode),
      Threshold.from(storedCard.threshold),
      Tags.from(storedCard.tags),
      storedCard.level,
      storedCard.lastReviewDate,
    );
  }

  reviewed(level: Level, reviewDate: string): Card {
    return new Card(
      this.id,
      this.ownerId,
      this.module,
      this.metric,
      this.threshold,
      this.tags,
      level,
      reviewDate,
    );
  }
}

function requireMetric(code: string): Metric {
  const metric = findMetricByCode(code);
  if (metric === undefined) {
    throw new InvalidCardError(`La métrique « ${code} » est inconnue.`);
  }
  return metric;
}
