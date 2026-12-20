import { describe, expect, it } from "vitest";
import { InvalidCardError } from "../../../src/domain/card/InvalidCardError.js";
import { Threshold } from "../../../src/domain/card/Threshold.js";

describe("Threshold", () => {
  it.each([0.1, 10])("accepts the positive value %d", (value) => {
    expect(Threshold.from(value).value).toBe(value);
  });

  it.each([0, -1, Number.NaN, Number.POSITIVE_INFINITY])(
    "rejects %d",
    (value) => {
      expect(() => Threshold.from(value)).toThrow(InvalidCardError);
    },
  );
});
