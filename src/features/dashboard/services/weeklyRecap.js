import { getWeekStart } from '../../progress/services/progressAnalytics.js'

/** Words studied, lessons passed, and study days in the last 7 days. */
export function createWeeklyRecap({ courseProgress, now = new Date(), weeklyActivity = [], weeklyStudied = {} }) {
  const start = getWeekStart(now)
  const lessonsPassed = Object.values(courseProgress?.lessons ?? {}).filter((entry) => {
    const passedAt = entry?.completedAt ? new Date(entry.completedAt) : null
    return passedAt && !Number.isNaN(passedAt.getTime()) && passedAt >= start
  }).length

  return {
    daysStudied: weeklyActivity.filter((day) => (day.sessions ?? 0) > 0).length,
    lessonsPassed,
    wordsStudied: weeklyStudied.vocabulary ?? 0,
  }
}
