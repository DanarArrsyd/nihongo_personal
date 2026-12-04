# Tahap B — N5 Content Expansion Design

Status: approved 2026-12-05 (all four recommendations).

## Problem

With 100 words, 60 kanji, and 30 grammar patterns, practice repeats quickly and Jalur Belajar ends after ten Dasar N5 stages. Each word has only one example sentence.

## Goal

Grow the beginner collection in small, reviewed batches, following the V1.4 rules: append-only ids, documented references, original example sentences, and automated validation. Every addition appears automatically in Belajar, Pustaka, Flashcards, Mixed Quiz, Review, Misi harian, and Jalur Belajar.

## Targets

| Module | Now | Target | Batches |
| --- | --- | --- | --- |
| Kosakata | 100 | 300 | 4 × 50 (`n5-vocab-101` …) |
| Kanji | 60 | 100 | 2 × 20 (`n5-kanji-061` …) |
| Tata bahasa | 30 | 50 | 2 × 10 (`n5-grammar-031` …), each with 2 examples and completion exercises |
| Contoh kalimat | 1 per word | 2 per word | new words get 2; the first 100 get a second example in a separate batch |

Kana is already complete (Hiragana and Katakana, 104 each) and does not change.

## Selection and references

- **Kosakata:** common beginner words grouped by theme (numbers and counters, time and days, family, food and drink, places and transport, daily verbs, adjectives). Cross-checked against the MLC beginner list already cited in `src/data/vocabulary/CONTENT_NOTES.md`. Indonesian glosses and example sentences are written for Shiori, not copied.
- **Kanji:** characters that overlap the Kanshudo and JLPT Sensei N5 lists already cited; readings and stroke counts checked against KANJIDIC2 with the existing CC BY-SA attribution.
- **Tata bahasa:** remaining beginner patterns from the Irodori Starter and Elementary 1 references already cited (for example ～てから, ～前に, ～ないで, ～だけ, ～しか～ない, ～ほうがいいです, ～つもりです, ～かもしれません if confirmed as N5-level by the references).
- Order inside each batch follows the theme order above, so Jalur Belajar and Misi harian introduce related words together.

## Batch process

1. Draft the batch as JSON in its data file, appended after the last id.
2. Generate a **review sheet** (`docs/content-review/<batch>.md`): word, reading, romaji, meaning, examples, and a "ragu" (uncertain) flag for anything that needs a second look.
3. Automated checks (extended from V1.4): unique ids and words, required fields, readings in kana only, ASCII romaji, each example contains the target word or its conjugated stem, kanji readings format, grammar completions reconstruct their example, quiz and flashcard generation for every new item.
4. Danar reviews the sheet; fixes are applied; the batch merges only after approval.
5. `CONTENT_NOTES.md` records the batch, its references, and the review date.

## Effect on Jalur Belajar

Stage sizes stay fixed (10 words, 6 kanji, 3 patterns) so existing lessons keep exactly the same items and completed lessons stay valid. With the targets above there are 30 Dasar N5 stages: stages 1–17 have all three lessons; stages 18–30 contain vocabulary only (kanji and grammar run out first). Lesson numbers for new stages continue after 44.

## Decisions to confirm

1. **Targets** as in the table (recommended), or smaller first goal (for example 200 words, 80 kanji, 40 patterns).
2. **Review per batch:** Danar checks every review sheet before merge (recommended), or spot-checks only "ragu" rows.
3. **Second example for the first 100 words:** yes, as its own batch (recommended), or only new words get two examples.
4. **Vocabulary-only tail stages** in Jalur Belajar (recommended, keeps lessons stable), or reshuffle stage sizes later when more kanji and grammar are added.

## Risks

- No native-speaker review is available; mitigated by choosing very common words, short sentences, and Danar's review. Anything uncertain is flagged, not guessed.
- Larger JSON files: still small (estimated under 200 KB total) and bundled per module; no performance change expected, verified by build size per batch.

## Out of scope

- N4 material, audio recordings, new modules (Listening, Reading, Mistake Book).
