import { expect, it } from "vitest";
import { ListMetrics } from "../../../src/application/metric/ListMetrics.js";
import { METRIC_CATALOG } from "../../../src/domain/metric/metricCatalog.js";

it("lists every metric of the catalog", () => {
  expect(new ListMetrics().execute()).toEqual(METRIC_CATALOG);
});
