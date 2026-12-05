import { useContext } from 'react'
import useOnboarding from '../onboarding/useOnboarding'
import { PreferencesContext } from './preferencesContext'
import { resolveFurigana } from './services/preferences'

const fallback = {
  furiganaChoice: null,
  loaded: false,
  setFurigana: () => {},
  setSound: () => {},
  setTextSize: () => {},
  sound: false,
  textSize: 'normal',
}

/** Display preferences; outside the provider (tests, isolated pages) it returns the defaults. */
export default function usePreferences() {
  const value = useContext(PreferencesContext) ?? fallback
  const { level } = useOnboarding()
  return {
    ...value,
    furigana: value.loaded && resolveFurigana({ furigana: value.furiganaChoice }, level),
  }
}
