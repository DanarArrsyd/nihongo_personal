import { createContext } from 'react'

/** `setFocusMode(boolean)` from AppShell; null outside the shell (isolated tests). */
export const FocusModeContext = createContext(null)
