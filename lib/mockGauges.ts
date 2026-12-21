export type Point = { hour: number; stage: number; rain: number };
export type Gauge = { id: string; name: string; basin: string; lat: number; lng: number; danger: number; confidence: number; series: Point[] };
export type Risk = "safe" | "warning" | "severe";
export const COLORS: Record<Risk, string> = { safe: "#10B981", warning: "#F59E0B", severe: "#EF4444" };
export const riskOf = (stage: number, danger: number): Risk =>
  stage >= danger ? "severe" : stage >= danger - 0.5 ? "warning" : "safe";

// Simulated flood wave. All values are illustrative, not observations.
const make = (id: string, name: string, basin: string, lat: number, lng: number, danger: number,
  base: number, amp: number, peak: number, confidence: number): Gauge => ({
  id, name, basin, lat, lng, danger, confidence,
  series: Array.from({ length: 49 }, (_, hour) => ({
    hour,
    stage: +(base + amp * Math.exp(-(((hour - peak) / 14) ** 2))).toFixed(2),
    rain: +(2 + 28 * Math.exp(-(((hour - peak + 10) / 8) ** 2))).toFixed(1),
  })),
});

export const mockGauges: Gauge[] = [
  make("kurigram", "Kurigram", "Dharla", 25.81, 89.65, 26.5, 25.6, 1.5, 12, 91),
  make("chilmari", "Chilmari", "Brahmaputra", 25.57, 89.69, 23.7, 22.6, 1.6, 17, 89),
  make("bahadurabad", "Bahadurabad", "Jamuna", 25.15, 89.70, 19.5, 18.3, 1.7, 23, 87),
  make("sirajganj", "Sirajganj", "Jamuna", 24.47, 89.72, 13.4, 11.9, 1.7, 31, 83),
  make("aricha", "Aricha", "Jamuna", 23.85, 89.78, 9.4, 7.8, 1.5, 38, 79),
  make("sylhet", "Sylhet", "Surma", 24.89, 91.87, 10.8, 10.0, 0.6, 20, 81),
];
