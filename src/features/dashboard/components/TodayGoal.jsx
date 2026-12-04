import { Flame } from 'lucide-react'
import ProgressRing from '../../../components/ui/ProgressRing.jsx'

export default function TodayGoal({ goal, minutes, sessions, streak }) {
  const percentage = Math.min(100, Math.round((minutes / goal.target) * 100))
  const studiedToday = sessions > 0

  return (
    <section aria-label="Target hari ini" className="flex items-center gap-5 rounded-3xl bg-paper-deep p-5">
      <ProgressRing animateOnMount label="Target harian" value={percentage} size={96} strokeWidth={9} tone="matcha" trackClassName="stroke-surface">
        <div>
          <p className="text-xl leading-none font-semibold tabular-nums text-ink">{minutes}</p>
          <p className="mt-1 text-[0.6rem] font-bold tracking-[0.12em] text-ink-muted uppercase">menit</p>
        </div>
      </ProgressRing>
      <div className="min-w-0 flex-1 space-y-3">
        <div>
          <p className="text-sm font-semibold text-ink">Target harian</p>
          <p className="text-xs text-ink-muted">
            {minutes} / {goal.target} {goal.unit} · {sessions} sesi hari ini
          </p>
        </div>
        <p className="flex items-center gap-2 text-sm text-ink">
          <span
            className={`grid size-8 place-items-center rounded-full ${studiedToday ? 'bg-accent-soft text-accent' : 'bg-surface text-ink-muted'}`}
          >
            <Flame aria-hidden="true" size={17} className={studiedToday ? 'animate-pop' : ''} />
          </span>
          <span>
            <strong className="font-semibold">{streak} hari</strong>{' '}
            <span className="text-ink-muted">beruntun</span>
          </span>
        </p>
      </div>
    </section>
  )
}
