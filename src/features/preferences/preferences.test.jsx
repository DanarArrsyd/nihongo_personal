import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import JapaneseSentence from '../../components/ui/JapaneseSentence'
import DisplaySettings from './components/DisplaySettings'
import FuriganaToggle from './components/FuriganaToggle'
import PreferencesProvider from './PreferencesProvider'
import { readPreferences, resolveFurigana } from './services/preferences'

function setup(stored = null) {
  const repositories = { getSetting: vi.fn(() => Promise.resolve(stored)), setSetting: vi.fn(() => Promise.resolve()) }
  const view = render(
    <PreferencesProvider repositories={repositories}>
      <DisplaySettings />
      <FuriganaToggle />
      <JapaneseSentence japanese="私はパンを食べます。" reading="わたしはパンをたべます。" />
    </PreferencesProvider>,
  )
  return { repositories, ...view }
}

describe('preference rules', () => {
  it('normalises stored values', () => {
    expect(readPreferences(null)).toEqual({ furigana: null, textSize: 'normal' })
    expect(readPreferences({ furigana: true, textSize: 'large' })).toEqual({ furigana: true, textSize: 'large' })
    expect(readPreferences({ furigana: 'yes', textSize: 'huge' })).toEqual({ furigana: null, textSize: 'normal' })
  })

  it('turns furigana on for kana beginners until the user chooses', () => {
    expect(resolveFurigana({ furigana: null }, 'beginner')).toBe(true)
    expect(resolveFurigana({ furigana: null }, 'hiragana')).toBe(true)
    expect(resolveFurigana({ furigana: null }, 'kana')).toBe(false)
    expect(resolveFurigana({ furigana: null }, null)).toBe(false)
    expect(resolveFurigana({ furigana: true }, 'kana')).toBe(true)
  })
})

describe('PreferencesProvider', () => {
  it('saves a larger text size and applies it to the page', async () => {
    const { repositories } = setup()
    await waitFor(() => expect(repositories.getSetting).toHaveBeenCalled())
    fireEvent.click(screen.getByRole('radio', { name: 'Besar' }))
    expect(document.documentElement.dataset.textSize).toBe('large')
    await waitFor(() => expect(repositories.setSetting).toHaveBeenCalledWith('preferences', { furigana: null, textSize: 'large' }))
    fireEvent.click(screen.getByRole('radio', { name: 'Normal' }))
    expect(document.documentElement.dataset.textSize).toBeUndefined()
  })

  it('shows the reading above kanji when furigana is switched on', async () => {
    const { container } = setup()
    await screen.findByRole('button', { name: /Furigana mati/ })
    expect(screen.getByText('わたしはパンをたべます。')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: /Furigana mati/ }))
    expect(screen.getByRole('button', { name: /Furigana nyala/ })).toHaveAttribute('aria-pressed', 'true')
    expect(container.querySelectorAll('ruby rt')).toHaveLength(3)
    expect(screen.queryByText('わたしはパンをたべます。')).not.toBeInTheDocument()
  })

  it('keeps a stored furigana choice', async () => {
    const { container } = setup({ furigana: true, textSize: 'normal' })
    await waitFor(() => expect(container.querySelectorAll('ruby rt').length).toBeGreaterThan(1))
    expect(screen.getByRole('radio', { name: 'Nyala' })).toBeChecked()
  })
})
