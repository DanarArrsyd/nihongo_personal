import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { describe, expect, it, vi } from 'vitest'
import { CourseContext } from './courseContext'
import LearningPathPage from './LearningPathPage'
import LessonPage from './LessonPage'
import { getCourse } from './services/courseCatalog'
import { readCourseProgress } from './services/courseProgress'

vi.mock('../persistence/useQuizPersistence.js', () => ({ default: () => ({ onComplete: vi.fn(), onResponse: vi.fn() }) }))

function renderWithCourse(path, overrides = {}) {
  const course = getCourse()
  const value = {
    completeLesson: vi.fn(),
    completedCount: 0,
    course,
    level: 'beginner',
    nextLesson: course.lessons[0],
    progress: readCourseProgress(null),
    status: 'ready',
    ...overrides,
  }
  render(
    <CourseContext.Provider value={value}>
      <MemoryRouter initialEntries={[path]}>
        <Routes>
          <Route path="/learn/path" element={<LearningPathPage />} />
          <Route path="/learn/path/:lessonId" element={<LessonPage />} />
        </Routes>
      </MemoryRouter>
    </CourseContext.Provider>,
  )
  return value
}

const ANSWERS = { あ: 'a', い: 'i', う: 'u', え: 'e', お: 'o', a: 'あ', i: 'い', u: 'う', e: 'え', o: 'お' }

function answerAllCorrectly() {
  for (let guard = 0; guard < 20; guard += 1) {
    const group = document.querySelector('[aria-label="Pilihan jawaban"]')
    if (!group) break
    const prompt = group.closest('section').querySelector('h2').textContent.trim()
    const option = [...group.querySelectorAll('button')].find((button) => button.textContent.trim() === ANSWERS[prompt])
    fireEvent.click(option)
    const [next] = screen.queryAllByRole('button', { name: 'Soal berikutnya' })
    if (!next || next.disabled) break
    fireEvent.click(next)
  }
}

describe('Jalur Belajar', () => {
  it('lists chapters with the next lesson highlighted', () => {
    renderWithCourse('/learn/path')
    expect(screen.getByRole('heading', { name: 'Jalur Belajar', level: 1 })).toBeInTheDocument()
    expect(screen.getByRole('region', { name: 'Ringkasan jalur' })).toHaveTextContent('0 dari 44 pelajaran selesai')
    expect(screen.getByRole('link', { name: /Lanjutkan Pelajaran 1/ })).toHaveAttribute('href', '/learn/path/hiragana-01')
    expect(screen.getByRole('link', { name: /^Pelajaran 1: Hiragana · Vokal, Berikutnya$/ })).toBeInTheDocument()
  })

  it('studies the items, takes the check, and records a pass', () => {
    const value = renderWithCourse('/learn/path/hiragana-01')

    expect(screen.getByText('Item 1 dari 5 · geser atau pakai tombol untuk pindah')).toBeInTheDocument()
    for (let index = 0; index < 4; index += 1) fireEvent.click(screen.getByRole('button', { name: /Item berikutnya/ }))
    fireEvent.click(screen.getByRole('button', { name: /Mulai cek singkat/ }))

    expect(screen.getByRole('heading', { name: 'Hiragana · Vokal', level: 1 })).toBeInTheDocument()
    answerAllCorrectly()

    expect(value.completeLesson).toHaveBeenCalledWith('hiragana-01', 100)
    expect(screen.getByText('Pelajaran selesai')).toBeInTheDocument()
  })

  it('shows recovery for an unknown lesson', () => {
    renderWithCourse('/learn/path/not-real')
    expect(screen.getByRole('heading', { name: 'Pelajaran tidak ditemukan' })).toBeInTheDocument()
  })
})
