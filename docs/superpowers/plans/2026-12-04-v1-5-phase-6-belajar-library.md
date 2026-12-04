# V1.5 Phase 6 — Belajar & Pustaka Plan

Spec: [`2026-12-04-v1-5-mobile-redesign-design.md`](../specs/2026-12-04-v1-5-mobile-redesign-design.md)

## Goal

Make browsing learning material fast on a phone: one hub with every module, module lists with a sticky search and filters in a sheet, and detail pages you can page through with a swipe. All copy on these screens becomes Indonesian.

## Scope

- In: Belajar hub, Vocabulary/Kanji/Grammar lists and details, Kana learning page, Pustaka (Library).
- Unchanged: data files, filter and search services, vocabulary status/favorite persistence, Library favorites.
- Kanji and Grammar lists gain a text search that reuses the fields already shown (character, meaning, readings / pattern, meaning, structure). No new data.

## Steps

1. **Shared pieces**
   - `src/utils/listNavigation.js`: `getAdjacentItems(items, id)` → `{ index, previous, next }`. Unit tests.
   - `src/components/ui/SearchField.jsx`: labelled search input with clear button.
   - `src/components/ui/ListToolbar.jsx`: sticky bar holding `SearchField`, an optional "Filter" button with active-count badge, and the result count.
   - `src/components/navigation/ItemPager.jsx` + `useSwipeNavigation`: previous/next links at the bottom of a detail page, `N dari M`, and swipe left = next, right = previous on the main content (touch only, `touch-pan-y`).
2. **Belajar hub** (`LearnPage`): search form that opens Pustaka with `?q=`, module cards in a 2-column grid on mobile (Hiragana, Katakana, Kosakata, Kanji, Tata bahasa) with item counts and mastered progress from `useProgressAnalytics`.
3. **Vocabulary**: TopBar, sticky search, type/status filters in a `Sheet`, compact rows with a status label. Detail: TopBar, pager + swipe, Indonesian labels.
4. **Kanji**: TopBar, sticky search, grid kept. Detail: pager + swipe.
5. **Grammar**: TopBar, sticky search, level filter in a sheet. Detail: pager + swipe.
6. **Kana**: TopBar, Indonesian copy, swipe left/right on the kana grid area moves between sound groups, previous/next group links.
7. **Pustaka**: reads `?q=` as the initial query, sticky search with category and favorite chips under it. Chips replace the planned sheet: four categories and one toggle are faster to reach directly than behind a button.
8. **Tests and verify**: update page tests for Indonesian copy and new controls; lint, tests, build; browser at 375px and 1280px.

## Acceptance

- At 375px the search field stays visible while scrolling a module list.
- Every detail page has visible previous/next controls; swiping does the same on touch.
- Filters on mobile open in a sheet and the button shows how many are active.
- No behaviour or data change for status, favorites, or progress.
