import { useEffect, useReducer, useRef } from 'react'
import { ArrowLeft, ArrowRight, Check, RotateCcw } from 'lucide-react'
import { Link } from 'react-router-dom'
import FocusSessionLayout from '../../components/session/FocusSessionLayout'
import Button from '../../components/ui/Button'
import AnswerFeedback from './components/AnswerFeedback'
import AnswerTrail from './components/AnswerTrail'
import QuestionRenderer from './components/QuestionRenderer'
import QuizResults from './components/QuizResults'
import QuizUnavailable from './components/QuizUnavailable'
import { validateQuiz } from './services/questionValidation'
import { createQuizResponse } from './services/quizResponse'
import { createQuizState, getQuizScore, quizSessionReducer } from './services/quizSession'
import usePreferences from '../preferences/usePreferences'
import { playAnswerSound } from '../../services/answerSound'

const finishLinkClassName =
  'inline-flex min-h-13 w-full items-center justify-center gap-2 rounded-2xl border border-border bg-surface px-5 py-3 text-base font-semibold text-ink transition-[background-color,transform] duration-150 active:scale-[0.97] hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent'

export default function QuizSession({
  eyebrow,
  exitTo = '/practice',
  headerAction = null,
  questions,
  onComplete,
  onResponse,
  onRestart,
  now,
  resultBanner = null,
  resultFooter = null,
  title = 'Quiz',
}) {
  const validation = validateQuiz(questions)
  const [state, dispatch] = useReducer(
    quizSessionReducer,
    validation.valid ? questions : [],
    createQuizState,
  )
  const questionHeadingRef = useRef(null)
  const focusAfterNavigation = useRef(false)
  const reportedResponsesRef = useRef(new Set())
  const completionReportedRef = useRef(false)
  const soundedResponsesRef = useRef(new Set())
  const { sound } = usePreferences()

  useEffect(() => {
    if (!focusAfterNavigation.current) return
    focusAfterNavigation.current = false
    questionHeadingRef.current?.focus()
  }, [state.currentIndex])

  useEffect(() => {
    state.questions.forEach((question) => {
      const response = state.responses[question.id]
      if (!response || soundedResponsesRef.current.has(question.id)) return
      soundedResponsesRef.current.add(question.id)
      if (sound) playAnswerSound(response.result === true)
    })
  }, [sound, state.questions, state.responses])

  useEffect(() => {
    if (typeof onResponse !== 'function') return

    state.questions.forEach((question) => {
      const acceptedResponse = state.responses[question.id]
      if (!acceptedResponse || reportedResponsesRef.current.has(question.id)) return

      reportedResponsesRef.current.add(question.id)
      onResponse(acceptedResponse)
    })
  }, [onResponse, state.questions, state.responses])

  useEffect(() => {
    if (
      !validation.valid
      || state.status !== 'completed'
      || completionReportedRef.current
      || typeof onComplete !== 'function'
    ) return

    completionReportedRef.current = true
    const correctCount = getQuizScore(state)
    onComplete({
      itemCount: state.questions.length,
      correctCount,
      score: Math.round((correctCount / state.questions.length) * 100),
    })
  }, [onComplete, state, validation.valid])

  const layoutProps = { eyebrow, exitTo, headerAction, title }

  if (!validation.valid) {
    return (
      <FocusSessionLayout {...layoutProps}>
        <QuizUnavailable backTo={exitTo} />
      </FocusSessionLayout>
    )
  }

  if (state.status === 'completed') {
    return (
      <FocusSessionLayout
        {...layoutProps}
        progress={{ current: state.questions.length, total: state.questions.length, label: 'Kemajuan quiz' }}
        footer={resultFooter ?? (
          <div className="grid grid-cols-2 gap-2">
            <Button block size="lg" variant="secondary" onClick={onRestart}>
              <RotateCcw aria-hidden="true" size={17} />
              Mulai lagi
            </Button>
            <Link to={exitTo} viewTransition className={finishLinkClassName}>
              <Check aria-hidden="true" size={17} />
              Selesai
            </Link>
          </div>
        )}
      >
        {resultBanner}
        <QuizResults state={state} />
      </FocusSessionLayout>
    )
  }

  const question = state.questions[state.currentIndex]
  const response = state.responses[question.id]
  const hasPrevious = state.currentIndex > 0
  const hasNext = state.currentIndex < state.questions.length - 1
  const answeredCount = Object.keys(state.responses).length

  function answerQuestion(userAnswer) {
    dispatch({
      type: 'ANSWER',
      response: createQuizResponse({ question, userAnswer, now }),
    })
  }

  function navigate(action) {
    focusAfterNavigation.current = true
    dispatch(action)
  }

  return (
    <FocusSessionLayout
      {...layoutProps}
      confirmExit={answeredCount > 0}
      progress={{ current: state.currentIndex + 1, total: state.questions.length, label: 'Kemajuan quiz' }}
      footer={(
        <div className="flex items-center gap-2">
          <Button
            type="button"
            size="lg"
            variant="secondary"
            aria-label="Soal sebelumnya"
            disabled={!hasPrevious}
            onClick={() => navigate({ type: 'PREVIOUS' })}
            className="shrink-0 px-4"
          >
            <ArrowLeft aria-hidden="true" size={18} />
          </Button>
          {hasNext ? (
            <Button
              type="button"
              block
              size="lg"
              disabled={!response}
              onClick={() => navigate({ type: 'NEXT' })}
            >
              Soal berikutnya
              <ArrowRight aria-hidden="true" size={18} />
            </Button>
          ) : (
            <p className="flex-1 text-center text-sm text-ink-muted">Jawab soal terakhir untuk melihat hasil.</p>
          )}
        </div>
      )}
    >
      <section aria-label="Sesi quiz" className="space-y-5">
        <article className="min-w-0">
          <h2
            ref={questionHeadingRef}
            tabIndex={-1}
            className="text-xs font-semibold tracking-[0.12em] text-ink-muted uppercase outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-4"
          >
            Soal {state.currentIndex + 1} dari {state.questions.length}
          </h2>
          <div className="mt-4">
            <QuestionRenderer
              question={question}
              disabled={Boolean(response)}
              onAnswer={answerQuestion}
              response={response}
            />
          </div>
          <AnswerFeedback key={question.id} question={question} response={response} />
        </article>

        <div className="border-t border-border pt-4">
          <p className="mb-2 text-xs font-semibold tracking-[0.1em] text-ink-muted uppercase">Jejak jawaban</p>
          <AnswerTrail
            questions={state.questions}
            currentIndex={state.currentIndex}
            responses={state.responses}
            onNavigate={(index) => {
              if (index !== state.currentIndex && state.responses[state.questions[index].id]) {
                navigate({ type: 'GO_TO', index })
              }
            }}
          />
        </div>
      </section>
    </FocusSessionLayout>
  )
}
