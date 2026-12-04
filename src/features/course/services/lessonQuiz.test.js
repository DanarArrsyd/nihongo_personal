import { describe, expect, it } from 'vitest'
import { getCourse } from './courseCatalog.js'
import { createLessonQuiz } from './lessonQuiz.js'

const { lessonsById, lessons } = getCourse()

describe('createLessonQuiz', () => {
  it('asks only about the lesson items and covers each one', () => {
    for (const id of ['hiragana-01', 'katakana-03', 'n5-01-vocabulary', 'n5-02-kanji', 'n5-03-grammar']) {
      const lesson = lessonsById.get(id)
      const questions = createLessonQuiz(lesson)
      const expectedIds = new Set(lesson.itemIds.map((itemId) => (lesson.module === 'kana' ? `${lesson.script}:${itemId}` : itemId)))

      expect(questions.length, id).toBeGreaterThan(0)
      expect(questions.length, id).toBeLessThanOrEqual(10)
      expect(questions.every((question) => expectedIds.has(question.source.itemId)), id).toBe(true)
      if (lesson.itemIds.length <= 10) {
        expect(new Set(questions.map((question) => question.source.itemId)).size, id).toBe(Math.min(lesson.itemIds.length, questions.length))
      }
    }
  })

  it('builds a valid quiz for every lesson in the course', () => {
    lessons.forEach((lesson) => {
      expect(createLessonQuiz(lesson).length, lesson.id).toBeGreaterThanOrEqual(Math.min(3, lesson.itemIds.length))
    })
  })
})
