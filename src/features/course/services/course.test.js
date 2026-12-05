import { describe, expect, it } from 'vitest'
import { createCourse, getCourse } from './courseCatalog.js'
import {
  countCompleted,
  getLessonStatus,
  getNextLesson,
  isPassingScore,
  readCourseProgress,
  recordLessonResult,
} from './courseProgress.js'

describe('course catalogue', () => {
  const course = getCourse()

  it('builds 54 lessons with stable, unique ids', () => {
    expect(course.lessons).toHaveLength(54)
    expect(new Set(course.lessons.map((lesson) => lesson.id)).size).toBe(54)
    expect(course.lessons[0]).toMatchObject({ id: 'hiragana-01', module: 'kana', script: 'hiragana', number: 1 })
    expect(course.lessons[14]).toMatchObject({ id: 'n5-01-vocabulary', number: 15 })
    expect(course.chapters.map((chapter) => chapter.id).slice(0, 3)).toEqual(['hiragana', 'katakana', 'n5-01'])
    expect(course.lessons[44]).toMatchObject({ id: 'n5-11-vocabulary', number: 45 })
    expect(course.chapters.at(-1).lessons.map((lesson) => lesson.id)).toEqual(['n5-20-vocabulary'])
  })

  it('uses every item exactly once per module', () => {
    const ids = (module) => course.lessons.filter((lesson) => lesson.module === module && lesson.script !== 'katakana').flatMap((lesson) => lesson.itemIds)
    expect(ids('vocabulary')).toHaveLength(200)
    expect(ids('kanji')).toHaveLength(60)
    expect(ids('grammar')).toHaveLength(30)
    expect(new Set(ids('vocabulary')).size).toBe(200)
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

  it('labels lessons as done, next, skipped, or open', () => {
    const progress = recordLessonResult(empty, 'n5-01-vocabulary', 100)
    const next = getNextLesson(lessons, progress, 'kana')
    const context = { lessons, level: 'kana', nextLessonId: next.id, progress }
    expect(next.id).toBe('n5-01-kanji')
    expect(getLessonStatus(lessons[14], context)).toBe('done')
    expect(getLessonStatus(lessons[15], context)).toBe('next')
    expect(getLessonStatus(lessons[0], context)).toBe('skipped')
    expect(getLessonStatus(lessons[20], context)).toBe('open')
  })
})
