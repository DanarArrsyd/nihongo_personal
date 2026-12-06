import { MODULE_LABELS } from '../../../config/moduleLabels.js'
import { getGrammarById } from '../../grammar/services/grammarData.js'
import { getAllKana } from '../../kana/services/kanaData.js'
import { getKanjiById } from '../../kanji/services/kanjiData.js'
import { getVocabularyById } from '../../vocabulary/services/vocabularyData.js'

function resolveKana(itemId) {
  const [script, id] = itemId.split(':')
  const item = ['hiragana', 'katakana'].includes(script) ? getAllKana(script).find((candidate) => candidate.id === id) : null
  return item && { primary: item.character, secondary: item.romaji, meaning: script === 'hiragana' ? 'Hiragana' : 'Katakana', href: `/learn/kana/${script}` }
}

const RESOLVERS = {
  kana: resolveKana,
  vocabulary: (id) => {
    const item = getVocabularyById(id)
    return item && { primary: item.word, secondary: item.reading, meaning: item.meaning, href: `/learn/vocabulary/${id}` }
  },
  kanji: (id) => {
    const item = getKanjiById(id)
    return item && { primary: item.kanji, secondary: [...item.onyomi, ...item.kunyomi].slice(0, 2).join(' ・ '), meaning: item.meaning.join(', '), href: `/learn/kanji/${id}` }
  },
  grammar: (id) => {
    const item = getGrammarById(id)
    return item && { primary: item.pattern, secondary: item.structure, meaning: item.meaning, href: `/learn/grammar/${id}` }
  },
}

/** Adds display data to each entry and drops items that no longer exist in the static data. */
export function resolveMistakeEntries(entries) {
  return entries.flatMap((entry) => {
    const display = RESOLVERS[entry.itemType]?.(entry.itemId)
    return display ? [{ ...entry, ...display, moduleLabel: MODULE_LABELS[entry.itemType] }] : []
  })
}
