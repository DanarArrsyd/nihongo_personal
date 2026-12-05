import JapaneseSentence from '../../../components/ui/JapaneseSentence'
import FuriganaToggle from '../../preferences/components/FuriganaToggle'

export default function KanjiExamples({ examples }) {
  if (examples.length === 0) return null

  return (
    <section aria-labelledby="kanji-examples-title">
      <div className="flex items-center justify-between gap-3">
        <h2 id="kanji-examples-title" className="text-xs font-bold tracking-[0.14em] text-ink-muted uppercase">
          Kanji dalam kalimat
        </h2>
        <FuriganaToggle />
      </div>
      <ul className="mt-2 space-y-3">
        {examples.map((example) => (
          <li key={example.japanese} className="min-w-0 rounded-xl border border-border bg-paper p-4">
            <JapaneseSentence
              japanese={example.japanese}
              reading={example.reading}
              className="text-lg leading-[2.2] text-ink"
              readingClassName="mt-2 text-sm leading-6"
            />
            <p className="mt-2 text-sm leading-6 text-ink-muted">{example.meaning}</p>
          </li>
        ))}
      </ul>
    </section>
  )
}
