"use client";

import { useEffect, useState } from "react";
import type { GlofasForecast } from "@/lib/glofas";

type Status = "loading" | "model" | "partial" | "offline";

export function useGlofasForecast() {
  const [forecast, setForecast] = useState<GlofasForecast | null>(null);
  const [status, setStatus] = useState<Status>("loading");

  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        const response = await fetch("/api/glofas", { cache: "no-store" });
        if (!response.ok) throw new Error(`GloFAS request failed with HTTP ${response.status}`);
        const data = (await response.json()) as GlofasForecast;
        if (!data || !Array.isArray(data.forecasts) || typeof data.fetchedAt !== "string") {
          throw new Error("GloFAS response did not match the expected format");
        }

        if (!active) return;
        setForecast(data);
        const complete = data.forecasts.every((gauge) =>
          gauge.series.length > 0 && gauge.series.every((point) => point.discharge !== null),
        );
        setStatus(complete ? "model" : "partial");
      } catch (error) {
        console.error("Unable to load GloFAS forecast", error);
        if (active) setStatus("offline");
      }
    };

    void load();
    const interval = window.setInterval(() => void load(), 3 * 60 * 60 * 1000);
    return () => {
      active = false;
      window.clearInterval(interval);
    };
  }, []);

  return { forecast, status };
}
