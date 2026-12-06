import { useRef } from 'react'
import useReducedMotion from '../../hooks/useReducedMotion'
import usePagedList from '../../hooks/usePagedList'
import useSwipeGesture from '../../hooks/useSwipeGesture'
import ListPager from './ListPager'
import SwipeHint from '../../features/hints/components/SwipeHint'
import { HINT_IDS } from '../../features/hints/services/hints'

const SWIPE_DIRECTIONS = ['left', 'right']

/** Bottom edge of the sticky headers (top bar, search toolbar) that cover the top of the page. */
function getStickyHeaderBottom() {
  return [...document.querySelectorAll('[data-sticky-header]')]
    .map((element) => element.getBoundingClientRect())
    .filter((rect) => rect.height > 0 && rect.top <= 1)
    .reduce((bottom, rect) => Math.max(bottom, rect.bottom), 0)
}

/**
 * Shows a long list one page at a time. Buttons and page numbers change the page;
 * on touch screens a left or right swipe does too. After a change the list scrolls
 * back to its top and takes focus, so keyboard and screen reader users start there.
 */
export default function PagedList({ children, initialPage, items, label, listId, pageLabel, pageSize = 20, resetKey, summary, unit = 'item' }) {
  const regionRef = useRef(null)
  const reducedMotion = useReducedMotion()
  const paged = usePagedList({ initialPage, items, listId, pageSize, resetKey })

  function changePage(next) {
    if (next < 1 || next > paged.pageCount || next === paged.page) return
    paged.setPage(next)
    const region = regionRef.current
    if (!region) return
    region.focus({ preventScroll: true })
    const offset = getStickyHeaderBottom() + 12
    const top = region.getBoundingClientRect().top
    if (top < offset) {
      window.scrollTo({ top: window.scrollY + top - offset, behavior: reducedMotion ? 'auto' : 'smooth' })
    }
  }

  const { handlers } = useSwipeGesture({
    directions: SWIPE_DIRECTIONS,
    enabled: paged.pageCount > 1,
    ignoreMouse: true,
    onSwipe: (direction) => changePage(direction === 'left' ? paged.page + 1 : paged.page - 1),
  })

  return (
    <>
      {paged.pageCount > 1 ? (
        <SwipeHint id={HINT_IDS.swipePages} className="mb-3" text="Geser daftar ke kiri atau kanan untuk pindah halaman." />
      ) : null}
      <div ref={regionRef} tabIndex={-1} className="touch-pan-y outline-none" {...handlers}>
        {children(paged.pageItems)}
      </div>
      <ListPager
        end={paged.end}
        label={label}
        onChange={changePage}
        page={paged.page}
        pageCount={paged.pageCount}
        pageLabel={pageLabel}
        start={paged.start}
        summary={typeof summary === 'function' ? summary(paged) : undefined}
        total={items.length}
        unit={unit}
      />
    </>
  )
}
