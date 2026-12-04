import { Search } from 'lucide-react'
import { Link } from 'react-router-dom'
import Brand from './Brand'

export default function MobileTopBar() {
  return (
    <header className="mobile-top-bar pt-safe border-b border-border/70 bg-paper/90 lg:hidden">
      <div className="flex h-14 items-center justify-between px-4 sm:px-6">
        <Link
          to="/"
          viewTransition
          aria-label="Nihongo Personal, ke Beranda"
          className="rounded-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          <Brand size="sm" />
        </Link>
        <Link
          to="/library"
          viewTransition
          aria-label="Cari di Pustaka"
          className="grid size-11 place-items-center rounded-full text-ink transition-colors hover:bg-paper-deep active:bg-paper-deep focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          <Search aria-hidden="true" size={20} />
        </Link>
      </div>
    </header>
  )
}
