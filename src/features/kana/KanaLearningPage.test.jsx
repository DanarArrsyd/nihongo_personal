import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import App from '../../App'
import PersistenceProvider from '../persistence/PersistenceProvider'

function renderRoute(path) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <PersistenceProvider>
        <App />
      </PersistenceProvider>
    </MemoryRouter>,
  )
}

describe('Kana learning', () => {
  it('opens Hiragana and Katakana from Learn overview', () => {
    renderRoute('/learn')

    expect(screen.getByRole('heading', { name: 'Belajar', level: 1 })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /^Hiragana/ })).toHaveAttribute(
      'href',
      '/learn/kana/hiragana/vowels',
    )
    expect(screen.getByRole('link', { name: /^Katakana/ })).toHaveAttribute(
      'href',
      '/learn/kana/katakana/vowels',
    )
  })

  it.each([
    ['/learn/kana/hiragana/vowels', 'Hiragana', 'あ, a'],
    ['/learn/kana/katakana/vowels', 'Katakana', 'ア, a'],
  ])('renders shared script learning at %s', (path, heading, firstCharacter) => {
    renderRoute(path)

    expect(screen.getByRole('heading', { name: heading, level: 1 })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Vowels' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: firstCharacter })).toBeInTheDocument()
  })

  it('changes group and selected character detail', () => {
    renderRoute('/learn/kana/hiragana/vowels')

    fireEvent.click(screen.getByRole('link', { name: 'K Group' }))
    expect(screen.getByRole('heading', { name: 'K Group' })).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'き, ki' }))
    expect(screen.getByRole('region', { name: 'Detail huruf' })).toHaveTextContent('き')
    expect(screen.getByRole('region', { name: 'Detail huruf' })).toHaveTextContent('ki')
    expect(screen.getByRole('link', { name: 'Latihan menulis き' }))
      .toHaveAttribute('href', '/practice/writing/kana/hiragana/ki')
  })

  it('tracks learned characters only in current session', () => {
    renderRoute('/learn/kana/hiragana/vowels')

    expect(screen.getByText('0 dari 104 dipelajari')).toBeVisible()
    fireEvent.click(screen.getByRole('button', { name: 'Tandai あ sudah dipelajari' }))

    expect(screen.getByText('1 dari 104 dipelajari')).toBeVisible()
    expect(screen.getByText('Dipelajari')).toBeVisible()
  })

  it('shows pronunciation fallback without browser speech support', () => {
    renderRoute('/learn/kana/hiragana/vowels')

    fireEvent.click(screen.getByRole('button', { name: 'Dengarkan あ' }))

    expect(screen.getByRole('status')).toHaveTextContent(
      'Japanese pronunciation is not available in this browser.',
    )
  })

  it('shows safe recovery for an invalid Kana path', () => {
    renderRoute('/learn/kana/romaji/vowels')

    expect(screen.getByRole('heading', { name: 'Materi kana tidak ditemukan' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Kembali ke Belajar' })).toHaveAttribute('href', '/learn')
  })

  it('moves between sound groups with the pager and a swipe', () => {
    renderRoute('/learn/kana/hiragana/vowels')

    fireEvent.click(screen.getByRole('link', { name: 'Berikutnya: K Group' }))
    expect(screen.getByRole('heading', { name: 'K Group' })).toBeInTheDocument()

    const grid = screen.getByRole('button', { name: 'か, ka' })
    fireEvent.pointerDown(grid, { pointerId: 1, pointerType: 'touch', clientX: 50, clientY: 200 })
    fireEvent.pointerMove(grid, { pointerId: 1, pointerType: 'touch', clientX: 150, clientY: 200 })
    fireEvent.pointerUp(grid, { pointerId: 1, pointerType: 'touch', clientX: 250, clientY: 200 })
    expect(screen.getByRole('heading', { name: 'Vowels' })).toBeInTheDocument()
  })
})
