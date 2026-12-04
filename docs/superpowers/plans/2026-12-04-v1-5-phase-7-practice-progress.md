# V1.5 Phase 7 — Latihan, Progres, Data & cadangan Plan

Spec: [`2026-12-04-v1-5-mobile-redesign-design.md`](../specs/2026-12-04-v1-5-mobile-redesign-design.md)

## Goal

Start practice in one tap, keep Mixed Quiz setup out of the way, make Progres readable on a phone, and finish the quiz and writing items carried over from Phase 4.

## Scope

- In: Latihan hub, Mixed Quiz setup, quiz answer options, Progres, Data & cadangan header, Kana writing.
- Unchanged: quiz generation and personalization, scoring, analytics, backup/restore logic, stroke evaluation.

## Steps

1. **Quiz options** (`ChoiceQuestion`, `RecognitionQuestion`, `SentenceCompletionQuestion`)
   - New `AnswerOption` button: after answering, the correct option turns matcha with a check, a wrong pick turns red with a cross, both with screen-reader text ("jawaban benar", "pilihanmu"). Other options fade.
   - Japanese prompts in choice questions become large (`text-6xl`), so a single kana reads clearly.
2. **Latihan hub** (`PracticePage`): quick-start tiles "10 soal campuran" (`/practice/mixed?mulai=1`), "Flashcard", "Tulis kana"; Kana practice per script with the three modes as direct links; link to custom Mixed Quiz setup. Indonesian copy.
3. **Mixed Quiz setup** (`MixedQuizPage`)
   - Default summary (10 soal, semua materi, semua tipe) with one large "Mulai" button and an "Ubah pengaturan" button that opens the options in a `Sheet`.
   - `?mulai=1` starts with defaults as soon as personalization has loaded.
   - `PracticeSessionSetup` becomes controlled options (`MixedQuizOptions`) without its own submit.
4. **Progres**: summary first (mastery ring, today, streak, sessions, due reviews), then `MasteryLedger`, weekly chart, accuracy, and history inside collapsible `<details>` sections; "Data & cadangan" card at the bottom. Indonesian labels.
5. **Data & cadangan**: compact header with a back link to Progres; title "Data & cadangan".
6. **Kana writing**: focus mode with a top bar (close to Latihan, character picker in the header area), canvas first, tips collapsed under the canvas.
7. **Tests and verify**: option states, quick start, setup sheet, Progres sections; lint, tests, build; browser at 375px and 1280px.

## Acceptance

- From Latihan, one tap starts a 10-question mixed quiz.
- After answering a choice question, both the correct option and a wrong pick are marked with icon and text, not colour alone.
- Progres shows the summary without scrolling at 375px; details open on demand.
- Writing practice hides the tab bar and keeps the canvas in view.
