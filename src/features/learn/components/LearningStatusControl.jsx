import { LEARNING_STATUS_OPTIONS } from '../../../config/learningStatus'

export default function LearningStatusControl({ onChange, value }) {
  return (
    <label className="block">
      <span className="text-xs font-bold tracking-[0.14em] text-ink-muted uppercase">Status belajar</span>
      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="mt-2 min-h-12 w-full rounded-xl border border-border bg-surface px-3 text-base font-semibold text-ink outline-none focus:border-accent focus:ring-2 focus:ring-accent-soft"
      >
        {LEARNING_STATUS_OPTIONS.map((option) => (
          <option key={option.value} value={option.value}>{option.label}</option>
        ))}
      </select>
    </label>
  )
}
