# Buku Kesalahan (Mistake Book) — Design

Status: draft, waiting for Danar's approval.

## Problem

Wrong answers already shape SRS and practice selection, but the learner never sees them as a list. There is no direct way to say "practise what I got wrong".

## Goal

A page that collects the items answered wrong in quizzes, shows what was answered and what was correct, and lets the learner practise only those items until they are fixed.

## Source of data (no new table)

- **Built from `quizHistory`.** Every quiz answer is already stored there: Mixed Quiz, kana practice, Jalur Belajar checks, and Latihan sessions. Each record has `itemType`, `itemId`, `questionType`, `userAnswer`, `correctAnswer`, `result`, and `timestamp`.
- **Book entry:** an item is in the book when it has at least one wrong answer that is not yet fixed.
- **Entry details:**
  - how many times it was answered wrong
  - the last wrong answer and the correct answer
  - when it last went wrong
  - the item's word, reading, and meaning, taken from the static data
- **Fixed:** an item leaves the book after **2 correct answers in a row** after its last mistake (recommended). A new mistake puts it back.
- **"Sudah paham":** the learner can remove an item by hand. This is stored as `{ [itemKey]: dismissedAt }` in one `mistakeBook` record in the existing `settings` table. An item comes back only if it is answered wrong again after that time.
- **No migration:** nothing changes in the database schema. Backups already include `quizHistory` and `settings`.
- **Not included in v1:** flashcard "Lagi" ratings. They do not store an answer to show.

## Screens

- **Page `/practice/mistakes`, "Buku Kesalahan":**
  - **Summary:** number of items, split by module (Kana, Kosakata, Kanji, Tata bahasa).
  - **Main action:** "Latihan kesalahan", 10 questions only from book items. If there are fewer than 10 items, the session uses as many as there are.
  - **List:** filter chips per module, sorted by most recent mistake, paged with the shared `PagedList`.
  - **Each row:**
    - the item, with a link to its detail page
    - "Salah 3×"
    - "Jawabanmu: X · Benar: Y"
    - a "Sudah paham" button
  - **Empty state:** "Belum ada kesalahan. Kerjakan latihan dulu, jawaban yang salah akan muncul di sini."
- **Entry points:**
  - a tile on Latihan with the count
  - a link on Progres in the accuracy section
  - Beranda is unchanged

## Practice session

- **Questions:** built with the existing quiz adapters, restricted to book items through `targetIds`, so question types stay mixed. It runs in `QuizSession` like every other quiz.
- **Answers:** saved through the usual quiz persistence, so progress, SRS, and the book update together. Two correct answers in a row take an item out.
- **Results screen:** shows how many items were fixed in this session.

## Code layout

- `src/features/mistakes/services/mistakeBook.js`: pure functions.
  - `buildMistakeBook(history, dismissed)` builds the entries.
  - `isFixed` checks the fix rule.
  - `getMistakeItemIds` returns the ids for the practice session.
- `src/features/mistakes/useMistakeBook.js`: loads `quizHistory` and the `mistakeBook` setting, and exposes `dismiss`.
- `MistakeBookPage.jsx`, `MistakePracticePage.jsx`, `components/MistakeRow.jsx`.

## Decisions to confirm

1. **Fix rule:** 2 correct answers in a row after the last mistake (recommended), or 1 correct answer.
2. **"Sudah paham" button** to remove an item by hand (recommended), or only automatic removal.
3. **Placement:** a tile on Latihan plus a link on Progres (recommended), or also a hero suggestion on Beranda when the book has 10 or more items.

## Testing

- **Service:**
  - entries and counts
  - the fix rule, including a new mistake after a fix
  - dismissing, and coming back after a later mistake
  - unknown or removed items are ignored
- **Page:** summary, filters, paging, empty state, and "Sudah paham" saves.
- **Practice:** questions only from book items, and a short book is handled.
- **Every phase:** lint, tests, build, and a browser check at 375px and 1280px.

## Out of scope

- Flashcard ratings, notes per mistake, export, and grouping by question type.
