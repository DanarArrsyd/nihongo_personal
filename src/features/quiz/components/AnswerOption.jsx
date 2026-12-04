import { Check, X } from 'lucide-react'

const stateClasses = {
  idle: 'border-border bg-surface text-ink hover:border-ink-muted/60 hover:bg-white active:scale-[0.98]',
  correct: 'border-matcha bg-matcha-soft text-[#3F5137]',
  wrong: 'border-accent bg-accent-soft text-[#8F3531]',
  muted: 'border-border bg-surface text-ink opacity-55',
}

/** Answer button for choice-style questions; shows the result with icon and text after answering. */
export default function AnswerOption({ className = '', disabled, label, lang, onSelect, state = 'idle' }) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onSelect}
      lang={lang}
      className={`relative flex min-h-14 w-full items-center justify-center gap-2 rounded-2xl border-2 px-5 py-3 text-base font-semibold transition-[background-color,border-color,transform,opacity] duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-default ${stateClasses[state]} ${className}`}
    >
      {state === 'correct' ? <Check aria-hidden="true" size={18} className="shrink-0" /> : null}
      {state === 'wrong' ? <X aria-hidden="true" size={18} className="shrink-0" /> : null}
      <span>{label}</span>
      {state === 'correct' ? <span className="sr-only">, jawaban benar</span> : null}
      {state === 'wrong' ? <span className="sr-only">, pilihanmu</span> : null}
    </button>
  )
}
