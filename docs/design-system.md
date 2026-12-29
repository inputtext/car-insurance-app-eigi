# Eigi UI foundation

Phase 1 establishes the shared design language for Eigi without changing the product journey or moving the application to Tailwind.

## Design direction

- Warm neutral surfaces with restrained orange as the action accent.
- Manrope typography and clear, compact information hierarchy.
- Rounded but controlled geometry: 8 / 12 / 18 / 24 px radii.
- Soft elevation for cards; borders remain visible in both themes.
- Dark mode uses near-black surfaces with warm amber actions.
- Motion is short and purposeful; reduced-motion preferences remain respected.

## Semantic tokens

Tokens live in `src/styles/design-system.css`. Components should use semantic values instead of introducing one-off colours.

- Surface: `--eigi-canvas`, `--eigi-surface`, `--eigi-surface-raised`, `--eigi-surface-muted`
- Text: `--eigi-ink`, `--eigi-ink-soft`, `--eigi-muted`, plus the `--eigi-font-*`, `--eigi-text-*`, `--eigi-leading-*` and `--eigi-weight-*` type tokens
- Border and action: `--eigi-border`, `--eigi-accent`, `--eigi-action-bg`
- Status: `--eigi-success`, `--eigi-warning`, `--eigi-danger`, `--eigi-info`
- Geometry: `--eigi-radius-*`, `--eigi-space-*`
- Motion: `--eigi-motion-*`, `--eigi-ease-standard`

The theme switch sets `html[data-theme]`; the token layer responds to `light` and `dark`.

## Shared primitives

Import from `src/components/ui`:

- `Button`: primary, secondary, outline, ghost and danger variants; small, medium, large and icon sizes.
- `Badge`: neutral, success, warning, danger and info tones, with an optional status dot.
- `Card`: consistent surface wrapper with div, section or article semantics.
- `TextInput` / `SelectInput`: reusable form-control styling while preserving native form behaviour.
- `Tooltip`: short, non-interactive hints. Prefer a dialog or popover for anything interactive or longer than a sentence.

## Usage guidance

- Use primary buttons for the single strongest action in a view.
- Use status badges only for meaningful states, not as decoration.
- Keep labels visible; placeholders are examples, not labels.
- Show an inline error adjacent to its field and preserve entered values.
- Keep keyboard focus visible and honour `prefers-reduced-motion`.
- Do not place critical instructions exclusively in a tooltip.
- Keep existing app-specific classes when migrating screens; shared primitives can be adopted incrementally.
