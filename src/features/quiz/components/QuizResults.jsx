import { CheckCircle, XCircle } from 'lucide-react'
import ProgressRing from '../../../components/ui/ProgressRing'
import { getQuizScore } from '../services/quizSession'
import QuizAnswer from './QuizAnswer'

const moduleLabels = {
  kana: 'Kana',
  vocabulary: 'Vocabulary',
  kanji: 'Kanji',
  grammar: 'Grammar',
}

function QuestionPrompt({ question }) {
  if (question.content.kind === 'pair') {
    return (
      <p className="mt-2 text-lg font-semibold text-ink">
        <span lang="ja" className="font-japanese">{question.content.primary}</span>
        <span aria-hidden="true"> — </span>
        <span>{question.content.secondary}</span>
      </p>
    )
  }

  if (question.content.kind === 'sentence') {
    return (
      <p lang={question.content.lang} className="mt-2 font-japanese text-lg font-semibold text-ink">
        {question.content.before} ＿＿ {question.content.after}
      </p>
    )
  }

  return (
    <p
      lang={question.content.lang}
      className={`mt-2 text-lg font-semibold text-ink ${
        question.content.lang === 'ja' ? 'font-japanese' : ''
      }`}
    >
      {question.content.text}
    </p>
  )
}

export default function QuizResults({ state }) {
  const score = getQuizScore(state)
  const percentage = Math.round((score / state.questions.length) * 100)

  return (
    <section aria-labelledby="quiz-results-heading" className="w-full">
      <header className="flex items-center gap-5 rounded-3xl border border-border bg-surface p-5 sm:p-7">
        <ProgressRing
          animateOnMount
          label="Akurasi quiz"
          value={percentage}
          size={104}
          strokeWidth={10}
          tone={percentage >= 70 ? 'matcha' : 'accent'}
        >
          <p className="text-xl font-semibold tabular-nums text-ink">{percentage}%</p>
        </ProgressRing>
        <div className="min-w-0">
          <p className="text-xs font-semibold tracking-[0.12em] text-accent uppercase">Selesai</p>
          <h2
            id="quiz-results-heading"
            className="mt-1 text-2xl font-semibold tracking-[-0.03em] text-ink sm:text-3xl"
          >
            Hasil quiz
          </h2>
          <p className="mt-1 text-base font-semibold text-ink">{score} dari {state.questions.length}</p>
          <p className="text-sm text-ink-muted">
            {percentage === 100 ? 'Sempurna. Semua jawaban benar.' : `${state.questions.length - score} soal perlu diulang.`}
          </p>
        </div>
      </header>

      <section aria-labelledby="quiz-review-heading" className="mt-8">
        <h3 id="quiz-review-heading" className="text-lg font-semibold text-ink">Tinjauan jawaban</h3>
        <ol className="mt-4 space-y-3">
          {state.questions.map((question, index) => {
            const response = state.responses[question.id]
            const ResultIcon = response.result ? CheckCircle : XCircle

            return (
              <li key={question.id} className="rounded-2xl border border-border bg-surface p-5 sm:p-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-2 text-xs font-semibold tracking-[0.1em] uppercase">
                    <span className="text-ink-muted">Soal {index + 1}</span>
                    <span aria-hidden="true" className="text-border">·</span>
                    <span className="text-accent">{moduleLabels[question.source.module]}</span>
                  </div>
                  <span
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-ink"
                  >
                    <ResultIcon
                      aria-hidden="true"
                      className={response.result ? 'text-matcha' : 'text-accent'}
                      size={17}
                      strokeWidth={2}
                    />
                    {response.result ? 'Benar' : 'Belum tepat'}
                  </span>
                </div>
                <p className="mt-4 text-sm text-ink-muted">{question.instruction}</p>
                <QuestionPrompt question={question} />
                <div className="mt-5 grid gap-2 text-sm sm:grid-cols-2">
                  <p className="rounded-lg bg-paper-deep px-3 py-2 text-ink">
                    Jawaban Anda: <QuizAnswer question={question} value={response.userAnswer} />
                  </p>
                  <p className="rounded-lg bg-paper-deep px-3 py-2 text-ink">
                    Jawaban benar: <QuizAnswer question={question} value={response.correctAnswer} />
                  </p>
                </div>
              </li>
            )
          })}
        </ol>
      </section>
    </section>
  )
}
