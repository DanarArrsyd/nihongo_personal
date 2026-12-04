# V1.5 Phase 5 — Gestures Plan

Spec: [`2026-12-04-v1-5-mobile-redesign-design.md`](../specs/2026-12-04-v1-5-mobile-redesign-design.md)

## Goal

Make flashcard and review sessions and bottom sheets feel native on a phone with Pointer Events only. Every gesture keeps its visible button alternative.

## Scope

- In: one reusable swipe hook, swipeable flashcard card (Flashcards and Review), drag-to-close for `Sheet`.
- Changed from the spec: swipe up = Easy is dropped. A vertical swipe on a long revealed card collides with page scrolling on touch screens, so the card claims horizontal swipes only (`touch-action: pan-y`). Easy and Hard stay buttons.
- Moved: swipe between detail items and Kana groups lands in Phase 6, together with the new detail pages it needs.
- Unchanged: flashcard reducer, ratings, persistence, keyboard shortcuts.

## Steps

1. **Swipe logic** (`src/utils/swipe.js`): `getSwipeDirection(delta, options)` resolves direction by dominant axis, allowed directions, distance threshold, or a fast flick. Unit tests for threshold, direction, disallowed axis, flick, and cancel.
2. **Hook** (`src/hooks/useSwipeGesture.js`): pointer capture, live offset clamped to allowed axes, tap detection (under 10px), cancel on `pointercancel`, ignores non-primary mouse buttons. Tests through `renderHook`.
3. **`SwipeableStudyCard`** (`src/features/flashcards/components/`)
   - Before reveal: tap flips the card.
   - After reveal: drag tilts the card and shows "Again" (left) or "Good" (right) with icon and text; release past the threshold rates the card, otherwise it springs back.
   - Fly-out motion is skipped under reduced motion.
   - Visible hint on touch: "Geser kanan = Good · kiri = Again".
4. **`Sheet`**: drag the handle or header down to close on touch; snaps back under the threshold. Mouse is ignored, so desktop dialogs stay put.
5. **Tests**: swipe utility, hook, session swipe rating, sheet drag close.
6. **Verify**: lint, tests, build; browser at 375px with a pointer-driven swipe on Flashcards and a sheet drag.

## Acceptance

- Swiping right on a revealed card records Good, left records Again, and the next card appears.
- A short drag springs back and records nothing; a tap before reveal shows the answer.
- Vertical page scrolling on the card still works on touch.
- All rating buttons stay visible and work as before.
