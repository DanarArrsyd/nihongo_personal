import { useContext } from 'react'
import { OnboardingContext } from './onboardingContext'
import { DEFAULT_DAILY_GOAL_MINUTES } from './services/onboarding'

const fallback = {
  dailyGoalMinutes: DEFAULT_DAILY_GOAL_MINUTES,
  level: null,
  startTour: () => {},
}

/** Onboarding state and actions; safe to call outside the provider (tests, isolated pages). */
export default function useOnboarding() {
  return useContext(OnboardingContext) ?? fallback
}
