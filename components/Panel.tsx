"use client";
import { motion } from "framer-motion";
import { Area, AreaChart, CartesianGrid, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { COLORS, Gauge, riskOf } from "@/lib/mockGauges";
import type { GlofasGauge } from "@/lib/glofas";

export default function Panel({ g, hour, forecast }: { g: Gauge; hour: number; forecast: GlofasGauge | null }) {
  if (forecast) {
    const point = forecast.series[hour];
    return (
      <div className="space-y-3 p-4">
        <div>
          <h2 className="text-xl font-semibold">{forecast.name} · modeled flow</h2>
          <p className="text-sm text-slate-400">{forecast.basin} basin, requested near {forecast.requestedLat.toFixed(2)}° N, {forecast.requestedLng.toFixed(2)}° E</p>
        </div>
        <div className="rounded-lg border border-amber-500/40 bg-amber-500/10 p-3 text-sm text-amber-100">
          Global model estimate, not a local gauge reading or official warning. The selected model grid may not represent this river reach.
        </div>
        <p className="font-mono text-3xl tabular-nums">
          {point?.discharge == null ? "No estimate" : `${point.discharge.toFixed(1)} m³/s`}
        </p>
        <p className="text-sm text-slate-400">{point?.date ?? "No forecast date"} · Daily river discharge</p>
        <p className="text-xs text-slate-500">
          Model grid center: {forecast.modelLat.toFixed(3)}° N, {forecast.modelLng.toFixed(3)}° E
        </p>
        <div className="h-56">
          <ResponsiveContainer>
            <AreaChart data={forecast.series} margin={{ left: -15, top: 8, right: 4 }}>
              <defs><linearGradient id="glofas-fill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#06b6d4" stopOpacity={0.55} /><stop offset="100%" stopColor="#06b6d4" stopOpacity={0} /></linearGradient></defs>
              <CartesianGrid stroke="#1e293b" vertical={false} />
              <XAxis dataKey="date" tickFormatter={(date) => String(date).slice(5)} fontSize={11} />
              <YAxis fontSize={11} />
              <Tooltip contentStyle={{ background: "#111827", border: "1px solid #1e293b" }} labelFormatter={(date) => String(date)}
                formatter={(value) => [value == null ? "No estimate" : `${Number(value).toFixed(1)} m³/s`, "Discharge"]} />
              <Area dataKey="discharge" type="monotone" stroke="#06b6d4" strokeWidth={2} fill="url(#glofas-fill)" connectNulls={false} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
    );
  }

  const risk = riskOf(g.series[hour].stage, g.danger);
  const color = COLORS[risk];
  return (
    <div className="space-y-3 p-4">
      <div>
        <h2 className="text-xl font-semibold">{g.name}</h2>
        <p className="text-sm text-slate-400">{g.basin} basin, {g.lat.toFixed(2)}° N, {g.lng.toFixed(2)}° E</p>
      </div>
      <motion.div key={g.id + risk} initial={{ scale: 0.85, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="inline-block rounded-full border px-3 py-1 text-sm" style={{ color, borderColor: color }}>
        {risk.toUpperCase()} risk, {g.confidence}% model confidence
      </motion.div>
      <p className="font-mono text-3xl tabular-nums">{g.series[hour].stage.toFixed(2)} m</p>
      <div className="h-56">
        <ResponsiveContainer>
          <AreaChart data={g.series} margin={{ left: -15, top: 8, right: 4 }}>
            <defs><linearGradient id="fill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#06b6d4" stopOpacity={0.55} /><stop offset="100%" stopColor="#06b6d4" stopOpacity={0} /></linearGradient></defs>
            <CartesianGrid stroke="#1e293b" vertical={false} />
            <XAxis dataKey="hour" ticks={[0, 12, 24, 36, 48]} tickFormatter={(h) => `+${h}h`} fontSize={11} />
            <YAxis fontSize={11} domain={[(min: number) => Math.floor(min - 0.5), (max: number) => Math.ceil(Math.max(max, g.danger) + 0.3)]} />
            <Tooltip contentStyle={{ background: "#111827", border: "1px solid #1e293b" }} labelFormatter={(h) => `+${h}h`}
              formatter={(v, _n, item) => [`${v} m, rain ${item.payload.rain} mm`, "Stage"]} />
            <ReferenceLine y={g.danger} stroke="#EF4444" strokeDasharray="6 4" label={{ value: "Danger", fill: "#EF4444", fontSize: 11, position: "insideTopLeft" }} />
            <ReferenceLine x={hour} stroke="#e2e8f0" />
            <Area dataKey="stage" type="monotone" stroke="#06b6d4" strokeWidth={2} fill="url(#fill)" />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
