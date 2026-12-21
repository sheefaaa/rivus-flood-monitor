import assert from "node:assert/strict";
import test from "node:test";
import { mockGauges } from "../lib/mockGauges";
import { parseGlofasPayload } from "../lib/glofas";

const samplePayload = mockGauges.map((gauge, index) => ({
  latitude: gauge.lat + 0.01,
  longitude: gauge.lng - 0.01,
  daily: {
    time: ["2026-12-22", "2026-12-23"],
    river_discharge: [100 + index, 110 + index],
  },
}));

test("maps the provider grid and daily discharge to the configured locations", () => {
  const parsed = parseGlofasPayload(samplePayload, mockGauges);

  assert.ok(parsed);
  assert.equal(parsed.length, mockGauges.length);
  assert.equal(parsed[0].id, mockGauges[0].id);
  assert.equal(parsed[0].modelLat, mockGauges[0].lat + 0.01);
  assert.deepEqual(parsed[0].series, [
    { date: "2026-12-22", discharge: 100 },
    { date: "2026-12-23", discharge: 110 },
  ]);
});

test("rejects incomplete or invalid provider responses", () => {
  assert.equal(parseGlofasPayload(samplePayload.slice(1), mockGauges), null);

  const invalid = samplePayload.map((location, index) =>
    index === 0
      ? { ...location, daily: { ...location.daily, river_discharge: [-1, 110] } }
      : location,
  );
  assert.equal(parseGlofasPayload(invalid, mockGauges), null);
});
