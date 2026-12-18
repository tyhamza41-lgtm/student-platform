import { useEffect, useState } from 'react'
import NavigationIcon from '../../../components/navigation/NavigationIcon'
import { Button } from '../../../components/ui'
import { isRepresentative } from '../../../constants/navigation'
import { useTranslation } from '../../../context/PreferencesContext'
import * as issuesService from '../../issues/issues.service'
import * as usersService from '../../users/users.service'

function StudentStats({
  classId,
  events = [],
  registeredEventIds = new Set(),
}) {
  const t = useTranslation()
  const activeClassId = typeof classId === 'string' && classId.trim() ? classId : null
  const [reload, setReload] = useState(0)
  const requestKey = activeClassId ? `${activeClassId}:${reload}` : null
  const [classStatsResult, setClassStatsResult] = useState({
    key: null,
    activeRepresentatives: 0,
    recentIssues: 0,
    error: '',
  })

  useEffect(() => {
    let active = true
    if (!activeClassId) return () => { active = false }

    const key = `${activeClassId}:${reload}`
    Promise.all([
      usersService.getRepresentatives({ classId: activeClassId, isActive: true }),
      issuesService.getAll({ classId: activeClassId }),
    ])
      .then(([representatives, issues]) => {
        if (active) {
          setClassStatsResult({
            key,
            activeRepresentatives: representatives.filter(isRepresentative).length,
            recentIssues: issues.length,
            error: '',
          })
        }
      })
      .catch((error) => {
        if (active) {
          setClassStatsResult({
            key,
            activeRepresentatives: 0,
            recentIssues: 0,
            error: error.message || 'Class statistics could not be loaded.',
          })
        }
      })

    return () => { active = false }
  }, [activeClassId, reload])

  const currentResult = classStatsResult.key === requestKey ? classStatsResult : null
  const loading = Boolean(activeClassId) && !currentResult
  const classStatsError = currentResult?.error
  const activeRepresentatives = activeClassId
    ? (loading || classStatsError ? '—' : currentResult?.activeRepresentatives ?? '—')
    : '—'
  const upcomingEvents = events.length
  const recentIssues = activeClassId
    ? (loading || classStatsError ? '—' : currentResult?.recentIssues ?? '—')
    : '—'
  const stats = [
    { title: 'Events joined', value: registeredEventIds.size, description: 'Registered', icon: 'calendar-check' },
    { title: 'Upcoming events', value: upcomingEvents, description: 'On campus', icon: 'calendar-days' },
    { title: 'Representatives', value: activeRepresentatives, description: 'Active in your class', icon: 'user-check' },
    { title: 'Recent issues', value: recentIssues, description: 'For your class', icon: 'issues' },
  ]

  return (
    <section aria-labelledby="overview-heading">
      <h2 id="overview-heading" className="sr-only">{t('Overview statistics')}</h2>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4 xl:gap-4">
        {stats.map((stat) => (
          <div
            key={stat.title}
            className="flex min-h-[104px] min-w-0 items-center gap-4 rounded-2xl border border-slate-200/75 bg-white px-4 py-3.5 shadow-[0_4px_14px_rgba(15,23,42,0.025)] sm:px-5"
          >
            <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
              <NavigationIcon name={stat.icon} className="size-4" />
            </span>
            <div className="min-w-0">
              <p className="truncate text-xs font-semibold text-slate-500 sm:text-[13px]">{t(stat.title)}</p>
              <div className="mt-1 flex items-baseline gap-2">
                <p className="text-[26px] font-bold leading-none tracking-[-0.03em] text-slate-950">{stat.value}</p>
                <p className="truncate text-[11px] font-medium text-slate-400">{t(stat.description)}</p>
              </div>
            </div>
          </div>
        ))}
      </div>
      {loading && (
        <p role="status" className="sr-only">{t('Loading class statistics…')}</p>
      )}
      {classStatsError && (
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <p role="alert" className="text-sm text-red-700">{t(classStatsError)}</p>
          <Button size="sm" variant="outline" onClick={() => setReload((count) => count + 1)}>
            {t('Try again')}
          </Button>
        </div>
      )}
    </section>
  )
}

export default StudentStats
