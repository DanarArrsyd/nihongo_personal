import { describe, expect, it } from 'vitest'
import { clampPage, getPageCount, getPageItems, getPageWindow } from './pagination'

describe('pagination', () => {
  it('counts pages and keeps the page in range', () => {
    expect(getPageCount(300, 20)).toBe(15)
    expect(getPageCount(0, 20)).toBe(1)
    expect(clampPage(20, 15)).toBe(15)
    expect(clampPage(0, 15)).toBe(1)
    expect(clampPage(Number.NaN, 3)).toBe(1)
  })

  it('slices the items of one page', () => {
    const items = Array.from({ length: 45 }, (_, index) => index + 1)
    expect(getPageItems(items, 3, 20)).toEqual([41, 42, 43, 44, 45])
  })

  it('shows the first, last, and nearby pages with gaps', () => {
    expect(getPageWindow(1, 15)).toEqual([1, 2, 'gap', 15])
    expect(getPageWindow(5, 15)).toEqual([1, 'gap', 4, 5, 6, 'gap', 15])
    expect(getPageWindow(15, 15)).toEqual([1, 'gap', 14, 15])
    expect(getPageWindow(2, 3)).toEqual([1, 2, 3])
  })
})
