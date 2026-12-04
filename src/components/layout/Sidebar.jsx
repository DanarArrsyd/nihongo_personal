import { primaryNavigation, secondaryNavigation } from '../../config/navigation'
import Brand from './Brand'
import NavigationLinks from './NavigationLinks'

function GroupLabel({ children }) {
  return (
    <div className="flex items-center gap-3 px-3.5">
      <span className="text-[0.62rem] font-bold tracking-[0.18em] text-ink-muted uppercase">{children}</span>
      <span className="h-px flex-1 bg-border" />
    </div>
  )
}

export default function Sidebar({ dueReviewCount = 0 }) {
  return (
    <aside className="app-sidebar fixed inset-y-0 left-0 z-20 hidden w-72 flex-col overflow-y-auto overscroll-contain border-r border-border bg-surface px-5 py-6 lg:flex">
      <Brand />
      <div className="mt-9 space-y-3">
        <GroupLabel>Belajar harian</GroupLabel>
        <NavigationLinks items={primaryNavigation} label="Navigasi utama" dueReviewCount={dueReviewCount} />
      </div>
      <div className="mt-7 space-y-3">
        <GroupLabel>Referensi</GroupLabel>
        <NavigationLinks items={secondaryNavigation} label="Navigasi lainnya" />
      </div>
      <div className="mt-auto flex items-end justify-between border-t border-border pt-5">
        <div>
          <p className="font-japanese text-sm font-medium text-ink">毎日、少しずつ。</p>
          <p className="mt-1 text-xs text-ink-muted">Sedikit demi sedikit, setiap hari.</p>
        </div>
        <span className="study-seal" aria-hidden="true">学習</span>
      </div>
    </aside>
  )
}
