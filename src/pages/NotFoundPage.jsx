import { ArrowLeft } from 'lucide-react'
import { Link } from 'react-router-dom'
import Card from '../components/ui/Card'

export default function NotFoundPage() {
  return (
    <div className="page-frame flex min-h-screen items-center">
      <Card className="w-full max-w-2xl">
        <p className="font-japanese text-6xl font-bold text-accent-soft" aria-hidden="true">迷</p>
        <h1 className="mt-6 text-3xl font-semibold tracking-[-0.04em] text-ink">Halaman tidak ditemukan</h1>
        <p className="mt-3 max-w-md leading-7 text-ink-muted">Jalur belajar yang kamu buka tidak ada.</p>
        <Link
          to="/"
          className="mt-7 inline-flex min-h-12 items-center gap-2 rounded-2xl bg-accent px-4 py-2.5 text-sm font-semibold text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          <ArrowLeft aria-hidden="true" size={17} />
          Kembali ke Beranda
        </Link>
      </Card>
    </div>
  )
}
