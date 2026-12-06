import { getChapterStamps } from '../services/courseProgress'
import useCourse from '../useCourse'

/** A hanko stamp for every finished chapter of Jalur Belajar; unfinished chapters show their progress. */
export default function ChapterStamps() {
  const { course, progress } = useCourse()
  const stamps = getChapterStamps(course.chapters, progress)
  const earned = stamps.filter((stamp) => stamp.done).length

  return (
    <section aria-labelledby="stamps-heading" className="rounded-3xl border border-border bg-surface p-5 sm:p-6">
      <div className="flex items-baseline justify-between gap-3">
        <h2 id="stamps-heading" className="text-lg font-semibold tracking-[-0.02em] text-ink">Stempel bab</h2>
        <p className="text-sm text-ink-muted"><strong className="text-ink">{earned}</strong> dari {stamps.length}</p>
      </div>
      <p className="mt-0.5 text-sm leading-6 text-ink-muted">Selesaikan semua pelajaran di satu bab Jalur Belajar untuk dapat stempelnya.</p>
      <ol className="mt-4 grid grid-cols-5 gap-2 sm:grid-cols-9">
        {stamps.map((stamp) => (
          <li key={stamp.id} title={stamp.title} className="flex flex-col items-center gap-1">
            <span className="sr-only">
              Bab {stamp.number}, {stamp.title}: {stamp.done ? 'selesai, stempel didapat' : `${stamp.completed} dari ${stamp.total} pelajaran`}
            </span>
            {stamp.done ? (
              <span aria-hidden="true" className="grid size-12 rotate-[-6deg] place-items-center rounded-lg border-[3px] border-accent font-japanese text-lg font-bold text-accent">
                完
              </span>
            ) : (
              <span aria-hidden="true" className="grid size-12 place-items-center rounded-lg border border-dashed border-border text-xs font-semibold text-ink-muted tabular-nums">
                {stamp.completed}/{stamp.total}
              </span>
            )}
            <span aria-hidden="true" className={`text-[0.68rem] font-semibold ${stamp.done ? 'text-accent' : 'text-ink-muted'}`}>Bab {stamp.number}</span>
          </li>
        ))}
      </ol>
    </section>
  )
}
