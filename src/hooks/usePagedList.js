import { useState } from 'react'
import { clampPage, getPageCount, getPageItems } from '../utils/pagination'

const STORAGE_PREFIX = 'nihongo-list-page:'

function readStoredPage(listId, resetKey, fallback) {
  try {
    const stored = JSON.parse(globalThis.sessionStorage?.getItem(STORAGE_PREFIX + listId) ?? 'null')
    return stored && stored.resetKey === resetKey && Number.isInteger(stored.page) ? stored.page : fallback
  } catch {
    return fallback
  }
}

function storePage(listId, resetKey, page) {
  try {
    globalThis.sessionStorage?.setItem(STORAGE_PREFIX + listId, JSON.stringify({ page, resetKey }))
  } catch (error) {
    console.warn('List page could not be remembered', error)
  }
}

/**
 * Splits a long list into pages. The page is remembered for this tab, so coming
 * back from a detail page returns to the same page; a new search, filter, or
 * order (`resetKey`) starts again at page 1.
 */
export default function usePagedList({ initialPage = 1, items, listId, pageSize, resetKey = '' }) {
  const [state, setState] = useState(() => ({ page: readStoredPage(listId, resetKey, initialPage), resetKey }))
  const pageCount = getPageCount(items.length, pageSize)
  const currentPage = state.resetKey === resetKey ? state.page : 1
  const page = clampPage(currentPage, pageCount)

  if (state.resetKey !== resetKey) setState({ page: 1, resetKey })

  function setPage(next) {
    const target = clampPage(next, pageCount)
    setState({ page: target, resetKey })
    storePage(listId, resetKey, target)
  }

  return {
    end: Math.min(page * pageSize, items.length),
    page,
    pageCount,
    pageItems: getPageItems(items, page, pageSize),
    setPage,
    start: items.length === 0 ? 0 : (page - 1) * pageSize + 1,
  }
}
