import { fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import App from '../../App'
import PersistenceProvider from '../persistence/PersistenceProvider'

const dailyMissionMock = vi.hoisted(() => {
  const createTask = (id, type, target, unit, completed = false) => ({
    id,
    type,
    title: id,
    route: '/',
    target,
    unit,
    itemIds: [],
    completed,
    completedAt: null,
  })
  const mission = {
    date: '2026-10-04',
    status: 'not_started',
    tasks: [
      createTask('review', 'review', 0, 'item', true),
      createTask('vocabulary', 'learn', 5, 'kata'),
      createTask('kanji', 'learn', 2, 'kanji'),
      createTask('grammar', 'learn', 1, 'pola'),
      createTask('practice', 'practice', 10, 'soal'),
    ],
  }

  return {
    completeTask: vi.fn(),
    mission,
    retry: vi.fn(),
    start: vi.fn(async () => ({ ...mission, status: 'in_progress' })),
    status: 'ready',
  }
})

const progressAnalyticsMock = vi.hoisted(() => ({
  analytics: {
    dueReviewCount: 2,
    history: [{
      accuracy: 80,
      date: '2026-10-04T01:00:00.000Z',
      id: 'session-1',
      itemCount: 10,
      kind: 'quiz',
      label: 'Mixed Quiz',
      module: 'mixed',
    }],
    modules: [
      { id: 'kana', mastered: 4 },
      { id: 'vocabulary', mastered: 3 },
      { id: 'kanji', mastered: 2 },
      { id: 'grammar', mastered: 1 },
    ],
    streak: { current: 3 },
    today: { minutes: 12, sessions: 2 },
    weeklyActivity: Array.from({ length: 7 }, (_, index) => ({ day: `D${index + 1}`, minutes: index * 2 })),
  },
  retry: vi.fn(),
  status: 'ready',
}))

vi.mock('../missions/useDailyMission.js', () => ({
  default: () => dailyMissionMock,
}))

vi.mock('../progress/useProgressAnalytics.js', () => ({
  default: () => progressAnalyticsMock,
}))

function renderDashboard() {
  return render(
    <MemoryRouter initialEntries={['/']}>
      <PersistenceProvider>
        <App />
      </PersistenceProvider>
    </MemoryRouter>,
  )
}

describe('Beranda', () => {
  it('greets the learner and shows today’s goal and streak', () => {
    renderDashboard()

    expect(screen.getByRole('heading', { name: 'Beranda', level: 1 })).toBeInTheDocument()
    expect(screen.getByText(/Siap belajar hari ini\?/)).toBeVisible()
    expect(screen.getByText('JLPT N5')).toBeVisible()
    expect(screen.getByRole('progressbar', { name: 'Target harian' })).toHaveAttribute('aria-valuenow', '60')
    expect(screen.getByText('12 / 20 menit · 2 sesi hari ini')).toBeVisible()
    expect(screen.getByText('3 hari')).toBeVisible()
  })

  it('makes the unfinished daily mission the next action', () => {
    renderDashboard()

    const hero = screen.getByRole('region', { name: 'Aksi berikutnya' })
    expect(within(hero).getByRole('heading', { name: 'Mulai misi harianmu' })).toBeVisible()
    expect(within(hero).getByText(/^4 langkah lagi/)).toBeVisible()

    const steps = within(hero).getByRole('list', { name: 'Langkah misi' })
    expect(within(steps).getByText('0 item')).toBeVisible()
    expect(within(steps).getByText('5 kata · 2 kanji · 1 pola')).toBeVisible()
    expect(within(steps).getByText('10 soal')).toBeVisible()
    expect(within(steps).getAllByText('Selesai')).toHaveLength(1)
  })

  it('starts the mission before opening it', async () => {
    renderDashboard()

    fireEvent.click(screen.getByRole('button', { name: 'Mulai misi' }))

    await waitFor(() => expect(dailyMissionMock.start).toHaveBeenCalledOnce())
  })

  it('links statistics to their modules and shows weekly and recent activity', () => {
    renderDashboard()

    expect(screen.getByRole('link', { name: /Kosakata dikuasai/ })).toHaveAttribute('href', '/learn/vocabulary')
    expect(screen.getByRole('link', { name: /Review jatuh tempo/ })).toHaveAttribute('href', '/review')
    expect(screen.getByRole('figure', { name: 'Aktivitas 7 hari terakhir' })).toBeInTheDocument()

    const recent = screen.getByRole('region', { name: 'Aktivitas terakhir' })
    expect(within(recent).getByText('Mixed Quiz')).toBeVisible()
    expect(within(recent).getByText('10 item · akurasi 80%')).toBeVisible()
    expect(within(recent).getByText('Latihan')).toBeVisible()
  })

  it('stamps the hero and points to due reviews when the mission is complete', () => {
    const originalStatus = dailyMissionMock.mission.status
    dailyMissionMock.mission.status = 'completed'

    renderDashboard()

    expect(screen.getByRole('img', { name: 'Misi hari ini selesai' })).toBeVisible()
    expect(screen.getByRole('heading', { name: '2 kartu siap diulang' })).toBeVisible()
    fireEvent.click(screen.getByRole('button', { name: 'Mulai review' }))
    expect(screen.getByRole('heading', { name: 'Review', level: 1 })).toBeInTheDocument()

    dailyMissionMock.mission.status = originalStatus
  })
})
