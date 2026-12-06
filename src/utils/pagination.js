export function getPageCount(total, pageSize) {
  return Math.max(1, Math.ceil(total / pageSize))
}

export function clampPage(page, pageCount) {
  const number = Number.isInteger(page) ? page : 1
  return Math.min(Math.max(number, 1), pageCount)
}

export function getPageItems(items, page, pageSize) {
  const start = (page - 1) * pageSize
  return items.slice(start, start + pageSize)
}

/**
 * Page numbers to show: always the first and last page and the pages around the
 * current one, with 'gap' where pages are skipped. Example: [1, 'gap', 4, 5, 6, 'gap', 15].
 */
export function getPageWindow(page, pageCount, radius = 1) {
  const pages = new Set([1, pageCount])
  for (let number = page - radius; number <= page + radius; number += 1) {
    if (number >= 1 && number <= pageCount) pages.add(number)
  }
  const sorted = [...pages].sort((a, b) => a - b)
  return sorted.flatMap((number, index) => (index > 0 && number - sorted[index - 1] > 1 ? ['gap', number] : [number]))
}
