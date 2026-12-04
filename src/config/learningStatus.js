export const LEARNING_STATUS_OPTIONS = [
  { value: 'new', label: 'Baru' },
  { value: 'learning', label: 'Sedang dipelajari' },
  { value: 'familiar', label: 'Mulai hafal' },
  { value: 'mastered', label: 'Dikuasai' },
]

export const LEARNING_STATUS_LABELS = Object.fromEntries(
  LEARNING_STATUS_OPTIONS.map((option) => [option.value, option.label]),
)
