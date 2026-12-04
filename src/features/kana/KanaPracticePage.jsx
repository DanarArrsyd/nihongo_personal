import { useState } from 'react'
import { useParams } from 'react-router-dom'
import { getRecentItems, rememberItems, toItemKey } from '../../services/recentItems.js'
import { createStudySession } from '../../services/studySession.js'
import useQuizPersistence from '../persistence/useQuizPersistence.js'
import QuizSession from '../quiz/QuizSession'
import { createKanaQuiz } from '../quiz/adapters/kanaQuizAdapter.js'
import { validateQuiz } from '../quiz/services/questionValidation.js'
import DetailNotFound from '../learn/components/DetailNotFound'
import ModeSwitcher from './components/ModeSwitcher'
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
  const questions = createKanaQuiz({ script, mode, recent: getRecentItems() })
  rememberItems(questions.map((question) => toItemKey(question.source.module, question.source.itemId)))

  return {
    questions,
    sessionVersion,
    studySession: createStudySession({
      kind: 'quiz',
      module: `kana:${script}:${mode}`,
    }),
  }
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
      <DetailNotFound
        backLabel="Kembali ke Latihan"
        backTo="/practice"
        description="Jenis huruf atau mode latihan ini tidak tersedia."
        title="Latihan tidak ditemukan"
      />
    )
  }

  return <PracticeSession key={`${script}:${mode}`} script={script} mode={mode} />
}
