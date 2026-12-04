import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'

import TopBar from '../../components/ui/TopBar.jsx'
import { MODULE_LABELS } from '../../config/moduleLabels.js'

const decks = [
  {
    module: 'vocabulary',
    japanese: '単語',
    description: 'Ingat kembali kata, bacaan, dan artinya.',
  },
  {
    module: 'kanji',
    japanese: '漢字',
    description: 'Uji arti, cara baca, dan detail kanji.',
  },
  {
    module: 'grammar',
    japanese: '文法',
    description: 'Latih pola, makna, dan struktur kalimat.',
  },
]

export default function FlashcardsPage() {
  return (
    <>
      <TopBar backLabel="Kembali ke Latihan" backTo="/practice" title="Flashcard" subtitle="暗記カード" titleAs="p" />
      <div className="page-frame max-w-3xl pt-5 sm:pt-8">
        <header>
          <h1 className="text-3xl font-semibold tracking-[-0.03em] text-ink sm:text-4xl">Pilih deck</h1>
          <p className="mt-2 max-w-xl text-base text-ink-muted">
            Ingat jawabannya, lalu nilai seberapa kuat ingatanmu. Kartu bisa digeser untuk menilai.
          </p>
        </header>

        <ul aria-label="Deck flashcard" className="flashcard-selector mt-5 grid gap-3">
          {decks.map((deck) => (
            <li key={deck.module}>
              <Link
                to={`/practice/flashcards/${deck.module}`}
                viewTransition
                aria-label={`Mulai ${MODULE_LABELS[deck.module]}`}
                className="group flex min-h-24 items-center gap-4 rounded-3xl border border-border bg-surface p-4 transition-[border-color,transform] hover:border-gold active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent sm:p-5"
              >
                <span lang="ja" aria-hidden="true" className="font-japanese grid size-16 shrink-0 place-items-center rounded-2xl bg-paper-deep text-2xl font-semibold text-accent">
                  {deck.japanese}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-lg font-semibold text-ink">{MODULE_LABELS[deck.module]}</span>
                  <span className="block text-sm leading-5 text-ink-muted">{deck.description}</span>
                </span>
                <ArrowRight aria-hidden="true" size={19} className="shrink-0 text-ink-muted transition-transform group-hover:translate-x-0.5" />
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </>
  )
}
