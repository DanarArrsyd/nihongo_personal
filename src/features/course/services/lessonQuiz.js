import { getAllKana } from '../../kana/services/kanaData.js'
import { getGrammar } from '../../grammar/services/grammarData.js'
import { getKanji } from '../../kanji/services/kanjiData.js'
import { getVocabulary } from '../../vocabulary/services/vocabularyData.js'
import { createKanaQuiz } from '../../quiz/adapters/kanaQuizAdapter.js'
import { createGrammarPool, createKanjiPool, createVocabularyPool } from '../../quiz/adapters/mixedQuizAdapter.js'
import { shuffle } from '../../quiz/services/quizGeneration.js'
import { validateQuiz } from '../../quiz/services/questionValidation.js'

export const LESSON_QUIZ_SIZE = 10

function createPool(lesson, rng) {
  if (lesson.module === 'kana') {
    const items = getAllKana(lesson.script)
    return ['recognition', 'reverse'].flatMap((mode) => createKanaQuiz({
      count: lesson.itemIds.length,
      items,
      mode,
      rng,
      script: lesson.script,
      targetIds: lesson.itemIds,
    }))
  }
  if (lesson.module === 'vocabulary') return createVocabularyPool(getVocabulary(), rng, lesson.itemIds)
  if (lesson.module === 'kanji') return createKanjiPool(getKanji(), rng, lesson.itemIds)
  if (lesson.module === 'grammar') return createGrammarPool(getGrammar(), rng, lesson.itemIds)
  return []
}

/**
 * Up to 10 questions about this lesson's items only: every item once first,
 * then extra questions of other types, all shuffled. Distractors come from the whole module.
 */
export function createLessonQuiz(lesson, { rng = Math.random, size = LESSON_QUIZ_SIZE } = {}) {
  if (!lesson) return []
  const pool = shuffle(createPool(lesson, rng), rng)
  const firstPerItem = new Map()
  pool.forEach((question) => {
    if (!firstPerItem.has(question.source.itemId)) firstPerItem.set(question.source.itemId, question)
  })
  const primary = [...firstPerItem.values()]
  const extra = pool.filter((question) => !primary.includes(question))
  const selected = [...primary, ...extra]
    .slice(0, size)
    .map((question) => ({ ...question, id: `lesson-${lesson.id}-${question.id.replaceAll(':', '-')}` }))

  const questions = shuffle(selected, rng)
  return validateQuiz(questions).valid ? questions : []
}
