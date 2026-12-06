import { useState } from 'react'
import { BookOpenCheck, ChevronRight, Compass, Flame, RotateCcw, ShieldCheck, TimerReset, Type } from 'lucide-react'
import { Link } from 'react-router-dom'

import LoadingState from '../../components/feedback/LoadingState.jsx'
import Button from '../../components/ui/Button.jsx'
import CollapsibleSection from '../../components/ui/CollapsibleSection.jsx'
import ProgressRing from '../../components/ui/ProgressRing.jsx'
import AccuracyPanel from './components/AccuracyPanel.jsx'
import MasteryLedger from './components/MasteryLedger.jsx'
import StudyHistory from './components/StudyHistory.jsx'
import WeeklyStudyChart from './components/WeeklyStudyChart.jsx'
import useOnboarding from '../onboarding/useOnboarding.js'
import DisplaySettings from '../preferences/components/DisplaySettings.jsx'
import { useResetHints } from '../hints/useHint.js'
import ChapterStamps from '../course/components/ChapterStamps.jsx'
import useProgressAnalytics from './useProgressAnalytics.js'

function formatAccuracy(accuracy) {
  return accuracy.total > 0 ? `${accuracy.percentage}%` : 'belum ada data'
}

function ErrorState({ onRetry }) {
  return (
    <div className="page-frame">
      <div className="max-w-xl rounded-2xl border border-border bg-surface p-6 sm:p-8">
        <p className="font-japanese text-sm font-semibold text-accent">読込エラー</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-[-0.04em] text-ink">Progres belum dapat dibaca</h1>
        <p className="mt-3 text-sm leading-6 text-ink-muted">Data lokal tetap aman. Coba muat ulang ringkasan belajar.</p>
        <Button className="mt-6" onClick={onRetry}>
          <RotateCcw aria-hidden="true" size={17} /> Coba lagi
        </Button>
      </div>
    </div>
  )
}

export default function ProgressPage({ useAnalytics = useProgressAnalytics }) {
  const { analytics, retry, status } = useAnalytics()
  const { startTour } = useOnboarding()
  const resetHints = useResetHints()
  const [hintsReset, setHintsReset] = useState(false)

  if (status === 'loading') {
    return <div className="page-frame"><LoadingState label="Memuat progress belajar" /></div>
  }

  if (status === 'error' || !analytics) return <ErrorState onRetry={retry} />

  const latestSession = analytics.history[0]

  return (
    <div className="page-frame pt-6 sm:pt-10">
      <header className="animate-fade-up">
        <p lang="ja" className="font-japanese text-sm font-medium text-accent">学習記録</p>
        <h1 className="mt-1 text-3xl font-semibold tracking-[-0.03em] text-ink sm:text-4xl">Progres</h1>
        <p className="mt-2 max-w-xl text-base text-ink-muted">Dibaca dari aktivitas yang benar-benar tersimpan di perangkat ini.</p>
      </header>

      <section aria-label="Ringkasan belajar" className="mt-5 grid gap-3 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)]">
        <div className="flex items-center gap-5 rounded-3xl border border-border bg-surface p-5">
          <ProgressRing animateOnMount label="Penguasaan keseluruhan" size={112} strokeWidth={10} tone="matcha" value={analytics.overall.percentage}>
            <span>
              <strong className="block text-2xl font-semibold tabular-nums text-ink">{analytics.overall.percentage}%</strong>
              <span className="text-[0.65rem] font-semibold tracking-[0.08em] text-ink-muted uppercase">dikuasai</span>
            </span>
          </ProgressRing>
          <p className="min-w-0 text-sm leading-6 text-ink-muted">
            <strong className="font-semibold tabular-nums text-ink">{analytics.overall.mastered}</strong> dikuasai dan
            {' '}<strong className="font-semibold tabular-nums text-ink">{analytics.overall.studied}</strong> pernah dipelajari
            {' '}dari {analytics.overall.total} materi.
          </p>
        </div>

        <dl className="grid grid-cols-2 overflow-hidden rounded-3xl border border-border bg-surface">
          {[
            { icon: TimerReset, label: 'Belajar hari ini', value: `${analytics.today.minutes} menit` },
            { icon: Flame, label: `Streak · terbaik ${analytics.streak.best}`, value: `${analytics.streak.current} hari` },
            { icon: BookOpenCheck, label: 'Sesi selesai', value: analytics.totalSessions },
            { icon: RotateCcw, label: 'Review jatuh tempo', value: analytics.dueReviewCount },
          ].map(({ icon: Icon, label, value }) => (
            <div key={label} className="flex flex-col-reverse border-border p-4 odd:border-r [&:nth-child(-n+2)]:border-b sm:p-5">
              <dt className="mt-0.5 text-xs text-ink-muted">{label}</dt>
              <dd className="flex items-center gap-2 text-xl font-semibold tracking-[-0.03em] tabular-nums text-ink">
                <Icon aria-hidden="true" size={17} className="shrink-0 text-accent" />
                {value}
              </dd>
            </div>
          ))}
        </dl>
      </section>

      {analytics.empty ? (
        <p className="mt-4 rounded-xl border border-border bg-paper-deep px-4 py-3 text-sm leading-6 text-ink-muted">
          Belum ada aktivitas tersimpan. Statistik akan bergerak setelah kamu menyelesaikan sesi belajar.
        </p>
      ) : null}

      <div className="mt-4 grid gap-3 xl:grid-cols-2 xl:items-start">
        <CollapsibleSection
          defaultOpen
          headingId="mastery-heading"
          hint={analytics.modules.map((module) => `${module.label} ${module.percentage}%`).join(' · ')}
          japanese="習得"
          title="Penguasaan per modul"
        >
          <MasteryLedger embedded modules={analytics.modules} />
        </CollapsibleSection>
        <CollapsibleSection
          headingId="weekly-heading"
          hint={`${analytics.weeklyActivity.reduce((total, day) => total + day.minutes, 0)} menit minggu ini`}
          japanese="七日"
          title="Aktivitas 7 hari"
        >
          <WeeklyStudyChart embedded activity={analytics.weeklyActivity} />
        </CollapsibleSection>
        <CollapsibleSection
          headingId="accuracy-heading"
          hint={`Quiz ${formatAccuracy(analytics.quizAccuracy)} · Review ${formatAccuracy(analytics.reviewAccuracy)}`}
          japanese="精度"
          title="Akurasi latihan"
        >
          <AccuracyPanel embedded quizAccuracy={analytics.quizAccuracy} reviewAccuracy={analytics.reviewAccuracy} />
          <Link
            to="/practice/mistakes"
            viewTransition
            className="mt-4 inline-flex min-h-11 items-center gap-2 rounded-xl text-sm font-semibold text-accent hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            Lihat jawaban yang salah di Buku Kesalahan <ChevronRight aria-hidden="true" size={16} />
          </Link>
        </CollapsibleSection>
        <CollapsibleSection
          headingId="history-heading"
          hint={latestSession ? `Terakhir: ${latestSession.label}` : 'Belum ada sesi'}
          japanese="履歴"
          title="Riwayat belajar"
        >
          <StudyHistory embedded history={analytics.history} />
        </CollapsibleSection>
      </div>

      <div className="mt-6"><ChapterStamps /></div>

      <section aria-labelledby="data-safety-heading" className="mt-3 flex flex-col gap-4 rounded-3xl border border-border bg-surface p-5 sm:flex-row sm:items-center sm:p-6">
        <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-matcha-soft text-matcha">
          <ShieldCheck aria-hidden="true" size={22} />
        </span>
        <div className="min-w-0 flex-1">
          <h2 id="data-safety-heading" className="text-lg font-semibold tracking-[-0.02em] text-ink">Data & cadangan</h2>
          <p className="mt-0.5 text-sm leading-6 text-ink-muted">Unduh cadangan atau pulihkan data belajar dari file yang sudah divalidasi.</p>
        </div>
        <Link
          to="/data-safety"
          viewTransition
          className="inline-flex min-h-12 items-center justify-center gap-2 rounded-2xl border border-border bg-surface px-4 text-sm font-semibold text-ink transition-colors hover:bg-paper-deep focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          Kelola cadangan <ChevronRight aria-hidden="true" size={17} />
        </Link>
      </section>

      <section aria-labelledby="guide-heading" className="mt-3 flex flex-col gap-4 rounded-3xl border border-border bg-surface p-5 sm:flex-row sm:flex-wrap sm:items-center sm:p-6">
        <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-paper-deep text-blue-muted">
          <Compass aria-hidden="true" size={22} />
        </span>
        <div className="min-w-0 flex-1">
          <h2 id="guide-heading" className="text-lg font-semibold tracking-[-0.02em] text-ink">Panduan aplikasi</h2>
          <p className="mt-0.5 text-sm leading-6 text-ink-muted">Lihat lagi letak menu utama dan fungsinya.</p>
        </div>
        <div className="flex flex-col gap-2 sm:flex-row">
        {resetHints ? (
          <button
            type="button"
            onClick={() => { resetHints(); setHintsReset(true) }}
            className="inline-flex min-h-12 items-center justify-center gap-2 rounded-2xl border border-border bg-surface px-4 text-sm font-semibold text-ink transition-colors hover:bg-paper-deep focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            Tampilkan lagi petunjuk geser
          </button>
        ) : null}
        <button
          type="button"
          onClick={startTour}
          className="inline-flex min-h-12 items-center justify-center gap-2 rounded-2xl border border-border bg-surface px-4 text-sm font-semibold text-ink transition-colors hover:bg-paper-deep focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          Ulangi panduan
        </button>
        </div>
        <p role="status" className={hintsReset ? 'text-sm text-[#3F5137] sm:basis-full' : 'sr-only'}>
          {hintsReset ? 'Petunjuk geser akan muncul lagi di flashcard, detail, dan daftar.' : ''}
        </p>
      </section>

      <section aria-labelledby="display-heading" className="mt-3 rounded-3xl border border-border bg-surface p-5 sm:p-6">
        <div className="flex items-center gap-4">
          <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-paper-deep text-blue-muted">
            <Type aria-hidden="true" size={22} />
          </span>
          <div className="min-w-0">
            <h2 id="display-heading" className="text-lg font-semibold tracking-[-0.02em] text-ink">Tampilan</h2>
            <p className="mt-0.5 text-sm leading-6 text-ink-muted">Perbesar teks, tampilkan cara baca di atas kanji, atau nyalakan bunyi jawaban.</p>
          </div>
        </div>
        <div className="mt-4"><DisplaySettings /></div>
      </section>
    </div>
  )
}
