import { useNavigate } from 'react-router-dom'
import Badge from '../../components/ui/Badge'
import { dashboardData } from '../../data/dashboard/dashboardData'
import useDailyMission from '../missions/useDailyMission.js'
import { getMissionGroups, getMissionProgress } from '../missions/services/dailyMission.js'
import useProgressAnalytics from '../progress/useProgressAnalytics.js'
import NextActionCard from './components/NextActionCard'
import RecentActivity from './components/RecentActivity'
import StatChips from './components/StatChips'
import TodayGoal from './components/TodayGoal'
import WeeklyActivity from './components/WeeklyActivity'
import { formatTodayLabel, getGreeting } from './services/greeting'
import { getNextAction } from './services/nextAction'
import { createWeeklyRecap } from './services/weeklyRecap'
import useOnboarding from '../onboarding/useOnboarding'
import useCourse from '../course/useCourse'

const activityTimeFormatter = new Intl.DateTimeFormat('id-ID', {
  day: 'numeric',
  month: 'short',
  hour: '2-digit',
  minute: '2-digit',
})

function getActivityType(session) {
  if (session.module === 'review') return 'Review'
  return session.kind === 'quiz' ? 'Latihan' : 'Belajar'
}

function createDashboardAnalytics(analytics) {
  if (!analytics) {
    return {
      dailyMinutes: 0,
      dueReviewCount: 0,
      recentActivity: [],
      sessionsToday: 0,
      statistics: [],
      streak: 0,
      weeklyActivity: [],
      weeklyStudied: {},
    }
  }

  const moduleById = Object.fromEntries(analytics.modules.map((module) => [module.id, module]))

  return {
    dailyMinutes: analytics.today.minutes,
    dueReviewCount: analytics.dueReviewCount,
    recentActivity: analytics.history.slice(0, 3).map((session) => ({
      detail: `${session.itemCount} item${session.accuracy === null ? '' : ` · akurasi ${session.accuracy}%`}`,
      id: session.id,
      time: activityTimeFormatter.format(new Date(session.date)),
      title: session.label,
      type: getActivityType(session),
    })),
    sessionsToday: analytics.today.sessions ?? 0,
    statistics: [
      { id: 'vocabulary', japanese: '言葉', label: 'Kosakata dikuasai', value: moduleById.vocabulary.mastered, to: '/learn/vocabulary' },
      { id: 'kanji', japanese: '漢字', label: 'Kanji dikuasai', value: moduleById.kanji.mastered, to: '/learn/kanji' },
      { id: 'grammar', japanese: '文法', label: 'Pola tata bahasa', value: moduleById.grammar.mastered, to: '/learn/grammar' },
      { id: 'reviews', japanese: '復習', label: 'Review jatuh tempo', value: analytics.dueReviewCount, to: '/review' },
    ],
    streak: analytics.streak.current,
    weeklyActivity: analytics.weeklyActivity,
    weeklyStudied: analytics.weeklyStudied ?? {},
  }
}

export default function DashboardPage() {
  const navigate = useNavigate()
  const { profile } = dashboardData
  const { dailyGoalMinutes } = useOnboarding()
  const { nextLesson, progress: courseProgress } = useCourse()
  const dailyGoal = { ...dashboardData.dailyGoal, target: dailyGoalMinutes }
  const dailyMission = useDailyMission()
  const progressAnalytics = useProgressAnalytics()
  const dashboardAnalytics = createDashboardAnalytics(progressAnalytics.analytics)
  const now = new Date()
  const greeting = getGreeting(now)
  const weeklyRecap = createWeeklyRecap({
    courseProgress,
    now,
    weeklyActivity: dashboardAnalytics.weeklyActivity,
    weeklyStudied: dashboardAnalytics.weeklyStudied,
  })

  const mission = dailyMission.status === 'ready' ? dailyMission.mission : null
  const missionProgress = mission ? getMissionProgress(mission) : null
  const action = getNextAction({
    dueReviewCount: dashboardAnalytics.dueReviewCount,
    mission,
    missionProgress,
    nextLesson,
  })

  async function handleAction() {
    if (action.kind !== 'mission') {
      navigate(action.to, { viewTransition: true })
      return
    }

    if (mission.status === 'not_started') {
      const started = await dailyMission.start()
      if (!started) return
    }

    navigate('/mission', { viewTransition: true })
  }

  return (
    <div className="page-frame dashboard-page pt-6 sm:pt-10">
      <header className="animate-fade-up">
        <h1 className="sr-only">Beranda</h1>
        <div className="flex flex-wrap items-center gap-2">
          <p className="text-sm text-ink-muted first-letter:uppercase">{formatTodayLabel(now)}</p>
          <Badge variant="accent">{profile.level}</Badge>
        </div>
        <p lang="ja" className="mt-3 font-japanese text-[clamp(1.6rem,7vw,2.5rem)] leading-tight font-semibold tracking-[-0.03em] text-ink">
          {greeting.japanese}
        </p>
        <p className="mt-1 text-base text-ink-muted">{greeting.meaning}. Siap belajar hari ini?</p>
      </header>

      <div className="mt-6 grid grid-cols-[minmax(0,1fr)] gap-4 sm:gap-5 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] lg:items-start">
        <div className="min-w-0 space-y-4 sm:space-y-5">
          <NextActionCard
            action={action}
            groups={mission ? getMissionGroups(mission) : null}
            missionCompleted={mission?.status === 'completed'}
            missionStatus={dailyMission.status}
            onAction={handleAction}
            onRetry={dailyMission.retry}
          />
          <WeeklyActivity activity={dashboardAnalytics.weeklyActivity} recap={weeklyRecap} />
        </div>
        <div className="min-w-0 space-y-4 sm:space-y-5">
          <TodayGoal
            goal={dailyGoal}
            minutes={dashboardAnalytics.dailyMinutes}
            sessions={dashboardAnalytics.sessionsToday}
            streak={dashboardAnalytics.streak}
          />
          <StatChips statistics={dashboardAnalytics.statistics} />
          <RecentActivity activities={dashboardAnalytics.recentActivity} />
        </div>
      </div>
    </div>
  )
}
