# Eigi Car Insurance Comparison — Day 1

A local-first Day 1 foundation for the Team 3 car insurance comparison assignment.

## Day 1 scope

- Vehicle details form: model, year, fuel type, city, cover type, and add-ons.
- Required-field validation with accessible inline feedback.
- A shared, provider-neutral quote contract in `src/types/quote.ts`.
- No live provider integrations, quote API, comparison results, or timeout simulation (these belong to later days).

## Run locally

This project uses Vite, React, TypeScript, and plain CSS.

```bash
npm install
npm run dev
```

Open the local URL printed by Vite.

## Default demo inputs

The form is prefilled for the assignment's starting scenario:

- Maruti Suzuki Swift VXi
- 2026 model year
- Petrol
- Pune
- Comprehensive cover
- No add-ons

The year can be changed to match the actual purchase/model year during the demo.

## Quote contract

The common `Quote` type is the canonical shape that mock provider adapters can map into on Day 2. All sample/placeholder quote data must be labelled **Simulated** in later UI.

## Project structure

```
src/
  components/VehicleForm.tsx
  types/quote.ts
  App.tsx
  main.tsx
  styles.css
index.html
package.json
tsconfig.json
vite.config.ts
```
