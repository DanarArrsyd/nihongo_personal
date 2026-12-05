import { CircleHelp, X } from 'lucide-react'
import { useEffect, useId, useRef, useState } from 'react'
import { HELP_TERMS } from '../../config/helpTerms'

const EDGE = 16
const PANEL_WIDTH = 256

/** Places the panel under the button and keeps it inside the screen. */
function getPanelPosition(button) {
  if (!button) return null
  const rect = button.getBoundingClientRect()
  const width = Math.min(PANEL_WIDTH, window.innerWidth - EDGE * 2)
  const left = Math.min(Math.max(rect.left, EDGE), window.innerWidth - EDGE - width)
  return { left, top: rect.bottom + 4, width }
}

/** A small "?" button that explains one term in a popover. Escape or a click outside closes it. */
export default function HelpTip({ term }) {
  const entry = HELP_TERMS[term]
  const [open, setOpen] = useState(false)
  const [position, setPosition] = useState(null)
  const panelId = useId()
  const wrapperRef = useRef(null)
  const buttonRef = useRef(null)

  useEffect(() => {
    if (!open) return undefined
    function handlePointer(event) {
      if (!wrapperRef.current?.contains(event.target)) setOpen(false)
    }
    function handleKey(event) {
      if (event.key !== 'Escape') return
      setOpen(false)
      buttonRef.current?.focus()
    }
    function close() { setOpen(false) }
    document.addEventListener('pointerdown', handlePointer)
    document.addEventListener('keydown', handleKey)
    window.addEventListener('scroll', close, true)
    window.addEventListener('resize', close)
    return () => {
      document.removeEventListener('pointerdown', handlePointer)
      document.removeEventListener('keydown', handleKey)
      window.removeEventListener('scroll', close, true)
      window.removeEventListener('resize', close)
    }
  }, [open])

  if (!entry) return null

  return (
    <span ref={wrapperRef} className="relative inline-flex align-middle normal-case tracking-normal">
      <button
        ref={buttonRef}
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        aria-label={`Apa itu ${entry.title}?`}
        onClick={() => {
          if (!open) setPosition(getPanelPosition(buttonRef.current))
          setOpen((value) => !value)
        }}
        className="grid size-7 place-items-center rounded-full text-ink-muted transition-colors hover:bg-paper-deep hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
      >
        <CircleHelp aria-hidden="true" size={16} />
      </button>
      {open ? (
        <span
          id={panelId}
          role="note"
          style={position ?? undefined}
          className="fixed z-50 block rounded-2xl border border-border bg-surface p-4 text-left text-sm font-normal leading-6 text-ink shadow-[0_12px_32px_rgba(38,37,34,0.12)]"
        >
          <span className="flex items-start justify-between gap-2">
            <strong className="font-semibold">{entry.title}</strong>
            <button
              type="button"
              aria-label="Tutup penjelasan"
              onClick={() => { setOpen(false); buttonRef.current?.focus() }}
              className="-mt-1 -mr-1 grid size-7 shrink-0 place-items-center rounded-full text-ink-muted hover:bg-paper-deep focus-visible:outline-2 focus-visible:outline-accent"
            >
              <X aria-hidden="true" size={15} />
            </button>
          </span>
          <span className="mt-1 block text-ink-muted">{entry.text}</span>
        </span>
      ) : null}
    </span>
  )
}
