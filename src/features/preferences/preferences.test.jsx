import { fireEvent, render, screen, waitFor, within } from '@testing-library/react'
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
    expect(readPreferences(null)).toEqual({ furigana: null, sound: false, textSize: 'normal' })
    expect(readPreferences({ furigana: true, sound: true, textSize: 'large' })).toEqual({ furigana: true, sound: true, textSize: 'large' })
    expect(readPreferences({ furigana: 'yes', sound: 'loud', textSize: 'huge' })).toEqual({ furigana: null, sound: false, textSize: 'normal' })
  })

  it('turns furigana on for kana beginners until the user chooses', () => {
    expect(resolveFurigana({ furigana: null }, 'beginner')).toBe(true)
    expect(resolveFurigana({ furigana: null }, 'hiragana')).toBe(true)
    expect(resolveFurigana({ furigana: null }, 'kana')).toBe(false)
    expect(resolveFurigana({ furigana: null }, null)).toBe(false)
    expect(resolveFurigana({ furigana: true }, 'kana')).toBe(true)
  })
})

describe('answer sounds', () => {
  it('saves the sound choice', async () => {
    const { repositories } = setup()
    await waitFor(() => expect(repositories.getSetting).toHaveBeenCalled())
    fireEvent.click(within(screen.getByRole('group', { name: 'Bunyi saat menjawab' })).getByRole('radio', { name: 'Nyala' }))
    await waitFor(() => expect(repositories.setSetting).toHaveBeenCalledWith('preferences', { furigana: null, sound: true, textSize: 'normal' }))
  })

  it('plays quietly through Web Audio and fails safely without it', async () => {
    const { playAnswerSound } = await import('../../services/answerSound.js')
    const original = window.AudioContext
    window.AudioContext = undefined
    expect(playAnswerSound(true)).toBe(false)
    const started = []
    window.AudioContext = class {
      constructor() { this.currentTime = 0; this.state = 'running'; this.destination = {} }
      createOscillator() { return { frequency: {}, connect: (node) => node, start: (time) => started.push(time), stop: () => {} } }
      createGain() { return { gain: { setValueAtTime() {}, linearRampToValueAtTime() {}, exponentialRampToValueAtTime() {} }, connect: (node) => node } }
    }
    expect(playAnswerSound(true)).toBe(true)
    expect(started).toHaveLength(2)
    window.AudioContext = original
  })
})

describe('PreferencesProvider', () => {
  it('saves a larger text size and applies it to the page', async () => {
    const { repositories } = setup()
    await waitFor(() => expect(repositories.getSetting).toHaveBeenCalled())
    fireEvent.click(screen.getByRole('radio', { name: 'Besar' }))
    expect(document.documentElement.dataset.textSize).toBe('large')
    await waitFor(() => expect(repositories.setSetting).toHaveBeenCalledWith('preferences', { furigana: null, sound: false, textSize: 'large' }))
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
    const furiganaGroup = screen.getByRole('group', { name: 'Furigana di contoh kalimat' })
    expect(within(furiganaGroup).getByRole('radio', { name: 'Nyala' })).toBeChecked()
    expect(within(screen.getByRole('group', { name: 'Bunyi saat menjawab' })).getByRole('radio', { name: 'Mati' })).toBeChecked()
  })
})
