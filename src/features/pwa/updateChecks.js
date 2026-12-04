export const UPDATE_CHECK_INTERVAL_MS = 60 * 60 * 1000
export const MIN_CHECK_GAP_MS = 5 * 60 * 1000

/**
 * Asks the service worker to look for a new version when the app comes back to the
 * foreground, when the connection returns, and once an hour while it stays open.
 * Installed PWAs on phones are usually resumed instead of reloaded, so without this
 * they would never notice a new deployment.
 * Returns a cleanup function.
 */
export function watchForUpdates(registration, {
  doc = document,
  interval = UPDATE_CHECK_INTERVAL_MS,
  minGap = MIN_CHECK_GAP_MS,
  now = () => Date.now(),
  win = window,
} = {}) {
  if (!registration) return () => {}

  let lastCheck = now()

  function check({ force = false } = {}) {
    if (registration.installing || win.navigator?.onLine === false) return
    if (!force && now() - lastCheck < minGap) return
    lastCheck = now()
    registration.update().catch((error) => {
      console.warn('Service worker update check failed', error)
    })
  }

  const handleVisibility = () => {
    if (doc.visibilityState === 'visible') check()
  }
  const handleOnline = () => check()
  const timer = win.setInterval(() => check({ force: true }), interval)

  doc.addEventListener('visibilitychange', handleVisibility)
  win.addEventListener('online', handleOnline)

  return () => {
    win.clearInterval(timer)
    doc.removeEventListener('visibilitychange', handleVisibility)
    win.removeEventListener('online', handleOnline)
  }
}
