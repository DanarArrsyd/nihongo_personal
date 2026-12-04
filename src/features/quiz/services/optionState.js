/**
 * Returns how an option should look once the question has a response:
 * the correct answer, the learner's wrong pick, or neither.
 */
export function getOptionState(value, response) {
  if (!response) return 'idle'
  if (Object.is(value, response.correctAnswer)) return 'correct'
  if (Object.is(value, response.userAnswer)) return 'wrong'
  return 'muted'
}
