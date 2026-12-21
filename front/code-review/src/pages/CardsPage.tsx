import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router";
import { listCards } from "../api/cardApi";
import { errorMessage } from "../api/client";
import { getMetrics } from "../api/metricApi";
import type { Card, Metric } from "../api/types";
import { CardForm } from "../cards/CardForm";
import { CardList } from "../cards/CardList";
import { TagFilter } from "../cards/TagFilter";
import { useToast } from "../notifications/ToastProvider";

export function CardsPage() {
  const { notifyError } = useToast();
  const [metrics, setMetrics] = useState<Metric[]>([]);
  const [allCards, setAllCards] = useState<Card[]>([]);
  const [cards, setCards] = useState<Card[]>([]);
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [version, setVersion] = useState(0);

  useEffect(() => {
    getMetrics()
      .then(setMetrics)
      .catch((error: unknown) => notifyError(errorMessage(error)));
  }, [notifyError]);

  useEffect(() => {
    let active = true;
    Promise.all([
      listCards(),
      selectedTags.length > 0 ? listCards(selectedTags) : null,
    ])
      .then(([all, filtered]) => {
        if (active) {
          setAllCards(all);
          setCards(filtered ?? all);
        }
      })
      .catch((error: unknown) => {
        if (active) {
          notifyError(errorMessage(error));
        }
      });
    return () => {
      active = false;
    };
  }, [selectedTags, version, notifyError]);

  const availableTags = useMemo(
    () => [...new Set(allCards.flatMap((card) => card.tags ?? []))].sort(),
    [allCards],
  );

  function selectTag(tag: string) {
    if (!selectedTags.includes(tag)) {
      setSelectedTags([...selectedTags, tag]);
    }
  }

  return (
    <section className="cards-page">
      <div className="cards-page__header">
        <h1>Catalogue des fiches</h1>
        <Link className="primary-action" to="/review-sessions">
          Démarrer la session du jour
        </Link>
      </div>
      <CardForm
        metrics={metrics}
        onCreated={() => setVersion((current) => current + 1)}
      />
      <TagFilter
        availableTags={availableTags}
        selectedTags={selectedTags}
        onChange={setSelectedTags}
      />
      <CardList cards={cards} metrics={metrics} onTagClick={selectTag} />
    </section>
  );
}
