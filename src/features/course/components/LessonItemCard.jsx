import JapaneseSentence from '../../../components/ui/JapaneseSentence'
import { ArrowUpRight, Volume2 } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { speakJapanese } from '../../kana/services/speech'

/** One study item inside a lesson: big Japanese form, meaning, details, and an example. */
export default function LessonItemCard({ item }) {
  const [speechMessage, setSpeechMessage] = useState('')

  function pronounce() {
    const result = speakJapanese(item.speak)
    setSpeechMessage(result.ok ? '' : result.message)
  }

  return (
    <article className="rounded-3xl border border-border bg-surface p-5 sm:p-7">
      <div className="genko-grid -mx-5 -mt-5 rounded-t-3xl px-5 py-8 text-center sm:-mx-7 sm:-mt-7">
        <p lang="ja" className="font-japanese break-words text-6xl leading-tight font-semibold text-ink [overflow-wrap:anywhere] sm:text-7xl">{item.primary}</p>
        {item.secondary ? <p lang="ja" className="font-japanese mt-2 text-lg text-ink-muted">{item.secondary}</p> : null}
      </div>
      {item.meaning ? <p className="mt-5 text-center text-2xl font-semibold text-ink">{item.meaning}</p> : null}
      {item.details.length > 0 ? (
        <dl className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-3">
          {item.details.map((detail) => (
            <div key={detail.label} className="rounded-xl bg-paper-deep px-3 py-2">
              <dt className="text-[0.7rem] font-bold tracking-[0.08em] text-ink-muted uppercase">{detail.label}</dt>
              <dd lang={detail.lang} className={`mt-0.5 break-words text-sm font-medium text-ink ${detail.lang === 'ja' ? 'font-japanese' : ''}`}>{detail.value}</dd>
            </div>
          ))}
        </dl>
      ) : null}
      {item.explanation ? <p className="mt-4 text-sm leading-6 text-ink">{item.explanation}</p> : null}
      {item.example ? (
        <div className="mt-4 rounded-2xl border border-border bg-paper p-4">
          <JapaneseSentence
            japanese={item.example.japanese}
            reading={item.example.reading}
            className="text-lg leading-[2.2] text-ink"
            readingClassName="mt-1 text-sm"
          />
          <p className="mt-1 text-sm text-ink">{item.example.meaning}</p>
        </div>
      ) : null}
      <div className="mt-4 flex flex-wrap gap-2">
        {item.speak ? (
          <button
            type="button"
            onClick={pronounce}
            className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-border bg-surface px-4 text-sm font-semibold text-ink hover:bg-paper-deep focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            <Volume2 aria-hidden="true" size={17} /> Dengarkan
          </button>
        ) : null}
        {item.href ? (
          <Link
            to={item.href}
            className="inline-flex min-h-11 items-center gap-2 rounded-xl px-3 text-sm font-semibold text-ink-muted hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            Detail lengkap <ArrowUpRight aria-hidden="true" size={15} />
          </Link>
        ) : null}
      </div>
      {speechMessage ? <p role="status" className="mt-2 text-sm text-ink-muted">{speechMessage}</p> : null}
    </article>
  )
}
