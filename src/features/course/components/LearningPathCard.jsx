import { ArrowRight, Route } from 'lucide-react'
import { Link } from 'react-router-dom'
import ProgressBar from '../../../components/ui/ProgressBar'
import useCourse from '../useCourse'

/** Entry to Jalur Belajar on the Belajar hub: next lesson and overall progress. */
export default function LearningPathCard() {
  const { completedCount, course, nextLesson } = useCourse()
  const total = course.lessons.length

  return (
    <section aria-labelledby="learning-path-heading" className="rounded-3xl border border-accent/25 bg-accent-soft/50 p-5">
      <div className="flex items-start gap-3">
        <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-accent text-white">
          <Route aria-hidden="true" size={20} />
        </span>
        <div className="min-w-0 flex-1">
          <h2 id="learning-path-heading" className="text-lg font-semibold text-ink">Jalur Belajar</h2>
          <p className="text-sm text-ink-muted">
            {nextLesson ? `Berikutnya: Pelajaran ${nextLesson.number} · ${nextLesson.title}` : 'Semua pelajaran selesai.'}
          </p>
        </div>
      </div>
      <div className="mt-4">
        <ProgressBar hideValue label="Kemajuan jalur belajar" tone="accent" value={Math.round((completedCount / total) * 100)} />
        <p className="mt-1.5 text-xs text-ink-muted">{completedCount} dari {total} pelajaran selesai</p>
      </div>
      <div className="mt-4 grid grid-cols-[minmax(0,1fr)_auto] gap-2">
        <Link
          to={nextLesson ? `/learn/path/${nextLesson.id}` : '/learn/path'}
          viewTransition
          className="inline-flex min-h-12 items-center justify-center gap-2 rounded-2xl bg-accent px-4 text-sm font-semibold text-white transition-[background-color,transform] hover:bg-[#B9403C] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          {nextLesson ? 'Lanjutkan' : 'Lihat jalur'} <ArrowRight aria-hidden="true" size={17} />
        </Link>
        <Link
          to="/learn/path"
          viewTransition
          className="inline-flex min-h-12 items-center justify-center rounded-2xl border border-border bg-surface px-4 text-sm font-semibold text-ink hover:bg-paper-deep focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          Semua pelajaran
        </Link>
      </div>
    </section>
  )
}
