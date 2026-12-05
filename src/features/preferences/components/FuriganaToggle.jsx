import usePreferences from '../usePreferences'

/** Small switch beside example sentences; the choice is saved for every page. */
export default function FuriganaToggle() {
  const { furigana, setFurigana } = usePreferences()

  return (
    <button
      type="button"
      aria-pressed={furigana}
      onClick={() => setFurigana(!furigana)}
      className={`inline-flex min-h-9 items-center gap-1.5 rounded-full border px-3 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
        furigana ? 'border-ink bg-ink text-white' : 'border-border bg-surface text-ink-muted hover:text-ink'
      }`}
    >
      <ruby lang="ja" aria-hidden="true" className="font-japanese">字<rt className="text-[0.5rem]">じ</rt></ruby>
      Furigana {furigana ? 'nyala' : 'mati'}
    </button>
  )
}
