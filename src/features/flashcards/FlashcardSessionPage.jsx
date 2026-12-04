import { useCallback, useState } from 'react'
import { Link, useParams } from 'react-router-dom'

import { createStudySession } from '../../services/studySession.js'
import useFlashcardPersistence from '../persistence/useFlashcardPersistence.js'
import FlashcardSession from './FlashcardSession.jsx'
import { createFlashcardDeck, FLASHCARD_MODULES } from './adapters/flashcardDeckAdapter.js'
import FlashcardUnavailable from './components/FlashcardUnavailable.jsx'

const moduleNames = {
  vocabulary: 'Vocabulary',
  kanji: 'Kanji',
  grammar: 'Grammar',
}

function createSession(module, sessionVersion = 0) {
  const result = createFlashcardDeck({ module })

  return {
    cards: result.cards,
    error: result.error,
    sessionVersion,
    studySession: createStudySession({ kind: 'flashcard', module }),
  }
}

function RecoveryLink({ children, primary = false, to }) {
  return (
    <Link
      to={to}
      className={primary
        ? 'inline-flex min-h-11 items-center rounded-xl bg-ink px-4 py-2.5 text-sm font-semibold text-white hover:bg-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent'
        : 'inline-flex min-h-11 items-center rounded-xl border border-border bg-surface px-4 py-2.5 text-sm font-semibold text-ink hover:border-accent hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent'}
    >
      {children}
    </Link>
  )
}

function SessionHost({ module, moduleName }) {
  const [session, setSession] = useState(() => createSession(module))
  const { onComplete, onResponse } = useFlashcardPersistence(session.studySession)

  const restart = useCallback(() => {
    const next = createSession(module)
    setSession((current) => ({
      ...next,
      sessionVersion: current.sessionVersion + 1,
    }))
    return next.cards
  }, [module])

  if (session.error) {
    return (
      <div className="page-frame max-w-6xl">
        <FlashcardUnavailable
          primaryAction={<RecoveryLink primary to="/practice/flashcards">Pilih deck Flashcards</RecoveryLink>}
          secondaryAction={<RecoveryLink to="/practice">Kembali ke Practice</RecoveryLink>}
        />
      </div>
    )
  }

  return (
    <FlashcardSession
      key={session.sessionVersion}
      autoFocus={session.sessionVersion > 0}
      cards={session.cards}
      eyebrow="暗記カード · Flashcards"
      exitTo="/practice/flashcards"
      title={`${moduleName} Flashcards`}
      onComplete={onComplete}
      onResponse={onResponse}
      onRestart={restart}
    />
  )
}

export default function FlashcardSessionPage() {
  const { module } = useParams()

  if (!FLASHCARD_MODULES.includes(module)) {
    return (
      <div className="page-frame max-w-6xl">
        <FlashcardUnavailable
          title="Deck tidak ditemukan"
          description="Pilih Vocabulary, Kanji, atau Grammar untuk memulai sesi Flashcards."
          primaryAction={<RecoveryLink primary to="/practice/flashcards">Pilih deck Flashcards</RecoveryLink>}
          secondaryAction={<RecoveryLink to="/practice">Kembali ke Practice</RecoveryLink>}
        />
      </div>
    )
  }

  return <SessionHost key={module} module={module} moduleName={moduleNames[module]} />
}
