"use client";
import { useEffect, useState } from "react";
import { createClient } from "@supabase/supabase-js";
import { mockGauges, Gauge } from "@/lib/mockGauges";
import { hasCompleteForecastCoverage } from "@/lib/forecastCoverage";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
export const supabase = url && key ? createClient(url, key) : null;
type Row = { gauge_id: string; hour: number; stage_m: number; rain_mm: number };
type Status = "demo" | "connecting" | "live" | "partial" | "offline";

const merge = (gauges: Gauge[], rows: Map<string, Row>) => gauges.map((g) => ({
  ...g,
  series: g.series.map((p) => {
    const r = rows.get(`${g.id}:${p.hour}`);
    return r ? { hour: p.hour, stage: Number(r.stage_m), rain: Number(r.rain_mm) } : p;
  }),
}));

export function useFloodRealtime() {
  const [gauges, setGauges] = useState(mockGauges);
  const [status, setStatus] = useState<Status>(supabase ? "connecting" : "demo");
  useEffect(() => {
    if (!supabase) return;
    const load = async () => {
      const { data, error } = await supabase.from("predictions").select("*");
      if (error || !data?.length) {
        setStatus("offline");
        return;
      }

      const knownGaugeIds = new Set(mockGauges.map((g) => g.id));
      const rows = (data as Row[]).filter((row) =>
        knownGaugeIds.has(row.gauge_id) &&
        Number.isInteger(row.hour) &&
        row.hour >= 0 &&
        row.hour <= 48 &&
        Number.isFinite(Number(row.stage_m)) &&
        Number.isFinite(Number(row.rain_mm)),
      );
      if (!rows.length) {
        setStatus("offline");
        return;
      }

      const rowByGaugeHour = new Map(rows.map((row) => [`${row.gauge_id}:${row.hour}`, row]));
      const complete = hasCompleteForecastCoverage(mockGauges, rows);
      setGauges((g) => merge(g, rowByGaugeHour));
      setStatus(complete ? "live" : "partial");
    };
    const channel = supabase.channel("predictions")
      .on("postgres_changes", { event: "*", schema: "public", table: "predictions" }, load)
      .subscribe((s) => (s === "SUBSCRIBED" ? load() : setStatus("offline")));
    return () => { supabase.removeChannel(channel); };
  }, []);
  return { gauges, status };
}
