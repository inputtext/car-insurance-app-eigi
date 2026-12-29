# Eigi Car Insurance Comparison — Day 1

A local-first Day 1 foundation for the Team 3 car insurance comparison assignment.

## Day 1 scope

- Vehicle details form: model, year, fuel type, city, cover type, and add-ons.
- Required-field validation with accessible inline feedback.
- A shared, provider-neutral quote contract in `src/types/quote.ts`.
- Interactive 3D vehicle preview in the right-side panel.
- No live provider integrations, quote API, comparison results, or timeout simulation (these belong to later days).

## Run locally

This project uses Vite, React 18, TypeScript, React Three Fiber, Three.js, and CSS.

```bash
npm install
npm run dev
```

Open the local URL printed by Vite. The 3D car is procedurally built with Three.js geometry, so no separate model download or remote 3D asset is required.

## 3D vehicle preview controls

- Drag horizontally to rotate the vehicle.
- Drag vertically to adjust the viewing angle.
- Scroll to zoom in or out.
- Use the arrow keys while the viewer is focused.
- Select **Reset view** to restore the initial camera position.

The vehicle is an illustrative compact hatchback, not an exact Maruti Suzuki Swift VXi manufacturer model. The selected form values are shown alongside it.

## Default demo inputs

The form is prefilled for the assignment's starting scenario:

- Maruti Suzuki Swift VXi
- Current-year model default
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
  components/
    VehicleForm.tsx
    VehiclePreview.tsx
    Vehicle3DViewer.tsx
  types/
    quote.ts
  App.tsx
  main.tsx
  styles.css
index.html
package.json
tsconfig.json
vite.config.ts
```
