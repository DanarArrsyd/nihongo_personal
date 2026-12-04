# Smart selection (anti-repeat) Plan

## Goal

Stop practice and learning screens from showing the same items first every time, without adding content. Content expansion is a separate follow-up.

## Findings (audit 2026-12-04)

- Mixed Quiz already avoids recent quiz items and favours weak ones (`practiceSelection.js`).
- Flashcards and kana practice pick at random but do not remember what was just shown.
- Belajar lists always start with the first curriculum item.
- Daily Mission picks the first unstudied items but its buttons open the plain list, and Kanji/Grammar have no way to mark an item as studied, so the same items return.
- Kana "learned" marks live only in component state.

## Steps

1. **Recent items** (`src/services/recentItems.js`): a small list of the last 80 shown item keys (`module:itemId`) in `localStorage` (`nihongo-recent-items`). Synchronous, so sessions can be built on first render. Non-critical cache: losing it only means less variety, so it is not part of backups.
2. **Fresh selection** (`selectFreshItems`): random score minus a penalty for recently shown items; picks `count`, then shuffles. Unit tests.
3. **Flashcards and kana practice**: `createFlashcardDeck` and `createKanaQuiz` accept `recent`; pages pass `getRecentItems()` and remember the items of each new session.
4. **Belajar lists**: sort control "Kurikulum / Acak" (plus "Belum dipelajari dulu" for Kosakata). The choice is remembered per module; "Acak" reshuffles on every visit.
5. **Daily Mission**: each learning task lists its chosen items as links to their detail pages.
6. **Kanji and Grammar status**: detail pages get the same "Status belajar" control as Kosakata, stored in the existing `progress` table (`useItemProgress`).
7. **Kana learned marks**: stored as progress status (`learning`/`new`) for `kana` items; counts survive reloads.
8. **Verify**: lint, tests, build, browser check.

## Acceptance

- Opening flashcards or kana practice twice in a row gives a mostly different first set.
- A Belajar list set to "Acak" starts with a different item on each visit.
- Mission learning tasks link to the exact items chosen; marking them studied moves tomorrow's mission forward.
- Kana learned marks persist after reload.
