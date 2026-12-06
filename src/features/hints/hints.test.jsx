import { act, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import FlashcardCoach from './components/FlashcardCoach'
import SwipeHint from './components/SwipeHint'
import HintsProvider from './HintsProvider'
import { HINT_IDS, readHints } from './services/hints'
import useHint, { useResetHints } from './useHint'

function setTouch(coarse) {
  window.matchMedia = (query) => ({
    matches: query === '(pointer: coarse)' ? coarse : false,
    addEventListener() {},
    removeEventListener() {},
  })
}

afterEach(() => { delete window.matchMedia })

function repos(stored = null) {
  return { getSetting: vi.fn(() => Promise.resolve(stored)), setSetting: vi.fn(() => Promise.resolve()) }
}

function Probe({ id }) {
  const hint = useHint(id)
  const reset = useResetHints()
  return (
    <div>
      <p>{hint.show ? 'tampil' : 'tersembunyi'}</p>
      <button type="button" onClick={hint.dismiss}>tutup</button>
      <button type="button" onClick={hint.replay}>ulang</button>
      <button type="button" onClick={reset}>reset</button>
    </div>
  )
}

describe('hint storage', () => {
  it('keeps only known hint ids', () => {
    expect(readHints({ seen: { 'flashcard-swipe': '2026-12-06T00:00:00.000Z', other: 'x' } })).toEqual({ seen: { 'flashcard-swipe': '2026-12-06T00:00:00.000Z' } })
    expect(readHints(null)).toEqual({ seen: {} })
  })

  it('shows a hint once, then remembers it was seen', async () => {
    const repositories = repos()
    render(<HintsProvider repositories={repositories}><Probe id={HINT_IDS.flashcardSwipe} /></HintsProvider>)
    expect(await screen.findByText('tampil')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'tutup' }))
    expect(screen.getByText('tersembunyi')).toBeInTheDocument()
    await waitFor(() => expect(repositories.setSetting).toHaveBeenCalledWith('hints', { seen: { 'flashcard-swipe': expect.any(String) } }))
    fireEvent.click(screen.getByRole('button', { name: 'ulang' }))
    expect(screen.getByText('tampil')).toBeInTheDocument()
  })

  it('stays hidden for a seen hint until all hints are reset', async () => {
    const repositories = repos({ seen: { 'swipe-items': '2026-12-06T00:00:00.000Z' } })
    render(<HintsProvider repositories={repositories}><Probe id={HINT_IDS.swipeItems} /></HintsProvider>)
    await waitFor(() => expect(repositories.getSetting).toHaveBeenCalled())
    expect(screen.getByText('tersembunyi')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'reset' }))
    expect(screen.getByText('tampil')).toBeInTheDocument()
  })

  it('never shows outside the provider', () => {
    render(<Probe id={HINT_IDS.flashcardSwipe} />)
    expect(screen.getByText('tersembunyi')).toBeInTheDocument()
  })
})

describe('SwipeHint', () => {
  it('appears only on touch screens and closes with Oke', async () => {
    setTouch(true)
    render(<HintsProvider repositories={repos()}><SwipeHint id={HINT_IDS.swipePages} text="Geser untuk pindah halaman." /></HintsProvider>)
    expect(await screen.findByRole('note')).toHaveTextContent('Geser untuk pindah halaman.')
    fireEvent.click(screen.getByRole('button', { name: 'Oke' }))
    expect(screen.queryByRole('note')).not.toBeInTheDocument()
  })

  it('stays hidden with a mouse', async () => {
    setTouch(false)
    const repositories = repos()
    render(<HintsProvider repositories={repositories}><SwipeHint id={HINT_IDS.swipePages} text="Geser." /></HintsProvider>)
    await waitFor(() => expect(repositories.getSetting).toHaveBeenCalled())
    expect(screen.queryByRole('note')).not.toBeInTheDocument()
  })
})

describe('FlashcardCoach', () => {
  it('explains the gestures, then lets the learner try right and left', () => {
    vi.useFakeTimers()
    const onClose = vi.fn()
    render(<FlashcardCoach onClose={onClose} />)
    expect(screen.getByRole('dialog', { name: 'Ketuk, lalu geser' })).toBeInTheDocument()
    expect(screen.getByRole('dialog')).toHaveTextContent('Geser ke kanan = Good')
    fireEvent.click(screen.getByRole('button', { name: /Coba sendiri/ }))
    expect(screen.getByText(/Geser kartu ke kanan/)).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: /Geser kiri/ }))
    expect(screen.getByRole('status')).toHaveTextContent('Itu ke kiri')
    fireEvent.click(screen.getByRole('button', { name: /Geser kanan/ }))
    act(() => { vi.advanceTimersByTime(400) })
    expect(screen.getByText(/Sekarang geser ke kiri/)).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: /Geser kiri/ }))
    act(() => { vi.advanceTimersByTime(400) })
    expect(screen.getByRole('dialog', { name: 'Mantap, kamu siap!' })).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Mulai belajar' }))
    expect(onClose).toHaveBeenCalled()
    vi.useRealTimers()
  })

  it('can be skipped with the button or Escape', () => {
    const onClose = vi.fn()
    render(<FlashcardCoach onClose={onClose} />)
    fireEvent.keyDown(document, { key: 'Escape' })
    fireEvent.click(screen.getByRole('button', { name: 'Lewati' }))
    expect(onClose).toHaveBeenCalledTimes(2)
  })
})
