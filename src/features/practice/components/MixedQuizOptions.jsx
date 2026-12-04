import { Check } from 'lucide-react'
import {
  MIXED_QUIZ_COUNTS,
  MIXED_QUIZ_MODULES,
  MIXED_QUIZ_TYPES,
} from '../../quiz/adapters/mixedQuizAdapter.js'
import { MODULE_LABELS, TYPE_LABELS } from '../services/mixedQuizConfig.js'

function toggleSelection(current, value) {
  return current.includes(value)
    ? current.filter((item) => item !== value)
    : [...current, value]
}

const legendClassName = 'text-sm font-semibold text-ink'

function CheckTile({ checked, children, onChange }) {
  return (
    <label className={`flex min-h-13 cursor-pointer items-center gap-3 rounded-xl border px-3 py-2 transition-colors focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-accent ${
      checked ? 'border-ink bg-ink text-white' : 'border-border bg-surface text-ink hover:border-ink/40'
    }`}>
      <input type="checkbox" checked={checked} onChange={onChange} className="sr-only" />
      <span className={`grid size-6 shrink-0 place-items-center rounded-md border ${checked ? 'border-white/30 bg-white/10' : 'border-border'}`}>
        {checked ? <Check size={15} aria-hidden="true" /> : null}
      </span>
      {children}
    </label>
  )
}

/** Controlled Mixed Quiz options: question count, modules, and question types. */
export default function MixedQuizOptions({ config, onChange }) {
  const { count, modules, questionTypes } = config

  return (
    <div className="space-y-6">
      <fieldset>
        <legend className={legendClassName}>Jumlah soal</legend>
        <div className="mt-2 grid grid-cols-3 gap-2">
          {MIXED_QUIZ_COUNTS.map((option) => (
            <label key={option} className={`flex min-h-13 cursor-pointer flex-col items-center justify-center rounded-xl border transition-colors focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-accent ${
              count === option ? 'border-accent bg-accent-soft text-accent' : 'border-border bg-surface text-ink hover:border-accent/50'
            }`}>
              <input
                type="radio"
                name="question-count"
                value={option}
                aria-label={`${option} soal`}
                checked={count === option}
                onChange={() => onChange({ ...config, count: option })}
                className="sr-only"
              />
              <span className="text-lg leading-none font-semibold">{option}</span>
              <span className="text-[0.7rem] font-medium">soal</span>
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset>
        <legend className={legendClassName}>Materi</legend>
        <div className="mt-2 grid grid-cols-2 gap-2">
          {MIXED_QUIZ_MODULES.map((module) => {
            const checked = modules.includes(module)
            return (
              <CheckTile key={module} checked={checked} onChange={() => onChange({ ...config, modules: toggleSelection(modules, module) })}>
                <span className="min-w-0">
                  <span className="block text-sm font-semibold">{MODULE_LABELS[module][0]}</span>
                  <span lang="ja" className={`font-japanese block truncate text-xs ${checked ? 'text-white/65' : 'text-ink-muted'}`}>
                    {MODULE_LABELS[module][1]}
                  </span>
                </span>
              </CheckTile>
            )
          })}
        </div>
      </fieldset>

      <fieldset>
        <legend className={legendClassName}>Tipe pertanyaan</legend>
        <div className="mt-2 grid gap-2 sm:grid-cols-2">
          {MIXED_QUIZ_TYPES.map((type) => (
            <CheckTile
              key={type}
              checked={questionTypes.includes(type)}
              onChange={() => onChange({ ...config, questionTypes: toggleSelection(questionTypes, type) })}
            >
              <span className="text-sm font-medium">{TYPE_LABELS[type]}</span>
            </CheckTile>
          ))}
        </div>
      </fieldset>
    </div>
  )
}
