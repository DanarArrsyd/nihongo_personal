import { getOptionState } from '../services/optionState'
import AnswerOption from './AnswerOption'

export default function ChoiceQuestion({ question, disabled = false, onAnswer, response }) {
  const headingId = `question-${question.id}`

  return (
    <section aria-labelledby={headingId}>
      <p className="text-sm font-semibold text-ink-muted">{question.instruction}</p>
      <h2
        id={headingId}
        lang={question.content.lang}
        className={`mt-3 font-semibold text-ink ${
          question.content.lang === 'ja'
            ? 'font-japanese py-2 text-center text-6xl leading-tight sm:text-7xl'
            : 'text-3xl tracking-[-0.035em] sm:text-4xl'
        }`}
      >
        {question.content.text}
      </h2>
      <ul className="mt-6 grid gap-3 sm:grid-cols-2" aria-label="Pilihan jawaban">
        {question.options.map((option) => (
          <li key={`${typeof option.value}:${String(option.value)}`}>
            <AnswerOption
              disabled={disabled}
              label={option.label}
              lang={option.lang}
              onSelect={() => onAnswer(option.value)}
              state={getOptionState(option.value, response)}
              className={option.lang === 'ja' ? 'font-japanese text-lg' : ''}
            />
          </li>
        ))}
      </ul>
    </section>
  )
}
