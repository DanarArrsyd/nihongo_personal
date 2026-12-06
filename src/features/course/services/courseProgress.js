export const COURSE_SETTING_KEY = 'course'
export const PASS_SCORE = 80

const START_CHAPTER = { beginner: 'hiragana', hiragana: 'katakana', kana: 'n5-01' }

export function isPassingScore(score) {
  return Number.isFinite(score) && score >= PASS_SCORE
}

/** Normalises the stored `course` record. */
export function readCourseProgress(value) {
  const lessons = value && typeof value === 'object' && value.lessons && typeof value.lessons === 'object' ? value.lessons : {}
  return {
    lessons: Object.fromEntries(Object.entries(lessons).filter(([, entry]) => entry && typeof entry === 'object').map(([id, entry]) => [id, {
      bestScore: Number.isFinite(entry.bestScore) ? entry.bestScore : null,
      completedAt: typeof entry.completedAt === 'string' ? entry.completedAt : null,
    }])),
  }
}

/** Records an attempt: keeps the best score and the first time the lesson passed. */
export function recordLessonResult(progress, lessonId, score, now = new Date()) {
  const current = progress.lessons[lessonId] ?? { bestScore: null, completedAt: null }
  return {
    ...progress,
    lessons: {
      ...progress.lessons,
      [lessonId]: {
        bestScore: Math.max(current.bestScore ?? 0, Number.isFinite(score) ? score : 0),
        completedAt: current.completedAt ?? (isPassingScore(score) ? now.toISOString() : null),
      },
    },
  }
}

export function isLessonComplete(progress, lessonId) {
  return Boolean(progress.lessons[lessonId]?.completedAt)
}

function getStartIndex(lessons, level) {
  const chapterId = START_CHAPTER[level]
  const index = chapterId ? lessons.findIndex((lesson) => lesson.chapterId === chapterId) : 0
  return Math.max(index, 0)
}

/** The recommended lesson: first unfinished one from the level's start chapter, then any earlier gap. */
export function getNextLesson(lessons, progress, level) {
  const start = getStartIndex(lessons, level)
  return lessons.slice(start).find((lesson) => !isLessonComplete(progress, lesson.id))
    ?? lessons.slice(0, start).find((lesson) => !isLessonComplete(progress, lesson.id))
    ?? null
}

/**
 * Lessons open in order: a lesson is unlocked when it is completed, sits at or
 * before the level's start chapter, or follows a completed lesson.
 */
export function isLessonUnlocked(lesson, { lessons, level, progress }) {
  if (isLessonComplete(progress, lesson.id)) return true
  const index = lessons.findIndex((candidate) => candidate.id === lesson.id)
  if (index <= getStartIndex(lessons, level)) return true
  return isLessonComplete(progress, lessons[index - 1].id)
}

/** The lesson that has to be passed before a locked lesson opens. */
export function getRequiredLesson(lesson, lessons) {
  const index = lessons.findIndex((candidate) => candidate.id === lesson.id)
  return index > 0 ? lessons[index - 1] : null
}

/** done, next, skipped (before the start chapter and unfinished), open, or locked. */
export function getLessonStatus(lesson, context) {
  const { lessons, level, nextLessonId, progress } = context
  if (isLessonComplete(progress, lesson.id)) return 'done'
  if (lesson.id === nextLessonId) return 'next'
  const index = lessons.findIndex((candidate) => candidate.id === lesson.id)
  if (index < getStartIndex(lessons, level)) return 'skipped'
  return isLessonUnlocked(lesson, context) ? 'open' : 'locked'
}

export function countCompleted(lessons, progress) {
  return lessons.filter((lesson) => isLessonComplete(progress, lesson.id)).length
}

/** One stamp per chapter: completed when every lesson in it has passed. */
export function getChapterStamps(chapters, progress) {
  return chapters.map((chapter, index) => {
    const completed = chapter.lessons.filter((lesson) => isLessonComplete(progress, lesson.id)).length
    return {
      completed,
      done: chapter.lessons.length > 0 && completed === chapter.lessons.length,
      id: chapter.id,
      number: index + 1,
      title: chapter.title,
      total: chapter.lessons.length,
    }
  })
}
