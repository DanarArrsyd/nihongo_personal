import { getGreeting } from './greeting'
import { getNextAction } from './nextAction'

const at = (hour) => new Date(2026, 11, 4, hour, 0, 0)

describe('getGreeting', () => {
  it.each([
    [6, 'おはようございます', 'Selamat pagi'],
    [12, 'こんにちは', 'Selamat siang'],
    [16, 'こんにちは', 'Selamat sore'],
    [21, 'こんばんは', 'Selamat malam'],
    [2, 'こんばんは', 'Selamat malam'],
  ])('greets at %i:00 with %s', (hour, japanese, meaning) => {
    expect(getGreeting(at(hour))).toEqual({ japanese, meaning })
  })
})

describe('getNextAction', () => {
  const progress = { completed: 2, total: 5, percentage: 40 }

  it('prioritises an unfinished mission over due reviews', () => {
    const action = getNextAction({ dueReviewCount: 4, mission: { status: 'in_progress' }, missionProgress: progress })

    expect(action).toMatchObject({ kind: 'mission', actionLabel: 'Lanjutkan misi' })
    expect(action.description).toMatch(/^3 langkah lagi/)
  })

  it('offers to start a mission that has not started', () => {
    expect(getNextAction({ mission: { status: 'not_started' } })).toMatchObject({ actionLabel: 'Mulai misi' })
  })

  it('sends due reviews to Review once the mission is complete', () => {
    expect(getNextAction({ dueReviewCount: 4, mission: { status: 'completed' } })).toMatchObject({
      kind: 'review',
      title: '4 kartu siap diulang',
      to: '/review',
    })
  })

  it('falls back to new material when nothing is due', () => {
    expect(getNextAction({ mission: { status: 'completed' } })).toMatchObject({
      kind: 'learn',
      title: 'Semua beres untuk hari ini',
      to: '/learn',
    })
    expect(getNextAction({})).toMatchObject({ kind: 'learn', title: 'Tambah materi baru' })
  })
})

describe('getNextAction with Jalur Belajar', () => {
  it('points to the next lesson when nothing else is waiting', async () => {
    const { getNextAction } = await import('./nextAction')
    const action = getNextAction({ dueReviewCount: 0, mission: null, nextLesson: { id: 'hiragana-02', number: 2, title: 'Hiragana · Baris K dan S' } })
    expect(action).toMatchObject({ kind: 'lesson', title: 'Lanjutkan Pelajaran 2', to: '/learn/path/hiragana-02', description: 'Hiragana · Baris K dan S' })
    expect(getNextAction({ dueReviewCount: 3, nextLesson: { id: 'x', number: 1, title: 'x' } }).kind).toBe('review')
  })
})
