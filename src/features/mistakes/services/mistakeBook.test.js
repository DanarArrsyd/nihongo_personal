import { describe, expect, it } from 'vitest'
import { buildMistakeBook, countByModule, formatAnswer, readMistakeSettings } from './mistakeBook.js'
import { resolveMistakeEntries } from './mistakeItems.js'
import { createMistakeQuiz } from './mistakeQuiz.js'

let minute = 0
function answer(itemType, itemId, result, extra = {}) {
  minute += 1
  return {
    correctAnswer: 'makan',
    itemId,
    itemType,
    questionType: 'multiple_choice',
    result,
    timestamp: new Date(Date.UTC(2026, 11, 6, 8, minute)).toISOString(),
    userAnswer: result ? 'makan' : 'minum',
    ...extra,
  }
}

describe('buildMistakeBook', () => {
  it('lists unfixed wrong answers with counts, newest mistake first', () => {
    const history = [
      answer('vocabulary', 'n5-vocab-001', false),
      answer('vocabulary', 'n5-vocab-001', false, { userAnswer: 'tidur' }),
      answer('kanji', 'n5-kanji-001', false),
      answer('grammar', 'n5-grammar-001', true),
    ]
    const book = buildMistakeBook(history)
    expect(book.map((entry) => entry.key)).toEqual(['kanji:n5-kanji-001', 'vocabulary:n5-vocab-001'])
    expect(book[1]).toMatchObject({ wrongCount: 2, correctStreak: 0, lastWrong: { userAnswer: 'tidur', correctAnswer: 'makan' } })
    expect(countByModule(book)).toEqual({ kanji: 1, vocabulary: 1 })
  })

  it('removes an item after two correct answers in a row, and adds it back after a new mistake', () => {
    const history = [answer('vocabulary', 'a', false), answer('vocabulary', 'a', true)]
    expect(buildMistakeBook(history)[0]).toMatchObject({ correctStreak: 1 })
    history.push(answer('vocabulary', 'a', true))
    expect(buildMistakeBook(history)).toEqual([])
    history.push(answer('vocabulary', 'a', false))
    expect(buildMistakeBook(history)[0]).toMatchObject({ wrongCount: 2, correctStreak: 0 })
  })

  it('hides dismissed items until they are answered wrong again', () => {
    const history = [answer('vocabulary', 'a', false)]
    const dismissed = { 'vocabulary:a': new Date(Date.UTC(2026, 11, 6, 9)).toISOString() }
    expect(buildMistakeBook(history, dismissed)).toEqual([])
    history.push({ ...answer('vocabulary', 'a', false), timestamp: new Date(Date.UTC(2026, 11, 6, 10)).toISOString() })
    expect(buildMistakeBook(history, dismissed)).toHaveLength(1)
  })

  it('ignores malformed records and settings', () => {
    expect(buildMistakeBook([null, { itemType: 'vocabulary' }, { ...answer('vocabulary', 'a', false), timestamp: 'nope' }])).toEqual([])
    expect(readMistakeSettings({ dismissed: { a: 'bad', b: '2026-12-06T00:00:00.000Z' } })).toEqual({ dismissed: { b: '2026-12-06T00:00:00.000Z' } })
    expect(readMistakeSettings(null)).toEqual({ dismissed: {} })
  })

  it('formats stored answers', () => {
    expect(formatAnswer(true)).toBe('Benar')
    expect(formatAnswer(false)).toBe('Salah')
    expect(formatAnswer('')).toBe('—')
    expect(formatAnswer('たべる')).toBe('たべる')
  })
})

describe('mistake items and quiz', () => {
  const book = buildMistakeBook([
    answer('vocabulary', 'n5-vocab-001', false),
    answer('kanji', 'n5-kanji-001', false),
    answer('grammar', 'n5-grammar-001', false),
    answer('kana', 'hiragana:a', false),
    answer('vocabulary', 'removed-id', false),
  ])

  it('resolves display data and skips items that no longer exist', () => {
    const items = resolveMistakeEntries(book)
    expect(items).toHaveLength(4)
    expect(items.find((item) => item.itemType === 'vocabulary')).toMatchObject({ primary: '食べる', meaning: 'makan', href: '/learn/vocabulary/n5-vocab-001', moduleLabel: 'Kosakata' })
    expect(items.find((item) => item.itemType === 'kana')).toMatchObject({ primary: 'あ', href: '/learn/kana/hiragana' })
  })

  it('asks only about book items, each at least once', () => {
    const items = resolveMistakeEntries(book)
    let seed = 1
    const rng = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647 }
    const quiz = createMistakeQuiz(items, { rng })
    expect(quiz).toHaveLength(8)
    const keys = new Set(items.map((item) => item.key))
    expect(quiz.every((question) => keys.has(`${question.source.module}:${question.source.itemId}`))).toBe(true)
    expect(new Set(quiz.map((question) => `${question.source.module}:${question.source.itemId}`)).size).toBe(4)
    expect(createMistakeQuiz([])).toEqual([])
  })
})
