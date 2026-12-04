import { useId, useRef } from 'react'

/**
 * Single-choice control rendered as a radio group.
 * Arrow keys move and select, matching the native radio pattern.
 * `hideLabel` keeps the label for screen readers only, for compact toolbars.
 */
export default function SegmentedControl({ description, hideLabel = false, label, onChange, options, value }) {
  const labelId = useId()
  const descriptionId = useId()
  const buttonRefs = useRef([])
  const selectedIndex = Math.max(
    0,
    options.findIndex((option) => option.value === value),
  )

  function selectAt(index) {
    const nextIndex = (index + options.length) % options.length
    onChange(options[nextIndex].value)
    buttonRefs.current[nextIndex]?.focus()
  }

  function handleKeyDown(event, index) {
    if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
      event.preventDefault()
      selectAt(index + 1)
    } else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
      event.preventDefault()
      selectAt(index - 1)
    } else if (event.key === 'Home') {
      event.preventDefault()
      selectAt(0)
    } else if (event.key === 'End') {
      event.preventDefault()
      selectAt(options.length - 1)
    }
  }

  return (
    <div className={hideLabel ? '' : 'space-y-2'}>
      <div className={hideLabel ? 'sr-only' : undefined}>
        <p id={labelId} className="text-sm font-semibold text-ink">
          {label}
        </p>
        {description ? (
          <p id={descriptionId} className="text-xs text-ink-muted">
            {description}
          </p>
        ) : null}
      </div>
      <div
        role="radiogroup"
        aria-labelledby={labelId}
        aria-describedby={description ? descriptionId : undefined}
        className="grid auto-cols-fr grid-flow-col gap-1 rounded-2xl bg-paper-deep p-1"
      >
        {options.map((option, index) => {
          const isSelected = index === selectedIndex

          return (
            <button
              key={option.value}
              ref={(element) => {
                buttonRefs.current[index] = element
              }}
              type="button"
              role="radio"
              aria-checked={isSelected}
              tabIndex={isSelected ? 0 : -1}
              onClick={() => onChange(option.value)}
              onKeyDown={(event) => handleKeyDown(event, index)}
              className={`flex min-h-11 flex-col items-center justify-center rounded-xl px-2 py-1.5 text-sm font-semibold transition-[background-color,color,box-shadow] duration-150 ease-out-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
                isSelected
                  ? 'bg-surface text-ink shadow-[0_2px_10px_rgba(64,54,41,0.1)]'
                  : 'text-ink-muted hover:text-ink'
              }`}
            >
              <span>{option.label}</span>
              {option.description ? (
                <span className="text-[0.7rem] font-medium text-ink-muted">{option.description}</span>
              ) : null}
            </button>
          )
        })}
      </div>
    </div>
  )
}
