import { BookOpenCheck, CheckCircle2, Play } from 'lucide-react'
import HelpTip from '../../components/ui/HelpTip'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'

import EmptyState from '../../components/feedback/EmptyState.jsx'
import LoadingState from '../../components/feedback/LoadingState.jsx'
import Button from '../../components/ui/Button.jsx'
import Card from '../../components/ui/Card.jsx'
import { listDueReviews } from '../../db/reviewRepository.js'
import { createStudySession } from '../../services/studySession.js'
import FlashcardSession from '../flashcards/FlashcardSession.jsx'
import { usePersistenceStatus } from '../persistence/PersistenceContext.js'
import useFlashcardPersistence from '../persistence/useFlashcardPersistence.js'
import { createReviewDeck, summarizeReviews } from './services/reviewQueue.js'
import { MODULE_LABELS } from '../../config/moduleLabels.js'

const moduleOrder = ['vocabulary', 'kanji', 'grammar', 'kana']

const getCurrentDate = () => new Date()

function ReviewSession({ cards, onRefresh }) {
  const [session] = useState(() => createStudySession({ kind: 'flashcard', module: 'review' }))
  const { onComplete, onResponse } = useFlashcardPersistence(session)

  return (
    <FlashcardSession
      allowKana
      autoFocus
      cards={cards}
      eyebrow="今日の復習"
      exitTo="/review"
      title="Review"
      onComplete={onComplete}
      onResponse={onResponse}
      resultAction={(
        <Button block size="lg" variant="secondary" onClick={onRefresh}>
          Muat antrean terbaru
        </Button>
      )}
    />
  )
}

function QueueSummary({ summary }) {
  return (
    <dl aria-label="Ringkasan review" role="region" className="grid grid-cols-4 divide-x divide-border rounded-2xl border border-border bg-surface">
      {moduleOrder.map((module) => (
        <div key={module} className="flex min-w-0 flex-col-reverse items-center px-1 py-3 text-center">
          <dt className="truncate text-[0.7rem] font-semibold text-ink-muted">{MODULE_LABELS[module]}</dt>
          <dd className="text-xl font-semibold tabular-nums text-ink">{summary[module]}</dd>
        </div>
      ))}
    </dl>
  )
}

export default function ReviewPage({ loadReviews = listDueReviews, now = getCurrentDate }) {
  const [loadVersion, setLoadVersion] = useState(0)
  const [state, setState] = useState({ status: 'loading', reviews: [] })
  const [started, setStarted] = useState(false)
  const { reportFailure } = usePersistenceStatus()

  useEffect(() => {
    let active = true

    Promise.resolve(loadReviews(now()))
      .then((reviews) => {
        if (active) setState({ status: 'ready', reviews })
      })
      .catch((error) => {
        reportFailure(error)
        if (active) setState({ status: 'error', reviews: [] })
      })

    return () => {
      active = false
    }
  }, [loadReviews, loadVersion, now, reportFailure])

  const cards = useMemo(() => createReviewDeck(state.reviews), [state.reviews])
  const summary = useMemo(() => summarizeReviews(cards.map(({ source }) => ({
    itemType: source.module,
  }))), [cards])
  const retry = useCallback(() => {
    setState({ status: 'loading', reviews: [] })
    setLoadVersion((version) => version + 1)
  }, [])
  const refreshQueue = useCallback(() => {
    setStarted(false)
    retry()
  }, [retry])

  if (state.status === 'ready' && started) {
    return <ReviewSession cards={cards} onRefresh={refreshQueue} />
  }

  return (
    <div className="page-frame max-w-3xl pt-6 sm:pt-10">
      <header className="animate-fade-up">
        <p lang="ja" className="font-japanese text-sm font-medium text-accent">今日の復習</p>
        <div className="mt-1 flex items-center gap-1"><h1 className="text-3xl font-semibold tracking-[-0.03em] text-ink sm:text-4xl">Review</h1><HelpTip term="review" /></div>
        <p className="mt-2 max-w-xl text-base text-ink-muted">Ulangi materi yang jatuh tempo. Penilaianmu menentukan jadwal berikutnya.</p>
      </header>

      <div className="mt-5">
        {state.status === 'loading' ? <LoadingState label="Memuat antrean review" /> : null}

        {state.status === 'error' ? (
          <Card>
            <EmptyState
              title="Antrean review belum dapat dimuat"
              description="Penyimpanan lokal gagal dibaca. Coba muat ulang antrean tanpa menutup aplikasi."
              action={<Button onClick={retry}>Coba lagi</Button>}
            />
          </Card>
        ) : null}

        {state.status === 'ready' && cards.length === 0 ? (
          <Card className="relative overflow-hidden">
            <CheckCircle2 aria-hidden="true" className="absolute right-6 top-6 text-matcha opacity-30" size={64} />
            <EmptyState
              title="Review hari ini selesai"
              description="Belum ada materi yang jatuh tempo. Kerjakan latihan atau flashcard untuk membuat jadwal review berikutnya."
              action={(
                <Link
                  to="/practice"
                  viewTransition
                  className="inline-flex min-h-12 items-center gap-2 rounded-2xl bg-accent px-4 text-sm font-semibold text-white hover:bg-[#B9403C] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                >
                  <BookOpenCheck aria-hidden="true" size={17} />
                  Buka Latihan
                </Link>
              )}
            />
          </Card>
        ) : null}

        {state.status === 'ready' && cards.length > 0 && !started ? (
          <div className="space-y-3">
            <section aria-labelledby="review-ready-heading" className="rounded-3xl border border-border bg-surface p-5 sm:p-7">
              <p className="text-xs font-bold tracking-[0.14em] text-accent uppercase">Siap diulang</p>
              <h2 id="review-ready-heading" className="mt-2 flex items-baseline gap-2 text-ink">
                <span className="text-6xl leading-none font-semibold tracking-[-0.04em] tabular-nums">{cards.length}</span>
                {' '}
                <span className="text-lg font-semibold">kartu menunggu</span>
              </h2>
              <p className="mt-3 text-sm leading-6 text-ink-muted">
                Buka jawaban, lalu nilai ingatanmu (Again, Hard, Good, Easy) atau geser kartunya. Kartu paling lama didahulukan.
              </p>
              <Button block size="lg" className="mt-5" onClick={() => setStarted(true)}>
                <Play aria-hidden="true" size={18} fill="currentColor" />
                Mulai review
              </Button>
            </section>
            <QueueSummary summary={summary} />
          </div>
        ) : null}
      </div>
    </div>
  )
}
