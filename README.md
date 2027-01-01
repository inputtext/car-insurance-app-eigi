# Eigi Car Insurance Comparison (Simulated)

Team 3 FDE intern assignment: enter car details once, compare quotes from three
fictional providers, and spot when a cheaper premium means less cover.
**Every quote is labelled "Simulated". Local demo only — no real providers,
customer data, or payments.** All money is ₹ (INR) throughout, including
Premium History.

Starting scenario: new Maruti Suzuki Swift VXi, petrol, Pune, comprehensive,
no add-ons → Aegis ₹13,650 (recommended, IDV ₹6,50,000) · Bharat Shield
₹9,116 (cheapest, but IDV ₹5,52,500 and ₹5,000 deductible) · Crest Mutual
₹15,925 (₹0 deductible). Bharat is ₹4,534 cheaper but covers ₹97,500 less.

## Architecture

```
Browser (React + Vite + TypeScript)
  Landing (coverage-score gauge) → Entry (form + 3D car catalog) → Compare
  src/lib/vehicleSchema.ts   Zod validation — quotes never generate on invalid input
  src/lib/quoteService.ts    asks all 3 providers in parallel, retry, failure modes
  src/providers/mockProviders.ts  adapters: each raw format → common Quote type
        │  HTTP (falls back to local mocks only if backend is down, e.g. hosted demo)
        ▼
Backend API (separate local server, zero dependencies)
  server/providers.mjs       POST /api/providers/{aegis|bharat|crest}/quotes
                             GET  /api/health
                             ?fail=bharat | ?fail=all  → deterministic 504 timeout
                             422 on invalid vehicle details
  Each provider replies in a deliberately different raw format
  (neat fields / short codes / nested) — see samples/.
```

Coverage Score: comprehensive base 74, +4 per available add-on (max 98).
Unavailable add-ons never raise it — own-damage add-ons don't count on
third-party-only cover (score stays 38).

Error handling: one provider failing keeps the other quotes visible with a
Retry button; all three failing shows a proper error with "Retry all".

## Setup

```bash
npm install
npm run server   # terminal 1 — backend API on http://localhost:8787
npm run dev      # terminal 2 — frontend (Vite prints the URL)
```

## Tests

```bash
npm test
```

Vitest, 9 tests, all passing: input validation (empty/invalid rejected),
coverage score (unavailable add-ons don't count), premium calculations
(blueprint prices + price moves with inputs), provider timeout + retry,
all-provider failure, and the backend API (health, quote, 422, 504).

## Sample responses & demo

- `samples/` — raw provider replies captured from the backend API.
- `DEMO.md` — timed 5-minute demo script.

## 3D model credits

### Selectable 3D cars

The entry preview offers six cars; selecting one updates the vehicle model,
year, and fuel type in the same form the quotes will use. Files in
`public/models/` are optimized (high-quality WebP textures up to 2048px +
meshopt geometry) from the supplied Sketchfab models:

- Maruti Suzuki Swift VXi — Casacade Models, CC BY 4.0
- 2025 BMW M4 GT3 EVO G82 — Ddiaz Design, CC BY-NC-SA 4.0
- 2021 BMW i4 M50 xDrive G26 — Ddiaz Design, CC BY-NC-SA 4.0
- 2016 BMW X5 M — Ddiaz Design, CC BY-NC-SA 4.0
- 2016 BMW X6 M — Ddiaz Design, CC BY-NC-SA 4.0
- BMW X7 M60i — KOElkast1007, Sketchfab Standard
