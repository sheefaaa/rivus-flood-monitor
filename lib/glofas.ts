import type { Gauge } from "@/lib/mockGauges";

export type GlofasPoint = {
  date: string;
  discharge: number | null;
};

export type GlofasGauge = {
  id: string;
  name: string;
  basin: string;
  requestedLat: number;
  requestedLng: number;
  modelLat: number;
  modelLng: number;
  series: GlofasPoint[];
};

export type GlofasForecast = {
  fetchedAt: string;
  forecasts: GlofasGauge[];
};

type UpstreamLocation = {
  latitude: number;
  longitude: number;
  daily: {
    time: string[];
    river_discharge: Array<number | null>;
  };
};

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null;

export function parseGlofasPayload(
  payload: unknown,
  gauges: readonly Gauge[],
): GlofasGauge[] | null {
  if (!Array.isArray(payload) || payload.length !== gauges.length) return null;

  const locations: UpstreamLocation[] = [];
  for (const item of payload) {
    if (!isRecord(item) || !isRecord(item.daily)) return null;
    const { latitude, longitude, daily } = item;
    const times = daily.time;
    const values = daily.river_discharge;
    if (
      typeof latitude !== "number" ||
      !Number.isFinite(latitude) ||
      typeof longitude !== "number" ||
      !Number.isFinite(longitude) ||
      !Array.isArray(times) ||
      !Array.isArray(values) ||
      times.length === 0 ||
      times.length !== values.length
    ) {
      return null;
    }

    const series: UpstreamLocation["daily"]["river_discharge"] = [];
    for (let index = 0; index < times.length; index += 1) {
      if (
        typeof times[index] !== "string" ||
        !/^\d{4}-\d{2}-\d{2}$/.test(times[index]) ||
        (values[index] !== null &&
          (typeof values[index] !== "number" ||
            !Number.isFinite(values[index]) ||
            values[index] < 0))
      ) {
        return null;
      }
      series.push(values[index] as number | null);
    }

    locations.push({
      latitude,
      longitude,
      daily: { time: times as string[], river_discharge: series },
    });
  }

  return gauges.map((gauge, index) => {
    const location = locations[index];
    return {
      id: gauge.id,
      name: gauge.name,
      basin: gauge.basin,
      requestedLat: gauge.lat,
      requestedLng: gauge.lng,
      modelLat: location.latitude,
      modelLng: location.longitude,
      series: location.daily.time.map((date, pointIndex) => ({
        date,
        discharge: location.daily.river_discharge[pointIndex],
      })),
    };
  });
}
