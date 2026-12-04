/**
 * Japanese greeting for the local time of day, with its Indonesian meaning.
 * おはようございます until 10:59, こんにちは until 17:59, こんばんは after that.
 */
export function getGreeting(date = new Date()) {
  const hour = date.getHours()

  if (hour >= 4 && hour < 11) {
    return { japanese: 'おはようございます', meaning: 'Selamat pagi' }
  }

  if (hour >= 11 && hour < 15) {
    return { japanese: 'こんにちは', meaning: 'Selamat siang' }
  }

  if (hour >= 15 && hour < 18) {
    return { japanese: 'こんにちは', meaning: 'Selamat sore' }
  }

  return { japanese: 'こんばんは', meaning: 'Selamat malam' }
}

const dateFormatter = new Intl.DateTimeFormat('id-ID', {
  weekday: 'long',
  day: 'numeric',
  month: 'long',
})

export function formatTodayLabel(date = new Date()) {
  return dateFormatter.format(date)
}
