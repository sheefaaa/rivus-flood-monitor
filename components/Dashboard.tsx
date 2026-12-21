"use client";
import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { motion } from "framer-motion";
import { ChevronUp, Droplet, Pause, Play } from "lucide-react";
import { useFloodRealtime } from "@/hooks/useFloodRealtime";
import { useGlofasForecast } from "@/hooks/useGlofasForecast";
import { riskOf } from "@/lib/mockGauges";
import Panel from "./Panel";
import SubscribeModal from "./SubscribeModal";

const FloodMap = dynamic(() => import("./FloodMap"), { ssr: false });

export default function Dashboard() {
  const { gauges, status: feedStatus } = useFloodRealtime();
  const { forecast, status: glofasStatus } = useGlofasForecast();
  const [hour, setHour] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [selected, setSelected] = useState("kurigram");
  const [open, setOpen] = useState(false);
  const [modal, setModal] = useState(false);
  const current = gauges.find((g) => g.id === selected) ?? gauges[0];
  const currentForecast = forecast?.forecasts.find((g) => g.id === selected) ?? null;
  const usingGlofas = currentForecast !== null;
  const maxHour = usingGlofas ? Math.max(0, currentForecast.series.length - 1) : 48;
  const selectedHour = Math.min(hour, maxHour);
  const severe = gauges.filter((g) => riskOf(g.series[hour].stage, g.danger) === "severe").length;
  const fallbackStatus = feedStatus === "live"
    ? "Connected feed · thresholds unverified"
    : feedStatus === "partial"
      ? "Partial feed · missing readings are simulated"
      : feedStatus === "offline"
        ? "Offline · demo or last-loaded data"
        : "Demo · simulated data";
  const statusText = usingGlofas
    ? glofasStatus === "partial"
      ? "GloFAS model · some values unavailable"
      : "GloFAS model · daily river discharge"
    : glofasStatus === "loading"
      ? `Loading GloFAS · ${fallbackStatus}`
      : `GloFAS unavailable · ${fallbackStatus}`;

  useEffect(() => {
    if (!playing) return;
    const t = setInterval(() => setHour((h) => (h >= maxHour ? 0 : h + 1)), usingGlofas ? 1200 : 300);
    return () => clearInterval(t);
  }, [playing, maxHour, usingGlofas]);

  return (
    <main className="flex h-dvh flex-col">
      <header className="flex flex-wrap items-center gap-3 border-b border-slate-800 px-4 py-3">
        <motion.span animate={{ scale: [1, 1.18, 1] }} transition={{ repeat: Infinity, duration: 2 }}><Droplet className="text-cyan-500" /></motion.span>
        <h1 className="text-lg font-bold">Rivus</h1>
        <span className="flex items-center gap-2 text-xs text-slate-400">
          <span className={`h-2 w-2 rounded-full ${usingGlofas && glofasStatus === "model" ? "animate-pulse bg-emerald-500" : "bg-amber-500"}`} />{statusText}
        </span>
        {usingGlofas
          ? <span className="ml-auto rounded-full border border-slate-600 px-3 py-1 text-sm text-slate-300">No validated risk thresholds</span>
          : <motion.span key={severe} initial={{ scale: 1.3 }} animate={{ scale: 1 }} className="ml-auto rounded-full border border-red-500/50 bg-red-500/10 px-3 py-1 text-sm tabular-nums text-red-400">{severe} demo severe</motion.span>}
        <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.97 }} onClick={() => setModal(true)} className="rounded-lg bg-cyan-500 px-3 py-1.5 text-sm font-medium text-slate-950">Alert signup unavailable</motion.button>
      </header>

      <p role="note" className="border-b border-amber-500/30 bg-amber-500/10 px-4 py-2 text-sm text-amber-100">
        {usingGlofas
          ? <>GloFAS is a global model, not an official gauge reading or warning. Model grid selection may not represent the named river reach; risk thresholds are unavailable. Do not use for emergency decisions. Data: <a className="underline" href="https://open-meteo.com/en/docs/flood-api" target="_blank" rel="noreferrer">Open-Meteo Global Flood API</a> (GloFAS).</>
          : <>Prototype only: station metadata, danger levels, confidence, and simulated readings are illustrative. {glofasStatus !== "model" && "The model feed is unavailable; fallback data is shown."} Do not use for emergency decisions.</>}
      </p>

      <div className="relative flex min-h-0 flex-1 flex-col md:flex-row">
        <section className="relative min-h-0 flex-1">
          <FloodMap gauges={gauges} forecasts={forecast?.forecasts ?? null} hour={selectedHour} selected={selected} onSelect={(id) => { setSelected(id); setOpen(true); }} />
          <div className="glass absolute inset-x-3 bottom-6 z-[1000] mx-auto flex max-w-xl items-center gap-3 p-3">
            <button onClick={() => setPlaying(!playing)} aria-label={playing ? "Pause" : "Play"} className="rounded-full bg-cyan-500 p-2 text-slate-950">{playing ? <Pause size={18} /> : <Play size={18} />}</button>
            <input aria-label={usingGlofas ? "Forecast day" : "Forecast hour"} type="range" min={0} max={maxHour} value={selectedHour} onChange={(e) => { setPlaying(false); setHour(+e.target.value); }} className="flex-1 accent-cyan-500" />
            <span className="w-28 whitespace-nowrap text-right font-mono text-sm tabular-nums">
              {usingGlofas ? currentForecast.series[selectedHour]?.date ?? "No date" : `+${selectedHour}h`}
            </span>
          </div>
        </section>
        <aside className="border-slate-800 bg-[#111827] md:w-96 md:overflow-y-auto md:border-l">
          <button onClick={() => setOpen(!open)} aria-expanded={open} className="flex w-full justify-between p-3 text-sm md:hidden">{current.name} forecast <ChevronUp className={open ? "rotate-180" : ""} /></button>
          <div className={`${open ? "block max-h-[50dvh] overflow-y-auto" : "hidden"} md:block md:max-h-none`}><Panel g={current} hour={selectedHour} forecast={currentForecast} /></div>
        </aside>
      </div>

      {modal && <SubscribeModal onClose={() => setModal(false)} />}
    </main>
  );
}
