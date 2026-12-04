import { describe, expect, it } from 'vitest'
import { getMissionItemLinks } from './missionItems.js'

describe('getMissionItemLinks', () => {
  it('links each chosen item to its detail page', () => {
    expect(getMissionItemLinks({ id: 'vocabulary', itemIds: ['n5-vocab-001'] })).toEqual([
      { id: 'n5-vocab-001', label: '食べる', hint: 'makan', to: '/learn/vocabulary/n5-vocab-001' },
    ])
    expect(getMissionItemLinks({ id: 'kanji', itemIds: ['n5-kanji-001'] })[0]).toMatchObject({ label: '食', to: '/learn/kanji/n5-kanji-001' })
    expect(getMissionItemLinks({ id: 'grammar', itemIds: ['n5-grammar-001'] })[0].to).toBe('/learn/grammar/n5-grammar-001')
  })

  it('skips unknown ids and non-learning tasks', () => {
    expect(getMissionItemLinks({ id: 'vocabulary', itemIds: ['missing'] })).toEqual([])
    expect(getMissionItemLinks({ id: 'review', itemIds: [] })).toEqual([])
    expect(getMissionItemLinks(null)).toEqual([])
  })
})
