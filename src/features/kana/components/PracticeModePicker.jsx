import { NavLink } from 'react-router-dom'

const modes = [
  { id: 'recognition', label: 'Pengenalan' },
  { id: 'reverse', label: 'Kebalikan' },
  { id: 'typing', label: 'Mengetik' },
  { id: 'writing', label: 'Menulis', to: (script) => `/practice/writing/kana/${script}` },
]

export default function PracticeModePicker({ script }) {
  return (
    <nav aria-label="Mode latihan" className="grid grid-cols-2 gap-2">
      {modes.map((mode) => (
        <NavLink
          key={mode.id}
          to={mode.to ? mode.to(script) : `/practice/kana/${script}/${mode.id}`}
          className={({ isActive }) =>
            `inline-flex min-h-12 items-center justify-center rounded-xl border px-4 text-sm font-semibold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
              isActive ? 'border-accent bg-accent-soft text-accent' : 'border-border bg-surface text-ink-muted hover:text-ink'
            }`
          }
        >
          {mode.label}
        </NavLink>
      ))}
    </nav>
  )
}
