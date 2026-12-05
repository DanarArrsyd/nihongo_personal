import { describe, expect, it } from 'vitest'
import { getVocabulary } from '../features/vocabulary/services/vocabularyData.js'
import { alignFurigana } from './furigana.js'

describe('alignFurigana', () => {
  it('pairs each kanji run with its reading', () => {
    expect(alignFurigana('私はパンを食べます。', 'わたしはパンをたべます。')).toEqual([
      { text: '私', ruby: 'わたし' },
      { text: 'はパンを' },
      { text: '食', ruby: 'た' },
      { text: 'べます。' },
    ])
  })

  it('keeps kanji compounds together', () => {
    expect(alignFurigana('毎日学校へ行きます。', 'まいにちがっこうへいきます。')).toEqual([
      { text: '毎日学校', ruby: 'まいにちがっこう' },
      { text: 'へ' },
      { text: '行', ruby: 'い' },
      { text: 'きます。' },
    ])
  })

  it('returns null when the split is ambiguous or does not match', () => {
    expect(alignFurigana('母は鶏肉の料理を作ります。', 'はははとりにくのりょうりをつくります。')).toBeNull()
    expect(alignFurigana('食べます。', 'のみます。')).toBeNull()
    expect(alignFurigana('これはペンです。', 'これはペンです。')).toBeNull()
    expect(alignFurigana('', 'たべる')).toBeNull()
  })

  it('aligns most vocabulary examples, and every alignment rebuilds the reading', () => {
    const examples = getVocabulary().flatMap((item) => item.examples)
    const aligned = examples.map((example) => [example, alignFurigana(example.japanese, example.reading)]).filter(([, parts]) => parts)
    expect(aligned.length / examples.length).toBeGreaterThan(0.8)
    for (const [example, parts] of aligned) {
      expect(parts.map((part) => part.text).join('')).toBe(example.japanese)
      expect(parts.map((part) => part.ruby ?? part.text).join('')).toBe(example.reading)
    }
  })
})
