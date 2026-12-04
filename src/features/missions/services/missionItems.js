import { getGrammarById } from '../../grammar/services/grammarData.js'
import { getKanjiById } from '../../kanji/services/kanjiData.js'
import { getVocabularyById } from '../../vocabulary/services/vocabularyData.js'

const itemResolvers = {
  vocabulary: (id) => {
    const item = getVocabularyById(id)
    return item ? { id, label: item.word, hint: item.meaning, to: `/learn/vocabulary/${id}` } : null
  },
  kanji: (id) => {
    const item = getKanjiById(id)
    return item ? { id, label: item.kanji, hint: item.meaning[0], to: `/learn/kanji/${id}` } : null
  },
  grammar: (id) => {
    const item = getGrammarById(id)
    return item ? { id, label: item.pattern, hint: item.meaning, to: `/learn/grammar/${id}` } : null
  },
}

/**
 * Links to the exact items a mission learning task picked, so the learner opens them
 * directly instead of the start of the full list. Unknown ids are skipped.
 */
export function getMissionItemLinks(task) {
  const resolve = itemResolvers[task?.id]
  if (!resolve || !Array.isArray(task.itemIds)) return []
  return task.itemIds.map(resolve).filter(Boolean)
}
