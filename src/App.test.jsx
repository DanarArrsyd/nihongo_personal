import { fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import App from './App'
import PersistenceProvider from './features/persistence/PersistenceProvider'

const progressAnalyticsMock = vi.hoisted(() => ({
  analytics: {
    dueReviewCount: 0,
    empty: true,
    history: [],
    modules: [
      { id: 'kana', label: 'Kana', japanese: 'かな', mastered: 0, percentage: 0, studied: 0, total: 2 },
      { id: 'vocabulary', label: 'Vocabulary', japanese: '言葉', mastered: 0, percentage: 0, studied: 0, total: 2 },
      { id: 'kanji', label: 'Kanji', japanese: '漢字', mastered: 0, percentage: 0, studied: 0, total: 1 },
      { id: 'grammar', label: 'Grammar', japanese: '文法', mastered: 0, percentage: 0, studied: 0, total: 1 },
    ],
    overall: { mastered: 0, percentage: 0, studied: 0, total: 6 },
    quizAccuracy: { correct: 0, percentage: 0, total: 0 },
    reviewAccuracy: { correct: 0, percentage: 0, total: 0 },
    streak: { best: 0, current: 0 },
    today: { minutes: 0, sessions: 0 },
    totalSessions: 0,
    weeklyActivity: Array.from({ length: 7 }, (_, index) => ({
      date: `2026-10-0${index + 1}`,
      day: `D${index + 1}`,
      minutes: 0,
      sessions: 0,
    })),
  },
  retry: vi.fn(),
  status: 'ready',
}))

const libraryFavoritesMock = vi.hoisted(() => ({
  favoriteKeys: new Set(),
  retry: vi.fn(),
  status: 'ready',
  toggleFavorite: vi.fn(),
}))

vi.mock('./features/progress/useProgressAnalytics.js', () => ({
  default: () => progressAnalyticsMock,
}))

vi.mock('./features/library/useLibraryFavorites.js', () => ({
  default: () => libraryFavoritesMock,
}))

function renderRoute(path) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <PersistenceProvider>
        <App />
      </PersistenceProvider>
    </MemoryRouter>,
  )
}

describe('application routes', () => {
  it.each([
    ['/', 'Beranda'],
    ['/learn', 'Belajar'],
    ['/practice', 'Latihan'],
    ['/review', 'Review'],
    ['/progress', 'Progres'],
    ['/data-safety', 'Data & cadangan'],
    ['/practice/writing/kana/hiragana/o', 'Tulis Hiragana'],
    ['/library', 'Pustaka'],
  ])('renders the %s route as %s', async (path, heading) => {
    renderRoute(path)

    expect(await screen.findByRole('heading', { name: heading, level: 1 }, { timeout: 10000 })).toBeInTheDocument()
  }, 15000)

  it('marks the current destination in the tab bar and the sidebar', () => {
    renderRoute('/review')

    const tabBar = screen.getByRole('navigation', { name: 'Navigasi tab' })
    const sidebar = screen.getByRole('navigation', { name: 'Navigasi utama' })
    expect(within(tabBar).getByRole('link', { name: 'Review' })).toHaveAttribute('aria-current', 'page')
    expect(within(sidebar).getByRole('link', { name: 'Review' })).toHaveAttribute('aria-current', 'page')
    expect(within(tabBar).getByRole('link', { name: 'Beranda' })).not.toHaveAttribute('aria-current')
  })

  it('reaches every primary destination from the mobile tab bar in one tap', () => {
    renderRoute('/')

    const tabBar = screen.getByRole('navigation', { name: 'Navigasi tab' })
    const links = within(tabBar).getAllByRole('link')
    expect(links.map((link) => link.getAttribute('href'))).toEqual(['/', '/learn', '/practice', '/review', '/progress'])

    fireEvent.click(within(tabBar).getByRole('link', { name: 'Progres' }))
    expect(within(tabBar).getByRole('link', { name: 'Progres' })).toHaveAttribute('aria-current', 'page')
  })

  it('links the mobile header to the library and the sidebar to backups', () => {
    renderRoute('/')

    expect(screen.getByRole('link', { name: 'Cari di Pustaka' })).toHaveAttribute('href', '/library')
    const secondary = screen.getByRole('navigation', { name: 'Navigasi lainnya' })
    expect(within(secondary).getByRole('link', { name: 'Data & cadangan' })).toHaveAttribute('href', '/data-safety')
  })

  it('offers quick starts for mixed quiz, flashcards, and writing on Latihan', () => {
    renderRoute('/practice')

    expect(screen.getByRole('link', { name: /^Flashcard/ })).toHaveAttribute('href', '/practice/flashcards')
    expect(screen.getByRole('link', { name: /^10 soal campuran/ })).toHaveAttribute('href', '/practice/mixed?mulai=1')
    expect(screen.getByRole('link', { name: /^Tulis kana/ })).toHaveAttribute('href', '/practice/writing/kana/hiragana/a')
    expect(screen.getByRole('link', { name: 'Hiragana Pengenalan' })).toBeVisible()
    expect(screen.getByRole('link', { name: 'Katakana Pengenalan' })).toBeVisible()
  })

  it('returns from an unknown route to the dashboard', () => {
    renderRoute('/missing-page')

    expect(screen.getByRole('heading', { name: 'Halaman tidak ditemukan' })).toBeInTheDocument()
    fireEvent.click(screen.getByRole('link', { name: 'Kembali ke Beranda' }))
    expect(screen.getByRole('heading', { name: 'Beranda', level: 1 })).toBeInTheDocument()
  })
})
