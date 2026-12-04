# V1.5 Mobile-First Redesign Design

Status: approved and implemented (phases 1–8). Deviations: swipe up = Easy dropped (conflicts with page scrolling); Pustaka filters are chips instead of a sheet.

## Goal

Rebuild the layout, navigation, and interaction model of Nihongo Personal so it feels like a native study app on a phone, while keeping the existing warm visual identity, routes, data, and learning logic.

## Decisions (confirmed 2026-12-04)

- **Visual identity stays.** Palette, Geist, and Noto Sans JP from AGENTS.md remain. Layout, components, hierarchy, and interaction are rebuilt.
- **Mobile first.** Design at 375px first, then scale up to tablet and desktop. Desktop keeps a persistent sidebar.
- **Bottom tab bar on mobile** replaces the hamburger drawer.
- **All UI copy in Indonesian.** Japanese learning content stays Japanese.
- **Interactivity, all four areas:** mobile gestures, feedback and motion, focused study sessions, calm motivational moments.

## Problems in the current UI (audited at 375px)

- Navigation needs two taps through a hamburger drawer.
- Large page headers push the first action below the fold; the Mixed Quiz setup starts with about 300px of header before any control.
- Cards nest inside cards (Dashboard mission, statistics), which adds padding and visual noise on a narrow screen.
- Study sessions run inside the normal page chrome, so the header and long scroll compete with the question.
- Copy mixes English and Indonesian ("Continue learning", "Rencana hari ini", "Learning statistics").
- Feedback is mostly static; correct and wrong answers, completed missions, and streaks have little response.

## Constraints

- No new dependencies. Motion uses CSS transitions and keyframes, plus the View Transitions API where supported. Gestures use Pointer Events.
- Every motion respects `prefers-reduced-motion`; every gesture has a visible button alternative.
- Touch targets at least 44×44px; primary actions sit in the bottom thumb zone.
- Routes, IndexedDB schema, static data, item IDs, SRS, quiz engine, and backups do not change.
- Motivation stays calm and premium. No points, levels, leaderboards, confetti bursts, or loud colours (AGENTS.md: not a gaming dashboard).
- Each phase leaves the app buildable, with lint, tests, and build passing.

## Information architecture

Mobile bottom tabs (5): **Beranda** `/`, **Belajar** `/learn`, **Latihan** `/practice`, **Review** `/review` (badge with due count), **Progres** `/progress`.

- Library moves to a search entry at the top of Belajar and stays reachable at `/library`.
- Backup and restore (`/data-safety`) moves into Progres as a "Data & cadangan" section and stays reachable at its route.
- Desktop sidebar keeps the same 5 items plus Library, with the same labels.

## Interaction model

### Shell

- Compact top bar per page: title, optional back button, optional page action. Large headings only on the five tab roots.
- Tab bar hides inside focus sessions and while the on-screen keyboard is open.
- Page transitions: short fade and slide (150–200ms) via the View Transitions API; instant when unsupported or reduced motion is on.

### Focus session mode

Applies to Mixed Quiz, Flashcards, Review, Kana practice, Kana writing, and Daily Mission steps.

- Full-screen layout: close button and a thin progress bar on top, content in the centre, answer controls fixed in the bottom thumb zone.
- Leaving mid-session asks for confirmation in a bottom sheet.
- Answer feedback: correct answers get a matcha check and a short lift; wrong answers get a soft shake and the correct answer revealed inline. Status is never shown by colour alone (icon plus text).
- Session end: summary screen with accuracy, items to review again, and one primary next action.

### Gestures

- Flashcards and Review: tap to flip; swipe right = Good, swipe left = Again, swipe up = Easy; Hard stays a button. The card tilts with the drag and shows the rating label before release. Rating buttons always remain visible.
- Bottom sheets (filters, confirmations, item quick view) drag down to close.
- Horizontal swipe between Kana groups and between detail items where a list order exists.

### Motivation

- Streak: flame icon animates once per day when the streak increases.
- Daily goal ring animates from the previous value to the new one.
- Mission complete: a red "hanko" stamp (完了) presses onto the mission card, one time, about 600ms.
- Session summary shows personal bests (best accuracy, longest streak) as text, without points or badges.

## Screen changes

- **Beranda:** one "next action" hero (continue mission or due reviews), a horizontal mission stepper, compact stat chips, weekly activity strip. No nested cards.
- **Belajar:** search field at top (Library), module cards as a 2-column grid on mobile, progress per module on each card.
- **Module lists (Vocabulary, Kanji, Grammar):** sticky search, filters in a bottom sheet, compact rows; detail opens as a full page with prev/next swipe.
- **Latihan:** quick-start tiles (10 soal campuran, Flashcard, Tulis kana); Mixed Quiz setup becomes a short sheet with sensible defaults and one "Mulai" button.
- **Review:** due count prominent, one-tap start into focus mode.
- **Progres:** summary first, details in collapsible sections, "Data & cadangan" section at the bottom.

## Delivery phases

Each phase is its own commit series and merge. Detailed implementation plans are written per phase before building.

1. **Foundation:** motion and spacing tokens, safe-area helpers, reduced-motion rules, and base components (Button, Sheet, SegmentedControl, ProgressRing, Toast, TopBar).
2. **Shell:** bottom tab bar, top bar, desktop sidebar restyle, page transitions, Indonesian navigation labels.
3. **Beranda:** new dashboard layout and motivation moments for streak, goal, and mission.
4. **Focus sessions:** shared full-screen session layout, feedback animation, and summary screen for Quiz, Flashcards, Review, Kana practice, and Mission.
5. **Gestures:** swipeable flashcard/review card, draggable sheets, and swipe between items.
6. **Belajar and Library:** module grid, list rows, filter sheets, detail pages.
7. **Latihan, Progres, Data & cadangan:** quick starts, quiz setup sheet, progress sections.
8. **Polish:** Indonesian copy sweep, accessibility pass (keyboard, focus, contrast, screen reader), tablet and desktop check, tests and docs.

## Testing

- Existing behaviour tests keep passing; text queries are updated where copy changes to Indonesian.
- New unit tests for the swipe gesture hook (threshold, direction, cancel) and the session layout (exit confirmation, summary).
- Manual check at 375px, 768px, and 1280px in the browser for every phase, plus reduced-motion mode.

## Out of scope

- New learning content, new modules, Mistake Book, or other V2 features.
- Dark mode (can follow later; tokens will be prepared for it).
- Audio, haptics beyond what browsers expose, or native app packaging.
