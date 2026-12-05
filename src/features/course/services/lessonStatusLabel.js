const labels = { done: 'Selesai', next: 'Berikutnya', skipped: 'Dilewati', open: 'Belum', locked: 'Terkunci' }

/** Text for a lesson status, with the best score when there is one. */
export function lessonStatusLabel(status, bestScore) {
  if (status === 'done' && Number.isFinite(bestScore)) return `Selesai · ${bestScore}%`
  if (status === 'open' && Number.isFinite(bestScore) && bestScore > 0) return `Belum lulus · ${bestScore}%`
  return labels[status]
}
