import { getGrammarById } from '../../grammar/services/grammarData.js'
import { getAllKana } from '../../kana/services/kanaData.js'
import { getKanjiById } from '../../kanji/services/kanjiData.js'
import { getVocabularyById } from '../../vocabulary/services/vocabularyData.js'

function kanaItem(script, id) {
  const item = getAllKana(script).find((candidate) => candidate.id === id)
  return item && {
    id,
    progressId: `${script}:${id}`,
    primary: item.character,
    secondary: item.romaji,
    speak: item.character,
    details: [],
  }
}

function vocabularyItem(id) {
  const item = getVocabularyById(id)
  return item && {
    id,
    progressId: id,
    primary: item.word,
    secondary: `${item.reading} · ${item.romaji}`,
    meaning: item.meaning,
    speak: item.word,
    details: [{ label: 'Jenis', value: item.type }],
    example: item.examples?.[0],
    href: `/learn/vocabulary/${id}`,
  }
}

function kanjiItem(id) {
  const item = getKanjiById(id)
  return item && {
    id,
    progressId: id,
    primary: item.kanji,
    meaning: item.meaning.join(', '),
    details: [
      { label: "On'yomi", value: item.onyomi.join(' ・ ') || '—', lang: 'ja' },
      { label: "Kun'yomi", value: item.kunyomi.join(' ・ ') || '—', lang: 'ja' },
      { label: 'Goresan', value: String(item.strokes) },
    ],
    href: `/learn/kanji/${id}`,
  }
}

function grammarItem(id) {
  const item = getGrammarById(id)
  return item && {
    id,
    progressId: id,
    primary: item.pattern,
    meaning: item.meaning,
    details: [{ label: 'Rumus', value: item.structure }],
    explanation: item.explanation,
    example: item.examples?.[0],
    href: `/learn/grammar/${id}`,
  }
}

/** Display data for each item of a lesson, in lesson order. Unknown ids are skipped. */
export function getLessonItems(lesson) {
  if (!lesson) return []
  const resolve = {
    kana: (id) => kanaItem(lesson.script, id),
    vocabulary: vocabularyItem,
    kanji: kanjiItem,
    grammar: grammarItem,
  }[lesson.module]
  return resolve ? lesson.itemIds.map(resolve).filter(Boolean) : []
}

/** Progress item type and ids for a lesson, used when a passed lesson marks its items. */
export function getLessonProgressRefs(lesson) {
  return getLessonItems(lesson).map((item) => ({ itemType: lesson.module, itemId: item.progressId }))
}
