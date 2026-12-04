# V1.5 Phase 8 — Polish Plan

Spec: [`2026-12-04-v1-5-mobile-redesign-design.md`](../specs/2026-12-04-v1-5-mobile-redesign-design.md)

## Goal

Close the redesign: every screen speaks the same casual Indonesian, the last unstyled screens match the new layout, and docs describe V1.5.

## Steps

1. **Shared module names**: `src/config/moduleLabels.js` (Kana, Kosakata, Kanji, Tata bahasa), used by Flashcards, Review, quiz results, Progres analytics, and flashcard card eyebrows.
2. **Copy sweep**
   - English leftovers: 404 page, Kana practice 404, loading defaults, speech fallback, "Practice" in recovery links.
   - "Daily Mission" → "Misi harian" in UI text (route and data names unchanged).
   - Formal "Anda" → casual "kamu".
3. **Screens not yet restyled**
   - Flashcards deck picker: compact header with back to Latihan, deck tiles with one tap to start.
   - Review: due count as the hero number with one "Mulai review" button, module breakdown below.
   - Pustaka result cards: lighter rows consistent with the module lists.
4. **Accessibility**: every page keeps one `h1`; icon-only buttons have labels; status is never colour-only; reduced motion respected. Quick automated check of headings and unlabeled buttons on each route in the browser.
5. **Tablet/desktop**: check main routes at 768px and 1280px.
6. **Docs**: README (V1.5 features, mobile navigation, gestures), spec status, version 1.5.0, HANDOFF.
7. **Verify**: lint, tests, build.

## Acceptance

- No English UI copy left except Japanese learning content, rating names (Again/Hard/Good/Easy), and product names (Flashcard, Quiz, Review, Kanji, Kana).
- Every route renders one `h1` and no unlabeled buttons.
- Version reads 1.5.0.
