import { fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it, vi } from 'vitest'
import MistakeBookPage from './MistakeBookPage'
import MistakePracticePage from './MistakePracticePage'
import { buildMistakeBook } from './services/mistakeBook'
import { resolveMistakeEntries } from './services/mistakeItems'

vi.mock('../persistence/useQuizPersistence.js', () => ({ default: () => ({ onComplete: vi.fn(), onResponse: vi.fn() }) }))

const history = [
  { itemType: 'vocabulary', itemId: 'n5-vocab-001', result: false, userAnswer: 'minum', correctAnswer: 'makan', questionType: 'multiple_choice', timestamp: '2026-12-06T08:00:00.000Z' },
  { itemType: 'kanji', itemId: 'n5-kanji-001', result: false, userAnswer: 'air', correctAnswer: 'makan, makanan', questionType: 'multiple_choice', timestamp: '2026-12-06T08:05:00.000Z' },
  { itemType: 'vocabulary', itemId: 'n5-vocab-002', result: false, userAnswer: 'makan', correctAnswer: 'minum', questionType: 'multiple_choice', timestamp: '2026-12-06T08:10:00.000Z' },
]

function fakeBook(overrides = {}) {
  const dismiss = vi.fn()
  const book = {
    dismiss,
    entries: resolveMistakeEntries(buildMistakeBook(history)),
    history,
    reload: vi.fn(),
    settings: { dismissed: {} },
    status: 'ready',
    ...overrides,
  }
  return { book, useBook: () => book }
}

function renderPage(Page, useBook) {
  return render(<MemoryRouter><Page useBook={useBook} /></MemoryRouter>)
}

describe('MistakeBookPage', () => {
  it('summarises mistakes, shows the last wrong answer, and filters by module', () => {
    const { useBook } = fakeBook()
    renderPage(MistakeBookPage, useBook)
    expect(screen.getByRole('heading', { name: 'Buku Kesalahan', level: 1 })).toBeInTheDocument()
    expect(screen.getByRole('region', { name: 'Ringkasan kesalahan' })).toHaveTextContent('3 item perlu diulang')
    expect(screen.getByRole('link', { name: /Latihan kesalahan/ })).toHaveAttribute('href', '/practice/mistakes/latihan')
    const list = screen.getByRole('region', { name: 'Daftar kesalahan' })
    expect(within(list).getAllByRole('listitem')).toHaveLength(3)
    expect(within(list).getAllByText('minum', { exact: false }).length).toBeGreaterThan(0)
    fireEvent.click(screen.getByRole('radio', { name: 'Kanji (1)' }))
    expect(within(list).getAllByRole('listitem')).toHaveLength(1)
    window.sessionStorage.clear()
  })

  it('marks an item as understood', () => {
    const { book, useBook } = fakeBook()
    renderPage(MistakeBookPage, useBook)
    fireEvent.click(screen.getByRole('button', { name: 'Tandai 食べる sudah paham' }))
    expect(book.dismiss).toHaveBeenCalledWith('vocabulary:n5-vocab-001')
    expect(screen.getByRole('status')).toHaveTextContent('食べる ditandai sudah paham')
  })

  it('shows an empty state when there are no mistakes', () => {
    const { useBook } = fakeBook({ entries: [], history: [] })
    renderPage(MistakeBookPage, useBook)
    expect(screen.getByRole('heading', { name: 'Belum ada kesalahan' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Ke Latihan' })).toHaveAttribute('href', '/practice')
  })
})

describe('MistakePracticePage', () => {
  it('asks only about mistake-book items', () => {
    const { useBook } = fakeBook()
    renderPage(MistakePracticePage, useBook)
    expect(screen.getByText('Latihan kesalahan')).toBeInTheDocument()
    expect(document.body.textContent).toMatch(/Soal\s*1\s*dari\s*6/)
  })

  it('explains when there is nothing to practise', () => {
    const { useBook } = fakeBook({ entries: [], history: [] })
    renderPage(MistakePracticePage, useBook)
    expect(screen.getByRole('heading', { name: 'Tidak ada yang perlu diulang' })).toBeInTheDocument()
  })
})
