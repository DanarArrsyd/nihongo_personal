export const PREFERENCES_SETTING_KEY = 'preferences'
export const TEXT_SIZE_OPTIONS = [
  { value: 'normal', label: 'Normal' },
  { value: 'large', label: 'Besar' },
]

const BEGINNER_LEVELS = ['beginner', 'hiragana']

/** Normalises the stored `preferences` record; `furigana` stays null until the user chooses, sound is off by default. */
export function readPreferences(value) {
  const record = value && typeof value === 'object' ? value : {}
  return {
    furigana: typeof record.furigana === 'boolean' ? record.furigana : null,
    sound: record.sound === true,
    textSize: TEXT_SIZE_OPTIONS.some((option) => option.value === record.textSize) ? record.textSize : 'normal',
  }
}

/** The user's furigana choice wins; otherwise it is on for learners who are still learning kana. */
export function resolveFurigana(preferences, level) {
  if (typeof preferences.furigana === 'boolean') return preferences.furigana
  return BEGINNER_LEVELS.includes(level)
}
