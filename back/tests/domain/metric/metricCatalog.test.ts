import { describe, expect, it } from "vitest";
import {
  findMetricByCode,
  METRIC_CATALOG,
} from "../../../src/domain/metric/metricCatalog.js";

describe("Metric catalog", () => {
  it.each([
    { code: "TEST_COVERAGE", unit: "%", comparison: "AT_LEAST" },
    { code: "CYCLOMATIC_COMPLEXITY", unit: "", comparison: "AT_MOST" },
    { code: "FUNCTION_LENGTH", unit: "lignes", comparison: "AT_MOST" },
    { code: "PARAMETER_COUNT", unit: "", comparison: "AT_MOST" },
    { code: "DUPLICATION_RATE", unit: "%", comparison: "AT_MOST" },
  ])("defines $code as $comparison with unit '$unit'", (expectedMetric) => {
    expect(findMetricByCode(expectedMetric.code)).toMatchObject(expectedMetric);
  });

  it("identifies each metric by a unique code", () => {
    const uniqueCodes = new Set(METRIC_CATALOG.map(({ code }) => code));

    expect(uniqueCodes.size).toBe(METRIC_CATALOG.length);
  });

  it("gives every metric a label", () => {
    expect(METRIC_CATALOG.every(({ label }) => label.length > 0)).toBe(true);
  });

  it("finds nothing for an unknown code", () => {
    expect(findMetricByCode("UNKNOWN_METRIC")).toBeUndefined();
  });
});
