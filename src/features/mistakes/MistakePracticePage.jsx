import { CheckCircle2, RotateCcw } from 'lucide-react'
import { useCallback, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import EmptyState from '../../components/feedback/EmptyState'
import LoadingState from '../../components/feedback/LoadingState'
import Button from '../../components/ui/Button'
import Card from '../../components/ui/Card'
import { createStudySession } from '../../services/studySession.js'
import useQuizPersistence from '../persistence/useQuizPersistence.js'
import QuizSession from '../quiz/QuizSession'
import { buildMistakeBook } from './services/mistakeBook'
import { resolveMistakeEntries } from './services/mistakeItems'
import { createMistakeQuiz } from './services/mistakeQuiz'
import useMistakeBook from './useMistakeBook'

const linkButton =
  'inline-flex min-h-13 w-full items-center justify-center gap-2 rounded-2xl px-5 text-base font-semibold transition-[background-color,transform] active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent'

function createAttempt(entries, version) {
  return {
    keys: entries.map((entry) => entry.key),
    questions: createMistakeQuiz(entries),
    session: createStudySession({ kind: 'quiz', module: 'mistakes' }),
    version,
  }
}

function toHistoryRecord(response) {
  return {
    correctAnswer: response.correctAnswer,
    itemId: response.associatedItem?.itemId,
    itemType: response.associatedItem?.module,
    questionType: response.questionType,
    result: response.result,
    timestamp: response.timestamp,
    userAnswer: response.userAnswer,
  }
}

function MistakeQuiz({ dismissed, entries, history }) {
  const [attempt, setAttempt] = useState(() => createAttempt(entries, 0))
  const [outcome, setOutcome] = useState(null)
  const sessionRecords = useRef([])
  const { onComplete: persistComplete, onResponse: persistResponse } = useQuizPersistence(attempt.session)

  const currentEntries = useCallback(
    () => resolveMistakeEntries(buildMistakeBook([...history, ...sessionRecords.current], dismissed)),
    [dismissed, history],
  )

  const handleResponse = useCallback((response) => {
    persistResponse(response)
    sessionRecords.current.push(toHistoryRecord(response))
  }, [persistResponse])

  const handleComplete = useCallback((summary) => {
    persistComplete(summary)
    const remaining = currentEntries()
    const remainingKeys = new Set(remaining.map((entry) => entry.key))
    setOutcome({ fixed: attempt.keys.filter((key) => !remainingKeys.has(key)).length, remaining: remaining.length })
  }, [attempt.keys, currentEntries, persistComplete])

  const restart = useCallback(() => {
    setOutcome(null)
    setAttempt((current) => createAttempt(currentEntries(), current.version + 1))
  }, [currentEntries])

  const banner = outcome ? (
    <div role="status" className="mb-4 flex items-start gap-3 rounded-2xl border border-matcha/30 bg-matcha-soft p-4 text-[#3F5137]">
      <CheckCircle2 aria-hidden="true" size={20} className="mt-0.5 shrink-0" />
      <p className="text-sm leading-6">
        <strong className="block text-base">{outcome.fixed} item keluar dari Buku Kesalahan</strong>
        {outcome.remaining > 0
          ? `${outcome.remaining} item masih perlu diulang. Jawab benar 2× berturut-turut supaya keluar.`
          : 'Buku Kesalahanmu sudah kosong. Mantap!'}
      </p>
    </div>
  ) : null

  const footer = outcome ? (
    <div className="grid gap-2">
      {outcome.remaining > 0 ? (
        <Button block size="lg" onClick={restart}><RotateCcw aria-hidden="true" size={17} /> Latihan lagi</Button>
      ) : null}
      <Link to="/practice/mistakes" viewTransition className={`${linkButton} border border-border bg-surface text-ink`}>Buku Kesalahan</Link>
    </div>
  ) : null

  if (attempt.questions.length === 0) return <NothingToPractice />

  return (
    <QuizSession
      key={attempt.version}
      eyebrow="Buku Kesalahan"
      exitTo="/practice/mistakes"
      questions={attempt.questions}
      onComplete={handleComplete}
      onResponse={handleResponse}
      onRestart={restart}
      resultBanner={banner}
      resultFooter={footer}
      title="Latihan kesalahan"
    />
  )
}

function NothingToPractice() {
  return (
    <div className="page-frame max-w-xl pt-8">
      <Card>
        <EmptyState
          title="Tidak ada yang perlu diulang"
          description="Buku Kesalahanmu kosong. Jawaban yang salah di latihan akan muncul di sana."
          action={<Link to="/practice/mistakes" viewTransition className="inline-flex min-h-11 items-center rounded-xl bg-accent px-4 text-sm font-semibold text-white hover:bg-[#B9403C]">Buka Buku Kesalahan</Link>}
        />
      </Card>
    </div>
  )
}

/** Quiz built only from mistake-book items; answers update progress, SRS, and the book as usual. */
export default function MistakePracticePage({ useBook = useMistakeBook }) {
  const { entries, history, settings, status } = useBook()

  if (status === 'loading') return <div className="page-frame"><LoadingState label="Menyiapkan latihan kesalahan" /></div>
  if (status === 'error' || entries.length === 0) return <NothingToPractice />
  return <MistakeQuiz dismissed={settings.dismissed} entries={entries} history={history} />
}
