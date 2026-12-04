import { ArrowRight, Search } from 'lucide-react'
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import ProgressBar from '../../components/ui/ProgressBar'
import { getGrammar } from '../grammar/services/grammarData'
import { getAllKana } from '../kana/services/kanaData'
import { getKanji } from '../kanji/services/kanjiData'
import LearningPathCard from '../course/components/LearningPathCard'
import useProgressAnalytics from '../progress/useProgressAnalytics'
import { getVocabulary } from '../vocabulary/services/vocabularyData'

const learningModules = [
  {
    id: 'hiragana',
    name: 'Hiragana',
    japanese: 'あ',
    description: 'Huruf dasar untuk kata asli Jepang.',
    to: '/learn/kana/hiragana/vowels',
    count: getAllKana('hiragana').length,
    unit: 'huruf',
  },
  {
    id: 'katakana',
    name: 'Katakana',
    japanese: 'ア',
    description: 'Untuk kata serapan, nama, dan penekanan.',
    to: '/learn/kana/katakana/vowels',
    count: getAllKana('katakana').length,
    unit: 'huruf',
  },
  {
    id: 'vocabulary',
    name: 'Kosakata',
    japanese: '言葉',
    description: 'Kata N5 lengkap dengan contoh kalimat.',
    to: '/learn/vocabulary',
    count: getVocabulary().length,
    unit: 'kata',
    progressModule: 'vocabulary',
  },
  {
    id: 'kanji',
    name: 'Kanji',
    japanese: '漢字',
    description: 'Arti, bacaan, dan kosakata terkait.',
    to: '/learn/kanji',
    count: getKanji().length,
    unit: 'kanji',
    progressModule: 'kanji',
  },
  {
    id: 'grammar',
    name: 'Tata bahasa',
    japanese: '文法',
    description: 'Pola kalimat dasar dengan rumus dan contoh.',
    to: '/learn/grammar',
    count: getGrammar().length,
    unit: 'pola',
    progressModule: 'grammar',
  },
]

function ModuleCard({ module, progress }) {
  return (
    <li className="min-w-0 last:odd:col-span-2 lg:last:odd:col-span-1">
      <Link
        to={module.to}
        viewTransition
        className="group flex h-full min-h-44 flex-col rounded-3xl border border-border bg-surface p-4 transition-[border-color,box-shadow,transform] hover:border-gold hover:shadow-[0_14px_34px_rgba(38,37,34,0.08)] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent sm:p-5"
      >
        <span lang="ja" aria-hidden="true" className="font-japanese text-4xl leading-none font-medium text-ink sm:text-5xl">
          {module.japanese}
        </span>
        <span className="mt-4 flex items-center justify-between gap-2">
          <span className="text-base font-semibold text-ink sm:text-lg">{module.name}</span>
          <ArrowRight aria-hidden="true" size={17} className="shrink-0 text-ink-muted transition-transform group-hover:translate-x-0.5" />
        </span>
        <span className="mt-1 hidden text-sm leading-5 text-ink-muted sm:block">{module.description}</span>
        <span className="mt-auto pt-3 text-xs font-medium text-ink-muted">
          {progress ? `${progress.mastered} dari ${module.count} ${module.unit} dikuasai` : `${module.count} ${module.unit}`}
        </span>
        {progress ? (
          <span className="mt-2 block">
            <ProgressBar hideValue label={`Penguasaan ${module.name}`} tone="matcha" value={progress.percentage} />
          </span>
        ) : null}
      </Link>
    </li>
  )
}

export default function LearnPage() {
  const navigate = useNavigate()
  const [query, setQuery] = useState('')
  const { analytics } = useProgressAnalytics()
  const progressById = Object.fromEntries((analytics?.modules ?? []).map((module) => [module.id, module]))

  function openLibrary(event) {
    event.preventDefault()
    const trimmed = query.trim()
    navigate(trimmed ? `/library?q=${encodeURIComponent(trimmed)}` : '/library', { viewTransition: true })
  }

  return (
    <div className="page-frame pt-6 sm:pt-10">
      <header className="animate-fade-up">
        <p lang="ja" className="font-japanese text-sm font-medium text-accent">学習 · JLPT N5</p>
        <h1 className="mt-1 text-3xl font-semibold tracking-[-0.03em] text-ink sm:text-4xl">Belajar</h1>
        <p className="mt-2 max-w-xl text-base text-ink-muted">Pilih materi, atau cari kata, kanji, dan pola yang kamu ingat.</p>
      </header>

      <div className="mt-5 max-w-2xl"><LearningPathCard /></div>

      <form role="search" onSubmit={openLibrary} className="mt-5 flex max-w-2xl gap-2">
        <label htmlFor="learn-search" className="sr-only">Cari materi di Pustaka</label>
        <div className="relative min-w-0 flex-1">
          <Search aria-hidden="true" size={18} className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-ink-muted" />
          <input
            id="learn-search"
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="食べる, taberu, makan"
            autoComplete="off"
            className="min-h-12 w-full rounded-2xl border border-border bg-surface py-3 pr-4 pl-11 text-base text-ink outline-none placeholder:text-ink-muted/70 focus:border-accent focus:ring-2 focus:ring-accent-soft"
          />
        </div>
        <button
          type="submit"
          className="min-h-12 shrink-0 rounded-2xl bg-ink px-4 text-sm font-semibold text-white transition-[background-color,transform] hover:bg-accent active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          Cari
        </button>
      </form>

      <section aria-labelledby="learn-modules-heading" className="mt-7">
        <h2 id="learn-modules-heading" className="text-xs font-bold tracking-[0.14em] text-ink-muted uppercase">Materi</h2>
        <ul className="mt-3 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3 xl:grid-cols-5">
          {learningModules.map((module) => (
            <ModuleCard
              key={module.id}
              module={module}
              progress={module.progressModule ? progressById[module.progressModule] : null}
            />
          ))}
        </ul>
      </section>
    </div>
  )
}
