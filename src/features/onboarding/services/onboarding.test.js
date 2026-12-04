import { describe, expect, it } from 'vitest'
import { DEFAULT_DAILY_GOAL_MINUTES, getStartRoute, readOnboarding, TOUR_STEPS } from './onboarding'

describe('onboarding service', () => {
  it('maps levels to start routes', () => {
    expect(getStartRoute('beginner')).toBe('/learn/kana/hiragana/vowels')
    expect(getStartRoute('hiragana')).toBe('/learn/kana/katakana/vowels')
    expect(getStartRoute('kana')).toBe('/learn/vocabulary')
    expect(getStartRoute(undefined)).toBe('/learn')
  })

  it('normalises stored records', () => {
    expect(readOnboarding(null)).toBeNull()
    expect(readOnboarding({ completedAt: '2026-12-04T00:00:00.000Z', level: 'kana', dailyGoalMinutes: 30 })).toEqual({
      completedAt: '2026-12-04T00:00:00.000Z',
      dailyGoalMinutes: 30,
      level: 'kana',
      tourCompletedAt: null,
    })
    expect(readOnboarding({ level: 'expert', dailyGoalMinutes: 99 })).toMatchObject({
      level: null,
      dailyGoalMinutes: DEFAULT_DAILY_GOAL_MINUTES,
    })
  })

  it('tours the five main destinations', () => {
    expect(TOUR_STEPS.map((step) => step.id)).toEqual(['home', 'learn', 'practice', 'review', 'progress'])
  })
})
