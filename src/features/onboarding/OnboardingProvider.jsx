import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { getSetting, setSetting } from '../../db/settingsRepository.js'
import LayoutTour from './components/LayoutTour'
import WelcomeFlow from './components/WelcomeFlow'
import { OnboardingContext } from './onboardingContext'
import { getStartRoute, ONBOARDING_SETTING_KEY, readOnboarding } from './services/onboarding'

const defaultRepositories = { getSetting, setSetting }

/**
 * Shows the welcome flow on the first visit and the layout tour when asked.
 * The record lives in the `settings` table. Onboarding is optional, so a storage
 * failure only logs a warning and never blocks the app.
 */
export default function OnboardingProvider({ children, repositories = defaultRepositories, suppressed = false }) {
  const navigate = useNavigate()
  const [record, setRecord] = useState(null)
  const [phase, setPhase] = useState(null)
  const recordRef = useRef(null)

  useEffect(() => {
    let active = true
    Promise.resolve()
      .then(() => repositories.getSetting(ONBOARDING_SETTING_KEY))
      .then((value) => {
        if (!active) return
        const stored = readOnboarding(value)
        recordRef.current = stored
        setRecord(stored)
        if (!stored?.completedAt) setPhase('welcome')
      })
      .catch((error) => console.warn('Onboarding state could not be loaded', error))
    return () => { active = false }
  }, [repositories])

  const save = useCallback((changes) => {
    const next = { ...(recordRef.current ?? {}), ...changes }
    recordRef.current = next
    setRecord(next)
    Promise.resolve()
      .then(() => repositories.setSetting(ONBOARDING_SETTING_KEY, next))
      .catch((error) => console.warn('Onboarding state could not be saved', error))
  }, [repositories])

  const finishWelcome = useCallback(({ dailyGoalMinutes, level, takeTour }) => {
    save({ completedAt: new Date().toISOString(), dailyGoalMinutes, level })
    if (takeTour) {
      setPhase('tour')
      return
    }
    setPhase(null)
    navigate(getStartRoute(level), { viewTransition: true })
  }, [navigate, save])

  const skipWelcome = useCallback(() => {
    save({ completedAt: new Date().toISOString() })
    setPhase(null)
  }, [save])

  const finishTour = useCallback(({ startLearning = false } = {}) => {
    save({ tourCompletedAt: new Date().toISOString() })
    setPhase(null)
    if (startLearning) navigate(getStartRoute(record?.level), { viewTransition: true })
  }, [navigate, record?.level, save])

  const startTour = useCallback(() => setPhase('tour'), [])

  const value = useMemo(() => ({
    dailyGoalMinutes: readOnboarding(record ?? {}).dailyGoalMinutes,
    level: record?.level ?? null,
    startTour,
  }), [record, startTour])

  return (
    <OnboardingContext.Provider value={value}>
      {children}
      {!suppressed && phase === 'welcome' ? <WelcomeFlow onFinish={finishWelcome} onSkip={skipWelcome} /> : null}
      {!suppressed && phase === 'tour' ? <LayoutTour onFinish={finishTour} /> : null}
    </OnboardingContext.Provider>
  )
}
