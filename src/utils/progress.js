/** Clamps any value to a whole-number percentage between 0 and 100. Invalid input becomes 0. */
export function clampProgress(value) {
  const numericValue = Number(value)

  if (!Number.isFinite(numericValue)) return 0
  return Math.min(100, Math.max(0, numericValue))
}
