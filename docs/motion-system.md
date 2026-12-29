# Phase 6 — Premium motion

This phase adds a consistent motion layer to the Eigi experience while keeping the existing React, GSAP, ScrollTrigger and Lenis stack.

## Motion principles

- Motion communicates hierarchy, state changes and direct manipulation; it does not delay access to content.
- Scroll reveals run once when a section approaches the viewport. The premium-history chart waits until it is visible.
- Card feedback stays restrained: a small lift, a subtle pointer tilt and a quick return to rest.
- Numeric changes count smoothly to their actual value. They are presentation only; underlying form and quote values remain unchanged.
- Loading states use clear status text and an indeterminate sweep rather than pretending to report download progress.

## Implementation

- LandingHero choreographs the hero intro and uses AnimatedNumber for changing dashboard metrics.
- App shares the Lenis animation frame with ScrollTrigger, reveals the vehicle workspace and footer, and animates the saved-details confirmation.
- PremiumHistory animates its heading, chart and data points only after the chart enters view; selecting a range replays the chart entrance.
- Vehicle3DViewer fades the loaded canvas and controls into place, with a persistent loading overlay that fades away.
- LoadingScreen replaces the plain React lazy-load fallback.

## Accessibility and performance

- prefers-reduced-motion: reduce skips GSAP choreography and disables decorative CSS loops.
- Interactive card movement also supports keyboard focus and is removed during effect cleanup.
- ScrollTrigger instances and GSAP contexts are reverted on unmount.
- No new runtime dependencies are required.
