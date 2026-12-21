import type { Card, Metric } from "../api/types";
import { LevelBadge } from "../components/LevelBadge";
import { MetricDisplay } from "../components/MetricDisplay";
import { TagList } from "../components/TagList";

interface CardListProps {
  cards: readonly Card[];
  metrics: readonly Metric[];
  onTagClick: (tag: string) => void;
}

export function formatReviewDate(date: string | null | undefined): string {
  if (!date) {
    return "Jamais revue";
  }
  const [year, month, day] = date.split("-");
  return `Dernière revue : ${day}/${month}/${year}`;
}

export function CardList({ cards, metrics, onTagClick }: CardListProps) {
  if (cards.length === 0) {
    return <p className="banner">Aucune fiche</p>;
  }
  return (
    <ul className="card-list" aria-label="Fiches">
      {cards.map((card) => {
        const metric = metrics.find(
          (candidate) => candidate.code === card.metric,
        );
        return (
          <li key={card.id} className="card-list__item">
            <div className="card-list__header">
              <strong>{card.module}</strong>
              <LevelBadge level={card.level} />
            </div>
            {metric && (
              <MetricDisplay metric={metric} threshold={card.threshold} />
            )}
            <span className="card-list__date">
              {formatReviewDate(card.lastReviewDate)}
            </span>
            <TagList tags={card.tags} onTagClick={onTagClick} />
          </li>
        );
      })}
    </ul>
  );
}
