import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { Alert, Button, Card, FormField, Input, Textarea } from '../../../components/ui'
import { isRepresentative } from '../../../constants/navigation'
import { ROUTES } from '../../../constants/routes'
import { useAuth } from '../../../context/AuthContext'
import { useTranslation } from '../../../context/PreferencesContext'
import * as issuesService from '../issues.service'

function IssueFormPage() {
  const { issueId } = useParams()
  const { currentUser } = useAuth()
  const t = useTranslation()
  const navigate = useNavigate()
  const isEditing = Boolean(issueId)
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [loading, setLoading] = useState(isEditing)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!isEditing) return undefined
    let active = true

    async function loadIssue() {
      try {
        const issue = await issuesService.getById(issueId)
        if (!active) return
        if (!issue) {
          setError('This issue could not be found.')
        } else if (
          issue.submittedById !== currentUser?.id ||
          !isRepresentative(currentUser) ||
          issue.status !== issuesService.ISSUE_STATUS.PENDING
        ) {
          setError('You do not have permission to edit this issue.')
        } else {
          setTitle(issue.title)
          setDescription(issue.description)
        }
      } catch (loadError) {
        if (active) setError(loadError.message || 'This issue could not be loaded.')
      } finally {
        if (active) setLoading(false)
      }
    }

    loadIssue()
    return () => { active = false }
  }, [currentUser, isEditing, issueId])

  async function handleSubmit(event) {
    event.preventDefault()
    setSubmitting(true)
    setError('')
    try {
      if (isEditing) {
        const issue = await issuesService.update(issueId, { title, description }, currentUser.id)
        navigate(ROUTES.ISSUE_DETAILS(issue.id), {
          replace: true,
          state: { successMessage: 'Your issue has been updated.' },
        })
      } else {
        const issue = await issuesService.create({
          classId: currentUser.classId,
          title,
          description,
        }, currentUser.id)
        navigate(ROUTES.ISSUE_DETAILS(issue.id), {
          state: { successMessage: 'Your class issue has been submitted.' },
        })
      }
    } catch (submitError) {
      setError(submitError.message || (
        isEditing ? 'Your issue could not be updated.' : 'Your class issue could not be submitted.'
      ))
    } finally {
      setSubmitting(false)
    }
  }

  const canEdit = isEditing && !loading && !error
  const canCreate = !isEditing && isRepresentative(currentUser)
  const canSubmit = isEditing ? canEdit : canCreate
  const backRoute = isEditing ? ROUTES.ISSUE_DETAILS(issueId) : ROUTES.ISSUES

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <Link
        to={backRoute}
        className="inline-flex min-h-10 items-center rounded-lg px-3 text-sm font-semibold text-violet-700 hover:bg-violet-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500"
      >
        ← {t(isEditing ? 'Back to issue details' : 'All class issues')}
      </Link>

      <Card className="space-y-6 sm:p-8">
        <header>
          <p className="text-xs font-bold uppercase tracking-[0.14em] text-violet-600">
            {t(isEditing ? 'Issue management' : 'Class representative')}
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-950">
            {t(isEditing ? 'Edit issue' : 'Create Class Issue')}
          </h1>
          <p className="mt-2 text-sm leading-6 text-slate-500">
            {t(isEditing
              ? 'Update the details of your class issue.'
              : 'Describe a problem affecting your class. The Director will review your report.')}
          </p>
        </header>

        {loading ? (
          <p role="status" className="text-sm text-slate-500">{t('Loading class issue…')}</p>
        ) : error && isEditing && !canEdit ? (
          <Alert variant="danger" title={t('Issue unavailable')}>{t(error)}</Alert>
        ) : !isEditing && !canCreate ? (
          <Alert variant="danger" title={t('Issue creation unavailable')}>
            {t('Your account does not have permission to create class issues.')}
          </Alert>
        ) : (
          <>
            {error && <Alert variant="danger" title={t(isEditing ? 'Issue could not be updated' : 'Issue could not be submitted')}>{t(error)}</Alert>}

            <form onSubmit={handleSubmit} className="space-y-5">
              <FormField label={t('Issue title')} id="issue-title" required>
                <Input
                  id="issue-title"
                  value={title}
                  onChange={(event) => setTitle(event.target.value)}
                  maxLength={180}
                  placeholder={t('Summarize the problem')}
                  autoComplete="off"
                  required
                />
              </FormField>
              <FormField label={t('Description')} id="issue-description" required>
                <Textarea
                  id="issue-description"
                  value={description}
                  onChange={(event) => setDescription(event.target.value)}
                  rows={6}
                  maxLength={5000}
                  placeholder={t('Add details that will help the Director understand the issue')}
                  required
                />
              </FormField>
              <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:justify-end">
                <Link
                  to={backRoute}
                  className="inline-flex min-h-10 items-center justify-center rounded-lg border border-slate-200 px-4 text-sm font-semibold text-slate-700 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500"
                >
                  {t('Cancel')}
                </Link>
                <Button type="submit" isLoading={submitting} disabled={!canSubmit}>
                  {t(isEditing ? 'Save changes' : 'Submit issue')}
                </Button>
              </div>
            </form>
          </>
        )}
      </Card>
    </div>
  )
}

export default IssueFormPage
