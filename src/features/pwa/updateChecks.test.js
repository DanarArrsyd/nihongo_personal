import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { watchForUpdates } from './updateChecks'

function setVisibility(state) {
  Object.defineProperty(document, 'visibilityState', { configurable: true, value: state })
  document.dispatchEvent(new Event('visibilitychange'))
}

describe('watchForUpdates', () => {
  let clock
  let registration
  let stop

  beforeEach(() => {
    vi.useFakeTimers()
    clock = 0
    registration = { installing: null, update: vi.fn().mockResolvedValue(undefined) }
    Object.defineProperty(navigator, 'onLine', { configurable: true, value: true })
    stop = watchForUpdates(registration, { interval: 60_000, minGap: 10_000, now: () => clock })
  })

  afterEach(() => {
    stop()
    vi.useRealTimers()
  })

  it('checks when the app returns to the foreground after the minimum gap', () => {
    clock = 5_000
    setVisibility('visible')
    expect(registration.update).not.toHaveBeenCalled()

    clock = 20_000
    setVisibility('hidden')
    expect(registration.update).not.toHaveBeenCalled()
    setVisibility('visible')
    expect(registration.update).toHaveBeenCalledTimes(1)
  })

  it('checks on an interval and when the connection returns', () => {
    vi.advanceTimersByTime(60_000)
    expect(registration.update).toHaveBeenCalledTimes(1)

    clock = 80_000
    window.dispatchEvent(new Event('online'))
    expect(registration.update).toHaveBeenCalledTimes(2)
  })

  it('skips checks while offline or while an update is installing', () => {
    Object.defineProperty(navigator, 'onLine', { configurable: true, value: false })
    vi.advanceTimersByTime(60_000)
    Object.defineProperty(navigator, 'onLine', { configurable: true, value: true })
    registration.installing = {}
    vi.advanceTimersByTime(60_000)
    expect(registration.update).not.toHaveBeenCalled()
  })

  it('stops listening after cleanup', () => {
    stop()
    clock = 100_000
    setVisibility('visible')
    vi.advanceTimersByTime(120_000)
    expect(registration.update).not.toHaveBeenCalled()
  })

  it('does nothing without a registration', () => {
    expect(() => watchForUpdates(undefined)()).not.toThrow()
  })
})
