import { ChevronLeft } from 'lucide-react'
import { Link } from 'react-router-dom'

/**
 * Compact header for a module list: back link to Belajar, Japanese label, title, and one line of context.
 */
export default function ModulePageHeader({ description, japanese, title }) {
  return (
    <header className="pb-1">
      <Link
        to="/learn"
        viewTransition
        className="-ml-2 inline-flex min-h-11 items-center gap-1 rounded-xl px-2 text-sm font-semibold text-ink-muted hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
      >
        <ChevronLeft size={18} aria-hidden="true" /> Belajar
      </Link>
      <p lang="ja" className="font-japanese mt-2 text-sm font-medium text-accent">{japanese}</p>
      <h1 className="mt-0.5 text-3xl font-semibold tracking-[-0.03em] text-ink sm:text-4xl">{title}</h1>
      <p className="mt-1.5 max-w-xl text-sm leading-6 text-ink-muted sm:text-base">{description}</p>
    </header>
  )
}
