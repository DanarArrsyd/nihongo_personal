# Tahap B, Kosakata batch 1 Plan

Spec: `docs/superpowers/specs/2026-12-04-content-expansion-design.md` (approved 2026-12-05).

## Goal

Add 50 beginner words (`n5-vocab-101` … `n5-vocab-150`) on the theme "angka, hitungan, waktu, dan hari", each with two original example sentences, plus a review sheet for Danar.

## Steps

1. **Data:** append 50 entries to `src/data/vocabulary/n5.json`; ids 001–100 stay byte-identical.
2. **Detail page:** `VocabularyDetailPage` lists every example, not only the first.
3. **Checks** (`vocabularyData.test.js`, `expandedVocabulary.test.js`): 150 unique ids and words, readings in kana only, ASCII romaji, every addition has exactly two complete examples, each example contains the word (or its stem for verbs and i-adjectives), ids 001–100 unchanged (hash), Library, Flashcards, SRS, and quiz generation for the batch.
4. **Counts in other tests:** vocabulary totals (150), Jalur Belajar lesson count (49: stages 11–15 are vocabulary only), Kanji standalone-example test moves to a kanji that still has no vocabulary.
5. **Review sheet:** `docs/content-review/vocab-batch-1.md` with every word, reading, romaji, meaning, both examples, and "ragu" notes.
6. **Notes:** `CONTENT_NOTES.md` records the batch, references, and "awaiting review".
7. Lint, tests, build. Branch stays unmerged until Danar approves the sheet.
