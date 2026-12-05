import { act, fireEvent, render, renderHook, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, describe, expect, it } from 'vitest'
import Sidebar from './Sidebar'
import { isTypingTarget, readStoredSidebarMode, resolveSidebarMode, SIDEBAR_STORAGE_KEY } from './sidebarMode'
import useSidebarMode from './useSidebarMode'

afterEach(() => window.localStorage.removeItem(SIDEBAR_STORAGE_KEY))

describe('sidebar mode rules', () => {
  it('uses the stored choice, else follows the screen width', () => {
    expect(resolveSidebarMode('rail', true)).toBe('rail')
    expect(resolveSidebarMode('expanded', false)).toBe('expanded')
    expect(resolveSidebarMode(null, true)).toBe('expanded')
    expect(resolveSidebarMode('weird', false)).toBe('rail')
  })

  it('ignores the shortcut while typing', () => {
    expect(isTypingTarget(document.createElement('input'))).toBe(true)
    expect(isTypingTarget(document.createElement('textarea'))).toBe(true)
    expect(isTypingTarget(document.createElement('button'))).toBe(false)
    expect(isTypingTarget(null)).toBe(false)
  })
})

describe('useSidebarMode', () => {
  it('toggles with [ and remembers the choice', () => {
    const { result } = renderHook(() => useSidebarMode())
    const start = result.current.mode
    act(() => { fireEvent.keyDown(window, { key: '[' }) })
    expect(result.current.mode).not.toBe(start)
    expect(readStoredSidebarMode()).toBe(result.current.mode)
    act(() => result.current.toggle())
    expect(result.current.mode).toBe(start)
  })

  it('does not toggle while typing in a field or when disabled', () => {
    const { result, rerender } = renderHook(({ enabled }) => useSidebarMode({ shortcutEnabled: enabled }), {
      initialProps: { enabled: true },
    })
    const start = result.current.mode
    const input = document.createElement('input')
    document.body.append(input)
    act(() => { fireEvent.keyDown(input, { key: '[' }) })
    expect(result.current.mode).toBe(start)
    rerender({ enabled: false })
    act(() => { fireEvent.keyDown(window, { key: '[' }) })
    expect(result.current.mode).toBe(start)
    input.remove()
  })
})

describe('Sidebar', () => {
  function renderSidebar(props) {
    return render(
      <MemoryRouter>
        <Sidebar dueReviewCount={3} {...props} />
      </MemoryRouter>,
    )
  }

  it('keeps link names and the review count in the icon rail', () => {
    renderSidebar({ mode: 'rail', onToggle: () => {} })
    expect(screen.getByRole('link', { name: 'Beranda' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Review, 3 jatuh tempo' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Pustaka' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Ulangi panduan' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Lebarkan menu' })).toHaveAttribute('aria-expanded', 'false')
    expect(screen.queryByText('毎日、少しずつ。')).not.toBeInTheDocument()
  })

  it('shows labels and the collapse button when expanded', () => {
    let toggled = false
    renderSidebar({ mode: 'expanded', onToggle: () => { toggled = true } })
    expect(screen.getByText('Belajar harian')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Ciutkan menu' }))
    expect(toggled).toBe(true)
  })
})
