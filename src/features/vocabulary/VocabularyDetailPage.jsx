import { Heart, Volume2 } from 'lucide-react'
import JapaneseSentence from '../../components/ui/JapaneseSentence'
import FuriganaToggle from '../preferences/components/FuriganaToggle'
import { useState } from 'react'
import { useParams } from 'react-router-dom'
import ItemPager from '../../components/navigation/ItemPager'
import useSwipeNavigation from '../../components/navigation/useSwipeNavigation'
import Badge from '../../components/ui/Badge'
import TopBar from '../../components/ui/TopBar'
import { getAdjacentItems } from '../../utils/listNavigation'
import DetailNotFound from '../learn/components/DetailNotFound'
import { speakJapanese } from '../kana/services/speech'
import LearningStatusControl from '../learn/components/LearningStatusControl'
import { useVocabularySession } from './VocabularySessionContext'
import { getVocabulary } from './services/vocabularyData'

const actionClassName =
  'inline-flex min-h-12 flex-1 items-center justify-center gap-2 rounded-2xl border px-4 text-sm font-semibold transition-[background-color,border-color,transform] active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent'

function toPagerItem(item) {
  return item ? { to: `/learn/vocabulary/${item.id}`, label: item.word, lang: 'ja' } : null
}

export default function VocabularyDetailPage() {
  const { vocabularyId } = useParams()
  const vocabulary = getVocabulary()
  const { index, next, previous } = getAdjacentItems(vocabulary, vocabularyId)
  const item = vocabulary[index]
  const { getStatus, isFavorite, setStatus, toggleFavorite } = useVocabularySession()
  const [speech, setSpeech] = useState({ itemId: null, message: '' })
  const swipeHandlers = useSwipeNavigation({
    nextTo: toPagerItem(next)?.to,
    previousTo: toPagerItem(previous)?.to,
  })

  if (!item) {
    return (
      <DetailNotFound
        backLabel="Kembali ke Kosakata"
        backTo="/learn/vocabulary"
        description="Kata ini tidak ada di koleksi N5 saat ini."
        title="Kosakata tidak ditemukan"
      />
    )
  }

  const favorite = isFavorite(item.id)
  const examples = item.examples ?? []
  const speechMessage = speech.itemId === item.id ? speech.message : ''

  function pronounce() {
    const result = speakJapanese(item.word)
    setSpeech({ itemId: item.id, message: result.ok ? '' : result.message })
  }

  return (
    <>
      <TopBar
        backLabel="Kembali ke Kosakata"
        backTo="/learn/vocabulary"
        subtitle={`${index + 1} dari ${vocabulary.length}`}
        title="Kosakata"
        titleAs="p"
      />
      <div className="page-frame max-w-3xl pt-5 sm:pt-8">
        <article {...swipeHandlers} className="touch-pan-y">
          <section className="genko-grid rounded-3xl border border-border bg-surface px-5 py-8 text-center sm:py-12">
            <Badge variant="accent">{item.jlpt} · {item.type}</Badge>
            <h1 lang="ja" className="font-japanese mt-5 break-words text-5xl font-semibold tracking-[-0.03em] text-ink [overflow-wrap:anywhere] sm:text-7xl">
              {item.word}
            </h1>
            <p lang="ja" className="font-japanese mt-3 break-words text-xl text-ink-muted [overflow-wrap:anywhere]">{item.reading}</p>
            <p className="mt-1 text-sm font-semibold tracking-[0.12em] text-ink-muted uppercase">{item.romaji}</p>
            <p className="mt-5 break-words text-2xl font-semibold text-ink [overflow-wrap:anywhere]">{item.meaning}</p>
          </section>

          <div className="mt-4 flex gap-2">
            <button
              type="button"
              onClick={pronounce}
              aria-label={`Dengarkan ${item.word}`}
              className={`${actionClassName} border-border bg-surface text-ink hover:bg-paper-deep`}
            >
              <Volume2 size={18} aria-hidden="true" /> Dengarkan
            </button>
            <button
              type="button"
              onClick={() => toggleFavorite(item.id)}
              aria-label={favorite ? `Hapus ${item.word} dari favorit` : `Tambah ${item.word} ke favorit`}
              aria-pressed={favorite}
              className={`${actionClassName} ${favorite ? 'border-accent bg-accent-soft text-accent' : 'border-border bg-surface text-ink hover:border-accent'}`}
            >
              <Heart size={18} className={favorite ? 'fill-current' : ''} aria-hidden="true" />
              {favorite ? 'Favorit' : 'Tambah favorit'}
            </button>
          </div>
          {speechMessage ? <p role="status" className="mt-3 text-sm leading-6 text-ink-muted">{speechMessage}</p> : null}

          <div className="mt-5 rounded-2xl border border-border bg-surface p-4">
            <LearningStatusControl value={getStatus(item.id)} onChange={(status) => setStatus(item.id, status)} />
            <p className="mt-2 text-xs leading-5 text-ink-muted">Status dan favorit tersimpan otomatis di perangkat ini.</p>
          </div>

          {examples.length > 0 ? (
            <section className="mt-5" aria-labelledby="example-title">
              <div className="flex items-center justify-between gap-3">
                <h2 id="example-title" className="text-xs font-bold tracking-[0.14em] text-ink-muted uppercase">Contoh kalimat</h2>
                <FuriganaToggle />
              </div>
              <ul className="mt-2 space-y-3">
                {examples.map((example) => (
                  <li key={example.japanese} className="rounded-2xl border border-border bg-paper-deep/60 p-5">
                    <JapaneseSentence
                      japanese={example.japanese}
                      reading={example.reading}
                      className="text-xl font-medium leading-[2.2] text-ink"
                      readingClassName="mt-2 text-sm leading-7"
                    />
                    <p className="mt-1 text-sm font-medium leading-6 text-ink">{example.meaning}</p>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}
        </article>

        <ItemPager
          label="Navigasi kosakata"
          next={toPagerItem(next)}
          position={index + 1}
          previous={toPagerItem(previous)}
          total={vocabulary.length}
        />
      </div>
    </>
  )
}
