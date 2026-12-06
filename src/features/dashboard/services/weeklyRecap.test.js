import { describe, expect, it } from 'vitest'
import { buildProgressAnalytics } from '../../progress/services/progressAnalytics.js'
import { createWeeklyRecap } from './weeklyRecap.js'

const now = new Date(2026, 11, 5, 20, 0)
const totals = { grammar: 1, kana: 1, kanji: 1, vocabulary: 3 }

describe('createWeeklyRecap', () => {
  it('counts words, passed lessons, and study days in the last 7 days', () => {
    const analytics = buildProgressAnalytics({
      catalogTotals: totals,
      now,
      progress: [
        { itemType: 'vocabulary', itemId: 'a', status: 'learning', lastStudiedAt: new Date(2026, 11, 4).toISOString() },
        { itemType: 'vocabulary', itemId: 'b', status: 'mastered', lastStudiedAt: new Date(2026, 10, 29).toISOString() },
        { itemType: 'vocabulary', itemId: 'c', status: 'learning', lastStudiedAt: new Date(2026, 10, 20).toISOString() },
        { itemType: 'kanji', itemId: 'k', status: 'learning', lastStudiedAt: new Date(2026, 11, 5).toISOString() },
      ],
      studySessions: [
        { id: 's1', endedAt: new Date(2026, 11, 5, 9).toISOString(), duration: 60000, itemCount: 5 },
        { id: 's2', endedAt: new Date(2026, 11, 3, 9).toISOString(), duration: 60000, itemCount: 5 },
      ],
    })
    const recap = createWeeklyRecap({
      courseProgress: { lessons: {
        'hiragana-01': { completedAt: new Date(2026, 11, 2).toISOString(), bestScore: 90 },
        'hiragana-02': { completedAt: new Date(2026, 10, 1).toISOString(), bestScore: 90 },
        'hiragana-03': { completedAt: null, bestScore: 40 },
      } },
      now,
      weeklyActivity: analytics.weeklyActivity,
      weeklyStudied: analytics.weeklyStudied,
    })
    expect(recap).toEqual({ daysStudied: 2, lessonsPassed: 1, wordsStudied: 2 })
  })

  it('is all zero for a fresh user', () => {
    expect(createWeeklyRecap({ courseProgress: { lessons: {} }, now })).toEqual({ daysStudied: 0, lessonsPassed: 0, wordsStudied: 0 })
  })
})
