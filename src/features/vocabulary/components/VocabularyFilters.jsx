import { LEARNING_STATUS_OPTIONS } from '../../../config/learningStatus'

const selectClassName =
  'mt-2 min-h-12 w-full rounded-xl border border-border bg-surface px-3 text-base text-ink outline-none focus:border-accent focus:ring-2 focus:ring-accent-soft'

export default function VocabularyFilters({ filters, onChange, types }) {
  return (
    <div className="space-y-5">
      <label className="block">
        <span className="text-sm font-semibold text-ink">Jenis kata</span>
        <select value={filters.type} onChange={(event) => onChange('type', event.target.value)} className={selectClassName}>
          <option value="all">Semua jenis</option>
          {types.map((type) => <option key={type} value={type}>{type}</option>)}
        </select>
      </label>

      <label className="block">
        <span className="text-sm font-semibold text-ink">Status belajar</span>
        <select value={filters.status} onChange={(event) => onChange('status', event.target.value)} className={selectClassName}>
          <option value="all">Semua status</option>
          {LEARNING_STATUS_OPTIONS.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
        </select>
      </label>
    </div>
  )
}
