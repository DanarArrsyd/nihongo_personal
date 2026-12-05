export const SIDEBAR_STORAGE_KEY = 'nihongo-sidebar'
export const SIDEBAR_MODES = ['expanded', 'rail']
/** From this width the sidebar opens fully unless the user chose otherwise. */
export const WIDE_QUERY = '(min-width: 80rem)'

export function readStoredSidebarMode(storage = globalThis.localStorage) {
  try {
    const value = storage?.getItem(SIDEBAR_STORAGE_KEY)
    return SIDEBAR_MODES.includes(value) ? value : null
  } catch {
    return null
  }
}

export function storeSidebarMode(mode, storage = globalThis.localStorage) {
  try {
    storage?.setItem(SIDEBAR_STORAGE_KEY, mode)
  } catch (error) {
    console.warn('Sidebar preference could not be saved', error)
  }
}

/** The stored choice wins; otherwise wide screens get the full sidebar and smaller ones the icon rail. */
export function resolveSidebarMode(stored, isWide) {
  if (SIDEBAR_MODES.includes(stored)) return stored
  return isWide ? 'expanded' : 'rail'
}

/** True when a key press is meant for a text field rather than a shortcut. */
export function isTypingTarget(target) {
  if (!target || typeof target !== 'object') return false
  if (target.isContentEditable) return true
  return ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)
}
