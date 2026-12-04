import { NavLink } from 'react-router-dom'
import { formatBadgeCount } from '../../config/navigation'

export default function NavigationLinks({ dueReviewCount = 0, items, label }) {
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
                  `group flex min-h-11 items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition-[background-color,color] duration-150 ease-out-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
                    isActive
                      ? 'bg-accent-soft text-[#9E3834]'
                      : 'text-ink-muted hover:bg-paper-deep hover:text-ink'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <Icon aria-hidden="true" size={18} strokeWidth={isActive ? 2.2 : 1.8} />
                    <span>{itemLabel}</span>
                    {badgeCount > 0 ? (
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
