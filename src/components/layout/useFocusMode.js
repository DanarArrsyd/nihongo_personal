import { useContext, useEffect } from 'react'
import { FocusModeContext } from './focusModeContext'

/** Hides the app navigation while `active` is true and the calling component is mounted. */
export default function useFocusMode(active = true) {
  const setFocusMode = useContext(FocusModeContext)

  useEffect(() => {
    if (!setFocusMode || !active) return undefined

    setFocusMode(true)
    return () => setFocusMode(false)
  }, [active, setFocusMode])
}
