import { clampProgress } from '../../utils/progress'

const tones = {
  matcha: 'bg-matcha',
  accent: 'bg-accent',
  gold: 'bg-gold',
}

export default function ProgressBar({ hideValue = false, label, tone = 'matcha', value = 0 }) {
  const safeValue = clampProgress(value)

  return (
    <div className="space-y-2">
      {hideValue ? null : (
        <div className="flex items-center justify-between gap-4 text-sm">
          <span className="font-medium text-ink">{label}</span>
          <span className="font-semibold tabular-nums text-ink-muted">{safeValue}%</span>
        </div>
      )}
      <div
        role="progressbar"
        aria-label={label}
        aria-valuemin="0"
        aria-valuemax="100"
        aria-valuenow={safeValue}
        className="h-2.5 overflow-hidden rounded-full bg-paper-deep"
      >
        <div
          className={`h-full rounded-full transition-[width] duration-500 ease-out-soft motion-reduce:transition-none ${tones[tone] ?? tones.matcha}`}
          style={{ width: `${safeValue}%` }}
        />
      </div>
    </div>
  )
}
