import { useContext } from 'react'
import { ToastContext } from './toastContext'

/** Returns `showToast({ message, tone })`. Must be used inside ToastProvider. */
export default function useToast() {
  const context = useContext(ToastContext)

  if (!context) {
    throw new Error('useToast must be used inside ToastProvider')
  }

  return context
}
