import { useParams } from 'react-router-dom'
import HelpTip from '../../components/ui/HelpTip'
import ItemPager from '../../components/navigation/ItemPager'
import useSwipeNavigation from '../../components/navigation/useSwipeNavigation'
import Badge from '../../components/ui/Badge'
import TopBar from '../../components/ui/TopBar'
import { getAdjacentItems } from '../../utils/listNavigation'
import DetailNotFound from '../learn/components/DetailNotFound'
import ItemStatusCard from '../learn/components/ItemStatusCard'
import KanjiDataNotice from './components/KanjiDataNotice'
import KanjiExamples from './components/KanjiExamples'
import RelatedVocabulary from './components/RelatedVocabulary'
import { getKanji, getKanjiExamples, getRelatedVocabulary } from './services/kanjiData'

function ReadingList({ items }) {
  if (items.length === 0) return <span aria-label="Tidak ada bacaan">—</span>

  return (
    <span lang="ja" className="font-japanese break-words [overflow-wrap:anywhere]">
      {items.join(' ・ ')}
    </span>
  )
}

function toPagerItem(item) {
  return item ? { to: `/learn/kanji/${item.id}`, label: `${item.kanji} · ${item.meaning[0]}` } : null
}

export default function KanjiDetailPage() {
  const { kanjiId } = useParams()
  const kanji = getKanji()
  const { index, next, previous } = getAdjacentItems(kanji, kanjiId)
  const item = kanji[index]
  const swipeHandlers = useSwipeNavigation({
    nextTo: toPagerItem(next)?.to,
    previousTo: toPagerItem(previous)?.to,
  })

  if (!item) {
    return (
      <DetailNotFound
        backLabel="Kembali ke Kanji"
        backTo="/learn/kanji"
        description="Karakter ini tidak ada di koleksi pemula saat ini."
        title="Kanji tidak ditemukan"
      />
    )
  }

  const relatedVocabulary = getRelatedVocabulary(item)
  const examples = getKanjiExamples(item)

  return (
    <>
      <TopBar
        backLabel="Kembali ke Kanji"
        backTo="/learn/kanji"
        subtitle={`${index + 1} dari ${kanji.length}`}
        title="Kanji"
        titleAs="p"
      />
      <div className="page-frame max-w-5xl pt-5 sm:pt-8">
        <article {...swipeHandlers} className="grid min-w-0 touch-pan-y gap-5 lg:grid-cols-[minmax(16rem,0.8fr)_minmax(0,1.2fr)] lg:items-start">
          <section className="kanji-specimen-grid relative grid min-h-64 place-items-center overflow-hidden rounded-3xl border border-border bg-surface sm:min-h-80">
            <span className="absolute top-4 left-4"><Badge variant="accent">{item.jlpt}</Badge></span>
            <h1 lang="ja" className="font-japanese text-[8.5rem] leading-none font-medium text-ink sm:text-[11rem]">{item.kanji}</h1>
            <span className="absolute right-0 bottom-0 border-t border-l border-border bg-surface/95 px-3 py-2 text-xs font-bold tracking-[0.1em] text-ink-muted uppercase">
              {item.strokes} goresan
            </span>
          </section>

          <div className="min-w-0 space-y-5">
            <dl className="divide-y divide-border rounded-2xl border border-border bg-surface px-4">
              <div className="py-4">
                <dt className="text-xs font-bold tracking-[0.14em] text-ink-muted uppercase">Arti</dt>
                <dd className="mt-1 break-words text-2xl font-semibold text-ink [overflow-wrap:anywhere]">{item.meaning.join(', ')}</dd>
              </div>
              <div className="grid grid-cols-2 gap-4 py-4">
                <div className="min-w-0">
                  <dt className="flex items-center gap-1 text-xs font-bold tracking-[0.14em] text-ink-muted uppercase">On'yomi <HelpTip term="onyomi" /></dt>
                  <dd className="mt-1 text-lg font-medium text-ink"><ReadingList items={item.onyomi} /></dd>
                </div>
                <div className="min-w-0">
                  <dt className="flex items-center gap-1 text-xs font-bold tracking-[0.14em] text-ink-muted uppercase">Kun'yomi <HelpTip term="kunyomi" /></dt>
                  <dd className="mt-1 text-lg font-medium text-ink"><ReadingList items={item.kunyomi} /></dd>
                </div>
              </div>
            </dl>

            <ItemStatusCard key={item.id} itemId={item.id} itemType="kanji" />

            <section aria-labelledby="related-vocabulary-title">
              <h2 id="related-vocabulary-title" className="text-xs font-bold tracking-[0.14em] text-ink-muted uppercase">Kosakata terkait</h2>
              <div className="mt-2"><RelatedVocabulary items={relatedVocabulary} /></div>
            </section>

            <KanjiExamples examples={examples} />
          </div>
        </article>

        <ItemPager
          label="Navigasi kanji"
          next={toPagerItem(next)}
          position={index + 1}
          previous={toPagerItem(previous)}
          total={kanji.length}
        />
        <KanjiDataNotice />
      </div>
    </>
  )
}
