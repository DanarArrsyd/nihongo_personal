# Shiori（栞）

Shiori is a private, single-user Japanese learning workspace built for structured, calm, and measurable study. The name means "bookmark": it keeps your place and shows the next step. The project was previously called Nihongo Personal; the repository, package name, local database, and production URL keep that name so existing data and links keep working.

Production: [nihongopersonal.vercel.app](https://nihongopersonal.vercel.app)

## Current features

- Mobile-first layout (V1.5): bottom tab bar on phones, sidebar on desktop, all UI copy in Indonesian
- Beranda with one next action, daily goal ring, streak, and weekly activity
- Full-screen focus sessions for quizzes, flashcards, review, and kana writing
- Touch gestures: swipe flashcards to rate (right = Good, left = Again), swipe between detail items and kana groups, drag sheets down to close; every gesture has a button alternative
- Complete shared Hiragana and Katakana learning architecture
- Kana recognition, reverse-recognition, and typing practice
- Curated N5 vocabulary collection with 100 structured entries and Indonesian meanings
- Vocabulary search, word-type and learning-status filters
- Vocabulary details, example sentences, pronunciation, favorites, and persisted learning status
- Curated beginner Kanji collection with 60 characters, vocabulary links, and contextual examples
- Curated beginner Grammar collection with 30 patterns and 36 additional sentence-completion variations
- Configurable 10, 20, or 30-question Mixed Quiz with module/type filters and smart randomization
- Vocabulary, Kanji, and Grammar flashcards
- IndexedDB learning history, favorites, settings, progress, and study sessions
- Interval-based SRS scheduling with a responsive due-review queue
- Persisted daily missions covering review, new learning, and mixed practice
- Persisted progress analytics for mastery, accuracy, streaks, weekly activity, and study history
- Searchable Vocabulary, Kanji, and Grammar library with persisted favorites
- Installable PWA with final icons, offline learning shell, and user-controlled updates
- Manual JSON backup and atomic restore for all local learning data
- Guided Hiragana and Katakana writing practice with touch, stylus, and mouse input

User progress stays in local IndexedDB on the current browser. Cloud synchronization is outside Version 1 scope.

Kana writing uses locally bundled stroke-order data from KanjiVG. Attribution and licence details are available in [`THIRD_PARTY_NOTICES.md`](THIRD_PARTY_NOTICES.md).

Vocabulary selection and editorial conventions are documented in [`src/data/vocabulary/CONTENT_NOTES.md`](src/data/vocabulary/CONTENT_NOTES.md). This is a curated beginner collection, not a complete official JLPT syllabus.

Kanji references and editorial conventions are documented in [`src/data/kanji/CONTENT_NOTES.md`](src/data/kanji/CONTENT_NOTES.md). Added Kanji readings and stroke counts use KANJIDIC2; attribution and licence details are in [`THIRD_PARTY_NOTICES.md`](THIRD_PARTY_NOTICES.md).

Grammar editorial conventions and exercise rules are documented in [`src/data/grammar/CONTENT_NOTES.md`](src/data/grammar/CONTENT_NOTES.md). Existing Grammar item IDs remain unchanged.

## Technology

- React
- Vite
- JavaScript
- Tailwind CSS
- React Router
- Lucide React
- Dexie.js
- vite-plugin-pwa
- Vitest and Testing Library

## Local setup

Prerequisites:

- Node.js `20.19+` or `22.12+`
- npm

```bash
npm ci
npm run dev
```

Open the local URL printed by Vite, usually `http://localhost:5173`.

To verify the installable production PWA locally, build first and serve the generated output:

```bash
npm run build
npm run preview
```

Open the HTTPS deployment or local preview once while online. The application shell and bundled learning content are then available offline; personal progress remains in the browser's IndexedDB.

## Local data and recovery

Progress, review history, favorites, missions, and settings are stored only in IndexedDB for the current browser and origin. Clearing site data, using a different browser, or changing the deployment origin starts a separate empty workspace. V1.1 provides manual JSON backup and restore from the Progress page; cloud sync remains outside the current scope.

If browser storage cannot be opened, the application keeps static learning content available where possible and shows a persistence warning. Retry after confirming that IndexedDB is enabled and storage is not blocked. Clear site data only as a last resort because it permanently removes local progress for that origin.

## Production readiness check

Run the complete local gate before release:

```bash
npm ci
npm run lint
npm test -- --run
npm run build
npm audit --audit-level=high
npm run preview
```

The deployable static output is generated in `dist/`.

## Deployment

Production is hosted on Vercel at [nihongopersonal.vercel.app](https://nihongopersonal.vercel.app). Vercel runs `npm run build` and serves `dist/`. [`vercel.json`](vercel.json) rewrites every non-asset path to `index.html`, so refreshing a nested route such as `/learn/vocabulary` keeps working.

## Scripts

```bash
npm run dev
npm test -- --run
npm run lint
npm run build
```

## Project documentation

- [Requirements](PROJECT_REQUIREMENTS.md)
- [Roadmap](ROADMAP.md)
- [Contributor instructions](AGENTS.md)
- [Agent handoff and current status](docs/HANDOFF.md)
- [Third-party notices](THIRD_PARTY_NOTICES.md)
- Milestone designs: [`docs/superpowers/specs/`](docs/superpowers/specs/) (Milestones 1 and 3–9, V1.5 redesign)
- Milestone implementation plans: [`docs/superpowers/plans/`](docs/superpowers/plans/) (Milestones 1 and 3–9, V1.5 phases 1–8)

Milestones 10 to V1.4 have no separate spec files; their scope and acceptance criteria are recorded in [`ROADMAP.md`](ROADMAP.md).
