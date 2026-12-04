import { CheckCircle2, CircleAlert, Info, X } from 'lucide-react'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { TOAST_DURATION_MS, ToastContext } from './toastContext'

const tones = {
  success: { icon: CheckCircle2, className: 'text-matcha', label: 'Berhasil' },
  info: { icon: Info, className: 'text-blue-muted', label: 'Info' },
  error: { icon: CircleAlert, className: 'text-accent', label: 'Gagal' },
}

/**
 * Short, non-blocking messages. Errors stay until dismissed; other tones auto-dismiss.
 * The region sits above the mobile tab bar via `--toast-offset` (set by the shell).
 */
export default function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([])
  const nextId = useRef(0)
  const timers = useRef(new Map())

  const dismissToast = useCallback((id) => {
    setToasts((current) => current.filter((toast) => toast.id !== id))
    clearTimeout(timers.current.get(id))
    timers.current.delete(id)
  }, [])

  const showToast = useCallback(
    ({ message, tone = 'info' }) => {
      nextId.current += 1
      const id = nextId.current
      setToasts((current) => [...current.slice(-2), { id, message, tone }])

      if (tone !== 'error') {
        timers.current.set(
          id,
          setTimeout(() => dismissToast(id), TOAST_DURATION_MS),
        )
      }

      return id
    },
    [dismissToast],
  )

  useEffect(() => {
    const activeTimers = timers.current
    return () => activeTimers.forEach((timer) => clearTimeout(timer))
  }, [])

  const value = useMemo(() => ({ dismissToast, showToast }), [dismissToast, showToast])

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div
        aria-live="polite"
        aria-atomic="false"
        className="pointer-events-none fixed inset-x-0 z-[60] flex flex-col items-center gap-2 px-4"
        style={{ bottom: 'calc(var(--toast-offset, 1rem) + env(safe-area-inset-bottom))' }}
      >
        {toasts.map((toast) => {
          const tone = tones[toast.tone] ?? tones.info
          const Icon = tone.icon

          return (
            <div
              key={toast.id}
              role={toast.tone === 'error' ? 'alert' : 'status'}
              className="animate-toast-in pointer-events-auto flex w-full max-w-sm items-center gap-3 rounded-2xl bg-ink px-4 py-3 text-sm text-white shadow-[0_12px_32px_rgba(38,37,34,0.25)]"
            >
              <Icon aria-hidden="true" size={18} className={`shrink-0 ${tone.className}`} />
              <span className="sr-only">{tone.label}: </span>
              <span className="min-w-0 flex-1">{toast.message}</span>
              <button
                type="button"
                aria-label="Tutup notifikasi"
                onClick={() => dismissToast(toast.id)}
                className="-mr-1.5 grid size-8 shrink-0 place-items-center rounded-full text-white/70 hover:bg-white/10 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                <X aria-hidden="true" size={16} />
              </button>
            </div>
          )
        })}
      </div>
    </ToastContext.Provider>
  )
}
