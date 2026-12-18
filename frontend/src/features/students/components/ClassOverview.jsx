import { useEffect, useState } from 'react'
import { Link, NavLink } from 'react-router'
import { Avatar, Badge, Button, Card } from '../../../components/ui'
import { getRecord } from '../../../mocks/mockDatabase'
import { ROUTES } from '../../../constants/routes'
import { isRepresentative } from '../../../constants/navigation'
import * as usersService from '../../users/users.service'
import { useTranslation } from '../../../context/PreferencesContext'

function ClassOverview({ classId }) {
  const t = useTranslation()
  const activeClassId = typeof classId === 'string' && classId.trim() ? classId : null
  const [reload, setReload] = useState(0)
  const requestKey = activeClassId ? `${activeClassId}:${reload}` : null
  const [classResult, setClassResult] = useState({
    key: null,
    studentClass: null,
    representatives: [],
    error: '',
    representativesError: '',
  })

  useEffect(() => {
    let active = true
    if (!activeClassId) return () => { active = false }

    const key = `${activeClassId}:${reload}`

    async function loadClass() {
      try {
        const studentClass = await getRecord('classes', activeClassId)
        if (!studentClass) throw new Error('Class information could not be loaded.')

        let representatives = []
        let representativesError = ''
        try {
          const records = await usersService.getRepresentatives({
            classId: activeClassId,
            isActive: true,
          })
          const representativesById = new Map(records.map((user) => [user.id, user]))
          const ids = [...new Set([
            studentClass.representativeId,
            ...(studentClass.activeRepresentativeIds || []),
          ].filter(Boolean))]
          representatives = ids
            .map((id) => representativesById.get(id))
            .filter(isRepresentative)
        } catch (error) {
          representativesError = error.message || 'Class representatives could not be loaded.'
        }

        if (active) {
          setClassResult({
            key,
            studentClass,
            representatives,
            error: '',
            representativesError,
          })
        }
      } catch (error) {
        if (active) {
          setClassResult({
            key,
            studentClass: null,
            representatives: [],
            error: error.message || 'Class information could not be loaded.',
            representativesError: '',
          })
        }
      }
    }

    loadClass()
    return () => { active = false }
  }, [activeClassId, reload])

  const currentResult = classResult.key === requestKey ? classResult : null
  const loading = Boolean(activeClassId) && !currentResult
  const studentClass = currentResult?.studentClass
  const activeRepresentatives = currentResult?.representatives || []
  const primaryRepresentative = activeRepresentatives.find(
    (representative) => representative.id === studentClass?.representativeId,
  )

  return (
    <Card padding="sm" aria-labelledby="class-overview-heading" className="rounded-2xl border-slate-200/75 p-5 shadow-[0_6px_18px_rgba(15,23,42,0.025)]">
      <Card.Header className="pb-4">
        <Card.Title id="class-overview-heading" className="text-base">{t('My class')}</Card.Title>
      </Card.Header>

      <div>
        {loading && (
          <p role="status" className="text-sm text-slate-500">{t('Loading classes…')}</p>
        )}
        {!loading && currentResult?.error && (
          <div className="space-y-3">
            <p role="alert" className="text-sm text-red-700">{t(currentResult.error)}</p>
            <Button size="sm" variant="outline" onClick={() => setReload((count) => count + 1)}>
              {t('Try again')}
            </Button>
          </div>
        )}
        {!loading && !currentResult?.error && !studentClass && (
          <p role="status" className="text-sm text-slate-500">
            {t('No class is assigned to this account.')}
          </p>
        )}

        {!loading && !currentResult?.error && studentClass && (
          <>
            <p className="text-sm font-semibold text-slate-900">{studentClass.name}</p>
            <p className="mt-1 text-xs text-slate-500">{studentClass.institution}</p>

            {currentResult.representativesError && (
              <div className="mt-3 space-y-3">
                <p role="alert" className="text-xs text-red-700">
                  {t(currentResult.representativesError)}
                </p>
                <Button size="sm" variant="outline" onClick={() => setReload((count) => count + 1)}>
                  {t('Try again')}
                </Button>
              </div>
            )}

            {primaryRepresentative && (
              <div className="mt-4 flex min-w-0 items-center gap-3 rounded-xl bg-violet-50/70 p-3">
                <Link
                  to={ROUTES.USER_PROFILE(primaryRepresentative.id)}
                  aria-label={t("View {name}'s profile", { name: primaryRepresentative.name })}
                >
                  <Avatar
                    src={primaryRepresentative.avatarUrl}
                    name={primaryRepresentative.name}
                    alt={t('{name}, class representative', { name: primaryRepresentative.name })}
                    size="sm"
                  />
                </Link>
                <div className="min-w-0 flex-1">
                  <Link
                    to={ROUTES.USER_PROFILE(primaryRepresentative.id)}
                    className="block truncate text-sm font-semibold text-slate-900 hover:text-violet-700"
                  >
                    {primaryRepresentative.name}
                  </Link>
                  <Badge variant="primary" size="xs">{t('Primary representative')}</Badge>
                </div>
              </div>
            )}

            {activeRepresentatives.length > 0 ? (
              <div className="mt-3">
                <p className="text-xs font-medium text-slate-500">{t('Active representatives')}</p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {activeRepresentatives.map((activeRepresentative) => (
                    <Link
                      key={activeRepresentative.id}
                      to={ROUTES.USER_PROFILE(activeRepresentative.id)}
                      aria-label={t("View {name}'s profile", { name: activeRepresentative.name })}
                    >
                      <Badge variant="outline" size="sm">{activeRepresentative.name}</Badge>
                    </Link>
                  ))}
                </div>
              </div>
            ) : !currentResult.representativesError && (
              <p role="status" className="mt-3 text-sm text-slate-500">
                {t('No active representatives')}
              </p>
            )}
          </>
        )}

        {studentClass ? (
          <NavLink
            to={ROUTES.ISSUES}
            className="mt-4 inline-flex min-h-9 items-center text-sm font-semibold text-violet-700 hover:text-violet-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500"
            aria-label={t('View issues for {class}', { class: studentClass.name || t('my class') })}
          >
            {t('View class information and issues')}
          </NavLink>
        ) : (
          <NavLink
            to={ROUTES.ISSUES}
            className="mt-4 inline-flex min-h-9 items-center text-sm font-semibold text-violet-700 hover:text-violet-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500"
          >
            {t('View all issues')}
          </NavLink>
        )}
      </div>
    </Card>
  )
}

export default ClassOverview
