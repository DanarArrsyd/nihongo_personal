import { BookOpenCheck, Brain, Check, Dumbbell } from 'lucide-react'

const stepIcons = {
  review: Brain,
  learn: BookOpenCheck,
  practice: Dumbbell,
}

function formatTargets(items) {
  return items.map((task) => `${task.target} ${task.unit}`).join(' · ')
}

export default function MissionStepper({ groups }) {
  return (
    <ol aria-label="Langkah misi" className="grid grid-cols-3">
      {groups.map((group, index) => {
        const Icon = stepIcons[group.id]
        const isLast = index === groups.length - 1

        return (
          <li key={group.id} className="relative flex min-w-0 flex-col items-center text-center">
            {isLast ? null : (
              <span
                aria-hidden="true"
                className={`absolute top-5 left-[calc(50%+1.5rem)] h-0.5 w-[calc(100%-3rem)] rounded-full ${
                  group.completed ? 'bg-matcha' : 'bg-border'
                }`}
              />
            )}
            <span
              className={`relative grid size-10 place-items-center rounded-full transition-colors duration-200 ${
                group.completed ? 'bg-matcha text-white' : 'border border-border bg-paper text-ink-muted'
              }`}
            >
              {group.completed ? (
                <Check aria-hidden="true" size={18} strokeWidth={2.5} className="animate-pop" />
              ) : (
                <Icon aria-hidden="true" size={18} strokeWidth={1.8} />
              )}
            </span>
            <span className="mt-2 text-sm font-semibold text-ink">{group.label}</span>
            <span className="mt-0.5 w-full truncate px-1 text-[0.7rem] text-ink-muted">{formatTargets(group.items)}</span>
            <span className="sr-only">{group.completed ? 'Selesai' : 'Belum selesai'}</span>
          </li>
        )
      })}
    </ol>
  )
}
