import { ArrowLeft, SlidersHorizontal } from 'lucide-react'
import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import Sheet from '../../components/ui/Sheet'
import { createStudySession } from '../../services/studySession.js'
import useQuizPersistence from '../persistence/useQuizPersistence.js'
import QuizSession from '../quiz/QuizSession'
import { createKanaQuiz } from '../quiz/adapters/kanaQuizAdapter.js'
import { validateQuiz } from '../quiz/services/questionValidation.js'
import PracticeModePicker from './components/PracticeModePicker'
import { isSupportedScript } from './services/kanaData'

const scriptNames = { hiragana: 'Hiragana', katakana: 'Katakana' }
const supportedModes = new Set(['recognition', 'reverse', 'typing'])
const modeLabels = { recognition: 'Pengenalan', reverse: 'Kebalikan', typing: 'Mengetik' }
const modeGuidance = {
  recognition: 'Pilih romaji yang sesuai',
  reverse: 'Pilih kana yang sesuai',
  typing: 'Ketik bacaan romaji',
}

function createSession(script, mode, sessionVersion = 0) {
  return {
    questions: createKanaQuiz({ script, mode }),
    sessionVersion,
    studySession: createStudySession({
      kind: 'quiz',
      module: `kana:${script}:${mode}`,
    }),
  }
}

function ModeSwitcher({ script }) {
  const [open, setOpen] = useState(false)

  return (
    <>
      <button
        type="button"
        aria-label="Ganti mode latihan"
        onClick={() => setOpen(true)}
        className="grid size-11 place-items-center rounded-full text-ink transition-colors hover:bg-paper-deep active:bg-paper-deep focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
      >
        <SlidersHorizontal aria-hidden="true" size={19} />
      </button>
      <Sheet open={open} onClose={() => setOpen(false)} title="Ganti mode latihan" description="Sesi baru dimulai dengan mode yang kamu pilih.">
        <PracticeModePicker script={script} />
      </Sheet>
    </>
  )
}

function PracticeSession({ mode, script }) {
  const [session, setSession] = useState(() => createSession(script, mode))
  const validation = validateQuiz(session.questions)
  const { onComplete, onResponse } = useQuizPersistence(session.studySession)

  function restart() {
    const nextSession = createSession(script, mode)
    setSession((current) => ({
      ...nextSession,
      sessionVersion: current.sessionVersion + 1,
    }))
  }

  return (
    <QuizSession
      key={session.sessionVersion}
      eyebrow={modeGuidance[mode]}
      exitTo="/practice"
      headerAction={<ModeSwitcher script={script} />}
      title={`${scriptNames[script]} · ${modeLabels[mode]}`}
      questions={validation.valid ? session.questions : []}
      onComplete={onComplete}
      onResponse={onResponse}
      onRestart={restart}
    />
  )
}

export default function KanaPracticePage() {
  const { mode, script } = useParams()

  if (!isSupportedScript(script) || !supportedModes.has(mode)) {
    return (
      <div className="page-frame">
        <p className="text-sm font-semibold tracking-[0.14em] text-accent uppercase">404 / Practice</p>
        <h1 className="mt-3 text-4xl font-semibold tracking-[-0.04em]">Practice path not found</h1>
        <p className="mt-4 text-ink-muted">This script or practice mode is not available.</p>
        <Link to="/practice" className="mt-7 inline-flex items-center gap-2 rounded-xl bg-ink px-4 py-3 text-sm font-semibold text-white">
          <ArrowLeft size={17} aria-hidden="true" /> Back to Practice
        </Link>
      </div>
    )
  }

  return <PracticeSession key={`${script}:${mode}`} script={script} mode={mode} />
}
