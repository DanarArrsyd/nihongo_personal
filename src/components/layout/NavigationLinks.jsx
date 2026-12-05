import { NavLink } from 'react-router-dom'
import { formatBadgeCount } from '../../config/navigation'

/** Label shown beside the icon, or as a tooltip on hover and keyboard focus in the icon rail. */
export const railTooltipClassName =
  'pointer-events-none absolute left-full top-1/2 z-30 ml-3 -translate-y-1/2 whitespace-nowrap rounded-lg bg-ink px-2.5 py-1.5 text-xs font-semibold text-white opacity-0 shadow-lg transition-opacity duration-150 group-hover:opacity-100 group-focus-visible:opacity-100'

export default function NavigationLinks({ compact = false, dueReviewCount = 0, items, label }) {
  return (
    <nav aria-label={label}>
      <ul className="flex flex-col gap-1">
        {items.map(({ badge, icon: Icon, label: itemLabel, path, tourId }) => {
          const badgeCount = badge === 'dueReviews' ? dueReviewCount : 0

          return (
            <li key={path}>
              <NavLink
                to={path}
                end={path === '/'}
                viewTransition
                data-tour={tourId}
                aria-label={badgeCount > 0 ? `${itemLabel}, ${badgeCount} jatuh tempo` : undefined}
                className={({ isActive }) =>
                  `group relative flex min-h-11 items-center gap-3 rounded-xl ${compact ? 'justify-center px-0' : 'px-3.5'} py-2.5 text-sm font-semibold transition-[background-color,color] duration-150 ease-out-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
                    isActive
                      ? 'bg-accent-soft text-[#9E3834]'
                      : 'text-ink-muted hover:bg-paper-deep hover:text-ink'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <Icon aria-hidden="true" size={18} strokeWidth={isActive ? 2.2 : 1.8} />
                    <span className={compact ? railTooltipClassName : undefined}>{itemLabel}</span>
                    {compact ? (
                      badgeCount > 0 ? (
                        <span aria-hidden="true" className="absolute top-1.5 right-3 size-2.5 rounded-full border-2 border-surface bg-accent" />
                      ) : null
                    ) : badgeCount > 0 ? (
                      <span
                        aria-hidden="true"
                        className="ml-auto grid h-5 min-w-5 place-items-center rounded-full bg-accent px-1.5 text-[0.68rem] font-bold text-white"
                      >
                        {formatBadgeCount(badgeCount)}
                      </span>
                    ) : isActive ? (
                      <span aria-hidden="true" className="ml-auto size-1.5 rounded-full bg-accent" />
                    ) : null}
                  </>
                )}
              </NavLink>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
