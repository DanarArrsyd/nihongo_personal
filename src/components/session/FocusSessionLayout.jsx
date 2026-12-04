import { X } from 'lucide-react'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import useFocusMode from '../layout/useFocusMode'
import Button from '../ui/Button'
import Sheet from '../ui/Sheet'

/**
 * Full-screen frame for quiz and flashcard sessions.
 * - Top: close, title (h1), `current / total`, thin progress bar, optional action.
 * - Middle: `children`.
 * - Bottom: `footer`, pinned to the thumb zone on phones.
 * Closing asks first when `confirmExit` is true (an unfinished session with answers).
 */
export default function FocusSessionLayout({
  children,
  confirmExit = false,
  eyebrow,
  exitLabel = 'Keluar dari sesi',
  exitTo,
  footer = null,
  headerAction = null,
  progress = null,
  title,
}) {
  useFocusMode(true)
  const navigate = useNavigate()
  const [isConfirmOpen, setIsConfirmOpen] = useState(false)
  const percentage = progress ? Math.round((progress.current / progress.total) * 100) : 0

  function leave() {
    setIsConfirmOpen(false)
    navigate(exitTo, { viewTransition: true })
  }

  function requestExit() {
    if (confirmExit) {
      setIsConfirmOpen(true)
      return
    }

    leave()
  }

  return (
    <div className="focus-session flex min-h-dvh flex-col bg-paper">
      <header className="pt-safe sticky top-0 z-30 bg-paper/95 backdrop-blur-md">
        <div className="mx-auto flex h-14 w-full max-w-3xl items-center gap-2 px-2 sm:px-4">
          <button
            type="button"
            aria-label={exitLabel}
            onClick={requestExit}
            className="grid size-11 shrink-0 place-items-center rounded-full text-ink transition-colors hover:bg-paper-deep active:bg-paper-deep focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            <X aria-hidden="true" size={22} />
          </button>
          <div className="min-w-0 flex-1">
            {eyebrow ? (
              <p className="truncate text-[0.68rem] font-bold tracking-[0.14em] text-accent uppercase">{eyebrow}</p>
            ) : null}
            <h1 className="truncate text-sm font-semibold text-ink">{title}</h1>
          </div>
          {progress ? (
            <p className="shrink-0 text-sm font-semibold tabular-nums text-ink-muted">
              <span className="sr-only">Posisi: </span>
              {progress.current}/{progress.total}
            </p>
          ) : null}
          {headerAction ? <div className="shrink-0">{headerAction}</div> : null}
        </div>
        {progress ? (
          <div
            role="progressbar"
            aria-label={progress.label ?? 'Kemajuan sesi'}
            aria-valuemin="0"
            aria-valuemax="100"
            aria-valuenow={percentage}
            className="h-1 w-full bg-paper-deep"
          >
            <div
              className="h-full rounded-r-full bg-accent transition-[width] duration-300 ease-out-soft motion-reduce:transition-none"
              style={{ width: `${percentage}%` }}
            />
          </div>
        ) : (
          <div aria-hidden="true" className="h-px w-full bg-border/70" />
        )}
      </header>

      <div className="mx-auto w-full max-w-3xl flex-1 px-4 pt-5 pb-6 sm:px-6 sm:pt-8">{children}</div>

      {footer ? (
        <div className="pb-safe sticky bottom-0 z-20 border-t border-border/70 bg-paper/95 backdrop-blur-md">
          <div className="mx-auto w-full max-w-3xl px-4 py-3 sm:px-6">{footer}</div>
        </div>
      ) : null}

      <Sheet
        open={isConfirmOpen}
        onClose={() => setIsConfirmOpen(false)}
        title="Keluar dari sesi?"
        description="Jawaban yang sudah kamu kirim tetap tersimpan. Soal yang belum dijawab tidak ikut dihitung."
        footer={(
          <div className="grid gap-2 sm:grid-cols-2">
            <Button block variant="secondary" onClick={() => setIsConfirmOpen(false)}>
              Lanjut belajar
            </Button>
            <Button block onClick={leave}>
              Keluar
            </Button>
          </div>
        )}
      />
    </div>
  )
}
