const RECAP_LABELS = [
  ['wordsStudied', 'kata dipelajari'],
  ['lessonsPassed', 'pelajaran lulus'],
  ['daysStudied', 'hari belajar'],
]

export default function WeeklyActivity({ activity, recap = null }) {
  const maxMinutes = Math.max(...activity.map((entry) => entry.minutes), 1)
  const totalMinutes = activity.reduce((total, entry) => total + entry.minutes, 0)
  const lastIndex = activity.length - 1

  return (
    <figure aria-label="Aktivitas 7 hari terakhir" className="rounded-3xl border border-border bg-surface p-5">
      <div className="flex items-baseline justify-between">
        <figcaption className="text-sm font-semibold text-ink">7 hari terakhir</figcaption>
        <p className="text-xs text-ink-muted">
          <span className="text-base font-semibold tabular-nums text-ink">{totalMinutes}</span> menit
        </p>
      </div>
      <ol className="mt-4 grid h-24 grid-cols-7 items-end gap-2">
        {activity.map((entry, index) => {
          const isToday = index === lastIndex

          return (
            <li key={entry.date ?? entry.day} className="flex h-full flex-col items-center justify-end gap-1.5">
              <span className="sr-only">
                {entry.day}: {entry.minutes} menit
              </span>
              <span aria-hidden="true" className="flex w-full flex-1 items-end rounded-md bg-paper-deep/70">
                <span
                  className={`block w-full rounded-md transition-[height] duration-500 ease-out-soft motion-reduce:transition-none ${
                    isToday ? 'bg-accent' : 'bg-matcha'
                  } ${entry.minutes === 0 ? 'opacity-30' : ''}`}
                  style={{ height: `${Math.max(8, (entry.minutes / maxMinutes) * 100)}%` }}
                />
              </span>
              <span aria-hidden="true" className={`text-[0.65rem] font-semibold ${isToday ? 'text-accent' : 'text-ink-muted'}`}>
                {entry.day}
              </span>
            </li>
          )
        })}
      </ol>
      {recap ? (
        <dl aria-label="Rangkuman 7 hari" className="mt-4 grid grid-cols-3 gap-2 border-t border-border pt-4 text-center">
          {RECAP_LABELS.map(([key, label]) => (
            <div key={key} className="flex flex-col-reverse">
              <dt className="text-xs leading-5 text-ink-muted">{label}</dt>
              <dd className="text-xl font-semibold tabular-nums text-ink">{recap[key]}</dd>
            </div>
          ))}
        </dl>
      ) : null}
    </figure>
  )
}
