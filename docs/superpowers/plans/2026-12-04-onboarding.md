# Onboarding (welcome + layout tour) Plan

## Goal

A first-time visitor knows where to start: a short welcome that sets level and daily goal, then a five-step tour of the main navigation. Both can be skipped and replayed.

## Scope

- In: welcome flow, layout tour, replay entry points, daily goal from settings on Beranda.
- Out (later): Jalur Belajar (structured course), per-feature first-use tips.

## Steps

1. **Service** (`src/features/onboarding/services/onboarding.js`): level and goal options, `getStartRoute(level)`, tour steps. Stored as one `onboarding` record in the existing `settings` table: `{ completedAt, level, dailyGoalMinutes, tourCompletedAt }`.
2. **State** (`OnboardingProvider` in `AppShell`): loads the record; shows the welcome when there is none. Storage failure logs a warning and does not block the app.
3. **Welcome** (`WelcomeFlow`, in the shared `Sheet`): 1 Selamat datang, 2 Level kamu, 3 Target harian, 4 Siap ("Lihat tur singkat" or "Langsung belajar"). Closing it counts as skipped.
4. **Tour** (`LayoutTour`): spotlights the visible nav item (`data-tour` on tab bar and sidebar links), tooltip with step count, "Lanjut", "Kembali", "Lewati"; Escape skips; last step "Mulai belajar" opens the start route for the chosen level.
5. **Replay**: "Ulangi panduan" in the desktop sidebar footer and on Progres.
6. **Beranda**: daily goal uses the chosen minutes (default 20).
7. **Tests and verify**: service, welcome, tour; lint, tests, build; browser at 375px and 1280px.

## Acceptance

- A fresh browser shows the welcome once; after finishing or skipping it, it does not return on reload.
- The tour highlights tab bar items on phones and sidebar items on desktop.
- Everything is keyboard reachable, and the tour can always be skipped.
