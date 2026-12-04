import { getOptionState } from '../services/optionState'
import AnswerOption from './AnswerOption'

const recognitionAnswers = [
  { value: true, label: 'Benar' },
  { value: false, label: 'Salah' },
]

export default function RecognitionQuestion({ question, disabled = false, onAnswer, response }) {
  const headingId = `question-${question.id}`

  return (
    <section aria-labelledby={headingId}>
      <p className="text-sm font-semibold text-ink-muted">{question.instruction}</p>
      <h2
        id={headingId}
        className="mt-4 flex flex-wrap items-center gap-3 text-2xl font-semibold text-ink sm:text-3xl"
      >
        <span lang="ja" className="font-japanese">
          {question.content.primary}
        </span>
        <span aria-hidden="true" className="text-ink-muted">
          —
        </span>
        <span>{question.content.secondary}</span>
      </h2>
      <div className="mt-8 grid grid-cols-2 gap-3" role="group" aria-label="Pilih benar atau salah">
        {recognitionAnswers.map((option) => (
          <AnswerOption
            key={String(option.value)}
            disabled={disabled}
            label={option.label}
            onSelect={() => onAnswer(option.value)}
            state={getOptionState(option.value, response)}
          />
        ))}
      </div>
    </section>
  )
}
