/**
 * Chooses the single hero action on Beranda.
 * Priority: unfinished daily mission, then due reviews, then the next Jalur Belajar lesson, then new material.
 */
export function getNextAction({ dueReviewCount = 0, mission = null, missionProgress = null, nextLesson = null }) {
  if (mission && mission.status !== 'completed') {
    const isStarted = mission.status === 'in_progress'
    const remaining = missionProgress ? missionProgress.total - missionProgress.completed : null

    return {
      kind: 'mission',
      eyebrow: 'Misi hari ini',
      title: isStarted ? 'Lanjutkan misi harianmu' : 'Mulai misi harianmu',
      description: remaining === null
        ? 'Review, materi baru, lalu latihan singkat.'
        : `${remaining} langkah lagi: review, materi baru, lalu latihan singkat.`,
      actionLabel: isStarted ? 'Lanjutkan misi' : 'Mulai misi',
    }
  }

  if (dueReviewCount > 0) {
    return {
      kind: 'review',
      eyebrow: mission ? 'Misi selesai' : 'Review',
      title: `${dueReviewCount} kartu siap diulang`,
      description: 'Ulangi sekarang selagi ingatanmu masih hangat.',
      actionLabel: 'Mulai review',
      to: '/review',
    }
  }

  if (nextLesson) {
    return {
      kind: 'lesson',
      eyebrow: mission ? 'Misi selesai · Jalur Belajar' : 'Jalur Belajar',
      title: `Lanjutkan Pelajaran ${nextLesson.number}`,
      description: nextLesson.title,
      actionLabel: 'Lanjutkan',
      to: `/learn/path/${nextLesson.id}`,
    }
  }

  return {
    kind: 'learn',
    eyebrow: mission ? 'Misi selesai' : 'Belajar',
    title: mission ? 'Semua beres untuk hari ini' : 'Tambah materi baru',
    description: mission
      ? 'Kalau masih ada waktu, pelajari beberapa materi baru.'
      : 'Pilih kana, kosakata, kanji, atau tata bahasa.',
    actionLabel: 'Buka materi',
    to: '/learn',
  }
}
