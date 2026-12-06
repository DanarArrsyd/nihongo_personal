import { ChevronRight, Play } from 'lucide-react'
import { Link } from 'react-router-dom'
import ProgressBar from '../../components/ui/ProgressBar'
import HelpTip from '../../components/ui/HelpTip'
import TopBar from '../../components/ui/TopBar'
import PagedList from '../../components/navigation/PagedList'
import { LessonMarker } from './components/LessonStatusBadge'
import { lessonStatusLabel } from './services/lessonStatusLabel'
import { getLessonStatus, getRequiredLesson } from './services/courseProgress'
import { getLessonItems } from './services/lessonItems'
import useCourse from './useCourse'

function LessonRow({ context, lesson }) {
  const status = getLessonStatus(lesson, context)
  const preview = getLessonItems(lesson).slice(0, 5).map((item) => item.primary).join('  ')
  const bestScore = context.progress.lessons[lesson.id]?.bestScore

  if (status === 'locked') {
    const required = getRequiredLesson(lesson, context.lessons)
    return (
      <li>
        <div className="flex min-h-18 items-center gap-3 rounded-2xl border border-dashed border-border bg-paper/60 px-3 py-3">
          <LessonMarker number={lesson.number} status={status} />
          <span className="min-w-0 flex-1">
            <span className="block truncate font-semibold text-ink-muted">
              <span className="sr-only">Pelajaran {lesson.number}: </span>{lesson.title}
            </span>
            <span className="block text-sm text-ink-muted">Terkunci · selesaikan Pelajaran {required?.number} dulu</span>
          </span>
        </div>
      </li>
    )
  }

  return (
    <li>
      <Link
        to={`/learn/path/${lesson.id}`}
        viewTransition
        aria-label={`Pelajaran ${lesson.number}: ${lesson.title}, ${lessonStatusLabel(status, bestScore)}`}
        className={`flex min-h-18 items-center gap-3 rounded-2xl border px-3 py-3 transition-[background-color,border-color,transform] active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
          status === 'next' ? 'border-accent bg-accent-soft/60' : 'border-border bg-surface hover:bg-paper/70'
        }`}
      >
        <LessonMarker number={lesson.number} status={status} />
        <span className="min-w-0 flex-1">
          {status === 'next' ? (
            <span className="mb-1 inline-block rounded-full bg-accent px-2 py-0.5 text-[0.68rem] font-bold text-white">Kamu di sini</span>
          ) : null}
          <span className="block truncate font-semibold text-ink">{lesson.title}</span>
          <span lang="ja" className="font-japanese block truncate text-sm text-ink-muted">{preview}</span>
        </span>
        <span className={`shrink-0 text-xs font-semibold ${status === 'next' ? 'text-accent' : 'text-ink-muted'}`}>
          {lessonStatusLabel(status, bestScore)}
        </span>
        <ChevronRight aria-hidden="true" size={18} className="shrink-0 text-ink-muted" />
      </Link>
    </li>
  )
}

export default function LearningPathPage() {
  const { completedCount, course, level, nextLesson, progress } = useCourse()
  const total = course.lessons.length
  const context = { lessons: course.lessons, level, nextLessonId: nextLesson?.id, progress }
  const nextChapterIndex = Math.max(0, course.chapters.findIndex((chapter) => chapter.id === nextLesson?.chapterId))

  return (
    <>
      <TopBar backLabel="Kembali ke Belajar" backTo="/learn" title="Jalur Belajar" subtitle="学習の道" titleAs="p" />
      <div className="page-frame max-w-3xl pt-5 sm:pt-8">
        <header>
          <h1 className="text-3xl font-semibold tracking-[-0.03em] text-ink sm:text-4xl">Jalur Belajar</h1>
          <p className="mt-2 text-base text-ink-muted">Pelajaran pendek berurutan: pelajari, cek singkat, lanjut. Pelajaran berikutnya terbuka setelah kamu lulus cek singkat.</p>
        </header>

        <section aria-label="Ringkasan jalur" className="mt-5 rounded-3xl border border-border bg-surface p-5">
          <p className="text-sm text-ink-muted"><strong className="text-ink">{completedCount}</strong> dari {total} pelajaran selesai</p>
          <div className="mt-2"><ProgressBar hideValue label="Kemajuan jalur belajar" value={Math.round((completedCount / total) * 100)} /></div>
          <p className="mt-2 flex items-center text-xs font-semibold text-ink-muted">Lulus tiap pelajaran: minimal 80% <HelpTip term="passMark" /></p>
          {nextLesson ? (
            <Link
              to={`/learn/path/${nextLesson.id}`}
              viewTransition
              className="mt-4 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl bg-accent px-4 text-base font-semibold text-white transition-[background-color,transform] hover:bg-[#B9403C] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              <Play aria-hidden="true" size={17} fill="currentColor" /> Lanjutkan Pelajaran {nextLesson.number}
            </Link>
          ) : (
            <p className="mt-4 text-sm font-semibold text-matcha">Semua pelajaran selesai. Hebat!</p>
          )}
        </section>

        <div className="mt-6">
          <PagedList
            initialPage={nextChapterIndex + 1}
            items={course.chapters}
            label="Pilih bab"
            listId="learning-path"
            pageLabel="Bab"
            pageSize={1}
            summary={(paged) => `Bab ${paged.page} dari ${paged.pageCount} · geser atau pakai tombol untuk pindah bab`}
          >
            {([chapter]) => {
              const index = course.chapters.indexOf(chapter)
              const done = chapter.lessons.filter((lesson) => progress.lessons[lesson.id]?.completedAt).length
              return (
                <section aria-labelledby={`chapter-${chapter.id}`}>
                  <div className="mb-2 flex items-baseline justify-between gap-3">
                    <h2 id={`chapter-${chapter.id}`} className="text-lg font-semibold text-ink">
                      <span className="text-ink-muted">Bab {index + 1} · </span>{chapter.title}
                    </h2>
                    <span className="text-xs font-medium text-ink-muted">{done}/{chapter.lessons.length}</span>
                  </div>
                  <ul className="path-map relative space-y-2">
                    {chapter.lessons.map((lesson) => <LessonRow key={lesson.id} context={context} lesson={lesson} />)}
                  </ul>
                </section>
              )
            }}
          </PagedList>
        </div>
      </div>
    </>
  )
}
