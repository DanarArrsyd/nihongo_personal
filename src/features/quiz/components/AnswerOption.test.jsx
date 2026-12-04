import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import ChoiceQuestion from './ChoiceQuestion'
import { getOptionState } from '../services/optionState'

const question = {
  id: 'q1',
  type: 'multiple_choice',
  instruction: 'Pilih arti yang tepat.',
  content: { text: '食べる', lang: 'ja' },
  options: [
    { value: 'makan', label: 'makan' },
    { value: 'minum', label: 'minum' },
    { value: 'tidur', label: 'tidur' },
  ],
}

describe('AnswerOption', () => {
  it('derives option state from the response', () => {
    const response = { correctAnswer: 'makan', userAnswer: 'minum' }
    expect(getOptionState('makan', null)).toBe('idle')
    expect(getOptionState('makan', response)).toBe('correct')
    expect(getOptionState('minum', response)).toBe('wrong')
    expect(getOptionState('tidur', response)).toBe('muted')
  })

  it('marks the correct answer and the wrong pick with text, not colour alone', () => {
    render(
      <ChoiceQuestion
        disabled
        question={question}
        onAnswer={vi.fn()}
        response={{ correctAnswer: 'makan', userAnswer: 'minum' }}
      />,
    )

    expect(screen.getByRole('button', { name: 'makan, jawaban benar' })).toBeDisabled()
    expect(screen.getByRole('button', { name: 'minum, pilihanmu' })).toBeDisabled()
    expect(screen.getByRole('button', { name: 'tidur' })).toBeDisabled()
  })

  it('answers with the option value before a response exists', () => {
    const onAnswer = vi.fn()
    render(<ChoiceQuestion question={question} onAnswer={onAnswer} />)
    fireEvent.click(screen.getByRole('button', { name: 'minum' }))
    expect(onAnswer).toHaveBeenCalledWith('minum')
    expect(screen.getByRole('heading', { name: '食べる' })).toHaveClass('text-6xl')
  })
})
