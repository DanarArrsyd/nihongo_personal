export const ONBOARDING_SETTING_KEY = 'onboarding'
export const DEFAULT_DAILY_GOAL_MINUTES = 20

export const LEVEL_OPTIONS = [
  { value: 'beginner', label: 'Belum bisa kana', description: 'Mulai dari hiragana, huruf dasar bahasa Jepang.' },
  { value: 'hiragana', label: 'Sudah bisa hiragana', description: 'Lanjut ke katakana untuk kata serapan.' },
  { value: 'kana', label: 'Sudah bisa kana', description: 'Langsung ke kosakata N5.' },
]

export const GOAL_OPTIONS = [
  { value: 10, label: '10 menit', description: 'Santai' },
  { value: 20, label: '20 menit', description: 'Rutin' },
  { value: 30, label: '30 menit', description: 'Serius' },
]

const START_ROUTES = {
  beginner: '/learn/kana/hiragana/vowels',
  hiragana: '/learn/kana/katakana/vowels',
  kana: '/learn/vocabulary',
}

/** Where "Mulai belajar" leads for each level. Unknown levels start at Belajar. */
export function getStartRoute(level) {
  return START_ROUTES[level] ?? '/learn'
}

/** Five stops of the layout tour, one per main destination (`data-tour` on nav links). */
export const TOUR_STEPS = [
  { id: 'home', title: 'Beranda', body: 'Mulai hari dari sini. Shiori menunjukkan satu langkah berikutnya: misi, review, atau materi baru.' },
  { id: 'learn', title: 'Belajar', body: 'Semua materi ada di sini: hiragana, katakana, kosakata, kanji, dan tata bahasa. Bisa dicari dan diacak.' },
  { id: 'practice', title: 'Latihan', body: 'Quiz campuran, flashcard, dan menulis kana. Satu ketukan langsung mulai.' },
  { id: 'review', title: 'Review', body: 'Kartu yang perlu diulang muncul di sini. Angka merah menunjukkan jumlah yang menunggu.' },
  { id: 'progress', title: 'Progres', body: 'Lihat perkembanganmu dan simpan cadangan data. Panduan ini bisa diulang dari sini.' },
]

/** Normalises a stored record so old or partial values never break the app. */
export function readOnboarding(value) {
  if (!value || typeof value !== 'object') return null
  const goal = GOAL_OPTIONS.some((option) => option.value === value.dailyGoalMinutes)
    ? value.dailyGoalMinutes
    : DEFAULT_DAILY_GOAL_MINUTES
  return {
    completedAt: typeof value.completedAt === 'string' ? value.completedAt : null,
    dailyGoalMinutes: goal,
    level: LEVEL_OPTIONS.some((option) => option.value === value.level) ? value.level : null,
    tourCompletedAt: typeof value.tourCompletedAt === 'string' ? value.tourCompletedAt : null,
  }
}
