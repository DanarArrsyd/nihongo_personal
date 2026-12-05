import { useParams } from 'react-router-dom'
import JapaneseSentence from '../../components/ui/JapaneseSentence'
import FuriganaToggle from '../preferences/components/FuriganaToggle'
import ItemPager from '../../components/navigation/ItemPager'
import useSwipeNavigation from '../../components/navigation/useSwipeNavigation'
import Badge from '../../components/ui/Badge'
import TopBar from '../../components/ui/TopBar'
import { getAdjacentItems } from '../../utils/listNavigation'
import DetailNotFound from '../learn/components/DetailNotFound'
import ItemStatusCard from '../learn/components/ItemStatusCard'
import GrammarFormula from './components/GrammarFormula'
import RelatedGrammar from './components/RelatedGrammar'
import { getGrammar, getRelatedGrammar } from './services/grammarData'

const sectionHeadingClassName = 'text-xs font-bold tracking-[0.14em] text-ink-muted uppercase'

function toPagerItem(item) {
  return item ? { to: `/learn/grammar/${item.id}`, label: item.pattern, lang: 'ja' } : null
}

export default function GrammarDetailPage() {
  const { grammarId } = useParams()
  const grammar = getGrammar()
  const { index, next, previous } = getAdjacentItems(grammar, grammarId)
  const item = grammar[index]
  const swipeHandlers = useSwipeNavigation({
    nextTo: toPagerItem(next)?.to,
    previousTo: toPagerItem(previous)?.to,
  })

  if (!item) {
    return (
      <DetailNotFound
        backLabel="Kembali ke Tata bahasa"
        backTo="/learn/grammar"
        description="Pola ini belum tersedia dalam kurikulum dasar saat ini."
        title="Pola tidak ditemukan"
      />
    )
  }

  const relatedGrammar = getRelatedGrammar(item)

  return (
    <>
      <TopBar
        backLabel="Kembali ke Tata bahasa"
        backTo="/learn/grammar"
        subtitle={`${index + 1} dari ${grammar.length}`}
        title="Tata bahasa"
        titleAs="p"
      />
      <div className="page-frame max-w-3xl pt-5 sm:pt-8">
        <article {...swipeHandlers} className="touch-pan-y space-y-6">
          <section className="rounded-3xl border border-border bg-surface p-5 sm:p-8">
            <Badge variant="accent">{item.jlpt}</Badge>
            <h1 lang="ja" className="font-japanese mt-4 break-words text-4xl font-semibold tracking-[-0.03em] text-ink [overflow-wrap:anywhere] sm:text-5xl">
              {item.pattern}
            </h1>
            <p className="mt-2 break-words text-lg font-semibold leading-7 text-ink [overflow-wrap:anywhere]">{item.meaning}</p>

            <div className="mt-6 border-t border-border pt-5" aria-labelledby="formula-title" role="region">
              <h2 id="formula-title" className={sectionHeadingClassName}>Pola pembentukan</h2>
              <div className="mt-3"><GrammarFormula structure={item.structure} /></div>
            </div>
          </section>

          <ItemStatusCard key={item.id} itemId={item.id} itemType="grammar" />

          {item.explanation ? (
            <section aria-labelledby="explanation-title">
              <h2 id="explanation-title" className={sectionHeadingClassName}>Penjelasan</h2>
              <p className="mt-2 leading-7 text-ink">{item.explanation}</p>
            </section>
          ) : null}

          <section aria-labelledby="examples-title">
            <div className="flex items-center justify-between gap-3">
              <h2 id="examples-title" className={sectionHeadingClassName}>Contoh kalimat</h2>
              <FuriganaToggle />
            </div>
            <ol className="mt-2 space-y-3">
              {item.examples.map((example) => (
                <li key={example.japanese} className="min-w-0 rounded-2xl border border-border bg-surface p-4">
                  {example.reading ? (
                    <JapaneseSentence
                      japanese={example.japanese}
                      reading={example.reading}
                      className="text-lg font-medium leading-[2.2] text-ink"
                      readingClassName="mt-1 text-sm leading-7"
                    />
                  ) : (
                    <>
                      <p lang="ja" className="font-japanese break-words text-lg font-medium leading-relaxed text-ink [overflow-wrap:anywhere]">{example.japanese}</p>
                      <p aria-label="Bacaan tidak tersedia" className="mt-1 text-sm leading-7 text-ink-muted">—</p>
                    </>
                  )}
                  <p className="mt-1 text-sm font-medium leading-6 text-ink">{example.meaning}</p>
                </li>
              ))}
            </ol>
          </section>

          <section aria-labelledby="related-grammar-title">
            <h2 id="related-grammar-title" className={sectionHeadingClassName}>Pola terkait</h2>
            <div className="mt-2"><RelatedGrammar items={relatedGrammar} /></div>
          </section>
        </article>

        <ItemPager
          label="Navigasi tata bahasa"
          next={toPagerItem(next)}
          position={index + 1}
          previous={toPagerItem(previous)}
          total={grammar.length}
        />
      </div>
    </>
  )
}
