import { ChevronDown } from 'lucide-react'

/**
 * Native disclosure card. The summary holds the section heading (`headingId`),
 * so content inside can reference it with `aria-labelledby`.
 */
export default function CollapsibleSection({ children, defaultOpen = false, headingId, hint, japanese, title }) {
  return (
    <details open={defaultOpen} className="group rounded-2xl border border-border bg-surface">
      <summary className="flex min-h-16 cursor-pointer list-none items-center gap-3 rounded-2xl px-5 py-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent sm:px-7 [&::-webkit-details-marker]:hidden">
        <span className="min-w-0 flex-1">
          {japanese ? <span lang="ja" className="font-japanese block text-xs font-semibold text-accent">{japanese}</span> : null}
          <h2 id={headingId} className="text-lg font-semibold tracking-[-0.02em] text-ink">{title}</h2>
          {hint ? <span className="block truncate text-xs text-ink-muted">{hint}</span> : null}
        </span>
        <ChevronDown aria-hidden="true" size={20} className="shrink-0 text-ink-muted transition-transform duration-200 group-open:rotate-180" />
      </summary>
      <div className="border-t border-border">{children}</div>
    </details>
  )
}
