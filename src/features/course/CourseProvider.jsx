import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { getProgress, setProgressStatus } from '../../db/progressRepository.js'
import { getSetting, setSetting } from '../../db/settingsRepository.js'
import useOnboarding from '../onboarding/useOnboarding'
import { CourseContext } from './courseContext'
import { getCourse } from './services/courseCatalog'
import {
  COURSE_SETTING_KEY,
  countCompleted,
  getNextLesson,
  isPassingScore,
  readCourseProgress,
  recordLessonResult,
} from './services/courseProgress'
import { getLessonProgressRefs } from './services/lessonItems'

const defaultRepositories = { getProgress, getSetting, setProgressStatus, setSetting }

/** Marks lesson items as "learning" unless they already have a later status. */
async function markItemsLearning(lesson, repositories) {
  const timestamp = new Date()
  for (const ref of getLessonProgressRefs(lesson)) {
    const record = await repositories.getProgress(ref.itemType, ref.itemId)
    if (!record || !record.status || record.status === 'new') {
      await repositories.setProgressStatus({ ...ref, status: 'learning', timestamp })
    }
  }
}

/**
 * Course progress for Jalur Belajar, stored as one `course` record in `settings`.
 * Storage problems are logged; the course still works for the current visit.
 */
export default function CourseProvider({ children, repositories = defaultRepositories }) {
  const course = getCourse()
  const { level } = useOnboarding()
  const [progress, setProgress] = useState(() => readCourseProgress(null))
  const [status, setStatus] = useState('loading')
  const progressRef = useRef(progress)

  useEffect(() => {
    let active = true
    Promise.resolve()
      .then(() => repositories.getSetting(COURSE_SETTING_KEY))
      .then((value) => {
        if (!active) return
        const stored = readCourseProgress(value)
        progressRef.current = stored
        setProgress(stored)
        setStatus('ready')
      })
      .catch((error) => {
        console.warn('Course progress could not be loaded', error)
        if (active) setStatus('ready')
      })
    return () => { active = false }
  }, [repositories])

  const completeLesson = useCallback((lessonId, score) => {
    const next = recordLessonResult(progressRef.current, lessonId, score)
    progressRef.current = next
    setProgress(next)
    const lesson = course.lessonsById.get(lessonId)
    Promise.resolve()
      .then(() => repositories.setSetting(COURSE_SETTING_KEY, next))
      .then(() => (isPassingScore(score) && lesson ? markItemsLearning(lesson, repositories) : undefined))
      .catch((error) => console.warn('Course progress could not be saved', error))
  }, [course.lessonsById, repositories])

  const value = useMemo(() => {
    const nextLesson = getNextLesson(course.lessons, progress, level)
    return {
      completeLesson,
      completedCount: countCompleted(course.lessons, progress),
      course,
      level,
      nextLesson,
      progress,
      status,
    }
  }, [completeLesson, course, level, progress, status])

  return <CourseContext.Provider value={value}>{children}</CourseContext.Provider>
}
