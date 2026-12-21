import { describe, expect, it } from "vitest";
import { evaluate } from "../../../src/domain/review/evaluate.js";

describe("evaluate", () => {
  describe("AT_LEAST", () => {
    it.each([80, 95])("is conform when %d >= 80", (measuredValue) => {
      expect(evaluate(measuredValue, 80, "AT_LEAST")).toEqual({
        measuredValue,
        threshold: 80,
        comparison: "AT_LEAST",
        deviationRate: 0,
        conformity: "CONFORM",
      });
    });

    it("is a minor deviation at exactly 20% below", () => {
      expect(evaluate(64, 80, "AT_LEAST")).toMatchObject({
        deviationRate: 0.2,
        conformity: "MINOR_DEVIATION",
      });
    });

    it("is a major deviation beyond 20% below", () => {
      expect(evaluate(60, 80, "AT_LEAST")).toMatchObject({
        deviationRate: 0.25,
        conformity: "MAJOR_DEVIATION",
      });
    });

    it("is a major deviation for a zero measure", () => {
      expect(evaluate(0, 80, "AT_LEAST")).toMatchObject({
        deviationRate: 1,
        conformity: "MAJOR_DEVIATION",
      });
    });
  });

  describe("AT_MOST", () => {
    it.each([0, 10])("is conform when %d <= 10", (measuredValue) => {
      expect(evaluate(measuredValue, 10, "AT_MOST")).toMatchObject({
        deviationRate: 0,
        conformity: "CONFORM",
      });
    });

    it("is a minor deviation at exactly 20% above", () => {
      expect(evaluate(12, 10, "AT_MOST")).toEqual({
        measuredValue: 12,
        threshold: 10,
        comparison: "AT_MOST",
        deviationRate: 0.2,
        conformity: "MINOR_DEVIATION",
      });
    });

    it("is a minor deviation just above the threshold", () => {
      expect(evaluate(11, 10, "AT_MOST")).toMatchObject({
        deviationRate: 0.1,
        conformity: "MINOR_DEVIATION",
      });
    });

    it("is a major deviation beyond 20% above", () => {
      expect(evaluate(13, 10, "AT_MOST")).toMatchObject({
        conformity: "MAJOR_DEVIATION",
      });
      expect(evaluate(13, 10, "AT_MOST").deviationRate).toBeCloseTo(0.3);
    });
  });
});
