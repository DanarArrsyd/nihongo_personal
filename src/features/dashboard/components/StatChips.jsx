import { ChevronRight } from 'lucide-react'
import { Link } from 'react-router-dom'

export default function StatChips({ statistics }) {
  return (
    <section aria-labelledby="stat-chips-title">
      <h2 id="stat-chips-title" className="text-sm font-semibold text-ink">
        Statistik belajar
      </h2>
      <ul className="-mx-4 mt-3 flex snap-x gap-3 overflow-x-auto px-4 pb-1 [scrollbar-width:none] sm:mx-0 sm:grid sm:grid-cols-2 sm:overflow-visible sm:px-0">
        {statistics.map((stat) => (
          <li key={stat.id} className="min-w-36 shrink-0 snap-start sm:min-w-0">
            <Link
              to={stat.to}
              viewTransition
              className="group flex h-full flex-col rounded-2xl border border-border bg-surface p-4 transition-[border-color,transform] duration-150 ease-out-soft hover:border-[#C9C0B2] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              <span className="flex items-center justify-between">
                <span lang="ja" className="font-japanese text-sm text-accent">{stat.japanese}</span>
                <ChevronRight aria-hidden="true" size={16} className="text-ink-muted transition-transform group-hover:translate-x-0.5" />
              </span>
              <span className="mt-3 text-2xl font-semibold tabular-nums text-ink">{stat.value}</span>
              <span className="mt-0.5 text-xs text-ink-muted">{stat.label}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}
