import { getOptionState } from '../services/optionState'
import AnswerOption from './AnswerOption'

export default function SentenceCompletionQuestion({ question, disabled = false, onAnswer, response }) {
  const headingId = `question-${question.id}`

  return (
    <section aria-labelledby={headingId}>
      <p className="text-sm font-semibold text-ink-muted">{question.instruction}</p>
      <h2
        id={headingId}
        lang={question.content.lang}
        className="mt-4 flex flex-wrap items-baseline gap-x-1 font-japanese text-2xl font-semibold leading-relaxed text-ink sm:text-3xl"
      >
        <span>{question.content.before}</span>
        <span
          role="img"
          aria-label="Bagian kosong"
          className="inline-flex min-w-16 justify-center border-b-2 border-accent px-2 text-accent"
        >
          <span aria-hidden="true">＿＿</span>
        </span>
        <span>{question.content.after}</span>
      </h2>
      <ul className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4" aria-label="Pilihan jawaban">
        {question.options.map((option) => (
          <li key={`${typeof option.value}:${String(option.value)}`}>
            <AnswerOption
              disabled={disabled}
              label={option.label}
              lang={option.lang}
              onSelect={() => onAnswer(option.value)}
              state={getOptionState(option.value, response)}
              className="font-japanese text-lg"
            />
          </li>
        ))}
      </ul>
    </section>
  )
}
