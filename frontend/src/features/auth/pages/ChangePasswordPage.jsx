import { useState } from 'react'
import { useNavigate } from 'react-router'
import { Alert, Button, Card, FormField, Input } from '../../../components/ui'
import { useAuth } from '../../../context/AuthContext'
import { useTranslation } from '../../../context/PreferencesContext'
import { ROUTES } from '../../../constants/routes'
import * as authService from '../auth.service'

function ChangePasswordPage() {
  const { currentUser, setCurrentUser } = useAuth()
  const t = useTranslation()
  const navigate = useNavigate()
  const [draft, setDraft] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' })
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setSubmitting(true)
    try {
      const updated = await authService.changePassword(
        currentUser.id,
        draft.currentPassword,
        draft.newPassword,
        draft.confirmPassword,
      )
      setCurrentUser(updated)
      navigate(ROUTES.FEED, { replace: true })
    } catch (saveError) {
      setError(saveError.message || 'Password could not be changed.')
    } finally {
      setSubmitting(false)
    }
  }

  function update(field, value) {
    setDraft((current) => ({ ...current, [field]: value }))
  }

  return (
    <div className="mx-auto flex max-w-xl items-center py-8">
      <Card padding="lg" className="w-full">
        <h1 className="text-2xl font-bold text-slate-900">{t('Change temporary password')}</h1>
        <p className="mt-2 mb-5 text-sm text-slate-600">{t('You must change this password before accessing the Home page.')}</p>
        {error && <Alert variant="danger" className="mb-4">{t(error)}</Alert>}
        <form className="space-y-4" onSubmit={handleSubmit}>
          <FormField label={t('Current password')} id="current-password" required>
            <Input id="current-password" type={showPassword ? 'text' : 'password'} value={draft.currentPassword} onChange={(e) => update('currentPassword', e.target.value)} required />
          </FormField>
          <FormField label={t('New password')} id="new-password" required>
            <Input id="new-password" type={showPassword ? 'text' : 'password'} value={draft.newPassword} onChange={(e) => update('newPassword', e.target.value)} required />
          </FormField>
          <FormField label={t('Confirm new password')} id="confirm-new-password" required>
            <Input id="confirm-new-password" type={showPassword ? 'text' : 'password'} value={draft.confirmPassword} onChange={(e) => update('confirmPassword', e.target.value)} required />
          </FormField>
          <Button type="button" variant="ghost" onClick={() => setShowPassword((value) => !value)}>{t(showPassword ? 'Hide passwords' : 'Show passwords')}</Button>
          <Button type="submit" className="w-full" isLoading={submitting}>{t('Change password')}</Button>
        </form>
      </Card>
    </div>
  )
}

export default ChangePasswordPage
