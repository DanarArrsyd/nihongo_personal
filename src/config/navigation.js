import {
  BarChart3,
  BookOpen,
  Dumbbell,
  GraduationCap,
  House,
  RotateCcw,
  ShieldCheck,
} from 'lucide-react'

/** The five main destinations: bottom tabs on mobile, first group in the desktop sidebar. */
export const primaryNavigation = [
  { label: 'Beranda', path: '/', icon: House, tourId: 'home' },
  { label: 'Belajar', path: '/learn', icon: GraduationCap, tourId: 'learn' },
  { label: 'Latihan', path: '/practice', icon: Dumbbell, tourId: 'practice' },
  { label: 'Review', path: '/review', icon: RotateCcw, badge: 'dueReviews', tourId: 'review' },
  { label: 'Progres', path: '/progress', icon: BarChart3, tourId: 'progress' },
]

/** Desktop sidebar only. On mobile, Pustaka sits in the header and backup lives inside Progres. */
export const secondaryNavigation = [
  { label: 'Pustaka', path: '/library', icon: BookOpen },
  { label: 'Data & cadangan', path: '/data-safety', icon: ShieldCheck },
]

export function formatBadgeCount(count) {
  return count > 99 ? '99+' : String(count)
}
