/**
 * Finds an item's neighbours in an ordered list.
 * Returns index -1 and null neighbours when the id is not in the list.
 */
export function getAdjacentItems(items, id) {
  const index = items.findIndex((item) => item.id === id)
  if (index === -1) return { index, next: null, previous: null }

  return {
    index,
    next: items[index + 1] ?? null,
    previous: items[index - 1] ?? null,
  }
}
