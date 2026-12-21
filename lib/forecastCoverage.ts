export type CoverageGauge = {
  id: string;
  series: readonly { hour: number }[];
};

export type CoverageRow = {
  gauge_id: string;
  hour: number;
};

export function hasCompleteForecastCoverage(
  gauges: readonly CoverageGauge[],
  rows: readonly CoverageRow[],
): boolean {
  const available = new Set(rows.map((row) => `${row.gauge_id}:${row.hour}`));
  return gauges.every((gauge) =>
    gauge.series.every((point) => available.has(`${gauge.id}:${point.hour}`)),
  );
}
