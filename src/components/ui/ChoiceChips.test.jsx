import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import ChoiceChips from './ChoiceChips'

describe('ChoiceChips', () => {
  it('renders a labelled radio group and reports changes', () => {
    const onChange = vi.fn()
    render(
      <ChoiceChips
        label="Status belajar"
        onChange={onChange}
        options={[{ value: 'new', label: 'Baru' }, { value: 'learning', label: 'Sedang dipelajari' }]}
        value="new"
      />,
    )

    expect(screen.getByRole('group', { name: 'Status belajar' })).toBeInTheDocument()
    expect(screen.getByRole('radio', { name: 'Baru' })).toBeChecked()
    fireEvent.click(screen.getByRole('radio', { name: 'Sedang dipelajari' }))
    expect(onChange).toHaveBeenCalledWith('learning')
  })
})
