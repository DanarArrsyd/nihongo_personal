import { describe, expect, it } from 'vitest'
import { createCourse, getCourse } from './courseCatalog.js'
import {
  countCompleted,
  getChapterStamps,
  getLessonStatus,
  getNextLesson,
  getRequiredLesson,
  isLessonUnlocked,
  isPassingScore,
  readCourseProgress,
  recordLessonResult,
} from './courseProgress.js'

describe('course catalogue', () => {
  const course = getCourse()

  it('builds 64 lessons with stable, unique ids', () => {
    expect(course.lessons).toHaveLength(64)
    expect(new Set(course.lessons.map((lesson) => lesson.id)).size).toBe(64)
    expect(course.lessons[0]).toMatchObject({ id: 'hiragana-01', module: 'kana', script: 'hiragana', number: 1 })
    expect(course.lessons[14]).toMatchObject({ id: 'n5-01-vocabulary', number: 15 })
    expect(course.chapters.map((chapter) => chapter.id).slice(0, 3)).toEqual(['hiragana', 'katakana', 'n5-01'])
    expect(course.lessons[44]).toMatchObject({ id: 'n5-11-vocabulary', number: 45 })
    expect(course.chapters.at(-1).lessons.map((lesson) => lesson.id)).toEqual(['n5-30-vocabulary'])
  })

  it('uses every item exactly once per module', () => {
    const ids = (module) => course.lessons.filter((lesson) => lesson.module === module && lesson.script !== 'katakana').flatMap((lesson) => lesson.itemIds)
    expect(ids('vocabulary')).toHaveLength(300)
    expect(ids('kanji')).toHaveLength(60)
    expect(ids('grammar')).toHaveLength(30)
    expect(new Set(ids('vocabulary')).size).toBe(300)
    expect(ids('kana')).toHaveLength(104)
  })

  it('appends stages when content grows', () => {
    const vocabulary = Array.from({ length: 25 }, (_, index) => ({ id: `v${index}` }))
    const small = createCourse({ vocabulary, kanji: [], grammar: [] })
    expect(small.chapters.slice(2).map((chapter) => chapter.lessons.map((lesson) => lesson.itemIds.length))).toEqual([[10], [10], [5]])
  })
})

describe('course progress', () => {
  const { lessons } = getCourse()
  const empty = readCourseProgress(null)

  it('passes at 80 percent and keeps the best score', () => {
    expect(isPassingScore(80)).toBe(true)
    expect(isPassingScore(79)).toBe(false)
    let progress = recordLessonResult(empty, 'hiragana-01', 60)
    expect(progress.lessons['hiragana-01']).toEqual({ bestScore: 60, completedAt: null })
    progress = recordLessonResult(progress, 'hiragana-01', 90, new Date('2026-12-04T00:00:00Z'))
    progress = recordLessonResult(progress, 'hiragana-01', 70)
    expect(progress.lessons['hiragana-01']).toEqual({ bestScore: 90, completedAt: '2026-12-04T00:00:00.000Z' })
    expect(countCompleted(lessons, progress)).toBe(1)
  })

  it('starts from the chapter that matches the level', () => {
    expect(getNextLesson(lessons, empty, 'beginner').id).toBe('hiragana-01')
    expect(getNextLesson(lessons, empty, 'hiragana').id).toBe('katakana-01')
    expect(getNextLesson(lessons, empty, 'kana').id).toBe('n5-01-vocabulary')
    expect(getNextLesson(lessons, empty, null).id).toBe('hiragana-01')
  })

  it('labels lessons as done, next, skipped, or locked', () => {
    const progress = recordLessonResult(empty, 'n5-01-vocabulary', 100)
    const next = getNextLesson(lessons, progress, 'kana')
    const context = { lessons, level: 'kana', nextLessonId: next.id, progress }
    expect(next.id).toBe('n5-01-kanji')
    expect(getLessonStatus(lessons[14], context)).toBe('done')
    expect(getLessonStatus(lessons[15], context)).toBe('next')
    expect(getLessonStatus(lessons[0], context)).toBe('skipped')
    expect(getLessonStatus(lessons[20], context)).toBe('locked')
  })

  it('opens only the first lesson for a fresh beginner', () => {
    const context = { lessons, level: 'beginner', progress: empty }
    expect(isLessonUnlocked(lessons[0], context)).toBe(true)
    expect(isLessonUnlocked(lessons[1], context)).toBe(false)
    expect(getRequiredLesson(lessons[1], lessons).id).toBe('hiragana-01')
    expect(getRequiredLesson(lessons[0], lessons)).toBeNull()
  })

  it('keeps skipped chapters and the start chapter open for each level', () => {
    const kana = { lessons, level: 'kana', progress: empty }
    expect(isLessonUnlocked(lessons[0], kana)).toBe(true)
    expect(isLessonUnlocked(lessons[13], kana)).toBe(true)
    expect(isLessonUnlocked(lessons[14], kana)).toBe(true)
    expect(isLessonUnlocked(lessons[15], kana)).toBe(false)
    const hiragana = { lessons, level: 'hiragana', progress: empty }
    expect(isLessonUnlocked(lessons[7], hiragana)).toBe(true)
    expect(isLessonUnlocked(lessons[8], hiragana)).toBe(false)
  })

  it('opens the next lesson only after a pass', () => {
    const failed = recordLessonResult(empty, 'hiragana-01', 60)
    expect(isLessonUnlocked(lessons[1], { lessons, level: 'beginner', progress: failed })).toBe(false)
    const passed = recordLessonResult(failed, 'hiragana-01', 80)
    expect(isLessonUnlocked(lessons[1], { lessons, level: 'beginner', progress: passed })).toBe(true)
  })

  it('keeps lessons completed out of order open, and the lesson after them', () => {
    const progress = recordLessonResult(empty, 'hiragana-05', 90)
    const context = { lessons, level: 'beginner', progress }
    expect(isLessonUnlocked(lessons[4], context)).toBe(true)
    expect(isLessonUnlocked(lessons[5], context)).toBe(true)
    expect(isLessonUnlocked(lessons[2], context)).toBe(false)
    expect(getNextLesson(lessons, progress, 'beginner').id).toBe('hiragana-01')
  })

  it('stamps a chapter only when all its lessons passed', () => {
    const { chapters } = getCourse()
    let progress = empty
    for (const lesson of chapters[0].lessons.slice(0, 6)) progress = recordLessonResult(progress, lesson.id, 90)
    expect(getChapterStamps(chapters, progress)[0]).toMatchObject({ completed: 6, done: false, number: 1, total: 7 })
    progress = recordLessonResult(progress, chapters[0].lessons[6].id, 85)
    const stamps = getChapterStamps(chapters, progress)
    expect(stamps[0]).toMatchObject({ done: true, title: 'Hiragana' })
    expect(stamps.filter((stamp) => stamp.done)).toHaveLength(1)
    expect(stamps).toHaveLength(chapters.length)
  })
})
