import type { Level } from "../api/types";

const LEVEL_COUNT = 6;

export function LevelBadge({ level }: { level: Level }) {
  if (level === "STABILIZED") {
    return (
      <span className="level-badge level-badge--stabilized" data-level={level}>
        Stabilisée / Sortie du système
      </span>
    );
  }
  const rank = Number(level.replace("LEVEL_", ""));
  return (
    <span className="level-badge" data-level={level}>
      <span>Niveau {rank}</span>
      <span className="level-badge__steps" aria-hidden="true">
        {Array.from({ length: LEVEL_COUNT }, (_, index) => (
          <span
            key={index}
            className={
              index < rank
                ? "level-badge__step level-badge__step--done"
                : "level-badge__step"
            }
          />
        ))}
      </span>
    </span>
  );
}
