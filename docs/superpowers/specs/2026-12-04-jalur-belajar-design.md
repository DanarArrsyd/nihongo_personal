# Jalur Belajar (Learning Path) — Design

Status: approved 2026-12-04 (soft lock, 80% pass mark, interleaved stages).

## Problem

A new learner can open every module but does not know the order. Beranda suggests one action, but there is no visible course with lessons, progress, and a clear "next lesson".

## Goal

One structured course built from the existing data, shown as chapters and lessons. Each lesson is short: study a few items, take a quick check, finish. The app always knows the next lesson and leads there.

## Decisions to confirm

1. **Soft lock (recommended):** every lesson can be opened; the next recommended lesson is highlighted. Alternative: hard lock until the previous lesson passes.
2. **Pass mark 80%** on the lesson check (8 of 10). Below that, the lesson stays open with "Ulangi latihan".
3. **Interleaved stages after kana (recommended):** each stage mixes vocabulary, kanji, and grammar. Alternative: finish all vocabulary, then kanji, then grammar.

## Course structure (from current data, no new content)

| Chapter | Lessons | Content per lesson |
| --- | --- | --- |
| 1 Hiragana | 7 | Vokal · k + s · t + n · h + m · y + r + w · dakuten + handakuten · kombinasi |
| 2 Katakana | 7 | Same grouping as Hiragana |
| 3–12 Dasar N5 1–10 | 3 each (30) | 10 kosakata · 6 kanji · 3 pola tata bahasa |

Total 44 lessons. Items follow the curriculum order already in the data files. The catalogue is generated in code (`src/features/course/services/courseCatalog.js`), so new content from Tahap B extends the stages automatically; existing lesson ids never change.

## Lesson flow

1. **Pelajari:** the lesson's items one by one (reuses the detail layout, swipe between items, "Dengarkan" where available).
2. **Cek singkat:** up to 10 questions only about this lesson's items, in focus mode (reuses `QuizSession`, existing question adapters, and smart selection for distractors).
3. **Hasil:** score, the items to repeat, and "Pelajaran berikutnya". Passing marks the lesson complete and sets its items to "Sedang dipelajari"; quiz answers already feed progress and SRS as today.

## Screens

- **Belajar hub:** a "Jalur Belajar" card on top with the current chapter, lesson count, and "Lanjutkan".
- **Jalur Belajar page (`/learn/path`):** chapters as sections; lessons as rows with status (selesai with check, berikutnya highlighted, belum), each with item preview and score. On phones a vertical list; on desktop the same list with a chapter summary column.
- **Lesson page (`/learn/path/:lessonId`):** the three steps above with a step indicator.
- **Beranda:** when there is no unfinished mission and no due review, the hero becomes "Lanjutkan Pelajaran N". Daily Mission's "Belajar" step takes its items from the next lesson.
- **Onboarding:** the chosen level sets the start (Belum bisa kana → Bab 1, Sudah bisa hiragana → Bab 2, Sudah bisa kana → Bab 3). Earlier lessons show "Dilewati", not completed, and stay open.

## Data and storage

- Course progress: one `course` record in the existing `settings` table, `{ lessons: { [lessonId]: { completedAt, bestScore } } }`. Included in backups; no database migration.
- Lesson ids are stable strings such as `hiragana-01`, `n5-03-kanji`.

## Testing

- Catalogue: lesson count, stable ids, every item used once, stage sizes.
- Next-lesson logic, start point by level, pass mark.
- Lesson page: study → check → result; passing saves progress.
- Beranda and mission integration.

## Out of scope

- New learning content (Tahap B).
- Certificates, points, or badges.
- Audio beyond the existing speech fallback.
