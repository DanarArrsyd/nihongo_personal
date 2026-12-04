import {
  MIXED_QUIZ_COUNTS,
  MIXED_QUIZ_MODULES,
  MIXED_QUIZ_TYPES,
} from '../../quiz/adapters/mixedQuizAdapter.js'

export const MODULE_LABELS = {
  kana: ['Kana', 'ひらがな・カタカナ'],
  vocabulary: ['Kosakata', '単語'],
  kanji: ['Kanji', '漢字'],
  grammar: ['Tata bahasa', '文法'],
}

export const TYPE_LABELS = {
  multiple_choice: 'Pilih arti / bacaan',
  reverse_multiple_choice: 'Pilih bentuk Jepang',
  typing: 'Ketik jawaban',
  recognition: 'Benar atau salah',
  sentence_completion: 'Lengkapi kalimat',
}

export const DEFAULT_MIXED_QUIZ_CONFIG = {
  count: MIXED_QUIZ_COUNTS[0],
  modules: MIXED_QUIZ_MODULES,
  questionTypes: MIXED_QUIZ_TYPES,
}
