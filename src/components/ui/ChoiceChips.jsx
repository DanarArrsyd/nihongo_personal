import { Check } from 'lucide-react'
import { useId } from 'react'

/**
 * Single choice shown as wrapping chips instead of a native dropdown.
 * Built on real radio inputs, so arrow keys and screen readers work as usual.
 * The selected chip shows a check icon, so the state is not shown by colour alone.
 */
export default function ChoiceChips({ help = null, hideLabel = false, label, name, onChange, options, value }) {
  const fallbackName = useId()
  const groupName = name ?? fallbackName

  return (
    <fieldset className="min-w-0">
      <legend className={hideLabel ? 'sr-only' : 'mb-2 flex items-center gap-1 text-sm font-semibold text-ink'}>{label}{hideLabel ? null : help}</legend>
      <div className="flex flex-wrap gap-2">
        {options.map((option) => {
          const checked = option.value === value
          return (
            <label
              key={option.value}
              className={`inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-full border px-4 text-sm font-semibold transition-[background-color,border-color,color,transform] duration-150 active:scale-[0.97] has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-accent ${
                checked
                  ? 'border-ink bg-ink text-white'
                  : 'border-border bg-surface text-ink-muted hover:border-ink/40 hover:text-ink'
              }`}
            >
              <input
                type="radio"
                name={groupName}
                value={option.value}
                checked={checked}
                onChange={() => onChange(option.value)}
                className="sr-only"
              />
              {checked ? <Check aria-hidden="true" size={15} /> : null}
              <span lang={option.lang}>{option.label}</span>
            </label>
          )
        })}
      </div>
    </fieldset>
  )
}
