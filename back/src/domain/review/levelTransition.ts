import type { Level } from "../card/Level.js";
import type { Conformity } from "./evaluate.js";

export const LEVEL_PROGRESSION: readonly Level[] = [
  "LEVEL_1",
  "LEVEL_2",
  "LEVEL_3",
  "LEVEL_4",
  "LEVEL_5",
  "LEVEL_6",
  "STABILIZED",
];

export function nextLevel(
  level: Level,
  conformity: Conformity,
  forceConformity: boolean,
): Level {
  const rank = LEVEL_PROGRESSION.indexOf(level);
  if (conformity === "CONFORM" || forceConformity) {
    return (
      LEVEL_PROGRESSION[Math.min(rank + 1, LEVEL_PROGRESSION.length - 1)] ??
      level
    );
  }
  if (conformity === "MINOR_DEVIATION") {
    return LEVEL_PROGRESSION[Math.max(rank - 1, 0)] ?? level;
  }
  return "LEVEL_1";
}
