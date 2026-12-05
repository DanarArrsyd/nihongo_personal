import { useMemo } from 'react'
import usePreferences from '../../features/preferences/usePreferences'
import { alignFurigana } from '../../services/furigana'

/**
 * A Japanese sentence with its reading. With furigana on, the reading sits above
 * each kanji run; when the reading cannot be split safely, or furigana is off,
 * it stays on its own line below.
 */
export default function JapaneseSentence({ japanese, reading, className = '', readingClassName = '' }) {
  const { furigana } = usePreferences()
  const parts = useMemo(() => (furigana ? alignFurigana(japanese, reading) : null), [furigana, japanese, reading])

  if (parts) {
    return (
      <p lang="ja" className={`font-japanese break-words [overflow-wrap:anywhere] ${className}`}>
        {parts.map((part, index) => (part.ruby ? (
          <ruby key={index}>{part.text}<rt className="text-[0.55em] font-normal text-ink-muted">{part.ruby}</rt></ruby>
        ) : <span key={index}>{part.text}</span>))}
      </p>
    )
  }

  return (
    <>
      <p lang="ja" className={`font-japanese break-words [overflow-wrap:anywhere] ${className}`}>{japanese}</p>
      {reading ? (
        <p lang="ja" className={`font-japanese break-words text-ink-muted [overflow-wrap:anywhere] ${readingClassName}`}>{reading}</p>
      ) : null}
    </>
  )
}
