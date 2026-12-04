# V1.5 Phase 1 — Foundation Plan

Spec: [`2026-12-04-v1-5-mobile-redesign-design.md`](../specs/2026-12-04-v1-5-mobile-redesign-design.md)

## Goal

Add the design tokens, motion rules, and base components that later phases build on. No page layout changes in this phase; existing screens keep working.

## Steps

1. **Tokens** in `src/styles/index.css`
   - Motion: `--ease-out-soft`, `--ease-spring`, durations (fast 150ms, base 220ms, slow 360ms).
   - Keyframes and `--animate-*` utilities: `fade-up`, `sheet-up`, `backdrop-in`, `shake`, `pop`, `toast-in`, `stamp`.
   - Safe-area helpers: `.pt-safe`, `.pb-safe`.
   - Reduced-motion rule already exists and covers the new animations.
2. **Hook** `src/hooks/useReducedMotion.js` — reads `prefers-reduced-motion`, updates on change.
3. **Update existing primitives** (backward compatible)
   - `Button`: `size` (`sm`, `md`, `lg`), `block`, press feedback (`active:scale`).
   - `ProgressBar`: optional `tone` (`matcha`, `accent`, `gold`) and `hideValue`.
4. **New components** in `src/components/ui/`
   - `TopBar`: sticky compact header with title, optional back link (`backTo`) or handler (`onBack`), and an action slot.
   - `Sheet`: modal bottom sheet on mobile, centred dialog from `sm`; Escape, backdrop click, close button, focus moves in and returns, body scroll lock. Drag-to-close comes in Phase 5.
   - `SegmentedControl`: radio group with arrow-key navigation, optional option descriptions.
   - `ProgressRing`: SVG ring with labelled `progressbar` role, animated stroke, optional centre content.
   - `Toast`: `ToastProvider` + `useToast()`; polite live region, auto-dismiss, success/info/error with icon plus text. Provider mounted in `main.jsx`.
5. **Tests** in `src/components/ui/ui.test.jsx` and new test files for Sheet, SegmentedControl, Toast, and the hook.
6. **Verify**: lint, tests, build; render the components in the browser at 375px and 1280px.

## Acceptance

- All existing tests pass; new components have behaviour tests (keyboard, focus, ARIA).
- No new dependencies. No route, data, or schema changes.
- Every new animation is disabled under reduced motion.
- All new default UI strings are Indonesian.
