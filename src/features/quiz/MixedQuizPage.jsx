import { Play, SlidersHorizontal } from 'lucide-react'
import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import Button from '../../components/ui/Button.jsx'
import Sheet from '../../components/ui/Sheet.jsx'
import TopBar from '../../components/ui/TopBar.jsx'
import { createStudySession } from '../../services/studySession.js'
import MixedQuizOptions from '../practice/components/MixedQuizOptions.jsx'
import { DEFAULT_MIXED_QUIZ_CONFIG, MODULE_LABELS, TYPE_LABELS } from '../practice/services/mixedQuizConfig.js'
import usePracticePersonalization from '../practice/usePracticePersonalization.js'
import useQuizPersistence from '../persistence/useQuizPersistence.js'
import { createMixedQuiz } from './adapters/mixedQuizAdapter.js'
import QuizSession from './QuizSession.jsx'

function createSession(config, personalization, sessionVersion = 0) {
  const result = createMixedQuiz({ ...config, ...personalization })
  if (result.error) return result

  return {
    config,
    questions: result.questions,
    error: null,
    sessionVersion,
    studySession: createStudySession({ kind: 'quiz', module: 'mixed' }),
  }
}

function ActiveSession({ session, onChangeSetup, onRestart }) {
  const { onComplete, onResponse } = useQuizPersistence(session.studySession)
  const { config } = session

  return (
    <QuizSession
      key={session.sessionVersion}
      eyebrow={`${config.count} soal · ${config.modules.length} materi · ${config.questionTypes.length} tipe`}
      exitTo="/practice"
      headerAction={(
        <button
          type="button"
          aria-label="Ubah pengaturan"
          onClick={onChangeSetup}
          className="grid size-11 place-items-center rounded-full text-ink transition-colors hover:bg-paper-deep active:bg-paper-deep focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          <SlidersHorizontal aria-hidden="true" size={19} />
        </button>
      )}
      title="Mixed Quiz"
      questions={session.questions}
      onComplete={onComplete}
      onResponse={onResponse}
      onRestart={onRestart}
    />
  )
}

function summarize(config) {
  const allModules = config.modules.length === Object.keys(MODULE_LABELS).length
  const allTypes = config.questionTypes.length === Object.keys(TYPE_LABELS).length
  return [
    { label: 'Jumlah', value: `${config.count} soal` },
    { label: 'Materi', value: allModules ? 'Semua materi' : config.modules.map((module) => MODULE_LABELS[module][0]).join(', ') },
    { label: 'Tipe', value: allTypes ? 'Semua tipe soal' : `${config.questionTypes.length} tipe soal` },
  ]
}

export default function MixedQuizPage() {
  const personalization = usePracticePersonalization()
  const [searchParams] = useSearchParams()
  const [config, setConfig] = useState(DEFAULT_MIXED_QUIZ_CONFIG)
  const [optionsOpen, setOptionsOpen] = useState(false)
  const [chosenSession, setSession] = useState(null)
  const [quickStartDismissed, setQuickStartDismissed] = useState(false)
  const [setupError, setSetupError] = useState(null)
  const wantsQuickStart = searchParams.get('mulai') === '1'
  const quickSession = useMemo(() => {
    if (!wantsQuickStart || personalization.isLoading) return null
    const nextSession = createSession(DEFAULT_MIXED_QUIZ_CONFIG, personalization)
    return nextSession.error ? null : nextSession
  }, [personalization, wantsQuickStart])
  const session = chosenSession ?? (quickStartDismissed ? null : quickSession)
  const canStart = config.modules.length > 0 && config.questionTypes.length > 0 && !personalization.isLoading

  function startSession(nextConfig = config) {
    const nextSession = createSession(nextConfig, personalization)
    if (nextSession.error) {
      setSetupError('Kombinasi ini belum punya cukup soal unik. Tambahkan materi atau tipe pertanyaan.')
      setOptionsOpen(false)
      return
    }

    setSetupError(null)
    setOptionsOpen(false)
    setSession(nextSession)
  }

  function restart() {
    const currentHistory = session.questions.map((question) => ({
      itemType: question.source.module,
      itemId: question.source.itemId,
    }))
    const nextSession = createSession(
      session.config,
      { ...personalization, history: [...currentHistory, ...personalization.history] },
      session.sessionVersion + 1,
    )
    if (!nextSession.error) setSession(nextSession)
  }

  function changeSetup() {
    setSession(null)
    setQuickStartDismissed(true)
    setSetupError(null)
    setOptionsOpen(true)
  }

  if (session) {
    return <ActiveSession session={session} onChangeSetup={changeSetup} onRestart={restart} />
  }

  const selectionMissing = config.modules.length === 0 || config.questionTypes.length === 0

  return (
    <>
      <TopBar backLabel="Kembali ke Latihan" backTo="/practice" title="Mixed Quiz" subtitle="Latihan campuran" />
      <div className="page-frame max-w-2xl pt-5 sm:pt-8">
        <section aria-labelledby="mixed-quiz-summary" className="rounded-3xl border border-border bg-surface p-5 sm:p-7">
          <p lang="ja" className="font-japanese text-sm font-medium text-accent">混合クイズ</p>
          <h2 id="mixed-quiz-summary" className="mt-1 text-2xl font-semibold tracking-[-0.02em] text-ink">Siap mulai?</h2>
          <p className="mt-1 text-sm leading-6 text-ink-muted">
            Soal yang masih lemah diprioritaskan, soal yang baru muncul dikurangi, tanpa soal duplikat.
          </p>
          <dl className="mt-5 divide-y divide-border rounded-2xl border border-border">
            {summarize(config).map((row) => (
              <div key={row.label} className="flex items-center justify-between gap-4 px-4 py-3">
                <dt className="text-sm text-ink-muted">{row.label}</dt>
                <dd className="text-right text-sm font-semibold text-ink">{row.value}</dd>
              </div>
            ))}
          </dl>
          {setupError ? <p role="alert" className="mt-4 text-sm font-medium text-accent">{setupError}</p> : null}
          {selectionMissing ? (
            <p role="alert" className="mt-4 text-sm font-medium text-accent">Pilih minimal satu materi dan satu tipe pertanyaan.</p>
          ) : null}
          <div className="mt-5 grid gap-2">
            <Button block size="lg" disabled={!canStart} onClick={() => startSession()}>
              <Play size={17} fill="currentColor" aria-hidden="true" />
              {personalization.isLoading ? 'Menyiapkan data...' : 'Mulai'}
            </Button>
            <Button block variant="secondary" onClick={() => setOptionsOpen(true)}>
              <SlidersHorizontal size={17} aria-hidden="true" /> Ubah pengaturan
            </Button>
          </div>
        </section>
      </div>

      <Sheet
        open={optionsOpen}
        onClose={() => setOptionsOpen(false)}
        title="Atur Mixed Quiz"
        description="Pilih jumlah soal, materi, dan cara menjawab."
        footer={(
          <div className="grid grid-cols-2 gap-2">
            <Button variant="secondary" onClick={() => setConfig(DEFAULT_MIXED_QUIZ_CONFIG)}>Default</Button>
            <Button disabled={!canStart} onClick={() => startSession()}>
              <Play size={16} fill="currentColor" aria-hidden="true" /> Mulai
            </Button>
          </div>
        )}
      >
        <MixedQuizOptions config={config} onChange={setConfig} />
      </Sheet>
    </>
  )
}
