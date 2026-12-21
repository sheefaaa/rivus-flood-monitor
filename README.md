# Rivus

## Live demo

Visit the public demo at [rivus-flood-monitor.vercel.app](https://rivus-flood-monitor.vercel.app/). It is a prototype, not an official flood-warning service; see the data limitations below.

## Run locally

```powershell
npm install
npm run dev
```

Open http://localhost:3000. The dashboard attempts the GloFAS-based model feed first and falls back to visibly labeled simulated data if it is unavailable. A persistent warning explains that this prototype must not be used for emergency decisions.

## Checks

```powershell
npm test
npm run build
```

## GloFAS model feed

The server requests daily river discharge forecasts from the [Open-Meteo Global Flood API](https://open-meteo.com/en/docs/flood-api), which uses GloFAS data. No API key is needed for non-commercial use under Open-Meteo's [terms](https://open-meteo.com/en/terms); commercial use requires an appropriate API plan. The API response is cached for three hours.

This is modeled daily river discharge in m³/s, not observed water level in metres and not a Bangladesh government warning. The map shows the model grid coordinates returned by the provider, which may not represent the named river reach. The app deliberately hides danger classifications in this mode. The station names and requested coordinates remain illustrative; never use these estimates for emergency decisions.

Open-Meteo's free API is restricted to non-commercial use, subject to its usage limits and CC BY 4.0 attribution requirements. Commercial deployments must use an eligible plan.

## Optional Supabase feed

Run `supabase/schema.sql` in your Supabase project, then copy `.env.example` to `.env.local` and set `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`. The `predictions` table must contain every hour from 0 to 48 for each configured gauge before the dashboard reports complete feed coverage; missing readings are filled with simulated values and clearly marked. This feed is only used as fallback when GloFAS is unavailable.

## Request official FFWC API access

The official Bangladesh Flood Forecasting & Warning Centre (FFWC) site is [ffwc.gov.bd](https://ffwc.gov.bd/). Its API portal at [api.ffwc.gov.bd](https://api.ffwc.gov.bd/) describes real-time water levels, forecasts, warnings, and historical data. The portal says developer documentation is provided after registration; it does not publish a self-service API key or public endpoint documentation.

Request API registration and documentation through the portal or contact [api.support@bwdb.gov.bd](mailto:api.support@bwdb.gov.bd). Ask for the documented authentication method, station identifiers and coordinates, units, forecast horizon, update cadence, rate limits, and data-use terms. Do not copy credentials from the FFWC website's client-side code or commit API keys to this repository.

This project is **not yet connected to the FFWC API**. Once approved, integrate it through a server-side route using the official documentation and keep any credential in a server-only environment variable (never a `NEXT_PUBLIC_` variable). Until then, the dashboard remains a clearly labeled simulation.

## Not production-ready

Alert signup is intentionally disabled: the prototype does not collect phone numbers or send SMS. Before enabling it, implement verified phone ownership (OTP), explicit consent, rate limiting/abuse protection, secure server-side signup, and an SMS provider. Do not add a public insert policy for subscriptions. Replace all illustrative station metadata, thresholds, and model confidence with authoritative data, and validate the forecasting model and alerting workflow with the responsible agencies.
