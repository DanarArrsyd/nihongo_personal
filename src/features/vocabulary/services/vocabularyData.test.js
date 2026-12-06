import { describe, expect, it } from 'vitest'
import { createHash } from 'node:crypto'
import {
  filterVocabulary,
  getVocabulary,
  getVocabularyById,
  getVocabularyTypes,
} from './vocabularyData'

// Hash of ids 001-100 before Tahap B; additions must never change them.
const LEGACY_100_HASH = '2a1ba7edf33ff6dd6bca379ea25a0d0cbf795fd34fbd000c2b88735d61c12648'

// Examples may conjugate verbs and i-adjectives, so they must contain the stem rather than the dictionary form.
function expectExampleUsesWord(item, sentence) {
  if (item.type === 'adjective') return expect(sentence).toContain(item.word.slice(0, -1))
  if (item.type !== 'verb') return expect(sentence).toContain(item.word)
  if (item.word === 'する') return expect(sentence).toMatch(/し(ます|まし|て|た|ない)|する/u)
  const stem = item.word.endsWith('する') ? item.word.slice(0, -2) : item.word.slice(0, -1)
  return expect(sentence).toContain(stem)
}

describe('vocabulary data service', () => {
  it('preserves all original 30 entries for existing progress and backups', () => {
    const originalEntries = getVocabulary().slice(0, 30)
    expect(createHash('sha256').update(JSON.stringify(originalEntries)).digest('hex'))
      .toBe('5631cd7e572ba68b5f2e22554439a72c91b630a65921d2fb44d1f356cf2c9d8c')
  })

  it('provides 300 complete, uniquely identified N5 entries', () => {
    const items = getVocabulary()

    expect(items).toHaveLength(300)
    expect(new Set(items.map((item) => item.id)).size).toBe(300)
    expect(new Set(items.map((item) => item.word)).size).toBe(300)
    for (const item of items) {
      for (const field of ['word', 'reading', 'romaji', 'meaning', 'type']) {
        expect(item[field].trim().length).toBeGreaterThan(0)
      }
      expect(item.jlpt).toBe('N5')
      expect(item.reading).toMatch(/^[ぁ-ゖァ-ヺー]+$/u)
      expect(item.romaji).toMatch(/^[a-z' ]+$/)
      expect(item.examples[0].japanese).toMatch(/[ぁ-ゖァ-ヺ一-龯]/u)
      for (const value of Object.values(item.examples[0])) {
        expect(value.trim().length).toBeGreaterThan(0)
      }
    }
    expect(items[0]).toMatchObject({
      id: 'n5-vocab-001',
      word: '食べる',
      reading: 'たべる',
      romaji: 'taberu',
      meaning: 'makan',
      type: 'verb',
      jlpt: 'N5',
    })
    expect(items.slice(0, 100).every((item) => item.examples.length === 1)).toBe(true)
  })

  it('keeps ids 001-100 unchanged and appends batches in order', () => {
    const items = getVocabulary()
    expect(createHash('sha256').update(JSON.stringify(items.slice(0, 100))).digest('hex'))
      .toBe(LEGACY_100_HASH)
    items.slice(100).forEach((item, index) => {
      expect(item.id).toBe(`n5-vocab-${String(101 + index).padStart(3, '0')}`)
    })
  })

  it('gives every batch word two complete examples that contain the word', () => {
    for (const item of getVocabulary().slice(100)) {
      expect(item.examples).toHaveLength(2)
      expect(new Set(item.examples.map((example) => example.japanese)).size).toBe(2)
      for (const example of item.examples) {
        for (const value of Object.values(example)) expect(value.trim().length).toBeGreaterThan(0)
        expectExampleUsesWord(item, example.japanese)
        expect(example.reading).toMatch(/^[ぁ-ゖァ-ヺー、。？]+$/u)
      }
    }
  })

  it('returns an item by ID and null for unknown IDs', () => {
    expect(getVocabularyById('n5-vocab-011')?.word).toBe('学校')
    expect(getVocabularyById('not-real')).toBeNull()
  })

  it.each(['食べ', 'たべ', 'TABERU', 'makan'])(
    'searches Japanese, reading, romaji, or meaning with %s',
    (query) => {
      const results = filterVocabulary(
        getVocabulary(),
        { query, type: 'all', status: 'all' },
        () => 'new',
      )

      expect(results.map((item) => item.id)).toContain('n5-vocab-001')
    },
  )

  it('filters word type', () => {
    const results = filterVocabulary(
      getVocabulary(),
      { query: '', type: 'adjective', status: 'all' },
      () => 'new',
    )

    expect(results).toHaveLength(41)
    expect(results.every((item) => item.type === 'adjective')).toBe(true)
  })

  it('combines type and session status filters', () => {
    const results = filterVocabulary(
      getVocabulary(),
      { query: '', type: 'verb', status: 'learning' },
      (id) => (id === 'n5-vocab-001' ? 'learning' : 'new'),
    )

    expect(results.map((item) => item.id)).toEqual(['n5-vocab-001'])
  })

  it('returns sorted unique word types', () => {
    expect(getVocabularyTypes(getVocabulary())).toEqual([
      'adjectival noun',
      'adjective',
      'noun',
      'verb',
    ])
  })
})
