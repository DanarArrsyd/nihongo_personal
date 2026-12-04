import { act, fireEvent, render, renderHook, screen } from '@testing-library/react'
import { useState } from 'react'
import { MemoryRouter } from 'react-router-dom'
import { vi } from 'vitest'
import ToastProvider from '../feedback/ToastProvider'
import { TOAST_DURATION_MS } from '../feedback/toastContext'
import useToast from '../feedback/useToast'
import useReducedMotion from '../../hooks/useReducedMotion'
import Button from './Button'
import ProgressBar from './ProgressBar'
import ProgressRing from './ProgressRing'
import SegmentedControl from './SegmentedControl'
import Sheet from './Sheet'
import TopBar from './TopBar'

describe('Button sizes', () => {
  it('stretches to full width when block is set', () => {
    render(
      <Button block size="lg">
        Mulai
      </Button>,
    )

    expect(screen.getByRole('button', { name: 'Mulai' })).toHaveClass('w-full')
  })
})

describe('ProgressBar', () => {
  it('can hide the visible value while keeping the accessible label', () => {
    render(<ProgressBar hideValue label="Progres sesi" value={40} />)

    expect(screen.getByRole('progressbar', { name: 'Progres sesi' })).toHaveAttribute('aria-valuenow', '40')
    expect(screen.queryByText('40%')).not.toBeInTheDocument()
  })
})

describe('ProgressRing', () => {
  it('exposes a labelled, clamped progressbar with centre content', () => {
    render(
      <ProgressRing label="Target harian" value={-20}>
        <span>0 menit</span>
      </ProgressRing>,
    )

    expect(screen.getByRole('progressbar', { name: 'Target harian' })).toHaveAttribute('aria-valuenow', '0')
    expect(screen.getByText('0 menit')).toBeVisible()
  })
})

describe('TopBar', () => {
  it('renders the title and a labelled back link', () => {
    render(
      <MemoryRouter>
        <TopBar title="Kosakata" backTo="/learn" />
      </MemoryRouter>,
    )

    expect(screen.getByRole('heading', { name: 'Kosakata' })).toBeVisible()
    expect(screen.getByRole('link', { name: 'Kembali' })).toHaveAttribute('href', '/learn')
  })

  it('calls the back handler when no link is given', () => {
    const onBack = vi.fn()
    render(<TopBar title="Kuis" onBack={onBack} />)

    fireEvent.click(screen.getByRole('button', { name: 'Kembali' }))
    expect(onBack).toHaveBeenCalledOnce()
  })
})

function SegmentedHarness({ onChange = () => {} }) {
  const [value, setValue] = useState(20)

  return (
    <SegmentedControl
      label="Jumlah soal"
      value={value}
      onChange={(next) => {
        setValue(next)
        onChange(next)
      }}
      options={[
        { value: 10, label: '10' },
        { value: 20, label: '20' },
        { value: 30, label: '30' },
      ]}
    />
  )
}

describe('SegmentedControl', () => {
  it('marks the selected option and keeps only it in the tab order', () => {
    render(<SegmentedHarness />)

    expect(screen.getByRole('radiogroup', { name: 'Jumlah soal' })).toBeVisible()
    expect(screen.getByRole('radio', { name: '20' })).toHaveAttribute('aria-checked', 'true')
    expect(screen.getByRole('radio', { name: '20' })).toHaveAttribute('tabindex', '0')
    expect(screen.getByRole('radio', { name: '10' })).toHaveAttribute('tabindex', '-1')
  })

  it('moves the selection with arrow keys and wraps around', () => {
    const onChange = vi.fn()
    render(<SegmentedHarness onChange={onChange} />)

    fireEvent.keyDown(screen.getByRole('radio', { name: '20' }), { key: 'ArrowRight' })
    expect(screen.getByRole('radio', { name: '30' })).toHaveAttribute('aria-checked', 'true')
    expect(screen.getByRole('radio', { name: '30' })).toHaveFocus()

    fireEvent.keyDown(screen.getByRole('radio', { name: '30' }), { key: 'ArrowRight' })
    expect(onChange).toHaveBeenLastCalledWith(10)
  })
})

function SheetHarness() {
  const [open, setOpen] = useState(false)

  return (
    <>
      <button type="button" onClick={() => setOpen(true)}>
        Buka filter
      </button>
      <Sheet open={open} onClose={() => setOpen(false)} title="Filter" description="Pilih materi">
        <button type="button">Terapkan</button>
      </Sheet>
    </>
  )
}

describe('Sheet', () => {
  it('opens as a labelled modal dialog and locks page scroll', () => {
    render(<SheetHarness />)
    fireEvent.click(screen.getByRole('button', { name: 'Buka filter' }))

    const dialog = screen.getByRole('dialog', { name: 'Filter' })
    expect(dialog).toHaveAttribute('aria-modal', 'true')
    expect(dialog).toHaveAccessibleDescription('Pilih materi')
    expect(dialog).toHaveFocus()
    expect(document.body.style.overflow).toBe('hidden')
  })

  it('closes on Escape and returns focus to the trigger', () => {
    render(<SheetHarness />)
    const trigger = screen.getByRole('button', { name: 'Buka filter' })
    trigger.focus()
    fireEvent.click(trigger)

    fireEvent.keyDown(document, { key: 'Escape' })

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(trigger).toHaveFocus()
    expect(document.body.style.overflow).toBe('')
  })

  it('closes from the backdrop and the close button', () => {
    render(<SheetHarness />)

    fireEvent.click(screen.getByRole('button', { name: 'Buka filter' }))
    fireEvent.click(screen.getByTestId('sheet-backdrop'))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Buka filter' }))
    fireEvent.click(screen.getByRole('button', { name: 'Tutup' }))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('closes when the header is dragged down on touch, but not with a mouse or a short drag', () => {
    render(<SheetHarness />)
    fireEvent.click(screen.getByRole('button', { name: 'Buka filter' }))

    function dragDown(pointerType, distance) {
      const area = screen.getByTestId('sheet-drag-area')
      fireEvent.pointerDown(area, { pointerId: 1, pointerType, button: 0, clientX: 50, clientY: 100 })
      fireEvent.pointerMove(area, { pointerId: 1, pointerType, clientX: 50, clientY: 100 + distance / 2 })
      fireEvent.pointerUp(area, { pointerId: 1, pointerType, clientX: 50, clientY: 100 + distance })
    }

    dragDown('mouse', 200)
    expect(screen.getByRole('dialog')).toBeInTheDocument()

    dragDown('touch', 20)
    expect(screen.getByRole('dialog')).toBeInTheDocument()

    dragDown('touch', 160)
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('keeps Tab focus inside the dialog', () => {
    render(<SheetHarness />)
    fireEvent.click(screen.getByRole('button', { name: 'Buka filter' }))

    const apply = screen.getByRole('button', { name: 'Terapkan' })
    apply.focus()
    fireEvent.keyDown(document, { key: 'Tab' })

    expect(screen.getByRole('button', { name: 'Tutup' })).toHaveFocus()
  })
})

function ToastTrigger({ tone }) {
  const { showToast } = useToast()

  return (
    <button type="button" onClick={() => showToast({ message: 'Progres tersimpan', tone })}>
      Simpan
    </button>
  )
}

describe('Toast', () => {
  afterEach(() => {
    vi.useRealTimers()
  })

  it('announces a status message and dismisses it automatically', () => {
    vi.useFakeTimers()
    render(
      <ToastProvider>
        <ToastTrigger tone="success" />
      </ToastProvider>,
    )

    fireEvent.click(screen.getByRole('button', { name: 'Simpan' }))
    expect(screen.getByRole('status')).toHaveTextContent('Berhasil: Progres tersimpan')

    act(() => vi.advanceTimersByTime(TOAST_DURATION_MS))
    expect(screen.queryByRole('status')).not.toBeInTheDocument()
  })

  it('keeps errors until the user dismisses them', () => {
    vi.useFakeTimers()
    render(
      <ToastProvider>
        <ToastTrigger tone="error" />
      </ToastProvider>,
    )

    fireEvent.click(screen.getByRole('button', { name: 'Simpan' }))
    act(() => vi.advanceTimersByTime(TOAST_DURATION_MS * 2))
    expect(screen.getByRole('alert')).toHaveTextContent('Gagal: Progres tersimpan')

    fireEvent.click(screen.getByRole('button', { name: 'Tutup notifikasi' }))
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  it('throws a clear error outside the provider', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    expect(() => render(<ToastTrigger />)).toThrow('useToast must be used inside ToastProvider')
    console.error.mockRestore()
  })
})

describe('useReducedMotion', () => {
  it('follows the prefers-reduced-motion media query', () => {
    const listeners = new Set()
    const mediaQuery = {
      matches: true,
      addEventListener: (_event, listener) => listeners.add(listener),
      removeEventListener: (_event, listener) => listeners.delete(listener),
    }
    const originalMatchMedia = window.matchMedia
    window.matchMedia = vi.fn(() => mediaQuery)

    const { result } = renderHook(() => useReducedMotion())
    expect(result.current).toBe(true)

    act(() => listeners.forEach((listener) => listener({ matches: false })))
    expect(result.current).toBe(false)

    window.matchMedia = originalMatchMedia
  })
})
