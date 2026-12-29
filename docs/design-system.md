# Eigi UI foundation — Phase 1

Phase 1 completes the shared visual language and reusable interaction primitives for Eigi without replacing the existing CSS-based architecture or changing the product journey.

## Design direction

- Warm, editorial neutral surfaces with restrained orange as the primary action accent.
- Manrope typography with a deliberate scale for display, headings, body copy and metadata.
- Controlled geometry: 8 / 12 / 18 / 24 px radii.
- Soft, consistent elevation; borders remain visible in both themes.
- Dark mode uses near-black surfaces, warm text and amber actions.
- Motion is purposeful, brief and respects `prefers-reduced-motion`.

## Semantic tokens

Tokens live in `src/styles/design-system.css`.

- Surfaces: `--eigi-canvas`, `--eigi-surface`, `--eigi-surface-raised`, `--eigi-surface-muted`
- Text: `--eigi-ink`, `--eigi-ink-soft`, `--eigi-muted`
- Typography: `--eigi-font-sans`, `--eigi-text-*`, `--eigi-leading-*`, `--eigi-weight-*`
- Actions: `--eigi-accent`, `--eigi-action-bg`, `--eigi-action-fg`
- Status: `--eigi-success`, `--eigi-warning`, `--eigi-danger`, `--eigi-info`
- Geometry: `--eigi-radius-*`, `--eigi-space-*`
- Elevation and motion: `--eigi-shadow-*`, `--eigi-motion-*`, `--eigi-ease-standard`

The existing theme switch sets `html[data-theme]`. Semantic token overrides cover the landing, navigation, form, vehicle preview, analytics strip, detail dialog and component showcase in both themes.

## Shared UI primitives

Import from `src/components/ui`:

- `Button`: primary, secondary, outline, ghost and danger variants; small, medium, large and icon sizes.
- `Badge`: neutral, success, warning, danger and info tones, with optional status dot.
- `Card`: shared surface wrapper for div, section or article semantics.
- `TextInput` / `SelectInput`: reusable native form controls with styled focus, disabled and invalid states.
- `Tooltip`: keyboard-focusable hint for short, non-interactive help text.
- `Tabs`: controlled tabs with roving focus, arrow-key navigation, Home and End support.
- `Dialog`: labelled modal with Escape-to-close, focus entry, Tab focus containment, backdrop dismissal and focus restoration.
- `Icon`: compact inline SVG set with consistent stroke width.

These CSS-first primitives follow the relevant ARIA interaction patterns. No Tailwind migration or additional component runtime is introduced in Phase 1. The code is structured so specific Radix primitives or a larger icon package can be adopted later without redesigning application components.

## Application integration

The shared primitives are used in the application header, simulated-state and page badges, main workspace, vehicle form controls, vehicle/model status, landing summary cards, detail dialog, premium-history tabs, model selector and 3D viewer controls.

The theme layer also covers the real application class names in both light and dark mode. It does not change quote logic, vehicle data or the simulated nature of the training project.

## Component showcase

Run the app and visit `/design-system` to inspect:

- Semantic colour swatches and typography scale.
- Button variants and disabled state.
- Badge tones and status dots.
- Input, select, invalid and disabled states.
- Card surfaces and elevations.
- Tooltip and icon examples.
- Live light/dark theme switching and sample interactions.

A link to the showcase is also available in the application footer.

## Usage guidance

- Use one primary action per visual region.
- Use status badges only for meaningful states.
- Keep visible labels; placeholders are examples, not labels.
- Put validation errors next to their fields and preserve entered values.
- Keep keyboard focus visible and respect `prefers-reduced-motion`.
- Do not put critical guidance exclusively in a tooltip.
- Use a dialog for interactive or longer content.
- Keep existing app-specific classes where appropriate; shared primitives can be adopted incrementally.
