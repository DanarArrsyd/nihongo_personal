import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom'
import { describe, expect, it, vi } from 'vitest'
import OnboardingProvider from './OnboardingProvider'
import useOnboarding from './useOnboarding'

function Location() {
  return <p data-testid="location">{useLocation().pathname}</p>
}

function Goal() {
  const { dailyGoalMinutes, startTour } = useOnboarding()
  return (
    <>
      <p data-testid="goal">{dailyGoalMinutes}</p>
      <button type="button" onClick={startTour}>Ulangi panduan</button>
    </>
  )
}

function renderProvider(stored = null) {
  const repositories = {
    getSetting: vi.fn().mockResolvedValue(stored),
    setSetting: vi.fn().mockResolvedValue(undefined),
  }
  render(
    <MemoryRouter initialEntries={['/']}>
      <OnboardingProvider repositories={repositories}>
        <nav>
          {['home', 'learn', 'practice', 'review', 'progress'].map((id) => <a key={id} href="/" data-tour={id}>{id}</a>)}
        </nav>
        <Goal />
        <Routes><Route path="*" element={<Location />} /></Routes>
      </OnboardingProvider>
    </MemoryRouter>,
  )
  return repositories
}

describe('OnboardingProvider', () => {
  it('walks a first visitor through the welcome and straight to study', async () => {
    const repositories = renderProvider()

    expect(await screen.findByRole('dialog', { name: 'Selamat datang di Shiori' })).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: /Mulai/ }))
    fireEvent.click(screen.getByRole('radio', { name: /Sudah bisa kana/ }))
    fireEvent.click(screen.getByRole('button', { name: /Lanjut/ }))
    fireEvent.click(screen.getByRole('radio', { name: /30 menit/ }))
    fireEvent.click(screen.getByRole('button', { name: /Lanjut/ }))
    fireEvent.click(screen.getByRole('button', { name: 'Langsung belajar' }))

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(screen.getByTestId('location')).toHaveTextContent('/learn/vocabulary')
    expect(screen.getByTestId('goal')).toHaveTextContent('30')
    await waitFor(() => expect(repositories.setSetting).toHaveBeenCalledWith('onboarding', expect.objectContaining({
      level: 'kana',
      dailyGoalMinutes: 30,
      completedAt: expect.any(String),
    })))
  })

  it('runs the five-step tour and starts learning at the end', async () => {
    renderProvider()

    await screen.findByRole('dialog', { name: 'Selamat datang di Shiori' })
    fireEvent.click(screen.getByRole('button', { name: /Mulai/ }))
    fireEvent.click(screen.getByRole('button', { name: /Lanjut/ }))
    fireEvent.click(screen.getByRole('button', { name: /Lanjut/ }))
    fireEvent.click(screen.getByRole('button', { name: 'Lihat tur singkat' }))

    for (const title of ['Beranda', 'Belajar', 'Latihan', 'Review']) {
      expect(screen.getByRole('dialog', { name: title })).toBeInTheDocument()
      fireEvent.click(screen.getByRole('button', { name: 'Lanjut' }))
    }
    expect(screen.getByRole('dialog', { name: 'Progres' })).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Mulai belajar' }))

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(screen.getByTestId('location')).toHaveTextContent('/learn/kana/hiragana/vowels')
  })

  it('stays quiet for returning visitors and replays the tour on request', async () => {
    const repositories = renderProvider({ completedAt: '2026-12-01T00:00:00.000Z', level: 'hiragana', dailyGoalMinutes: 10 })

    await waitFor(() => expect(screen.getByTestId('goal')).toHaveTextContent('10'))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Ulangi panduan' }))
    expect(screen.getByRole('dialog', { name: 'Beranda' })).toBeInTheDocument()
    fireEvent.keyDown(document, { key: 'Escape' })
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    await waitFor(() => expect(repositories.setSetting).toHaveBeenCalledWith('onboarding', expect.objectContaining({ tourCompletedAt: expect.any(String) })))
  })

  it('saves a skipped welcome so it does not return', async () => {
    const repositories = renderProvider()

    await screen.findByRole('dialog', { name: 'Selamat datang di Shiori' })
    fireEvent.click(screen.getByRole('button', { name: 'Lewati panduan' }))

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    await waitFor(() => expect(repositories.setSetting).toHaveBeenCalledWith('onboarding', expect.objectContaining({ completedAt: expect.any(String) })))
  })
})
