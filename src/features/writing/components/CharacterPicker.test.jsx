import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import CharacterPicker from './CharacterPicker'

const items = [
  { id: 'a', character: 'あ', romaji: 'a' },
  { id: 'i', character: 'い', romaji: 'i' },
]

describe('CharacterPicker', () => {
  it('opens a grid of characters and selects one', () => {
    const onSelect = vi.fn()
    render(<CharacterPicker items={items} selectedId="a" onSelect={onSelect} />)

    fireEvent.click(screen.getByRole('button', { name: 'Pilih karakter, sekarang あ a' }))
    expect(screen.getByRole('dialog', { name: 'Pilih karakter' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'あ, a' })).toHaveAttribute('aria-pressed', 'true')

    fireEvent.click(screen.getByRole('button', { name: 'い, i' }))
    expect(onSelect).toHaveBeenCalledWith('i')
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })
})
