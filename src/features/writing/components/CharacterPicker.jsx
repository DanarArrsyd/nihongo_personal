import { ChevronDown } from 'lucide-react'
import { useState } from 'react'
import Sheet from '../../../components/ui/Sheet'

/**
 * Opens a grid of kana in a sheet (a dialog from the `sm` breakpoint) instead of a native dropdown.
 * The current character is marked with aria-pressed and a filled tile.
 */
export default function CharacterPicker({ items, onSelect, selectedId }) {
  const [open, setOpen] = useState(false)
  const selected = items.find((item) => item.id === selectedId)

  function choose(id) {
    setOpen(false)
    if (id !== selectedId) onSelect(id)
  }

  return (
    <>
      <button
        type="button"
        aria-haspopup="dialog"
        aria-label={`Pilih karakter, sekarang ${selected?.character ?? ''} ${selected?.romaji ?? ''}`.trim()}
        onClick={() => setOpen(true)}
        className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-border bg-surface pr-2.5 pl-3 text-ink transition-[background-color,border-color,transform] hover:border-ink/40 active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
      >
        <span lang="ja" className="font-japanese text-lg font-semibold">{selected?.character}</span>
        <span className="text-sm text-ink-muted">{selected?.romaji}</span>
        <ChevronDown aria-hidden="true" size={17} className="text-ink-muted" />
      </button>

      <Sheet open={open} onClose={() => setOpen(false)} title="Pilih karakter" description={`${items.length} karakter`}>
        <ul aria-label="Daftar karakter" className="grid grid-cols-5 gap-2 sm:grid-cols-6">
          {items.map((item) => {
            const isSelected = item.id === selectedId
            return (
              <li key={item.id}>
                <button
                  type="button"
                  aria-pressed={isSelected}
                  aria-label={`${item.character}, ${item.romaji}`}
                  onClick={() => choose(item.id)}
                  className={`flex aspect-square w-full flex-col items-center justify-center rounded-xl border transition-[background-color,border-color,transform] active:scale-[0.95] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
                    isSelected ? 'border-accent bg-accent text-white' : 'border-border bg-paper text-ink hover:border-accent/60'
                  }`}
                >
                  <span lang="ja" className="font-japanese text-2xl leading-none font-medium">{item.character}</span>
                  <span className={`mt-1 text-[0.7rem] font-semibold ${isSelected ? 'text-white/85' : 'text-ink-muted'}`}>{item.romaji}</span>
                </button>
              </li>
            )
          })}
        </ul>
      </Sheet>
    </>
  )
}
