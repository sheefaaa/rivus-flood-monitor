import assert from "node:assert/strict";
import test from "node:test";
import { hasCompleteForecastCoverage } from "../lib/forecastCoverage";

const gauges = [
  { id: "north", series: [{ hour: 0 }, { hour: 1 }] },
  { id: "south", series: [{ hour: 0 }] },
];

test("requires every forecast hour for every gauge", () => {
  assert.equal(
    hasCompleteForecastCoverage(gauges, [
      { gauge_id: "north", hour: 0 },
      { gauge_id: "north", hour: 1 },
      { gauge_id: "south", hour: 0 },
    ]),
    true,
  );
});

test("reports incomplete coverage when any gauge-hour reading is missing", () => {
  assert.equal(
    hasCompleteForecastCoverage(gauges, [
      { gauge_id: "north", hour: 0 },
      { gauge_id: "south", hour: 0 },
    ]),
    false,
  );
});
