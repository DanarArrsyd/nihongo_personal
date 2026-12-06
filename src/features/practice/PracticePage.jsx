import { ArrowRight, Blend, BookX, Layers3, PenLine, SlidersHorizontal } from 'lucide-react'
import { Link } from 'react-router-dom'
import useMistakeBook from '../mistakes/useMistakeBook'

const quickStarts = [
  {
    id: 'mixed',
    to: '/practice/mixed?mulai=1',
    icon: Blend,
    title: '10 soal campuran',
    detail: 'Kana, kosakata, kanji, dan tata bahasa dalam satu sesi.',
    tone: 'bg-accent text-white',
    iconTone: 'bg-white/15 text-white',
    detailTone: 'text-white/80',
  },
  {
    id: 'flashcards',
    to: '/practice/flashcards',
    icon: Layers3,
    title: 'Flashcard',
    detail: 'Ingat aktif dengan deck kosakata, kanji, atau pola.',
    tone: 'bg-surface text-ink border border-border',
    iconTone: 'bg-paper-deep text-accent',
    detailTone: 'text-ink-muted',
  },
  {
    id: 'writing',
    to: '/practice/writing/kana/hiragana/a',
    icon: PenLine,
    title: 'Tulis kana',
    detail: 'Ikuti urutan dan arah goresan dengan jari atau stylus.',
    tone: 'bg-surface text-ink border border-border',
    iconTone: 'bg-accent-soft text-accent',
    detailTone: 'text-ink-muted',
  },
]

const scripts = [
  { id: 'hiragana', name: 'Hiragana', sample: 'あ' },
  { id: 'katakana', name: 'Katakana', sample: 'ア' },
]

const kanaModes = [
  { id: 'recognition', name: 'Pengenalan', detail: 'Kana → romaji' },
  { id: 'reverse', name: 'Kebalikan', detail: 'Romaji → kana' },
  { id: 'typing', name: 'Mengetik', detail: 'Ketik bacaannya' },
]

const tileClassName =
  'group flex h-full min-h-32 flex-col rounded-3xl p-4 transition-[transform,box-shadow] hover:shadow-[0_14px_34px_rgba(38,37,34,0.08)] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent sm:p-5'

function mistakeSummary(status, count) {
  if (status === 'loading') return 'Memuat…'
  if (status === 'error') return 'Belum bisa dimuat'
  return count > 0 ? `${count} item perlu diulang` : 'Belum ada kesalahan'
}

/** Entry to Buku Kesalahan with the number of items still to fix. */
function MistakeBookCard() {
  const { entries, status } = useMistakeBook()
  const count = entries.length

  return (
    <section aria-labelledby="mistake-book-heading" className="mt-6">
      <h2 id="mistake-book-heading" className="text-xs font-bold tracking-[0.14em] text-ink-muted uppercase">Ulangi yang salah</h2>
      <Link
        to="/practice/mistakes"
        viewTransition
        className="group mt-3 flex min-h-18 items-center gap-4 rounded-3xl border border-border bg-surface p-4 transition-[border-color,transform] hover:border-gold active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent sm:p-5"
      >
        <span aria-hidden="true" className="grid size-11 shrink-0 place-items-center rounded-xl bg-accent-soft text-accent">
          <BookX size={21} />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-lg font-semibold text-ink">Buku Kesalahan</span>
          <span className="block text-sm text-ink-muted">{mistakeSummary(status, count)}</span>
        </span>
        {count > 0 ? (
          <span aria-hidden="true" className="grid h-7 min-w-7 place-items-center rounded-full bg-accent px-2 text-sm font-bold text-white">{count > 99 ? '99+' : count}</span>
        ) : null}
        <ArrowRight aria-hidden="true" size={18} className="shrink-0 text-ink-muted transition-transform group-hover:translate-x-0.5" />
      </Link>
    </section>
  )
}

export default function PracticePage() {
  return (
    <div className="page-frame pt-6 sm:pt-10">
      <header className="animate-fade-up">
        <p lang="ja" className="font-japanese text-sm font-medium text-accent">練習</p>
        <h1 className="mt-1 text-3xl font-semibold tracking-[-0.03em] text-ink sm:text-4xl">Latihan</h1>
        <p className="mt-2 max-w-xl text-base text-ink-muted">Mulai dengan satu ketukan, atau atur sesi sesuai fokusmu.</p>
      </header>

      <section aria-labelledby="quick-start-heading" className="mt-6">
        <h2 id="quick-start-heading" className="text-xs font-bold tracking-[0.14em] text-ink-muted uppercase">Mulai cepat</h2>
        <ul className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3">
          {quickStarts.map(({ detail, detailTone, icon: Icon, iconTone, id, title, to, tone }) => (
            <li key={id} className={id === 'mixed' ? 'col-span-2 sm:col-span-1' : ''}>
              <Link to={to} viewTransition className={`${tileClassName} ${tone}`}>
                <span className={`grid size-10 place-items-center rounded-xl ${iconTone}`} aria-hidden="true">
                  <Icon size={20} />
                </span>
                <span className="mt-auto flex items-center justify-between gap-2 pt-4">
                  <span className="text-lg font-semibold">{title}</span>
                  <ArrowRight aria-hidden="true" size={18} className="shrink-0 transition-transform group-hover:translate-x-0.5" />
                </span>
                <span className={`mt-1 line-clamp-2 text-sm leading-5 ${detailTone}`}>{detail}</span>
              </Link>
            </li>
          ))}
        </ul>
        <Link
          to="/practice/mixed"
          viewTransition
          className="mt-3 inline-flex min-h-11 items-center gap-2 rounded-xl text-sm font-semibold text-ink-muted hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          <SlidersHorizontal aria-hidden="true" size={16} /> Atur Mixed Quiz sendiri
        </Link>
      </section>

      <MistakeBookCard />

      <section aria-labelledby="kana-practice-heading" className="mt-6">
        <h2 id="kana-practice-heading" className="text-xs font-bold tracking-[0.14em] text-ink-muted uppercase">Latihan kana</h2>
        <div className="mt-3 grid gap-3 lg:grid-cols-2">
          {scripts.map((script) => (
            <section key={script.id} aria-labelledby={`${script.id}-practice-heading`} className="rounded-3xl border border-border bg-surface p-4 sm:p-5">
              <div className="flex items-center justify-between gap-4">
                <h3 id={`${script.id}-practice-heading`} className="text-lg font-semibold text-ink">{script.name}</h3>
                <span lang="ja" aria-hidden="true" className="font-japanese text-4xl leading-none text-ink/85">{script.sample}</span>
              </div>
              <ul className="mt-3 grid grid-cols-3 gap-2">
                {kanaModes.map((mode) => (
                  <li key={mode.id}>
                    <Link
                      to={`/practice/kana/${script.id}/${mode.id}`}
                      viewTransition
                      aria-label={`${script.name} ${mode.name}`}
                      className="flex min-h-16 min-w-0 flex-col justify-center rounded-2xl border border-border bg-paper px-2 py-2 sm:px-3 transition-[background-color,transform] hover:bg-paper-deep active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                    >
                      <span className="truncate text-[0.8125rem] font-semibold text-ink sm:text-sm">{mode.name}</span>
                      <span className="truncate text-xs text-ink-muted">{mode.detail}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      </section>
    </div>
  )
}
