import { mockGauges } from "@/lib/mockGauges";
import { parseGlofasPayload } from "@/lib/glofas";

export const dynamic = "force-dynamic";

export async function GET() {
  const url = new URL("https://flood-api.open-meteo.com/v1/flood");
  url.searchParams.set("latitude", mockGauges.map((gauge) => gauge.lat).join(","));
  url.searchParams.set("longitude", mockGauges.map((gauge) => gauge.lng).join(","));
  url.searchParams.set("daily", "river_discharge");
  url.searchParams.set("forecast_days", "7");
  url.searchParams.set("timezone", "Asia/Dhaka");

  try {
    const response = await fetch(url, {
      next: { revalidate: 10800 },
      signal: AbortSignal.timeout(15000),
    });
    if (!response.ok) {
      console.error(`GloFAS API returned HTTP ${response.status}`);
      return Response.json({ error: "GloFAS data is currently unavailable." }, { status: 502 });
    }

    const forecasts = parseGlofasPayload(await response.json(), mockGauges);
    if (!forecasts) {
      console.error("GloFAS API returned an invalid forecast payload");
      return Response.json({ error: "GloFAS returned invalid forecast data." }, { status: 502 });
    }

    return Response.json({ fetchedAt: new Date().toISOString(), forecasts });
  } catch (error) {
    console.error("Failed to retrieve GloFAS forecast", error);
    return Response.json({ error: "GloFAS data is currently unavailable." }, { status: 502 });
  }
}
