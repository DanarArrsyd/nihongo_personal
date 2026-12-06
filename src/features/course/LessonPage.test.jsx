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
    expect(screen.getByRole('region', { name: 'Ringkasan jalur' })).toHaveTextContent('0 dari 64 pelajaran selesai')
    expect(screen.getByRole('link', { name: /Lanjutkan Pelajaran 1/ })).toHaveAttribute('href', '/learn/path/hiragana-01')
    expect(screen.getByRole('link', { name: /^Pelajaran 1: Hiragana · Vokal, Berikutnya$/ })).toBeInTheDocument()
  })

  it('opens the chapter of the next lesson and pages between chapters', () => {
    const course = getCourse()
    renderWithCourse('/learn/path', { level: 'kana', nextLesson: course.lessons[14] })
    expect(screen.getByRole('heading', { name: /Bab 3 ·/, level: 2 })).toBeInTheDocument()
    expect(screen.getByText(/^Bab 3 dari \d+ · geser/)).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Bab 1' }))
    expect(screen.getByRole('heading', { name: /Bab 1 ·\s?Hiragana/, level: 2 })).toBeInTheDocument()
    window.sessionStorage.clear()
  })

  it('shows later lessons as locked rows without links', () => {
    renderWithCourse('/learn/path')
    expect(screen.queryByRole('link', { name: /^Pelajaran 2:/ })).not.toBeInTheDocument()
    expect(screen.getAllByText('Terkunci · selesaikan Pelajaran 1 dulu')).toHaveLength(1)
    expect(screen.getByText('Terkunci · selesaikan Pelajaran 2 dulu')).toBeInTheDocument()
  })

  it('shows a locked page for a lesson opened by URL', () => {
    renderWithCourse('/learn/path/hiragana-03')
    expect(screen.getByRole('heading', { name: 'Pelajaran ini masih terkunci', level: 1 })).toBeInTheDocument()
    expect(screen.getByText(/Lulus dulu Pelajaran 2/)).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /Lanjutkan Pelajaran 1/ })).toHaveAttribute('href', '/learn/path/hiragana-01')
  })

  it('opens a lesson once the one before it is passed', () => {
    const course = getCourse()
    renderWithCourse('/learn/path/hiragana-02', {
      nextLesson: course.lessons[1],
      progress: { lessons: { 'hiragana-01': { bestScore: 90, completedAt: '2026-12-05T00:00:00.000Z' } } },
    })
    expect(screen.queryByRole('heading', { name: 'Pelajaran ini masih terkunci' })).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Mulai cek singkat|Item berikutnya/ })).toBeInTheDocument()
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
