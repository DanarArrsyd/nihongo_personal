import { ChevronLeft } from 'lucide-react'
import { Link } from 'react-router-dom'

/** Recovery screen for a detail route whose id does not exist. */
export default function DetailNotFound({ backLabel, backTo, description, title }) {
  return (
    <div className="page-frame">
      <p className="text-sm font-semibold tracking-[0.14em] text-accent uppercase">404</p>
      <h1 className="mt-3 text-3xl font-semibold tracking-[-0.03em] text-ink sm:text-4xl">{title}</h1>
      <p className="mt-3 max-w-md leading-7 text-ink-muted">{description}</p>
      <Link
        to={backTo}
        className="mt-6 inline-flex min-h-12 items-center gap-2 rounded-2xl bg-ink px-4 py-3 text-sm font-semibold text-white hover:bg-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
      >
        <ChevronLeft size={17} aria-hidden="true" /> {backLabel}
      </Link>
    </div>
  )
}
