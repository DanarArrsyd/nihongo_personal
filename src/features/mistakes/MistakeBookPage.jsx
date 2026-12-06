import { Play } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import LoadingState from '../../components/feedback/LoadingState'
import EmptyState from '../../components/feedback/EmptyState'
import PagedList from '../../components/navigation/PagedList'
import Button from '../../components/ui/Button'
import Card from '../../components/ui/Card'
import ChoiceChips from '../../components/ui/ChoiceChips'
import TopBar from '../../components/ui/TopBar'
import { MODULE_LABELS } from '../../config/moduleLabels'
import MistakeRow from './components/MistakeRow'
import { countByModule, FIX_STREAK } from './services/mistakeBook'
import useMistakeBook from './useMistakeBook'

const MODULE_ORDER = ['kana', 'vocabulary', 'kanji', 'grammar']

export default function MistakeBookPage({ useBook = useMistakeBook }) {
  const { dismiss, entries, reload, status } = useBook()
  const [module, setModule] = useState('all')
  const [notice, setNotice] = useState('')
  const counts = countByModule(entries)
  const options = [
    { value: 'all', label: `Semua (${entries.length})` },
    ...MODULE_ORDER.filter((id) => counts[id]).map((id) => ({ value: id, label: `${MODULE_LABELS[id]} (${counts[id]})` })),
  ]
  const activeModule = options.some((option) => option.value === module) ? module : 'all'
  const visible = activeModule === 'all' ? entries : entries.filter((entry) => entry.itemType === activeModule)

  function handleDismiss(key) {
    const entry = entries.find((candidate) => candidate.key === key)
    dismiss(key)
    setNotice(`${entry?.primary ?? 'Item'} ditandai sudah paham. Kalau salah lagi, item ini muncul kembali.`)
  }

  return (
    <>
      <TopBar backLabel="Kembali ke Latihan" backTo="/practice" title="Buku Kesalahan" subtitle="間違いノート" titleAs="p" />
      <div className="page-frame max-w-3xl pt-5 sm:pt-8">
        <header>
          <h1 className="text-3xl font-semibold tracking-[-0.03em] text-ink sm:text-4xl">Buku Kesalahan</h1>
          <p className="mt-2 text-base text-ink-muted">
            Jawaban yang salah di latihan terkumpul di sini. Item keluar sendiri setelah kamu jawab benar {FIX_STREAK}× berturut-turut.
          </p>
        </header>

        <p role="status" className={notice ? 'mt-4 rounded-2xl border border-matcha/30 bg-matcha-soft px-4 py-3 text-sm text-[#3F5137]' : 'sr-only'}>{notice}</p>

        {status === 'loading' ? <div className="mt-6"><LoadingState label="Memuat Buku Kesalahan" /></div> : null}
        {status === 'error' ? (
          <Card className="mt-6">
            <EmptyState
              title="Buku Kesalahan belum bisa dimuat"
              description="Data latihanmu tetap aman. Coba muat ulang."
              action={<Button onClick={reload}>Coba lagi</Button>}
            />
          </Card>
        ) : null}

        {status === 'ready' && entries.length === 0 ? (
          <Card className="mt-6">
            <EmptyState
              title="Belum ada kesalahan"
              description="Kerjakan latihan dulu, jawaban yang salah akan muncul di sini."
              action={<Link to="/practice" viewTransition className="inline-flex min-h-11 items-center rounded-xl bg-accent px-4 text-sm font-semibold text-white hover:bg-[#B9403C]">Ke Latihan</Link>}
            />
          </Card>
        ) : null}

        {status === 'ready' && entries.length > 0 ? (
          <>
            <section aria-label="Ringkasan kesalahan" className="mt-5 rounded-3xl border border-border bg-surface p-5">
              <p className="text-sm text-ink-muted"><strong className="text-2xl font-semibold text-ink">{entries.length}</strong> item perlu diulang</p>
              <Link
                to="/practice/mistakes/latihan"
                viewTransition
                className="mt-4 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl bg-accent px-4 text-base font-semibold text-white transition-[background-color,transform] hover:bg-[#B9403C] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              >
                <Play aria-hidden="true" size={17} fill="currentColor" /> Latihan kesalahan
              </Link>
            </section>

            <div className="mt-5">
              <ChoiceChips label="Tampilkan modul" hideLabel name="mistake-module" onChange={setModule} options={options} value={activeModule} />
            </div>

            <section aria-label="Daftar kesalahan" className="mt-3">
              <PagedList items={visible} label="Halaman Buku Kesalahan" listId="mistakes" pageSize={10} resetKey={activeModule} unit="item">
                {(pageItems) => (
                  <ul className="space-y-2">
                    {pageItems.map((entry) => <MistakeRow key={entry.key} entry={entry} onDismiss={handleDismiss} />)}
                  </ul>
                )}
              </PagedList>
            </section>
          </>
        ) : null}
      </div>
    </>
  )
}
