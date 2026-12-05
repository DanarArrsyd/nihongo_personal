import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import HelpTip from './HelpTip'

describe('HelpTip', () => {
  it('opens a short explanation and closes with Escape, returning focus', () => {
    render(<HelpTip term="onyomi" />)
    const button = screen.getByRole('button', { name: "Apa itu On'yomi?" })
    expect(button).toHaveAttribute('aria-expanded', 'false')
    fireEvent.click(button)
    expect(button).toHaveAttribute('aria-expanded', 'true')
    expect(screen.getByRole('note')).toHaveTextContent('katakana')
    fireEvent.keyDown(document, { key: 'Escape' })
    expect(screen.queryByRole('note')).not.toBeInTheDocument()
    expect(button).toHaveFocus()
  })

  it('closes on a click outside and with its close button', () => {
    render(<><HelpTip term="passMark" /><p>Di luar</p></>)
    fireEvent.click(screen.getByRole('button', { name: 'Apa itu Syarat lulus?' }))
    fireEvent.pointerDown(screen.getByText('Di luar'))
    expect(screen.queryByRole('note')).not.toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Apa itu Syarat lulus?' }))
    fireEvent.click(screen.getByRole('button', { name: 'Tutup penjelasan' }))
    expect(screen.queryByRole('note')).not.toBeInTheDocument()
  })

  it('renders nothing for an unknown term', () => {
    const { container } = render(<HelpTip term="nope" />)
    expect(container).toBeEmptyDOMElement()
  })
})
