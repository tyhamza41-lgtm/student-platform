import { useEffect, useRef, useState } from 'react'
import { NavLink } from 'react-router'
import { useLocation } from 'react-router'
import { useAuth } from '../../context/AuthContext'
import { USER_ROLES } from '../../constants/roles'
import { getMobileMoreNavigationItems, getMobileNavigationItems } from '../../constants/navigation'
import NavigationIcon from './NavigationIcon'
import { cn } from '../../utils/cn'
import { useTranslation } from '../../context/PreferencesContext'

function MobileNavItem({ item, compact = false, t }) {
  return (
    <li className="flex min-w-0 flex-1">
      <NavLink
        to={item.path}
        end={item.end}
        className={({ isActive }) =>
          cn(
            'flex min-w-0 flex-1 flex-col items-center justify-center gap-1 py-2 text-xs font-medium transition-colors duration-150',
            compact ? 'px-0 text-[11px]' : 'px-1',
            'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-violet-500',
            isActive
              ? 'text-violet-600'
              : 'text-slate-500 hover:text-slate-800',
          )
        }
      >
        {({ isActive }) => (
          <>
            <NavigationIcon
              name={item.icon}
              className={cn(
                'size-5 shrink-0 transition-colors duration-150',
                isActive ? 'text-violet-600' : 'text-slate-400',
              )}
            />
            <span className="min-w-0 max-w-full truncate leading-tight">{t(item.label)}</span>
          </>
        )}
      </NavLink>
    </li>
  )
}

function MobileNavigation() {
  const { currentUser } = useAuth()
  const { pathname } = useLocation()
  const t = useTranslation()
  const mobileItems = getMobileNavigationItems(currentUser)
  const isDirector = currentUser?.role === USER_ROLES.DIRECTOR
  const moreItems = isDirector ? [] : getMobileMoreNavigationItems(currentUser)
  const [moreOpen, setMoreOpen] = useState(false)
  const moreButtonRef = useRef(null)
  const hasMoreItems = moreItems.length > 0
  const moreItemIsActive = moreItems.some((item) =>
    pathname === item.path || (!item.end && pathname.startsWith(`${item.path}/`)),
  )

  useEffect(() => {
    if (!moreOpen) return undefined

    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        setMoreOpen(false)
        moreButtonRef.current?.focus()
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [moreOpen])

  if (mobileItems.length === 0) return null

  return (
    <>
      {hasMoreItems && moreOpen && (
        <nav
          id="mobile-more-navigation"
          aria-label={t('Additional navigation')}
          className="fixed inset-x-0 bottom-16 z-40 max-h-[min(60vh,32rem)] overflow-y-auto border-t border-slate-200 bg-white shadow-xl lg:hidden"
        >
          <ul role="list" className="divide-y divide-slate-100">
            {moreItems.map((item) => (
              <li key={item.path}>
                <NavLink
                  to={item.path}
                  end={item.end}
                  onClick={() => setMoreOpen(false)}
                  className={({ isActive }) =>
                    cn(
                      'flex min-h-12 items-center gap-3 px-4 py-3 text-sm font-medium',
                      'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-violet-500',
                      isActive
                        ? 'bg-violet-50 text-violet-700'
                        : 'text-slate-700 hover:bg-slate-50',
                    )
                  }
                >
                  {({ isActive }) => (
                    <>
                      <NavigationIcon
                        name={item.icon}
                        className={cn(
                          'size-5',
                          isActive ? 'text-violet-600' : 'text-slate-400',
                        )}
                      />
                      <span className="min-w-0 break-words">{t(item.label)}</span>
                    </>
                  )}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
      )}

      <nav
        aria-label={t('Mobile navigation')}
        className={cn(
          'fixed inset-x-0 bottom-0 z-30 border-t border-slate-200 bg-white/95 backdrop-blur-sm',
          'safe-pb',
          'lg:hidden',
        )}
      >
        <ul role="list" className="flex h-16 items-stretch">
          {mobileItems.map((item) => (
            <MobileNavItem
              key={item.path}
              item={item}
              t={t}
              compact={mobileItems.length + (hasMoreItems ? 1 : 0) > 4}
            />
          ))}
          {hasMoreItems && !isDirector && (
            <li className="flex min-w-0 flex-1">
              <button
                ref={moreButtonRef}
                type="button"
                aria-controls={moreOpen ? 'mobile-more-navigation' : undefined}
                aria-expanded={moreOpen}
                aria-current={moreItemIsActive ? 'page' : undefined}
                aria-label={t('More')}
                onClick={() => setMoreOpen((open) => !open)}
                className={cn(
                  'flex min-w-0 flex-1 flex-col items-center justify-center gap-1 px-0 py-2 text-[11px] font-medium transition-colors duration-150',
                  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-violet-500',
                  moreOpen || moreItemIsActive
                    ? 'text-violet-600'
                    : 'text-slate-500 hover:text-slate-800',
                )}
              >
                <NavigationIcon
                  name={moreOpen ? 'close' : 'more-horizontal'}
                  className={cn(
                    'size-5 shrink-0',
                    moreOpen || moreItemIsActive ? 'text-violet-600' : 'text-slate-400',
                  )}
                />
                <span className="min-w-0 max-w-full truncate leading-tight">{t('More')}</span>
              </button>
            </li>
          )}
        </ul>
      </nav>
    </>
  )
}

export default MobileNavigation
