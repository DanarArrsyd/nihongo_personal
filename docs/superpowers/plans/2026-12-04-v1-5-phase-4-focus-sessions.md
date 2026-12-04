# V1.5 Phase 4 — Focus Sessions Plan

Spec: [`2026-12-04-v1-5-mobile-redesign-design.md`](../specs/2026-12-04-v1-5-mobile-redesign-design.md)

## Goal

Run every quiz and flashcard session full-screen with one consistent layout: close and progress on top, the question in the middle, answer controls in the bottom thumb zone, feedback motion, and a summary screen.

## Scope

- In: Mixed Quiz, Kana practice (both use `QuizSession`), Flashcards, and Review (both use `FlashcardSession`).
- Moved: Kana writing gets focus mode in Phase 7, together with its page restyle.
- Not a session: the Daily Mission page is a hub that launches sessions, so it keeps the normal shell.
- Unchanged: quiz and flashcard reducers, persistence hooks, scoring, and keyboard shortcuts.

## Steps

1. **Focus mode in the shell**
   - `src/components/layout/focusModeContext.js` + `useFocusMode(active)`: a session sets focus mode while mounted.
   - `AppShell` marks `data-focus` and hides the sidebar, mobile header, tab bar, and their spacing.
2. **`FocusSessionLayout`** (`src/components/session/FocusSessionLayout.jsx`)
   - Sticky top bar: close button, session title as `h1`, `current / total`, thin progress bar, optional header action.
   - Close asks for confirmation in a `Sheet` when an unfinished session has answers; otherwise it leaves directly to `exitTo`.
   - Footer slot fixed to the bottom thumb zone with safe-area padding.
3. **QuizSession**
   - New props `title`, `exitTo`, `headerAction`; question heading becomes `h2`.
   - Footer: "Soal berikutnya" (primary, full width) and a compact previous button.
   - Feedback: correct answers pop with a matcha check, wrong answers shake; text stays ("Benar" / "Belum tepat").
   - Results inside the layout: accuracy ring, score, review list; footer "Mulai lagi" + "Selesai".
4. **FlashcardSession**
   - Same props; progress moves to the top bar.
   - Footer: "Tampilkan jawaban" before reveal, rating buttons after reveal.
   - Results inside the layout with "Mulai lagi"/custom action + "Selesai".
5. **Pages**: Mixed Quiz, Kana practice, Flashcard session, and Review pass `title`/`exitTo` and render only the session while it is active. "Ubah pengaturan" moves into the session header.
6. **Tests**: layout (exit confirmation, direct exit, focus mode), updated session and page tests.
7. **Verify**: lint, tests, build; browser at 375px and 1280px for a full quiz and a flashcard run.

## Acceptance

- No tab bar, sidebar, or page header during a session; the close button always leads back.
- Primary answer actions sit in the bottom thumb zone on mobile.
- Leaving with unsaved progress in view asks first; answers already persisted stay saved.
- Status is shown with icon and text, never colour alone; motion respects reduced motion.
