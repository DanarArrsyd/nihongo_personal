import { getGrammar } from '../../grammar/services/grammarData.js'
import { getKanaGroup } from '../../kana/services/kanaData.js'
import { getKanji } from '../../kanji/services/kanjiData.js'
import { getVocabulary } from '../../vocabulary/services/vocabularyData.js'

export const STAGE_SIZES = { vocabulary: 10, kanji: 6, grammar: 3 }

const KANA_LESSONS = [
  { groups: ['vowels'], title: 'Vokal' },
  { groups: ['k', 's'], title: 'Baris K dan S' },
  { groups: ['t', 'n'], title: 'Baris T dan N' },
  { groups: ['h', 'm'], title: 'Baris H dan M' },
  { groups: ['y', 'r', 'w'], title: 'Baris Y, R, dan W' },
  { groups: ['dakuten', 'handakuten'], title: 'Dakuten dan handakuten' },
  { groups: ['combinations'], title: 'Kombinasi' },
]

const MODULE_TITLES = { vocabulary: 'Kosakata', kanji: 'Kanji', grammar: 'Tata bahasa' }

function pad(number) {
  return String(number).padStart(2, '0')
}

function createKanaChapter(script, name, japanese) {
  return {
    id: script,
    title: name,
    japanese,
    lessons: KANA_LESSONS.map((lesson, index) => ({
      id: `${script}-${pad(index + 1)}`,
      chapterId: script,
      module: 'kana',
      script,
      title: `${name} · ${lesson.title}`,
      itemIds: lesson.groups.flatMap((groupId) => getKanaGroup(script, groupId)?.items.map((item) => item.id) ?? []),
    })).filter((lesson) => lesson.itemIds.length > 0),
  }
}

function createStageChapters({ grammar, kanji, vocabulary }) {
  const sources = { vocabulary, kanji, grammar }
  const stageCount = Math.max(...Object.entries(STAGE_SIZES).map(([module, size]) => Math.ceil(sources[module].length / size)))

  return Array.from({ length: stageCount }, (_, stageIndex) => {
    const stage = stageIndex + 1
    const chapterId = `n5-${pad(stage)}`
    const lessons = Object.entries(STAGE_SIZES).map(([module, size]) => {
      const items = sources[module].slice(stageIndex * size, stageIndex * size + size)
      return {
        id: `${chapterId}-${module}`,
        chapterId,
        module,
        title: `${MODULE_TITLES[module]} ${stage}`,
        itemIds: items.map((item) => item.id),
      }
    }).filter((lesson) => lesson.itemIds.length > 0)

    return { id: chapterId, title: `Dasar N5 · ${stage}`, japanese: '基礎', lessons }
  })
}

/**
 * The whole course, generated from the data files in curriculum order.
 * Lesson ids are stable; new content only appends stages.
 */
export function createCourse(sources = {
  grammar: getGrammar(),
  kanji: getKanji(),
  vocabulary: getVocabulary(),
}) {
  const chapters = [
    createKanaChapter('hiragana', 'Hiragana', 'ひらがな'),
    createKanaChapter('katakana', 'Katakana', 'カタカナ'),
    ...createStageChapters(sources),
  ]
  let number = 0
  const lessons = chapters.flatMap((chapter) => chapter.lessons.map((lesson) => {
    number += 1
    return { ...lesson, number }
  }))
  const lessonsById = new Map(lessons.map((lesson) => [lesson.id, lesson]))

  return {
    chapters: chapters.map((chapter) => ({ ...chapter, lessons: chapter.lessons.map((lesson) => lessonsById.get(lesson.id)) })),
    lessons,
    lessonsById,
  }
}

let cachedCourse = null

/** Course built once from the bundled data. */
export function getCourse() {
  cachedCourse ??= createCourse()
  return cachedCourse
}
