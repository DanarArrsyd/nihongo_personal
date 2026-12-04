import { useContext } from 'react'
import { CourseContext } from './courseContext'
import { getCourse } from './services/courseCatalog'
import { getNextLesson, readCourseProgress } from './services/courseProgress'

/** Course state; outside the provider it returns an empty, read-only course. */
export default function useCourse() {
  const value = useContext(CourseContext)
  if (value) return value
  const course = getCourse()
  const progress = readCourseProgress(null)
  return {
    completeLesson: () => {},
    completedCount: 0,
    course,
    level: null,
    nextLesson: getNextLesson(course.lessons, progress, null),
    progress,
    status: 'ready',
  }
}
