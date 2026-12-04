# V1.5 Phase 3 — Beranda Plan

Spec: [`2026-12-04-v1-5-mobile-redesign-design.md`](../specs/2026-12-04-v1-5-mobile-redesign-design.md)

## Goal

Rebuild the dashboard as a mobile-first "Beranda": one clear next action, a compact view of today, and calm motivation moments. Data sources stay the same (`useDailyMission`, `useProgressAnalytics`).

## Steps

1. **Services** (`src/features/dashboard/services/`)
   - `greeting.js`: time-based Japanese greeting with Indonesian meaning (pagi, siang, sore, malam). Replaces the hardcoded `おはようございます`.
   - `nextAction.js`: picks the hero action: unfinished mission → open mission; otherwise due reviews → `/review`; otherwise new material → `/learn`.
   - Unit tests for both.
2. **Layout** (`DashboardPage.jsx`, components in `src/features/dashboard/components/`)
   - Greeting header with date, JLPT chip, and streak chip. Visually hidden `h1` "Beranda".
   - `NextActionCard`: hero with title, context line, horizontal mission stepper (Review, Belajar, Latihan), and one large primary button.
   - `TodayGoal`: `ProgressRing` for daily minutes, sessions today, and streak.
   - `StatChips`: horizontally scrollable stat links on mobile, grid on desktop.
   - `WeeklyActivity`: compact 7-day strip.
   - `RecentActivity`: up to 3 rows with a link to Progres.
   - Desktop: two columns (hero + weekly | goal + stats + recent). No nested cards.
3. **Motivation moments**
   - Streak flame pops once on load when today already counts toward the streak.
   - `ProgressRing` gains `animateOnMount` so the goal ring fills from 0.
   - Completed mission: red 完了 hanko stamp on the hero card.
4. **Copy**: all Beranda text Indonesian; mission group labels become Review, Belajar, Latihan; `dashboardData` keeps only level and daily goal.
5. **Tests**: rewrite `DashboardPage.test.jsx` for the new layout and next-action logic; update `App.test.jsx` route headings.
6. **Verify**: lint, tests, build; browser at 375px, 768px, 1280px with empty data and seeded activity.

## Acceptance

- The first screen at 375px shows the greeting, the next action, and its button without scrolling.
- Every number on Beranda comes from existing analytics or mission data; nothing new is persisted.
- Motion is limited to the three moments above and is disabled under reduced motion.
