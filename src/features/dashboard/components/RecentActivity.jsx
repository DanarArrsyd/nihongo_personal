import { ChevronRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import Badge from '../../../components/ui/Badge'

export default function RecentActivity({ activities }) {
  return (
    <section aria-labelledby="recent-activity-title" className="rounded-3xl border border-border bg-surface p-5">
      <div className="flex items-center justify-between">
        <h2 id="recent-activity-title" className="text-sm font-semibold text-ink">
          Aktivitas terakhir
        </h2>
        <Link
          to="/progress"
          viewTransition
          className="-mr-2 flex min-h-11 items-center gap-0.5 rounded-lg px-2 text-xs font-semibold text-accent focus-visible:outline-2 focus-visible:outline-accent"
        >
          Lihat semua
          <ChevronRight aria-hidden="true" size={14} />
        </Link>
      </div>
      {activities.length === 0 ? (
        <p className="mt-2 text-sm leading-6 text-ink-muted">Belum ada sesi. Aktivitasmu akan muncul di sini.</p>
      ) : (
        <ol className="mt-1 divide-y divide-border">
          {activities.map((activity) => (
            <li key={activity.id} className="flex items-center gap-3 py-3 last:pb-0">
              <Badge variant={activity.type === 'Review' ? 'success' : 'neutral'}>{activity.type}</Badge>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-ink">{activity.title}</p>
                <p className="truncate text-xs text-ink-muted">{activity.detail}</p>
              </div>
              <time className="shrink-0 text-[0.68rem] text-ink-muted">{activity.time}</time>
            </li>
          ))}
        </ol>
      )}
    </section>
  )
}
