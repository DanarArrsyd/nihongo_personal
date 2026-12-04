import { NavLink } from 'react-router-dom'
import { formatBadgeCount, primaryNavigation } from '../../config/navigation'

export default function BottomTabBar({ dueReviewCount = 0 }) {
  return (
    <nav
      aria-label="Navigasi tab"
      className="bottom-tab-bar pb-safe fixed inset-x-0 bottom-0 z-40 border-t border-border/80 bg-surface/95 backdrop-blur-md lg:hidden"
    >
      <ul className="mx-auto grid h-16 max-w-xl grid-cols-5">
        {primaryNavigation.map(({ badge, icon: Icon, label, path, tourId }) => {
          const badgeCount = badge === 'dueReviews' ? dueReviewCount : 0

          return (
            <li key={path} className="min-w-0">
              <NavLink
                to={path}
                end={path === '/'}
                viewTransition
                data-tour={tourId}
                aria-label={badgeCount > 0 ? `${label}, ${badgeCount} jatuh tempo` : label}
                className="group flex h-full flex-col items-center justify-center gap-1 text-[0.68rem] font-semibold focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-accent"
              >
                {({ isActive }) => (
                  <>
                    <span
                      className={`relative grid h-8 w-14 place-items-center rounded-full transition-[background-color,color,transform] duration-200 ease-out-soft group-active:scale-90 ${
                        isActive ? 'bg-accent-soft text-[#9E3834]' : 'text-ink-muted'
                      }`}
                    >
                      <Icon aria-hidden="true" size={20} strokeWidth={isActive ? 2.3 : 1.8} />
                      {badgeCount > 0 ? (
                        <span
                          aria-hidden="true"
                          className="animate-pop absolute -top-1 right-1.5 grid h-4.5 min-w-4.5 place-items-center rounded-full bg-accent px-1 text-[0.6rem] leading-none font-bold text-white ring-2 ring-surface"
                        >
                          {formatBadgeCount(badgeCount)}
                        </span>
                      ) : null}
                    </span>
                    <span className={isActive ? 'text-ink' : 'text-ink-muted'}>{label}</span>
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
