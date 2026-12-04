# Handoff
Updated: 2026-12-04 by Claude Code (Opus 5.5)
## Goal
Private single-user Japanese study PWA (React + Vite + Dexie, Vercel). V1 through V1.4 are done; next is a content accuracy review, then V2.
## Done
- Milestones 0–16: foundation, Kana, Vocab, Kanji, Grammar, quiz engine, flashcards, IndexedDB persistence, SRS, daily missions, analytics, library, PWA, Vercel deploy (`c982fbc`, `c234ce9`)
- V1.1 data backup/restore (`7210877`), V1.2 kana writing (`7ed2405`), V1.3 practice variety (`99dce02`), PWA stale asset fix (`616a46e`)
- V1.4 content expansion (merged in `0c876ad`): vocab 100 (`42df9ed`), kanji 60 (`40a1709`), grammar 30 patterns + 36 completion exercises (`741a2e3`)
- Housekeeping merged into `main` (`f002534`): version 1.4.0, README deployment/docs links, this file. Not pushed yet.
- Verified 2026-12-04: lint clean, 463/463 tests pass, build OK
## In progress
- None
## Next step
1. Push `main` to origin when Danar approves (Vercel may auto-deploy from it).
2. Content accuracy review: spot-check ~20% of `src/data/{vocabulary,kanji,grammar}/n5.json`, especially Indonesian meanings, example sentences, and grammar completion distractors. Fix as `fix(data): ...` without changing IDs.
3. Optional: delete merged `codex/*` branches and stale worktrees in `~/.codex/worktrees` (needs Danar's OK).
4. V2 candidate: Mistake Book (reuses quiz history + progress; no new curriculum data). Write spec in `docs/superpowers/specs/` first.
## Decisions
- Static learning data in `src/data/*.json`; user data only in IndexedDB. Never change existing item IDs (progress keys depend on them).
- SRS logic stays in `src/services/srs.js`, decoupled from UI so FSRS can replace it later.
- Kana strokes from KanjiVG, kanji readings from KANJIDIC2 (see THIRD_PARTY_NOTICES.md).
- No backend, auth, TypeScript, or new deps without approval (AGENTS.md).
## Open issues / risks
- V1.4 content not yet human-verified; learning wrong data is the biggest product risk.
- Dashboard greeting `おはようございます` is hardcoded regardless of time; daily goal fixed at 20 min (`src/data/dashboard/dashboardData.js`).
- SRS "Again" sets interval 0 with no learning steps; item becomes due again immediately.
- `docs/superpowers` specs/plans stop at Milestone 9; later milestones are only in ROADMAP.md.
## Commands
- dev: `npm run dev`  test: `npm test -- --run`  lint: `npm run lint`  build: `npm run build`
