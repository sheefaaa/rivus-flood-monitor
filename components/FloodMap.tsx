"use client";
import L from "leaflet";
import { MapContainer, TileLayer, Marker, Tooltip } from "react-leaflet";
import { COLORS, Gauge, riskOf } from "@/lib/mockGauges";
import type { GlofasGauge } from "@/lib/glofas";

const BANGLADESH_BOUNDS = L.latLngBounds([20.5, 87.8], [26.8, 92.8]);
const MAP_BOUNDS = L.latLngBounds([18.5, 86.0], [29.0, 94.7]);

const pin = (color: string, severe: boolean, active: boolean) => L.divIcon({
  className: "", iconSize: [22, 22], iconAnchor: [11, 11],
  html: `${severe ? `<span class="absolute inset-0 rounded-full animate-ping" style="background:${color}"></span>` : ""}<span class="absolute inset-[3px] rounded-full border-2 ${active ? "border-white" : "border-slate-900"}" style="background:${color};box-shadow:0 0 14px ${color}"></span>`,
});

export default function FloodMap({ gauges, hour, selected, onSelect, forecasts }: {
  gauges: Gauge[];
  hour: number;
  selected: string;
  onSelect: (id: string) => void;
  forecasts: GlofasGauge[] | null;
}) {
  return (
    <MapContainer bounds={BANGLADESH_BOUNDS} boundsOptions={{ padding: [18, 18] }} minZoom={5} maxZoom={13} maxBounds={MAP_BOUNDS} maxBoundsViscosity={0.75} zoomControl={false} className="h-full w-full">
      <TileLayer
        url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        maxZoom={19}
      />
      {forecasts ? forecasts.map((g) => {
        const point = g.series[hour];
        return (
          <Marker key={g.id} position={[g.modelLat, g.modelLng]} title={`${g.name} model grid`} icon={pin("#06b6d4", false, g.id === selected)} eventHandlers={{ click: () => onSelect(g.id) }}>
            <Tooltip direction="top" offset={[0, -10]}>
              <b>{g.name} · GloFAS model grid</b>
              <div className="tabular-nums">{point?.discharge == null ? "No model estimate" : `${point.discharge.toFixed(1)} m³/s`}</div>
              <div>Grid center {g.modelLat.toFixed(3)}°, {g.modelLng.toFixed(3)}°</div>
            </Tooltip>
          </Marker>
        );
      }) : gauges.map((g) => {
        const now = g.series[hour].stage;
        const risk = riskOf(now, g.danger);
        const trend = g.series[Math.min(48, hour + 24)].stage - now;
        return (
          <Marker key={g.id} position={[g.lat, g.lng]} title={g.name} icon={pin(COLORS[risk], risk === "severe", g.id === selected)} eventHandlers={{ click: () => onSelect(g.id) }}>
            <Tooltip direction="top" offset={[0, -10]}>
              <b>{g.name}</b>
              <div className="tabular-nums">{now.toFixed(2)} m / danger {g.danger.toFixed(2)} m</div>
              <div style={{ color: COLORS[risk] }}>{risk}, {trend >= 0 ? "+" : ""}{trend.toFixed(2)} m over next 24h{hour > 24 ? " (to +48h)" : ""}</div>
            </Tooltip>
          </Marker>
        );
      })}
    </MapContainer>
  );
}
