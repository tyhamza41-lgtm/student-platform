import { NavLink } from 'react-router'
import { useAuth } from '../../context/AuthContext'
import { getNavigationItems, getUserRoleLabel } from '../../constants/navigation'
import { Avatar } from '../ui'
import NavigationIcon from './NavigationIcon'
import BrandMark from './BrandMark'
import BrandWordmark from './BrandWordmark'
import { cn } from '../../utils/cn'
import { ROUTES } from '../../constants/routes'
<<<<<<< HEAD
const HEADER_STRIPES =
  'linear-gradient(225deg, #b8bec8 0 12%, #009956 12% 26%, #b8bec8 26% 33%, transparent 33%)'
=======
import { useTranslation } from '../../context/PreferencesContext'
>>>>>>> upstream/master

function SidebarNavItem({ item, t }) {
  return (
    <li>
      <NavLink
        to={item.path}
        end={item.end}
        className={({ isActive }) =>
          cn(
            'group relative flex h-11 items-center gap-3 rounded-[10px] px-3.5 text-[13px] font-semibold transition-colors duration-150',
            'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1447e6]',
            isActive
              ? "bg-blue-50 text-[#1447e6] before:absolute before:inset-y-2.5 before:-left-0.5 before:w-[3px] before:bg-[#009956] before:content-['']"
              : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900',
          )
        }
      >
        {({ isActive }) => (
          <>
            <NavigationIcon
              name={item.icon}
              className={cn(
                'size-5 shrink-0 transition-colors duration-150',
                isActive
                  ? 'text-[#1447e6]'
                  : 'text-gray-400 group-hover:text-gray-600',
              )}
            />
            <span className="truncate">{t(item.label)}</span>
          </>
        )}
      </NavLink>
    </li>
  )
}

function Sidebar() {
  const { currentUser, logout } = useAuth()
  const navItems = getNavigationItems(currentUser)
  const roleLabel = getUserRoleLabel(currentUser)
  const t = useTranslation()

  return (
    <aside
      role="complementary"
      aria-label={t('Main navigation')}
      className={cn(
<<<<<<< HEAD
        'sticky top-0 hidden h-[calc(100vh-4rem)] w-[224px] flex-col overflow-hidden bg-white lg:top-[72px] lg:h-[calc(100vh-6rem)] lg:flex',
        'border-r border-gray-200 lg:shadow-sm',
=======
        'sticky top-0 hidden h-[calc(100vh-4rem)] w-[224px] flex-col bg-white lg:top-[72px] lg:h-[calc(100vh-6rem)] lg:flex',
        'border-e border-slate-200 lg:shadow-sm',
>>>>>>> upstream/master
        'xl:top-5 xl:h-[calc(100vh-40px)] xl:w-full',
        'xl:rounded-2xl xl:border xl:border-gray-200/80',
        'xl:shadow-[0_12px_36px_rgba(17,24,39,0.05)]',
      )}
    >
<<<<<<< HEAD
      <div className="relative isolate flex h-[72px] shrink-0 items-center overflow-hidden bg-[#1447e6] px-6 text-white xl:h-[76px] xl:px-5">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10"
          style={{ backgroundImage: HEADER_STRIPES }}
        />
        <NavLink
          to={ROUTES.HOME}
          aria-label="NEXUS — go to home"
          className="flex items-center gap-2.5 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
        >
          <BrandMark />
          <BrandWordmark />
        </NavLink>
=======
      <div className="nexus-brand-header flex h-[72px] shrink-0 items-center rounded-t-2xl border-b border-slate-100 bg-gradient-to-r from-emerald-50/60 to-blue-50/40 px-6 xl:h-[76px] xl:px-5">
          <NavLink
            to={ROUTES.HOME}
            aria-label={t('NEXUS — go to home')}
            className="flex items-center gap-2.5 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500"
          >
            <BrandMark />
            <BrandWordmark />
          </NavLink>
>>>>>>> upstream/master
      </div>

      <nav
        aria-label={t('Application navigation')}
        className="flex flex-1 flex-col overflow-y-auto px-4 py-7 xl:px-4 xl:py-8"
      >
        <ul role="list" className="flex flex-col gap-1">
          {navItems.map((item) => (
            <SidebarNavItem key={item.path} item={item} t={t} />
          ))}
        </ul>
      </nav>

      {currentUser && (
        <div className="shrink-0 px-4 pb-4">
          <div className="flex items-center gap-3 rounded-2xl bg-gray-100 p-3">
            <Avatar
              src={currentUser.avatarUrl}
              name={currentUser.name || currentUser.email || ''}
              size="sm"
              className="bg-[#1447e6] text-white"
            />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-gray-900">
                {currentUser.name || currentUser.email}
              </p>
<<<<<<< HEAD
              <p className="truncate text-xs text-gray-500">{roleLabel}</p>
=======
              <Badge variant="primary" size="xs" className="mt-0.5">
                {t(roleLabel)}
              </Badge>
>>>>>>> upstream/master
            </div>

            <button
              type="button"
              onClick={logout}
              aria-label={t('Sign out')}
              className={cn(
                'shrink-0 rounded-lg p-1.5 text-gray-500 transition-colors',
                'hover:bg-gray-200 hover:text-gray-800',
                'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1447e6]',
              )}
            >
              <NavigationIcon name="log-out" className="size-4" />
            </button>
          </div>
        </div>
      )}
    </aside>
  )
}

export default Sidebar