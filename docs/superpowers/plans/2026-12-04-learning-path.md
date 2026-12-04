# Jalur Belajar Plan

Spec: [`2026-12-04-jalur-belajar-design.md`](../specs/2026-12-04-jalur-belajar-design.md) (approved: soft lock, 80% pass, interleaved stages).

## Steps

1. **Catalogue** (`src/features/course/services/courseCatalog.js`): chapters Hiragana (7), Katakana (7), Dasar N5 1–10 (vocabulary 10, kanji 6, grammar 3 per stage) from data order; stable ids.
2. **Progress rules** (`courseProgress.js`): pass at 80%, lesson status (selesai, berikutnya, dilewati, belum), next lesson from level start chapter.
3. **Lesson items and quiz** (`lessonItems.js`, `lessonQuiz.js`): display data per module; up to 10 questions only for the lesson's items, each item at least once, distractors from the whole module. Adapters gain a target filter.
4. **State** (`CourseProvider` inside `OnboardingProvider`): `course` record in `settings`; `completeLesson(id, score)` keeps the best score; passing sets lesson items to "Sedang dipelajari" when they were new.
5. **Screens**: `/learn/path` (chapters and lessons), `/learn/path/:lessonId` (Pelajari → Cek singkat → Hasil), Jalur card on Belajar, Beranda next action "Lanjutkan Pelajaran N".
6. **Mission**: no change needed; it already picks the first unstudied items in curriculum order, which match the next lesson.
7. **Tests and verify**.
