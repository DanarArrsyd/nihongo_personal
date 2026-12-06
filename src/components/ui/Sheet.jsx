import { X } from 'lucide-react'
import SwipeHint from '../../features/hints/components/SwipeHint'
import { HINT_IDS } from '../../features/hints/services/hints'
import { useEffect, useId, useRef } from 'react'
import { createPortal } from 'react-dom'
import useSwipeGesture from '../../hooks/useSwipeGesture'

const DRAG_DIRECTIONS = ['down']

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'

function getFocusableElements(container) {
  return Array.from(container.querySelectorAll(FOCUSABLE_SELECTOR))
}

/**
 * Modal panel: a bottom sheet on phones and a centred dialog from the `sm` breakpoint.
 * Closes on Escape, backdrop click, the close button, or (touch only) dragging the handle or header down.
 * Returns focus to the trigger.
 */
export default function Sheet({ children, closeLabel = 'Tutup', description, footer = null, onClose, open, showDragHint = true, title }) {
  const panelRef = useRef(null)
  const onCloseRef = useRef(onClose)
  const titleId = useId()
  const descriptionId = useId()

  useEffect(() => {
    onCloseRef.current = onClose
  }, [onClose])

  const drag = useSwipeGesture({
    directions: DRAG_DIRECTIONS,
    enabled: open,
    ignoreMouse: true,
    onSwipe: () => onCloseRef.current(),
  })

  useEffect(() => {
    if (!open) return undefined

    const previouslyFocused = document.activeElement
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    panelRef.current?.focus()

    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        event.stopPropagation()
        onCloseRef.current()
        return
      }

      if (event.key !== 'Tab' || !panelRef.current) return

      const focusable = getFocusableElements(panelRef.current)
      if (focusable.length === 0) {
        event.preventDefault()
        return
      }

      const first = focusable[0]
      const last = focusable[focusable.length - 1]

      if (event.shiftKey && (document.activeElement === first || document.activeElement === panelRef.current)) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first.focus()
      }
    }

    document.addEventListener('keydown', handleKeyDown)

    return () => {
      document.removeEventListener('keydown', handleKeyDown)
      document.body.style.overflow = previousOverflow
      if (previouslyFocused instanceof HTMLElement) previouslyFocused.focus()
    }
  }, [open])

  if (!open) return null

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-6">
      <div
        aria-hidden="true"
        data-testid="sheet-backdrop"
        onClick={() => onCloseRef.current()}
        className="animate-backdrop-in absolute inset-0 bg-ink/35"
      />
      <div className="animate-sheet-up sm:animate-pop relative w-full sm:max-w-lg">
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={description ? descriptionId : undefined}
        tabIndex={-1}
        style={{
          transform: drag.offset.y ? `translateY(${drag.offset.y}px)` : undefined,
          transition: drag.dragging ? 'none' : 'transform 200ms var(--ease-out-soft)',
        }}
        className="pb-safe flex max-h-[88dvh] w-full flex-col rounded-t-3xl bg-surface shadow-[0_-12px_40px_rgba(38,37,34,0.18)] outline-none motion-reduce:transition-none sm:rounded-3xl sm:pb-0"
      >
        <div {...drag.handlers} data-testid="sheet-drag-area" className="touch-none select-none">
        <div aria-hidden="true" className="mx-auto mt-2.5 h-1.5 w-10 rounded-full bg-border sm:hidden" />
        <div className="flex items-start gap-3 px-5 pt-3 pb-2 sm:pt-5">
          <div className="min-w-0 flex-1">
            <h2 id={titleId} className="text-lg font-semibold text-ink">
              {title}
            </h2>
            {description ? (
              <p id={descriptionId} className="mt-0.5 text-sm text-ink-muted">
                {description}
              </p>
            ) : null}
          </div>
          <button
            type="button"
            aria-label={closeLabel}
            onClick={() => onCloseRef.current()}
            className="-mr-2 grid size-11 shrink-0 place-items-center rounded-full text-ink-muted transition-colors hover:bg-paper-deep hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            <X aria-hidden="true" size={20} />
          </button>
        </div>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 pb-5">
          {showDragHint ? <SwipeHint id={HINT_IDS.sheetDrag} direction="down" className="mb-3 sm:hidden" text="Tarik bagian atas panel ini ke bawah untuk menutupnya." /> : null}
          {children}
        </div>
        {footer ? <div className="border-t border-border/70 px-5 py-4">{footer}</div> : null}
      </div>
      </div>
    </div>,
    document.body,
  )
}
