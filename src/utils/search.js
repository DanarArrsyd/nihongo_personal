/** Lower-cased, trimmed query used by every list search. */
export function normalizeQuery(query = '') {
  return query.trim().toLocaleLowerCase()
}

/** True when any of the values contains the normalised query. Empty queries match everything. */
export function matchesQuery(values, normalizedQuery) {
  if (!normalizedQuery) return true
  return values.flat().filter(Boolean).join(' ').toLocaleLowerCase().includes(normalizedQuery)
}
