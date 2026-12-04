# Handoff
Updated: 2026-12-04 by Claude Code (Opus 5.5), onboarding on branch
## Goal
Private single-user Japanese study PWA (React + Vite + Dexie, Vercel). V1 through V1.4 are done and content-reviewed. Current: V1.5 mobile-first UI/UX redesign.
## Done
- Milestones 0–16: foundation, Kana, Vocab, Kanji, Grammar, quiz engine, flashcards, IndexedDB persistence, SRS, daily missions, analytics, library, PWA, Vercel deploy (`c982fbc`, `c234ce9`)
- V1.1 data backup/restore (`7210877`), V1.2 kana writing (`7ed2405`), V1.3 practice variety (`99dce02`), PWA stale asset fix (`616a46e`)
- V1.4 content expansion (merged in `0c876ad`): vocab 100 (`42df9ed`), kanji 60 (`40a1709`), grammar 30 patterns + 36 completion exercises (`741a2e3`)
- Housekeeping merged into `main` (`f002534`): version 1.4.0, README deployment/docs links, this file. Pushed to origin (`c39e4bd`).
- V1.4 content review (`4e41b73`, merged to `main` and pushed): full pass over 100 vocab, 60 kanji, 30 grammar + 36 completion exercises. Kanji strokes/readings all correct. Fixed: katakana loanwords in 6 grammar example readings, 1 ambiguous completion distractor (家の駅), 2 Indonesian vocab translations.
- Verified 2026-12-04 after Phase 4: lint clean, 497/497 tests pass, build OK; quiz + flashcard sessions run in browser at 375px and 1280px.
## In progress
- V1.5 redesign on branch `feat/v1-5-mobile-redesign` (spec approved: `docs/superpowers/specs/2026-12-04-v1-5-mobile-redesign-design.md`).
- Phase 1 Foundation done (plan: `docs/superpowers/plans/2026-12-04-v1-5-phase-1-foundation.md`): motion tokens/keyframes + `pt-safe`/`pb-safe` in `src/styles/index.css`; `useReducedMotion`; Button `size`/`block`; ProgressBar `tone`/`hideValue`; new TopBar, Sheet, SegmentedControl, ProgressRing (`src/components/ui/`), ToastProvider/useToast (`src/components/feedback/`, mounted in `main.jsx`). Not used by pages yet.
- Phase 2 Shell done (plan: `docs/superpowers/plans/2026-12-04-v1-5-phase-2-shell.md`): mobile BottomTabBar (Beranda, Belajar, Latihan, Review, Progres) with due-review badge (`useDueReviewCount`), MobileTopBar (brand + Pustaka search), Indonesian sidebar with primary/secondary groups, view transitions, `--toast-offset`/tab-bar spacing in CSS. Hamburger drawer (`MobileHeader`) removed. Nav config: `primaryNavigation`/`secondaryNavigation` in `src/config/navigation.js`.
- Phase 3 Beranda done (plan: `docs/superpowers/plans/2026-12-04-v1-5-phase-3-beranda.md`): time-based greeting (`dashboard/services/greeting.js`), next-action hero (`nextAction.js`: mission → due reviews → learn) with mission stepper and 完了 stamp, TodayGoal ring + streak, StatChips links, compact weekly strip, recent activity. Mission group labels now Review/Belajar/Latihan. Old DailyMission/LearningStatistics/SectionHeading and `.goal-enso` CSS removed.
- Phase 4 Focus sessions done (plan: `docs/superpowers/plans/2026-12-04-v1-5-phase-4-focus-sessions.md`): `FocusSessionLayout` (`src/components/session/`) + `useFocusMode` (shell `data-focus` hides sidebar/top bar/tab bar). QuizSession and FlashcardSession take `title`/`eyebrow`/`exitTo`/`headerAction`, render full-screen with top progress, thumb-zone footer, exit confirmation sheet, pop/shake feedback, results with accuracy ring + Mulai lagi/Selesai. Mixed Quiz, Kana practice (mode switch in a sheet), Flashcards, Review use it. `FlashcardProgress` removed.
- Phase 5 Gestures done (plan: `docs/superpowers/plans/2026-12-04-v1-5-phase-5-gestures.md`): `src/utils/swipe.js` + `src/hooks/useSwipeGesture.js` (pointer capture, tap, flick, cancel, skips buttons/links). `SwipeableStudyCard` in FlashcardSession (tap flips; revealed card swipe right=Good, left=Again, tilt + label, `touch-pan-y`). `Sheet` drag-down-to-close on handle/header for touch/pen (animation moved to a wrapper so the drag transform works).
- Phase 6 Belajar & Pustaka done (plan: `docs/superpowers/plans/2026-12-04-v1-5-phase-6-belajar-library.md`): Belajar hub (search → `/library?q=`, 2-col module grid with mastered progress), shared `ListToolbar`/`SearchField`, `ItemPager` + `useSwipeNavigation` (`src/components/navigation/`), `ModulePageHeader`/`DetailNotFound` (`features/learn/components/`). Vocabulary/Kanji/Grammar lists: sticky search, filters in a Sheet (vocab type/status, grammar level), new `filterKanji`/`filterGrammar`. Details: TopBar + pager + swipe. Kana: swipe between sound groups. Pustaka: chips under sticky search. All these screens Indonesian. `useSwipeGesture` now captures the pointer only after movement, so taps on buttons still work.
- Phase 7 Latihan/Progres done (plan: `docs/superpowers/plans/2026-12-04-v1-5-phase-7-practice-progress.md`): Latihan quick-start tiles (`/practice/mixed?mulai=1` starts 10 mixed questions), kana mode links; Mixed Quiz setup = summary + "Mulai" + options in a Sheet (`MixedQuizOptions`, constants in `practice/services/mixedQuizConfig.js`); `AnswerOption` marks correct/wrong pick with icon + sr text (`quiz/services/optionState.js`), big Japanese prompts; Progres summary ring + stats, details in `CollapsibleSection` (`<details>`), components take `embedded`; Data & cadangan header; Kana writing in `FocusSessionLayout` with `ModeSwitcher` (now in `kana/components/`).
- Phase 8 Polish done (plan: `docs/superpowers/plans/2026-12-04-v1-5-phase-8-polish.md`): shared `src/config/moduleLabels.js` (Kosakata, Tata bahasa); Indonesian copy sweep (404s, loading, speech fallback, "Misi harian", "kamu" instead of "Anda"); Review hero due count; Flashcard deck picker and Pustaka rows restyled; browser check of 21 routes: one h1 each, no unlabeled controls, no horizontal overflow at 375/768/1280. Version 1.5.0, README/ROADMAP/spec updated.
- Rebrand to Shiori (栞) merged to main (66b9b94): Brand/top bar, title, `lang="id"`, PWA manifest + shortcuts, 栞 hanko icons (SVG in `public/`, PNGs rendered with ImageMagick draw primitives), backup filename `shiori-cadangan-*.json`, docs + AGENTS.md Brand section. DB name, backup format, package name, and URL stay `nihongo-personal`.
- PWA update prompt on phones merged to main (85863d6): `src/features/pwa/updateChecks.js` calls `registration.update()` when the app returns to the foreground (min 5 min gap), when back online, and hourly; wired via `onRegisteredSW` in `PwaStatus`. Prompt "Versi baru tersedia" sits at the top on phones, bottom-right from `sm`.
- Smart selection Tahap A merged to main (51c424f; plan `docs/superpowers/plans/2026-12-04-smart-selection.md`): `src/services/recentItems.js` (last 80 shown items in localStorage, `selectFreshItems`) used by flashcards and kana practice; list order Kurikulum/Acak (+Belum dipelajari for Kosakata) via `useListOrder`; mission tasks link to chosen items (`missions/services/missionItems.js`); Kanji/Grammar status via `useItemProgress` + `ItemStatusCard`; kana learned marks persisted (`useKanaLearned`, progress status `learning`).
- Onboarding (branch `feat/onboarding`, plan `docs/superpowers/plans/2026-12-04-onboarding.md`): `src/features/onboarding/` — `OnboardingProvider` in AppShell (settings key `onboarding`), `WelcomeFlow` (4 steps: welcome, level, daily goal, tour or study), `LayoutTour` (spotlight on `data-tour` nav links, 5 steps), replay "Ulangi panduan" in sidebar and Progres; Beranda daily goal from settings.
## Next step
1. Ask Danar to merge/push `feat/onboarding`. Then Jalur Belajar spec (structured course units) before Tahap B content.
2. Done: styled pickers merged to main (2b71196). `ChoiceChips` for filters and Status belajar, `CharacterPicker` sheet on the writing page; no `<select>` left in src.
3. Tahap B: content expansion in validated batches (vocab ~300 with 2 examples, kanji ~100, grammar ~50 + exercises); write spec first.
4. Danar tests on a real phone after deploy: gestures, Shiori icon, update prompt.
5. Optional: delete merged `codex/*` branches and stale worktrees in `~/.codex/worktrees` (needs Danar's OK).
6. V2 candidate: Mistake Book (reuses quiz history + progress; no new curriculum data). Write spec in `docs/superpowers/specs/` first.
## Decisions
- Recent-items cache and list order live in localStorage: non-critical UI memory, not in backups; progress stays in IndexedDB.
- Phase 5: swipe up = Easy dropped (collides with page scroll on touch); card swipes horizontal only, Easy/Hard stay buttons. Item-to-item swipe moved to Phase 6.
- V1.5 redesign: keep AGENTS.md palette and fonts; mobile bottom tab bar (Beranda, Belajar, Latihan, Review, Progres); all UI copy Indonesian; gestures + calm motion + focus sessions + calm motivation; no new deps.
- Static learning data in `src/data/*.json`; user data only in IndexedDB. Never change existing item IDs (progress keys depend on them).
- SRS logic stays in `src/services/srs.js`, decoupled from UI so FSRS can replace it later.
- Kana strokes from KanjiVG, kanji readings from KANJIDIC2 (see THIRD_PARTY_NOTICES.md).
- No backend, auth, TypeScript, or new deps without approval (AGENTS.md).
## Open issues / risks
- Under full-suite load, heavy page tests (Library, lazy routes) can exceed default timeouts; they now have longer per-test timeouts.
- Quiz choice styling: the wrongly chosen option is not highlighted, and the Japanese prompt is small; fix in Phase 7/8 with QuestionRenderer restyle.
- Kana writing focus mode deferred to Phase 7; Daily Mission page stays a normal page (hub, not a session).
- Page tests that render `App` without IndexedDB now hit the review badge query; mock `listDueReviews` (see `VocabularyPage.test.jsx`) if a test asserts on `role=status`.
- V1.4 content reviewed by an AI agent, not a native speaker. Legacy `n5-grammar-006` reading uses hiragana ぱん (kept unchanged for ID stability).
- Dashboard greeting `おはようございます` is hardcoded regardless of time; daily goal fixed at 20 min (`src/data/dashboard/dashboardData.js`).
- SRS "Again" sets interval 0 with no learning steps; item becomes due again immediately.
- `docs/superpowers` specs/plans stop at Milestone 9; later milestones are only in ROADMAP.md.
## Commands
- dev: `npm run dev`  test: `npm test -- --run`  lint: `npm run lint`  build: `npm run build`
