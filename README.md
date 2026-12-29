# Eigi Car Insurance Comparison — Day 1

A local-first foundation for the Team 3 car insurance comparison assignment.

## Day 1 scope

- Vehicle details form: model, year, fuel type, city, cover type, and add-ons.
- Required-field validation with accessible inline feedback.
- Shared provider-neutral quote contract in `src/types/quote.ts`.
- Interactive Suzuki Swift 3D preview in the right-side panel.
- No provider quote API, comparison results, or timeout simulation (those belong to later days).

## Run locally

This project uses Vite, React 18, TypeScript, React Three Fiber, Three.js, and CSS.

```bash
npm install
npm run dev
```

Open the local URL printed by Vite.

## Add the Suzuki Swift 3D asset

The viewer loads this local file:

```
public/models/suzuki_swift.glb
```

Download the optimized `suzuki_swift_optimized.glb` file from this chat, then run this from the project root in Windows PowerShell:

```powershell
New-Item -ItemType Directory -Force public\\models | Out-Null
Copy-Item "$HOME\\Downloads\\suzuki_swift_optimized.glb" "public\\models\\suzuki_swift.glb"
```

The viewer checks for the file at startup. If it is not present, the procedural hatchback remains as a fallback so the Day 1 form continues to work.

The optimized model is reduced from the original Sketchfab download for a compact preview while preserving the original part/material structure and embedded texture. The viewer fits the model to the panel automatically.

## 3D viewer controls

- Drag horizontally to rotate the vehicle.
- Drag vertically to adjust the viewing angle.
- Scroll to zoom.
- Focus the viewer and use the arrow keys.
- Select **Reset view** to restore the initial camera.
- The original fade-and-rise entrance transition is retained.

## 3D model attribution

**Suzuki Swift** by **Casacade Models**  
Source: https://sketchfab.com/3d-models/suzuki-swift-218c3c0c6afd4d0eb343bd50d8868fd0  
License: [Creative Commons Attribution 4.0 (CC BY 4.0)](https://creativecommons.org/licenses/by/4.0/)

The model represents a 2022 Suzuki Swift reference vehicle and may differ from the exact Swift VXi trim entered in the form. The model's creator, source, and license are also retained in the optimized GLB metadata.

## Default demo inputs

- Maruti Suzuki Swift VXi
- Current-year default (editable)
- Petrol
- Pune
- Comprehensive cover
- No add-ons

## Quote contract

The common `Quote` type is the canonical shape that mock provider adapters can map into on Day 2. All provider quotes in this training demo must be labelled **Simulated**.

## Branch: `feature/3d-swift-hero` — coverage landing redesign

Warm cream/peach landing in the "coverage score" style: side cards, a live
gauge that reacts to the form (comprehensive cover and add-ons raise the
score), and a dark quote-journey strip. Beneath it, the actual entry section
with the vehicle form and the interactive 3D Swift.

The optimized model is committed at `public/models/suzuki_swift.glb`
(~1.7 MB, simplified + meshopt-compressed from the 15.6 MB source), so no
manual copy step is needed. Model credit: Suzuki Swift by Casacade Models,
CC BY 4.0 (see `public/models/README.md`).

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
