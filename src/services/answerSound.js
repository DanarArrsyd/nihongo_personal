let audioContext = null

function getAudioContext() {
  if (typeof window === 'undefined') return null
  const AudioContextClass = window.AudioContext ?? window.webkitAudioContext
  if (!AudioContextClass) return null
  audioContext ??= new AudioContextClass()
  return audioContext
}

/** Two soft rising notes for a correct answer, one low short note for a wrong one. */
const PATTERNS = {
  correct: { type: 'sine', notes: [[659.25, 0], [880, 0.09]] },
  wrong: { type: 'triangle', notes: [[220, 0]] },
}

/**
 * Plays a short, quiet tone made with Web Audio, so no sound files are needed.
 * Returns false when audio is unavailable; the quiz never depends on it.
 */
export function playAnswerSound(correct) {
  try {
    const context = getAudioContext()
    if (!context) return false
    if (context.state === 'suspended') context.resume()
    const pattern = correct ? PATTERNS.correct : PATTERNS.wrong
    const start = context.currentTime
    for (const [frequency, delay] of pattern.notes) {
      const oscillator = context.createOscillator()
      const gain = context.createGain()
      oscillator.type = pattern.type
      oscillator.frequency.value = frequency
      gain.gain.setValueAtTime(0, start + delay)
      gain.gain.linearRampToValueAtTime(0.06, start + delay + 0.02)
      gain.gain.exponentialRampToValueAtTime(0.0001, start + delay + 0.22)
      oscillator.connect(gain).connect(context.destination)
      oscillator.start(start + delay)
      oscillator.stop(start + delay + 0.25)
    }
    return true
  } catch (error) {
    console.warn('Answer sound could not be played', error)
    return false
  }
}
