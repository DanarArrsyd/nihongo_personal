# Tahap C — Easier for every age

Status: draft. Order C1 → C2 → C3 approved by Danar 2026-12-05; details wait for review. C3 is optional and needs a go-ahead.

## Problem

New users and younger learners (around 10–15 years old) still need to work out where to go and what to do next. On desktop the 288px sidebar is always fully open. Jalur Belajar can be done in any order, so a learner can jump ahead without passing the earlier lessons.

## Goal

Make Shiori clearer for every age without making it look childish. `AGENTS.md` rules out children's software, anime, and gaming looks, so the approach is to keep the same warm, calm style and add:

- one main action per screen
- plain words
- a visible next step
- small, calm rewards

## C1 — Structure

### Collapsible desktop sidebar

- **Two modes:**
  - **Expanded:** current 288px sidebar, icon and label.
  - **Rail:** about 80px wide, icons only. Each icon shows its label as a tooltip on hover and on keyboard focus. Every link keeps its accessible name.
- **Toggle:** a button at the top of the sidebar ("Ciutkan menu" / "Lebarkan menu", with `aria-expanded`) and the `[` shortcut. The shortcut is ignored while typing in a field.
- **Remembered choice:** stored in localStorage as `nihongo-sidebar`. It is UI memory only and is not included in backups.
- **Default:** rail from 1024 to 1279px, expanded from 1280px, unless the user has made a choice.
- **Main content:** its left offset follows the sidebar width with the existing motion tokens. There is no animation when reduced motion is set.
- **Rail extras:**
  - The review badge becomes a small dot with the count kept in the accessible name.
  - Brand shows only the 栞 hanko.
  - Footer actions ("Ulangi panduan") become icons with tooltips.
- **Not included:** hiding the sidebar completely. Focus mode already hides it during sessions.
- **Unchanged below 1024px:** the bottom tab bar stays as it is.

### Locked lesson order in Jalur Belajar

This replaces the earlier soft lock.

**Rule.** A lesson is open when any of these is true:
- it is already completed
- it is the first lesson of the start chapter for the chosen level
- it comes before the start chapter (shown as "Dilewati")
- the lesson before it is completed

Otherwise it is **locked**.

**Status values:**
- `done`, `next`, and `skipped` as today
- `locked` replaces `open` for lessons not yet reachable
- `next` is always an open lesson

**Path list:**
- Locked rows show a lock icon and the text "Terkunci · selesaikan Pelajaran N dulu".
- A locked row is not a link. It is a plain row with that text, so it is never reachable by colour alone.

**Opening a locked lesson by URL** shows a "Pelajaran ini masih terkunci" page with a button to the current next lesson.

**Existing progress stays valid:**
- Lessons already completed out of order stay completed and open.
- The lesson after a completed lesson opens, even when an earlier one is unfinished.
- Next lesson logic is unchanged: Beranda, Misi harian, and "Lanjutkan" still point to the first unfinished lesson.

**Not locked:** Belajar modules, Pustaka, Latihan, Flashcards, and Review stay free to explore.

**Storage:** no change. Locking is derived from the existing `course` record.

## C2 — Friendly for beginners

- **Text size:** "Normal" or "Besar", stored in settings.
  - The setting sits on Progres next to "Ulangi panduan", and on the welcome flow step "Siap".
  - "Besar" scales the base font size, so tap targets grow with it.
- **Furigana for example sentences:**
  - Shows the reading above the sentence instead of as a separate line, using the reading strings already in the data. No new data is needed.
  - On by default for the beginner levels, off for "Sudah bisa kana".
  - Can be switched on the detail pages.
- **"?" help:** a small button next to terms such as on'yomi, kun'yomi, Review, status labels, and the pass mark. It opens a one-sentence explanation in a popover. Text lives in one config file.
- **Path map:**
  - Jalur Belajar shows lessons as a vertical path with nodes for done, next, locked, and skipped, plus "Kamu di sini".
  - It keeps the same list semantics, so it still works with a screen reader.
- **Uniform cards** on Beranda, Belajar, and Latihan: icon, title, one line of description, one action.

## C3 — Calm motivation (optional)

- **Hanko stamps:** one per finished chapter, collected on Progres, using the existing 完了 stamp style.
- **Weekly recap on Beranda:** words learned, lessons passed, and days studied.
- **Answer sounds:** a soft sound for correct and incorrect answers, off by default.

## Still missing (later, not in Tahap C)

- **Buku Kesalahan:** repeat the questions you got wrong.
- **Placement test:** move ahead to a later chapter. This matters more once lessons are locked.
- **Tahap B vocabulary batch 4** (251–300).

## Testing

- **Sidebar:**
  - Toggle by button and by `[`.
  - The choice is remembered.
  - Rail links keep their names.
  - Default mode follows the screen width.
- **Lock:**
  - Unit tests for the lock rule:
    - fresh user
    - each onboarding level
    - out-of-order completion
    - failing a lesson keeps the next one locked
  - Path page renders locked rows.
  - A locked URL shows the locked page.
- **C2:** settings persist, furigana renders, help popovers are keyboard reachable.
- **Every phase:** lint, tests, build, and a browser check at 375px, 1024px, and 1280px.
