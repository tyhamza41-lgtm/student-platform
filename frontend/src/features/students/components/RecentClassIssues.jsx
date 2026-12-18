import { useEffect, useState } from 'react'
import { NavLink } from 'react-router'
import { Badge, Button, Card } from '../../../components/ui'
import { ISSUE_STATUS } from '../../../mocks/data/issues'
import { ROUTES } from '../../../constants/routes'
import * as issuesService from '../../issues/issues.service'
import { formatDate } from '../../../utils/formatDate'
import { useTranslation } from '../../../context/PreferencesContext'

const statusVariants = {
  [ISSUE_STATUS.PENDING]: 'warning',
  [ISSUE_STATUS.VIEWED]: 'info',
  [ISSUE_STATUS.IN_PROGRESS]: 'primary',
  [ISSUE_STATUS.RESOLVED]: 'success',
}

const statusLabels = {
  [ISSUE_STATUS.PENDING]: 'PENDING',
  [ISSUE_STATUS.VIEWED]: 'VIEWED',
  [ISSUE_STATUS.IN_PROGRESS]: 'IN PROGRESS',
  [ISSUE_STATUS.RESOLVED]: 'RESOLVED',
}

function RecentClassIssues({ classId }) {
  const t = useTranslation()
  const activeClassId = typeof classId === 'string' && classId.trim() ? classId : null
  const [reload, setReload] = useState(0)
  const requestKey = activeClassId ? `${activeClassId}:${reload}` : null
  const [issueResult, setIssueResult] = useState({
    key: null,
    issues: [],
    error: '',
  })

  useEffect(() => {
    let active = true
    if (!activeClassId) return () => { active = false }

    const key = `${activeClassId}:${reload}`

    issuesService.getAll({ classId: activeClassId })
      .then((records) => {
        if (active) {
          const recentIssues = [...records]
            .sort((a, b) => new Date(b.submittedAt) - new Date(a.submittedAt))
            .slice(0, 3)
          setIssueResult({ key, issues: recentIssues, error: '' })
        }
      })
      .catch((error) => {
        if (active) {
          setIssueResult({
            key,
            issues: [],
            error: error.message || 'Class issues could not be loaded.',
          })
        }
      })
    return () => { active = false }
  }, [activeClassId, reload])

  const currentResult = issueResult.key === requestKey ? issueResult : null
  const loading = Boolean(activeClassId) && !currentResult
  const recentIssues = currentResult?.issues || []

  return (
    <Card padding="sm" aria-labelledby="recent-issues-heading" className="rounded-2xl border-slate-200/75 p-5 shadow-[0_6px_18px_rgba(15,23,42,0.025)]">
      <Card.Header className="pb-4">
        <Card.Title id="recent-issues-heading" className="text-base">{t('Recent class issues')}</Card.Title>
      </Card.Header>

      {loading ? (
        <p role="status" className="text-sm text-slate-500">{t('Loading class issues…')}</p>
      ) : currentResult?.error ? (
        <div className="space-y-3">
          <p role="alert" className="text-sm text-red-700">{t(currentResult.error)}</p>
          <Button size="sm" variant="outline" onClick={() => setReload((count) => count + 1)}>
            {t('Try again')}
          </Button>
        </div>
      ) : !activeClassId ? (
        <p role="status" className="text-sm text-slate-500">
          {t('No class is assigned to this account.')}
        </p>
      ) : recentIssues.length === 0 ? (
        <p role="status" className="text-sm text-slate-500">{t('No class issues yet')}</p>
      ) : (
        <ul className="divide-y divide-slate-100">
          {recentIssues.map((issue) => (
            <li key={issue.id} className="py-3 first:pt-0 last:pb-0">
              <p className="text-sm font-semibold leading-5 text-slate-900">{issue.title}</p>
              <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1.5">
                <time className="text-xs text-slate-500" dateTime={issue.submittedAt}>
                  {formatDate(issue.submittedAt)}
                </time>
                <Badge variant={statusVariants[issue.status]} size="xs" dot>
                  {t(statusLabels[issue.status] || issue.status)}
                </Badge>
              </div>
            </li>
          ))}
        </ul>
      )}

      <NavLink
        to={ROUTES.ISSUES}
        className="mt-4 inline-flex min-h-9 items-center text-sm font-semibold text-violet-700 hover:text-violet-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500"
      >
        {t('View all issues')}
      </NavLink>
    </Card>
  )
}

export default RecentClassIssues
