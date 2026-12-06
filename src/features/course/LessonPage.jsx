import { ArrowLeft, ArrowRight, CheckCircle2, ClipboardCheck, Lock, RotateCcw } from 'lucide-react'
import { useCallback, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import Button from '../../components/ui/Button'
import TopBar from '../../components/ui/TopBar'
import useSwipeGesture from '../../hooks/useSwipeGesture'
import { createStudySession } from '../../services/studySession.js'
import DetailNotFound from '../learn/components/DetailNotFound'
import useQuizPersistence from '../persistence/useQuizPersistence.js'
import QuizSession from '../quiz/QuizSession'
import LessonItemCard from './components/LessonItemCard'
import SwipeHint from '../hints/components/SwipeHint'
import { HINT_IDS } from '../hints/services/hints'
import { getRequiredLesson, isLessonUnlocked, isPassingScore, PASS_SCORE } from './services/courseProgress'
import { getLessonItems } from './services/lessonItems'
import { createLessonQuiz } from './services/lessonQuiz'
import useCourse from './useCourse'

const SWIPE_DIRECTIONS = ['left', 'right']
const linkButton =
  'inline-flex min-h-13 w-full items-center justify-center gap-2 rounded-2xl px-5 text-base font-semibold transition-[background-color,transform] active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent'

function StepIndicator({ step }) {
  const steps = ['Pelajari', 'Cek singkat', 'Hasil']
  return (
    <ol aria-label="Langkah pelajaran" className="flex items-center gap-2 text-xs font-semibold">
      {steps.map((label, index) => (
        <li key={label} aria-current={index === step ? 'step' : undefined} className={`flex items-center gap-1.5 ${index === step ? 'text-accent' : 'text-ink-muted'}`}>
          <span aria-hidden="true" className={`grid size-5 place-items-center rounded-full text-[0.65rem] ${index === step ? 'bg-accent text-white' : 'bg-paper-deep'}`}>{index + 1}</span>
          {label}
        </li>
      ))}
    </ol>
  )
}

function StudyStep({ items, lesson, onStartQuiz }) {
  const [index, setIndex] = useState(0)
  const item = items[index]
  const isLast = index === items.length - 1
  const move = (step) => setIndex((current) => Math.max(0, Math.min(items.length - 1, current + step)))
  const { handlers } = useSwipeGesture({
    directions: SWIPE_DIRECTIONS,
    ignoreMouse: true,
    onSwipe: (direction) => move(direction === 'left' ? 1 : -1),
  })

  return (
    <>
      <TopBar backLabel="Kembali ke Jalur Belajar" backTo="/learn/path" title={`Pelajaran ${lesson.number}`} subtitle={lesson.title} titleAs="p" />
      <div className="page-frame max-w-2xl pt-4 sm:pt-6">
        <h1 className="sr-only">{lesson.title}</h1>
        <StepIndicator step={0} />
        <p className="mt-3 text-sm text-ink-muted">Item {index + 1} dari {items.length} · geser atau pakai tombol untuk pindah</p>
        <SwipeHint id={HINT_IDS.swipeItems} className="mt-3" text="Geser kartu ke kiri atau kanan untuk pindah item." />
        <div {...handlers} className="mt-3 touch-pan-y">
          <LessonItemCard key={item.id} item={item} />
        </div>
        <div className="mt-4 grid grid-cols-[auto_minmax(0,1fr)] gap-2">
          <Button size="lg" variant="secondary" aria-label="Item sebelumnya" disabled={index === 0} onClick={() => move(-1)}>
            <ArrowLeft aria-hidden="true" size={18} />
          </Button>
          {isLast ? (
            <Button size="lg" onClick={onStartQuiz}>
              <ClipboardCheck aria-hidden="true" size={18} /> Mulai cek singkat
            </Button>
          ) : (
            <Button size="lg" onClick={() => move(1)}>
              Item berikutnya <ArrowRight aria-hidden="true" size={18} />
            </Button>
          )}
        </div>
        {!isLast ? (
          <button type="button" onClick={onStartQuiz} className="mt-3 min-h-11 w-full text-sm font-semibold text-ink-muted hover:text-accent">
            Sudah paham? Langsung ke cek singkat
          </button>
        ) : null}
      </div>
    </>
  )
}

function QuizStep({ lesson, nextLesson, onStudyAgain }) {
  const { completeLesson } = useCourse()
  const [attempt, setAttempt] = useState(() => ({
    questions: createLessonQuiz(lesson),
    session: createStudySession({ kind: 'quiz', module: 'course' }),
    version: 0,
  }))
  const [score, setScore] = useState(null)
  const { onComplete: persistComplete, onResponse } = useQuizPersistence(attempt.session)

  const handleComplete = useCallback((summary) => {
    persistComplete(summary)
    completeLesson(lesson.id, summary.score)
    setScore(summary.score)
  }, [completeLesson, lesson.id, persistComplete])

  const restart = useCallback(() => {
    setScore(null)
    setAttempt((current) => ({
      questions: createLessonQuiz(lesson),
      session: createStudySession({ kind: 'quiz', module: 'course' }),
      version: current.version + 1,
    }))
  }, [lesson])

  const passed = isPassingScore(score)
  const banner = score === null ? null : (
    <div role="status" className={`mb-4 flex items-start gap-3 rounded-2xl border p-4 ${passed ? 'border-matcha/30 bg-matcha-soft text-[#3F5137]' : 'border-gold/40 bg-[#F8EEDC] text-[#7B5528]'}`}>
      {passed ? <CheckCircle2 aria-hidden="true" size={20} className="mt-0.5 shrink-0" /> : <RotateCcw aria-hidden="true" size={20} className="mt-0.5 shrink-0" />}
      <p className="text-sm leading-6">
        <strong className="block text-base">{passed ? 'Pelajaran selesai' : 'Hampir! Coba sekali lagi'}</strong>
        {passed
          ? 'Itemnya sekarang berstatus "Sedang dipelajari" dan akan muncul di review.'
          : `Butuh minimal ${PASS_SCORE}% untuk lulus. Pelajari lagi bagian yang salah, lalu ulangi.`}
      </p>
    </div>
  )
  const footer = score === null ? null : passed ? (
    <div className="grid gap-2">
      {nextLesson ? (
        <Link to={`/learn/path/${nextLesson.id}`} viewTransition className={`${linkButton} bg-accent text-white hover:bg-[#B9403C]`}>
          Pelajaran {nextLesson.number} <ArrowRight aria-hidden="true" size={18} />
        </Link>
      ) : null}
      <Link to="/learn/path" viewTransition className={`${linkButton} border border-border bg-surface text-ink`}>Jalur Belajar</Link>
    </div>
  ) : (
    <div className="grid grid-cols-2 gap-2">
      <Button block size="lg" variant="secondary" onClick={onStudyAgain}>Pelajari lagi</Button>
      <Button block size="lg" onClick={restart}><RotateCcw aria-hidden="true" size={17} /> Ulangi latihan</Button>
    </div>
  )

  return (
    <QuizSession
      key={attempt.version}
      eyebrow={`Pelajaran ${lesson.number} · Cek singkat`}
      exitTo="/learn/path"
      questions={attempt.questions}
      onComplete={handleComplete}
      onResponse={onResponse}
      onRestart={restart}
      resultBanner={banner}
      resultFooter={footer}
      title={lesson.title}
    />
  )
}

function LockedLesson({ lesson, nextLesson, required }) {
  return (
    <>
      <TopBar backLabel="Kembali ke Jalur Belajar" backTo="/learn/path" title={`Pelajaran ${lesson.number}`} subtitle={lesson.title} titleAs="p" />
      <div className="page-frame max-w-xl pt-8 text-center sm:pt-12">
        <span aria-hidden="true" className="mx-auto grid size-14 place-items-center rounded-full bg-paper-deep text-ink-muted">
          <Lock size={24} />
        </span>
        <h1 className="mt-4 text-2xl font-semibold tracking-[-0.02em] text-ink">Pelajaran ini masih terkunci</h1>
        <p className="mt-2 text-base leading-7 text-ink-muted">
          Lulus dulu Pelajaran {required?.number} (minimal {PASS_SCORE}%), nanti pelajaran ini terbuka otomatis.
        </p>
        <div className="mt-6 grid gap-2">
          {nextLesson ? (
            <Link to={`/learn/path/${nextLesson.id}`} viewTransition className={`${linkButton} bg-accent text-white hover:bg-[#B9403C]`}>
              Lanjutkan Pelajaran {nextLesson.number} <ArrowRight aria-hidden="true" size={18} />
            </Link>
          ) : null}
          <Link to="/learn/path" viewTransition className={`${linkButton} border border-border bg-surface text-ink`}>Lihat Jalur Belajar</Link>
        </div>
      </div>
    </>
  )
}

export default function LessonPage() {
  const { lessonId } = useParams()
  const { course, level, nextLesson, progress, status } = useCourse()
  const lesson = course.lessonsById.get(lessonId)
  const [step, setStep] = useState('study')

  if (!lesson) {
    return (
      <DetailNotFound
        backLabel="Kembali ke Jalur Belajar"
        backTo="/learn/path"
        description="Pelajaran ini tidak ada di jalur belajar."
        title="Pelajaran tidak ditemukan"
      />
    )
  }

  const unlocked = status !== 'ready' || isLessonUnlocked(lesson, { lessons: course.lessons, level, progress })
  if (!unlocked) {
    return <LockedLesson lesson={lesson} nextLesson={nextLesson} required={getRequiredLesson(lesson, course.lessons)} />
  }

  const followingLesson = course.lessons[lesson.number] ?? null
  const upcoming = nextLesson && nextLesson.id !== lesson.id ? nextLesson : followingLesson

  if (step === 'quiz') {
    return <QuizStep lesson={lesson} nextLesson={upcoming} onStudyAgain={() => setStep('study')} />
  }
  return <StudyStep items={getLessonItems(lesson)} lesson={lesson} onStartQuiz={() => setStep('quiz')} />
}
