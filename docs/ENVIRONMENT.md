# Environment Engine

## Files
- core/environment.ts: pure parsing/time/WMO helpers, EnvironmentState, bounded provider cache.
- app/api/environment/route.ts: GET, no-store browser response, process-local ten-minute provider cache.
- app/components/EnvironmentPanel.tsx: compact accessible weather disclosure, ten-minute polling/online recovery, minute-by-minute daylight updates, onChange callback.
- tests/environment.test.ts: six deterministic tests.

## Integration
`import EnvironmentPanel from './components/EnvironmentPanel'`; props `onChange?:(state:EnvironmentState)=>void`, `className?:string`. Core exports `EnvironmentState`, `TimePeriod`, `Weather`, `fallbackEnvironment`, `periodAt`, `createEnvironmentProvider`.
Use `state.timePeriod` (`dawn|day|sunset|night`) for lighting. Use `state.weather` (`clear|partly_cloudy|overcast|rain|snow|fog|thunderstorm|unknown`) for effects ONLY when `quality==='model' && !stale`. Do not display cached precipitation animations as real-time. Transition lighting in parent CSS; all visual overlays must pointer-events:none and honor reduced motion.
Sunrise/sunset/observedAt are ISO timestamps, not local string fragments. Shanghai formatting must be explicit. `isDay` is upstream model is_day; timePeriod is current time/solar-window calculation and may differ around twilight. `lighting` mirrors timePeriod.

## API and configuration
Official docs checked 2026-12-04: https://open-meteo.com/en/docs (HTTP200). Uses `/v1/forecast`, `current` variables requested by user, `daily=sunrise,sunset`, `timezone=Asia/Shanghai`, `timeformat=unixtime`, `forecast_days=2`, explicit Celsius/kmh/mm units. Unix times parsed as UTC epochs; do not add timezone offset to them. Query location defaults 18.3993,110.0142675. Optional server env LIBAO_WEATHER_LATITUDE / LIBAO_WEATHER_LONGITUDE; finite/range validated. No API key or model provider. Do not accept arbitrary client upstream URLs.
Source attribution: Weather data by Open-Meteo, link shown. Data is modeled nearby weather, not a local sensor and not every building's conditions. Review Open-Meteo usage/license limits before commercial/public production deployment; this implementation does not purchase a plan.

## Resilience
8-second upstream timeout; single-flight request coalescing and ten-minute success/failure cache per process. On refresh failure returns old data explicitly `quality:stale, stale:true`; on first failure values remain null, quality unavailable, source device-clock. Invalid payload and dates rejected. Observation age over90 minutes is stale even if freshly fetched. Client separately ages weather every minute, reconnect retries, and fetch timeouts12s. Multi-process deployment would require shared cache if rate limits demand it.
Fallback Shanghai device-clock day bands are explicitly estimates, not solar calculation or fetched sunrise/sunset. No rainbow, sunset quality prediction or synthetic weather events; specialEvent remains null.

## Verification
6/6 environment tests passed: parameters, parser/null, WMO, solar windows/fallback, cache/failure backoff, HTTP/timeout/empty failure and stale observation.
Live provider fetch succeeded at 2026-12-03T16:54:32.582Z, observedAt16:45Z, overcast24.3°C, quality=model, stale=false, nighttime. This is a one-time network proof, not permanent service guarantee.
Whole-project typecheck currently reports core/campus-map.ts(16,185) string not assignable to never (concurrent parent module, outside this task write scope); no environment-file diagnostics. No build, .next or preview-server operations performed. Browser interaction and panel rendering remain for parent integration verification.
