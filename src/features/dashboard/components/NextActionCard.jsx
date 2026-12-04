import { ArrowRight, RotateCw } from 'lucide-react'
import LoadingState from '../../../components/feedback/LoadingState.jsx'
import Button from '../../../components/ui/Button.jsx'
import MissionStepper from './MissionStepper.jsx'

function CardFrame({ children }) {
  return (
    <section
      aria-label="Aksi berikutnya"
      className="relative overflow-hidden rounded-3xl border border-border bg-surface p-5 shadow-[0_16px_44px_rgba(64,54,41,0.07)] sm:p-7"
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -top-6 -right-3 font-japanese text-[7.5rem] leading-none font-bold text-paper-deep select-none"
      >
        今日
      </span>
      <div className="relative">{children}</div>
    </section>
  )
}

export default function NextActionCard({ action, groups, missionCompleted, missionStatus, onAction, onRetry }) {
  if (missionStatus === 'loading') {
    return (
      <CardFrame>
        <LoadingState label="Memuat misi hari ini" />
      </CardFrame>
    )
  }

  return (
    <CardFrame>
      {missionCompleted ? (
        <span
          role="img"
          aria-label="Misi hari ini selesai"
          className="animate-stamp absolute top-0 right-0 grid size-16 place-items-center rounded-xl border-[3px] border-accent font-japanese text-lg font-bold text-accent"
        >
          完了
        </span>
      ) : null}

      <p className="text-xs font-bold tracking-[0.14em] text-accent uppercase">{action.eyebrow}</p>
      <h2 className="mt-2 max-w-[15rem] text-2xl leading-tight font-semibold tracking-[-0.03em] text-ink sm:max-w-none">
        {action.title}
      </h2>
      <p className="mt-2 text-sm leading-6 text-ink-muted">{action.description}</p>

      {groups ? (
        <div className="mt-6">
          <MissionStepper groups={groups} />
        </div>
      ) : null}

      {missionStatus === 'error' ? (
        <div className="mt-5 flex items-center justify-between gap-3 rounded-2xl bg-paper-deep px-4 py-3">
          <p className="text-sm text-ink-muted">Misi belum bisa dimuat dari penyimpanan lokal.</p>
          <Button size="sm" variant="secondary" onClick={onRetry}>
            <RotateCw aria-hidden="true" size={14} />
            Coba lagi
          </Button>
        </div>
      ) : null}

      <Button block size="lg" className="mt-6" onClick={onAction}>
        {action.actionLabel}
        <ArrowRight aria-hidden="true" size={18} />
      </Button>
    </CardFrame>
  )
}
